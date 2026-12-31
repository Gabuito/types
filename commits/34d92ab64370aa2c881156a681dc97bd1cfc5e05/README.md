# Aprovado: 34d92ab

Validado no host da sessão em 2026-12-31T05:04:46.340Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 44 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 3463466: 2306 s |
| Comparação no Linux | ✅ passou | 1685 s |
| Comparação no Windows (Wine) | ✅ passou | 1142 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 33.624 | 14,2% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 53.888 | 23,2% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 64.976 | 34,3% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.192 | 62,2% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.144 | 61,8% |  |
| Linux | crc32c-raw | tempo do binário, em vezes o C -O0 | medidas anteriores | 0,62 | 0,81 | 30,7% |  |
| Linux | crc32c-raw | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,62 | 0,80 | 28,6% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 64.632 | 22,5% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.168 | 22,5% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.288 | 23,3% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 77.096 | 80,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 35.144 | 38,6% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 72.176 | 31,7% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 33.960 | 35,4% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 51.528 | 50,7% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 19.952 | 20,8% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 33.488 | 61,0% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 74.661 | 126.032 | 68,8% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 15.712 | 26,7% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 66.088 | 55,1% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 35.120 | 39,8% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 101.032 | 55,2% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 35.208 | 38,5% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 39.496 | 55,0% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 53.478 | 35,6% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 63.014 | 48,3% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 16.506 | 79,1% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 16.506 | 79,1% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 63.446 | 36,2% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 14.520 | 89,1% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 14.560 | 77,7% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 76.228 | 93,4% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 35.768 | 79,1% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 70.450 | 36,2% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 34.866 | 84,0% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 27.648 | 51.082 | 84,8% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 17.946 | 66,9% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 31.160 | 84,4% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 71.680 | 125.520 | 75,1% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 15.854 | 82,1% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 64.302 | 74,4% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 34.916 | 79,5% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 99.198 | 65,6% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 35.768 | 79,1% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 37.342 | 69,6% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 2cbb4bef012a. Referências em C e TypeScript: 81 de 81 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| binary-heap/build | ✅ passou |  |
| binary-heap/gc-stress | ✅ passou |  |
| binary-heap/run | ✅ passou |  |
| bodies/build | ✅ passou |  |
| bodies/gc-stress | ✅ passou |  |
| bodies/run | ✅ passou |  |
| bodies-struct/build | ✅ passou |  |
| bodies-struct/run | ✅ passou |  |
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
| matmul-f32/build | ✅ passou |  |
| matmul-f32/memory | ✅ passou |  |
| matmul-f32/alloc-failure | ✅ passou |  |
| matmul-f32/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
| particles/build | ✅ passou |  |
| particles/gc-stress | ✅ passou |  |
| particles/run | ✅ passou |  |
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
| compile-100k/build | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| binary-heap | 311,6 ± 8,8 | 139,7 ± 3,4 | 1.105,1 ± 168,3 | 179,6 ± 6,0 | 183,3 ± 3,3 |
| bodies | 389,4 ± 6,5 | 99,8 ± 1,7 | 207,7 ± 3,5 | 105,7 ± 2,9 | 112,3 ± 1,2 |
| bodies-struct | 505,0 ± 17,7 | 107,5 ± 3,9 | 232,5 ± 6,0 | 117,7 ± 3,9 | 124,4 ± 3,6 |
| calculator | 87,9 ± 1,6 | 68,6 ± 1,3 | 251,5 ± 6,8 | 97,9 ± 2,2 | 104,8 ± 3,1 |
| compile-100k | não medido | não medido | não medido | 699,9 ± 20,8 | não medido |
| crc32c | 3.761,6 ± 88,7 | 805,1 ± 27,5 | 2.890,8 ± 68,6 | 717,0 ± 18,8 | 721,6 ± 26,7 |
| crc32c-raw | 259,5 ± 4,0 | 210,8 ± 2,1 | 388,8 ± 3,9 | 209,0 ± 3,8 | 208,2 ± 4,7 |
| csv-sum | 94,0 ± 2,3 | 90,5 ± 0,7 | 414,5 ± 5,0 | 119,9 ± 2,7 | 126,7 ± 4,2 |
| exit-zero | 2,7 ± 0,2 | 2,6 ± 0,1 | 47,8 ± 1,9 | 2,4 ± 0,2 | 3,4 ± 0,2 |
| fibonacci | 142,3 ± 1,0 | 69,6 ± 0,7 | 300,0 ± 4,5 | 110,9 ± 0,7 | 112,8 ± 0,6 |
| graph-coloring | 177,7 ± 3,3 | 111,5 ± 2,4 | 966,9 ± 19,3 | 281,7 ± 7,4 | 292,7 ± 10,4 |
| grep | 59,4 ± 1,3 | 39,7 ± 0,5 | 225,8 ± 3,5 | 58,2 ± 0,9 | 60,3 ± 0,9 |
| json-reader | 252,6 ± 2,8 | 188,1 ± 2,5 | 398,3 ± 7,9 | 369,2 ± 15,1 | 376,4 ± 12,1 |
| life | 229,7 ± 1,9 | 115,4 ± 1,0 | 412,1 ± 4,4 | 163,4 ± 0,9 | 166,0 ± 1,2 |
| lzw | 265,6 ± 6,8 | 179,0 ± 4,0 | 1.259,5 ± 23,0 | 584,9 ± 10,6 | 591,4 ± 9,2 |
| matmul | 73,4 ± 1,1 | 19,1 ± 0,3 | 118,4 ± 2,3 | 19,0 ± 0,4 | 21,7 ± 0,7 |
| matmul-f32 | 1.788,7 ± 17,0 | 233,1 ± 14,4 | 2.604,1 ± 52,3 | 442,5 ± 19,0 | 453,1 ± 15,9 |
| merge-sort | 194,8 ± 4,2 | 110,7 ± 3,0 | 469,5 ± 10,8 | 202,4 ± 5,0 | 203,1 ± 4,5 |
| parser-tables | 159,0 ± 4,2 | 114,8 ± 2,4 | 848,8 ± 16,3 | 366,0 ± 5,4 | 385,5 ± 10,0 |
| particles | 330,8 ± 9,2 | 138,1 ± 3,0 | 642,8 ± 17,3 | 154,0 ± 4,0 | 158,0 ± 4,0 |
| primes | 199,7 ± 8,1 | 126,2 ± 9,4 | 232,5 ± 9,1 | 137,0 ± 8,2 | 141,2 ± 7,6 |
| sat-solver | 773,3 ± 7,6 | 500,8 ± 5,1 | 1.560,0 ± 24,1 | 973,1 ± 16,5 | 989,5 ± 14,2 |
| search-tree | 316,2 ± 11,8 | 328,7 ± 9,5 | 615,6 ± 13,5 | 368,9 ± 8,6 | 379,3 ± 19,2 |
| spatial-index | 261,5 ± 6,3 | 233,1 ± 4,7 | 944,3 ± 14,3 | 472,7 ± 16,7 | 489,4 ± 22,5 |
| text-columns | 22,4 ± 0,5 | 16,5 ± 0,3 | 140,6 ± 2,3 | 38,1 ± 0,7 | 40,5 ± 0,8 |
| word-count | 127,5 ± 1,8 | 76,9 ± 1,2 | 613,1 ± 7,6 | 170,9 ± 3,4 | 174,2 ± 4,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 6bc3ab87c022. Referências em C e TypeScript: 54 de 54 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| binary-heap/build | ✅ passou |  |
| binary-heap/gc-stress | ✅ passou |  |
| binary-heap/run | ✅ passou |  |
| bodies/build | ✅ passou |  |
| bodies/gc-stress | ✅ passou |  |
| bodies/run | ✅ passou |  |
| bodies-struct/build | ✅ passou |  |
| bodies-struct/run | ✅ passou |  |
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
| matmul-f32/build | ✅ passou |  |
| matmul-f32/memory | ✅ passou |  |
| matmul-f32/alloc-failure | ✅ passou |  |
| matmul-f32/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
| particles/build | ✅ passou |  |
| particles/gc-stress | ✅ passou |  |
| particles/run | ✅ passou |  |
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
| compile-100k/build | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| binary-heap | 338,1 ± 3,9 | 166,7 ± 2,4 | não medido | 205,3 ± 4,2 | 240,9 ± 3,5 |
| bodies | 413,6 ± 3,9 | 126,4 ± 2,4 | não medido | 133,2 ± 2,6 | 170,0 ± 3,2 |
| bodies-struct | 529,0 ± 9,1 | 131,0 ± 3,4 | não medido | 144,1 ± 2,2 | 180,0 ± 4,5 |
| calculator | 241,8 ± 7,8 | 235,8 ± 5,7 | não medido | 124,7 ± 2,4 | 163,0 ± 2,3 |
| compile-100k | não medido | não medido | não medido | 822,6 ± 19,1 | não medido |
| crc32c | 3.918,8 ± 92,9 | 826,1 ± 3,4 | não medido | 752,0 ± 3,7 | 784,9 ± 20,0 |
| crc32c-raw | 302,5 ± 2,6 | 236,8 ± 1,5 | não medido | 235,2 ± 1,4 | 268,4 ± 2,9 |
| csv-sum | 264,7 ± 4,1 | 264,8 ± 7,8 | não medido | 152,2 ± 4,2 | 190,7 ± 3,6 |
| exit-zero | 29,7 ± 0,6 | 29,4 ± 0,8 | não medido | 27,9 ± 0,8 | 61,6 ± 1,2 |
| fibonacci | 138,9 ± 2,8 | 87,1 ± 1,6 | não medido | 150,2 ± 1,1 | 183,7 ± 4,0 |
| graph-coloring | 210,1 ± 2,6 | 141,2 ± 3,2 | não medido | 315,3 ± 7,5 | 360,4 ± 7,2 |
| grep | 89,3 ± 1,2 | 76,9 ± 1,8 | não medido | 85,2 ± 1,4 | 120,1 ± 2,3 |
| json-reader | 519,8 ± 7,1 | 452,9 ± 6,4 | não medido | 420,7 ± 11,3 | 454,5 ± 9,5 |
| life | 274,3 ± 6,8 | 143,3 ± 1,9 | não medido | 187,6 ± 3,8 | 223,9 ± 2,3 |
| lzw | 320,8 ± 9,0 | 227,2 ± 8,0 | não medido | 619,2 ± 11,2 | 653,3 ± 11,7 |
| matmul | 99,6 ± 3,3 | 45,4 ± 1,5 | não medido | 45,6 ± 1,6 | 80,6 ± 2,5 |
| matmul-f32 | 1.776,9 ± 37,7 | 245,9 ± 14,2 | não medido | 473,0 ± 11,6 | 502,5 ± 18,1 |
| merge-sort | 278,6 ± 2,6 | 207,9 ± 2,4 | não medido | 235,9 ± 3,3 | 270,6 ± 5,0 |
| parser-tables | 289,4 ± 8,0 | 254,4 ± 5,6 | não medido | 402,4 ± 10,2 | 457,3 ± 12,4 |
| particles | 356,0 ± 8,2 | 163,2 ± 4,1 | não medido | 181,5 ± 5,9 | 218,2 ± 6,0 |
| primes | 216,6 ± 10,3 | 154,7 ± 6,8 | não medido | 165,7 ± 7,2 | 197,9 ± 5,9 |
| sat-solver | 801,3 ± 15,8 | 514,6 ± 4,3 | não medido | 995,0 ± 21,6 | 1.041,6 ± 32,0 |
| search-tree | 390,6 ± 16,4 | 429,0 ± 17,5 | não medido | 381,3 ± 17,3 | 408,9 ± 12,4 |
| spatial-index | 321,9 ± 4,8 | 299,4 ± 5,5 | não medido | 474,2 ± 14,2 | 521,1 ± 20,4 |
| text-columns | 66,7 ± 1,6 | 60,1 ± 1,0 | não medido | 63,2 ± 1,7 | 98,3 ± 1,8 |
| word-count | 147,7 ± 3,7 | 100,4 ± 2,7 | não medido | 193,5 ± 5,0 | 230,0 ± 5,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
