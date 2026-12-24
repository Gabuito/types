# Aprovado: fb4548c

Validado no host da sessão em 2026-12-24T05:35:33.458Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 41 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 16467272: 141 s |
| Comparação no Linux | ✅ passou | 1069 s |
| Comparação no Windows (Wine) | ✅ passou | 813 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 86,00 | 53,6% |  |

## Linux: 52 de 52 verificações da Types passaram

Compilador: types0 com SHA-256 2777478b0a2a. Referências em C e TypeScript: 54 de 54 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/run | ✅ passou |  |
| calculator/build | ✅ passou |  |
| calculator/run | ✅ passou |  |
| crc32c/build | ✅ passou |  |
| crc32c/memory | ✅ passou |  |
| crc32c/alloc-failure | ✅ passou |  |
| crc32c/run | ✅ passou |  |
| crc32c-raw/build | ✅ passou |  |
| crc32c-raw/memory | ✅ passou |  |
| crc32c-raw/alloc-failure | ✅ passou |  |
| crc32c-raw/run | ✅ passou |  |
| csv-sum/build | ✅ passou |  |
| csv-sum/run | ✅ passou |  |
| defects/build | ✅ passou |  |
| defects/memory | ✅ passou |  |
| defects/alloc-failure | ✅ passou |  |
| defects/run | ✅ passou |  |
| exit-zero/build | ✅ passou |  |
| exit-zero/run | ✅ passou |  |
| fibonacci/build | ✅ passou |  |
| fibonacci/run | ✅ passou |  |
| grep/build | ✅ passou |  |
| grep/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| json-reader/build | ✅ passou |  |
| json-reader/run | ✅ passou |  |
| life/build | ✅ passou |  |
| life/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| text-columns/build | ✅ passou |  |
| text-columns/run | ✅ passou |  |
| word-count/build | ✅ passou |  |
| word-count/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 461,6 ± 131,6 | 111,6 ± 14,7 | 231,2 ± 24,6 | 208,4 ± 30,1 | 198,0 ± 29,7 |
| calculator | 98,3 ± 20,4 | 70,5 ± 8,1 | 269,0 ± 13,6 | 140,6 ± 18,7 | 133,1 ± 8,9 |
| crc32c | 3.868,8 ± 89,4 | 831,0 ± 12,6 | 2.947,5 ± 84,9 | 2.806,4 ± 108,0 | 2.832,5 ± 112,7 |
| crc32c-raw | 261,4 ± 6,8 | 211,3 ± 2,7 | 398,8 ± 13,4 | 213,5 ± 2,5 | 213,6 ± 3,8 |
| csv-sum | 103,1 ± 21,5 | 98,3 ± 6,5 | 479,8 ± 22,9 | 138,0 ± 5,3 | 138,2 ± 14,3 |
| exit-zero | 3,1 ± 0,2 | 3,2 ± 0,2 | 52,7 ± 2,8 | 2,8 ± 0,3 | 3,0 ± 0,2 |
| fibonacci | 147,0 ± 4,7 | 73,0 ± 5,4 | 316,8 ± 14,1 | 123,1 ± 4,9 | 124,8 ± 4,8 |
| grep | 64,2 ± 8,2 | 47,4 ± 8,4 | 244,0 ± 10,3 | 72,5 ± 2,3 | 77,5 ± 7,4 |
| json-reader | 274,1 ± 40,7 | 218,1 ± 42,3 | 480,4 ± 32,8 | 670,8 ± 82,5 | 606,5 ± 81,3 |
| life | 273,6 ± 48,2 | 136,8 ± 25,9 | 442,4 ± 14,7 | 246,7 ± 46,8 | 236,3 ± 16,8 |
| matmul | 75,1 ± 6,1 | 21,1 ± 2,1 | 123,8 ± 6,2 | 45,0 ± 5,5 | 48,8 ± 14,0 |
| merge-sort | 207,0 ± 18,8 | 116,2 ± 7,6 | 505,7 ± 20,5 | 240,3 ± 18,3 | 270,6 ± 29,3 |
| primes | 219,1 ± 12,2 | 147,4 ± 9,8 | 253,9 ± 23,9 | 156,4 ± 8,4 | 160,4 ± 6,9 |
| search-tree | 388,2 ± 35,4 | 412,8 ± 34,7 | 709,6 ± 67,8 | 421,0 ± 31,1 | 422,6 ± 28,6 |
| text-columns | 24,1 ± 4,2 | 17,6 ± 2,1 | 149,6 ± 20,7 | 53,3 ± 8,3 | 52,3 ± 9,0 |
| word-count | 139,0 ± 13,3 | 85,8 ± 8,4 | 685,7 ± 31,7 | 222,3 ± 25,6 | 225,0 ± 24,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 52 de 52 verificações da Types passaram

Compilador: types0 com SHA-256 dd538f45224e. Referências em C e TypeScript: 36 de 36 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/run | ✅ passou |  |
| calculator/build | ✅ passou |  |
| calculator/run | ✅ passou |  |
| crc32c/build | ✅ passou |  |
| crc32c/memory | ✅ passou |  |
| crc32c/alloc-failure | ✅ passou |  |
| crc32c/run | ✅ passou |  |
| crc32c-raw/build | ✅ passou |  |
| crc32c-raw/memory | ✅ passou |  |
| crc32c-raw/alloc-failure | ✅ passou |  |
| crc32c-raw/run | ✅ passou |  |
| csv-sum/build | ✅ passou |  |
| csv-sum/run | ✅ passou |  |
| defects/build | ✅ passou |  |
| defects/memory | ✅ passou |  |
| defects/alloc-failure | ✅ passou |  |
| defects/run | ✅ passou |  |
| exit-zero/build | ✅ passou |  |
| exit-zero/run | ✅ passou |  |
| fibonacci/build | ✅ passou |  |
| fibonacci/run | ✅ passou |  |
| grep/build | ✅ passou |  |
| grep/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| json-reader/build | ✅ passou |  |
| json-reader/run | ✅ passou |  |
| life/build | ✅ passou |  |
| life/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| text-columns/build | ✅ passou |  |
| text-columns/run | ✅ passou |  |
| word-count/build | ✅ passou |  |
| word-count/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 455,3 ± 94,5 | 138,9 ± 9,0 | não medido | 259,6 ± 32,4 | 287,7 ± 21,1 |
| calculator | 257,8 ± 15,7 | 254,5 ± 16,4 | não medido | 176,5 ± 4,4 | 206,6 ± 12,9 |
| crc32c | 3.993,2 ± 178,4 | 829,4 ± 24,0 | não medido | 3.037,6 ± 71,8 | 3.102,2 ± 98,6 |
| crc32c-raw | 314,8 ± 4,0 | 236,9 ± 1,5 | não medido | 235,3 ± 3,5 | 260,8 ± 3,4 |
| csv-sum | 262,1 ± 1,9 | 264,2 ± 2,8 | não medido | 172,7 ± 4,3 | 195,3 ± 2,9 |
| exit-zero | 29,7 ± 0,7 | 30,0 ± 1,4 | não medido | 28,0 ± 0,7 | 54,2 ± 1,3 |
| fibonacci | 137,3 ± 1,5 | 85,1 ± 0,7 | não medido | 134,1 ± 1,1 | 158,6 ± 2,1 |
| grep | 88,7 ± 0,7 | 75,5 ± 0,7 | não medido | 108,6 ± 1,5 | 133,2 ± 1,1 |
| json-reader | 522,9 ± 3,4 | 450,0 ± 3,0 | não medido | 579,3 ± 15,7 | 630,2 ± 16,5 |
| life | 273,2 ± 1,8 | 141,2 ± 1,8 | não medido | 258,1 ± 2,4 | 285,4 ± 2,2 |
| matmul | 98,1 ± 1,3 | 44,6 ± 0,8 | não medido | 66,9 ± 1,2 | 93,1 ± 1,5 |
| merge-sort | 274,4 ± 1,4 | 205,4 ± 1,7 | não medido | 265,4 ± 3,4 | 292,8 ± 3,5 |
| primes | 215,0 ± 9,9 | 147,8 ± 7,4 | não medido | 169,7 ± 8,7 | 196,5 ± 8,5 |
| search-tree | 415,5 ± 13,3 | 450,1 ± 15,4 | não medido | 402,6 ± 12,5 | 431,3 ± 12,5 |
| text-columns | 67,0 ± 1,4 | 60,7 ± 0,6 | não medido | 86,1 ± 1,0 | 112,3 ± 2,0 |
| word-count | 147,9 ± 2,6 | 102,5 ± 1,6 | não medido | 231,1 ± 4,7 | 257,3 ± 6,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
