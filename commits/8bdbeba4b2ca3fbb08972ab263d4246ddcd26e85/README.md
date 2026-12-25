# Aprovado: 8bdbeba

Validado no host da sessão em 2026-12-25T04:36:05.837Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 50 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 9165803: 824 s |
| Comparação no Linux | ✅ passou | 2019 s |
| Comparação no Windows (Wine) | ✅ passou | 1571 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | bytes do binário | medidas anteriores | 10.632 | 12.353 | 16,2% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 10.792 | 12.353 | 14,5% |  |
| Linux | grep | bytes do binário | medidas anteriores | 22.732 | 25.180 | 10,8% |  |
| Linux | primes | bytes do binário | medidas anteriores | 11.205 | 12.350 | 10,2% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 22.996 | 25.444 | 10,6% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 de93c0cc5adc. Referências em C e TypeScript: 69 de 69 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/gc-stress | ✅ passou |  |
| bodies/run | ✅ passou |  |
| calculator/build | ✅ passou |  |
| calculator/gc-stress | ✅ passou |  |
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
| csv-sum/gc-stress | ✅ passou |  |
| csv-sum/run | ✅ passou |  |
| defects/build | ✅ passou |  |
| defects/memory | ✅ passou |  |
| defects/alloc-failure | ✅ passou |  |
| defects/run | ✅ passou |  |
| exit-zero/build | ✅ passou |  |
| exit-zero/run | ✅ passou |  |
| fibonacci/build | ✅ passou |  |
| fibonacci/run | ✅ passou |  |
| graph-coloring/build | ✅ passou |  |
| graph-coloring/gc-stress | ✅ passou |  |
| graph-coloring/run | ✅ passou |  |
| grep/build | ✅ passou |  |
| grep/gc-stress | ✅ passou |  |
| grep/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| json-reader/build | ✅ passou |  |
| json-reader/gc-stress | ✅ passou |  |
| json-reader/run | ✅ passou |  |
| life/build | ✅ passou |  |
| life/gc-stress | ✅ passou |  |
| life/run | ✅ passou |  |
| lzw/build | ✅ passou |  |
| lzw/memory | ✅ passou |  |
| lzw/alloc-failure | ✅ passou |  |
| lzw/gc-stress | ✅ passou |  |
| lzw/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| sat-solver/build | ✅ passou |  |
| sat-solver/gc-stress | ✅ passou |  |
| sat-solver/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/gc-stress | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| spatial-index/build | ✅ passou |  |
| spatial-index/gc-stress | ✅ passou |  |
| spatial-index/run | ✅ passou |  |
| text-columns/build | ✅ passou |  |
| text-columns/gc-stress | ✅ passou |  |
| text-columns/run | ✅ passou |  |
| word-count/build | ✅ passou |  |
| word-count/gc-stress | ✅ passou |  |
| word-count/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 632,5 ± 17,5 | 152,5 ± 3,3 | 335,5 ± 10,7 | 292,2 ± 23,8 | 283,5 ± 6,7 |
| calculator | 123,9 ± 3,4 | 94,5 ± 2,8 | 385,8 ± 10,6 | 174,8 ± 5,3 | 177,6 ± 4,7 |
| crc32c | 5.029,9 ± 107,8 | 770,5 ± 15,3 | 3.126,3 ± 74,6 | 3.127,9 ± 119,7 | 3.100,8 ± 101,5 |
| crc32c-raw | 813,9 ± 16,8 | 234,5 ± 3,8 | 475,2 ± 13,4 | 263,9 ± 3,9 | 266,6 ± 3,7 |
| csv-sum | 122,6 ± 2,9 | 110,8 ± 3,0 | 496,2 ± 11,3 | 146,3 ± 3,6 | 149,8 ± 3,4 |
| exit-zero | 3,0 ± 0,1 | 2,9 ± 0,2 | 54,3 ± 2,5 | 2,3 ± 0,2 | 3,0 ± 0,2 |
| fibonacci | 156,4 ± 2,9 | 79,9 ± 1,3 | 377,5 ± 8,4 | 123,1 ± 2,4 | 124,9 ± 2,0 |
| graph-coloring | 226,0 ± 6,9 | 123,3 ± 3,0 | 1.268,8 ± 36,3 | 616,9 ± 20,3 | 624,3 ± 17,4 |
| grep | 74,4 ± 1,5 | 46,4 ± 1,7 | 272,7 ± 4,6 | 79,8 ± 1,5 | 85,4 ± 1,9 |
| json-reader | 344,9 ± 6,4 | 262,4 ± 6,8 | 565,6 ± 35,9 | 588,1 ± 21,1 | 590,8 ± 15,7 |
| life | 377,5 ± 7,1 | 138,3 ± 3,3 | 478,1 ± 9,5 | 406,7 ± 7,9 | 409,5 ± 6,5 |
| lzw | 444,1 ± 13,8 | 191,2 ± 5,2 | 1.466,0 ± 62,6 | 918,2 ± 31,2 | 908,8 ± 29,5 |
| matmul | 98,1 ± 2,1 | 37,5 ± 0,7 | 163,0 ± 2,7 | 70,0 ± 1,8 | 73,1 ± 1,7 |
| merge-sort | 247,7 ± 3,5 | 114,6 ± 2,3 | 556,4 ± 11,9 | 298,7 ± 5,1 | 301,8 ± 5,1 |
| parser-tables | 214,5 ± 7,0 | 145,8 ± 4,1 | 1.209,1 ± 54,3 | 737,4 ± 22,2 | 752,4 ± 28,8 |
| primes | 451,6 ± 14,9 | 239,8 ± 10,9 | 356,6 ± 11,3 | 257,5 ± 10,2 | 259,8 ± 9,3 |
| sat-solver | 1.096,5 ± 24,1 | 559,5 ± 11,4 | 2.022,6 ± 92,7 | 1.429,7 ± 48,8 | 1.436,7 ± 59,7 |
| search-tree | 515,6 ± 15,6 | 376,7 ± 10,1 | 745,6 ± 23,6 | 469,9 ± 21,9 | 483,1 ± 21,6 |
| spatial-index | 354,1 ± 12,5 | 285,5 ± 13,7 | 1.469,3 ± 89,9 | 836,5 ± 42,9 | 814,8 ± 58,6 |
| text-columns | 26,5 ± 0,9 | 19,5 ± 0,7 | 184,7 ± 4,9 | 54,6 ± 1,0 | 59,0 ± 2,3 |
| word-count | 152,1 ± 4,5 | 85,8 ± 2,6 | 666,7 ± 13,0 | 236,9 ± 6,4 | 240,1 ± 5,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 b6d76c84bb6e. Referências em C e TypeScript: 46 de 46 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/gc-stress | ✅ passou |  |
| bodies/run | ✅ passou |  |
| calculator/build | ✅ passou |  |
| calculator/gc-stress | ✅ passou |  |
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
| csv-sum/gc-stress | ✅ passou |  |
| csv-sum/run | ✅ passou |  |
| defects/build | ✅ passou |  |
| defects/memory | ✅ passou |  |
| defects/alloc-failure | ✅ passou |  |
| defects/run | ✅ passou |  |
| exit-zero/build | ✅ passou |  |
| exit-zero/run | ✅ passou |  |
| fibonacci/build | ✅ passou |  |
| fibonacci/run | ✅ passou |  |
| graph-coloring/build | ✅ passou |  |
| graph-coloring/gc-stress | ✅ passou |  |
| graph-coloring/run | ✅ passou |  |
| grep/build | ✅ passou |  |
| grep/gc-stress | ✅ passou |  |
| grep/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| json-reader/build | ✅ passou |  |
| json-reader/gc-stress | ✅ passou |  |
| json-reader/run | ✅ passou |  |
| life/build | ✅ passou |  |
| life/gc-stress | ✅ passou |  |
| life/run | ✅ passou |  |
| lzw/build | ✅ passou |  |
| lzw/memory | ✅ passou |  |
| lzw/alloc-failure | ✅ passou |  |
| lzw/gc-stress | ✅ passou |  |
| lzw/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| sat-solver/build | ✅ passou |  |
| sat-solver/gc-stress | ✅ passou |  |
| sat-solver/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/gc-stress | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| spatial-index/build | ✅ passou |  |
| spatial-index/gc-stress | ✅ passou |  |
| spatial-index/run | ✅ passou |  |
| text-columns/build | ✅ passou |  |
| text-columns/gc-stress | ✅ passou |  |
| text-columns/run | ✅ passou |  |
| word-count/build | ✅ passou |  |
| word-count/gc-stress | ✅ passou |  |
| word-count/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 572,2 ± 8,9 | 163,0 ± 2,0 | não medido | 290,2 ± 6,7 | 354,2 ± 5,3 |
| calculator | 349,5 ± 9,2 | 315,7 ± 7,8 | não medido | 227,3 ± 8,3 | 299,7 ± 14,6 |
| crc32c | 5.093,2 ± 100,0 | 809,2 ± 12,2 | não medido | 3.288,2 ± 68,1 | 3.373,6 ± 72,4 |
| crc32c-raw | 872,4 ± 17,6 | 276,7 ± 15,4 | não medido | 282,8 ± 9,7 | 345,8 ± 12,6 |
| csv-sum | 323,3 ± 6,7 | 344,9 ± 11,7 | não medido | 195,5 ± 7,2 | 264,8 ± 9,7 |
| exit-zero | 39,8 ± 1,5 | 39,2 ± 1,3 | não medido | 37,0 ± 1,0 | 104,5 ± 2,1 |
| fibonacci | 199,7 ± 6,6 | 111,7 ± 3,4 | não medido | 152,5 ± 6,4 | 219,1 ± 8,9 |
| graph-coloring | 288,1 ± 5,7 | 174,0 ± 3,4 | não medido | 776,0 ± 18,0 | 833,4 ± 13,7 |
| grep | 120,2 ± 3,6 | 95,7 ± 3,0 | não medido | 144,8 ± 4,8 | 218,8 ± 6,3 |
| json-reader | 743,2 ± 17,7 | 630,1 ± 19,7 | não medido | 690,5 ± 13,4 | 782,5 ± 17,0 |
| life | 441,4 ± 5,9 | 183,4 ± 3,7 | não medido | 487,8 ± 6,8 | 566,9 ± 9,8 |
| lzw | 522,0 ± 20,3 | 261,7 ± 14,2 | não medido | 1.055,1 ± 41,9 | 1.135,4 ± 35,9 |
| matmul | 132,8 ± 4,5 | 73,2 ± 2,4 | não medido | 94,8 ± 3,4 | 167,0 ± 6,1 |
| merge-sort | 384,3 ± 8,4 | 254,4 ± 6,6 | não medido | 335,5 ± 6,6 | 403,7 ± 8,3 |
| parser-tables | 362,9 ± 11,2 | 304,3 ± 9,0 | não medido | 776,5 ± 15,2 | 849,5 ± 18,8 |
| primes | 504,6 ± 16,2 | 284,6 ± 16,1 | não medido | 295,5 ± 15,7 | 350,6 ± 18,8 |
| sat-solver | 1.165,7 ± 28,4 | 605,6 ± 13,9 | não medido | 1.529,5 ± 77,9 | 1.643,6 ± 64,4 |
| search-tree | 609,5 ± 22,6 | 509,7 ± 25,9 | não medido | 535,2 ± 32,1 | 605,5 ± 28,5 |
| spatial-index | 498,1 ± 13,8 | 405,0 ± 10,0 | não medido | 961,4 ± 29,9 | 1.039,7 ± 43,0 |
| text-columns | 97,7 ± 2,3 | 90,7 ± 3,3 | não medido | 117,3 ± 4,2 | 192,0 ± 6,8 |
| word-count | 190,4 ± 5,1 | 136,6 ± 5,0 | não medido | 292,6 ± 7,7 | 364,8 ± 11,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
