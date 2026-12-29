# Aprovado: 545b889

Validado no host da sessão em 2026-12-29T07:47:50.803Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 47 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 5528456: 3074 s |
| Comparação no Linux | ✅ passou | 2231 s |
| Comparação no Windows (Wine) | ✅ passou | 1514 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.406 | 53.800 | 23,9% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 47.922 | 64.896 | 35,4% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.350 | 20.144 | 63,1% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.354 | 20.096 | 62,7% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 48.223 | 64.544 | 33,8% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 118,00 | 37,2% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.353 | 15.120 | 22,4% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.435 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.353 | 15.240 | 23,4% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 41.638 | 76.952 | 84,8% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.180 | 35.064 | 39,3% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.259 | 72.088 | 32,9% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 33.872 | 62,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 51.368 | 73,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 19.904 | 61,2% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.754 | 29.304 | 41,2% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 125.872 | 83,9% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.350 | 15.664 | 26,8% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 61.832 | 63,7% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 35.032 | 68,5% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 63.877 | 96.840 | 51,6% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 35.128 | 38,2% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.282 | 39.408 | 55,9% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 37.888 | 52.856 | 39,5% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 41.472 | 62.392 | 50,4% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.704 | 15.938 | 83,1% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.704 | 15.938 | 83,1% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 45.568 | 62.824 | 37,9% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.168 | 14.466 | 101,8% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 14.506 | 102,4% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 74.484 | 104,9% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 18.944 | 34.634 | 82,8% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 50.176 | 70.340 | 40,2% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 17.920 | 34.244 | 91,1% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 50.362 | 100,7% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 17.892 | 83,9% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 15.872 | 30.538 | 92,4% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 124.288 | 92,7% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.192 | 15.800 | 92,9% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 34.816 | 63.582 | 82,6% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 17.920 | 34.294 | 91,4% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 57.856 | 97.966 | 69,3% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 18.944 | 34.634 | 82,8% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 20.992 | 37.232 | 77,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 91 de 91 verificações da Types passaram

Compilador: types com SHA-256 39060baddf0f. Referências em C e TypeScript: 81 de 81 passaram.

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
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| binary-heap | 464,4 ± 11,8 | 153,8 ± 3,0 | 1.535,8 ± 221,3 | 205,8 ± 5,2 | 206,6 ± 7,4 |
| bodies | 569,9 ± 6,1 | 141,3 ± 2,9 | 311,5 ± 6,4 | 148,6 ± 2,6 | 154,8 ± 3,1 |
| bodies-struct | 752,7 ± 60,0 | 145,0 ± 13,0 | 347,7 ± 9,7 | 165,0 ± 4,8 | 170,7 ± 4,6 |
| calculator | 113,4 ± 3,7 | 85,6 ± 3,2 | 384,4 ± 10,9 | 126,6 ± 3,6 | 135,4 ± 3,8 |
| crc32c | 5.193,1 ± 122,2 | 796,7 ± 13,1 | 3.194,2 ± 109,3 | 906,8 ± 56,4 | 896,1 ± 23,5 |
| crc32c-raw | 803,6 ± 14,9 | 239,4 ± 5,5 | 472,2 ± 15,1 | 256,0 ± 3,8 | 258,6 ± 4,1 |
| csv-sum | 125,6 ± 5,7 | 111,6 ± 2,8 | 588,8 ± 36,1 | 154,2 ± 2,5 | 161,0 ± 6,1 |
| exit-zero | 3,6 ± 0,2 | 3,4 ± 0,2 | 65,2 ± 2,0 | 2,5 ± 0,2 | 4,5 ± 0,3 |
| fibonacci | 151,9 ± 3,8 | 78,2 ± 1,6 | 374,4 ± 5,5 | 139,5 ± 3,5 | 139,9 ± 2,6 |
| graph-coloring | 240,4 ± 11,1 | 132,1 ± 3,4 | 1.426,0 ± 74,7 | 453,5 ± 50,0 | 450,1 ± 27,1 |
| grep | 71,9 ± 0,7 | 45,5 ± 0,7 | 276,8 ± 5,0 | 72,7 ± 1,4 | 75,4 ± 0,9 |
| json-reader | 339,9 ± 9,0 | 261,7 ± 6,1 | 602,9 ± 31,6 | 457,0 ± 11,8 | 462,1 ± 13,3 |
| life | 353,3 ± 3,9 | 126,4 ± 1,6 | 469,3 ± 6,8 | 173,1 ± 5,2 | 174,7 ± 2,9 |
| lzw | 402,9 ± 7,9 | 182,4 ± 4,7 | 1.456,4 ± 25,1 | 702,4 ± 15,0 | 707,9 ± 14,3 |
| matmul | 87,5 ± 1,1 | 35,8 ± 0,6 | 144,8 ± 2,7 | 37,7 ± 0,5 | 40,6 ± 0,7 |
| matmul-f32 | 2.407,8 ± 43,2 | 179,2 ± 4,3 | 3.343,1 ± 55,9 | 676,7 ± 14,6 | 681,7 ± 9,1 |
| merge-sort | 232,0 ± 2,2 | 109,3 ± 1,4 | 559,1 ± 17,5 | 235,3 ± 2,6 | 238,2 ± 2,6 |
| parser-tables | 222,4 ± 3,7 | 156,5 ± 2,0 | 1.223,7 ± 64,6 | 505,8 ± 13,6 | 536,8 ± 9,4 |
| particles | 535,1 ± 5,6 | 145,9 ± 2,7 | 1.197,1 ± 66,1 | 182,4 ± 11,8 | 186,5 ± 2,0 |
| primes | 460,6 ± 23,1 | 235,4 ± 8,5 | 369,5 ± 11,2 | 256,5 ± 10,2 | 252,3 ± 9,2 |
| sat-solver | 1.092,1 ± 57,8 | 557,3 ± 15,9 | 2.015,0 ± 62,7 | 1.203,7 ± 66,9 | 1.220,4 ± 50,9 |
| search-tree | 483,0 ± 11,3 | 344,1 ± 11,2 | 722,4 ± 22,4 | 443,1 ± 16,4 | 449,1 ± 17,7 |
| spatial-index | 342,9 ± 7,5 | 268,2 ± 7,1 | 1.358,3 ± 38,6 | 634,3 ± 14,2 | 656,3 ± 15,5 |
| text-columns | 24,8 ± 0,4 | 18,5 ± 0,3 | 179,3 ± 4,6 | 42,8 ± 1,5 | 46,9 ± 1,2 |
| word-count | 145,6 ± 2,7 | 82,0 ± 1,1 | 680,4 ± 14,4 | 204,2 ± 3,5 | 206,8 ± 3,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 91 de 91 verificações da Types passaram

Compilador: types com SHA-256 e32eb3f2a7f0. Referências em C e TypeScript: 54 de 54 passaram.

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
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| binary-heap | 496,6 ± 8,6 | 196,2 ± 3,5 | não medido | 246,1 ± 4,9 | 290,3 ± 4,6 |
| bodies | 625,1 ± 11,5 | 180,8 ± 4,3 | não medido | 198,8 ± 4,0 | 251,5 ± 5,5 |
| bodies-struct | 772,9 ± 17,4 | 175,6 ± 4,7 | não medido | 194,3 ± 5,5 | 243,3 ± 6,0 |
| calculator | 329,5 ± 7,2 | 300,4 ± 3,4 | não medido | 159,2 ± 2,9 | 211,7 ± 6,1 |
| crc32c | 5.071,7 ± 117,6 | 813,3 ± 11,6 | não medido | 825,7 ± 14,5 | 870,3 ± 12,6 |
| crc32c-raw | 898,0 ± 11,4 | 288,4 ± 4,7 | não medido | 280,3 ± 3,7 | 324,8 ± 8,2 |
| csv-sum | 336,3 ± 6,3 | 348,8 ± 4,3 | não medido | 180,2 ± 4,0 | 231,2 ± 4,1 |
| exit-zero | 41,5 ± 2,1 | 41,5 ± 2,2 | não medido | 39,7 ± 1,9 | 88,0 ± 2,7 |
| fibonacci | 198,2 ± 4,8 | 111,2 ± 4,4 | não medido | 172,2 ± 3,6 | 217,2 ± 7,0 |
| graph-coloring | 270,1 ± 5,6 | 171,5 ± 6,8 | não medido | 452,8 ± 21,4 | 520,3 ± 16,7 |
| grep | 121,2 ± 3,1 | 98,2 ± 2,2 | não medido | 117,5 ± 2,5 | 166,8 ± 6,7 |
| json-reader | 721,6 ± 46,5 | 608,3 ± 12,5 | não medido | 490,8 ± 15,9 | 547,6 ± 19,5 |
| life | 467,2 ± 10,5 | 187,2 ± 10,0 | não medido | 243,5 ± 16,2 | 298,2 ± 17,3 |
| lzw | 491,0 ± 9,7 | 261,2 ± 10,4 | não medido | 803,1 ± 17,2 | 860,5 ± 18,3 |
| matmul | 134,8 ± 4,0 | 77,4 ± 3,1 | não medido | 79,0 ± 2,4 | 130,2 ± 4,0 |
| matmul-f32 | 2.540,2 ± 60,0 | 232,8 ± 7,7 | não medido | 588,5 ± 19,7 | 633,1 ± 23,0 |
| merge-sort | 359,2 ± 6,0 | 238,3 ± 4,9 | não medido | 267,4 ± 4,5 | 310,8 ± 5,7 |
| parser-tables | 387,4 ± 5,0 | 339,1 ± 6,2 | não medido | 526,9 ± 7,0 | 599,4 ± 9,5 |
| particles | 526,5 ± 6,0 | 177,9 ± 3,5 | não medido | 214,0 ± 3,1 | 260,5 ± 6,9 |
| primes | 483,2 ± 20,3 | 277,1 ± 15,0 | não medido | 286,4 ± 12,0 | 338,9 ± 14,7 |
| sat-solver | 1.146,2 ± 19,3 | 601,3 ± 10,7 | não medido | 1.294,4 ± 42,8 | 1.338,6 ± 26,3 |
| search-tree | 587,8 ± 12,4 | 484,0 ± 13,0 | não medido | 488,5 ± 15,5 | 537,6 ± 18,6 |
| spatial-index | 433,3 ± 9,9 | 346,4 ± 7,1 | não medido | 650,4 ± 26,3 | 717,0 ± 27,6 |
| text-columns | 86,7 ± 2,8 | 80,1 ± 2,2 | não medido | 80,5 ± 2,1 | 125,6 ± 4,6 |
| word-count | 183,2 ± 3,2 | 134,8 ± 2,2 | não medido | 239,9 ± 3,6 | 291,9 ± 10,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
