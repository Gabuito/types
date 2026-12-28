# Aprovado: cc2b2a7

Validado no host da sessão em 2026-12-28T15:43:47.935Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 46 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 13380394: 1686 s |
| Comparação no Linux | ✅ passou | 1768 s |
| Comparação no Windows (Wine) | ✅ passou | 1191 s |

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

Compilador: types com SHA-256 024ff7c5523d. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 453,5 ± 7,2 | 119,3 ± 2,6 | 253,4 ± 5,7 | 195,4 ± 3,2 | 201,5 ± 5,7 |
| calculator | 117,2 ± 5,6 | 93,5 ± 14,7 | 340,6 ± 12,9 | 147,8 ± 6,5 | 154,6 ± 17,8 |
| crc32c | 4.989,6 ± 279,4 | 976,0 ± 19,3 | 3.559,2 ± 180,7 | 871,1 ± 39,9 | 862,0 ± 32,4 |
| crc32c-raw | 412,1 ± 7,6 | 272,8 ± 6,9 | 455,0 ± 5,2 | 246,4 ± 2,7 | 250,0 ± 4,8 |
| csv-sum | 121,5 ± 5,0 | 114,8 ± 7,8 | 496,7 ± 12,0 | 166,8 ± 6,5 | 182,6 ± 24,6 |
| exit-zero | 2,9 ± 0,1 | 2,9 ± 0,3 | 59,7 ± 2,6 | 2,5 ± 0,3 | 4,1 ± 0,3 |
| fibonacci | 176,3 ± 4,5 | 90,7 ± 12,4 | 348,6 ± 7,4 | 148,5 ± 3,8 | 151,3 ± 2,5 |
| graph-coloring | 237,9 ± 26,2 | 140,9 ± 12,6 | 1.171,5 ± 55,6 | 545,6 ± 61,4 | 540,0 ± 53,7 |
| grep | 72,6 ± 8,9 | 52,4 ± 3,1 | 278,0 ± 11,5 | 81,8 ± 2,6 | 86,9 ± 15,1 |
| json-reader | 331,1 ± 60,2 | 240,6 ± 11,6 | 566,0 ± 34,3 | 484,3 ± 13,8 | 498,3 ± 79,7 |
| life | 259,4 ± 3,3 | 133,3 ± 14,1 | 474,2 ± 7,4 | 246,6 ± 2,1 | 250,0 ± 2,7 |
| lzw | 297,0 ± 31,2 | 200,0 ± 19,5 | 1.496,7 ± 52,2 | 745,9 ± 12,4 | 751,0 ± 15,2 |
| matmul | 85,3 ± 2,1 | 21,5 ± 1,1 | 133,2 ± 2,8 | 52,4 ± 1,5 | 55,2 ± 1,2 |
| merge-sort | 244,5 ± 16,4 | 137,0 ± 6,5 | 632,5 ± 13,4 | 271,1 ± 7,1 | 274,5 ± 18,8 |
| parser-tables | 235,4 ± 48,7 | 167,8 ± 8,5 | 1.314,2 ± 38,0 | 723,8 ± 56,2 | 738,0 ± 91,3 |
| primes | 260,0 ± 8,5 | 135,7 ± 9,4 | 248,0 ± 6,1 | 145,8 ± 8,0 | 148,6 ± 11,2 |
| sat-solver | 899,4 ± 9,3 | 586,9 ± 10,7 | 1.769,9 ± 74,4 | 1.210,8 ± 25,2 | 1.243,3 ± 95,0 |
| search-tree | 329,1 ± 31,8 | 355,3 ± 22,1 | 649,6 ± 29,5 | 383,6 ± 17,5 | 384,1 ± 21,4 |
| spatial-index | 318,0 ± 47,4 | 274,8 ± 19,2 | 1.089,2 ± 26,9 | 569,3 ± 24,4 | 600,5 ± 38,9 |
| text-columns | 27,1 ± 2,9 | 21,7 ± 1,9 | 169,1 ± 5,5 | 49,5 ± 0,8 | 52,5 ± 4,7 |
| word-count | 153,1 ± 4,4 | 95,2 ± 5,1 | 739,0 ± 25,6 | 271,3 ± 13,8 | 268,3 ± 39,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 47c2a00fd746. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 505,7 ± 21,9 | 148,9 ± 5,3 | não medido | 226,6 ± 4,7 | 273,9 ± 7,4 |
| calculator | 308,9 ± 8,1 | 289,6 ± 6,8 | não medido | 169,0 ± 3,6 | 211,4 ± 5,7 |
| crc32c | 4.945,6 ± 279,5 | 980,1 ± 14,6 | não medido | 870,8 ± 68,4 | 935,2 ± 31,7 |
| crc32c-raw | 440,9 ± 14,2 | 309,2 ± 3,8 | não medido | 274,4 ± 5,8 | 312,1 ± 7,1 |
| csv-sum | 317,8 ± 5,5 | 311,8 ± 5,2 | não medido | 192,3 ± 5,2 | 226,5 ± 5,2 |
| exit-zero | 30,0 ± 1,4 | 29,9 ± 1,0 | não medido | 29,3 ± 1,9 | 63,7 ± 3,2 |
| fibonacci | 180,9 ± 3,2 | 111,7 ± 7,5 | não medido | 165,0 ± 3,4 | 204,3 ± 9,9 |
| graph-coloring | 249,5 ± 16,8 | 164,1 ± 10,0 | não medido | 581,7 ± 30,4 | 628,3 ± 46,2 |
| grep | 106,4 ± 8,0 | 90,5 ± 6,3 | não medido | 118,0 ± 5,3 | 157,6 ± 7,5 |
| json-reader | 693,6 ± 78,4 | 596,8 ± 52,5 | não medido | 556,5 ± 69,9 | 580,5 ± 26,4 |
| life | 317,2 ± 13,2 | 171,2 ± 3,2 | não medido | 278,9 ± 6,8 | 316,0 ± 8,2 |
| lzw | 339,1 ± 7,0 | 247,4 ± 3,8 | não medido | 793,0 ± 48,8 | 831,5 ± 19,9 |
| matmul | 113,8 ± 2,9 | 50,3 ± 2,0 | não medido | 79,5 ± 2,7 | 120,2 ± 3,6 |
| merge-sort | 327,6 ± 4,0 | 245,8 ± 1,9 | não medido | 291,2 ± 4,8 | 328,8 ± 6,4 |
| parser-tables | 379,7 ± 4,2 | 342,0 ± 5,4 | não medido | 704,4 ± 11,6 | 751,6 ± 15,8 |
| primes | 269,2 ± 3,9 | 152,3 ± 3,3 | não medido | 158,0 ± 2,0 | 192,8 ± 2,7 |
| sat-solver | 921,0 ± 2,0 | 593,9 ± 3,4 | não medido | 1.208,0 ± 7,2 | 1.247,9 ± 7,5 |
| search-tree | 388,5 ± 7,7 | 441,2 ± 4,7 | não medido | 380,6 ± 11,7 | 410,1 ± 12,4 |
| spatial-index | 360,3 ± 5,2 | 323,1 ± 5,9 | não medido | 567,0 ± 11,3 | 610,2 ± 17,1 |
| text-columns | 76,9 ± 1,2 | 68,7 ± 1,4 | não medido | 75,6 ± 1,3 | 110,5 ± 1,9 |
| word-count | 177,2 ± 1,9 | 122,3 ± 2,8 | não medido | 278,9 ± 7,7 | 314,8 ± 10,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
