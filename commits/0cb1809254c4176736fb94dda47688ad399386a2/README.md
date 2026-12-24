# Aprovado: 0cb1809

Validado no host da sessão em 2026-12-24T03:10:20.214Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 64 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 831872: 67 s |
| Comparação no Linux | ✅ passou | 701 s |
| Comparação no Windows (Wine) | ✅ passou | 567 s |

## Regressões de desempenho

Nenhuma.

## Linux: 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 e127b49edf3f. Referências em C e TypeScript: 24 de 24 passaram.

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
| crc32c | 4.786,6 ± 99,3 | 748,8 ± 17,7 | 2.918,2 ± 116,7 | 2.868,6 ± 62,9 | 2.886,3 ± 91,8 |
| crc32c-raw | 756,7 ± 32,1 | 226,2 ± 8,2 | 449,0 ± 39,9 | 259,8 ± 4,7 | 257,4 ± 9,6 |
| exit-zero | 3,2 ± 0,7 | 3,3 ± 0,6 | 59,1 ± 7,7 | 2,7 ± 0,3 | 2,9 ± 0,4 |
| fibonacci | 142,8 ± 3,3 | 74,3 ± 4,6 | 345,0 ± 32,9 | 121,0 ± 9,1 | 122,5 ± 6,9 |
| matmul | 86,6 ± 6,1 | 35,5 ± 1,5 | 147,2 ± 22,5 | 58,8 ± 10,2 | 59,9 ± 5,0 |
| primes | 483,7 ± 70,1 | 270,9 ± 21,4 | 384,5 ± 27,0 | 272,4 ± 32,0 | 294,6 ± 24,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 4782e5d2478c. Referências em C e TypeScript: 16 de 16 passaram.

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
| crc32c | 4.748,8 ± 81,9 | 774,4 ± 9,6 | não medido | 2.951,7 ± 120,2 | 3.015,0 ± 105,0 |
| crc32c-raw | 888,1 ± 21,0 | 289,0 ± 11,6 | não medido | 295,7 ± 17,0 | 334,0 ± 9,2 |
| exit-zero | 39,5 ± 3,7 | 40,2 ± 3,0 | não medido | 39,1 ± 4,8 | 74,1 ± 5,0 |
| fibonacci | 210,4 ± 20,6 | 113,2 ± 22,2 | não medido | 165,5 ± 14,7 | 201,3 ± 11,2 |
| matmul | 152,4 ± 23,0 | 81,2 ± 3,9 | não medido | 110,3 ± 19,4 | 143,3 ± 24,5 |
| primes | 594,1 ± 65,2 | 395,2 ± 61,3 | não medido | 423,2 ± 26,7 | 469,9 ± 53,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
