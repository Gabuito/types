# Aprovado: 0fda32d

Validado no host da sessão em 2027-01-01T03:46:07.302Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 38 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 1038898: 2540 s |
| Comparação no Linux | ✅ passou | 1955 s |
| Comparação no Windows (Wine) | ✅ passou | 1273 s |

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
| binary-heap | 348,2 ± 11,9 | 156,6 ± 3,9 | 1.007,5 ± 143,7 | 196,8 ± 3,5 | 201,3 ± 9,8 |
| bodies | 438,7 ± 3,9 | 114,0 ± 1,5 | 231,9 ± 2,5 | 122,1 ± 1,6 | 127,8 ± 1,2 |
| bodies-struct | 581,5 ± 29,8 | 134,0 ± 21,2 | 266,3 ± 10,9 | 136,0 ± 4,1 | 140,5 ± 2,8 |
| calculator | 109,3 ± 31,9 | 88,7 ± 27,8 | 308,7 ± 13,6 | 122,3 ± 16,6 | 132,3 ± 6,1 |
| compile-100k | não medido | não medido | não medido | 710,2 ± 136,1 | não medido |
| crc32c | 4.687,6 ± 170,0 | 934,1 ± 9,6 | 3.452,1 ± 50,3 | 830,8 ± 37,4 | 834,6 ± 15,2 |
| crc32c-raw | 396,4 ± 55,2 | 258,7 ± 11,3 | 443,6 ± 24,6 | 236,0 ± 5,0 | 240,8 ± 12,5 |
| csv-sum | 113,5 ± 8,4 | 108,3 ± 19,5 | 430,0 ± 11,0 | 131,4 ± 2,2 | 138,6 ± 5,4 |
| exit-zero | 2,6 ± 0,1 | 2,5 ± 0,1 | 49,1 ± 1,0 | 2,5 ± 0,3 | 3,3 ± 0,2 |
| fibonacci | 177,1 ± 16,7 | 101,6 ± 15,5 | 330,7 ± 12,9 | 146,9 ± 9,8 | 149,3 ± 5,5 |
| graph-coloring | 215,9 ± 26,9 | 126,6 ± 14,5 | 1.021,4 ± 30,1 | 295,3 ± 6,3 | 308,4 ± 28,5 |
| grep | 78,1 ± 14,6 | 63,4 ± 8,4 | 256,3 ± 20,4 | 64,6 ± 15,3 | 90,3 ± 15,7 |
| json-reader | 302,1 ± 71,1 | 262,9 ± 83,7 | 472,1 ± 54,4 | 373,6 ± 14,6 | 400,9 ± 43,6 |
| life | 255,4 ± 5,8 | 135,0 ± 29,8 | 441,5 ± 6,1 | 189,6 ± 2,6 | 195,6 ± 22,2 |
| lzw | 270,5 ± 2,4 | 181,2 ± 3,5 | 1.247,1 ± 17,2 | 617,4 ± 5,4 | 626,2 ± 6,3 |
| matmul | 82,9 ± 11,9 | 21,5 ± 2,3 | 125,1 ± 4,9 | 23,7 ± 2,8 | 26,7 ± 8,0 |
| matmul-f32 | 2.338,8 ± 279,2 | 187,1 ± 19,6 | 3.075,2 ± 294,1 | 458,4 ± 110,9 | 540,1 ± 108,7 |
| merge-sort | 215,6 ± 2,0 | 122,1 ± 1,4 | 470,4 ± 4,8 | 217,7 ± 2,0 | 221,1 ± 2,0 |
| parser-tables | 177,3 ± 22,2 | 130,7 ± 2,0 | 983,0 ± 25,7 | 405,0 ± 10,5 | 432,1 ± 28,0 |
| particles | 344,6 ± 3,6 | 143,5 ± 6,9 | 584,0 ± 8,4 | 154,7 ± 2,0 | 161,5 ± 10,0 |
| primes | 219,3 ± 4,9 | 106,5 ± 3,5 | 212,9 ± 3,4 | 117,8 ± 2,4 | 120,1 ± 7,6 |
| sat-solver | 859,0 ± 10,8 | 554,6 ± 5,2 | 1.592,1 ± 48,0 | 1.015,4 ± 10,1 | 1.021,4 ± 9,5 |
| search-tree | 264,8 ± 8,6 | 296,5 ± 13,7 | 517,8 ± 10,1 | 291,3 ± 5,8 | 297,3 ± 20,0 |
| spatial-index | 284,7 ± 13,7 | 246,7 ± 15,9 | 836,4 ± 20,7 | 394,1 ± 18,3 | 410,1 ± 25,1 |
| text-columns | 25,4 ± 5,2 | 18,5 ± 2,5 | 147,3 ± 5,3 | 43,0 ± 6,8 | 51,0 ± 7,6 |
| word-count | 144,0 ± 15,1 | 85,3 ± 7,4 | 615,0 ± 26,3 | 177,6 ± 14,7 | 181,8 ± 13,5 |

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
| binary-heap | 371,0 ± 3,8 | 183,0 ± 2,2 | não medido | 218,8 ± 3,2 | 253,7 ± 3,9 |
| bodies | 454,3 ± 6,1 | 136,0 ± 2,3 | não medido | 143,3 ± 3,8 | 182,2 ± 4,4 |
| bodies-struct | 587,5 ± 10,5 | 144,1 ± 2,2 | não medido | 155,5 ± 2,8 | 193,0 ± 2,5 |
| calculator | 283,7 ± 4,4 | 270,8 ± 5,8 | não medido | 141,9 ± 2,9 | 180,2 ± 6,6 |
| compile-100k | não medido | não medido | não medido | 818,0 ± 10,6 | não medido |
| crc32c | 4.568,6 ± 92,8 | 920,9 ± 13,6 | não medido | 823,2 ± 13,0 | 860,5 ± 29,1 |
| crc32c-raw | 401,3 ± 50,9 | 284,9 ± 7,4 | não medido | 254,3 ± 6,5 | 290,5 ± 6,5 |
| csv-sum | 305,5 ± 17,3 | 299,0 ± 6,3 | não medido | 162,0 ± 12,8 | 199,8 ± 4,9 |
| exit-zero | 32,2 ± 1,7 | 32,2 ± 1,4 | não medido | 30,2 ± 2,0 | 66,7 ± 3,3 |
| fibonacci | 172,6 ± 18,2 | 108,0 ± 9,6 | não medido | 172,3 ± 6,7 | 210,8 ± 10,3 |
| graph-coloring | 231,8 ± 23,7 | 150,5 ± 3,4 | não medido | 327,0 ± 22,5 | 370,9 ± 14,2 |
| grep | 92,6 ± 1,8 | 74,2 ± 1,7 | não medido | 80,6 ± 1,6 | 111,9 ± 4,4 |
| json-reader | 580,0 ± 5,9 | 499,0 ± 8,3 | não medido | 400,9 ± 5,8 | 438,7 ± 9,1 |
| life | 296,9 ± 5,8 | 159,2 ± 3,1 | não medido | 210,2 ± 5,0 | 244,8 ± 6,6 |
| lzw | 304,5 ± 6,2 | 215,1 ± 4,4 | não medido | 636,2 ± 8,5 | 668,2 ± 11,6 |
| matmul | 105,7 ± 4,8 | 46,0 ± 3,0 | não medido | 46,2 ± 2,4 | 81,0 ± 5,0 |
| matmul-f32 | 2.432,9 ± 135,5 | 207,4 ± 15,5 | não medido | 474,8 ± 26,2 | 527,0 ± 142,0 |
| merge-sort | 309,4 ± 7,0 | 234,3 ± 18,4 | não medido | 255,0 ± 13,8 | 288,8 ± 15,8 |
| parser-tables | 328,8 ± 7,7 | 291,6 ± 6,3 | não medido | 456,0 ± 7,8 | 516,4 ± 12,2 |
| particles | 365,9 ± 3,8 | 165,0 ± 5,0 | não medido | 178,0 ± 4,1 | 216,6 ± 4,3 |
| primes | 246,9 ± 3,8 | 134,0 ± 1,7 | não medido | 136,2 ± 1,9 | 165,1 ± 2,3 |
| sat-solver | 875,2 ± 12,1 | 562,1 ± 11,3 | não medido | 1.025,7 ± 17,4 | 1.067,2 ± 19,0 |
| search-tree | 318,9 ± 7,9 | 351,1 ± 4,9 | não medido | 297,3 ± 8,5 | 325,4 ± 8,4 |
| spatial-index | 332,1 ± 5,0 | 297,6 ± 4,3 | não medido | 426,7 ± 6,8 | 477,7 ± 9,2 |
| text-columns | 72,5 ± 1,9 | 65,1 ± 2,4 | não medido | 67,4 ± 1,9 | 102,7 ± 4,2 |
| word-count | 165,2 ± 2,9 | 114,7 ± 3,0 | não medido | 197,7 ± 4,7 | 234,8 ± 4,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
