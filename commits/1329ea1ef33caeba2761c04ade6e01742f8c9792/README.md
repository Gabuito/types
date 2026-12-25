# Aprovado: 1329ea1

Validado no host da sessão em 2026-12-25T05:46:47.475Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 50 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 1255914: 686 s |
| Comparação no Linux | ✅ passou | 1974 s |
| Comparação no Windows (Wine) | ✅ passou | 1470 s |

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

Compilador: types com SHA-256 e5c96c72c0d5. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 586,7 ± 8,3 | 143,2 ± 3,2 | 305,0 ± 8,6 | 254,9 ± 5,9 | 261,8 ± 7,2 |
| calculator | 114,7 ± 3,6 | 86,0 ± 1,6 | 357,2 ± 10,5 | 158,2 ± 2,7 | 161,4 ± 3,3 |
| crc32c | 4.950,7 ± 172,0 | 764,8 ± 25,8 | 3.086,8 ± 118,8 | 3.085,9 ± 105,5 | 3.078,3 ± 103,0 |
| crc32c-raw | 749,5 ± 14,6 | 216,9 ± 2,7 | 421,0 ± 11,3 | 247,9 ± 2,5 | 248,9 ± 3,5 |
| csv-sum | 123,4 ± 3,9 | 109,0 ± 3,0 | 493,0 ± 13,0 | 141,1 ± 3,3 | 144,7 ± 3,0 |
| exit-zero | 3,0 ± 0,2 | 3,0 ± 0,2 | 55,2 ± 1,2 | 2,4 ± 0,2 | 3,2 ± 0,2 |
| fibonacci | 146,2 ± 3,5 | 74,8 ± 1,5 | 352,3 ± 6,8 | 118,0 ± 1,6 | 119,3 ± 2,2 |
| graph-coloring | 227,0 ± 7,4 | 126,4 ± 3,3 | 1.285,6 ± 38,7 | 623,2 ± 26,1 | 630,4 ± 23,2 |
| grep | 67,4 ± 1,7 | 42,8 ± 0,7 | 240,7 ± 4,6 | 71,6 ± 1,2 | 74,1 ± 1,9 |
| json-reader | 301,3 ± 6,1 | 231,1 ± 6,0 | 488,6 ± 11,9 | 532,0 ± 13,6 | 532,8 ± 11,8 |
| life | 377,4 ± 7,5 | 137,6 ± 2,8 | 484,3 ± 19,2 | 408,7 ± 11,5 | 411,3 ± 10,8 |
| lzw | 439,9 ± 18,6 | 191,0 ± 7,2 | 1.474,2 ± 47,0 | 924,1 ± 29,8 | 913,1 ± 26,8 |
| matmul | 92,4 ± 3,8 | 35,3 ± 0,5 | 146,3 ± 6,7 | 61,8 ± 3,7 | 65,3 ± 4,8 |
| merge-sort | 259,9 ± 25,8 | 120,9 ± 7,8 | 577,5 ± 36,0 | 312,5 ± 19,0 | 315,6 ± 25,0 |
| parser-tables | 219,7 ± 11,3 | 146,4 ± 7,6 | 1.212,7 ± 106,1 | 733,3 ± 31,3 | 737,5 ± 34,4 |
| primes | 437,2 ± 18,1 | 244,0 ± 10,6 | 373,2 ± 9,2 | 265,4 ± 5,8 | 265,5 ± 9,6 |
| sat-solver | 1.127,4 ± 18,7 | 572,0 ± 13,3 | 2.064,5 ± 156,3 | 1.473,8 ± 47,2 | 1.466,6 ± 45,9 |
| search-tree | 480,0 ± 18,3 | 339,5 ± 16,6 | 675,0 ± 27,7 | 436,6 ± 25,0 | 427,3 ± 11,7 |
| spatial-index | 355,6 ± 5,4 | 281,7 ± 10,2 | 1.426,8 ± 46,5 | 784,0 ± 20,7 | 788,2 ± 22,9 |
| text-columns | 26,0 ± 1,0 | 19,0 ± 0,7 | 172,6 ± 8,2 | 53,3 ± 2,0 | 56,0 ± 2,2 |
| word-count | 142,1 ± 2,7 | 79,5 ± 1,8 | 631,7 ± 13,1 | 210,4 ± 6,3 | 210,2 ± 4,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 dddac2fbb002. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 564,3 ± 1,1 | 161,3 ± 1,5 | não medido | 285,7 ± 2,2 | 344,1 ± 1,7 |
| calculator | 297,4 ± 2,6 | 272,8 ± 1,3 | não medido | 188,4 ± 2,3 | 249,7 ± 3,8 |
| crc32c | 4.873,0 ± 202,6 | 776,7 ± 26,4 | não medido | 3.159,9 ± 137,7 | 3.278,0 ± 145,2 |
| crc32c-raw | 921,2 ± 20,2 | 303,1 ± 11,2 | não medido | 308,9 ± 8,9 | 371,1 ± 13,9 |
| csv-sum | 364,8 ± 9,0 | 379,5 ± 10,3 | não medido | 213,9 ± 8,1 | 287,8 ± 7,0 |
| exit-zero | 40,7 ± 1,4 | 38,9 ± 2,1 | não medido | 37,5 ± 1,3 | 105,8 ± 4,2 |
| fibonacci | 201,7 ± 3,1 | 114,4 ± 2,8 | não medido | 153,1 ± 3,5 | 220,7 ± 6,2 |
| graph-coloring | 249,7 ± 8,7 | 156,7 ± 3,7 | não medido | 649,8 ± 31,3 | 713,6 ± 27,1 |
| grep | 105,5 ± 3,0 | 85,6 ± 2,7 | não medido | 128,4 ± 3,9 | 191,9 ± 5,0 |
| json-reader | 639,6 ± 24,0 | 542,8 ± 20,7 | não medido | 610,3 ± 17,7 | 693,3 ± 26,3 |
| life | 424,6 ± 17,6 | 173,0 ± 5,2 | não medido | 467,1 ± 13,5 | 530,8 ± 22,2 |
| lzw | 521,4 ± 29,0 | 261,7 ± 9,7 | não medido | 1.030,3 ± 50,6 | 1.118,7 ± 59,7 |
| matmul | 130,7 ± 3,5 | 72,7 ± 2,4 | não medido | 95,7 ± 3,9 | 170,8 ± 4,7 |
| merge-sort | 356,2 ± 7,2 | 237,7 ± 4,4 | não medido | 314,8 ± 5,3 | 374,0 ± 6,6 |
| parser-tables | 363,5 ± 18,6 | 312,6 ± 11,2 | não medido | 765,1 ± 41,2 | 822,8 ± 37,6 |
| primes | 480,3 ± 22,0 | 273,0 ± 18,7 | não medido | 288,4 ± 16,7 | 356,7 ± 19,6 |
| sat-solver | 1.052,7 ± 17,4 | 549,8 ± 7,7 | não medido | 1.303,5 ± 29,2 | 1.380,9 ± 42,1 |
| search-tree | 512,7 ± 18,6 | 405,0 ± 13,0 | não medido | 416,4 ± 17,2 | 484,5 ± 21,6 |
| spatial-index | 421,3 ± 12,0 | 333,7 ± 11,9 | não medido | 754,1 ± 32,3 | 810,2 ± 37,1 |
| text-columns | 79,9 ± 1,2 | 74,7 ± 1,7 | não medido | 95,8 ± 1,4 | 155,9 ± 2,2 |
| word-count | 172,1 ± 6,7 | 126,1 ± 3,8 | não medido | 257,7 ± 9,7 | 320,9 ± 13,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
