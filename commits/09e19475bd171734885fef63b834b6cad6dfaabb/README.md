# Aprovado: 09e1947

Validado no host da sessão em 2027-01-02T03:24:29.222Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 42 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 647572: 3020 s |
| Comparação no Linux | ✅ passou | 2004 s |
| Comparação no Windows (Wine) | ✅ passou | 1487 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.696 | 17,9% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 59.048 | 35,0% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 66.560 | 37,6% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.928 | 68,2% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.880 | 67,7% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 66.208 | 25,5% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 132,00 | 13,8% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.440 | 24,7% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.846 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.568 | 25,5% |  |
| Linux | graph-coloring | instruções | medidas anteriores | 1.646.578.753 | 1.707.519.326 | 3,7% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 82.920 | 94,2% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.832 | 61,0% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.760 | 34,6% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 39.128 | 56,0% |  |
| Linux | lzw | instruções | medidas anteriores | 3.995.144.467 | 4.228.583.761 | 5,8% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 57.360 | 67,7% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.688 | 25,3% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.560 | 66,1% |  |
| Linux | parser-tables | instruções | medidas anteriores | 2.772.138.509 | 2.876.202.943 | 3,8% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 78.757 | 131.584 | 67,1% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.536 | 65,6% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 67.696 | 58,9% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 40.800 | 62,4% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 102.632 | 57,7% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.888 | 60,9% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 41.080 | 61,3% |  |
| Windows (Wine) | binary-heap | bytes do binário | medidas anteriores | 30.672 | 34.764 | 13,3% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 57.460 | 45,7% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 68.570 | 61,4% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 17.612 | 91,1% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 17.612 | 91,1% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 68.492 | 47,0% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.312 | 73,3% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 14.376 | 75,5% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 82.856 | 110,2% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 40.302 | 101,8% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 75.496 | 46,0% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 38.336 | 102,4% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 28.160 | 58.222 | 106,8% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 19.052 | 77,2% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 35.140 | 108,0% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 73.216 | 133.576 | 82,4% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 16.960 | 94,9% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 70.372 | 90,9% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 39.960 | 105,4% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 104.756 | 74,9% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 40.302 | 101,8% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 42.900 | 94,9% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 c33d881cadbc. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 361,3 ± 6,0 | 160,6 ± 4,9 | 1.024,2 ± 239,0 | 206,3 ± 3,5 | 207,3 ± 5,4 |
| bodies | 451,2 ± 14,3 | 117,0 ± 4,5 | 240,1 ± 8,6 | 125,6 ± 6,5 | 131,8 ± 2,6 |
| bodies-struct | 586,6 ± 5,1 | 126,3 ± 3,8 | 268,1 ± 4,6 | 137,3 ± 1,1 | 144,2 ± 2,2 |
| calculator | 106,2 ± 3,1 | 81,7 ± 1,6 | 288,8 ± 2,8 | 117,9 ± 1,1 | 125,3 ± 1,5 |
| compile-100k | não medido | não medido | não medido | 760,9 ± 18,9 | não medido |
| crc32c | 4.608,2 ± 38,1 | 923,9 ± 4,7 | 3.369,0 ± 33,8 | 820,9 ± 4,6 | 823,5 ± 4,1 |
| crc32c-raw | 390,8 ± 5,6 | 257,6 ± 5,4 | 439,4 ± 7,7 | 237,3 ± 6,9 | 237,7 ± 6,8 |
| csv-sum | 113,4 ± 2,0 | 106,9 ± 1,1 | 425,7 ± 10,0 | 129,4 ± 2,6 | 136,2 ± 2,5 |
| exit-zero | 2,7 ± 0,1 | 2,6 ± 0,1 | 50,4 ± 1,5 | 2,3 ± 0,1 | 3,3 ± 0,2 |
| fibonacci | 172,5 ± 1,8 | 85,7 ± 1,7 | 332,9 ± 4,3 | 151,1 ± 1,5 | 155,3 ± 4,4 |
| graph-coloring | 202,6 ± 3,5 | 122,9 ± 1,4 | 1.010,9 ± 7,4 | 297,6 ± 6,3 | 307,9 ± 6,2 |
| grep | 64,2 ± 1,0 | 44,7 ± 0,7 | 231,4 ± 3,4 | 57,8 ± 1,0 | 61,3 ± 1,6 |
| json-reader | 293,4 ± 1,5 | 217,8 ± 3,3 | 465,1 ± 7,5 | 375,4 ± 4,9 | 380,9 ± 6,8 |
| life | 255,1 ± 2,9 | 129,5 ± 1,3 | 442,3 ± 3,6 | 193,5 ± 1,8 | 196,5 ± 1,8 |
| lzw | 283,1 ± 17,0 | 186,5 ± 4,9 | 1.292,1 ± 21,7 | 644,6 ± 6,3 | 652,8 ± 21,0 |
| matmul | 83,3 ± 1,5 | 20,3 ± 0,7 | 121,0 ± 1,8 | 22,5 ± 0,7 | 25,7 ± 1,0 |
| matmul-f32 | 2.309,5 ± 77,6 | 183,0 ± 9,4 | 3.090,9 ± 89,0 | 475,7 ± 26,4 | 479,3 ± 27,0 |
| merge-sort | 232,2 ± 23,6 | 130,1 ± 8,9 | 514,8 ± 17,3 | 236,3 ± 11,4 | 241,1 ± 9,3 |
| parser-tables | 197,6 ± 39,5 | 141,0 ± 25,2 | 1.269,7 ± 65,8 | 478,6 ± 77,2 | 510,3 ± 56,2 |
| particles | 369,7 ± 47,9 | 154,9 ± 17,1 | 625,4 ± 18,8 | 167,3 ± 16,9 | 171,0 ± 42,9 |
| primes | 226,8 ± 3,0 | 109,8 ± 4,9 | 224,8 ± 9,0 | 123,8 ± 5,0 | 127,6 ± 8,8 |
| sat-solver | 905,8 ± 32,3 | 589,0 ± 11,6 | 1.914,1 ± 87,0 | 1.083,6 ± 48,4 | 1.120,6 ± 96,2 |
| search-tree | 291,8 ± 7,1 | 318,2 ± 4,3 | 576,0 ± 10,6 | 333,3 ± 10,4 | 337,8 ± 19,0 |
| spatial-index | 294,1 ± 6,3 | 251,3 ± 2,0 | 905,8 ± 19,0 | 434,7 ± 9,0 | 450,9 ± 10,7 |
| text-columns | 26,3 ± 0,7 | 20,4 ± 1,3 | 159,6 ± 5,2 | 45,7 ± 2,9 | 48,7 ± 1,7 |
| word-count | 146,9 ± 3,6 | 88,1 ± 2,5 | 643,4 ± 15,0 | 182,0 ± 6,0 | 186,4 ± 5,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 78b9f42f7260. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 415,7 ± 20,4 | 207,9 ± 8,1 | não medido | 253,2 ± 35,7 | 290,2 ± 7,8 |
| bodies | 495,7 ± 15,9 | 155,3 ± 7,2 | não medido | 160,2 ± 7,9 | 208,9 ± 5,8 |
| bodies-struct | 680,3 ± 90,9 | 175,2 ± 20,5 | não medido | 179,5 ± 11,6 | 228,0 ± 20,2 |
| calculator | 319,4 ± 15,4 | 299,0 ± 19,9 | não medido | 158,9 ± 9,3 | 210,8 ± 8,6 |
| compile-100k | não medido | não medido | não medido | 1.142,9 ± 141,7 | não medido |
| crc32c | 4.981,0 ± 144,6 | 972,8 ± 20,7 | não medido | 882,2 ± 40,2 | 935,7 ± 36,2 |
| crc32c-raw | 464,6 ± 57,4 | 319,4 ± 16,8 | não medido | 285,0 ± 11,1 | 324,5 ± 10,4 |
| csv-sum | 399,8 ± 54,1 | 348,4 ± 40,3 | não medido | 192,7 ± 26,0 | 262,1 ± 26,8 |
| exit-zero | 40,0 ± 1,2 | 39,7 ± 0,8 | não medido | 38,1 ± 0,8 | 83,7 ± 2,5 |
| fibonacci | 187,6 ± 14,2 | 114,4 ± 2,8 | não medido | 188,9 ± 20,9 | 233,4 ± 21,2 |
| graph-coloring | 243,2 ± 13,2 | 165,2 ± 15,0 | não medido | 364,3 ± 22,3 | 417,4 ± 30,7 |
| grep | 121,8 ± 14,8 | 93,5 ± 11,6 | não medido | 97,2 ± 14,0 | 143,2 ± 18,3 |
| json-reader | 642,8 ± 53,0 | 576,1 ± 114,6 | não medido | 498,5 ± 62,4 | 517,0 ± 59,6 |
| life | 325,0 ± 10,4 | 174,5 ± 11,0 | não medido | 230,3 ± 10,9 | 279,6 ± 42,7 |
| lzw | 332,6 ± 16,2 | 246,1 ± 7,7 | não medido | 722,0 ± 20,3 | 754,1 ± 45,5 |
| matmul | 122,5 ± 5,1 | 55,0 ± 3,0 | não medido | 57,1 ± 6,8 | 102,7 ± 6,6 |
| matmul-f32 | 2.567,2 ± 94,8 | 224,1 ± 26,2 | não medido | 523,6 ± 29,5 | 572,0 ± 105,4 |
| merge-sort | 340,6 ± 18,4 | 254,9 ± 7,6 | não medido | 278,8 ± 20,9 | 327,3 ± 21,4 |
| parser-tables | 393,0 ± 47,1 | 335,0 ± 34,6 | não medido | 544,2 ± 36,2 | 650,2 ± 50,3 |
| particles | 412,6 ± 50,1 | 197,6 ± 34,7 | não medido | 228,5 ± 41,4 | 265,4 ± 39,1 |
| primes | 272,9 ± 5,7 | 160,0 ± 7,9 | não medido | 163,4 ± 8,5 | 214,0 ± 12,7 |
| sat-solver | 978,4 ± 52,8 | 640,3 ± 42,7 | não medido | 1.181,4 ± 135,2 | 1.219,9 ± 45,5 |
| search-tree | 434,8 ± 33,6 | 457,9 ± 19,5 | não medido | 413,5 ± 37,9 | 458,6 ± 45,5 |
| spatial-index | 420,0 ± 46,9 | 356,7 ± 42,7 | não medido | 653,2 ± 101,8 | 602,3 ± 34,0 |
| text-columns | 89,9 ± 7,7 | 82,9 ± 9,6 | não medido | 81,7 ± 6,8 | 130,2 ± 8,6 |
| word-count | 201,4 ± 20,6 | 153,0 ± 8,9 | não medido | 273,5 ± 31,6 | 300,2 ± 30,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
