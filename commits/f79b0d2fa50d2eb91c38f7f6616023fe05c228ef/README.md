# Aprovado: f79b0d2

Validado no host da sessão em 2027-01-01T05:41:34.868Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 37 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 16227085: 2186 s |
| Comparação no Linux | ✅ passou | 1723 s |
| Comparação no Windows (Wine) | ✅ passou | 1169 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.136 | 16,0% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 54.400 | 24,4% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 65.832 | 36,1% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.504 | 64,7% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.456 | 64,3% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 65.480 | 24,1% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 124,00 | 6,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.168 | 22,5% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.828 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.288 | 23,3% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 77.944 | 82,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.096 | 58,1% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.024 | 33,2% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 34.472 | 37,4% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 52.376 | 53,1% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.264 | 22,7% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.000 | 63,4% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 74.661 | 130.984 | 75,4% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.112 | 62,2% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 66.936 | 57,1% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 35.968 | 43,2% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 101.880 | 56,6% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.160 | 58,0% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 40.344 | 58,4% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 54.360 | 37,9% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 65.196 | 53,4% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 16.210 | 75,9% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 16.210 | 75,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 65.118 | 39,8% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.042 | 69,8% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 13.594 | 65,9% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 77.900 | 97,6% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 37.440 | 87,5% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 72.122 | 39,5% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 35.236 | 86,0% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 27.648 | 53.266 | 92,7% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 18.162 | 68,9% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 32.040 | 89,6% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 71.680 | 127.704 | 78,2% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 15.558 | 78,7% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 66.486 | 80,4% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 36.586 | 88,0% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 100.870 | 68,4% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 37.440 | 87,5% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 39.014 | 77,2% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 3d749ed4fdc6. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 339,3 ± 9,3 | 152,2 ± 6,0 | 971,4 ± 153,8 | 193,5 ± 2,9 | 195,7 ± 21,3 |
| bodies | 411,0 ± 13,6 | 105,7 ± 3,0 | 218,1 ± 6,9 | 112,3 ± 3,2 | 120,6 ± 3,3 |
| bodies-struct | 554,8 ± 8,6 | 118,1 ± 2,2 | 251,7 ± 6,3 | 130,7 ± 3,6 | 133,9 ± 2,7 |
| calculator | 102,1 ± 2,1 | 77,5 ± 1,7 | 276,6 ± 3,2 | 114,5 ± 1,0 | 122,3 ± 1,0 |
| compile-100k | não medido | não medido | não medido | 676,2 ± 14,9 | não medido |
| crc32c | 4.165,6 ± 78,3 | 840,5 ± 8,4 | 3.057,2 ± 37,7 | 748,2 ± 15,1 | 749,4 ± 15,7 |
| crc32c-raw | 351,6 ± 5,7 | 235,6 ± 5,3 | 397,5 ± 6,5 | 215,8 ± 3,5 | 215,0 ± 4,3 |
| csv-sum | 102,6 ± 2,7 | 98,8 ± 1,8 | 383,4 ± 6,2 | 117,0 ± 2,3 | 123,3 ± 2,9 |
| exit-zero | 2,3 ± 0,1 | 2,3 ± 0,1 | 45,7 ± 1,7 | 2,0 ± 0,1 | 3,1 ± 0,1 |
| fibonacci | 159,6 ± 5,9 | 75,9 ± 2,6 | 293,7 ± 7,9 | 131,9 ± 3,6 | 131,5 ± 5,8 |
| graph-coloring | 186,4 ± 3,4 | 114,0 ± 3,5 | 896,7 ± 28,4 | 264,1 ± 7,2 | 282,5 ± 6,0 |
| grep | 59,9 ± 1,6 | 42,1 ± 0,9 | 215,3 ± 3,7 | 54,4 ± 1,3 | 57,5 ± 1,3 |
| json-reader | 281,5 ± 5,3 | 207,6 ± 3,1 | 429,3 ± 8,1 | 358,8 ± 9,1 | 365,7 ± 12,0 |
| life | 239,6 ± 3,9 | 119,9 ± 2,6 | 410,3 ± 5,9 | 179,9 ± 1,9 | 183,4 ± 3,1 |
| lzw | 250,5 ± 4,2 | 168,7 ± 4,1 | 1.146,1 ± 16,4 | 571,9 ± 9,9 | 581,3 ± 15,1 |
| matmul | 72,9 ± 2,2 | 17,8 ± 0,8 | 107,4 ± 1,6 | 20,1 ± 0,7 | 22,7 ± 0,8 |
| matmul-f32 | 2.000,3 ± 43,9 | 167,1 ± 6,1 | 2.655,3 ± 53,4 | 419,2 ± 7,2 | 421,8 ± 8,6 |
| merge-sort | 213,5 ± 3,9 | 119,3 ± 1,4 | 458,9 ± 6,0 | 214,2 ± 2,1 | 217,9 ± 2,4 |
| parser-tables | 168,5 ± 4,3 | 124,6 ± 2,5 | 840,9 ± 38,3 | 371,9 ± 10,0 | 397,0 ± 8,9 |
| particles | 328,5 ± 7,7 | 136,1 ± 3,6 | 556,5 ± 11,1 | 146,0 ± 3,7 | 152,6 ± 2,5 |
| primes | 209,8 ± 3,6 | 100,5 ± 1,8 | 199,0 ± 3,1 | 111,2 ± 2,9 | 111,9 ± 2,2 |
| sat-solver | 833,8 ± 18,8 | 544,6 ± 12,8 | 1.563,1 ± 30,7 | 986,3 ± 18,1 | 1.004,7 ± 23,5 |
| search-tree | 239,4 ± 5,7 | 266,2 ± 5,3 | 466,4 ± 11,6 | 250,2 ± 5,5 | 261,0 ± 6,1 |
| spatial-index | 268,8 ± 4,5 | 230,8 ± 4,9 | 783,2 ± 15,6 | 373,7 ± 7,4 | 386,1 ± 5,7 |
| text-columns | 22,2 ± 0,7 | 16,7 ± 0,5 | 137,0 ± 2,4 | 39,5 ± 1,2 | 42,3 ± 1,2 |
| word-count | 137,2 ± 2,6 | 81,6 ± 1,2 | 586,4 ± 9,2 | 167,3 ± 3,3 | 175,0 ± 2,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 896d0fbf2fca. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 361,6 ± 3,5 | 177,3 ± 2,6 | não medido | 214,0 ± 4,0 | 246,2 ± 3,2 |
| bodies | 441,7 ± 5,3 | 132,8 ± 2,0 | não medido | 141,5 ± 2,4 | 174,4 ± 3,0 |
| bodies-struct | 581,4 ± 7,6 | 145,2 ± 2,1 | não medido | 155,5 ± 2,1 | 190,0 ± 3,4 |
| calculator | 281,1 ± 3,5 | 269,6 ± 4,2 | não medido | 140,9 ± 2,2 | 179,4 ± 3,0 |
| compile-100k | não medido | não medido | não medido | 794,3 ± 12,5 | não medido |
| crc32c | 4.362,3 ± 60,5 | 892,2 ± 11,4 | não medido | 797,6 ± 16,7 | 826,0 ± 11,5 |
| crc32c-raw | 381,6 ± 6,9 | 272,8 ± 7,3 | não medido | 242,3 ± 6,8 | 274,8 ± 4,2 |
| csv-sum | 283,7 ± 3,8 | 282,2 ± 4,8 | não medido | 143,3 ± 2,3 | 177,5 ± 4,2 |
| exit-zero | 24,4 ± 0,7 | 24,2 ± 0,6 | não medido | 23,0 ± 0,6 | 50,4 ± 0,8 |
| fibonacci | 162,0 ± 2,1 | 98,6 ± 1,3 | não medido | 163,2 ± 1,7 | 193,8 ± 2,1 |
| graph-coloring | 210,3 ± 2,2 | 136,8 ± 2,7 | não medido | 297,7 ± 4,5 | 339,5 ± 4,6 |
| grep | 90,2 ± 1,4 | 72,0 ± 1,3 | não medido | 79,9 ± 1,5 | 111,0 ± 1,5 |
| json-reader | 554,9 ± 8,6 | 475,8 ± 6,4 | não medido | 356,4 ± 4,8 | 390,3 ± 7,9 |
| life | 271,1 ± 3,3 | 142,0 ± 2,3 | não medido | 190,3 ± 4,2 | 220,0 ± 4,0 |
| lzw | 294,8 ± 6,3 | 209,7 ± 3,0 | não medido | 608,8 ± 12,3 | 640,6 ± 9,5 |
| matmul | 99,6 ± 1,7 | 41,4 ± 0,9 | não medido | 42,3 ± 1,6 | 72,5 ± 2,1 |
| matmul-f32 | 2.232,4 ± 49,3 | 186,3 ± 5,2 | não medido | 453,2 ± 9,1 | 484,0 ± 13,0 |
| merge-sort | 295,9 ± 7,3 | 222,0 ± 3,7 | não medido | 241,1 ± 5,2 | 269,8 ± 6,1 |
| parser-tables | 311,6 ± 6,4 | 272,5 ± 6,7 | não medido | 418,4 ± 10,7 | 470,9 ± 12,3 |
| particles | 358,7 ± 5,5 | 159,6 ± 3,2 | não medido | 171,8 ± 1,8 | 206,4 ± 3,1 |
| primes | 239,3 ± 2,1 | 131,0 ± 2,2 | não medido | 132,0 ± 2,6 | 162,4 ± 2,4 |
| sat-solver | 844,6 ± 12,5 | 542,1 ± 7,7 | não medido | 992,7 ± 18,2 | 1.028,4 ± 12,5 |
| search-tree | 294,4 ± 8,0 | 325,6 ± 7,1 | não medido | 265,4 ± 7,2 | 296,3 ± 6,6 |
| spatial-index | 316,6 ± 7,0 | 280,9 ± 6,6 | não medido | 395,4 ± 8,0 | 439,4 ± 9,5 |
| text-columns | 70,0 ± 1,4 | 62,1 ± 1,4 | não medido | 64,8 ± 0,8 | 96,2 ± 1,8 |
| word-count | 154,6 ± 4,0 | 107,8 ± 2,1 | não medido | 185,1 ± 3,9 | 215,9 ± 6,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
