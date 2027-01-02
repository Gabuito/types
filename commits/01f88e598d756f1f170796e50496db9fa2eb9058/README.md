# Aprovado: 01f88e5

Validado no host da sessão em 2027-01-02T16:36:06.529Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 3 s |
| Testes das ferramentas | ✅ passou | 51 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 129166: 3124 s |
| Comparação no Linux | ✅ passou | 2049 s |
| Comparação no Windows (Wine) | ✅ passou | 1446 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.736 | 18,0% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 59.096 | 35,2% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 66.632 | 37,7% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.928 | 68,2% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.880 | 67,7% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 70.376 | 33,4% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 132,00 | 13,8% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.440 | 24,7% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.846 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.568 | 25,5% |  |
| Linux | graph-coloring | instruções | medidas anteriores | 1.646.578.753 | 1.707.639.146 | 3,7% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 82.992 | 94,4% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.896 | 61,3% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 77.928 | 42,2% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 39.168 | 56,1% |  |
| Linux | lzw | instruções | medidas anteriores | 3.995.144.467 | 4.227.771.003 | 5,8% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 57.432 | 67,9% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.688 | 25,3% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.600 | 66,3% |  |
| Linux | parser-tables | instruções | medidas anteriores | 2.772.138.509 | 2.875.716.157 | 3,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 78.757 | 135.744 | 72,4% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.536 | 65,6% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 67.760 | 59,0% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 40.872 | 62,7% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 102.696 | 57,8% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.960 | 61,2% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 41.144 | 61,5% |  |
| Windows (Wine) | binary-heap | bytes do binário | medidas anteriores | 30.672 | 35.276 | 15,0% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 57.460 | 45,7% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 68.570 | 61,4% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 17.612 | 91,1% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 17.612 | 91,1% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 68.492 | 47,0% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.312 | 73,3% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 14.376 | 75,5% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 82.856 | 110,2% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 41.326 | 107,0% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 76.008 | 47,0% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 38.336 | 102,4% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 28.160 | 58.222 | 106,8% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 19.052 | 77,2% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 35.140 | 108,0% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 73.216 | 133.576 | 82,4% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 16.960 | 94,9% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 70.372 | 90,9% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 40.472 | 108,0% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 104.756 | 74,9% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 40.814 | 104,4% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 42.900 | 94,9% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 16d7a6f212ec. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 356,2 ± 3,3 | 159,5 ± 1,5 | 1.041,9 ± 185,2 | 203,0 ± 3,0 | 207,2 ± 2,4 |
| bodies | 448,3 ± 8,5 | 116,3 ± 2,1 | 238,5 ± 6,1 | 125,3 ± 2,0 | 130,6 ± 1,6 |
| bodies-struct | 603,1 ± 22,7 | 128,7 ± 2,2 | 275,1 ± 6,4 | 139,4 ± 1,7 | 146,6 ± 2,0 |
| calculator | 116,2 ± 26,7 | 89,7 ± 24,1 | 312,5 ± 25,9 | 127,3 ± 16,3 | 134,2 ± 8,5 |
| compile-100k | não medido | não medido | não medido | 923,7 ± 128,9 | não medido |
| crc32c | 4.703,5 ± 139,6 | 943,4 ± 7,0 | 3.455,1 ± 78,2 | 838,5 ± 16,2 | 841,8 ± 14,7 |
| crc32c-raw | 418,7 ± 55,1 | 258,3 ± 3,3 | 464,1 ± 16,9 | 241,2 ± 4,3 | 244,4 ± 12,1 |
| csv-sum | 127,1 ± 12,4 | 130,2 ± 21,1 | 485,7 ± 22,1 | 142,7 ± 7,0 | 150,5 ± 24,9 |
| exit-zero | 3,2 ± 0,3 | 3,2 ± 0,2 | 55,4 ± 2,9 | 3,0 ± 0,2 | 4,2 ± 0,3 |
| fibonacci | 173,3 ± 1,5 | 84,8 ± 1,9 | 334,4 ± 2,9 | 151,9 ± 1,4 | 153,9 ± 4,6 |
| graph-coloring | 224,9 ± 23,2 | 135,8 ± 16,5 | 1.110,0 ± 46,9 | 309,1 ± 18,3 | 350,5 ± 36,4 |
| grep | 68,1 ± 2,4 | 47,5 ± 2,1 | 245,7 ± 3,1 | 60,3 ± 1,0 | 64,3 ± 1,9 |
| json-reader | 311,3 ± 7,4 | 230,5 ± 9,8 | 502,0 ± 10,4 | 413,1 ± 7,7 | 423,2 ± 9,2 |
| life | 267,2 ± 13,9 | 132,9 ± 7,0 | 467,1 ± 10,7 | 196,9 ± 3,6 | 200,0 ± 14,2 |
| lzw | 284,1 ± 4,8 | 190,0 ± 6,3 | 1.330,6 ± 26,3 | 657,0 ± 7,2 | 669,3 ± 40,6 |
| matmul | 83,8 ± 1,2 | 20,7 ± 1,0 | 127,3 ± 3,4 | 23,1 ± 1,1 | 26,4 ± 1,3 |
| matmul-f32 | 2.343,9 ± 57,0 | 181,3 ± 11,9 | 3.030,1 ± 126,2 | 472,1 ± 6,1 | 479,4 ± 10,4 |
| merge-sort | 230,6 ± 3,8 | 131,2 ± 9,2 | 524,9 ± 15,0 | 239,1 ± 7,3 | 241,8 ± 26,0 |
| parser-tables | 186,3 ± 5,7 | 137,4 ± 4,8 | 1.112,2 ± 39,5 | 474,9 ± 10,3 | 501,2 ± 18,4 |
| particles | 358,5 ± 4,3 | 148,0 ± 2,0 | 606,4 ± 9,0 | 158,7 ± 2,1 | 166,3 ± 24,1 |
| primes | 228,9 ± 2,9 | 112,2 ± 3,7 | 227,2 ± 7,5 | 124,1 ± 7,7 | 126,4 ± 6,8 |
| sat-solver | 911,0 ± 26,1 | 586,2 ± 16,2 | 1.762,4 ± 31,0 | 1.069,4 ± 18,6 | 1.098,7 ± 22,8 |
| search-tree | 331,1 ± 35,3 | 336,9 ± 8,4 | 611,8 ± 31,7 | 364,2 ± 15,4 | 361,8 ± 17,9 |
| spatial-index | 310,7 ± 9,3 | 263,7 ± 3,9 | 1.002,9 ± 45,8 | 468,2 ± 15,8 | 495,9 ± 12,6 |
| text-columns | 32,1 ± 3,9 | 21,7 ± 2,3 | 167,9 ± 4,4 | 47,9 ± 1,6 | 53,0 ± 8,9 |
| word-count | 158,8 ± 19,1 | 92,3 ± 10,1 | 667,9 ± 31,9 | 192,0 ± 10,5 | 215,6 ± 36,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 139dd0292333. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 418,0 ± 24,6 | 203,7 ± 9,9 | não medido | 242,9 ± 8,3 | 297,9 ± 29,0 |
| bodies | 505,1 ± 25,6 | 152,3 ± 6,0 | não medido | 163,2 ± 10,4 | 211,2 ± 8,0 |
| bodies-struct | 641,2 ± 36,0 | 159,6 ± 4,1 | não medido | 171,5 ± 5,7 | 220,3 ± 8,7 |
| calculator | 323,3 ± 23,5 | 300,6 ± 18,2 | não medido | 157,9 ± 4,5 | 210,4 ± 8,7 |
| compile-100k | não medido | não medido | não medido | 1.082,6 ± 55,9 | não medido |
| crc32c | 5.173,7 ± 329,3 | 971,3 ± 14,6 | não medido | 886,9 ± 21,4 | 946,4 ± 55,9 |
| crc32c-raw | 453,1 ± 46,6 | 319,2 ± 19,1 | não medido | 278,0 ± 14,0 | 321,6 ± 10,5 |
| csv-sum | 325,8 ± 33,8 | 320,8 ± 21,6 | não medido | 175,6 ± 20,3 | 225,7 ± 26,2 |
| exit-zero | 34,4 ± 2,5 | 32,8 ± 2,3 | não medido | 32,1 ± 2,1 | 73,0 ± 3,8 |
| fibonacci | 182,5 ± 6,7 | 114,2 ± 5,4 | não medido | 184,3 ± 4,4 | 225,4 ± 6,1 |
| graph-coloring | 244,1 ± 18,8 | 167,0 ± 15,4 | não medido | 348,8 ± 33,4 | 409,0 ± 21,6 |
| grep | 109,2 ± 12,5 | 88,2 ± 6,9 | não medido | 97,3 ± 12,8 | 160,7 ± 14,0 |
| json-reader | 629,1 ± 19,7 | 541,9 ± 22,8 | não medido | 453,6 ± 11,5 | 498,1 ± 11,5 |
| life | 310,2 ± 5,0 | 165,4 ± 3,2 | não medido | 222,1 ± 5,0 | 258,4 ± 3,6 |
| lzw | 333,0 ± 7,6 | 234,2 ± 7,2 | não medido | 703,6 ± 16,4 | 745,2 ± 26,8 |
| matmul | 109,6 ± 2,1 | 47,4 ± 1,5 | não medido | 47,8 ± 1,1 | 84,9 ± 2,6 |
| matmul-f32 | 2.579,9 ± 153,1 | 213,1 ± 9,4 | não medido | 528,8 ± 24,3 | 581,2 ± 33,7 |
| merge-sort | 335,5 ± 23,8 | 243,3 ± 5,4 | não medido | 269,9 ± 5,8 | 317,9 ± 26,8 |
| parser-tables | 364,4 ± 25,8 | 318,3 ± 5,7 | não medido | 530,5 ± 15,3 | 610,0 ± 52,9 |
| particles | 406,9 ± 48,0 | 184,2 ± 7,1 | não medido | 202,2 ± 10,6 | 241,8 ± 9,6 |
| primes | 269,0 ± 5,8 | 154,8 ± 4,5 | não medido | 155,4 ± 3,4 | 195,8 ± 5,1 |
| sat-solver | 1.006,4 ± 58,5 | 641,0 ± 37,8 | não medido | 1.222,7 ± 92,2 | 1.256,9 ± 103,0 |
| search-tree | 409,1 ± 26,8 | 461,0 ± 24,4 | não medido | 393,2 ± 21,1 | 476,6 ± 36,1 |
| spatial-index | 384,3 ± 33,5 | 345,5 ± 22,6 | não medido | 535,2 ± 40,6 | 597,9 ± 36,6 |
| text-columns | 84,5 ± 10,7 | 73,5 ± 4,2 | não medido | 78,5 ± 3,8 | 120,0 ± 5,2 |
| word-count | 183,8 ± 18,6 | 129,5 ± 8,6 | não medido | 231,0 ± 37,1 | 272,9 ± 12,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
