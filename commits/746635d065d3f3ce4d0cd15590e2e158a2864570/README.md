# Aprovado: 746635d

Validado no host da sessão em 2026-12-26T20:44:17.898Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 3 s |
| Testes das ferramentas | ✅ passou | 47 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 7628341: 1471 s |
| Comparação no Linux | ✅ passou | 1728 s |
| Comparação no Windows (Wine) | ✅ passou | 1194 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c | instruções | medidas anteriores | 9.865.011.362 | 12.817.795.424 | 29,9% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.089.496.260 | 4,4% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,07 | 1,38 | 29,5% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.084 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 34.203 | 15,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.757 | 15,1% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 28.160 | 12,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 73.728 | 14,3% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 17.920 | 19.968 | 11,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 74944550e349. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 465,9 ± 23,0 | 118,8 ± 5,5 | 256,4 ± 8,4 | 201,6 ± 27,3 | 208,8 ± 30,5 |
| calculator | 145,5 ± 27,4 | 105,0 ± 20,7 | 329,0 ± 24,7 | 147,4 ± 9,5 | 165,8 ± 18,3 |
| crc32c | 4.951,8 ± 303,3 | 941,1 ± 10,2 | 3.493,6 ± 105,4 | 859,8 ± 163,0 | 867,0 ± 27,4 |
| crc32c-raw | 395,7 ± 9,9 | 266,6 ± 6,6 | 456,8 ± 8,0 | 244,5 ± 5,9 | 250,1 ± 15,2 |
| csv-sum | 120,0 ± 14,2 | 116,4 ± 17,0 | 483,3 ± 14,3 | 161,2 ± 4,7 | 175,8 ± 27,4 |
| exit-zero | 3,3 ± 0,2 | 3,3 ± 0,2 | 63,4 ± 4,8 | 3,0 ± 0,2 | 4,6 ± 0,2 |
| fibonacci | 194,8 ± 15,2 | 93,9 ± 12,6 | 365,9 ± 46,7 | 156,6 ± 13,2 | 155,0 ± 14,0 |
| graph-coloring | 214,0 ± 24,6 | 131,9 ± 5,6 | 1.129,2 ± 71,8 | 512,4 ± 87,8 | 534,9 ± 76,5 |
| grep | 82,5 ± 13,4 | 53,6 ± 6,2 | 283,5 ± 15,5 | 93,0 ± 13,2 | 88,4 ± 17,0 |
| json-reader | 347,5 ± 52,3 | 249,0 ± 39,7 | 551,2 ± 35,6 | 461,5 ± 15,4 | 465,4 ± 43,6 |
| life | 260,8 ± 37,2 | 144,1 ± 30,9 | 478,7 ± 17,3 | 253,9 ± 18,1 | 265,4 ± 56,3 |
| lzw | 312,0 ± 30,7 | 195,8 ± 15,0 | 1.467,6 ± 56,7 | 737,5 ± 94,0 | 771,7 ± 81,3 |
| matmul | 84,3 ± 2,1 | 21,4 ± 1,5 | 131,6 ± 3,4 | 51,2 ± 1,4 | 53,9 ± 5,7 |
| merge-sort | 243,5 ± 30,1 | 133,8 ± 9,8 | 589,9 ± 15,6 | 255,6 ± 25,3 | 297,6 ± 31,8 |
| parser-tables | 207,4 ± 34,1 | 163,3 ± 33,4 | 1.196,9 ± 48,9 | 642,6 ± 22,2 | 636,9 ± 31,2 |
| primes | 235,4 ± 5,3 | 120,1 ± 8,3 | 233,7 ± 5,6 | 136,3 ± 3,9 | 139,5 ± 9,3 |
| sat-solver | 907,5 ± 38,4 | 596,6 ± 47,6 | 1.770,5 ± 69,8 | 1.192,3 ± 18,8 | 1.213,7 ± 66,0 |
| search-tree | 297,0 ± 13,1 | 332,4 ± 28,2 | 589,6 ± 15,8 | 334,6 ± 8,0 | 342,4 ± 11,0 |
| spatial-index | 318,0 ± 34,0 | 261,1 ± 34,5 | 970,5 ± 35,6 | 510,5 ± 27,5 | 510,7 ± 26,3 |
| text-columns | 30,2 ± 4,3 | 22,2 ± 2,3 | 167,4 ± 5,8 | 49,9 ± 9,5 | 52,2 ± 8,1 |
| word-count | 151,5 ± 8,5 | 90,5 ± 8,0 | 695,2 ± 21,4 | 241,5 ± 30,5 | 245,2 ± 6,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 2a0f5466e8c6. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 480,5 ± 10,1 | 143,6 ± 3,0 | não medido | 220,9 ± 4,1 | 262,2 ± 4,6 |
| calculator | 297,8 ± 6,8 | 284,4 ± 4,6 | não medido | 160,9 ± 2,9 | 201,2 ± 3,6 |
| crc32c | 4.753,6 ± 114,7 | 961,0 ± 8,5 | não medido | 856,0 ± 10,2 | 894,1 ± 18,0 |
| crc32c-raw | 419,9 ± 14,0 | 297,9 ± 2,8 | não medido | 269,7 ± 2,0 | 309,2 ± 5,1 |
| csv-sum | 312,9 ± 5,1 | 312,5 ± 2,8 | não medido | 180,6 ± 5,2 | 218,8 ± 11,0 |
| exit-zero | 33,6 ± 1,6 | 32,9 ± 1,1 | não medido | 31,9 ± 1,7 | 68,7 ± 3,0 |
| fibonacci | 181,4 ± 12,2 | 110,4 ± 4,6 | não medido | 164,1 ± 5,1 | 207,3 ± 9,0 |
| graph-coloring | 250,5 ± 9,0 | 159,7 ± 6,4 | não medido | 543,7 ± 16,7 | 589,1 ± 45,4 |
| grep | 119,9 ± 13,4 | 87,5 ± 5,6 | não medido | 114,8 ± 11,2 | 154,5 ± 11,3 |
| json-reader | 643,3 ± 20,5 | 560,9 ± 22,1 | não medido | 484,2 ± 18,5 | 520,7 ± 15,3 |
| life | 307,2 ± 3,3 | 166,5 ± 2,9 | não medido | 268,3 ± 2,9 | 304,5 ± 6,0 |
| lzw | 331,1 ± 8,1 | 237,4 ± 6,6 | não medido | 761,4 ± 16,7 | 804,9 ± 35,1 |
| matmul | 110,7 ± 2,3 | 49,0 ± 1,9 | não medido | 76,7 ± 2,1 | 113,4 ± 3,3 |
| merge-sort | 330,4 ± 7,9 | 248,3 ± 7,4 | não medido | 286,2 ± 4,8 | 327,6 ± 8,5 |
| parser-tables | 407,7 ± 38,5 | 347,2 ± 8,2 | não medido | 672,7 ± 27,8 | 750,1 ± 47,5 |
| primes | 276,3 ± 8,4 | 163,1 ± 5,5 | não medido | 168,0 ± 9,2 | 223,5 ± 9,8 |
| sat-solver | 1.020,9 ± 55,1 | 666,5 ± 56,6 | não medido | 1.391,3 ± 112,4 | 1.423,7 ± 114,6 |
| search-tree | 418,2 ± 21,2 | 456,4 ± 18,7 | não medido | 396,1 ± 32,0 | 437,2 ± 15,8 |
| spatial-index | 386,1 ± 24,1 | 338,8 ± 20,9 | não medido | 596,3 ± 39,0 | 654,8 ± 51,8 |
| text-columns | 85,5 ± 3,7 | 74,1 ± 3,6 | não medido | 82,0 ± 5,5 | 122,2 ± 7,2 |
| word-count | 180,2 ± 3,4 | 125,1 ± 3,1 | não medido | 275,9 ± 5,0 | 310,7 ± 7,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
