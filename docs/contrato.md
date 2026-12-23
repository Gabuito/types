# Contrato entre o compilador e os testes

A linguagem, os comandos, os códigos de saída e as mensagens do compilador estão em [`types-0.md`](types-0.md), que é a norma. Este documento trata das pastas, do comparador e do CI.

## Pastas

| Caminho | Conteúdo |
| --- | --- |
| `compiler/build.sh` | Constrói o compilador. Roda no Linux e precisa gerar os mesmos bytes toda vez |
| `compiler/seed/` | A semente em Assembly |
| `build/linux-x64/types0`, `build/windows-x64/types0.exe` | O que `build.sh` gera. O CI testa e publica esses mesmos arquivos |
| `tests/programs/NOME/` | Programa em Types (`main.ty`), referências (`ref.c`, `ref.ts`) e resultado esperado (`test.json`) |
| `tests/rejected/NOME/` | Programa que o compilador precisa recusar (`bad.ty`) e a versão correta dele (`good.ty`) |
| `tests/required.json` | O que já passou em cada sistema e não pode deixar de passar |
| `tools/` | Comparador, relatório e testes deles |

## Rodar

Precisa de Node 24 e clang. No Linux, `valgrind` e `/usr/bin/time` acrescentam a contagem de instruções e o pico de memória.

```
bash compiler/build.sh
node tools/compare.ts --program fibonacci --no-benchmark
node tools/compare.ts
```

O comparador grava `out/results.json` e `out/summary.md`, e sai com 1 se algo bloquear.

## O que é verificado

| Verificação | Passa se |
| --- | --- |
| `NOME/build` | O binário dá a saída e o código esperados, byte a byte, em todos os casos |
| `NOME/run` | `types0 run` dá o mesmo resultado |
| `NOME/memory` | Com `--debug-alloc`, termina com `live=0` em toda saída que não é um defeito |
| `NOME/alloc-failure` | Cada `alloc`, ao falhar, leva ao código `outOfMemoryExit`, sem interrupção e com `live=0` |
| `rejected/NOME` | `check` aponta só o erro marcado com `//~`, na mesma linha; `build` recusa sem gravar arquivo; `run` sai com 103; `good.ty` é aceito |

As referências em C (`-O0` e `-O2`) e em TypeScript passam pelos mesmos casos. Se uma delas divergir, o CI falha.

## Situações possíveis

- **Passou:** rodou e deu o resultado certo.
- **Falhou:** rodou e deu outra coisa. Sempre bloqueia.
- **Não rodou:** não há compilador, ou ele respondeu "ainda não implementado" (3 em `check` e `build`, 104 em `run`). Nunca conta como aprovado, nem como recusa correta.

Quando uma verificação passa pela primeira vez, o comparador pede para incluí-la em `tests/required.json` no mesmo PR. Dali em diante, se ela falhar ou não rodar, o CI bloqueia.

## CI

- **CI aprovado** é o resultado exigido para juntar um PR.
- **Types no Linux** e **Types no Windows** mostram quantas verificações passaram. Ficam cinza enquanto alguma não tiver rodado.
- A cada commit da `main`, os resultados entram na branch [`historico`](../../../tree/historico), que tem o relatório com gráficos.
- Uma regressão de desempenho abre uma issue, que se fecha sozinha quando some. Os limites são 3% em instruções, 10% no tamanho do binário e 25% no tempo relativo ao C `-O0`, que tem mais ruído.

O Linux do CI é o Ubuntu do GitHub. O WSL não é testado.

## Lançar uma versão

Mude o arquivo `VERSION` em um PR. Depois que ele entra na `main`, o CI publica os binários testados, com somas SHA-256 e atestado de origem. Uma versão final exige tudo aprovado nos dois sistemas; uma prévia, como `0.1.0-previa.1`, lista o que falta.
