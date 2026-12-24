# Aprovado: 5f1c1a8

Validado no host da sessão em 2026-12-24T01:03:26.305Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 41 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 10092774: 33 s |
| Comparação no Linux | ✅ passou | 564 s |
| Comparação no Windows (Wine) | ✅ passou | 436 s |

## Regressões de desempenho

Nenhuma.

## Linux: 32 de 32 verificações da Types passaram

Compilador: sem versão. Referências em C e TypeScript: 24 de 24 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| crc32c/build | ✅ passou |  |
| crc32c/memory | ✅ passou |  |
| crc32c/alloc-failure | ✅ passou |  |
| crc32c/run | ✅ passou |  |
| crc32c-raw/build | ✅ passou |  |
| crc32c-raw/memory | ✅ passou |  |
| crc32c-raw/alloc-failure | ✅ passou |  |
| crc32c-raw/run | ✅ passou |  |
| defects/build | ✅ passou |  |
| defects/memory | ✅ passou |  |
| defects/alloc-failure | ✅ passou |  |
| defects/run | ✅ passou |  |
| exit-zero/build | ✅ passou |  |
| exit-zero/run | ✅ passou |  |
| fibonacci/build | ✅ passou |  |
| fibonacci/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.323,1 ± 325,8 | 707,2 ± 17,3 | 2.506,1 ± 170,1 | 2.534,2 ± 225,5 | 2.536,3 ± 177,6 |
| crc32c-raw | 232,4 ± 38,2 | 185,0 ± 5,2 | 350,4 ± 43,7 | 250,5 ± 11,9 | 251,9 ± 7,2 |
| exit-zero | 2,8 ± 0,3 | 2,7 ± 0,3 | 46,8 ± 4,3 | 2,4 ± 0,3 | 2,0 ± 0,2 |
| fibonacci | 128,9 ± 7,7 | 61,2 ± 7,4 | 299,0 ± 36,7 | 134,4 ± 13,4 | 135,6 ± 10,1 |
| matmul | 71,7 ± 7,0 | 17,6 ± 2,1 | 106,4 ± 23,2 | 53,9 ± 12,4 | 38,9 ± 8,9 |
| primes | 178,1 ± 17,1 | 114,0 ± 8,1 | 215,7 ± 11,2 | 132,2 ± 6,1 | 132,2 ± 10,6 |

Node v22.24.0.

## Windows (Wine): 32 de 32 verificações da Types passaram

Compilador: sem versão. Referências em C e TypeScript: 16 de 16 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| crc32c/build | ✅ passou |  |
| crc32c/memory | ✅ passou |  |
| crc32c/alloc-failure | ✅ passou |  |
| crc32c/run | ✅ passou |  |
| crc32c-raw/build | ✅ passou |  |
| crc32c-raw/memory | ✅ passou |  |
| crc32c-raw/alloc-failure | ✅ passou |  |
| crc32c-raw/run | ✅ passou |  |
| defects/build | ✅ passou |  |
| defects/memory | ✅ passou |  |
| defects/alloc-failure | ✅ passou |  |
| defects/run | ✅ passou |  |
| exit-zero/build | ✅ passou |  |
| exit-zero/run | ✅ passou |  |
| fibonacci/build | ✅ passou |  |
| fibonacci/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.610,6 ± 235,0 | 715,1 ± 13,3 | não medido | 2.868,5 ± 126,4 | 2.975,2 ± 213,2 |
| crc32c-raw | 276,4 ± 3,1 | 208,3 ± 1,1 | não medido | 276,9 ± 2,3 | 277,2 ± 1,5 |
| exit-zero | 29,1 ± 0,8 | 29,5 ± 0,7 | não medido | 28,1 ± 1,1 | 28,2 ± 0,6 |
| fibonacci | 123,1 ± 1,4 | 78,9 ± 1,8 | não medido | 140,7 ± 5,7 | 140,8 ± 1,5 |
| matmul | 90,8 ± 2,0 | 43,7 ± 0,9 | não medido | 62,9 ± 1,0 | 64,2 ± 1,3 |
| primes | 179,7 ± 4,4 | 125,8 ± 1,4 | não medido | 133,9 ± 1,6 | 134,1 ± 2,0 |

Node v22.24.0.
