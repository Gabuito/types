# Aprovado: af50aed

Validado no host da sessão em 2026-12-30T15:19:28.263Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 38 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 4995558: 2039 s |
| Comparação no Linux | ✅ passou | 1496 s |
| Comparação no Windows (Wine) | ✅ passou | 1031 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 53.840 | 23,1% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 64.936 | 34,2% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.144 | 61,9% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.096 | 61,4% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 64.584 | 22,4% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.128 | 22,1% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,92 | 1,26 | 37,3% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.248 | 23,0% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 77.048 | 80,5% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 35.104 | 38,4% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 72.136 | 31,6% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 33.912 | 35,2% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 51.480 | 50,5% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 19.904 | 20,6% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 33.440 | 60,8% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 74.661 | 125.992 | 68,8% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 15.664 | 26,3% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 66.048 | 55,0% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 35.072 | 39,6% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 100.984 | 55,2% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 35.168 | 38,4% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 39.448 | 54,9% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 52.912 | 34,2% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 62.446 | 46,9% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 16.450 | 78,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 15.938 | 72,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 62.880 | 35,0% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 14.466 | 88,4% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 14.506 | 77,1% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 76.174 | 93,2% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 34.690 | 73,7% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 70.396 | 36,1% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 34.300 | 81,1% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 27.648 | 50.516 | 82,7% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 17.892 | 66,4% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 30.592 | 81,1% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 71.680 | 125.466 | 75,0% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 15.800 | 81,5% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 64.248 | 74,3% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 34.348 | 76,5% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 98.632 | 64,7% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 34.690 | 73,7% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 37.288 | 69,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 7d249e7ca472. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 260,7 ± 1,8 | 115,9 ± 0,7 | 946,3 ± 152,3 | 148,3 ± 1,3 | 149,7 ± 1,7 |
| bodies | 326,6 ± 0,5 | 84,1 ± 0,3 | 176,0 ± 1,2 | 89,5 ± 0,3 | 94,0 ± 0,3 |
| bodies-struct | 423,2 ± 1,0 | 89,9 ± 0,2 | 196,4 ± 1,3 | 99,2 ± 0,3 | 104,0 ± 0,3 |
| calculator | 73,4 ± 0,5 | 56,7 ± 0,3 | 213,2 ± 3,5 | 82,3 ± 0,4 | 87,7 ± 0,8 |
| compile-100k | não medido | não medido | não medido | 635,4 ± 39,4 | não medido |
| crc32c | 3.265,1 ± 14,5 | 700,2 ± 1,6 | 2.484,6 ± 22,9 | 613,4 ± 1,4 | 614,2 ± 1,4 |
| crc32c-raw | 220,0 ± 1,6 | 179,8 ± 1,5 | 330,0 ± 2,0 | 178,3 ± 1,6 | 178,3 ± 1,3 |
| csv-sum | 79,4 ± 0,6 | 75,3 ± 0,3 | 344,4 ± 8,4 | 98,3 ± 1,6 | 102,7 ± 1,8 |
| exit-zero | 2,1 ± 0,1 | 2,0 ± 0,1 | 38,7 ± 1,1 | 1,8 ± 0,0 | 2,6 ± 0,1 |
| fibonacci | 117,3 ± 0,6 | 58,4 ± 0,4 | 248,7 ± 1,3 | 103,5 ± 0,5 | 104,8 ± 0,6 |
| graph-coloring | 147,4 ± 0,9 | 91,0 ± 0,5 | 820,5 ± 9,2 | 216,2 ± 1,3 | 228,1 ± 1,7 |
| grep | 49,8 ± 0,2 | 33,1 ± 0,2 | 184,5 ± 3,4 | 51,0 ± 1,0 | 52,5 ± 0,7 |
| json-reader | 211,9 ± 2,4 | 159,3 ± 1,5 | 354,4 ± 7,6 | 331,9 ± 20,0 | 330,5 ± 9,9 |
| life | 191,8 ± 0,6 | 96,6 ± 0,4 | 348,6 ± 2,4 | 136,4 ± 0,6 | 138,9 ± 0,4 |
| lzw | 212,4 ± 1,3 | 140,8 ± 1,5 | 1.015,3 ± 6,4 | 486,3 ± 4,2 | 489,8 ± 5,0 |
| matmul | 60,8 ± 0,6 | 15,7 ± 0,1 | 97,8 ± 2,1 | 16,0 ± 0,2 | 18,2 ± 0,2 |
| matmul-f32 | 1.479,7 ± 19,0 | 156,1 ± 6,0 | 2.211,3 ± 17,5 | 345,0 ± 4,6 | 349,0 ± 3,2 |
| merge-sort | 168,2 ± 7,5 | 96,1 ± 3,2 | 430,1 ± 26,1 | 176,5 ± 17,0 | 173,6 ± 3,9 |
| parser-tables | 135,4 ± 2,2 | 98,6 ± 1,9 | 823,9 ± 34,8 | 313,1 ± 6,6 | 334,9 ± 7,4 |
| particles | 266,4 ± 2,0 | 104,4 ± 0,6 | 481,0 ± 8,7 | 117,2 ± 1,4 | 121,5 ± 0,7 |
| primes | 149,3 ± 1,9 | 96,9 ± 1,0 | 177,8 ± 2,3 | 104,2 ± 1,3 | 105,0 ± 1,2 |
| sat-solver | 659,6 ± 10,2 | 428,1 ± 11,7 | 1.378,8 ± 63,4 | 850,3 ± 77,8 | 835,5 ± 25,8 |
| search-tree | 304,4 ± 18,0 | 322,7 ± 13,0 | 618,1 ± 38,9 | 392,0 ± 19,7 | 387,0 ± 17,2 |
| spatial-index | 227,7 ± 9,7 | 212,7 ± 13,4 | 995,9 ± 100,0 | 462,0 ± 49,6 | 442,4 ± 31,1 |
| text-columns | 18,6 ± 0,2 | 13,8 ± 0,1 | 120,3 ± 2,4 | 33,6 ± 0,5 | 36,1 ± 1,3 |
| word-count | 108,6 ± 2,0 | 65,3 ± 0,5 | 535,3 ± 14,9 | 159,9 ± 5,0 | 165,1 ± 3,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 7b0096a29c03. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 291,3 ± 8,4 | 143,4 ± 2,2 | não medido | 179,3 ± 3,9 | 209,3 ± 4,8 |
| bodies | 443,5 ± 74,3 | 119,1 ± 11,7 | não medido | 129,1 ± 17,8 | 166,4 ± 15,6 |
| bodies-struct | 569,0 ± 63,0 | 128,1 ± 9,2 | não medido | 130,5 ± 11,9 | 172,7 ± 12,6 |
| calculator | 239,1 ± 19,9 | 230,6 ± 16,8 | não medido | 121,1 ± 11,4 | 164,2 ± 14,3 |
| compile-100k | não medido | não medido | não medido | 720,1 ± 11,4 | não medido |
| crc32c | 3.440,6 ± 101,5 | 705,9 ± 4,9 | não medido | 642,1 ± 4,2 | 672,5 ± 6,7 |
| crc32c-raw | 255,8 ± 4,9 | 203,6 ± 1,9 | não medido | 200,4 ± 1,7 | 229,7 ± 2,8 |
| csv-sum | 221,8 ± 1,5 | 224,5 ± 2,4 | não medido | 122,6 ± 2,0 | 155,6 ± 3,6 |
| exit-zero | 25,1 ± 1,1 | 24,5 ± 1,2 | não medido | 22,7 ± 1,2 | 51,9 ± 2,1 |
| fibonacci | 116,9 ± 1,5 | 73,4 ± 1,7 | não medido | 127,3 ± 1,3 | 155,1 ± 2,7 |
| graph-coloring | 179,1 ± 2,9 | 117,4 ± 1,2 | não medido | 250,6 ± 3,0 | 291,5 ± 4,9 |
| grep | 74,5 ± 1,4 | 64,9 ± 1,6 | não medido | 74,5 ± 1,9 | 101,8 ± 1,8 |
| json-reader | 455,7 ± 12,1 | 391,9 ± 10,1 | não medido | 371,7 ± 11,0 | 408,3 ± 20,2 |
| life | 240,1 ± 4,8 | 126,3 ± 6,6 | não medido | 167,2 ± 5,0 | 196,3 ± 4,5 |
| lzw | 275,9 ± 7,5 | 197,5 ± 6,2 | não medido | 558,2 ± 21,8 | 589,0 ± 21,1 |
| matmul | 88,4 ± 3,0 | 41,5 ± 2,1 | não medido | 39,2 ± 2,0 | 72,6 ± 3,8 |
| matmul-f32 | 1.549,4 ± 78,4 | 183,7 ± 8,9 | não medido | 377,0 ± 9,3 | 411,0 ± 13,3 |
| merge-sort | 240,0 ± 3,2 | 179,6 ± 4,8 | não medido | 196,1 ± 3,8 | 226,1 ± 4,9 |
| parser-tables | 256,3 ± 10,0 | 221,2 ± 3,1 | não medido | 355,2 ± 14,9 | 406,1 ± 7,4 |
| particles | 296,7 ± 10,9 | 129,0 ± 2,6 | não medido | 144,3 ± 6,8 | 178,1 ± 3,7 |
| primes | 176,3 ± 5,2 | 123,3 ± 2,9 | não medido | 127,8 ± 3,5 | 157,9 ± 3,9 |
| sat-solver | 685,3 ± 8,3 | 437,1 ± 3,5 | não medido | 838,6 ± 11,1 | 885,3 ± 25,8 |
| search-tree | 327,4 ± 18,3 | 365,1 ± 17,2 | não medido | 324,0 ± 12,5 | 360,2 ± 18,0 |
| spatial-index | 269,0 ± 2,5 | 247,7 ± 2,6 | não medido | 376,7 ± 9,4 | 421,1 ± 18,6 |
| text-columns | 57,9 ± 1,7 | 52,6 ± 2,5 | não medido | 56,4 ± 1,3 | 85,8 ± 2,1 |
| word-count | 127,2 ± 2,7 | 89,0 ± 1,4 | não medido | 169,2 ± 1,6 | 200,6 ± 2,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
