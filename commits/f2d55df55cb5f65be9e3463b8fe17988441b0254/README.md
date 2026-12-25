# Aprovado: f2d55df

Validado no host da sessão em 2026-12-25T17:48:14.826Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 3 s |
| Testes das ferramentas | ✅ passou | 57 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 15914333: 1494 s |
| Comparação no Linux | ✅ passou | 1947 s |
| Comparação no Windows (Wine) | ✅ passou | 1418 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | instruções | medidas anteriores | 1.422.162.317 | 1.498.222.457 | 5,3% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.076.874.071 | 3,2% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 10.641 | 12.385 | 16,4% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 10.801 | 12.401 | 14,8% |  |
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

Compilador: types com SHA-256 741db04c52de. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 542,1 ± 6,2 | 132,4 ± 1,8 | 284,9 ± 5,5 | 236,2 ± 2,8 | 239,2 ± 3,6 |
| calculator | 104,2 ± 0,6 | 78,0 ± 0,4 | 320,9 ± 4,0 | 152,5 ± 1,7 | 156,2 ± 1,7 |
| crc32c | 4.623,0 ± 5,8 | 726,6 ± 1,3 | 2.852,9 ± 3,5 | 2.920,1 ± 4,2 | 2.917,6 ± 4,2 |
| crc32c-raw | 732,1 ± 1,4 | 213,9 ± 0,7 | 412,6 ± 2,0 | 246,5 ± 0,6 | 247,9 ± 0,8 |
| csv-sum | 112,8 ± 0,4 | 100,8 ± 0,4 | 444,8 ± 5,0 | 133,7 ± 0,8 | 136,9 ± 1,1 |
| exit-zero | 2,6 ± 0,1 | 2,5 ± 0,1 | 49,3 ± 1,0 | 2,0 ± 0,1 | 2,7 ± 0,1 |
| fibonacci | 139,0 ± 0,3 | 71,9 ± 0,3 | 331,0 ± 1,6 | 117,7 ± 0,3 | 119,0 ± 0,5 |
| graph-coloring | 209,6 ± 4,6 | 117,2 ± 2,7 | 1.188,1 ± 35,9 | 528,6 ± 18,7 | 540,6 ± 19,6 |
| grep | 70,0 ± 2,3 | 44,4 ± 0,9 | 264,0 ± 7,8 | 81,1 ± 2,0 | 82,5 ± 1,7 |
| json-reader | 326,7 ± 16,0 | 239,6 ± 4,9 | 569,0 ± 22,3 | 596,6 ± 27,1 | 593,1 ± 15,8 |
| life | 351,5 ± 9,4 | 125,1 ± 2,9 | 458,1 ± 14,2 | 396,0 ± 10,4 | 399,8 ± 9,5 |
| lzw | 483,5 ± 35,9 | 199,1 ± 11,7 | 1.634,1 ± 111,5 | 957,9 ± 60,3 | 1.007,1 ± 99,1 |
| matmul | 88,6 ± 3,6 | 35,5 ± 0,8 | 144,4 ± 5,5 | 53,6 ± 1,8 | 55,3 ± 2,6 |
| merge-sort | 251,6 ± 11,0 | 115,2 ± 3,3 | 591,5 ± 31,7 | 297,2 ± 14,7 | 304,2 ± 25,8 |
| parser-tables | 219,1 ± 13,9 | 147,1 ± 8,9 | 1.387,8 ± 64,9 | 748,0 ± 37,5 | 753,3 ± 38,6 |
| primes | 465,3 ± 17,4 | 242,7 ± 20,8 | 365,5 ± 12,3 | 265,7 ± 18,3 | 259,1 ± 17,0 |
| sat-solver | 1.070,2 ± 41,1 | 543,2 ± 11,3 | 2.104,8 ± 130,3 | 1.406,3 ± 80,2 | 1.381,4 ± 44,8 |
| search-tree | 523,0 ± 18,5 | 380,5 ± 10,3 | 798,0 ± 15,3 | 496,2 ± 12,6 | 506,6 ± 14,9 |
| spatial-index | 333,0 ± 4,5 | 265,3 ± 5,8 | 1.352,3 ± 28,4 | 754,3 ± 18,2 | 755,7 ± 16,4 |
| text-columns | 24,7 ± 0,5 | 18,1 ± 0,3 | 171,0 ± 5,3 | 50,1 ± 1,6 | 51,9 ± 1,5 |
| word-count | 140,6 ± 2,0 | 79,0 ± 0,6 | 635,2 ± 12,9 | 220,1 ± 6,0 | 216,6 ± 4,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 9ab742516473. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 579,6 ± 4,5 | 166,6 ± 2,3 | não medido | 275,1 ± 3,9 | 316,8 ± 7,1 |
| calculator | 305,7 ± 5,4 | 278,4 ± 5,3 | não medido | 189,6 ± 3,5 | 230,3 ± 4,8 |
| crc32c | 4.708,1 ± 47,1 | 763,5 ± 4,8 | não medido | 2.906,5 ± 18,8 | 2.934,1 ± 18,9 |
| crc32c-raw | 866,1 ± 4,8 | 274,0 ± 2,3 | não medido | 283,1 ± 2,6 | 322,6 ± 3,9 |
| csv-sum | 317,2 ± 5,0 | 333,9 ± 4,1 | não medido | 174,5 ± 4,6 | 217,8 ± 7,2 |
| exit-zero | 38,2 ± 2,2 | 38,3 ± 1,9 | não medido | 36,2 ± 1,5 | 78,7 ± 2,8 |
| fibonacci | 187,0 ± 3,6 | 104,7 ± 2,1 | não medido | 148,1 ± 1,1 | 186,5 ± 2,6 |
| graph-coloring | 260,3 ± 4,1 | 162,0 ± 2,9 | não medido | 628,2 ± 10,3 | 666,1 ± 12,1 |
| grep | 104,1 ± 2,7 | 85,4 ± 2,4 | não medido | 110,5 ± 1,9 | 151,6 ± 3,6 |
| json-reader | 630,7 ± 3,3 | 537,2 ± 6,4 | não medido | 609,3 ± 15,8 | 654,0 ± 15,4 |
| life | 393,7 ± 2,3 | 158,5 ± 2,0 | não medido | 401,8 ± 4,0 | 445,3 ± 6,1 |
| lzw | 476,6 ± 14,3 | 234,9 ± 7,5 | não medido | 937,2 ± 16,3 | 982,6 ± 23,1 |
| matmul | 120,9 ± 3,2 | 70,6 ± 2,7 | não medido | 88,1 ± 3,5 | 130,2 ± 3,2 |
| merge-sort | 350,7 ± 3,4 | 231,1 ± 3,1 | não medido | 314,7 ± 5,2 | 353,4 ± 4,9 |
| parser-tables | 363,2 ± 4,7 | 312,9 ± 2,8 | não medido | 732,9 ± 17,1 | 774,8 ± 15,5 |
| primes | 427,7 ± 30,4 | 255,6 ± 14,2 | não medido | 259,9 ± 17,9 | 303,9 ± 16,9 |
| sat-solver | 1.093,6 ± 16,6 | 572,2 ± 8,7 | não medido | 1.408,6 ± 21,7 | 1.450,0 ± 23,6 |
| search-tree | 621,3 ± 11,7 | 527,5 ± 13,6 | não medido | 521,2 ± 14,2 | 565,9 ± 10,9 |
| spatial-index | 435,6 ± 11,4 | 354,0 ± 10,6 | não medido | 814,3 ± 37,5 | 856,3 ± 43,6 |
| text-columns | 83,6 ± 1,7 | 77,9 ± 1,8 | não medido | 88,8 ± 2,7 | 128,4 ± 5,3 |
| word-count | 178,1 ± 2,5 | 129,3 ± 2,0 | não medido | 262,4 ± 6,4 | 308,1 ± 5,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
