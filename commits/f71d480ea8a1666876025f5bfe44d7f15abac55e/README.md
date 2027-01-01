# Aprovado: f71d480

Validado no host da sessão em 2027-01-01T09:54:56.697Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 61 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 16194888: 2624 s |
| Comparação no Linux | ✅ passou | 1841 s |
| Comparação no Windows (Wine) | ✅ passou | 1273 s |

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
| binary-heap | 347,9 ± 3,5 | 154,4 ± 1,2 | 968,0 ± 158,0 | 198,4 ± 2,1 | 201,9 ± 2,1 |
| bodies | 441,4 ± 4,7 | 114,7 ± 1,5 | 235,3 ± 2,2 | 122,4 ± 1,4 | 129,2 ± 1,1 |
| bodies-struct | 582,2 ± 7,3 | 124,2 ± 2,2 | 262,0 ± 4,4 | 135,3 ± 1,6 | 142,2 ± 1,0 |
| calculator | 105,2 ± 0,7 | 80,6 ± 0,7 | 286,6 ± 3,0 | 119,0 ± 0,6 | 126,5 ± 0,7 |
| compile-100k | não medido | não medido | não medido | 756,4 ± 29,6 | não medido |
| crc32c | 4.584,6 ± 14,7 | 926,4 ± 2,3 | 3.374,8 ± 4,8 | 823,9 ± 2,6 | 826,1 ± 2,2 |
| crc32c-raw | 372,3 ± 3,8 | 251,4 ± 4,2 | 417,8 ± 4,3 | 227,3 ± 2,0 | 229,1 ± 2,2 |
| csv-sum | 112,1 ± 2,1 | 107,5 ± 1,4 | 415,9 ± 7,3 | 127,2 ± 2,9 | 135,3 ± 6,0 |
| exit-zero | 2,5 ± 0,1 | 2,4 ± 0,1 | 47,9 ± 0,9 | 2,1 ± 0,2 | 3,2 ± 0,2 |
| fibonacci | 172,8 ± 2,4 | 83,1 ± 0,7 | 325,8 ± 2,6 | 149,8 ± 1,0 | 151,3 ± 1,8 |
| graph-coloring | 202,3 ± 2,2 | 123,3 ± 3,1 | 1.007,7 ± 16,6 | 289,7 ± 6,9 | 306,1 ± 9,2 |
| grep | 65,1 ± 0,5 | 45,6 ± 0,4 | 236,4 ± 3,8 | 59,5 ± 0,6 | 61,9 ± 0,9 |
| json-reader | 298,5 ± 1,4 | 221,0 ± 1,9 | 478,0 ± 6,4 | 400,0 ± 4,2 | 407,6 ± 3,3 |
| life | 256,0 ± 1,7 | 129,7 ± 0,5 | 449,3 ± 1,4 | 191,8 ± 0,9 | 195,6 ± 1,3 |
| lzw | 276,2 ± 3,1 | 183,9 ± 2,2 | 1.258,5 ± 20,0 | 627,8 ± 7,0 | 630,2 ± 8,6 |
| matmul | 79,0 ± 0,7 | 19,0 ± 0,2 | 114,5 ± 1,3 | 20,8 ± 0,4 | 23,7 ± 0,4 |
| matmul-f32 | 2.158,0 ± 35,8 | 168,9 ± 6,3 | 2.819,9 ± 45,4 | 446,7 ± 8,2 | 448,9 ± 9,6 |
| merge-sort | 221,4 ± 6,6 | 125,2 ± 3,3 | 476,0 ± 11,6 | 224,0 ± 5,7 | 226,7 ± 5,5 |
| parser-tables | 172,0 ± 4,0 | 126,3 ± 4,1 | 891,4 ± 19,0 | 379,9 ± 7,6 | 406,8 ± 12,0 |
| particles | 319,4 ± 10,0 | 132,5 ± 2,9 | 541,2 ± 10,7 | 143,0 ± 4,1 | 148,6 ± 4,1 |
| primes | 213,5 ± 3,1 | 100,6 ± 2,4 | 202,0 ± 4,2 | 112,0 ± 2,5 | 113,3 ± 1,8 |
| sat-solver | 840,9 ± 15,6 | 543,5 ± 11,6 | 1.545,6 ± 22,9 | 990,6 ± 16,6 | 1.011,7 ± 11,1 |
| search-tree | 269,9 ± 8,2 | 296,2 ± 5,5 | 523,6 ± 11,5 | 292,2 ± 8,6 | 294,8 ± 7,2 |
| spatial-index | 283,8 ± 2,8 | 245,6 ± 2,6 | 838,1 ± 7,7 | 402,9 ± 4,6 | 420,8 ± 6,0 |
| text-columns | 24,0 ± 0,3 | 18,2 ± 0,4 | 147,6 ± 2,6 | 43,1 ± 0,5 | 46,3 ± 0,6 |
| word-count | 142,4 ± 2,8 | 85,2 ± 1,4 | 608,4 ± 12,7 | 179,1 ± 4,2 | 184,3 ± 5,3 |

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
| binary-heap | 380,1 ± 2,9 | 186,6 ± 3,8 | não medido | 223,8 ± 2,1 | 260,5 ± 3,2 |
| bodies | 457,6 ± 4,2 | 137,4 ± 1,2 | não medido | 145,8 ± 1,3 | 181,9 ± 2,0 |
| bodies-struct | 600,0 ± 3,8 | 147,7 ± 2,4 | não medido | 159,2 ± 2,1 | 198,3 ± 3,9 |
| calculator | 281,1 ± 3,2 | 268,1 ± 2,6 | não medido | 139,5 ± 1,8 | 175,9 ± 2,9 |
| compile-100k | não medido | não medido | não medido | 952,8 ± 36,0 | não medido |
| crc32c | 4.556,2 ± 31,4 | 923,4 ± 8,0 | não medido | 824,0 ± 9,4 | 861,1 ± 8,2 |
| crc32c-raw | 396,1 ± 5,2 | 283,3 ± 3,3 | não medido | 252,6 ± 2,8 | 283,9 ± 5,0 |
| csv-sum | 293,6 ± 4,2 | 292,3 ± 5,0 | não medido | 147,0 ± 2,4 | 183,3 ± 3,7 |
| exit-zero | 28,0 ± 2,0 | 27,4 ± 1,8 | não medido | 25,5 ± 1,1 | 58,1 ± 4,5 |
| fibonacci | 165,6 ± 1,9 | 99,3 ± 1,2 | não medido | 167,2 ± 1,8 | 198,2 ± 2,0 |
| graph-coloring | 218,4 ± 3,2 | 143,7 ± 2,4 | não medido | 308,1 ± 5,4 | 355,4 ± 4,0 |
| grep | 91,8 ± 1,3 | 72,7 ± 1,0 | não medido | 80,4 ± 0,7 | 111,7 ± 1,2 |
| json-reader | 578,9 ± 8,7 | 497,7 ± 8,7 | não medido | 377,2 ± 10,7 | 417,8 ± 12,8 |
| life | 304,8 ± 5,2 | 162,2 ± 5,0 | não medido | 212,4 ± 15,9 | 249,1 ± 3,9 |
| lzw | 309,7 ± 3,0 | 220,0 ± 3,8 | não medido | 638,5 ± 6,4 | 678,4 ± 11,4 |
| matmul | 105,1 ± 2,3 | 44,4 ± 1,7 | não medido | 46,4 ± 2,6 | 80,5 ± 3,7 |
| matmul-f32 | 2.372,2 ± 35,4 | 195,3 ± 4,5 | não medido | 477,0 ± 5,1 | 515,2 ± 9,0 |
| merge-sort | 305,6 ± 3,4 | 227,3 ± 2,0 | não medido | 247,3 ± 1,3 | 279,1 ± 3,2 |
| parser-tables | 331,7 ± 6,1 | 298,0 ± 9,5 | não medido | 453,3 ± 6,1 | 518,2 ± 9,0 |
| particles | 365,8 ± 3,9 | 162,6 ± 2,9 | não medido | 175,6 ± 1,9 | 210,5 ± 2,6 |
| primes | 248,1 ± 2,7 | 136,8 ± 2,2 | não medido | 138,4 ± 1,6 | 168,2 ± 3,2 |
| sat-solver | 890,5 ± 19,3 | 580,2 ± 12,3 | não medido | 1.056,0 ± 20,5 | 1.105,7 ± 26,7 |
| search-tree | 364,0 ± 23,1 | 394,0 ± 13,5 | não medido | 346,8 ± 30,7 | 391,1 ± 55,0 |
| spatial-index | 351,7 ± 32,8 | 314,2 ± 5,9 | não medido | 452,7 ± 26,2 | 514,8 ± 65,1 |
| text-columns | 79,1 ± 5,7 | 74,4 ± 11,0 | não medido | 76,0 ± 10,7 | 116,7 ± 9,2 |
| word-count | 171,7 ± 17,2 | 119,6 ± 2,6 | não medido | 209,8 ± 6,0 | 249,5 ± 25,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
