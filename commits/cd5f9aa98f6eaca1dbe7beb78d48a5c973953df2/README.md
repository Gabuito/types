# Aprovado: cd5f9aa

Validado no host da sessão em 2027-01-01T04:05:26.493Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 51 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 13459354: 2323 s |
| Comparação no Linux | ✅ passou | 1689 s |
| Comparação no Windows (Wine) | ✅ passou | 1120 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.136 | 16,0% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 54.400 | 24,4% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 65.832 | 36,1% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.504 | 64,7% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.456 | 64,3% |  |
| Linux | crc32c-raw | tempo do binário, em vezes o C -O0 | medidas anteriores | 0,62 | 0,81 | 31,4% |  |
| Linux | crc32c-raw | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,62 | 0,82 | 30,8% |  |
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

Compilador: types com SHA-256 3879202a36ef. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 314,4 ± 8,6 | 141,9 ± 4,7 | 1.053,9 ± 52,2 | 177,6 ± 5,6 | 178,3 ± 6,2 |
| bodies | 383,4 ± 7,9 | 100,1 ± 2,3 | 208,1 ± 4,6 | 106,5 ± 1,7 | 111,2 ± 2,3 |
| bodies-struct | 490,8 ± 17,7 | 107,0 ± 4,2 | 234,2 ± 7,6 | 117,9 ± 4,0 | 124,2 ± 2,0 |
| calculator | 87,5 ± 2,6 | 67,8 ± 0,5 | 251,2 ± 4,6 | 97,8 ± 1,2 | 103,9 ± 1,3 |
| compile-100k | não medido | não medido | não medido | 670,4 ± 22,7 | não medido |
| crc32c | 3.767,4 ± 45,6 | 811,7 ± 20,0 | 2.860,6 ± 51,8 | 708,3 ± 19,0 | 702,8 ± 14,4 |
| crc32c-raw | 260,8 ± 1,9 | 212,1 ± 1,6 | 389,9 ± 3,3 | 211,1 ± 1,3 | 212,9 ± 1,1 |
| csv-sum | 95,6 ± 2,0 | 91,0 ± 1,3 | 424,3 ± 3,6 | 124,7 ± 2,9 | 130,1 ± 4,0 |
| exit-zero | 2,6 ± 0,1 | 2,6 ± 0,1 | 48,2 ± 1,1 | 2,4 ± 0,2 | 3,4 ± 0,1 |
| fibonacci | 142,6 ± 1,5 | 70,5 ± 2,5 | 303,0 ± 6,2 | 123,3 ± 1,5 | 125,5 ± 3,6 |
| graph-coloring | 179,5 ± 9,1 | 111,2 ± 1,9 | 996,0 ± 17,9 | 280,9 ± 9,1 | 298,7 ± 10,4 |
| grep | 60,6 ± 2,9 | 40,9 ± 3,7 | 229,2 ± 4,2 | 59,0 ± 0,9 | 61,6 ± 1,2 |
| json-reader | 254,9 ± 7,3 | 189,3 ± 1,8 | 406,8 ± 10,0 | 376,7 ± 9,4 | 383,8 ± 9,0 |
| life | 228,7 ± 6,0 | 115,6 ± 8,0 | 412,8 ± 7,7 | 162,4 ± 3,2 | 165,9 ± 3,2 |
| lzw | 268,4 ± 3,0 | 174,9 ± 4,6 | 1.245,3 ± 15,7 | 591,7 ± 13,9 | 599,2 ± 12,1 |
| matmul | 72,8 ± 1,5 | 19,0 ± 0,5 | 116,6 ± 1,6 | 19,2 ± 0,3 | 22,1 ± 0,6 |
| matmul-f32 | 1.772,5 ± 33,3 | 232,6 ± 15,4 | 2.603,8 ± 25,7 | 438,3 ± 18,4 | 445,9 ± 13,5 |
| merge-sort | 195,8 ± 1,8 | 111,5 ± 1,2 | 477,5 ± 9,2 | 207,4 ± 3,5 | 209,8 ± 2,9 |
| parser-tables | 157,4 ± 2,6 | 113,0 ± 3,2 | 852,1 ± 10,1 | 406,0 ± 10,0 | 429,3 ± 16,9 |
| particles | 331,8 ± 18,7 | 136,7 ± 5,6 | 630,5 ± 32,0 | 149,2 ± 4,7 | 160,7 ± 6,8 |
| primes | 193,6 ± 7,6 | 129,9 ± 3,7 | 230,0 ± 8,9 | 130,2 ± 6,5 | 139,7 ± 7,9 |
| sat-solver | 771,3 ± 7,9 | 498,9 ± 1,8 | 1.549,3 ± 16,6 | 969,2 ± 17,6 | 980,7 ± 18,6 |
| search-tree | 300,7 ± 13,1 | 315,5 ± 7,4 | 591,5 ± 17,6 | 353,3 ± 11,3 | 363,3 ± 12,8 |
| spatial-index | 260,2 ± 5,0 | 232,3 ± 2,3 | 913,0 ± 23,2 | 441,5 ± 20,9 | 474,0 ± 17,4 |
| text-columns | 21,8 ± 0,3 | 15,9 ± 0,2 | 137,3 ± 1,8 | 38,6 ± 0,4 | 41,5 ± 0,9 |
| word-count | 125,9 ± 3,4 | 76,1 ± 1,9 | 601,4 ± 10,4 | 172,7 ± 3,8 | 173,8 ± 3,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 4aab9768a14d. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 333,1 ± 9,2 | 165,7 ± 4,7 | não medido | 202,4 ± 7,4 | 236,6 ± 8,8 |
| bodies | 404,5 ± 16,5 | 116,8 ± 4,5 | não medido | 131,3 ± 4,7 | 166,3 ± 4,6 |
| bodies-struct | 524,9 ± 9,8 | 129,8 ± 3,5 | não medido | 142,4 ± 3,4 | 179,5 ± 3,6 |
| calculator | 245,4 ± 9,2 | 235,9 ± 2,6 | não medido | 120,2 ± 5,7 | 159,1 ± 4,3 |
| compile-100k | não medido | não medido | não medido | 845,5 ± 14,5 | não medido |
| crc32c | 3.802,5 ± 96,1 | 791,9 ± 30,5 | não medido | 719,4 ± 29,3 | 742,8 ± 26,6 |
| crc32c-raw | 299,9 ± 6,5 | 234,9 ± 7,2 | não medido | 232,2 ± 9,0 | 263,2 ± 6,6 |
| csv-sum | 259,6 ± 8,9 | 262,1 ± 10,2 | não medido | 147,2 ± 4,4 | 181,3 ± 5,3 |
| exit-zero | 28,1 ± 0,6 | 28,2 ± 0,7 | não medido | 26,6 ± 0,4 | 58,5 ± 1,6 |
| fibonacci | 136,7 ± 3,2 | 84,0 ± 2,2 | não medido | 144,6 ± 4,4 | 179,4 ± 4,4 |
| graph-coloring | 198,0 ± 6,8 | 134,2 ± 4,8 | não medido | 300,2 ± 11,6 | 353,5 ± 11,2 |
| grep | 85,9 ± 2,9 | 72,3 ± 1,9 | não medido | 81,7 ± 1,9 | 113,6 ± 2,2 |
| json-reader | 514,3 ± 8,8 | 446,2 ± 13,3 | não medido | 379,2 ± 12,9 | 422,6 ± 15,7 |
| life | 271,9 ± 4,5 | 141,2 ± 1,8 | não medido | 186,0 ± 5,1 | 219,2 ± 5,2 |
| lzw | 315,2 ± 9,5 | 223,0 ± 6,1 | não medido | 610,0 ± 18,2 | 652,4 ± 12,5 |
| matmul | 98,2 ± 1,2 | 44,4 ± 0,8 | não medido | 44,0 ± 1,1 | 77,8 ± 1,5 |
| matmul-f32 | 1.753,8 ± 72,6 | 256,9 ± 16,3 | não medido | 462,0 ± 26,3 | 482,5 ± 26,3 |
| merge-sort | 272,7 ± 9,7 | 204,6 ± 3,6 | não medido | 229,0 ± 7,2 | 265,6 ± 7,0 |
| parser-tables | 288,4 ± 7,9 | 239,3 ± 8,3 | não medido | 439,5 ± 23,1 | 489,9 ± 17,1 |
| particles | 357,6 ± 12,3 | 154,5 ± 6,8 | não medido | 180,5 ± 6,1 | 218,1 ± 5,9 |
| primes | 215,7 ± 7,7 | 157,2 ± 7,0 | não medido | 161,5 ± 6,4 | 198,6 ± 6,3 |
| sat-solver | 776,4 ± 16,3 | 506,6 ± 12,1 | não medido | 983,4 ± 28,4 | 1.033,7 ± 23,9 |
| search-tree | 406,2 ± 13,0 | 435,6 ± 10,4 | não medido | 389,9 ± 12,6 | 434,6 ± 12,8 |
| spatial-index | 325,0 ± 4,3 | 294,0 ± 10,0 | não medido | 510,5 ± 10,1 | 543,1 ± 20,5 |
| text-columns | 67,4 ± 0,8 | 60,5 ± 0,9 | não medido | 64,3 ± 1,4 | 98,3 ± 2,9 |
| word-count | 149,0 ± 1,9 | 103,0 ± 1,1 | não medido | 197,2 ± 4,1 | 230,6 ± 4,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
