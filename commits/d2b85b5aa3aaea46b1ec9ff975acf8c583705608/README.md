# Aprovado: d2b85b5

Validado no host da sessão em 2026-12-25T14:00:03.087Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 50 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 13809755: 1237 s |
| Comparação no Linux | ✅ passou | 1896 s |
| Comparação no Windows (Wine) | ✅ passou | 1532 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | instruções | medidas anteriores | 1.422.162.317 | 1.498.222.499 | 5,3% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.076.874.701 | 3,2% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 10.641 | 12.385 | 16,4% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 10.801 | 12.401 | 14,8% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 40.246 | 46.934 | 16,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 22.732 | 25.356 | 11,5% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.084 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.259 | 34.203 | 16,9% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.757 | 15,1% |  |
| Linux | primes | bytes do binário | medidas anteriores | 11.214 | 12.398 | 10,6% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 22.996 | 25.412 | 10,5% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 40.448 | 11,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 28.160 | 12,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 73.216 | 13,5% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 a16ece68059b. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 537,0 ± 3,2 | 131,6 ± 0,9 | 275,8 ± 3,7 | 235,9 ± 4,0 | 238,9 ± 3,9 |
| calculator | 104,3 ± 0,9 | 78,6 ± 1,2 | 325,4 ± 11,1 | 152,6 ± 4,0 | 154,8 ± 2,9 |
| crc32c | 4.659,0 ± 26,1 | 731,1 ± 5,5 | 2.886,2 ± 27,5 | 2.940,2 ± 17,0 | 2.940,0 ± 15,7 |
| crc32c-raw | 738,3 ± 5,7 | 216,1 ± 0,9 | 420,9 ± 3,4 | 249,0 ± 1,1 | 249,5 ± 1,1 |
| csv-sum | 114,0 ± 0,9 | 101,8 ± 0,4 | 472,6 ± 12,0 | 136,1 ± 1,7 | 139,5 ± 1,1 |
| exit-zero | 3,2 ± 0,2 | 3,4 ± 0,3 | 55,3 ± 1,3 | 2,5 ± 0,2 | 3,3 ± 0,1 |
| fibonacci | 142,5 ± 2,4 | 73,6 ± 1,2 | 340,0 ± 4,9 | 120,4 ± 2,7 | 121,8 ± 2,5 |
| graph-coloring | 218,1 ± 3,7 | 123,0 ± 4,1 | 1.254,2 ± 38,7 | 598,0 ± 17,0 | 603,7 ± 26,5 |
| grep | 70,3 ± 1,1 | 44,2 ± 0,6 | 258,7 ± 6,4 | 81,6 ± 2,7 | 82,9 ± 1,9 |
| json-reader | 316,9 ± 13,4 | 240,2 ± 5,8 | 542,1 ± 32,8 | 570,7 ± 19,6 | 578,8 ± 23,3 |
| life | 348,3 ± 4,4 | 124,2 ± 2,3 | 447,8 ± 9,0 | 397,4 ± 5,1 | 395,8 ± 8,4 |
| lzw | 404,2 ± 18,8 | 179,9 ± 4,0 | 1.411,0 ± 61,1 | 861,1 ± 29,5 | 861,6 ± 37,5 |
| matmul | 82,8 ± 1,0 | 33,6 ± 0,4 | 129,8 ± 2,5 | 50,4 ± 1,4 | 51,9 ± 1,1 |
| merge-sort | 226,7 ± 2,3 | 106,3 ± 1,1 | 499,6 ± 11,6 | 256,2 ± 3,4 | 256,2 ± 3,3 |
| parser-tables | 205,4 ± 9,1 | 137,6 ± 4,5 | 1.224,1 ± 42,7 | 657,1 ± 42,0 | 670,8 ± 46,0 |
| primes | 413,6 ± 23,0 | 230,1 ± 15,3 | 356,8 ± 19,0 | 249,6 ± 17,5 | 246,6 ± 13,5 |
| sat-solver | 1.066,6 ± 30,4 | 545,0 ± 26,2 | 1.998,9 ± 155,0 | 1.349,6 ± 122,7 | 1.349,5 ± 50,4 |
| search-tree | 464,0 ± 15,1 | 323,3 ± 12,8 | 659,5 ± 22,5 | 413,7 ± 11,9 | 416,5 ± 12,6 |
| spatial-index | 328,9 ± 6,5 | 253,7 ± 5,8 | 1.289,9 ± 41,2 | 704,1 ± 21,3 | 703,4 ± 11,0 |
| text-columns | 24,9 ± 0,7 | 18,2 ± 0,3 | 169,2 ± 2,6 | 51,7 ± 0,8 | 53,1 ± 0,7 |
| word-count | 142,1 ± 2,2 | 80,0 ± 1,2 | 641,4 ± 15,2 | 212,7 ± 6,1 | 213,9 ± 4,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 906c0e6e7c65. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 591,7 ± 7,3 | 169,5 ± 4,3 | não medido | 279,6 ± 3,9 | 322,6 ± 4,6 |
| calculator | 316,2 ± 4,4 | 288,4 ± 5,2 | não medido | 194,8 ± 6,8 | 237,1 ± 9,7 |
| crc32c | 4.873,9 ± 202,1 | 767,4 ± 12,4 | não medido | 2.976,0 ± 141,4 | 3.030,3 ± 69,4 |
| crc32c-raw | 875,8 ± 8,2 | 282,4 ± 7,0 | não medido | 290,2 ± 6,1 | 330,8 ± 5,6 |
| csv-sum | 334,5 ± 17,9 | 347,0 ± 14,8 | não medido | 186,9 ± 10,4 | 211,0 ± 13,7 |
| exit-zero | 36,3 ± 2,0 | 36,3 ± 1,0 | não medido | 34,8 ± 2,3 | 75,2 ± 4,8 |
| fibonacci | 196,3 ± 17,3 | 107,9 ± 8,1 | não medido | 156,0 ± 11,8 | 190,4 ± 6,4 |
| graph-coloring | 290,3 ± 17,1 | 168,8 ± 8,0 | não medido | 783,1 ± 35,2 | 833,9 ± 37,5 |
| grep | 127,9 ± 11,1 | 103,0 ± 6,8 | não medido | 130,1 ± 8,7 | 178,9 ± 12,5 |
| json-reader | 857,9 ± 48,4 | 722,0 ± 104,5 | não medido | 765,2 ± 61,4 | 775,4 ± 46,9 |
| life | 434,7 ± 18,9 | 180,7 ± 14,4 | não medido | 445,1 ± 25,7 | 472,8 ± 22,1 |
| lzw | 533,5 ± 27,6 | 262,5 ± 21,8 | não medido | 1.022,9 ± 58,4 | 1.073,2 ± 77,3 |
| matmul | 120,0 ± 3,5 | 70,1 ± 2,9 | não medido | 87,3 ± 4,0 | 129,8 ± 4,5 |
| merge-sort | 370,3 ± 14,4 | 245,3 ± 14,6 | não medido | 326,8 ± 9,3 | 364,9 ± 10,5 |
| parser-tables | 405,4 ± 29,7 | 347,1 ± 21,2 | não medido | 778,2 ± 51,9 | 807,3 ± 41,7 |
| primes | 461,2 ± 24,5 | 285,4 ± 17,5 | não medido | 284,4 ± 10,6 | 335,6 ± 15,0 |
| sat-solver | 1.200,2 ± 56,8 | 641,4 ± 25,3 | não medido | 1.611,9 ± 121,3 | 1.626,3 ± 113,4 |
| search-tree | 602,2 ± 26,0 | 499,1 ± 17,1 | não medido | 495,3 ± 17,9 | 549,7 ± 26,0 |
| spatial-index | 479,3 ± 28,0 | 388,7 ± 26,9 | não medido | 927,4 ± 43,5 | 945,8 ± 59,1 |
| text-columns | 99,3 ± 8,7 | 89,9 ± 5,8 | não medido | 102,6 ± 9,4 | 148,8 ± 10,7 |
| word-count | 185,3 ± 5,4 | 133,8 ± 4,8 | não medido | 258,1 ± 10,2 | 301,2 ± 9,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
