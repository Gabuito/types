# Compilador inicial da Types

A semente: um compilador completo de [Types-0](../docs/types-0.md), escrito em Assembly x64. Ele gera os arquivos ELF e PE direto, sem montador nem ligador, e serve para compilar o próximo compilador, que será escrito em Types.

```
bash compiler/build.sh      # precisa só do NASM; gera build/linux-x64/types0 e build/windows-x64/types0.exe
build/linux-x64/types0 run programa.ty
compiler/test.sh            # testes próprios, cerca de um minuto
```

## Partes

| Arquivo em `seed/` | Conteúdo |
| --- | --- |
| `types0.asm` | Comando, leitura e gravação de arquivos, `run` e mensagens de erro |
| `lexer.inc`, `bignum.inc` | Símbolos; conversão exata de decimal para `f64` |
| `parser.inc` | Árvore do programa |
| `check.inc` | Nomes, tipos e dedução de `throws` e `uses` |
| `flow.inc` | Posse de memória, empréstimos, caminhos sem `return`, `try` e `catch` |
| `gen.inc`, `encode.inc` | Geração das instruções |
| `runtime.asm`, `os.inc` | O que acompanha cada programa: memória, entrada, saída e defeitos |
| `headers.inc`, `layout.inc` | Formatos ELF e PE e organização da memória |

O comando `run` usa o mesmo gerador que `build`: escreve na memória os mesmos bytes que iriam para o arquivo e os executa. O programa inteiro é gerado a cada vez; trocar só a função alterada, como prevê a especificação, fica para o compilador escrito em Types.

## Limites

Um programa válido que passa de um destes limites é recusado com o código 3, ou 104 em `run`, com uma mensagem que diz qual foi. Ele nunca é compilado de forma errada por isso.

| Limite | Valor |
| --- | --- |
| Tamanho do arquivo | 4 MB |
| Nomes distintos no programa | cerca de 32 mil |
| Tipos de erro, com os dois predefinidos | 63 |
| Variáveis `own` por função, com os parâmetros | 64 |
| Dígitos significativos em um número | 40 |
| Níveis de aninhamento de blocos e expressões | 2.000 |
| Tamanho de uma função e resultados intermediários de uma expressão | proporcional às tabelas de `defs.inc`: 65 mil desvios e 8 mil valores |

No Windows, o binário carrega em endereço fixo (sem ASLR), e os caminhos de arquivo só aceitam os caracteres da página de código do sistema.

## Testes

| Arquivo em `test/` | O que confere |
| --- | --- |
| `rejected.ts` | O código e a posição exata de cada erro de compilação |
| `programs.ts` | Programas escritos para casos difíceis, os limites acima e os usos do comando |
| `fuzz.ts` | Programas aleatórios: a saída, o código, a posição do defeito e a contagem de memória precisam ser os que o teste calculou por conta própria |
| `mutate.ts` | Programas estragados: o compilador precisa responder, sem cair nem travar |

`programs.ts` e `fuzz.ts` aceitam `--wine` para testar o compilador e os binários de Windows.
