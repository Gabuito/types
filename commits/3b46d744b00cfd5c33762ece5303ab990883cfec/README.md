# Aprovado: 3b46d74

Validado no host da sessão em 2027-01-01T09:47:49.319Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 35 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 3884759: 2352 s |
| Comparação no Linux | ✅ passou | 1377 s |
| Comparação no Windows (Wine) | ✅ passou | 963 s |
| Segunda medição no Linux | ✅ passou | exit-zero |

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
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,01 | 1,27 | 25,7% | 1,29 |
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
| binary-heap | 258,7 ± 0,9 | 116,3 ± 0,8 | 801,2 ± 60,2 | 148,6 ± 0,9 | 150,2 ± 0,8 |
| bodies | 327,2 ± 1,3 | 84,1 ± 0,5 | 174,3 ± 1,8 | 89,4 ± 0,4 | 94,0 ± 0,4 |
| bodies-struct | 424,2 ± 1,2 | 90,1 ± 0,7 | 195,6 ± 1,2 | 99,1 ± 0,2 | 104,3 ± 0,2 |
| calculator | 72,5 ± 0,5 | 56,1 ± 0,2 | 202,1 ± 1,9 | 79,0 ± 0,3 | 84,5 ± 0,3 |
| compile-100k | não medido | não medido | não medido | 544,2 ± 6,1 | não medido |
| crc32c | 3.239,0 ± 14,7 | 697,7 ± 2,1 | 2.458,0 ± 12,5 | 603,4 ± 1,8 | 605,2 ± 2,0 |
| crc32c-raw | 219,3 ± 1,1 | 178,8 ± 0,5 | 325,0 ± 1,6 | 176,1 ± 0,5 | 177,3 ± 0,4 |
| csv-sum | 79,2 ± 0,3 | 75,3 ± 0,4 | 337,0 ± 9,0 | 97,2 ± 1,0 | 101,5 ± 1,4 |
| exit-zero | 2,0 ± 0,1 | 2,0 ± 0,1 | 38,3 ± 0,9 | 1,7 ± 0,2 | 2,6 ± 0,1 |
| fibonacci | 116,9 ± 0,2 | 57,8 ± 0,2 | 245,0 ± 1,0 | 103,5 ± 0,2 | 104,7 ± 0,3 |
| graph-coloring | 146,0 ± 0,6 | 90,1 ± 0,4 | 776,8 ± 7,6 | 217,0 ± 1,2 | 227,5 ± 1,2 |
| grep | 49,3 ± 0,2 | 32,5 ± 0,2 | 177,8 ± 1,4 | 47,1 ± 0,3 | 49,4 ± 0,3 |
| json-reader | 208,2 ± 1,1 | 157,0 ± 0,7 | 319,4 ± 5,2 | 273,3 ± 12,2 | 281,4 ± 13,0 |
| life | 189,4 ± 1,5 | 95,2 ± 0,6 | 321,8 ± 2,8 | 134,4 ± 1,1 | 136,1 ± 1,5 |
| lzw | 211,5 ± 1,2 | 138,9 ± 1,3 | 984,0 ± 13,1 | 473,2 ± 6,0 | 479,4 ± 6,3 |
| matmul | 60,6 ± 0,3 | 15,6 ± 0,1 | 94,8 ± 1,3 | 15,9 ± 0,1 | 18,1 ± 0,1 |
| matmul-f32 | 1.473,4 ± 2,6 | 154,9 ± 4,1 | 2.193,7 ± 3,6 | 342,3 ± 1,6 | 345,3 ± 2,0 |
| merge-sort | 162,9 ± 0,6 | 92,3 ± 0,5 | 354,0 ± 10,6 | 166,7 ± 0,9 | 169,0 ± 1,1 |
| parser-tables | 130,9 ± 0,6 | 95,5 ± 0,5 | 651,8 ± 21,2 | 318,7 ± 3,7 | 340,4 ± 4,1 |
| particles | 263,9 ± 0,9 | 103,1 ± 0,5 | 472,3 ± 5,0 | 117,5 ± 0,7 | 121,6 ± 0,5 |
| primes | 145,8 ± 2,5 | 94,0 ± 1,2 | 175,5 ± 2,1 | 101,9 ± 1,0 | 103,3 ± 1,1 |
| sat-solver | 645,4 ± 2,2 | 416,6 ± 1,5 | 1.230,1 ± 6,5 | 783,0 ± 4,8 | 791,8 ± 4,2 |
| search-tree | 208,9 ± 2,9 | 237,7 ± 5,2 | 435,3 ± 12,4 | 247,8 ± 10,2 | 253,1 ± 10,6 |
| spatial-index | 208,7 ± 1,6 | 181,7 ± 1,7 | 690,3 ± 10,4 | 331,6 ± 4,7 | 344,4 ± 5,8 |
| text-columns | 17,6 ± 0,2 | 12,8 ± 0,2 | 108,9 ± 1,1 | 31,4 ± 0,4 | 33,7 ± 0,4 |
| word-count | 104,6 ± 0,6 | 63,3 ± 0,3 | 475,7 ± 7,8 | 130,7 ± 2,8 | 135,0 ± 2,2 |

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
| binary-heap | 272,7 ± 1,9 | 133,9 ± 1,6 | não medido | 166,7 ± 1,3 | 194,4 ± 2,1 |
| bodies | 341,6 ± 3,2 | 104,3 ± 1,7 | não medido | 109,6 ± 1,3 | 138,7 ± 1,9 |
| bodies-struct | 444,3 ± 2,3 | 111,6 ± 1,4 | não medido | 120,3 ± 0,7 | 151,6 ± 1,7 |
| calculator | 208,3 ± 1,6 | 199,4 ± 2,1 | não medido | 104,7 ± 1,0 | 137,1 ± 2,5 |
| compile-100k | não medido | não medido | não medido | 713,1 ± 8,2 | não medido |
| crc32c | 3.356,6 ± 13,8 | 700,8 ± 3,6 | não medido | 629,3 ± 2,5 | 657,6 ± 2,9 |
| crc32c-raw | 252,1 ± 2,3 | 202,6 ± 1,6 | não medido | 199,2 ± 2,3 | 229,3 ± 3,9 |
| csv-sum | 222,7 ± 2,4 | 224,0 ± 1,6 | não medido | 122,9 ± 2,5 | 155,2 ± 2,8 |
| exit-zero | 24,1 ± 0,7 | 24,0 ± 1,3 | não medido | 22,9 ± 1,3 | 50,9 ± 1,8 |
| fibonacci | 116,5 ± 1,4 | 72,2 ± 0,8 | não medido | 125,6 ± 1,1 | 152,8 ± 2,0 |
| graph-coloring | 174,9 ± 2,5 | 116,3 ± 2,6 | não medido | 248,6 ± 3,7 | 287,4 ± 4,1 |
| grep | 74,7 ± 1,1 | 63,6 ± 1,5 | não medido | 70,4 ± 1,1 | 98,3 ± 2,2 |
| json-reader | 440,3 ± 3,3 | 379,3 ± 1,7 | não medido | 331,7 ± 6,4 | 365,1 ± 5,2 |
| life | 234,1 ± 2,1 | 121,7 ± 2,0 | não medido | 160,2 ± 1,5 | 193,1 ± 3,9 |
| lzw | 267,2 ± 3,7 | 188,5 ± 1,9 | não medido | 535,0 ± 6,0 | 567,4 ± 5,0 |
| matmul | 83,1 ± 1,3 | 38,0 ± 1,5 | não medido | 37,4 ± 1,7 | 67,0 ± 1,5 |
| matmul-f32 | 1.494,7 ± 6,9 | 175,5 ± 3,4 | não medido | 364,2 ± 2,9 | 394,9 ± 4,0 |
| merge-sort | 234,3 ± 2,0 | 175,8 ± 2,4 | não medido | 197,3 ± 1,5 | 229,7 ± 3,4 |
| parser-tables | 247,8 ± 2,4 | 217,4 ± 1,9 | não medido | 378,3 ± 6,7 | 426,7 ± 6,0 |
| particles | 286,8 ± 2,4 | 126,4 ± 2,1 | não medido | 139,9 ± 1,6 | 172,3 ± 2,9 |
| primes | 169,1 ± 4,9 | 118,9 ± 1,8 | não medido | 124,5 ± 2,7 | 152,0 ± 3,4 |
| sat-solver | 673,5 ± 2,7 | 428,6 ± 2,2 | não medido | 810,8 ± 5,3 | 847,2 ± 5,7 |
| search-tree | 298,5 ± 6,4 | 340,0 ± 6,7 | não medido | 290,2 ± 9,8 | 320,6 ± 9,8 |
| spatial-index | 267,1 ± 1,7 | 245,2 ± 2,4 | não medido | 374,4 ± 11,9 | 412,1 ± 10,0 |
| text-columns | 55,4 ± 1,2 | 49,3 ± 0,9 | não medido | 52,1 ± 0,9 | 81,4 ± 1,6 |
| word-count | 123,2 ± 1,2 | 85,2 ± 1,1 | não medido | 166,5 ± 2,2 | 194,9 ± 2,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
