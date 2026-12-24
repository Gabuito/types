# Aprovado: 921838b

Validado no host da sessão em 2026-12-24T17:12:24.862Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 57 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 10325099: 529 s |
| Comparação no Linux | ✅ passou | 2443 s |
| Comparação no Windows (Wine) | ✅ passou | 1909 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 59,00 | 86,00 | 45,8% |  |
| Linux | search-tree | bytes do binário | 29.139 | 32.682 | 12,2% |  |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 1,81 | 2,44 | 34,9% |  |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | 0,98 | 1,29 | 32,2% |  |
| Windows (Wine) | search-tree | bytes do binário | 27.648 | 31.232 | 13,0% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 f3a29ac4c17f. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 567,2 ± 12,3 | 140,7 ± 2,6 | 302,7 ± 8,7 | 252,9 ± 4,8 | 254,2 ± 8,4 |
| calculator | 107,1 ± 1,8 | 81,3 ± 2,1 | 347,8 ± 9,9 | 156,8 ± 3,6 | 159,1 ± 3,4 |
| crc32c | 5.287,3 ± 266,8 | 811,8 ± 25,6 | 3.238,3 ± 138,3 | 3.371,8 ± 257,2 | 3.298,9 ± 170,6 |
| crc32c-raw | 926,0 ± 69,1 | 283,0 ± 36,7 | 602,4 ± 92,3 | 296,7 ± 14,7 | 309,4 ± 17,0 |
| csv-sum | 172,4 ± 26,7 | 162,4 ± 30,3 | 700,8 ± 58,7 | 207,1 ± 23,3 | 207,8 ± 27,2 |
| exit-zero | 4,4 ± 0,4 | 4,6 ± 0,6 | 75,9 ± 5,1 | 3,7 ± 0,4 | 4,8 ± 0,5 |
| fibonacci | 190,2 ± 29,0 | 95,6 ± 16,3 | 559,4 ± 90,3 | 148,1 ± 16,9 | 154,3 ± 14,7 |
| graph-coloring | 243,2 ± 15,3 | 132,7 ± 5,1 | 1.472,6 ± 183,8 | 717,8 ± 67,0 | 724,5 ± 56,5 |
| grep | 71,7 ± 1,1 | 45,0 ± 0,7 | 270,0 ± 7,4 | 83,5 ± 1,5 | 87,2 ± 1,5 |
| json-reader | 347,6 ± 34,8 | 278,3 ± 32,5 | 617,8 ± 60,2 | 684,1 ± 60,7 | 675,3 ± 59,4 |
| life | 405,6 ± 28,7 | 142,9 ± 10,6 | 551,4 ± 29,6 | 475,0 ± 27,3 | 477,4 ± 37,7 |
| lzw | 556,0 ± 61,9 | 232,3 ± 32,1 | 1.888,1 ± 169,7 | 1.122,5 ± 132,1 | 1.197,0 ± 108,4 |
| matmul | 94,0 ± 3,2 | 37,1 ± 0,5 | 155,0 ± 8,3 | 71,4 ± 23,8 | 67,9 ± 5,5 |
| merge-sort | 270,3 ± 20,6 | 126,2 ± 11,4 | 626,0 ± 26,2 | 310,5 ± 23,7 | 320,4 ± 27,2 |
| parser-tables | 339,1 ± 33,3 | 217,2 ± 32,9 | 1.738,9 ± 108,7 | 1.027,5 ± 83,3 | 1.073,3 ± 79,6 |
| primes | 525,9 ± 16,6 | 320,5 ± 18,7 | 487,3 ± 27,3 | 344,1 ± 13,5 | 357,9 ± 17,3 |
| sat-solver | 1.327,8 ± 108,4 | 646,1 ± 59,5 | 2.597,3 ± 260,9 | 1.835,3 ± 233,5 | 1.850,5 ± 257,1 |
| search-tree | 795,2 ± 86,3 | 625,5 ± 74,9 | 1.261,0 ± 152,9 | 826,1 ± 101,5 | 824,8 ± 81,9 |
| spatial-index | 493,6 ± 50,7 | 410,0 ± 31,5 | 2.453,5 ± 262,2 | 1.343,7 ± 185,1 | 1.285,0 ± 182,3 |
| text-columns | 34,5 ± 6,8 | 28,0 ± 5,8 | 245,9 ± 22,8 | 82,3 ± 13,5 | 78,9 ± 14,1 |
| word-count | 187,6 ± 21,1 | 102,6 ± 15,8 | 882,4 ± 90,6 | 343,1 ± 44,4 | 335,9 ± 52,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 5cbac70f3218. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 747,1 ± 96,9 | 223,4 ± 14,9 | não medido | 385,9 ± 35,6 | 466,2 ± 35,4 |
| calculator | 446,5 ± 83,0 | 395,0 ± 69,2 | não medido | 312,4 ± 35,7 | 419,5 ± 42,5 |
| crc32c | 5.965,5 ± 292,5 | 905,2 ± 25,8 | não medido | 3.945,2 ± 188,5 | 3.876,8 ± 391,7 |
| crc32c-raw | 1.008,3 ± 25,5 | 341,8 ± 22,2 | não medido | 344,5 ± 10,8 | 416,9 ± 15,8 |
| csv-sum | 401,4 ± 44,2 | 394,9 ± 27,9 | não medido | 236,9 ± 22,0 | 333,2 ± 32,0 |
| exit-zero | 47,8 ± 1,4 | 47,5 ± 1,7 | não medido | 45,7 ± 1,1 | 116,6 ± 4,0 |
| fibonacci | 227,1 ± 15,7 | 127,9 ± 4,6 | não medido | 180,5 ± 8,3 | 250,4 ± 15,2 |
| graph-coloring | 296,5 ± 11,1 | 181,4 ± 3,2 | não medido | 791,1 ± 38,8 | 865,2 ± 27,5 |
| grep | 125,4 ± 4,6 | 102,4 ± 3,3 | não medido | 149,8 ± 8,7 | 224,4 ± 13,4 |
| json-reader | 782,3 ± 63,0 | 652,8 ± 60,1 | não medido | 788,6 ± 42,6 | 891,4 ± 58,2 |
| life | 442,9 ± 23,8 | 186,2 ± 20,4 | não medido | 473,8 ± 32,7 | 544,5 ± 25,3 |
| lzw | 563,5 ± 32,2 | 293,6 ± 16,9 | não medido | 1.124,3 ± 64,6 | 1.186,2 ± 35,7 |
| matmul | 144,4 ± 9,3 | 81,4 ± 2,5 | não medido | 105,2 ± 10,5 | 187,0 ± 15,1 |
| merge-sort | 467,1 ± 31,6 | 301,5 ± 30,3 | não medido | 430,5 ± 21,3 | 511,6 ± 25,8 |
| parser-tables | 561,7 ± 54,6 | 444,5 ± 35,9 | não medido | 1.100,8 ± 80,0 | 1.194,7 ± 101,6 |
| primes | 531,3 ± 16,1 | 370,7 ± 18,1 | não medido | 395,9 ± 18,1 | 458,8 ± 9,1 |
| sat-solver | 1.348,3 ± 65,9 | 719,3 ± 49,5 | não medido | 1.962,5 ± 128,7 | 2.094,5 ± 169,0 |
| search-tree | 816,3 ± 50,7 | 691,3 ± 35,3 | não medido | 718,1 ± 50,5 | 805,8 ± 29,9 |
| spatial-index | 662,6 ± 50,6 | 522,6 ± 38,6 | não medido | 1.473,5 ± 86,9 | 1.467,4 ± 104,8 |
| text-columns | 124,2 ± 11,5 | 115,7 ± 9,8 | não medido | 162,8 ± 11,8 | 244,6 ± 14,4 |
| word-count | 248,9 ± 37,5 | 169,8 ± 10,0 | não medido | 419,6 ± 37,3 | 526,9 ± 46,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
