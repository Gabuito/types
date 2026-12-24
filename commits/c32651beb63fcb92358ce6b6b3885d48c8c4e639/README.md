# Aprovado: c32651b

Validado no host da sessão em 2026-12-24T23:30:45.636Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 40 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 14975219: 414 s |
| Comparação no Linux | ✅ passou | 1521 s |
| Comparação no Windows (Wine) | ✅ passou | 1138 s |
| Segunda medição no Windows (Wine) | ✅ passou | fibonacci |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c-raw | tempo do binário, em vezes o C -O0 | 0,34 | 0,73 | 115,1% |  |
| Linux | crc32c-raw | tempo do runner, em vezes o C -O0 | 0,34 | 0,73 | 114,5% |  |
| Linux | exit-zero | bytes do binário | 10.632 | 12.353 | 16,2% |  |
| Linux | fibonacci | bytes do binário | 10.792 | 12.353 | 14,5% |  |
| Linux | grep | bytes do binário | 22.732 | 25.180 | 10,8% |  |
| Linux | lzw | tempo do binário, em vezes o C -O0 | 2,13 | 2,94 | 37,8% |  |
| Linux | lzw | tempo do runner, em vezes o C -O0 | 2,16 | 2,82 | 30,4% |  |
| Linux | primes | bytes do binário | 11.205 | 12.350 | 10,2% |  |
| Linux | text-columns | bytes do binário | 22.996 | 25.444 | 10,6% |  |
| Windows (Wine) | crc32c-raw | tempo do binário, em vezes o C -O0 | 0,34 | 0,76 | 123,7% |  |
| Windows (Wine) | crc32c-raw | tempo do runner, em vezes o C -O0 | 0,42 | 0,95 | 125,5% |  |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 2,14 | 2,71 | 26,5% |  |
| Windows (Wine) | fibonacci | tempo do runner, em vezes o C -O0 | 1,13 | 1,46 | 29,7% | 1,38 |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows (Wine) | fibonacci | tempo do binário, em vezes o C -O0 | 0,81 | 1,03 | 27,4% | 0,96 |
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
| bodies | 380,0 ± 96,5 | 99,0 ± 12,9 | 207,0 ± 33,6 | 194,4 ± 31,9 | 167,8 ± 23,3 |
| calculator | 88,7 ± 15,9 | 58,5 ± 11,5 | 254,3 ± 27,5 | 123,0 ± 11,0 | 125,1 ± 14,8 |
| crc32c | 3.730,1 ± 117,2 | 727,9 ± 6,0 | 2.815,0 ± 138,6 | 2.728,0 ± 207,3 | 2.692,3 ± 183,2 |
| crc32c-raw | 255,1 ± 19,9 | 186,6 ± 5,0 | 374,1 ± 32,8 | 186,5 ± 4,3 | 187,3 ± 2,2 |
| csv-sum | 83,1 ± 3,9 | 79,0 ± 4,0 | 390,1 ± 14,9 | 117,1 ± 6,1 | 117,9 ± 2,8 |
| exit-zero | 2,4 ± 0,3 | 2,6 ± 0,3 | 41,8 ± 4,5 | 2,5 ± 0,2 | 2,7 ± 0,3 |
| fibonacci | 122,7 ± 3,9 | 60,8 ± 2,7 | 273,3 ± 15,3 | 102,2 ± 8,1 | 100,7 ± 4,6 |
| graph-coloring | 156,2 ± 8,8 | 95,1 ± 2,3 | 1.010,8 ± 170,7 | 431,4 ± 72,5 | 423,2 ± 23,7 |
| grep | 54,9 ± 9,4 | 37,3 ± 5,9 | 202,6 ± 7,2 | 64,0 ± 9,6 | 65,0 ± 8,6 |
| json-reader | 218,2 ± 3,0 | 163,8 ± 3,2 | 390,4 ± 26,6 | 538,4 ± 57,4 | 523,6 ± 28,8 |
| life | 198,3 ± 7,0 | 99,1 ± 2,3 | 362,6 ± 6,4 | 195,2 ± 10,2 | 197,7 ± 4,0 |
| lzw | 231,3 ± 10,9 | 150,8 ± 8,9 | 1.216,4 ± 81,0 | 680,5 ± 60,8 | 652,7 ± 42,8 |
| matmul | 71,4 ± 7,6 | 17,5 ± 1,6 | 119,9 ± 25,0 | 43,0 ± 11,8 | 45,7 ± 13,3 |
| merge-sort | 172,5 ± 5,1 | 98,2 ± 3,0 | 461,0 ± 17,6 | 205,2 ± 19,8 | 204,4 ± 9,3 |
| parser-tables | 151,7 ± 21,0 | 106,2 ± 10,2 | 1.060,8 ± 61,1 | 627,5 ± 68,0 | 607,2 ± 65,6 |
| primes | 162,0 ± 7,7 | 109,1 ± 6,2 | 206,7 ± 18,3 | 123,0 ± 9,8 | 120,0 ± 12,4 |
| sat-solver | 712,6 ± 54,8 | 456,8 ± 26,3 | 1.616,7 ± 73,7 | 1.062,9 ± 71,6 | 1.070,3 ± 60,5 |
| search-tree | 271,7 ± 11,6 | 289,5 ± 15,4 | 554,3 ± 23,9 | 331,1 ± 20,5 | 331,9 ± 23,6 |
| spatial-index | 226,3 ± 11,1 | 198,2 ± 8,9 | 876,4 ± 79,8 | 473,2 ± 43,4 | 469,3 ± 36,9 |
| text-columns | 19,5 ± 0,5 | 14,4 ± 0,7 | 122,7 ± 4,6 | 38,4 ± 2,1 | 41,4 ± 3,0 |
| word-count | 108,7 ± 1,7 | 65,5 ± 0,6 | 511,7 ± 14,1 | 175,9 ± 7,2 | 180,6 ± 3,6 |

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
| bodies | 374,9 ± 24,9 | 114,7 ± 3,9 | não medido | 221,4 ± 15,3 | 271,2 ± 11,1 |
| calculator | 217,3 ± 1,8 | 208,8 ± 1,5 | não medido | 149,6 ± 1,5 | 199,9 ± 2,0 |
| crc32c | 3.512,8 ± 135,6 | 709,7 ± 4,3 | não medido | 2.636,4 ± 86,2 | 2.681,6 ± 78,6 |
| crc32c-raw | 275,7 ± 29,4 | 208,9 ± 1,7 | não medido | 210,3 ± 3,6 | 262,7 ± 2,7 |
| csv-sum | 236,1 ± 15,2 | 236,2 ± 7,3 | não medido | 153,7 ± 2,4 | 206,7 ± 4,0 |
| exit-zero | 31,1 ± 1,6 | 30,2 ± 1,6 | não medido | 29,3 ± 1,3 | 84,3 ± 4,2 |
| fibonacci | 131,3 ± 14,2 | 83,8 ± 6,7 | não medido | 135,9 ± 8,6 | 191,8 ± 5,6 |
| graph-coloring | 203,8 ± 18,2 | 131,5 ± 14,2 | não medido | 510,5 ± 43,5 | 555,7 ± 47,2 |
| grep | 85,4 ± 7,9 | 72,8 ± 5,4 | não medido | 108,6 ± 10,2 | 164,9 ± 13,7 |
| json-reader | 461,3 ± 25,0 | 401,5 ± 21,9 | não medido | 526,9 ± 19,3 | 588,1 ± 32,3 |
| life | 240,1 ± 4,9 | 127,2 ± 2,3 | não medido | 228,7 ± 1,8 | 280,7 ± 3,6 |
| lzw | 280,1 ± 9,4 | 200,4 ± 10,6 | não medido | 651,0 ± 31,5 | 695,5 ± 28,5 |
| matmul | 90,1 ± 1,5 | 43,0 ± 0,6 | não medido | 63,2 ± 1,4 | 117,9 ± 1,6 |
| merge-sort | 243,2 ± 5,0 | 183,1 ± 3,6 | não medido | 231,9 ± 5,3 | 285,3 ± 4,0 |
| parser-tables | 274,9 ± 18,0 | 240,1 ± 19,7 | não medido | 634,8 ± 38,5 | 691,3 ± 66,0 |
| primes | 213,4 ± 15,0 | 142,6 ± 7,6 | não medido | 159,5 ± 10,9 | 213,8 ± 12,1 |
| sat-solver | 756,1 ± 27,2 | 474,8 ± 21,0 | não medido | 1.130,5 ± 79,6 | 1.153,5 ± 62,2 |
| search-tree | 412,7 ± 11,6 | 451,6 ± 17,8 | não medido | 421,9 ± 19,2 | 477,0 ± 10,6 |
| spatial-index | 318,1 ± 46,7 | 309,7 ± 27,7 | não medido | 636,8 ± 37,7 | 690,9 ± 44,7 |
| text-columns | 70,1 ± 8,6 | 63,8 ± 4,7 | não medido | 89,3 ± 8,0 | 144,9 ± 8,1 |
| word-count | 152,4 ± 17,7 | 105,0 ± 10,7 | não medido | 260,2 ± 13,9 | 315,8 ± 9,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
