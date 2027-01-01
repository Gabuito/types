# Aprovado: 294f03f

Validado no host da sessão em 2027-01-01T08:16:46.349Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 55 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 2707203: 2541 s |
| Comparação no Linux | ✅ passou | 1646 s |
| Comparação no Windows (Wine) | ✅ passou | 1093 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.528 | 17,3% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 54.792 | 25,3% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 66.264 | 36,9% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.824 | 67,3% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.776 | 66,9% |  |
| Linux | crc32c-raw | tempo do binário, em vezes o C -O0 | medidas anteriores | 0,61 | 0,80 | 29,6% |  |
| Linux | crc32c-raw | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,62 | 0,81 | 31,3% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 65.912 | 24,9% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 130,00 | 12,1% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.472 | 24,9% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.844 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.600 | 25,8% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 78.376 | 83,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.528 | 59,8% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.464 | 34,0% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 38.960 | 55,3% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 52.808 | 54,4% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.584 | 24,7% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.392 | 65,3% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 78.757 | 131.416 | 66,9% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.440 | 64,9% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 67.376 | 58,1% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 40.496 | 61,2% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 102.312 | 57,2% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.592 | 59,7% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 40.776 | 60,1% |  |
| Windows (Wine) | binary-heap | bytes do binário | medidas anteriores | 30.672 | 34.088 | 11,1% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 56.272 | 42,7% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 66.650 | 56,8% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 66.570 | 42,9% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.312 | 73,3% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 13.864 | 69,2% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 79.864 | 102,6% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 38.892 | 94,8% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 73.574 | 42,3% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 37.148 | 96,1% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 28.160 | 54.718 | 94,3% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 18.996 | 76,7% |  |
| Windows (Wine) | matmul-f32 | tempo do binário, em vezes o C -O0 | medidas anteriores | 0,20 | 0,27 | 31,6% |  |
| Windows (Wine) | matmul-f32 | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,22 | 0,29 | 31,6% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 33.952 | 100,9% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 73.216 | 129.668 | 77,1% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 16.392 | 88,3% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 67.938 | 84,3% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 38.552 | 98,1% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 102.834 | 71,7% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 38.892 | 94,8% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 40.978 | 86,1% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 329cb67031a0. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 315,8 ± 12,7 | 137,8 ± 5,2 | 1.099,2 ± 177,1 | 173,3 ± 6,1 | 181,7 ± 7,4 |
| bodies | 388,5 ± 13,4 | 100,7 ± 4,5 | 209,2 ± 1,8 | 107,1 ± 0,6 | 112,3 ± 4,3 |
| bodies-struct | 506,1 ± 15,3 | 107,6 ± 3,2 | 236,2 ± 4,8 | 118,6 ± 2,1 | 125,0 ± 3,9 |
| calculator | 88,0 ± 1,7 | 68,5 ± 1,2 | 253,4 ± 4,2 | 96,4 ± 1,1 | 102,5 ± 0,8 |
| compile-100k | não medido | não medido | não medido | 626,3 ± 27,5 | não medido |
| crc32c | 3.764,6 ± 84,8 | 823,4 ± 16,4 | 2.880,8 ± 65,2 | 721,1 ± 19,1 | 724,1 ± 15,3 |
| crc32c-raw | 263,1 ± 7,1 | 211,3 ± 2,4 | 386,1 ± 5,7 | 209,3 ± 6,6 | 212,6 ± 3,0 |
| csv-sum | 94,6 ± 4,1 | 89,5 ± 4,3 | 411,5 ± 8,0 | 118,0 ± 3,9 | 124,9 ± 4,6 |
| exit-zero | 2,9 ± 0,3 | 2,8 ± 0,3 | 49,5 ± 3,3 | 2,5 ± 0,2 | 3,7 ± 0,3 |
| fibonacci | 144,2 ± 18,7 | 71,0 ± 8,2 | 309,1 ± 10,1 | 125,2 ± 2,8 | 128,3 ± 8,2 |
| graph-coloring | 177,2 ± 4,9 | 112,7 ± 4,9 | 971,4 ± 21,9 | 287,7 ± 8,4 | 299,3 ± 22,4 |
| grep | 61,3 ± 5,0 | 41,3 ± 2,6 | 228,4 ± 5,7 | 59,2 ± 1,7 | 61,1 ± 2,2 |
| json-reader | 250,8 ± 7,1 | 189,4 ± 15,2 | 402,8 ± 12,4 | 373,5 ± 8,1 | 378,6 ± 21,6 |
| life | 237,5 ± 20,0 | 117,8 ± 24,5 | 413,4 ± 14,7 | 163,9 ± 8,2 | 169,1 ± 14,3 |
| lzw | 269,6 ± 10,9 | 178,2 ± 7,0 | 1.230,7 ± 27,6 | 581,5 ± 27,1 | 558,0 ± 30,2 |
| matmul | 72,4 ± 6,2 | 18,7 ± 0,9 | 114,9 ± 4,8 | 19,1 ± 1,3 | 21,9 ± 0,7 |
| matmul-f32 | 1.742,9 ± 91,2 | 235,4 ± 22,8 | 2.491,3 ± 137,5 | 446,2 ± 26,5 | 458,0 ± 40,9 |
| merge-sort | 193,8 ± 3,9 | 110,0 ± 2,2 | 424,9 ± 36,9 | 200,3 ± 17,7 | 199,0 ± 16,3 |
| parser-tables | 153,2 ± 6,8 | 113,9 ± 7,1 | 750,1 ± 17,9 | 382,5 ± 12,5 | 400,6 ± 18,6 |
| particles | 331,3 ± 21,2 | 135,4 ± 14,1 | 639,6 ± 29,2 | 150,3 ± 14,8 | 158,9 ± 5,3 |
| primes | 190,6 ± 5,6 | 126,7 ± 3,4 | 227,0 ± 9,5 | 136,2 ± 3,5 | 138,3 ± 3,1 |
| sat-solver | 750,1 ± 36,7 | 489,1 ± 15,0 | 1.491,3 ± 30,3 | 951,7 ± 41,1 | 958,6 ± 27,1 |
| search-tree | 272,7 ± 6,0 | 291,0 ± 10,9 | 541,6 ± 17,8 | 315,6 ± 16,5 | 312,5 ± 9,5 |
| spatial-index | 250,0 ± 6,2 | 223,0 ± 6,2 | 878,1 ± 34,1 | 430,0 ± 11,0 | 446,1 ± 13,4 |
| text-columns | 21,4 ± 0,6 | 15,6 ± 0,3 | 136,2 ± 2,4 | 38,6 ± 0,8 | 41,1 ± 3,4 |
| word-count | 120,3 ± 2,8 | 72,2 ± 2,8 | 569,0 ± 22,4 | 147,9 ± 7,0 | 159,5 ± 5,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 da2591ddf222. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 319,5 ± 7,5 | 160,0 ± 3,4 | não medido | 194,2 ± 3,3 | 225,9 ± 12,3 |
| bodies | 393,1 ± 14,1 | 121,2 ± 3,3 | não medido | 126,3 ± 3,8 | 161,5 ± 3,5 |
| bodies-struct | 510,0 ± 24,3 | 128,5 ± 7,3 | não medido | 139,3 ± 8,0 | 175,3 ± 11,4 |
| calculator | 235,8 ± 19,1 | 228,0 ± 19,7 | não medido | 122,8 ± 3,2 | 157,2 ± 4,3 |
| compile-100k | não medido | não medido | não medido | 808,2 ± 14,1 | não medido |
| crc32c | 3.828,7 ± 122,0 | 816,9 ± 25,5 | não medido | 733,7 ± 52,2 | 742,6 ± 39,3 |
| crc32c-raw | 300,0 ± 11,9 | 235,3 ± 13,1 | não medido | 234,2 ± 5,3 | 267,7 ± 2,9 |
| csv-sum | 259,2 ± 14,7 | 262,3 ± 2,5 | não medido | 139,5 ± 5,4 | 174,7 ± 3,6 |
| exit-zero | 27,8 ± 1,1 | 27,0 ± 1,3 | não medido | 26,2 ± 1,1 | 57,7 ± 1,6 |
| fibonacci | 137,6 ± 9,0 | 85,9 ± 1,2 | não medido | 148,3 ± 1,9 | 179,5 ± 3,1 |
| graph-coloring | 207,4 ± 11,1 | 139,5 ± 3,8 | não medido | 311,8 ± 13,0 | 359,6 ± 10,8 |
| grep | 86,6 ± 6,4 | 74,7 ± 1,8 | não medido | 82,9 ± 4,6 | 114,8 ± 2,4 |
| json-reader | 522,5 ± 3,4 | 449,0 ± 38,7 | não medido | 362,2 ± 11,3 | 395,6 ± 14,4 |
| life | 275,3 ± 4,5 | 144,1 ± 1,8 | não medido | 188,7 ± 2,2 | 224,4 ± 2,1 |
| lzw | 315,0 ± 26,7 | 223,1 ± 17,5 | não medido | 608,2 ± 7,7 | 638,7 ± 39,2 |
| matmul | 97,9 ± 5,7 | 45,1 ± 1,8 | não medido | 45,2 ± 1,3 | 79,1 ± 1,8 |
| matmul-f32 | 1.784,8 ± 60,4 | 250,1 ± 5,0 | não medido | 476,8 ± 6,9 | 509,3 ± 25,2 |
| merge-sort | 273,7 ± 5,3 | 204,5 ± 2,6 | não medido | 232,9 ± 6,3 | 265,1 ± 3,0 |
| parser-tables | 293,4 ± 4,8 | 254,8 ± 21,3 | não medido | 442,4 ± 6,8 | 479,2 ± 28,2 |
| particles | 364,8 ± 17,2 | 160,9 ± 13,3 | não medido | 180,6 ± 14,9 | 217,8 ± 8,0 |
| primes | 219,8 ± 14,0 | 160,0 ± 4,0 | não medido | 164,1 ± 3,4 | 199,4 ± 4,1 |
| sat-solver | 797,6 ± 37,8 | 511,5 ± 21,4 | não medido | 991,9 ± 67,0 | 979,7 ± 71,6 |
| search-tree | 345,8 ± 20,3 | 390,0 ± 14,1 | não medido | 329,6 ± 17,3 | 371,5 ± 10,5 |
| spatial-index | 316,5 ± 11,1 | 296,3 ± 15,2 | não medido | 478,3 ± 12,3 | 512,1 ± 32,5 |
| text-columns | 66,1 ± 1,9 | 60,7 ± 1,3 | não medido | 63,3 ± 4,5 | 97,8 ± 3,6 |
| word-count | 149,0 ± 11,5 | 103,7 ± 2,0 | não medido | 195,6 ± 5,3 | 225,7 ± 10,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
