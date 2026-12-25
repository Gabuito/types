# Aprovado: 14cef46

Validado no host da sessão em 2026-12-25T03:15:20.830Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 43 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 5850632: 713 s |
| Comparação no Linux | ✅ passou | 1785 s |
| Comparação no Windows (Wine) | ✅ passou | 1351 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c-raw | tempo do binário, em vezes o C -O0 | 0,34 | 0,60 | 78,6% |  |
| Linux | crc32c-raw | tempo do runner, em vezes o C -O0 | 0,34 | 0,60 | 77,7% |  |
| Linux | exit-zero | bytes do binário | 10.632 | 12.358 | 16,2% |  |
| Linux | fibonacci | bytes do binário | 10.792 | 12.358 | 14,5% |  |
| Linux | grep | bytes do binário | 22.732 | 25.185 | 10,8% |  |
| Linux | primes | bytes do binário | 11.205 | 12.355 | 10,3% |  |
| Linux | text-columns | bytes do binário | 22.996 | 25.449 | 10,7% |  |
| Windows (Wine) | crc32c-raw | tempo do binário, em vezes o C -O0 | 0,34 | 0,62 | 82,9% |  |
| Windows (Wine) | crc32c-raw | tempo do runner, em vezes o C -O0 | 0,42 | 0,75 | 78,4% |  |
| Windows | crc32c-raw | bytes do binário | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | 10.773 | 12.373 | 14,9% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 ac1420d3507d. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 491,8 ± 44,3 | 132,1 ± 14,3 | 259,5 ± 29,1 | 234,5 ± 15,5 | 247,7 ± 13,9 |
| calculator | 109,0 ± 4,4 | 83,2 ± 2,4 | 333,8 ± 38,8 | 162,0 ± 4,4 | 164,3 ± 7,8 |
| crc32c | 4.651,5 ± 63,4 | 932,7 ± 10,0 | 3.398,9 ± 56,5 | 3.350,3 ± 40,2 | 3.379,9 ± 79,8 |
| crc32c-raw | 430,7 ± 10,4 | 286,0 ± 6,4 | 498,7 ± 15,9 | 259,9 ± 6,2 | 259,3 ± 3,7 |
| csv-sum | 145,8 ± 16,6 | 140,8 ± 16,9 | 569,0 ± 70,8 | 183,3 ± 22,9 | 187,1 ± 22,1 |
| exit-zero | 2,5 ± 0,1 | 2,5 ± 0,1 | 47,6 ± 1,6 | 2,2 ± 0,2 | 2,8 ± 0,2 |
| fibonacci | 173,4 ± 2,7 | 85,5 ± 2,1 | 334,6 ± 7,2 | 132,2 ± 1,5 | 133,8 ± 3,9 |
| graph-coloring | 204,8 ± 2,3 | 125,5 ± 2,5 | 1.022,7 ± 33,2 | 513,2 ± 6,8 | 520,6 ± 16,0 |
| grep | 65,6 ± 0,8 | 45,9 ± 0,5 | 238,2 ± 3,1 | 72,4 ± 0,9 | 76,8 ± 1,1 |
| json-reader | 300,2 ± 2,4 | 222,0 ± 2,9 | 467,9 ± 7,9 | 492,9 ± 9,1 | 494,1 ± 10,0 |
| life | 257,6 ± 3,0 | 130,2 ± 2,4 | 442,7 ± 5,8 | 249,6 ± 4,3 | 254,1 ± 4,2 |
| lzw | 278,0 ± 12,1 | 187,1 ± 3,2 | 1.282,0 ± 29,1 | 710,5 ± 11,2 | 715,2 ± 16,3 |
| matmul | 82,6 ± 1,8 | 20,6 ± 1,0 | 121,7 ± 2,2 | 48,7 ± 0,6 | 52,1 ± 2,1 |
| merge-sort | 227,1 ± 2,3 | 129,6 ± 8,7 | 501,7 ± 12,1 | 252,4 ± 3,0 | 255,4 ± 8,8 |
| parser-tables | 183,1 ± 4,8 | 138,6 ± 20,5 | 1.048,3 ± 32,9 | 616,1 ± 14,4 | 614,6 ± 20,8 |
| primes | 225,4 ± 4,5 | 110,2 ± 7,9 | 220,4 ± 3,5 | 127,4 ± 2,3 | 130,1 ± 9,3 |
| sat-solver | 891,6 ± 9,5 | 580,9 ± 5,1 | 1.670,9 ± 29,3 | 1.188,3 ± 14,7 | 1.190,4 ± 15,1 |
| search-tree | 279,0 ± 8,0 | 304,0 ± 5,4 | 526,3 ± 7,7 | 306,2 ± 9,6 | 312,3 ± 10,6 |
| spatial-index | 290,3 ± 2,4 | 249,5 ± 2,5 | 862,7 ± 13,1 | 484,4 ± 12,9 | 487,2 ± 9,0 |
| text-columns | 24,9 ± 0,4 | 18,7 ± 0,4 | 149,1 ± 1,8 | 50,4 ± 0,7 | 54,7 ± 0,9 |
| word-count | 145,8 ± 1,5 | 86,9 ± 0,7 | 624,2 ± 8,7 | 209,7 ± 3,9 | 213,3 ± 3,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 c452712c6b59. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 464,6 ± 4,2 | 139,3 ± 2,2 | não medido | 260,8 ± 2,6 | 317,8 ± 4,1 |
| calculator | 291,4 ± 1,9 | 278,7 ± 1,5 | não medido | 196,9 ± 1,7 | 253,2 ± 2,2 |
| crc32c | 4.674,9 ± 26,0 | 944,3 ± 6,0 | não medido | 3.510,0 ± 21,4 | 3.555,0 ± 32,5 |
| crc32c-raw | 409,7 ± 6,8 | 286,4 ± 2,5 | não medido | 255,4 ± 1,7 | 308,9 ± 4,0 |
| csv-sum | 309,0 ± 6,6 | 305,7 ± 6,5 | não medido | 180,0 ± 3,9 | 239,1 ± 6,6 |
| exit-zero | 33,6 ± 1,5 | 31,9 ± 1,6 | não medido | 31,6 ± 1,4 | 94,1 ± 3,3 |
| fibonacci | 174,5 ± 1,6 | 105,5 ± 2,7 | não medido | 160,4 ± 4,7 | 217,3 ± 3,7 |
| graph-coloring | 240,7 ± 6,6 | 160,1 ± 7,0 | não medido | 588,7 ± 19,4 | 651,5 ± 21,7 |
| grep | 100,7 ± 2,8 | 82,6 ± 2,2 | não medido | 123,5 ± 2,4 | 187,4 ± 5,5 |
| json-reader | 622,8 ± 31,0 | 532,5 ± 8,8 | não medido | 559,7 ± 11,1 | 627,2 ± 18,4 |
| life | 321,4 ± 7,8 | 171,4 ± 9,1 | não medido | 314,0 ± 10,7 | 374,4 ± 9,9 |
| lzw | 328,9 ± 11,0 | 234,7 ± 6,4 | não medido | 781,4 ± 20,9 | 851,6 ± 30,0 |
| matmul | 113,8 ± 2,7 | 52,2 ± 3,0 | não medido | 83,7 ± 3,4 | 154,5 ± 6,2 |
| merge-sort | 325,9 ± 7,8 | 244,0 ± 3,1 | não medido | 299,7 ± 5,4 | 359,3 ± 8,1 |
| parser-tables | 350,0 ± 16,5 | 306,2 ± 6,2 | não medido | 654,2 ± 9,9 | 717,6 ± 20,0 |
| primes | 260,8 ± 2,9 | 145,9 ± 1,9 | não medido | 157,3 ± 2,7 | 217,2 ± 4,9 |
| sat-solver | 926,6 ± 11,4 | 594,4 ± 8,6 | não medido | 1.242,9 ± 16,1 | 1.317,4 ± 15,3 |
| search-tree | 360,3 ± 7,8 | 396,1 ± 8,9 | não medido | 355,6 ± 9,0 | 415,0 ± 7,9 |
| spatial-index | 349,9 ± 4,6 | 314,5 ± 4,7 | não medido | 542,1 ± 13,5 | 604,1 ± 10,0 |
| text-columns | 81,3 ± 3,0 | 73,1 ± 3,1 | não medido | 97,6 ± 3,3 | 162,4 ± 5,9 |
| word-count | 180,5 ± 5,9 | 126,2 ± 3,2 | não medido | 276,2 ± 13,6 | 343,4 ± 8,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
