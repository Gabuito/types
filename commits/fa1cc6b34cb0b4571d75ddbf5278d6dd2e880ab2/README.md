# Aprovado: fa1cc6b

Validado no host da sessão em 2027-01-01T08:06:18.752Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 35 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 16391366: 2249 s |
| Comparação no Linux | ✅ passou | 1391 s |
| Comparação no Windows (Wine) | ✅ passou | 945 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.528 | 17,3% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 54.792 | 25,3% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 66.264 | 36,9% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.824 | 67,3% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.776 | 66,9% |  |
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

Compilador: types com SHA-256 1191a4415a32. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 260,2 ± 1,4 | 116,8 ± 0,9 | 955,8 ± 141,8 | 149,9 ± 1,3 | 151,6 ± 0,9 |
| bodies | 327,4 ± 0,4 | 84,0 ± 0,4 | 176,7 ± 1,4 | 89,7 ± 0,2 | 94,5 ± 0,2 |
| bodies-struct | 423,8 ± 0,4 | 90,2 ± 0,7 | 196,8 ± 1,1 | 99,4 ± 0,1 | 104,4 ± 0,3 |
| calculator | 73,4 ± 0,5 | 56,7 ± 0,2 | 208,9 ± 3,2 | 79,9 ± 0,2 | 85,7 ± 0,5 |
| compile-100k | não medido | não medido | não medido | 567,4 ± 3,3 | não medido |
| crc32c | 3.258,2 ± 5,4 | 701,2 ± 1,3 | 2.473,6 ± 2,3 | 606,7 ± 0,7 | 608,3 ± 0,8 |
| crc32c-raw | 221,4 ± 0,9 | 181,5 ± 0,9 | 329,4 ± 2,2 | 178,1 ± 0,8 | 179,9 ± 0,6 |
| csv-sum | 79,4 ± 0,4 | 75,6 ± 0,3 | 349,0 ± 7,0 | 106,6 ± 1,2 | 111,4 ± 1,7 |
| exit-zero | 2,1 ± 0,0 | 2,1 ± 0,0 | 38,1 ± 1,0 | 1,8 ± 0,0 | 2,6 ± 0,1 |
| fibonacci | 117,2 ± 0,5 | 58,0 ± 0,4 | 245,5 ± 4,1 | 103,3 ± 0,9 | 104,8 ± 1,0 |
| graph-coloring | 147,5 ± 1,0 | 91,0 ± 0,4 | 830,7 ± 10,2 | 217,8 ± 1,2 | 229,2 ± 1,7 |
| grep | 50,0 ± 0,1 | 33,3 ± 0,2 | 185,7 ± 1,3 | 49,2 ± 0,6 | 51,2 ± 0,3 |
| json-reader | 211,5 ± 0,6 | 159,2 ± 0,6 | 344,8 ± 5,6 | 344,8 ± 6,1 | 353,0 ± 5,1 |
| life | 191,0 ± 1,3 | 96,1 ± 0,4 | 343,0 ± 4,7 | 135,6 ± 0,7 | 138,0 ± 1,4 |
| lzw | 208,4 ± 2,8 | 137,3 ± 1,9 | 991,6 ± 13,2 | 476,9 ± 7,7 | 480,7 ± 4,5 |
| matmul | 57,9 ± 0,8 | 14,9 ± 0,3 | 90,0 ± 1,3 | 15,2 ± 0,3 | 17,2 ± 0,3 |
| matmul-f32 | 1.428,5 ± 12,3 | 153,5 ± 3,1 | 2.117,2 ± 14,7 | 333,8 ± 3,7 | 335,2 ± 4,6 |
| merge-sort | 156,7 ± 1,0 | 89,2 ± 0,6 | 387,6 ± 2,6 | 164,1 ± 1,1 | 164,8 ± 1,5 |
| parser-tables | 127,7 ± 0,9 | 93,5 ± 0,7 | 703,2 ± 11,2 | 333,4 ± 3,2 | 351,1 ± 4,2 |
| particles | 255,8 ± 3,5 | 100,4 ± 1,6 | 467,6 ± 7,8 | 113,8 ± 1,4 | 117,7 ± 1,6 |
| primes | 145,0 ± 1,7 | 93,1 ± 1,1 | 172,1 ± 1,7 | 100,7 ± 0,8 | 102,3 ± 1,3 |
| sat-solver | 615,7 ± 1,5 | 397,7 ± 1,1 | 1.181,7 ± 6,7 | 749,3 ± 3,5 | 759,0 ± 2,1 |
| search-tree | 213,3 ± 5,5 | 238,5 ± 5,1 | 457,4 ± 13,6 | 266,4 ± 8,6 | 267,4 ± 7,5 |
| spatial-index | 204,6 ± 1,8 | 178,4 ± 1,5 | 701,9 ± 8,8 | 338,8 ± 4,7 | 348,5 ± 3,8 |
| text-columns | 17,3 ± 0,2 | 12,8 ± 0,1 | 107,5 ± 1,0 | 30,7 ± 0,3 | 33,2 ± 0,1 |
| word-count | 101,5 ± 0,9 | 61,0 ± 0,4 | 500,8 ± 7,8 | 142,0 ± 1,4 | 145,3 ± 1,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 fc5f1dc72ad6. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 270,3 ± 2,5 | 135,6 ± 1,5 | não medido | 165,4 ± 1,2 | 196,3 ± 2,2 |
| bodies | 339,3 ± 2,6 | 106,2 ± 1,1 | não medido | 111,5 ± 1,4 | 145,8 ± 1,6 |
| bodies-struct | 437,2 ± 4,4 | 111,5 ± 2,0 | não medido | 119,6 ± 2,3 | 153,2 ± 2,2 |
| calculator | 205,4 ± 1,9 | 196,8 ± 1,9 | não medido | 104,4 ± 1,5 | 139,4 ± 1,2 |
| compile-100k | não medido | não medido | não medido | 747,9 ± 7,2 | não medido |
| crc32c | 3.242,9 ± 18,8 | 678,2 ± 6,1 | não medido | 613,2 ± 5,5 | 640,0 ± 6,3 |
| crc32c-raw | 251,3 ± 4,4 | 200,8 ± 3,4 | não medido | 197,2 ± 3,5 | 228,2 ± 3,2 |
| csv-sum | 218,3 ± 1,8 | 219,5 ± 2,2 | não medido | 124,1 ± 1,2 | 157,1 ± 1,7 |
| exit-zero | 26,3 ± 0,4 | 26,0 ± 0,3 | não medido | 25,0 ± 0,4 | 54,5 ± 0,6 |
| fibonacci | 113,1 ± 0,8 | 72,3 ± 1,2 | não medido | 122,1 ± 0,7 | 151,3 ± 1,5 |
| graph-coloring | 170,0 ± 2,0 | 113,9 ± 2,1 | não medido | 238,6 ± 4,4 | 281,3 ± 4,8 |
| grep | 73,9 ± 0,4 | 63,9 ± 0,8 | não medido | 70,3 ± 0,5 | 100,3 ± 0,8 |
| json-reader | 423,1 ± 2,7 | 365,4 ± 3,4 | não medido | 339,4 ± 5,9 | 369,7 ± 4,6 |
| life | 222,2 ± 2,2 | 116,9 ± 1,1 | não medido | 153,0 ± 1,3 | 183,7 ± 1,1 |
| lzw | 251,9 ± 1,3 | 178,7 ± 0,9 | não medido | 495,1 ± 1,8 | 527,0 ± 2,0 |
| matmul | 81,5 ± 0,4 | 38,6 ± 0,4 | não medido | 38,0 ± 0,4 | 68,1 ± 0,5 |
| matmul-f32 | 1.434,3 ± 14,2 | 178,5 ± 4,0 | não medido | 345,5 ± 7,1 | 376,2 ± 3,8 |
| merge-sort | 223,0 ± 1,6 | 167,3 ± 1,3 | não medido | 189,6 ± 0,9 | 218,5 ± 1,0 |
| parser-tables | 242,5 ± 2,7 | 214,8 ± 2,6 | não medido | 368,7 ± 3,8 | 416,0 ± 4,4 |
| particles | 280,3 ± 3,3 | 125,0 ± 2,2 | não medido | 138,7 ± 1,2 | 171,2 ± 2,0 |
| primes | 170,2 ± 1,8 | 119,7 ± 1,7 | não medido | 125,5 ± 0,9 | 156,1 ± 1,1 |
| sat-solver | 666,3 ± 5,2 | 428,7 ± 2,8 | não medido | 804,7 ± 5,8 | 847,7 ± 6,4 |
| search-tree | 307,4 ± 7,7 | 361,5 ± 6,6 | não medido | 315,3 ± 7,3 | 345,5 ± 8,2 |
| spatial-index | 257,2 ± 2,4 | 235,8 ± 1,6 | não medido | 364,1 ± 6,3 | 408,3 ± 8,2 |
| text-columns | 57,2 ± 0,5 | 52,0 ± 0,6 | não medido | 55,1 ± 0,6 | 85,8 ± 1,4 |
| word-count | 124,2 ± 1,2 | 87,4 ± 1,1 | não medido | 170,1 ± 2,3 | 201,1 ± 1,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
