# Aprovado: af297b6

Validado no host da sessão em 2026-12-24T23:12:14.356Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 51 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 11479419: 570 s |
| Comparação no Linux | ✅ passou | 1939 s |
| Comparação no Windows (Wine) | ✅ passou | 1696 s |
| Segunda medição no Windows (Wine) | ✅ passou | grep |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | bytes do binário | 10.632 | 12.353 | 16,2% |  |
| Linux | fibonacci | bytes do binário | 10.792 | 12.353 | 14,5% |  |
| Linux | grep | bytes do binário | 22.732 | 25.180 | 10,8% |  |
| Linux | primes | bytes do binário | 11.205 | 12.350 | 10,2% |  |
| Linux | text-columns | bytes do binário | 22.996 | 25.444 | 10,6% |  |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 1,87 | 2,99 | 59,5% |  |
| Windows (Wine) | grep | tempo do runner, em vezes o C -O0 | 1,60 | 2,11 | 31,8% | 2,02 |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | 1,05 | 1,44 | 37,0% |  |
| Windows (Wine) | text-columns | tempo do runner, em vezes o C -O0 | 1,68 | 2,30 | 37,2% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 8034f2d84765. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 540,1 ± 4,6 | 133,2 ± 1,8 | 292,7 ± 4,2 | 236,5 ± 4,4 | 241,7 ± 5,6 |
| calculator | 107,8 ± 2,0 | 81,2 ± 1,5 | 369,9 ± 13,2 | 162,6 ± 3,9 | 164,3 ± 3,7 |
| crc32c | 4.781,7 ± 106,7 | 749,9 ± 13,9 | 2.963,2 ± 108,4 | 2.925,1 ± 89,5 | 2.919,5 ± 110,9 |
| crc32c-raw | 759,8 ± 6,0 | 225,1 ± 2,2 | 439,0 ± 5,3 | 257,9 ± 1,6 | 259,4 ± 1,5 |
| csv-sum | 114,7 ± 0,7 | 103,0 ± 1,0 | 488,4 ± 10,7 | 146,6 ± 1,6 | 151,5 ± 1,9 |
| exit-zero | 3,1 ± 0,1 | 3,2 ± 0,2 | 60,4 ± 1,6 | 2,4 ± 0,1 | 3,8 ± 0,2 |
| fibonacci | 140,5 ± 1,1 | 72,5 ± 0,6 | 343,1 ± 2,7 | 108,4 ± 0,5 | 109,5 ± 0,6 |
| graph-coloring | 217,7 ± 4,1 | 119,3 ± 1,9 | 1.227,0 ± 23,4 | 600,4 ± 17,3 | 602,5 ± 13,6 |
| grep | 67,5 ± 0,3 | 42,5 ± 0,4 | 245,2 ± 2,5 | 74,0 ± 0,6 | 78,0 ± 0,5 |
| json-reader | 309,8 ± 2,3 | 236,4 ± 1,3 | 503,0 ± 5,6 | 556,2 ± 9,8 | 562,4 ± 8,0 |
| life | 339,9 ± 6,1 | 121,0 ± 1,7 | 448,4 ± 10,1 | 388,8 ± 6,3 | 395,5 ± 8,0 |
| lzw | 392,6 ± 8,2 | 178,8 ± 2,9 | 1.419,4 ± 51,2 | 837,8 ± 9,7 | 849,6 ± 21,1 |
| matmul | 84,1 ± 2,0 | 34,4 ± 0,3 | 140,0 ± 2,7 | 51,3 ± 1,0 | 55,9 ± 1,4 |
| merge-sort | 237,5 ± 4,8 | 111,2 ± 2,6 | 591,1 ± 13,3 | 280,4 ± 5,8 | 285,7 ± 6,3 |
| parser-tables | 222,9 ± 6,9 | 158,2 ± 7,8 | 1.305,8 ± 101,1 | 767,6 ± 63,3 | 771,4 ± 42,2 |
| primes | 504,8 ± 9,8 | 270,6 ± 10,2 | 408,3 ± 12,9 | 299,7 ± 13,6 | 293,5 ± 14,8 |
| sat-solver | 1.034,6 ± 20,8 | 533,4 ± 16,1 | 1.876,3 ± 90,3 | 1.319,6 ± 48,5 | 1.320,9 ± 48,0 |
| search-tree | 473,3 ± 16,7 | 336,5 ± 14,9 | 683,2 ± 29,0 | 435,0 ± 16,4 | 438,1 ± 11,8 |
| spatial-index | 337,9 ± 13,5 | 269,8 ± 8,4 | 1.382,1 ± 95,0 | 760,9 ± 52,9 | 779,1 ± 46,7 |
| text-columns | 25,3 ± 0,6 | 19,0 ± 0,7 | 184,1 ± 4,5 | 50,7 ± 2,0 | 54,8 ± 1,6 |
| word-count | 140,5 ± 0,8 | 79,0 ± 0,7 | 658,1 ± 6,9 | 225,7 ± 2,8 | 229,9 ± 3,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 7fdb54031ba5. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 612,4 ± 25,6 | 175,4 ± 6,8 | não medido | 321,1 ± 12,7 | 395,9 ± 19,6 |
| calculator | 314,2 ± 4,1 | 286,9 ± 4,2 | não medido | 226,6 ± 7,0 | 305,0 ± 7,5 |
| crc32c | 4.886,4 ± 152,8 | 792,4 ± 10,8 | não medido | 3.212,7 ± 73,3 | 3.289,6 ± 52,0 |
| crc32c-raw | 902,5 ± 15,4 | 299,6 ± 8,0 | não medido | 307,1 ± 8,1 | 389,8 ± 9,0 |
| csv-sum | 353,8 ± 22,7 | 365,3 ± 16,7 | não medido | 241,8 ± 14,6 | 330,2 ± 17,5 |
| exit-zero | 42,3 ± 2,0 | 42,2 ± 2,0 | não medido | 41,3 ± 1,7 | 126,4 ± 4,3 |
| fibonacci | 213,7 ± 8,5 | 121,6 ± 6,6 | não medido | 175,4 ± 6,3 | 267,0 ± 7,5 |
| graph-coloring | 308,1 ± 15,5 | 185,6 ± 9,2 | não medido | 885,0 ± 59,9 | 955,4 ± 98,7 |
| grep | 144,4 ± 15,1 | 114,5 ± 7,7 | não medido | 200,7 ± 19,9 | 304,2 ± 30,6 |
| json-reader | 686,3 ± 28,2 | 592,4 ± 21,3 | não medido | 730,0 ± 39,6 | 828,5 ± 52,8 |
| life | 409,4 ± 7,2 | 167,6 ± 3,5 | não medido | 446,6 ± 5,3 | 533,2 ± 11,3 |
| lzw | 606,9 ± 66,3 | 311,6 ± 44,3 | não medido | 1.239,5 ± 112,6 | 1.333,5 ± 98,4 |
| matmul | 140,8 ± 11,5 | 79,9 ± 1,2 | não medido | 99,9 ± 2,8 | 202,2 ± 8,2 |
| merge-sort | 391,8 ± 37,3 | 260,9 ± 17,9 | não medido | 388,4 ± 15,8 | 469,5 ± 18,2 |
| parser-tables | 438,1 ± 21,9 | 379,3 ± 24,0 | não medido | 914,0 ± 61,3 | 991,0 ± 65,5 |
| primes | 542,0 ± 20,2 | 362,6 ± 12,8 | não medido | 383,3 ± 13,9 | 478,7 ± 13,3 |
| sat-solver | 1.233,0 ± 50,5 | 643,3 ± 58,6 | não medido | 1.663,6 ± 85,1 | 1.773,7 ± 106,0 |
| search-tree | 658,6 ± 34,1 | 555,2 ± 14,4 | não medido | 586,1 ± 36,8 | 675,1 ± 42,5 |
| spatial-index | 457,8 ± 10,6 | 375,5 ± 8,8 | não medido | 908,9 ± 24,2 | 993,2 ± 14,9 |
| text-columns | 89,9 ± 1,6 | 81,5 ± 1,9 | não medido | 121,2 ± 2,4 | 207,2 ± 4,0 |
| word-count | 188,7 ± 2,7 | 137,4 ± 2,7 | não medido | 331,8 ± 10,3 | 417,5 ± 9,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
