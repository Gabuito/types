# Aprovado: b460d85

Validado no host da sessão em 2026-12-24T19:20:16.852Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 55 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 11821272: 543 s |
| Comparação no Linux | ✅ passou | 1819 s |
| Comparação no Windows (Wine) | ✅ passou | 1448 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 1,82 | 2,49 | 36,8% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 7df50a4a6b74. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 592,4 ± 41,1 | 146,9 ± 7,8 | 323,2 ± 38,1 | 272,1 ± 67,6 | 279,5 ± 59,0 |
| calculator | 121,2 ± 19,9 | 89,0 ± 5,0 | 395,3 ± 16,5 | 183,1 ± 12,8 | 182,8 ± 7,2 |
| crc32c | 4.747,2 ± 86,2 | 744,1 ± 12,5 | 2.965,0 ± 52,6 | 2.921,7 ± 48,3 | 2.933,2 ± 42,9 |
| crc32c-raw | 748,3 ± 9,7 | 216,2 ± 3,2 | 419,9 ± 9,5 | 248,8 ± 3,3 | 250,6 ± 3,3 |
| csv-sum | 112,8 ± 0,7 | 101,3 ± 0,5 | 447,2 ± 8,8 | 134,1 ± 2,3 | 137,4 ± 2,1 |
| exit-zero | 2,7 ± 0,2 | 2,6 ± 0,1 | 49,0 ± 0,8 | 2,1 ± 0,2 | 2,7 ± 0,1 |
| fibonacci | 138,6 ± 0,3 | 71,6 ± 0,2 | 330,2 ± 1,2 | 117,5 ± 0,2 | 118,3 ± 0,2 |
| graph-coloring | 216,7 ± 7,6 | 118,6 ± 3,6 | 1.207,6 ± 61,9 | 578,3 ± 29,4 | 575,7 ± 26,3 |
| grep | 70,3 ± 2,0 | 43,9 ± 0,8 | 252,6 ± 7,9 | 80,3 ± 1,9 | 84,6 ± 1,5 |
| json-reader | 304,0 ± 4,5 | 229,5 ± 3,6 | 490,3 ± 11,2 | 520,8 ± 20,3 | 537,5 ± 21,9 |
| life | 335,9 ± 5,2 | 119,1 ± 1,5 | 415,1 ± 9,8 | 375,9 ± 4,8 | 380,3 ± 5,3 |
| lzw | 359,4 ± 4,7 | 169,6 ± 3,9 | 1.249,3 ± 9,0 | 773,4 ± 9,5 | 778,6 ± 10,0 |
| matmul | 80,3 ± 0,5 | 32,7 ± 0,4 | 121,9 ± 1,3 | 53,8 ± 0,8 | 57,6 ± 0,6 |
| merge-sort | 221,9 ± 0,6 | 103,1 ± 0,7 | 467,3 ± 3,6 | 248,9 ± 1,9 | 253,9 ± 1,6 |
| parser-tables | 192,8 ± 4,0 | 131,0 ± 3,5 | 1.045,0 ± 63,4 | 646,7 ± 26,5 | 659,3 ± 26,1 |
| primes | 316,0 ± 41,4 | 176,1 ± 13,2 | 284,8 ± 17,4 | 193,4 ± 14,7 | 204,9 ± 12,8 |
| sat-solver | 1.011,1 ± 1,9 | 518,3 ± 1,2 | 1.669,2 ± 14,7 | 1.251,3 ± 6,0 | 1.254,2 ± 9,5 |
| search-tree | 454,1 ± 8,6 | 324,1 ± 11,0 | 648,6 ± 29,6 | 418,0 ± 13,8 | 418,6 ± 18,8 |
| spatial-index | 318,9 ± 8,3 | 245,6 ± 9,0 | 1.215,6 ± 59,5 | 676,9 ± 39,5 | 680,5 ± 37,1 |
| text-columns | 24,3 ± 0,3 | 17,8 ± 0,4 | 161,2 ± 5,3 | 47,6 ± 0,8 | 51,2 ± 1,0 |
| word-count | 138,3 ± 0,9 | 77,3 ± 0,4 | 610,4 ± 5,4 | 203,1 ± 2,0 | 206,6 ± 2,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 592fb6d7ec57. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 579,0 ± 12,5 | 165,0 ± 4,3 | não medido | 293,4 ± 6,7 | 346,2 ± 9,3 |
| calculator | 312,8 ± 5,6 | 288,2 ± 4,6 | não medido | 209,7 ± 3,8 | 266,0 ± 7,7 |
| crc32c | 4.768,0 ± 105,2 | 772,5 ± 9,4 | não medido | 3.035,3 ± 59,0 | 3.139,7 ± 82,9 |
| crc32c-raw | 906,4 ± 19,1 | 290,4 ± 7,3 | não medido | 301,6 ± 8,7 | 360,2 ± 8,2 |
| csv-sum | 350,8 ± 9,0 | 367,3 ± 9,3 | não medido | 216,5 ± 6,2 | 283,5 ± 6,9 |
| exit-zero | 39,1 ± 1,7 | 39,7 ± 1,1 | não medido | 37,1 ± 1,7 | 97,1 ± 3,7 |
| fibonacci | 196,2 ± 5,4 | 111,4 ± 3,0 | não medido | 155,6 ± 2,8 | 213,7 ± 6,7 |
| graph-coloring | 249,4 ± 6,9 | 158,4 ± 5,6 | não medido | 651,4 ± 32,9 | 700,5 ± 27,5 |
| grep | 103,5 ± 2,0 | 83,2 ± 1,9 | não medido | 122,7 ± 3,4 | 175,9 ± 3,9 |
| json-reader | 608,0 ± 9,8 | 513,6 ± 12,0 | não medido | 570,0 ± 21,7 | 622,4 ± 18,5 |
| life | 384,5 ± 3,9 | 152,1 ± 2,1 | não medido | 406,8 ± 4,0 | 462,5 ± 4,2 |
| lzw | 405,3 ± 4,4 | 211,2 ± 1,9 | não medido | 819,6 ± 5,4 | 874,9 ± 19,5 |
| matmul | 110,1 ± 0,5 | 63,4 ± 0,5 | não medido | 77,4 ± 0,7 | 130,4 ± 2,0 |
| merge-sort | 348,3 ± 5,8 | 230,3 ± 5,3 | não medido | 326,2 ± 7,1 | 381,9 ± 9,9 |
| parser-tables | 349,2 ± 8,6 | 293,0 ± 10,3 | não medido | 717,5 ± 23,1 | 788,1 ± 33,3 |
| primes | 461,0 ± 27,8 | 263,8 ± 9,1 | não medido | 275,6 ± 7,4 | 336,9 ± 14,0 |
| sat-solver | 1.153,2 ± 16,5 | 595,5 ± 11,1 | não medido | 1.467,7 ± 24,0 | 1.538,7 ± 36,8 |
| search-tree | 575,0 ± 25,4 | 471,3 ± 20,2 | não medido | 487,3 ± 22,5 | 549,1 ± 30,1 |
| spatial-index | 462,7 ± 10,6 | 371,2 ± 10,6 | não medido | 869,4 ± 37,5 | 949,6 ± 46,9 |
| text-columns | 92,4 ± 2,7 | 84,2 ± 2,2 | não medido | 111,9 ± 2,2 | 177,2 ± 7,1 |
| word-count | 185,7 ± 3,8 | 134,1 ± 2,0 | não medido | 284,2 ± 5,3 | 344,9 ± 6,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
