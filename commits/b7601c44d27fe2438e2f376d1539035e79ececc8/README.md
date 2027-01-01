# Aprovado: b7601c4

Validado no host da sessão em 2027-01-01T14:10:44.142Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 4 s |
| Testes das ferramentas | ✅ passou | 56 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 12017692: 2614 s |
| Comparação no Linux | ✅ passou | 1945 s |
| Comparação no Windows (Wine) | ✅ passou | 1255 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.512 | 17,2% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 58.864 | 34,6% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 66.240 | 36,9% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.832 | 67,4% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.784 | 66,9% |  |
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
| binary-heap | 352,2 ± 3,6 | 158,1 ± 6,7 | 1.036,5 ± 168,2 | 200,3 ± 2,6 | 204,3 ± 5,2 |
| bodies | 437,2 ± 6,6 | 114,7 ± 5,1 | 234,0 ± 4,2 | 122,8 ± 1,4 | 128,1 ± 1,5 |
| bodies-struct | 579,1 ± 10,2 | 123,3 ± 1,4 | 263,0 ± 3,0 | 135,2 ± 1,7 | 141,8 ± 1,7 |
| calculator | 105,4 ± 5,7 | 80,5 ± 1,3 | 292,0 ± 4,7 | 119,9 ± 1,9 | 127,3 ± 5,9 |
| compile-100k | não medido | não medido | não medido | 780,0 ± 40,1 | não medido |
| crc32c | 4.576,2 ± 90,0 | 917,8 ± 3,5 | 3.372,7 ± 66,6 | 817,7 ± 7,6 | 820,4 ± 9,0 |
| crc32c-raw | 403,7 ± 62,8 | 258,9 ± 5,5 | 466,8 ± 37,1 | 237,2 ± 7,7 | 242,3 ± 9,4 |
| csv-sum | 125,2 ± 21,6 | 119,0 ± 18,2 | 467,9 ± 19,0 | 140,3 ± 9,6 | 152,0 ± 25,7 |
| exit-zero | 3,4 ± 0,2 | 3,2 ± 0,2 | 55,2 ± 5,5 | 2,9 ± 0,2 | 4,4 ± 0,3 |
| fibonacci | 195,3 ± 15,5 | 106,1 ± 13,6 | 354,0 ± 27,2 | 158,2 ± 8,9 | 173,3 ± 12,7 |
| graph-coloring | 247,3 ± 27,9 | 145,6 ± 14,5 | 1.076,7 ± 38,8 | 311,3 ± 44,0 | 361,6 ± 44,0 |
| grep | 75,6 ± 10,5 | 55,8 ± 8,0 | 255,5 ± 8,6 | 64,5 ± 9,9 | 88,3 ± 12,8 |
| json-reader | 316,2 ± 27,6 | 231,9 ± 65,7 | 497,1 ± 13,3 | 389,7 ± 17,2 | 406,2 ± 31,1 |
| life | 258,5 ± 19,9 | 130,8 ± 2,1 | 447,1 ± 4,0 | 192,0 ± 2,0 | 197,0 ± 10,0 |
| lzw | 279,7 ± 10,3 | 186,7 ± 8,8 | 1.287,7 ± 23,6 | 634,2 ± 10,6 | 644,2 ± 13,0 |
| matmul | 81,6 ± 2,2 | 20,2 ± 0,9 | 120,4 ± 2,0 | 22,4 ± 0,5 | 25,4 ± 1,0 |
| matmul-f32 | 2.230,6 ± 47,8 | 178,5 ± 9,4 | 2.919,5 ± 59,3 | 460,4 ± 8,6 | 468,1 ± 13,5 |
| merge-sort | 222,0 ± 16,9 | 123,5 ± 1,5 | 469,9 ± 9,7 | 219,2 ± 3,8 | 223,7 ± 2,7 |
| parser-tables | 181,1 ± 7,0 | 133,7 ± 3,0 | 999,1 ± 28,7 | 412,3 ± 7,8 | 443,1 ± 23,1 |
| particles | 353,1 ± 18,9 | 144,8 ± 4,4 | 599,9 ± 8,8 | 158,8 ± 2,7 | 166,8 ± 22,8 |
| primes | 222,4 ± 2,1 | 107,1 ± 2,6 | 214,0 ± 3,3 | 118,1 ± 1,7 | 121,2 ± 4,3 |
| sat-solver | 870,6 ± 10,9 | 566,3 ± 11,5 | 1.618,6 ± 31,8 | 1.020,8 ± 11,9 | 1.044,8 ± 20,4 |
| search-tree | 274,7 ± 21,3 | 303,3 ± 8,4 | 527,7 ± 13,7 | 300,3 ± 6,8 | 310,3 ± 8,2 |
| spatial-index | 294,8 ± 6,8 | 249,6 ± 3,3 | 874,1 ± 16,3 | 415,7 ± 7,4 | 444,4 ± 49,3 |
| text-columns | 27,2 ± 5,4 | 19,7 ± 1,2 | 155,6 ± 4,3 | 43,6 ± 1,3 | 46,4 ± 5,3 |
| word-count | 146,7 ± 5,7 | 86,8 ± 4,4 | 618,5 ± 12,0 | 181,9 ± 2,8 | 186,9 ± 8,4 |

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
| binary-heap | 385,9 ± 5,6 | 192,1 ± 5,5 | não medido | 230,0 ± 10,1 | 271,4 ± 13,0 |
| bodies | 485,9 ± 16,7 | 144,8 ± 3,3 | não medido | 154,1 ± 4,2 | 196,4 ± 3,6 |
| bodies-struct | 610,7 ± 21,5 | 154,0 ± 5,7 | não medido | 164,0 ± 3,1 | 206,5 ± 8,0 |
| calculator | 292,2 ± 4,3 | 277,3 ± 4,1 | não medido | 146,3 ± 3,4 | 187,1 ± 3,4 |
| compile-100k | não medido | não medido | não medido | 949,2 ± 22,9 | não medido |
| crc32c | 4.517,5 ± 84,5 | 912,2 ± 14,0 | não medido | 816,8 ± 12,0 | 854,7 ± 14,0 |
| crc32c-raw | 400,3 ± 5,5 | 282,7 ± 2,2 | não medido | 254,7 ± 2,9 | 286,0 ± 2,4 |
| csv-sum | 290,6 ± 5,1 | 290,2 ± 5,5 | não medido | 148,5 ± 3,7 | 184,0 ± 4,5 |
| exit-zero | 25,4 ± 0,6 | 25,1 ± 0,5 | não medido | 23,9 ± 0,6 | 53,3 ± 1,3 |
| fibonacci | 164,9 ± 2,0 | 99,1 ± 1,4 | não medido | 165,5 ± 2,8 | 196,4 ± 1,8 |
| graph-coloring | 222,2 ± 4,0 | 145,2 ± 2,9 | não medido | 316,6 ± 3,6 | 364,4 ± 4,1 |
| grep | 94,0 ± 2,7 | 75,3 ± 1,7 | não medido | 83,5 ± 1,7 | 118,2 ± 2,6 |
| json-reader | 591,6 ± 4,4 | 509,4 ± 5,7 | não medido | 402,3 ± 6,3 | 441,0 ± 6,3 |
| life | 300,8 ± 3,0 | 161,3 ± 2,7 | não medido | 216,9 ± 2,5 | 251,0 ± 2,7 |
| lzw | 312,5 ± 6,2 | 220,9 ± 5,6 | não medido | 649,9 ± 11,2 | 685,3 ± 10,6 |
| matmul | 108,9 ± 3,7 | 48,0 ± 3,1 | não medido | 50,2 ± 4,0 | 86,4 ± 5,0 |
| matmul-f32 | 2.344,5 ± 40,7 | 193,5 ± 3,5 | não medido | 469,8 ± 6,9 | 502,1 ± 8,6 |
| merge-sort | 306,3 ± 3,6 | 228,7 ± 3,8 | não medido | 249,7 ± 3,0 | 280,5 ± 3,6 |
| parser-tables | 319,0 ± 5,2 | 280,7 ± 3,4 | não medido | 429,8 ± 9,6 | 485,9 ± 9,3 |
| particles | 359,2 ± 5,1 | 161,2 ± 3,2 | não medido | 174,6 ± 2,2 | 210,3 ± 3,6 |
| primes | 249,6 ± 4,5 | 136,8 ± 1,8 | não medido | 137,8 ± 1,6 | 170,1 ± 2,3 |
| sat-solver | 902,1 ± 20,9 | 582,1 ± 16,9 | não medido | 1.057,2 ± 18,0 | 1.107,0 ± 34,7 |
| search-tree | 343,8 ± 11,0 | 381,8 ± 7,5 | não medido | 320,4 ± 7,3 | 357,4 ± 7,8 |
| spatial-index | 341,8 ± 3,0 | 304,2 ± 3,3 | não medido | 432,5 ± 7,2 | 483,3 ± 6,8 |
| text-columns | 74,4 ± 1,6 | 66,2 ± 1,1 | não medido | 66,4 ± 1,9 | 100,9 ± 2,3 |
| word-count | 170,6 ± 2,4 | 118,5 ± 3,1 | não medido | 209,0 ± 4,7 | 246,7 ± 4,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
