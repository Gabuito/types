# Aprovado: 8f961d8

Validado no host da sessão em 2026-12-24T19:22:35.278Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 55 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 11087113: 373 s |
| Comparação no Linux | ✅ passou | 1546 s |
| Comparação no Windows (Wine) | ✅ passou | 1170 s |
| Segunda medição no Windows (Wine) | ✅ passou | json-reader |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c-raw | tempo do binário, em vezes o C -O0 | 0,53 | 0,82 | 52,8% |  |
| Linux | crc32c-raw | tempo do runner, em vezes o C -O0 | 0,55 | 0,83 | 51,8% |  |
| Windows (Wine) | crc32c-raw | tempo do binário, em vezes o C -O0 | 0,55 | 0,76 | 38,5% |  |
| Windows (Wine) | crc32c-raw | tempo do runner, em vezes o C -O0 | 0,62 | 0,94 | 51,4% |  |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 1,83 | 2,52 | 37,4% |  |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | 0,99 | 1,26 | 27,3% |  |
| Windows (Wine) | text-columns | tempo do runner, em vezes o C -O0 | 1,66 | 2,09 | 25,8% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows (Wine) | json-reader | tempo do runner, em vezes o C -O0 | 1,12 | 1,41 | 25,5% | 1,40 |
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
| bodies | 376,0 ± 29,8 | 90,0 ± 6,5 | 200,3 ± 23,9 | 175,7 ± 13,7 | 178,4 ± 10,7 |
| calculator | 77,1 ± 2,2 | 58,6 ± 2,3 | 224,0 ± 10,0 | 110,2 ± 5,3 | 111,5 ± 4,0 |
| crc32c | 3.459,9 ± 267,8 | 707,8 ± 11,1 | 2.538,8 ± 190,5 | 2.548,9 ± 224,4 | 2.487,7 ± 163,9 |
| crc32c-raw | 231,8 ± 33,0 | 189,4 ± 4,7 | 362,8 ± 35,3 | 189,3 ± 4,2 | 192,4 ± 5,3 |
| csv-sum | 92,0 ± 14,3 | 90,9 ± 10,9 | 447,3 ± 34,6 | 141,9 ± 12,6 | 141,0 ± 14,5 |
| exit-zero | 2,9 ± 0,3 | 3,0 ± 0,2 | 49,4 ± 3,7 | 2,7 ± 0,2 | 3,3 ± 0,3 |
| fibonacci | 127,4 ± 12,4 | 63,1 ± 8,1 | 321,4 ± 44,5 | 107,9 ± 8,0 | 109,5 ± 9,0 |
| graph-coloring | 174,1 ± 18,8 | 105,9 ± 7,8 | 1.030,3 ± 135,8 | 433,6 ± 40,1 | 420,1 ± 32,2 |
| grep | 53,0 ± 6,2 | 35,5 ± 2,0 | 209,7 ± 17,4 | 70,8 ± 9,6 | 73,1 ± 10,1 |
| json-reader | 219,4 ± 22,7 | 164,5 ± 6,6 | 388,4 ± 20,2 | 540,5 ± 17,5 | 541,2 ± 29,2 |
| life | 199,7 ± 6,5 | 100,7 ± 3,8 | 381,4 ± 18,9 | 191,0 ± 6,0 | 193,7 ± 6,1 |
| lzw | 247,5 ± 16,6 | 156,9 ± 12,3 | 1.293,2 ± 79,3 | 685,5 ± 54,2 | 704,7 ± 51,1 |
| matmul | 66,6 ± 3,3 | 16,8 ± 2,4 | 110,0 ± 8,6 | 42,0 ± 10,1 | 41,3 ± 7,3 |
| merge-sort | 173,7 ± 16,3 | 96,7 ± 4,6 | 457,0 ± 30,6 | 212,4 ± 19,6 | 206,9 ± 12,6 |
| parser-tables | 155,6 ± 20,2 | 115,1 ± 16,2 | 1.096,5 ± 71,5 | 661,7 ± 74,7 | 641,7 ± 50,2 |
| primes | 173,8 ± 15,0 | 110,4 ± 6,3 | 205,2 ± 20,2 | 120,6 ± 5,7 | 125,0 ± 9,0 |
| sat-solver | 693,7 ± 46,8 | 473,9 ± 37,1 | 1.570,2 ± 74,1 | 1.035,6 ± 71,6 | 1.038,4 ± 99,8 |
| search-tree | 332,2 ± 30,4 | 367,9 ± 26,5 | 667,6 ± 50,0 | 414,4 ± 36,7 | 431,8 ± 28,8 |
| spatial-index | 247,0 ± 18,0 | 220,1 ± 18,0 | 1.170,5 ± 120,5 | 636,7 ± 63,9 | 652,7 ± 54,1 |
| text-columns | 19,2 ± 3,3 | 14,5 ± 2,4 | 125,7 ± 17,2 | 38,4 ± 6,9 | 42,0 ± 5,9 |
| word-count | 120,4 ± 10,3 | 70,9 ± 5,6 | 610,4 ± 40,8 | 213,9 ± 20,4 | 201,1 ± 22,6 |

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
| bodies | 434,9 ± 32,0 | 128,4 ± 5,8 | não medido | 228,2 ± 15,1 | 288,0 ± 17,5 |
| calculator | 257,0 ± 20,7 | 234,4 ± 19,8 | não medido | 173,3 ± 10,9 | 228,0 ± 15,0 |
| crc32c | 3.699,4 ± 142,6 | 725,5 ± 10,9 | não medido | 2.782,7 ± 68,5 | 2.866,5 ± 97,0 |
| crc32c-raw | 282,1 ± 15,9 | 213,1 ± 5,4 | não medido | 214,6 ± 4,2 | 264,9 ± 5,6 |
| csv-sum | 241,9 ± 22,6 | 247,7 ± 13,0 | não medido | 166,1 ± 10,2 | 215,9 ± 15,1 |
| exit-zero | 30,0 ± 1,0 | 30,8 ± 2,1 | não medido | 28,8 ± 0,8 | 75,6 ± 1,4 |
| fibonacci | 124,2 ± 2,5 | 79,1 ± 1,7 | não medido | 120,6 ± 3,1 | 167,1 ± 3,0 |
| graph-coloring | 181,7 ± 2,4 | 121,4 ± 2,0 | não medido | 429,2 ± 2,9 | 480,8 ± 7,8 |
| grep | 81,9 ± 1,9 | 70,7 ± 1,1 | não medido | 100,0 ± 1,1 | 147,3 ± 1,7 |
| json-reader | 473,3 ± 19,3 | 415,0 ± 42,3 | não medido | 636,9 ± 67,5 | 667,2 ± 49,7 |
| life | 242,1 ± 3,2 | 129,4 ± 5,3 | não medido | 232,4 ± 4,8 | 281,1 ± 3,6 |
| lzw | 290,6 ± 15,9 | 205,3 ± 15,8 | não medido | 679,2 ± 36,5 | 735,9 ± 58,1 |
| matmul | 91,0 ± 3,0 | 44,7 ± 1,1 | não medido | 64,3 ± 2,4 | 114,4 ± 4,1 |
| merge-sort | 247,4 ± 8,4 | 185,2 ± 5,1 | não medido | 242,9 ± 5,7 | 293,6 ± 5,4 |
| parser-tables | 294,7 ± 40,7 | 267,1 ± 19,3 | não medido | 684,2 ± 45,8 | 748,6 ± 49,1 |
| primes | 201,1 ± 11,8 | 140,2 ± 9,7 | não medido | 147,0 ± 12,2 | 204,1 ± 15,3 |
| sat-solver | 768,6 ± 48,8 | 491,8 ± 23,7 | não medido | 1.163,3 ± 76,6 | 1.144,9 ± 72,7 |
| search-tree | 451,4 ± 21,6 | 492,7 ± 22,3 | não medido | 453,5 ± 28,7 | 511,4 ± 16,2 |
| spatial-index | 329,4 ± 42,6 | 292,5 ± 16,1 | não medido | 615,7 ± 31,5 | 665,3 ± 57,1 |
| text-columns | 65,4 ± 4,1 | 61,8 ± 5,8 | não medido | 84,1 ± 8,4 | 136,6 ± 4,5 |
| word-count | 150,6 ± 13,4 | 111,6 ± 10,2 | não medido | 269,1 ± 15,7 | 328,7 ± 19,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
