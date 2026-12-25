# Aprovado: 992097b

Validado no host da sessão em 2026-12-25T11:43:41.521Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 50 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 10035351: 875 s |
| Comparação no Linux | ✅ passou | 1934 s |
| Comparação no Windows (Wine) | ✅ passou | 1462 s |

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
| Linux | lzw | instruções | medidas anteriores | 4.393.124.101 | 4.701.236.054 | 7,0% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.259 | 34.203 | 16,9% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | primes | bytes do binário | medidas anteriores | 11.214 | 12.398 | 10,6% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 22.996 | 25.412 | 10,5% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 40.448 | 11,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 27.648 | 10,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 71.680 | 11,1% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 8c1131452f42. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 551,2 ± 5,0 | 136,7 ± 1,9 | 295,4 ± 5,3 | 244,0 ± 7,6 | 243,4 ± 3,9 |
| calculator | 106,2 ± 1,7 | 79,3 ± 1,6 | 345,9 ± 7,6 | 161,0 ± 2,5 | 162,6 ± 1,1 |
| crc32c | 4.655,8 ± 33,1 | 728,2 ± 4,0 | 2.869,2 ± 31,4 | 2.938,0 ± 23,7 | 2.946,6 ± 23,5 |
| crc32c-raw | 751,0 ± 7,8 | 217,3 ± 1,7 | 425,3 ± 4,5 | 249,8 ± 2,2 | 251,3 ± 1,9 |
| csv-sum | 116,2 ± 1,9 | 103,8 ± 1,5 | 490,7 ± 19,6 | 138,9 ± 1,4 | 143,2 ± 2,1 |
| exit-zero | 3,0 ± 0,2 | 3,0 ± 0,1 | 53,8 ± 1,1 | 2,4 ± 0,1 | 3,2 ± 0,1 |
| fibonacci | 141,7 ± 1,8 | 73,3 ± 0,8 | 341,2 ± 4,2 | 120,6 ± 1,6 | 121,2 ± 1,3 |
| graph-coloring | 219,4 ± 7,1 | 121,8 ± 3,1 | 1.238,8 ± 48,5 | 615,5 ± 45,2 | 610,6 ± 33,6 |
| grep | 69,2 ± 0,8 | 43,3 ± 0,4 | 254,4 ± 3,1 | 79,6 ± 1,6 | 81,1 ± 1,2 |
| json-reader | 329,6 ± 11,5 | 248,3 ± 8,6 | 571,4 ± 27,4 | 655,3 ± 36,7 | 645,1 ± 33,8 |
| life | 355,2 ± 6,8 | 128,0 ± 3,2 | 479,1 ± 9,8 | 403,8 ± 7,6 | 405,2 ± 8,1 |
| lzw | 410,6 ± 19,5 | 180,0 ± 4,9 | 1.418,8 ± 72,5 | 892,9 ± 42,3 | 891,4 ± 41,3 |
| matmul | 89,2 ± 2,6 | 35,9 ± 0,7 | 150,3 ± 6,0 | 55,1 ± 1,8 | 57,4 ± 1,5 |
| merge-sort | 237,5 ± 5,0 | 111,5 ± 2,6 | 566,5 ± 20,5 | 278,7 ± 8,8 | 277,6 ± 8,2 |
| parser-tables | 198,9 ± 2,8 | 132,8 ± 2,7 | 1.148,2 ± 48,4 | 653,6 ± 13,2 | 654,4 ± 15,4 |
| primes | 443,5 ± 13,2 | 229,7 ± 7,2 | 343,7 ± 10,2 | 243,1 ± 5,3 | 241,1 ± 9,2 |
| sat-solver | 1.029,2 ± 13,9 | 528,3 ± 8,5 | 1.811,3 ± 119,7 | 1.314,9 ± 41,7 | 1.298,5 ± 39,9 |
| search-tree | 495,3 ± 15,5 | 352,9 ± 14,1 | 737,7 ± 25,1 | 466,0 ± 15,8 | 472,9 ± 21,6 |
| spatial-index | 335,8 ± 10,3 | 266,8 ± 5,7 | 1.392,4 ± 53,4 | 753,0 ± 29,7 | 770,2 ± 29,7 |
| text-columns | 25,7 ± 0,6 | 18,9 ± 0,7 | 186,1 ± 8,4 | 57,4 ± 2,4 | 58,6 ± 1,8 |
| word-count | 140,8 ± 1,9 | 78,8 ± 0,6 | 627,4 ± 9,2 | 213,4 ± 4,0 | 215,3 ± 3,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 485e89df6b8d. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 605,8 ± 16,3 | 174,7 ± 3,1 | não medido | 293,5 ± 11,2 | 334,6 ± 15,8 |
| calculator | 316,4 ± 5,4 | 292,2 ± 5,3 | não medido | 204,6 ± 5,7 | 246,5 ± 8,9 |
| crc32c | 4.776,5 ± 33,7 | 773,2 ± 4,9 | não medido | 2.986,4 ± 42,8 | 3.002,6 ± 48,8 |
| crc32c-raw | 875,9 ± 14,3 | 280,2 ± 5,1 | não medido | 290,0 ± 4,9 | 329,3 ± 5,0 |
| csv-sum | 326,7 ± 6,2 | 337,2 ± 4,8 | não medido | 178,8 ± 4,7 | 221,5 ± 5,1 |
| exit-zero | 41,9 ± 2,1 | 42,4 ± 1,4 | não medido | 40,9 ± 1,8 | 82,2 ± 3,0 |
| fibonacci | 191,9 ± 2,4 | 108,9 ± 3,0 | não medido | 153,5 ± 3,3 | 193,6 ± 3,4 |
| graph-coloring | 269,1 ± 5,8 | 165,9 ± 1,8 | não medido | 677,4 ± 10,5 | 730,3 ± 23,7 |
| grep | 113,2 ± 1,9 | 91,2 ± 2,8 | não medido | 113,7 ± 3,4 | 158,4 ± 3,3 |
| json-reader | 660,7 ± 12,6 | 561,4 ± 8,5 | não medido | 635,9 ± 6,0 | 677,7 ± 15,8 |
| life | 423,8 ± 40,6 | 174,4 ± 6,5 | não medido | 430,1 ± 11,1 | 481,4 ± 23,0 |
| lzw | 486,6 ± 14,2 | 245,4 ± 7,8 | não medido | 976,0 ± 33,5 | 1.022,3 ± 21,7 |
| matmul | 129,5 ± 6,0 | 74,6 ± 2,7 | não medido | 92,6 ± 5,3 | 139,1 ± 6,0 |
| merge-sort | 361,7 ± 10,5 | 238,6 ± 4,4 | não medido | 320,9 ± 3,3 | 364,4 ± 7,3 |
| parser-tables | 362,5 ± 8,0 | 311,1 ± 6,0 | não medido | 709,4 ± 23,6 | 754,3 ± 20,5 |
| primes | 449,4 ± 12,7 | 262,6 ± 7,0 | não medido | 282,5 ± 13,2 | 318,6 ± 7,8 |
| sat-solver | 1.117,9 ± 30,2 | 587,8 ± 25,5 | não medido | 1.415,3 ± 31,4 | 1.447,2 ± 36,4 |
| search-tree | 580,2 ± 14,0 | 478,1 ± 10,1 | não medido | 474,4 ± 9,5 | 510,7 ± 11,0 |
| spatial-index | 448,4 ± 13,8 | 358,8 ± 12,7 | não medido | 830,0 ± 30,5 | 892,9 ± 52,5 |
| text-columns | 83,6 ± 2,2 | 76,9 ± 1,8 | não medido | 86,3 ± 2,8 | 124,1 ± 2,4 |
| word-count | 174,2 ± 2,3 | 127,1 ± 2,5 | não medido | 248,7 ± 3,1 | 287,7 ± 5,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
