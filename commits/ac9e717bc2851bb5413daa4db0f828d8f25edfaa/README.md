# Aprovado: ac9e717

Validado no host da sessão em 2027-01-01T13:56:05.031Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 3 s |
| Testes das ferramentas | ✅ passou | 60 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 11312753: 2691 s |
| Comparação no Linux | ✅ passou | 1812 s |
| Comparação no Windows (Wine) | ✅ passou | 1271 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.512 | 17,2% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 58.864 | 34,6% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 66.240 | 36,9% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.832 | 67,4% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.784 | 66,9% |  |
| Linux | crc32c-raw | tempo do binário, em vezes o C -O0 | medidas anteriores | 0,61 | 0,80 | 30,5% |  |
| Linux | crc32c-raw | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,62 | 0,81 | 31,8% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 65.888 | 24,9% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 130,00 | 12,1% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.472 | 24,9% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.844 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.600 | 25,8% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 78.352 | 83,5% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.504 | 59,7% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.440 | 34,0% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 38.944 | 55,3% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 52.784 | 54,3% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.592 | 24,7% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.376 | 65,3% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 78.757 | 131.392 | 66,8% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.440 | 64,9% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 67.352 | 58,1% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 40.472 | 61,1% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 102.288 | 57,2% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.568 | 59,6% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 40.752 | 60,0% |  |
| Windows (Wine) | binary-heap | bytes do binário | medidas anteriores | 30.672 | 34.088 | 11,1% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 56.272 | 42,7% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 66.650 | 56,8% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 66.570 | 42,9% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.312 | 73,3% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 13.864 | 69,2% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 79.864 | 102,6% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 39.404 | 97,3% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 73.574 | 42,3% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 37.660 | 98,8% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 28.160 | 54.718 | 94,3% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 18.996 | 76,7% |  |
| Windows (Wine) | matmul-f32 | tempo do binário, em vezes o C -O0 | medidas anteriores | 0,20 | 0,26 | 30,1% |  |
| Windows (Wine) | matmul-f32 | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,22 | 0,29 | 33,7% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 33.952 | 100,9% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 73.216 | 130.180 | 77,8% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 16.392 | 88,3% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 68.450 | 85,7% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 39.064 | 100,8% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 102.834 | 71,7% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 39.404 | 97,3% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 40.978 | 86,1% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 0b4314957b19. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 313,8 ± 4,3 | 142,8 ± 3,7 | 1.095,7 ± 25,4 | 181,6 ± 1,9 | 185,7 ± 6,9 |
| bodies | 400,1 ± 43,5 | 102,0 ± 2,0 | 216,8 ± 5,1 | 108,5 ± 1,6 | 114,5 ± 7,5 |
| bodies-struct | 519,2 ± 18,1 | 112,5 ± 13,0 | 243,1 ± 6,3 | 120,3 ± 1,7 | 127,0 ± 3,8 |
| calculator | 88,9 ± 3,8 | 68,5 ± 1,6 | 254,1 ± 2,9 | 98,9 ± 1,7 | 105,9 ± 1,1 |
| compile-100k | não medido | não medido | não medido | 724,1 ± 15,4 | não medido |
| crc32c | 3.828,7 ± 60,5 | 833,2 ± 4,6 | 2.936,5 ± 20,3 | 723,8 ± 5,2 | 728,3 ± 2,5 |
| crc32c-raw | 263,3 ± 5,8 | 212,6 ± 1,2 | 390,6 ± 5,0 | 211,1 ± 1,6 | 213,6 ± 1,8 |
| csv-sum | 96,8 ± 4,0 | 92,0 ± 3,8 | 435,4 ± 7,8 | 122,2 ± 2,5 | 130,4 ± 10,4 |
| exit-zero | 2,9 ± 0,2 | 2,8 ± 0,2 | 49,8 ± 1,3 | 2,6 ± 0,2 | 3,7 ± 0,3 |
| fibonacci | 144,5 ± 3,0 | 69,9 ± 3,8 | 301,5 ± 3,1 | 124,8 ± 1,9 | 126,8 ± 8,1 |
| graph-coloring | 182,9 ± 10,7 | 114,5 ± 9,6 | 995,7 ± 11,7 | 285,3 ± 9,4 | 301,2 ± 13,7 |
| grep | 59,8 ± 1,2 | 39,9 ± 0,7 | 224,6 ± 3,4 | 58,8 ± 0,9 | 61,2 ± 0,7 |
| json-reader | 255,6 ± 8,9 | 193,4 ± 5,0 | 426,7 ± 6,3 | 396,0 ± 11,6 | 403,5 ± 26,1 |
| life | 234,9 ± 10,9 | 122,3 ± 19,6 | 429,6 ± 8,2 | 168,5 ± 4,3 | 176,0 ± 26,9 |
| lzw | 274,8 ± 29,3 | 181,9 ± 8,5 | 1.344,2 ± 35,7 | 612,2 ± 26,9 | 615,2 ± 25,2 |
| matmul | 79,2 ± 7,7 | 24,5 ± 2,5 | 127,5 ± 7,7 | 23,2 ± 4,3 | 25,9 ± 4,4 |
| matmul-f32 | 1.839,0 ± 80,0 | 243,0 ± 13,8 | 2.737,2 ± 76,2 | 465,3 ± 28,3 | 481,9 ± 84,6 |
| merge-sort | 200,2 ± 7,5 | 113,9 ± 7,6 | 486,5 ± 7,0 | 209,4 ± 3,9 | 212,6 ± 5,7 |
| parser-tables | 163,8 ± 26,8 | 117,6 ± 2,8 | 916,0 ± 26,5 | 419,0 ± 5,1 | 444,0 ± 7,0 |
| particles | 343,0 ± 15,6 | 137,7 ± 11,2 | 645,4 ± 21,2 | 158,6 ± 4,3 | 169,4 ± 36,0 |
| primes | 201,5 ± 5,0 | 137,5 ± 9,0 | 240,0 ± 9,4 | 141,5 ± 5,1 | 144,9 ± 6,9 |
| sat-solver | 792,0 ± 45,1 | 505,6 ± 22,0 | 1.676,5 ± 60,5 | 997,9 ± 22,9 | 1.015,1 ± 27,6 |
| search-tree | 307,0 ± 7,7 | 332,1 ± 13,9 | 619,5 ± 15,9 | 371,3 ± 12,2 | 371,2 ± 17,4 |
| spatial-index | 259,9 ± 4,3 | 228,1 ± 6,3 | 935,5 ± 15,3 | 462,9 ± 17,9 | 481,3 ± 10,5 |
| text-columns | 22,5 ± 0,5 | 16,3 ± 0,3 | 138,4 ± 2,0 | 38,0 ± 0,7 | 40,4 ± 1,0 |
| word-count | 128,7 ± 3,9 | 77,7 ± 1,5 | 626,1 ± 4,9 | 174,0 ± 3,2 | 178,5 ± 3,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 955859405e87. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 335,6 ± 4,1 | 166,1 ± 5,0 | não medido | 206,3 ± 4,1 | 240,1 ± 5,8 |
| bodies | 421,0 ± 9,7 | 128,4 ± 2,8 | não medido | 135,0 ± 1,8 | 179,9 ± 4,1 |
| bodies-struct | 533,1 ± 8,3 | 134,8 ± 1,3 | não medido | 144,6 ± 1,5 | 185,8 ± 3,0 |
| calculator | 249,9 ± 2,4 | 239,0 ± 3,3 | não medido | 124,5 ± 2,3 | 168,3 ± 3,5 |
| compile-100k | não medido | não medido | não medido | 1.121,5 ± 97,9 | não medido |
| crc32c | 4.066,1 ± 401,8 | 836,9 ± 20,7 | não medido | 756,8 ± 22,8 | 801,0 ± 11,7 |
| crc32c-raw | 303,8 ± 3,4 | 239,9 ± 3,3 | não medido | 239,1 ± 2,8 | 274,6 ± 4,8 |
| csv-sum | 264,3 ± 3,3 | 266,6 ± 4,8 | não medido | 151,0 ± 3,4 | 190,3 ± 4,0 |
| exit-zero | 30,7 ± 2,2 | 30,3 ± 2,0 | não medido | 30,0 ± 1,8 | 65,8 ± 3,4 |
| fibonacci | 141,6 ± 2,3 | 89,2 ± 1,9 | não medido | 151,5 ± 2,5 | 188,6 ± 3,0 |
| graph-coloring | 212,9 ± 6,0 | 144,5 ± 2,6 | não medido | 319,3 ± 5,5 | 370,8 ± 6,4 |
| grep | 93,8 ± 1,5 | 80,3 ± 1,5 | não medido | 87,6 ± 2,2 | 129,2 ± 3,1 |
| json-reader | 536,5 ± 11,3 | 463,5 ± 14,3 | não medido | 433,3 ± 14,1 | 474,5 ± 13,0 |
| life | 283,1 ± 6,9 | 147,5 ± 2,7 | não medido | 194,8 ± 2,3 | 234,7 ± 5,0 |
| lzw | 332,7 ± 15,7 | 236,1 ± 10,4 | não medido | 654,2 ± 17,4 | 691,2 ± 18,7 |
| matmul | 104,3 ± 2,5 | 49,9 ± 2,3 | não medido | 48,8 ± 2,2 | 89,7 ± 2,6 |
| matmul-f32 | 1.857,9 ± 109,5 | 274,9 ± 10,1 | não medido | 490,9 ± 17,1 | 538,4 ± 20,7 |
| merge-sort | 290,1 ± 19,7 | 214,5 ± 4,6 | não medido | 248,0 ± 5,7 | 292,1 ± 8,5 |
| parser-tables | 302,6 ± 8,0 | 261,7 ± 8,5 | não medido | 473,8 ± 14,2 | 531,3 ± 18,2 |
| particles | 372,6 ± 9,3 | 171,2 ± 5,1 | não medido | 192,1 ± 8,8 | 237,1 ± 31,5 |
| primes | 231,7 ± 6,8 | 163,0 ± 6,6 | não medido | 172,5 ± 9,9 | 217,0 ± 8,8 |
| sat-solver | 872,3 ± 44,3 | 561,7 ± 36,6 | não medido | 1.260,2 ± 137,4 | 1.207,4 ± 137,3 |
| search-tree | 440,5 ± 28,0 | 471,8 ± 41,4 | não medido | 441,1 ± 22,4 | 487,3 ± 30,3 |
| spatial-index | 339,0 ± 39,8 | 319,8 ± 14,9 | não medido | 526,8 ± 77,9 | 596,3 ± 70,9 |
| text-columns | 72,1 ± 7,0 | 69,5 ± 5,7 | não medido | 71,6 ± 6,7 | 111,5 ± 4,1 |
| word-count | 155,9 ± 5,1 | 113,1 ± 12,4 | não medido | 212,0 ± 9,8 | 265,2 ± 24,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
