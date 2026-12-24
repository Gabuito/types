# Aprovado: 9a65d68

Validado no host da sessão em 2026-12-24T20:47:03.448Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 49 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 9144715: 479 s |
| Comparação no Linux | ✅ passou | 1960 s |
| Comparação no Windows (Wine) | ✅ passou | 1428 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 1,86 | 2,41 | 29,3% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 9ab910e0bfb5. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 560,5 ± 10,8 | 140,1 ± 2,3 | 294,4 ± 7,3 | 251,7 ± 19,4 | 252,5 ± 7,2 |
| calculator | 109,8 ± 2,1 | 82,7 ± 2,2 | 353,5 ± 6,3 | 161,1 ± 3,2 | 162,9 ± 2,9 |
| crc32c | 5.079,6 ± 103,7 | 791,1 ± 26,5 | 3.149,9 ± 126,6 | 3.119,1 ± 69,0 | 3.105,2 ± 72,0 |
| crc32c-raw | 814,7 ± 19,1 | 235,8 ± 4,5 | 469,2 ± 11,8 | 271,7 ± 4,6 | 269,8 ± 3,2 |
| csv-sum | 126,3 ± 5,9 | 114,0 ± 4,2 | 553,9 ± 23,1 | 155,4 ± 39,2 | 159,0 ± 11,6 |
| exit-zero | 3,1 ± 0,2 | 3,3 ± 0,2 | 58,4 ± 2,1 | 2,4 ± 0,2 | 3,3 ± 0,2 |
| fibonacci | 157,0 ± 5,8 | 80,4 ± 2,5 | 381,8 ± 24,7 | 131,8 ± 13,2 | 131,0 ± 4,2 |
| graph-coloring | 222,8 ± 7,4 | 124,0 ± 4,3 | 1.272,3 ± 66,0 | 622,9 ± 36,1 | 623,2 ± 25,7 |
| grep | 74,2 ± 1,8 | 47,7 ± 1,3 | 287,1 ± 10,3 | 87,2 ± 2,8 | 89,3 ± 4,2 |
| json-reader | 329,7 ± 8,4 | 249,6 ± 6,5 | 587,1 ± 31,1 | 606,8 ± 16,5 | 613,3 ± 19,2 |
| life | 363,9 ± 5,3 | 128,1 ± 1,9 | 466,2 ± 9,2 | 406,1 ± 6,2 | 411,2 ± 6,4 |
| lzw | 414,6 ± 23,1 | 180,3 ± 5,9 | 1.422,9 ± 64,4 | 856,8 ± 22,8 | 858,4 ± 34,6 |
| matmul | 88,0 ± 2,3 | 35,3 ± 0,8 | 139,4 ± 4,2 | 60,6 ± 1,6 | 64,3 ± 2,0 |
| merge-sort | 240,5 ± 3,2 | 111,2 ± 1,5 | 530,3 ± 7,7 | 275,2 ± 5,0 | 278,7 ± 4,8 |
| parser-tables | 199,0 ± 3,5 | 135,9 ± 2,5 | 1.110,5 ± 49,3 | 672,4 ± 19,0 | 670,9 ± 16,6 |
| primes | 345,9 ± 39,0 | 191,6 ± 14,9 | 306,4 ± 13,5 | 204,6 ± 12,5 | 211,6 ± 11,9 |
| sat-solver | 1.047,3 ± 12,0 | 537,4 ± 8,0 | 1.796,2 ± 48,6 | 1.308,3 ± 20,5 | 1.307,8 ± 16,3 |
| search-tree | 439,1 ± 12,6 | 307,4 ± 11,2 | 618,2 ± 29,3 | 397,2 ± 21,5 | 402,0 ± 19,0 |
| spatial-index | 343,2 ± 16,2 | 271,6 ± 11,6 | 1.321,1 ± 83,3 | 744,4 ± 52,5 | 754,9 ± 43,8 |
| text-columns | 24,6 ± 0,4 | 18,0 ± 0,4 | 164,6 ± 4,1 | 48,5 ± 0,9 | 51,9 ± 0,9 |
| word-count | 138,4 ± 0,9 | 77,1 ± 0,3 | 612,4 ± 6,4 | 205,2 ± 2,0 | 208,7 ± 2,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 df66681445b6. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 613,1 ± 7,3 | 176,2 ± 4,5 | não medido | 314,2 ± 7,2 | 379,5 ± 7,4 |
| calculator | 308,1 ± 8,2 | 280,1 ± 7,9 | não medido | 203,9 ± 7,1 | 259,0 ± 11,9 |
| crc32c | 4.779,5 ± 117,0 | 768,7 ± 20,0 | não medido | 3.024,1 ± 73,7 | 3.089,0 ± 94,1 |
| crc32c-raw | 852,6 ± 6,1 | 263,9 ± 1,7 | não medido | 276,1 ± 1,7 | 325,3 ± 2,1 |
| csv-sum | 302,6 ± 5,9 | 319,7 ± 5,5 | não medido | 178,9 ± 5,7 | 231,4 ± 5,0 |
| exit-zero | 33,8 ± 0,6 | 33,3 ± 0,6 | não medido | 31,9 ± 0,6 | 81,3 ± 2,3 |
| fibonacci | 191,5 ± 3,4 | 106,5 ± 2,8 | não medido | 150,9 ± 3,2 | 203,6 ± 5,7 |
| graph-coloring | 270,1 ± 5,7 | 170,8 ± 3,1 | não medido | 682,9 ± 25,9 | 756,1 ± 27,5 |
| grep | 104,8 ± 3,5 | 86,1 ± 1,7 | não medido | 124,0 ± 3,7 | 178,5 ± 5,6 |
| json-reader | 627,6 ± 19,8 | 535,7 ± 16,5 | não medido | 592,5 ± 15,9 | 646,5 ± 22,6 |
| life | 402,3 ± 7,7 | 163,0 ± 5,1 | não medido | 431,4 ± 8,8 | 485,0 ± 10,2 |
| lzw | 411,2 ± 15,1 | 212,9 ± 6,4 | não medido | 823,7 ± 40,0 | 888,9 ± 31,0 |
| matmul | 109,1 ± 0,8 | 63,1 ± 0,3 | não medido | 76,9 ± 0,6 | 128,1 ± 1,5 |
| merge-sort | 333,4 ± 1,0 | 219,2 ± 0,9 | não medido | 313,3 ± 1,5 | 363,9 ± 2,3 |
| parser-tables | 339,4 ± 7,5 | 293,1 ± 6,5 | não medido | 692,1 ± 21,3 | 744,7 ± 17,1 |
| primes | 468,7 ± 22,8 | 265,6 ± 10,0 | não medido | 275,3 ± 12,6 | 319,8 ± 24,6 |
| sat-solver | 1.110,3 ± 33,7 | 578,3 ± 15,3 | não medido | 1.427,0 ± 59,9 | 1.474,4 ± 52,1 |
| search-tree | 546,0 ± 17,5 | 444,7 ± 31,9 | não medido | 447,8 ± 32,0 | 499,3 ± 30,1 |
| spatial-index | 441,5 ± 10,4 | 347,6 ± 10,5 | não medido | 819,1 ± 19,7 | 868,8 ± 24,9 |
| text-columns | 82,5 ± 2,9 | 76,8 ± 2,3 | não medido | 98,7 ± 3,2 | 154,1 ± 4,3 |
| word-count | 169,5 ± 3,0 | 122,9 ± 2,7 | não medido | 256,7 ± 8,1 | 308,6 ± 4,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
