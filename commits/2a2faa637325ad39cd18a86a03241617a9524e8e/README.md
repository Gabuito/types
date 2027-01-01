# Aprovado: 2a2faa6

Validado no host da sessão em 2027-01-01T15:44:14.674Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 39 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 2764714: 2490 s |
| Comparação no Linux | ✅ passou | 1822 s |
| Comparação no Windows (Wine) | ✅ passou | 1219 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.560 | 17,4% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 58.904 | 34,7% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 66.280 | 37,0% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.832 | 67,4% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.784 | 66,9% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 65.928 | 25,0% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 130,00 | 12,1% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.472 | 24,9% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.844 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.600 | 25,8% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 78.400 | 83,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.544 | 59,9% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.480 | 34,0% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 38.984 | 55,4% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 52.824 | 54,4% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.592 | 24,7% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.416 | 65,4% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 78.757 | 131.432 | 66,9% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.440 | 64,9% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 67.392 | 58,2% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 40.520 | 61,3% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 102.328 | 57,2% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.608 | 59,8% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 40.792 | 60,1% |  |
| Windows (Wine) | binary-heap | bytes do binário | medidas anteriores | 30.672 | 34.142 | 11,3% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 56.326 | 42,9% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 66.704 | 57,0% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 66.624 | 43,0% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.312 | 73,3% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 13.864 | 69,2% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 79.918 | 102,7% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 39.458 | 97,6% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 73.628 | 42,4% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 37.714 | 99,1% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 28.160 | 54.772 | 94,5% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 18.996 | 76,7% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 34.006 | 101,3% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 73.216 | 130.234 | 77,9% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 16.392 | 88,3% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 68.504 | 85,8% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 39.118 | 101,1% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 102.888 | 71,8% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 39.458 | 97,6% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 41.032 | 86,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 20a6e30deac0. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 319,2 ± 5,1 | 144,9 ± 2,7 | 933,8 ± 149,2 | 184,6 ± 4,6 | 185,8 ± 4,6 |
| bodies | 404,4 ± 9,4 | 105,5 ± 5,9 | 213,9 ± 4,1 | 112,7 ± 1,7 | 117,7 ± 2,1 |
| bodies-struct | 538,9 ± 7,6 | 117,0 ± 2,7 | 250,0 ± 3,2 | 126,5 ± 1,9 | 132,9 ± 3,1 |
| calculator | 97,7 ± 2,1 | 74,6 ± 1,1 | 269,7 ± 4,4 | 110,8 ± 1,7 | 118,7 ± 2,1 |
| compile-100k | não medido | não medido | não medido | 994,3 ± 171,3 | não medido |
| crc32c | 4.133,6 ± 30,3 | 834,0 ± 11,2 | 3.035,3 ± 33,9 | 743,9 ± 11,1 | 745,6 ± 13,2 |
| crc32c-raw | 341,6 ± 5,5 | 232,1 ± 3,3 | 387,0 ± 7,1 | 208,8 ± 2,8 | 210,7 ± 3,0 |
| csv-sum | 105,6 ± 12,5 | 99,4 ± 3,8 | 413,0 ± 12,8 | 121,0 ± 4,4 | 128,0 ± 9,6 |
| exit-zero | 2,3 ± 0,1 | 2,3 ± 0,1 | 46,7 ± 1,4 | 2,0 ± 0,1 | 3,0 ± 0,1 |
| fibonacci | 160,1 ± 3,3 | 77,5 ± 1,8 | 303,0 ± 4,2 | 138,3 ± 1,8 | 140,8 ± 2,6 |
| graph-coloring | 187,3 ± 3,8 | 117,0 ± 3,5 | 915,3 ± 28,4 | 269,5 ± 6,0 | 281,0 ± 4,2 |
| grep | 63,0 ± 2,0 | 44,3 ± 1,8 | 232,6 ± 4,7 | 57,3 ± 1,4 | 59,3 ± 1,6 |
| json-reader | 272,3 ± 6,8 | 202,1 ± 5,2 | 417,5 ± 9,4 | 344,0 ± 8,4 | 352,3 ± 11,6 |
| life | 232,1 ± 4,7 | 118,8 ± 2,4 | 416,1 ± 8,7 | 174,6 ± 3,1 | 178,1 ± 3,2 |
| lzw | 250,4 ± 3,6 | 165,3 ± 4,3 | 1.153,5 ± 25,9 | 570,9 ± 13,5 | 576,6 ± 10,0 |
| matmul | 73,8 ± 2,4 | 17,6 ± 1,2 | 109,3 ± 5,2 | 20,2 ± 1,3 | 22,7 ± 1,5 |
| matmul-f32 | 2.063,0 ± 47,0 | 170,4 ± 10,5 | 2.704,2 ± 82,3 | 424,5 ± 12,7 | 428,2 ± 14,7 |
| merge-sort | 216,6 ± 3,6 | 129,1 ± 11,3 | 522,4 ± 19,5 | 228,7 ± 15,0 | 243,8 ± 27,1 |
| parser-tables | 178,7 ± 25,6 | 130,2 ± 15,1 | 1.073,2 ± 60,5 | 421,6 ± 7,0 | 457,5 ± 17,2 |
| particles | 331,1 ± 10,8 | 139,4 ± 7,7 | 567,6 ± 9,5 | 147,2 ± 4,4 | 153,5 ± 8,0 |
| primes | 220,2 ± 5,5 | 119,8 ± 9,4 | 224,3 ± 8,8 | 121,4 ± 8,4 | 136,7 ± 13,4 |
| sat-solver | 847,6 ± 21,1 | 549,0 ± 15,6 | 1.657,4 ± 56,8 | 1.001,4 ± 17,5 | 1.013,4 ± 13,6 |
| search-tree | 286,2 ± 13,4 | 318,5 ± 18,6 | 621,0 ± 36,0 | 333,0 ± 17,8 | 334,9 ± 24,1 |
| spatial-index | 287,5 ± 21,2 | 243,2 ± 27,5 | 961,4 ± 40,0 | 452,7 ± 22,9 | 470,2 ± 34,0 |
| text-columns | 35,0 ± 4,1 | 25,0 ± 2,4 | 174,3 ± 21,7 | 58,8 ± 8,2 | 65,6 ± 2,5 |
| word-count | 148,8 ± 14,3 | 91,2 ± 7,6 | 664,9 ± 48,4 | 216,2 ± 29,4 | 201,3 ± 25,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 3151cf5fb2f6. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 365,1 ± 4,4 | 179,5 ± 4,3 | não medido | 218,3 ± 5,0 | 252,3 ± 4,9 |
| bodies | 460,0 ± 23,7 | 141,2 ± 4,9 | não medido | 148,8 ± 3,7 | 193,6 ± 7,6 |
| bodies-struct | 578,0 ± 11,1 | 144,0 ± 5,0 | não medido | 154,8 ± 4,8 | 195,2 ± 8,2 |
| calculator | 275,8 ± 3,9 | 260,3 ± 4,1 | não medido | 133,5 ± 1,9 | 172,0 ± 2,3 |
| compile-100k | não medido | não medido | não medido | 837,0 ± 19,4 | não medido |
| crc32c | 4.425,2 ± 59,0 | 891,4 ± 7,8 | não medido | 798,1 ± 7,8 | 835,5 ± 12,4 |
| crc32c-raw | 386,4 ± 8,6 | 275,6 ± 3,7 | não medido | 245,4 ± 3,3 | 280,5 ± 3,6 |
| csv-sum | 285,1 ± 4,3 | 283,9 ± 3,9 | não medido | 151,8 ± 4,4 | 187,7 ± 5,5 |
| exit-zero | 31,6 ± 2,5 | 29,9 ± 1,9 | não medido | 29,3 ± 2,6 | 64,8 ± 5,2 |
| fibonacci | 167,1 ± 2,8 | 102,0 ± 2,8 | não medido | 165,1 ± 2,9 | 202,5 ± 4,6 |
| graph-coloring | 221,7 ± 3,1 | 147,8 ± 2,8 | não medido | 316,3 ± 10,9 | 366,7 ± 8,7 |
| grep | 94,2 ± 4,9 | 76,4 ± 3,9 | não medido | 85,1 ± 3,9 | 120,6 ± 9,2 |
| json-reader | 554,8 ± 8,8 | 477,9 ± 9,4 | não medido | 405,3 ± 8,5 | 438,0 ± 12,4 |
| life | 286,5 ± 4,0 | 154,2 ± 4,0 | não medido | 204,5 ± 2,6 | 236,3 ± 4,4 |
| lzw | 300,0 ± 5,1 | 213,5 ± 4,7 | não medido | 626,2 ± 6,4 | 660,3 ± 9,6 |
| matmul | 99,4 ± 1,6 | 42,0 ± 0,8 | não medido | 43,3 ± 1,5 | 75,1 ± 1,6 |
| matmul-f32 | 2.253,2 ± 19,5 | 193,4 ± 4,7 | não medido | 455,4 ± 8,9 | 492,8 ± 6,9 |
| merge-sort | 284,4 ± 4,1 | 213,0 ± 3,5 | não medido | 233,8 ± 3,0 | 263,2 ± 5,2 |
| parser-tables | 308,1 ± 4,8 | 269,7 ± 7,5 | não medido | 417,2 ± 5,4 | 469,8 ± 6,8 |
| particles | 365,4 ± 10,3 | 168,5 ± 11,1 | não medido | 178,9 ± 9,1 | 221,2 ± 16,7 |
| primes | 245,7 ± 2,8 | 137,8 ± 2,7 | não medido | 140,8 ± 2,5 | 172,4 ± 3,6 |
| sat-solver | 863,0 ± 13,5 | 557,8 ± 16,7 | não medido | 1.011,5 ± 18,8 | 1.061,9 ± 21,6 |
| search-tree | 344,9 ± 7,6 | 386,8 ± 16,1 | não medido | 318,0 ± 12,3 | 361,4 ± 10,8 |
| spatial-index | 326,4 ± 4,4 | 292,8 ± 4,4 | não medido | 421,7 ± 9,5 | 471,1 ± 8,9 |
| text-columns | 67,0 ± 2,3 | 59,6 ± 1,5 | não medido | 62,0 ± 1,8 | 94,1 ± 3,0 |
| word-count | 156,6 ± 4,0 | 108,0 ± 2,5 | não medido | 192,8 ± 6,0 | 221,8 ± 4,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
