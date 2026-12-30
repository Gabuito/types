# Aprovado: fb2753f

Validado no host da sessão em 2026-12-30T05:42:43.881Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 3 s |
| Testes das ferramentas | ✅ passou | 59 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 16459603: 2449 s |
| Comparação no Linux | ✅ passou | 2025 s |
| Comparação no Windows (Wine) | ✅ passou | 1428 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 53.800 | 23,0% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 64.896 | 34,1% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.144 | 61,9% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.096 | 61,4% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 64.544 | 22,4% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.120 | 22,1% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.240 | 22,9% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 76.952 | 80,2% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 35.064 | 38,3% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 72.088 | 31,5% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 33.872 | 35,0% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 51.368 | 50,2% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 19.904 | 20,6% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 29.304 | 40,9% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 74.661 | 125.872 | 68,6% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 15.664 | 26,3% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 61.832 | 45,1% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 35.032 | 39,4% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 96.840 | 48,8% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 35.128 | 38,2% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 39.408 | 54,7% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 52.856 | 34,1% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 62.392 | 46,8% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 16.450 | 78,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 15.938 | 72,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 62.824 | 34,8% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 14.466 | 88,4% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 14.506 | 77,1% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 74.484 | 88,9% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 34.634 | 73,4% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 70.340 | 36,0% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 34.244 | 80,8% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 27.648 | 50.362 | 82,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 17.892 | 66,4% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 30.538 | 80,7% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 71.680 | 124.800 | 74,1% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 15.800 | 81,5% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 63.582 | 72,5% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 34.294 | 76,3% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 98.478 | 64,4% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 34.634 | 73,4% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 37.232 | 69,1% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 c3edfb573839. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 431,2 ± 4,7 | 141,8 ± 1,0 | 1.224,8 ± 30,7 | 189,1 ± 1,8 | 190,6 ± 2,6 |
| bodies | 533,0 ± 0,7 | 130,8 ± 0,5 | 274,5 ± 3,1 | 137,7 ± 0,4 | 143,2 ± 0,3 |
| bodies-struct | 690,2 ± 1,2 | 133,2 ± 0,9 | 303,3 ± 2,0 | 150,0 ± 0,4 | 155,8 ± 0,3 |
| calculator | 103,6 ± 0,4 | 77,3 ± 0,6 | 321,4 ± 3,9 | 116,1 ± 1,1 | 123,0 ± 0,7 |
| compile-100k | não medido | não medido | não medido | 778,1 ± 22,2 | não medido |
| crc32c | 4.623,9 ± 18,6 | 727,4 ± 4,0 | 2.864,7 ± 15,8 | 815,8 ± 4,2 | 817,8 ± 3,7 |
| crc32c-raw | 754,9 ± 6,3 | 219,7 ± 1,7 | 431,7 ± 3,8 | 236,8 ± 2,2 | 237,6 ± 2,3 |
| csv-sum | 113,2 ± 0,8 | 101,6 ± 0,7 | 452,4 ± 8,3 | 127,5 ± 1,7 | 133,8 ± 1,8 |
| exit-zero | 3,0 ± 0,2 | 3,0 ± 0,2 | 54,3 ± 1,6 | 2,3 ± 0,2 | 3,5 ± 0,2 |
| fibonacci | 139,7 ± 1,0 | 72,4 ± 0,5 | 335,3 ± 3,0 | 128,2 ± 0,6 | 129,0 ± 0,7 |
| graph-coloring | 209,8 ± 1,7 | 117,1 ± 0,6 | 1.166,9 ± 18,8 | 365,5 ± 10,5 | 380,4 ± 7,0 |
| grep | 66,5 ± 0,3 | 41,7 ± 0,3 | 236,6 ± 2,2 | 63,6 ± 0,4 | 65,8 ± 0,4 |
| json-reader | 301,4 ± 1,9 | 228,2 ± 0,9 | 493,7 ± 6,6 | 376,9 ± 4,1 | 381,0 ± 4,3 |
| life | 334,1 ± 0,4 | 118,9 ± 0,4 | 410,4 ± 1,8 | 159,1 ± 0,3 | 162,1 ± 0,3 |
| lzw | 362,8 ± 3,6 | 165,2 ± 1,9 | 1.256,1 ± 11,8 | 634,4 ± 3,7 | 637,8 ± 2,8 |
| matmul | 80,4 ± 0,5 | 33,2 ± 0,2 | 124,5 ± 1,6 | 34,0 ± 0,2 | 36,4 ± 0,3 |
| matmul-f32 | 2.304,6 ± 13,5 | 165,3 ± 4,9 | 3.190,2 ± 12,2 | 410,6 ± 2,2 | 411,5 ± 2,7 |
| merge-sort | 222,8 ± 0,8 | 104,1 ± 0,5 | 477,8 ± 4,1 | 220,2 ± 1,5 | 222,9 ± 1,8 |
| parser-tables | 193,2 ± 1,0 | 130,2 ± 1,3 | 1.024,7 ± 16,3 | 448,5 ± 9,5 | 480,7 ± 8,6 |
| particles | 504,3 ± 3,4 | 134,6 ± 1,4 | 983,9 ± 57,0 | 166,5 ± 1,1 | 171,8 ± 1,2 |
| primes | 371,6 ± 27,8 | 198,5 ± 18,5 | 308,6 ± 10,0 | 204,7 ± 7,9 | 207,9 ± 9,9 |
| sat-solver | 1.032,2 ± 14,9 | 527,8 ± 6,0 | 1.782,8 ± 68,6 | 1.142,7 ± 24,8 | 1.149,9 ± 16,9 |
| search-tree | 469,0 ± 7,8 | 333,1 ± 7,2 | 686,2 ± 17,4 | 428,1 ± 8,5 | 435,9 ± 11,5 |
| spatial-index | 346,0 ± 7,6 | 273,3 ± 7,8 | 1.392,4 ± 99,5 | 649,0 ± 19,1 | 659,8 ± 22,1 |
| text-columns | 27,4 ± 0,8 | 20,2 ± 1,0 | 190,1 ± 5,7 | 47,7 ± 1,2 | 51,4 ± 2,6 |
| word-count | 146,9 ± 1,7 | 81,6 ± 0,8 | 654,4 ± 10,1 | 190,2 ± 1,8 | 193,2 ± 2,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 ac74ff091041. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 494,6 ± 9,1 | 196,2 ± 5,1 | não medido | 244,6 ± 5,0 | 291,7 ± 8,7 |
| bodies | 611,5 ± 7,0 | 177,9 ± 2,9 | não medido | 191,9 ± 4,2 | 241,6 ± 5,7 |
| bodies-struct | 768,0 ± 6,5 | 174,9 ± 2,8 | não medido | 192,9 ± 3,2 | 239,5 ± 5,9 |
| calculator | 319,7 ± 5,9 | 294,5 ± 5,6 | não medido | 159,4 ± 4,5 | 206,8 ± 5,9 |
| compile-100k | não medido | não medido | não medido | 892,5 ± 21,3 | não medido |
| crc32c | 4.900,5 ± 48,8 | 788,5 ± 8,9 | não medido | 790,3 ± 11,8 | 840,0 ± 11,8 |
| crc32c-raw | 895,1 ± 8,4 | 286,5 ± 4,9 | não medido | 278,6 ± 4,8 | 323,5 ± 5,9 |
| csv-sum | 329,4 ± 5,5 | 343,2 ± 3,4 | não medido | 172,2 ± 2,8 | 221,4 ± 6,4 |
| exit-zero | 38,2 ± 1,3 | 39,1 ± 2,0 | não medido | 36,7 ± 1,9 | 78,3 ± 2,6 |
| fibonacci | 194,1 ± 2,6 | 108,7 ± 2,7 | não medido | 167,1 ± 2,9 | 211,5 ± 6,7 |
| graph-coloring | 273,0 ± 8,6 | 171,1 ± 5,6 | não medido | 466,3 ± 18,8 | 536,3 ± 17,3 |
| grep | 114,2 ± 4,3 | 92,9 ± 3,1 | não medido | 109,3 ± 2,8 | 156,3 ± 4,4 |
| json-reader | 674,2 ± 17,4 | 569,8 ± 29,2 | não medido | 452,9 ± 19,9 | 510,0 ± 18,3 |
| life | 392,6 ± 3,8 | 157,8 ± 1,9 | não medido | 196,9 ± 2,2 | 237,7 ± 4,7 |
| lzw | 414,8 ± 7,2 | 213,8 ± 2,5 | não medido | 675,1 ± 5,9 | 711,8 ± 10,3 |
| matmul | 110,5 ± 0,8 | 63,9 ± 0,9 | não medido | 64,3 ± 0,7 | 102,6 ± 0,9 |
| matmul-f32 | 2.381,6 ± 32,8 | 204,5 ± 8,5 | não medido | 450,6 ± 14,6 | 487,4 ± 11,5 |
| merge-sort | 357,5 ± 5,6 | 235,1 ± 3,2 | não medido | 270,2 ± 5,1 | 312,7 ± 5,1 |
| parser-tables | 345,5 ± 7,1 | 299,3 ± 5,4 | não medido | 507,4 ± 14,9 | 566,6 ± 13,8 |
| particles | 515,8 ± 6,8 | 172,2 ± 4,7 | não medido | 204,4 ± 5,1 | 249,9 ± 5,1 |
| primes | 458,5 ± 21,2 | 260,1 ± 14,1 | não medido | 254,4 ± 15,4 | 303,9 ± 13,7 |
| sat-solver | 1.060,0 ± 11,0 | 555,2 ± 5,9 | não medido | 1.167,4 ± 22,6 | 1.215,8 ± 22,6 |
| search-tree | 510,8 ± 13,7 | 418,2 ± 16,5 | não medido | 407,3 ± 16,2 | 448,0 ± 14,5 |
| spatial-index | 421,7 ± 7,7 | 330,4 ± 7,4 | não medido | 606,6 ± 16,3 | 666,9 ± 15,1 |
| text-columns | 79,8 ± 1,1 | 74,1 ± 0,9 | não medido | 71,8 ± 1,0 | 110,8 ± 1,2 |
| word-count | 166,0 ± 2,4 | 120,9 ± 1,2 | não medido | 204,5 ± 3,2 | 240,9 ± 3,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
