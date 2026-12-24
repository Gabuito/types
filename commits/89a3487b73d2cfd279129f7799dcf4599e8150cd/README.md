# Aprovado: 89a3487

Validado no host da sessão em 2026-12-24T15:48:58.780Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 48 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 9020232: 503 s |
| Comparação no Linux | ✅ passou | 2112 s |
| Comparação no Windows (Wine) | ✅ passou | 1707 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 59,00 | 86,00 | 45,8% |  |
| Linux | search-tree | bytes do binário | 29.139 | 32.691 | 12,2% |  |
| Windows (Wine) | search-tree | bytes do binário | 27.648 | 31.232 | 13,0% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 781683845f74. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 608,7 ± 68,9 | 148,3 ± 8,7 | 326,2 ± 23,5 | 272,1 ± 40,0 | 274,2 ± 23,8 |
| calculator | 111,4 ± 1,3 | 84,1 ± 1,0 | 369,2 ± 9,4 | 168,0 ± 4,4 | 169,4 ± 4,3 |
| crc32c | 5.090,4 ± 135,8 | 797,2 ± 14,5 | 3.188,9 ± 137,9 | 3.137,8 ± 95,7 | 3.154,7 ± 147,3 |
| crc32c-raw | 776,3 ± 15,4 | 228,3 ± 4,5 | 446,3 ± 7,8 | 262,9 ± 5,1 | 262,8 ± 4,2 |
| csv-sum | 122,0 ± 2,9 | 110,0 ± 3,4 | 540,7 ± 12,9 | 151,4 ± 4,0 | 154,4 ± 2,6 |
| exit-zero | 3,5 ± 0,3 | 3,5 ± 0,2 | 62,3 ± 1,5 | 3,0 ± 0,4 | 3,1 ± 0,2 |
| fibonacci | 146,3 ± 1,7 | 75,5 ± 1,4 | 353,6 ± 4,6 | 123,4 ± 2,1 | 123,7 ± 1,6 |
| graph-coloring | 231,4 ± 5,3 | 127,3 ± 2,8 | 1.337,0 ± 17,5 | 662,0 ± 13,0 | 655,6 ± 14,9 |
| grep | 70,6 ± 1,8 | 44,0 ± 0,8 | 260,9 ± 8,8 | 81,9 ± 2,2 | 84,6 ± 1,8 |
| json-reader | 323,6 ± 7,1 | 245,8 ± 3,8 | 549,8 ± 18,9 | 609,0 ± 15,2 | 615,8 ± 12,0 |
| life | 368,2 ± 5,4 | 130,9 ± 4,1 | 481,7 ± 10,6 | 417,2 ± 8,6 | 414,3 ± 10,2 |
| lzw | 455,3 ± 27,3 | 195,7 ± 9,0 | 1.568,0 ± 92,6 | 933,7 ± 56,8 | 957,1 ± 45,1 |
| matmul | 93,1 ± 3,0 | 37,3 ± 0,9 | 154,4 ± 5,5 | 67,2 ± 2,1 | 68,4 ± 2,3 |
| merge-sort | 242,4 ± 2,2 | 114,7 ± 2,0 | 561,7 ± 12,3 | 280,5 ± 8,4 | 281,4 ± 4,5 |
| parser-tables | 212,6 ± 4,2 | 144,2 ± 4,0 | 1.264,7 ± 43,7 | 771,5 ± 26,8 | 772,4 ± 19,6 |
| primes | 522,5 ± 24,5 | 302,7 ± 16,2 | 448,3 ± 26,3 | 327,9 ± 15,8 | 323,2 ± 16,1 |
| sat-solver | 1.213,7 ± 82,8 | 602,5 ± 24,8 | 2.496,6 ± 229,0 | 1.610,6 ± 145,4 | 1.598,4 ± 150,0 |
| search-tree | 548,3 ± 30,8 | 404,9 ± 38,8 | 834,9 ± 53,8 | 526,0 ± 28,0 | 532,5 ± 25,5 |
| spatial-index | 365,3 ± 9,6 | 298,0 ± 5,5 | 1.537,6 ± 26,8 | 864,5 ± 35,5 | 876,7 ± 31,3 |
| text-columns | 26,1 ± 0,5 | 19,4 ± 0,3 | 186,4 ± 4,3 | 54,0 ± 1,7 | 57,2 ± 1,5 |
| word-count | 146,2 ± 2,5 | 81,1 ± 1,6 | 655,0 ± 12,1 | 222,3 ± 5,8 | 227,7 ± 2,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 0abe1001e7ac. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 592,9 ± 10,0 | 172,6 ± 2,8 | não medido | 303,3 ± 4,7 | 337,8 ± 6,5 |
| calculator | 328,8 ± 5,7 | 304,0 ± 5,4 | não medido | 230,9 ± 7,0 | 271,2 ± 5,0 |
| crc32c | 4.743,8 ± 66,1 | 773,7 ± 11,4 | não medido | 3.037,5 ± 47,4 | 3.065,9 ± 41,4 |
| crc32c-raw | 907,6 ± 21,1 | 293,2 ± 9,4 | não medido | 299,8 ± 9,6 | 330,5 ± 10,3 |
| csv-sum | 315,7 ± 8,8 | 332,8 ± 5,1 | não medido | 188,8 ± 6,6 | 226,5 ± 8,6 |
| exit-zero | 38,7 ± 1,6 | 39,2 ± 1,1 | não medido | 37,5 ± 1,0 | 71,4 ± 3,3 |
| fibonacci | 193,8 ± 2,9 | 109,5 ± 2,8 | não medido | 154,3 ± 3,8 | 188,0 ± 3,1 |
| graph-coloring | 284,9 ± 7,9 | 173,9 ± 5,7 | não medido | 759,8 ± 16,1 | 800,7 ± 18,7 |
| grep | 111,7 ± 2,3 | 91,4 ± 1,8 | não medido | 139,4 ± 4,2 | 175,3 ± 5,2 |
| json-reader | 701,5 ± 37,2 | 593,9 ± 53,4 | não medido | 756,3 ± 33,3 | 822,9 ± 34,4 |
| life | 477,0 ± 30,1 | 191,6 ± 13,1 | não medido | 520,7 ± 33,3 | 563,7 ± 29,4 |
| lzw | 670,2 ± 51,4 | 340,0 ± 22,4 | não medido | 1.286,7 ± 119,1 | 1.406,7 ± 83,7 |
| matmul | 173,1 ± 22,8 | 87,7 ± 5,4 | não medido | 119,6 ± 19,1 | 169,1 ± 20,5 |
| merge-sort | 475,7 ± 51,8 | 323,4 ± 35,0 | não medido | 435,4 ± 21,9 | 489,0 ± 26,6 |
| parser-tables | 506,3 ± 67,3 | 454,3 ± 39,0 | não medido | 1.045,4 ± 70,3 | 1.127,1 ± 117,5 |
| primes | 570,6 ± 20,9 | 373,2 ± 17,2 | não medido | 392,3 ± 22,4 | 435,3 ± 25,8 |
| sat-solver | 1.378,4 ± 119,5 | 724,9 ± 45,4 | não medido | 1.924,3 ± 197,9 | 1.958,9 ± 199,5 |
| search-tree | 734,3 ± 28,2 | 630,9 ± 33,9 | não medido | 645,0 ± 43,2 | 702,1 ± 33,2 |
| spatial-index | 553,9 ± 61,6 | 462,4 ± 28,0 | não medido | 1.188,2 ± 70,6 | 1.235,2 ± 90,5 |
| text-columns | 105,7 ± 11,6 | 98,0 ± 4,4 | não medido | 128,9 ± 15,5 | 174,5 ± 14,4 |
| word-count | 238,0 ± 25,4 | 168,9 ± 12,1 | não medido | 367,2 ± 44,6 | 416,1 ± 44,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
