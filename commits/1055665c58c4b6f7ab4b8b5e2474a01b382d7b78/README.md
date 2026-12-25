# Aprovado: 1055665

Validado no host da sessão em 2026-12-25T08:57:06.842Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 44 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 1070438: 746 s |
| Comparação no Linux | ✅ passou | 1852 s |
| Comparação no Windows (Wine) | ✅ passou | 1471 s |
| Segunda medição no Windows (Wine) | ✅ passou | matmul |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 10.632 | 12.388 | 16,5% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 10.792 | 12.404 | 14,9% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 40.246 | 46.937 | 16,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 22.732 | 25.359 | 11,6% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.087 | 20,1% |  |
| Linux | lzw | instruções | medidas anteriores | 4.393.124.101 | 4.701.810.186 | 7,0% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.259 | 34.206 | 16,9% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.513 | 33,7% |  |
| Linux | primes | bytes do binário | medidas anteriores | 11.205 | 12.401 | 10,7% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.613 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.126 | 20,9% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 22.996 | 25.415 | 10,5% |  |
| Linux | exit-zero | instruções | versão 0.2.0 | 86,00 | 116,00 | 34,9% |  |
| Linux | graph-coloring | bytes do binário | versão 0.2.0 | 41.638 | 46.937 | 12,7% |  |
| Linux | life | bytes do binário | versão 0.2.0 | 20.892 | 25.087 | 20,1% |  |
| Linux | lzw | instruções | versão 0.2.0 | 4.393.636.555 | 4.701.810.186 | 7,0% |  |
| Linux | lzw | bytes do binário | versão 0.2.0 | 29.595 | 34.206 | 15,6% |  |
| Linux | matmul | bytes do binário | versão 0.2.0 | 12.350 | 16.513 | 33,7% |  |
| Linux | sat-solver | bytes do binário | versão 0.2.0 | 37.778 | 42.613 | 12,8% |  |
| Linux | search-tree | bytes do binário | versão 0.2.0 | 20.787 | 25.126 | 20,9% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 40.448 | 11,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 27.648 | 10,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 71.680 | 11,1% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| Windows (Wine) | fibonacci | bytes do binário | versão 0.2.0 | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | graph-coloring | bytes do binário | versão 0.2.0 | 36.352 | 40.448 | 11,3% |  |
| Windows (Wine) | lzw | bytes do binário | versão 0.2.0 | 25.088 | 27.648 | 10,2% |  |
| Windows (Wine) | matmul | bytes do binário | versão 0.2.0 | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | versão 0.2.0 | 65.024 | 71.680 | 10,2% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows (Wine) | matmul | tempo do binário, em vezes o C -O0 | medidas anteriores | 0,69 | 0,89 | 28,8% | 0,70 |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,98 | 1,25 | 27,9% | 1,04 |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 5d7a050c7ce6. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 459,7 ± 22,8 | 117,8 ± 18,1 | 245,2 ± 11,2 | 221,6 ± 7,6 | 229,2 ± 23,7 |
| calculator | 137,8 ± 34,6 | 88,0 ± 20,9 | 306,8 ± 18,1 | 163,6 ± 15,4 | 164,2 ± 9,6 |
| crc32c | 4.610,9 ± 223,2 | 913,8 ± 15,4 | 3.428,7 ± 159,0 | 3.560,4 ± 295,2 | 3.526,2 ± 129,0 |
| crc32c-raw | 373,0 ± 17,8 | 249,3 ± 3,7 | 424,8 ± 6,2 | 226,0 ± 11,9 | 227,0 ± 6,9 |
| csv-sum | 113,8 ± 21,4 | 108,8 ± 12,3 | 430,9 ± 25,1 | 134,4 ± 3,4 | 142,2 ± 18,0 |
| exit-zero | 2,4 ± 0,1 | 2,4 ± 0,1 | 45,0 ± 1,5 | 1,9 ± 0,1 | 2,7 ± 0,2 |
| fibonacci | 168,8 ± 11,1 | 84,3 ± 7,0 | 322,9 ± 8,5 | 142,0 ± 7,7 | 143,3 ± 5,3 |
| graph-coloring | 201,0 ± 17,9 | 128,0 ± 14,4 | 1.002,9 ± 45,6 | 509,1 ± 17,1 | 525,2 ± 88,1 |
| grep | 72,0 ± 11,9 | 52,9 ± 10,3 | 261,1 ± 26,7 | 83,4 ± 15,0 | 95,8 ± 17,2 |
| json-reader | 338,0 ± 82,4 | 243,7 ± 70,2 | 557,8 ± 55,3 | 576,7 ± 84,0 | 622,8 ± 86,7 |
| life | 369,9 ± 51,0 | 176,8 ± 31,1 | 469,6 ± 33,5 | 367,7 ± 56,6 | 378,0 ± 57,3 |
| lzw | 297,8 ± 25,6 | 193,8 ± 17,3 | 1.316,9 ± 35,0 | 731,8 ± 53,5 | 759,1 ± 90,1 |
| matmul | 83,7 ± 8,2 | 21,2 ± 1,9 | 122,4 ± 4,1 | 54,4 ± 1,8 | 57,0 ± 6,1 |
| merge-sort | 221,5 ± 12,6 | 129,6 ± 10,9 | 482,3 ± 10,0 | 247,5 ± 2,3 | 249,3 ± 16,0 |
| parser-tables | 181,0 ± 14,5 | 132,2 ± 4,9 | 1.055,0 ± 62,5 | 568,3 ± 7,2 | 572,6 ± 29,0 |
| primes | 219,6 ± 2,5 | 104,7 ± 1,8 | 207,8 ± 3,2 | 125,8 ± 2,3 | 126,1 ± 1,3 |
| sat-solver | 860,1 ± 23,9 | 566,0 ± 17,2 | 1.652,5 ± 94,2 | 1.162,8 ± 32,4 | 1.157,5 ± 41,7 |
| search-tree | 294,4 ± 16,9 | 322,4 ± 17,7 | 580,5 ± 30,8 | 343,2 ± 40,6 | 330,9 ± 27,9 |
| spatial-index | 295,7 ± 15,3 | 255,7 ± 26,7 | 947,8 ± 84,3 | 501,4 ± 44,2 | 503,5 ± 72,5 |
| text-columns | 32,6 ± 3,7 | 23,4 ± 2,8 | 163,1 ± 10,2 | 54,7 ± 7,1 | 64,2 ± 10,3 |
| word-count | 148,1 ± 18,5 | 89,8 ± 8,0 | 701,8 ± 44,5 | 242,7 ± 26,7 | 245,4 ± 27,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 8069d7e020db. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 494,1 ± 64,5 | 147,8 ± 6,8 | não medido | 258,6 ± 11,4 | 301,2 ± 48,3 |
| calculator | 295,8 ± 6,0 | 280,4 ± 9,4 | não medido | 183,1 ± 3,1 | 217,3 ± 3,4 |
| crc32c | 5.466,8 ± 202,0 | 970,0 ± 10,4 | não medido | 3.830,1 ± 113,5 | 3.841,0 ± 248,5 |
| crc32c-raw | 519,0 ± 37,3 | 313,2 ± 21,9 | não medido | 272,5 ± 11,4 | 313,1 ± 11,2 |
| csv-sum | 365,1 ± 42,5 | 391,4 ± 46,6 | não medido | 201,5 ± 23,1 | 262,1 ± 21,3 |
| exit-zero | 37,6 ± 1,2 | 36,7 ± 1,2 | não medido | 35,3 ± 1,2 | 75,6 ± 1,3 |
| fibonacci | 209,3 ± 10,5 | 131,3 ± 6,6 | não medido | 182,1 ± 15,0 | 236,7 ± 14,8 |
| graph-coloring | 284,8 ± 22,8 | 182,7 ± 12,7 | não medido | 718,3 ± 86,4 | 769,6 ± 72,3 |
| grep | 130,1 ± 8,0 | 107,1 ± 8,4 | não medido | 136,7 ± 9,5 | 176,1 ± 5,4 |
| json-reader | 833,2 ± 109,9 | 690,7 ± 83,7 | não medido | 765,2 ± 62,2 | 797,2 ± 61,3 |
| life | 341,0 ± 46,0 | 180,2 ± 23,9 | não medido | 324,5 ± 64,6 | 350,8 ± 57,1 |
| lzw | 347,8 ± 22,8 | 259,2 ± 25,7 | não medido | 865,3 ± 52,2 | 960,0 ± 63,8 |
| matmul | 126,2 ± 10,8 | 58,5 ± 1,9 | não medido | 112,4 ± 13,4 | 157,4 ± 13,7 |
| merge-sort | 377,3 ± 28,0 | 284,2 ± 19,9 | não medido | 311,6 ± 21,6 | 375,6 ± 24,2 |
| parser-tables | 376,4 ± 31,5 | 361,7 ± 36,6 | não medido | 698,0 ± 77,6 | 753,8 ± 87,7 |
| primes | 265,2 ± 5,9 | 151,5 ± 6,4 | não medido | 163,6 ± 9,0 | 205,0 ± 10,3 |
| sat-solver | 973,1 ± 55,2 | 662,8 ± 59,3 | não medido | 1.372,3 ± 110,0 | 1.386,5 ± 94,8 |
| search-tree | 408,0 ± 36,2 | 450,2 ± 30,3 | não medido | 408,8 ± 31,6 | 470,9 ± 40,6 |
| spatial-index | 378,9 ± 45,8 | 330,1 ± 39,0 | não medido | 558,8 ± 25,8 | 606,1 ± 56,3 |
| text-columns | 78,8 ± 3,3 | 72,5 ± 8,3 | não medido | 79,7 ± 3,7 | 116,7 ± 7,1 |
| word-count | 179,2 ± 15,4 | 129,0 ± 7,1 | não medido | 261,3 ± 25,4 | 292,7 ± 33,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
