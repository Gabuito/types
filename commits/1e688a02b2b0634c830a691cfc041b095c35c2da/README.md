# Aprovado: 1e688a0

Validado no host da sessão em 2027-01-01T06:44:56.851Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 35 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 1992842: 2231 s |
| Comparação no Linux | ✅ passou | 1477 s |
| Comparação no Windows (Wine) | ✅ passou | 995 s |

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
| binary-heap | 259,8 ± 1,5 | 116,3 ± 1,1 | 810,9 ± 107,4 | 149,0 ± 0,8 | 151,3 ± 1,2 |
| bodies | 332,8 ± 3,5 | 85,2 ± 0,9 | 178,6 ± 2,7 | 90,8 ± 0,8 | 94,9 ± 0,8 |
| bodies-struct | 431,8 ± 6,6 | 91,8 ± 0,5 | 200,3 ± 2,8 | 100,2 ± 0,6 | 104,9 ± 0,6 |
| calculator | 73,7 ± 1,0 | 56,9 ± 0,5 | 211,2 ± 3,9 | 80,8 ± 1,8 | 86,1 ± 1,2 |
| compile-100k | não medido | não medido | não medido | 654,7 ± 48,7 | não medido |
| crc32c | 3.314,0 ± 60,5 | 703,7 ± 1,8 | 2.486,5 ± 24,7 | 610,3 ± 3,3 | 611,8 ± 2,7 |
| crc32c-raw | 224,2 ± 2,9 | 181,2 ± 2,1 | 332,0 ± 6,4 | 179,8 ± 3,0 | 180,5 ± 2,9 |
| csv-sum | 81,5 ± 1,8 | 76,3 ± 0,5 | 360,0 ± 7,2 | 103,1 ± 1,7 | 110,9 ± 3,6 |
| exit-zero | 2,3 ± 0,2 | 2,2 ± 0,1 | 39,5 ± 1,2 | 1,8 ± 0,1 | 2,7 ± 0,2 |
| fibonacci | 119,3 ± 4,5 | 59,8 ± 1,4 | 262,5 ± 13,0 | 105,5 ± 8,9 | 107,2 ± 2,4 |
| graph-coloring | 149,2 ± 2,5 | 92,6 ± 1,1 | 842,7 ± 19,8 | 220,8 ± 1,7 | 233,5 ± 3,5 |
| grep | 50,7 ± 0,8 | 33,9 ± 0,8 | 192,9 ± 3,6 | 50,0 ± 0,7 | 50,9 ± 0,6 |
| json-reader | 217,4 ± 9,1 | 165,6 ± 4,4 | 372,0 ± 35,5 | 343,6 ± 23,8 | 345,8 ± 12,5 |
| life | 193,5 ± 5,2 | 98,1 ± 1,5 | 352,5 ± 8,7 | 139,2 ± 3,3 | 141,2 ± 2,2 |
| lzw | 218,6 ± 4,2 | 142,9 ± 2,0 | 1.043,0 ± 26,8 | 509,1 ± 10,4 | 507,5 ± 8,7 |
| matmul | 62,1 ± 1,2 | 16,1 ± 0,3 | 100,1 ± 2,0 | 16,3 ± 0,7 | 18,8 ± 0,5 |
| matmul-f32 | 1.484,5 ± 14,8 | 157,7 ± 6,6 | 2.213,0 ± 13,6 | 344,5 ± 3,0 | 348,3 ± 2,8 |
| merge-sort | 165,1 ± 0,7 | 93,7 ± 0,5 | 401,5 ± 4,8 | 173,8 ± 1,8 | 174,4 ± 1,5 |
| parser-tables | 133,6 ± 0,7 | 97,3 ± 0,6 | 740,7 ± 17,2 | 346,1 ± 6,5 | 365,3 ± 5,3 |
| particles | 267,1 ± 2,5 | 105,5 ± 1,4 | 483,5 ± 10,3 | 120,2 ± 1,8 | 123,4 ± 1,2 |
| primes | 151,0 ± 1,4 | 97,3 ± 1,9 | 182,9 ± 2,7 | 105,9 ± 2,1 | 107,3 ± 1,4 |
| sat-solver | 652,8 ± 4,1 | 423,1 ± 5,7 | 1.348,0 ± 65,5 | 812,2 ± 12,9 | 814,8 ± 23,4 |
| search-tree | 246,1 ± 6,7 | 267,9 ± 12,2 | 531,5 ± 12,9 | 319,9 ± 9,2 | 314,5 ± 9,2 |
| spatial-index | 217,1 ± 1,8 | 188,7 ± 1,5 | 769,8 ± 17,1 | 355,7 ± 10,4 | 371,1 ± 5,9 |
| text-columns | 18,5 ± 0,2 | 13,7 ± 0,2 | 117,9 ± 2,2 | 33,6 ± 5,4 | 35,6 ± 0,5 |
| word-count | 108,5 ± 1,6 | 65,3 ± 0,8 | 505,6 ± 35,3 | 153,9 ± 3,8 | 154,7 ± 4,6 |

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
| binary-heap | 290,1 ± 1,7 | 145,5 ± 1,5 | não medido | 177,8 ± 1,6 | 210,8 ± 2,4 |
| bodies | 359,7 ± 2,3 | 111,7 ± 0,9 | não medido | 117,0 ± 1,9 | 152,3 ± 0,9 |
| bodies-struct | 455,9 ± 2,2 | 116,1 ± 1,4 | não medido | 124,8 ± 1,1 | 159,6 ± 1,1 |
| calculator | 213,7 ± 1,6 | 205,2 ± 1,4 | não medido | 109,1 ± 0,8 | 145,7 ± 2,1 |
| compile-100k | não medido | não medido | não medido | 725,5 ± 9,1 | não medido |
| crc32c | 3.416,8 ± 66,2 | 705,7 ± 1,9 | não medido | 637,1 ± 3,5 | 668,7 ± 1,9 |
| crc32c-raw | 258,3 ± 2,4 | 205,9 ± 2,2 | não medido | 201,8 ± 1,4 | 235,1 ± 1,9 |
| csv-sum | 227,5 ± 2,2 | 228,8 ± 1,6 | não medido | 128,1 ± 3,0 | 164,5 ± 2,6 |
| exit-zero | 27,8 ± 0,6 | 27,7 ± 0,6 | não medido | 26,9 ± 0,8 | 56,9 ± 1,6 |
| fibonacci | 121,3 ± 0,9 | 77,0 ± 1,1 | não medido | 130,5 ± 1,0 | 164,5 ± 3,0 |
| graph-coloring | 180,0 ± 2,4 | 120,8 ± 1,3 | não medido | 253,7 ± 2,8 | 297,5 ± 3,0 |
| grep | 80,0 ± 0,8 | 68,6 ± 0,9 | não medido | 75,5 ± 0,8 | 107,7 ± 1,5 |
| json-reader | 448,6 ± 4,8 | 387,1 ± 2,5 | não medido | 350,9 ± 4,3 | 386,4 ± 5,5 |
| life | 237,2 ± 2,4 | 125,5 ± 1,2 | não medido | 164,0 ± 1,4 | 196,0 ± 1,8 |
| lzw | 265,2 ± 4,4 | 187,7 ± 3,4 | não medido | 520,9 ± 10,1 | 553,6 ± 7,8 |
| matmul | 86,3 ± 1,1 | 40,9 ± 0,6 | não medido | 40,6 ± 0,8 | 70,8 ± 1,1 |
| matmul-f32 | 1.517,4 ± 22,5 | 181,0 ± 5,6 | não medido | 371,3 ± 2,3 | 404,5 ± 3,1 |
| merge-sort | 236,2 ± 1,5 | 176,6 ± 1,3 | não medido | 199,6 ± 1,7 | 228,7 ± 2,2 |
| parser-tables | 247,2 ± 1,1 | 217,5 ± 1,9 | não medido | 367,0 ± 4,7 | 414,8 ± 6,3 |
| particles | 293,4 ± 2,9 | 130,3 ± 1,3 | não medido | 145,3 ± 1,2 | 181,2 ± 2,6 |
| primes | 170,8 ± 2,0 | 120,7 ± 1,2 | não medido | 126,6 ± 1,6 | 157,4 ± 2,4 |
| sat-solver | 680,6 ± 1,9 | 438,0 ± 2,4 | não medido | 833,1 ± 6,0 | 868,5 ± 9,0 |
| search-tree | 307,6 ± 9,7 | 346,8 ± 11,0 | não medido | 294,9 ± 15,9 | 327,8 ± 12,1 |
| spatial-index | 272,6 ± 1,9 | 251,7 ± 1,7 | não medido | 384,5 ± 11,6 | 430,7 ± 9,9 |
| text-columns | 61,6 ± 0,8 | 55,8 ± 1,1 | não medido | 58,4 ± 0,6 | 90,9 ± 0,9 |
| word-count | 130,6 ± 1,2 | 91,6 ± 0,6 | não medido | 179,8 ± 2,4 | 211,2 ± 3,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
