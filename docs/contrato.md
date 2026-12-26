# Contrato entre o compilador e os testes

A linguagem, os comandos, os códigos de saída e as mensagens do compilador estão em [`types-0.md`](types-0.md), que é a norma. Este documento trata das pastas, do comparador, da validação e das versões.

## Pastas

| Caminho | Conteúdo |
| --- | --- |
| `compiler/build.sh` | Constrói o compilador. Roda no Linux e precisa gerar os mesmos bytes toda vez |
| `compiler/src/` | O compilador, na própria Types, só com recursos que o último elo da corrente já compila |
| `compiler/chain.txt`, `compiler/chain.sh` | A corrente de versões do compilador, com o commit e o SHA-256 de cada uma, e o comando que a refaz desde a semente |
| `compiler/seed/` | A semente em Assembly, que compila a primeira versão da corrente a partir do zero |
| `compiler/runtime/` | O que acompanha cada programa gerado |
| `compiler/test.sh` | Testes próprios do compilador. Recebe a semente do sorteio e sai com 1 se algo falhar |
| `build/linux-x64/types`, `build/windows-x64/types.exe` | O que `build.sh` gera. A validação testa e o lançamento publica esses mesmos arquivos |
| `tests/programs/NOME/` | Programa em Types (`main.ty`), referências (`ref.c`, `ref.ts`) e resultado esperado (`test.json`) |
| `tests/rejected/NOME/` | Programa que o compilador precisa recusar (`bad.ty`) e a versão correta dele (`good.ty`) |
| `examples/NOME/` | Projeto de exemplo, com os próprios testes. `compiler/test/examples.ts` os roda e conversa com o programa pronto |
| `tests/required.json` | O que já passou em cada sistema e não pode deixar de passar |
| `tools/` | Comparador, relatório e testes deles |

## Rodar

Tudo roda no host da sessão, que é Linux. Nada é testado na infraestrutura do GitHub.

```
tools/setup-host.sh                                      # uma vez por host
bash compiler/build.sh
node tools/compare.ts --program fibonacci --no-benchmark # rápido, durante o trabalho
node tools/compare.ts --wine --program fibonacci         # o binário de Windows, no Wine
node tools/validate.ts                                   # tudo, antes de juntar um PR
```

O comparador grava `out/results.json` e `out/summary.md`, e sai com 1 se algo bloquear.

## O que é verificado

| Verificação | Passa se |
| --- | --- |
| `NOME/build` | O binário dá a saída e o código esperados, byte a byte, em todos os casos |
| `NOME/run` | `types run` dá o mesmo resultado |
| `NOME/memory` | Com `--debug-alloc`, termina com `live=0` em toda saída que não é um defeito |
| `NOME/alloc-failure` | Cada `alloc`, ao falhar, leva ao código `outOfMemoryExit`, sem interrupção e com `live=0` |
| `NOME/gc-stress` | Com `TYPES_GC_STRESS=1`, que faz uma coleta em cada alocação, a saída é a mesma. Só nos programas com `collects` em `test.json`: `all` para todos os casos, ou `small` sem o primeiro, grande demais para isso |
| `rejected/NOME` | `check` aponta só o erro marcado com `//~`, na mesma linha; `build` recusa sem gravar arquivo; `run` sai com 103; `good.ty` é aceito |

As referências em C (`-O0` e `-O2`) e em TypeScript passam pelos mesmos casos. Se uma delas divergir, a validação é reprovada. No Wine só rodam as versões em C, porque o Node seria o mesmo do Linux.

## Situações possíveis

- **Passou:** rodou e deu o resultado certo.
- **Falhou:** rodou e deu outra coisa. Sempre bloqueia.
- **Não rodou:** não há compilador, ou ele respondeu "ainda não implementado" (3 em `check` e `build`, 104 em `run`). Nunca conta como aprovado, nem como recusa correta.

Quando uma verificação passa pela primeira vez, o comparador pede para incluí-la em `tests/required.json` no mesmo PR. Dali em diante, se ela falhar ou não rodar, a validação é reprovada. A lista `windows-x64` vale para o Windows e para o Wine, e `linux-x64` vale também para o WSL.

## Validação

`node tools/validate.ts` exige que tudo esteja em um commit e, nesta ordem:

1. confere os tipos e os testes das ferramentas, e constrói o compilador duas vezes, exigindo bytes idênticos;
2. roda `compiler/test.sh`, com programas sorteados a partir do hash do commit. Nos programas estragados de Types-0, a resposta precisa ser igual à da semente, com três exceções, explicadas em [`compiler/README.md`](../compiler/README.md) e contadas na saída: sintaxe que ela não conhece, palavras reservadas depois dela e nomes de função usados como valor, que são trocados por um nome desconhecido antes da comparação;
3. compara no Linux e depois no Wine, com 30 rodadas de medição;
4. grava o resultado em `commits/COMMIT/` na branch [`historico`](../../../tree/historico), aprovado ou não.

O resultado é **Reprovado**, **Pode juntar, com a Types pendente**, quando nada falhou mas alguma verificação não rodou, contando os testes do compilador em outro computador, ou **Aprovado**, quando todas passaram.

Um PR só entra na `main` se o último commit dele não estiver reprovado e a branch contiver a `main` atual. Depois de juntar, rode o comando de novo na `main`: como os arquivos são os mesmos, ele reaproveita o resultado e atualiza o histórico e os gráficos.

## Windows real e WSL

O host não tem nenhum dos dois, então eles são testados em um computador real, com os binários que a validação já testou em `build/`:

1. No host, `node tools/kit.ts PASTA` monta uma pasta com o compilador, os testes, as referências em C já compiladas, o comparador em JavaScript e os testes próprios do compilador que funcionam fora do host. Uma verificação que o disco ou o sistema de lá não permite fazer aparece como "não rodou", com o motivo. No host, ela é obrigatória.
2. Lá, com Node 20.11 ou mais novo e nada mais, `node tools/compare.js --rounds 30`. Tudo é gravado dentro da pasta. O WSL é reconhecido sozinho, e o resultado avisa quando a pasta está em um disco do Windows, que deixa a partida dos programas mais lenta.
3. No host, `node tools/record.ts results.json` acrescenta o resultado ao registro do commit.

O registro recusa um compilador diferente do validado e qualquer caminho da máquina. "Windows", "WSL" e "Windows (Wine)" aparecem sempre separados.

## Quem junta um PR

Cada thread junta o próprio PR quando a validação do último commit não for reprovada. Precisa antes do acordo do coordenador do projeto qualquer mudança que:

- altere garantias, escopo ou metas da linguagem;
- retire ou afrouxe um teste, um resultado esperado, um item de `tests/required.json` ou o comparador.

## Desempenho e limites do Wine

As regressões de desempenho aparecem no resultado e no relatório, e não reprovam. Os limites são 3% em instruções, 10% no tamanho do binário e 25% no tempo relativo ao C `-O0`, que tem mais ruído. Um aumento de tempo acima do limite, mas dentro da dispersão das medidas, aparece como "inconclusivo por ruído": o programa é medido de novo uma vez e, se o aumento se repetir, vira regressão. Tempos só são comparados com os do mesmo processador e sistema, mesmo que a última medida seja de outro. Se não houver nenhuma, o relatório diz "tempo não comparado: processador sem medida anterior", e nunca que não houve regressão. Tamanho e instruções são comparados com qualquer uma. Tudo é comparado também com a última versão lançada, para que uma piora lenta apareça; os tempos, só se ela foi medida no mesmo processador.

**Wine não é Windows.** Ele executa o mesmo binário PE, mas com outra implementação do `kernel32.dll`. Por isso os resultados aparecem como "Windows (Wine)".

## Versões

Até a 1.0.0 estável vale o SemVer: `0.MENOR.CORREÇÃO`, com pré-versões como `1.0.0-rc.1`. Depois dela, a versão técnica é um CalVer no formato `AAAA.M.CORREÇÃO`, como `2027.3.0`. O nome comercial, como "Types 2", serve só para divulgação e aponta para uma versão CalVer.

O CalVer não diz se houve quebra de compatibilidade. Por isso a versão fica em `version.json`, que também acompanha os arquivos de cada lançamento, com o commit de origem:

| Campo | Conteúdo |
| --- | --- |
| `version` | A versão técnica |
| `compatibleSince` | A versão mais antiga cujos programas esta ainda aceita e executa igual, sem mudança |
| `breaking` | O que quebrou em relação à versão anterior e o que fazer em cada caso. Vazio quando nada quebrou |
| `name` | O nome comercial, ou `null` |

Um programa feito para a versão X funciona na versão Y quando X não é posterior a Y nem anterior ao `compatibleSince` de Y. Uma correção nunca quebra compatibilidade. `tools/release.ts` recusa um `version.json` que não siga estas regras.

## Lançar uma versão

1. Em um PR, mude o arquivo `version.json` e escreva as notas em `docs/versoes/VERSÃO.md`: o que há de novo e os limites conhecidos. Valide e junte. O resultado da validação é acrescentado no fim das notas.
2. No commit da versão, rode `node tools/validate.ts` e `node tools/release.ts`. Os arquivos ficam em `out/release/`.
3. Publique com `node tools/release.ts --publish`, em um computador cujo `gh` possa criar versões. As sessões na nuvem não podem. A alternativa é criar a versão na página do GitHub, com os arquivos e o texto de `notes.md`.

Uma versão só de correções pode sair de uma linha própria, a partir da tag da versão anterior, sem levar o que a `main` já tem da próxima. As correções chegam à `main` por PR da mesma linha. O commit da versão precisa estar contido na `main`, ter a validação completa aprovada nele mesmo e descender da versão anterior.

O comando recusa um commit que não cumpra isso ou um binário diferente do que foi testado, e gera as somas SHA-256. Uma versão final exige tudo aprovado nos dois sistemas; uma pré-versão, como `0.1.0-rc.1`, lista o que falta.
