# Aprovado: d7180c7

Validado no host da sessão em 2026-12-27T11:12:16.858Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 4 s |
| Testes das ferramentas | ✅ passou | 61 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 14096396: 1639 s |
| Comparação no Linux | ✅ passou | 1475 s |
| Comparação no Windows (Wine) | ✅ passou | 977 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c | instruções | medidas anteriores | 9.865.011.362 | 12.817.795.424 | 29,9% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.099.896.544 | 5,4% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 41.638 | 46.790 | 12,4% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.084 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 34.203 | 15,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.757 | 15,1% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 40.960 | 12,7% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 29.184 | 16,3% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 74.752 | 15,9% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 17.920 | 19.968 | 11,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 492a7635f494. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 398,1 ± 20,0 | 102,3 ± 12,4 | 222,1 ± 5,3 | 172,0 ± 11,7 | 181,7 ± 39,5 |
| calculator | 88,4 ± 3,5 | 68,9 ± 4,7 | 269,7 ± 7,2 | 116,6 ± 5,5 | 120,0 ± 3,4 |
| crc32c | 3.847,9 ± 44,7 | 841,2 ± 1,6 | 2.951,8 ± 20,1 | 754,7 ± 6,8 | 757,7 ± 8,1 |
| crc32c-raw | 268,8 ± 1,9 | 219,6 ± 6,0 | 401,7 ± 2,8 | 219,5 ± 1,1 | 221,1 ± 2,4 |
| csv-sum | 95,5 ± 1,7 | 91,6 ± 0,8 | 454,6 ± 4,6 | 143,2 ± 1,7 | 148,9 ± 3,2 |
| exit-zero | 2,8 ± 0,1 | 2,7 ± 0,1 | 53,6 ± 1,7 | 2,5 ± 0,1 | 3,9 ± 0,1 |
| fibonacci | 141,6 ± 0,8 | 69,4 ± 0,8 | 306,0 ± 2,5 | 119,3 ± 0,5 | 121,0 ± 1,6 |
| graph-coloring | 178,2 ± 2,2 | 110,8 ± 2,1 | 1.016,5 ± 15,6 | 457,7 ± 12,4 | 462,7 ± 10,2 |
| grep | 60,4 ± 0,6 | 40,2 ± 0,2 | 235,4 ± 3,4 | 74,0 ± 0,9 | 76,5 ± 1,0 |
| json-reader | 260,3 ± 1,8 | 198,1 ± 2,6 | 430,8 ± 4,3 | 450,3 ± 7,8 | 456,2 ± 8,6 |
| life | 229,3 ± 1,6 | 115,3 ± 1,8 | 433,4 ± 3,3 | 213,4 ± 1,4 | 216,8 ± 1,3 |
| lzw | 272,3 ± 8,6 | 184,7 ± 5,3 | 1.378,7 ± 22,6 | 682,2 ± 6,1 | 690,8 ± 9,6 |
| matmul | 74,4 ± 2,0 | 19,6 ± 0,6 | 127,2 ± 3,2 | 44,4 ± 0,7 | 46,9 ± 0,9 |
| merge-sort | 202,7 ± 6,6 | 117,4 ± 8,4 | 562,9 ± 11,2 | 237,5 ± 3,8 | 242,6 ± 17,8 |
| parser-tables | 184,0 ± 20,7 | 136,5 ± 31,0 | 1.031,9 ± 33,4 | 625,4 ± 15,6 | 634,8 ± 15,1 |
| primes | 220,1 ± 5,5 | 146,2 ± 4,6 | 255,9 ± 4,2 | 156,9 ± 3,3 | 157,0 ± 8,5 |
| sat-solver | 773,3 ± 5,3 | 499,1 ± 3,8 | 1.570,1 ± 28,7 | 1.098,1 ± 18,1 | 1.101,5 ± 21,3 |
| search-tree | 328,7 ± 9,1 | 344,5 ± 9,2 | 652,2 ± 16,0 | 391,6 ± 8,2 | 400,6 ± 8,3 |
| spatial-index | 268,6 ± 4,8 | 236,0 ± 5,2 | 1.052,2 ± 37,2 | 545,4 ± 17,4 | 563,2 ± 20,1 |
| text-columns | 22,7 ± 0,9 | 16,7 ± 2,6 | 147,0 ± 2,5 | 41,8 ± 1,2 | 44,0 ± 1,1 |
| word-count | 128,0 ± 1,3 | 77,3 ± 2,2 | 650,3 ± 11,2 | 222,0 ± 4,4 | 224,4 ± 5,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 12cc5d3a09bf. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 413,8 ± 2,7 | 126,6 ± 2,0 | não medido | 194,2 ± 2,2 | 230,3 ± 3,6 |
| calculator | 246,3 ± 1,6 | 235,7 ± 8,1 | não medido | 139,0 ± 2,2 | 174,7 ± 2,5 |
| crc32c | 3.955,2 ± 44,1 | 834,1 ± 8,7 | não medido | 778,7 ± 23,5 | 813,9 ± 7,4 |
| crc32c-raw | 320,1 ± 7,4 | 242,5 ± 13,9 | não medido | 241,6 ± 6,9 | 276,1 ± 5,8 |
| csv-sum | 259,2 ± 7,5 | 263,5 ± 6,9 | não medido | 161,8 ± 3,7 | 196,8 ± 3,0 |
| exit-zero | 27,8 ± 1,1 | 28,5 ± 0,9 | não medido | 27,0 ± 1,1 | 60,1 ± 1,4 |
| fibonacci | 137,0 ± 2,2 | 86,3 ± 2,4 | não medido | 133,6 ± 4,2 | 164,3 ± 6,8 |
| graph-coloring | 206,7 ± 8,0 | 141,0 ± 5,5 | não medido | 482,5 ± 14,9 | 520,4 ± 16,1 |
| grep | 88,3 ± 3,4 | 76,3 ± 2,8 | não medido | 95,9 ± 3,5 | 127,6 ± 4,2 |
| json-reader | 527,3 ± 17,2 | 460,7 ± 15,3 | não medido | 449,2 ± 15,4 | 486,0 ± 16,5 |
| life | 273,4 ± 6,8 | 143,7 ± 1,8 | não medido | 228,4 ± 9,4 | 270,7 ± 11,4 |
| lzw | 317,9 ± 18,9 | 230,7 ± 11,6 | não medido | 673,3 ± 29,6 | 714,2 ± 26,3 |
| matmul | 103,4 ± 6,9 | 49,3 ± 3,1 | não medido | 72,4 ± 3,7 | 115,0 ± 6,9 |
| merge-sort | 278,2 ± 10,9 | 207,0 ± 6,5 | não medido | 246,5 ± 12,6 | 283,6 ± 6,3 |
| parser-tables | 313,4 ± 14,2 | 276,9 ± 8,7 | não medido | 579,7 ± 20,9 | 623,3 ± 20,5 |
| primes | 224,3 ± 9,0 | 158,6 ± 9,7 | não medido | 172,1 ± 13,8 | 204,2 ± 13,3 |
| sat-solver | 794,2 ± 24,5 | 511,2 ± 10,4 | não medido | 1.071,1 ± 55,1 | 1.141,9 ± 31,8 |
| search-tree | 372,5 ± 20,0 | 424,4 ± 15,9 | não medido | 374,3 ± 16,0 | 405,9 ± 19,5 |
| spatial-index | 318,4 ± 13,7 | 300,7 ± 13,9 | não medido | 544,7 ± 24,0 | 571,0 ± 27,9 |
| text-columns | 66,5 ± 1,8 | 60,5 ± 1,8 | não medido | 68,3 ± 2,9 | 101,5 ± 2,4 |
| word-count | 144,1 ± 7,0 | 99,1 ± 5,6 | não medido | 232,3 ± 7,3 | 266,9 ± 6,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
