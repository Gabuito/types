# Aprovado: 8aea920

Validado no host da sessão em 2027-01-02T14:24:11.906Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 40 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 9104018: 3001 s |
| Comparação no Linux | ✅ passou | 1837 s |
| Comparação no Windows (Wine) | ✅ passou | 1328 s |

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
| Linux | graph-coloring | instruções | medidas anteriores | 1.646.578.753 | 1.707.495.450 | 3,7% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 82.992 | 94,4% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.896 | 61,3% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 77.928 | 42,2% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 39.168 | 56,1% |  |
| Linux | lzw | instruções | medidas anteriores | 3.995.144.467 | 4.227.156.353 | 5,8% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 57.432 | 67,9% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.688 | 25,3% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.600 | 66,3% |  |
| Linux | parser-tables | instruções | medidas anteriores | 2.772.138.509 | 2.888.154.965 | 4,2% |  |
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

Compilador: types com SHA-256 a3b56e69ea5e. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 346,4 ± 46,0 | 153,9 ± 20,2 | 1.007,8 ± 212,9 | 194,8 ± 33,4 | 216,1 ± 25,3 |
| bodies | 439,0 ± 141,5 | 112,0 ± 17,7 | 230,8 ± 17,0 | 132,9 ± 25,3 | 126,5 ± 24,6 |
| bodies-struct | 642,5 ± 161,1 | 133,7 ± 13,5 | 252,8 ± 8,7 | 126,8 ± 16,8 | 136,7 ± 17,0 |
| calculator | 100,5 ± 10,7 | 77,2 ± 29,7 | 279,7 ± 20,8 | 112,7 ± 4,5 | 118,8 ± 25,2 |
| compile-100k | não medido | não medido | não medido | 753,8 ± 63,6 | não medido |
| crc32c | 4.316,5 ± 176,4 | 840,3 ± 11,1 | 3.123,7 ± 74,8 | 761,8 ± 16,4 | 768,9 ± 34,3 |
| crc32c-raw | 355,5 ± 53,9 | 232,9 ± 6,1 | 396,3 ± 13,4 | 213,3 ± 4,3 | 215,9 ± 7,6 |
| csv-sum | 107,0 ± 4,5 | 102,2 ± 11,9 | 414,9 ± 9,5 | 121,6 ± 8,2 | 131,5 ± 21,1 |
| exit-zero | 2,4 ± 0,1 | 2,3 ± 0,1 | 46,8 ± 1,5 | 2,1 ± 0,1 | 3,2 ± 0,2 |
| fibonacci | 158,1 ± 2,7 | 78,0 ± 4,4 | 302,2 ± 4,2 | 137,5 ± 2,2 | 139,3 ± 2,6 |
| graph-coloring | 182,9 ± 3,0 | 113,1 ± 1,5 | 906,3 ± 11,2 | 267,5 ± 2,9 | 282,6 ± 4,2 |
| grep | 60,7 ± 2,0 | 41,7 ± 0,9 | 217,5 ± 2,5 | 54,6 ± 1,1 | 58,3 ± 2,1 |
| json-reader | 275,6 ± 5,8 | 203,4 ± 2,4 | 438,0 ± 10,3 | 362,1 ± 7,3 | 368,1 ± 5,4 |
| life | 240,5 ± 15,8 | 125,7 ± 14,4 | 434,4 ± 16,0 | 184,0 ± 25,7 | 181,6 ± 35,8 |
| lzw | 253,0 ± 7,9 | 169,6 ± 8,1 | 1.182,7 ± 20,4 | 590,7 ± 5,0 | 590,5 ± 5,8 |
| matmul | 75,4 ± 1,5 | 19,2 ± 0,9 | 114,4 ± 2,5 | 20,9 ± 1,5 | 24,1 ± 1,0 |
| matmul-f32 | 2.034,8 ± 28,2 | 163,7 ± 5,3 | 2.668,4 ± 36,7 | 420,8 ± 4,0 | 425,6 ± 6,0 |
| merge-sort | 199,3 ± 3,0 | 112,1 ± 1,7 | 441,4 ± 7,9 | 202,2 ± 3,3 | 204,9 ± 3,5 |
| parser-tables | 171,6 ± 4,5 | 125,3 ± 4,2 | 967,0 ± 34,6 | 416,9 ± 4,8 | 442,4 ± 7,6 |
| particles | 323,8 ± 26,8 | 135,2 ± 10,7 | 557,9 ± 8,1 | 147,2 ± 8,5 | 150,5 ± 4,1 |
| primes | 210,8 ± 5,5 | 100,8 ± 3,7 | 203,3 ± 4,5 | 111,8 ± 1,4 | 113,6 ± 5,6 |
| sat-solver | 811,7 ± 53,2 | 529,1 ± 30,5 | 1.613,1 ± 92,7 | 963,1 ± 20,9 | 989,6 ± 90,3 |
| search-tree | 283,5 ± 20,3 | 305,0 ± 11,0 | 573,2 ± 23,3 | 316,1 ± 19,1 | 324,4 ± 14,0 |
| spatial-index | 273,5 ± 30,8 | 240,3 ± 27,4 | 880,1 ± 63,3 | 410,3 ± 23,5 | 451,7 ± 72,0 |
| text-columns | 27,1 ± 4,1 | 19,2 ± 3,2 | 144,9 ± 7,8 | 42,6 ± 1,5 | 50,7 ± 8,3 |
| word-count | 137,1 ± 12,2 | 91,9 ± 10,9 | 605,9 ± 24,1 | 175,0 ± 16,7 | 183,7 ± 21,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 21533ad158cd. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 354,8 ± 6,2 | 176,4 ± 2,5 | não medido | 210,8 ± 3,4 | 250,1 ± 2,3 |
| bodies | 439,7 ± 10,1 | 131,8 ± 2,4 | não medido | 139,0 ± 2,5 | 179,4 ± 5,1 |
| bodies-struct | 583,0 ± 34,4 | 140,0 ± 2,9 | não medido | 152,1 ± 3,5 | 193,3 ± 9,2 |
| calculator | 269,4 ± 5,2 | 258,0 ± 3,7 | não medido | 134,4 ± 1,5 | 177,3 ± 5,0 |
| compile-100k | não medido | não medido | não medido | 1.308,8 ± 111,2 | não medido |
| crc32c | 4.295,7 ± 74,6 | 862,3 ± 6,6 | não medido | 776,5 ± 6,4 | 809,5 ± 11,6 |
| crc32c-raw | 373,4 ± 4,2 | 266,6 ± 1,6 | não medido | 237,9 ± 2,1 | 269,7 ± 3,2 |
| csv-sum | 280,4 ± 3,6 | 283,2 ± 7,8 | não medido | 149,7 ± 3,7 | 186,0 ± 4,2 |
| exit-zero | 27,1 ± 1,7 | 26,7 ± 1,9 | não medido | 24,6 ± 1,8 | 57,1 ± 2,2 |
| fibonacci | 161,7 ± 5,8 | 97,4 ± 3,0 | não medido | 161,9 ± 4,1 | 196,6 ± 5,0 |
| graph-coloring | 216,3 ± 7,8 | 142,9 ± 6,7 | não medido | 313,9 ± 13,2 | 375,0 ± 22,0 |
| grep | 94,0 ± 4,8 | 75,4 ± 3,3 | não medido | 82,4 ± 3,5 | 116,6 ± 4,4 |
| json-reader | 572,6 ± 18,9 | 491,4 ± 23,9 | não medido | 409,6 ± 9,2 | 450,3 ± 7,6 |
| life | 293,3 ± 11,6 | 162,3 ± 18,7 | não medido | 215,7 ± 13,8 | 253,4 ± 14,8 |
| lzw | 320,8 ± 20,8 | 228,3 ± 11,5 | não medido | 699,8 ± 62,5 | 741,4 ± 58,1 |
| matmul | 118,0 ± 14,9 | 51,6 ± 5,7 | não medido | 60,8 ± 8,2 | 94,1 ± 7,7 |
| matmul-f32 | 2.543,0 ± 144,0 | 217,5 ± 18,9 | não medido | 564,1 ± 81,2 | 542,8 ± 76,7 |
| merge-sort | 305,3 ± 26,3 | 227,2 ± 10,1 | não medido | 244,3 ± 13,2 | 285,9 ± 13,9 |
| parser-tables | 342,6 ± 42,6 | 288,3 ± 35,1 | não medido | 506,4 ± 65,0 | 610,4 ± 68,9 |
| particles | 388,6 ± 50,4 | 187,9 ± 30,3 | não medido | 182,6 ± 43,8 | 233,3 ± 30,6 |
| primes | 244,6 ± 4,5 | 146,3 ± 7,0 | não medido | 148,4 ± 7,7 | 183,3 ± 7,3 |
| sat-solver | 898,7 ± 30,2 | 580,5 ± 29,9 | não medido | 1.150,5 ± 94,5 | 1.182,4 ± 98,8 |
| search-tree | 393,0 ± 43,8 | 423,8 ± 19,9 | não medido | 402,5 ± 34,0 | 431,5 ± 39,0 |
| spatial-index | 418,9 ± 26,9 | 365,4 ± 26,1 | não medido | 609,2 ± 47,5 | 659,4 ± 42,2 |
| text-columns | 101,6 ± 9,1 | 86,5 ± 8,3 | não medido | 85,1 ± 9,7 | 130,3 ± 5,5 |
| word-count | 198,6 ± 13,5 | 131,2 ± 8,4 | não medido | 266,4 ± 22,7 | 319,2 ± 17,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
