# Aprovado: 2c84f37

Validado no host da sessão em 2027-01-02T13:10:04.431Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 43 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 2917619: 3030 s |
| Comparação no Linux | ✅ passou | 1904 s |
| Comparação no Windows (Wine) | ✅ passou | 1326 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.696 | 17,9% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 59.048 | 35,0% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 66.560 | 37,6% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.928 | 68,2% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.880 | 67,7% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 66.208 | 25,5% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 132,00 | 13,8% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.440 | 24,7% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.846 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.568 | 25,5% |  |
| Linux | graph-coloring | instruções | medidas anteriores | 1.646.578.753 | 1.707.462.474 | 3,7% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 82.920 | 94,2% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.832 | 61,0% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.760 | 34,6% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 39.128 | 56,0% |  |
| Linux | lzw | instruções | medidas anteriores | 3.995.144.467 | 4.227.908.225 | 5,8% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 57.360 | 67,7% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.688 | 25,3% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.560 | 66,1% |  |
| Linux | parser-tables | instruções | medidas anteriores | 2.772.138.509 | 2.888.283.055 | 4,2% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 78.757 | 131.584 | 67,1% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.536 | 65,6% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 67.696 | 58,9% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 40.800 | 62,4% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 102.632 | 57,7% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.888 | 60,9% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 41.080 | 61,3% |  |
| Windows (Wine) | binary-heap | bytes do binário | medidas anteriores | 30.672 | 34.764 | 13,3% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 57.460 | 45,7% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 68.570 | 61,4% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 17.612 | 91,1% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 17.612 | 91,1% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 68.492 | 47,0% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.312 | 73,3% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 14.376 | 75,5% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 82.856 | 110,2% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 40.302 | 101,8% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 75.496 | 46,0% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 38.336 | 102,4% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 28.160 | 58.222 | 106,8% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 19.052 | 77,2% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 35.140 | 108,0% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 73.216 | 133.576 | 82,4% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 16.960 | 94,9% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 70.372 | 90,9% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 39.960 | 105,4% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 104.756 | 74,9% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 40.302 | 101,8% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 42.900 | 94,9% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 a5f7db2986b0. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 353,5 ± 1,6 | 157,2 ± 1,7 | 1.017,8 ± 182,7 | 201,8 ± 2,2 | 204,6 ± 2,3 |
| bodies | 443,7 ± 2,6 | 115,6 ± 1,4 | 236,1 ± 2,4 | 123,2 ± 1,0 | 130,0 ± 2,0 |
| bodies-struct | 588,9 ± 5,0 | 126,0 ± 1,2 | 268,2 ± 3,2 | 137,3 ± 0,8 | 144,1 ± 1,4 |
| calculator | 105,9 ± 0,7 | 81,1 ± 0,7 | 291,8 ± 2,5 | 119,1 ± 0,8 | 126,1 ± 1,1 |
| compile-100k | não medido | não medido | não medido | 739,3 ± 5,9 | não medido |
| crc32c | 4.579,0 ± 24,0 | 924,0 ± 3,1 | 3.365,6 ± 18,2 | 820,7 ± 5,1 | 823,9 ± 2,3 |
| crc32c-raw | 389,7 ± 5,7 | 255,0 ± 3,3 | 436,8 ± 9,6 | 235,3 ± 1,2 | 237,8 ± 1,7 |
| csv-sum | 115,8 ± 2,6 | 109,9 ± 1,3 | 451,8 ± 12,1 | 133,2 ± 2,2 | 139,3 ± 1,4 |
| exit-zero | 2,9 ± 0,1 | 2,7 ± 0,2 | 50,9 ± 1,6 | 2,4 ± 0,2 | 3,5 ± 0,1 |
| fibonacci | 174,2 ± 1,2 | 87,3 ± 2,6 | 335,7 ± 2,3 | 153,3 ± 3,4 | 154,8 ± 2,9 |
| graph-coloring | 207,8 ± 4,2 | 126,7 ± 2,4 | 1.092,9 ± 36,8 | 304,2 ± 9,5 | 319,9 ± 7,3 |
| grep | 66,8 ± 1,3 | 47,2 ± 1,4 | 243,1 ± 3,1 | 60,6 ± 1,8 | 63,2 ± 1,5 |
| json-reader | 299,0 ± 1,8 | 220,7 ± 2,5 | 474,5 ± 8,0 | 395,3 ± 3,2 | 401,5 ± 3,4 |
| life | 256,9 ± 1,7 | 130,4 ± 1,2 | 452,5 ± 5,5 | 195,9 ± 1,1 | 198,7 ± 1,0 |
| lzw | 275,8 ± 1,9 | 183,4 ± 1,3 | 1.263,0 ± 15,4 | 640,6 ± 5,8 | 643,9 ± 5,5 |
| matmul | 81,9 ± 0,9 | 19,8 ± 0,4 | 121,2 ± 2,4 | 22,3 ± 0,5 | 25,3 ± 0,5 |
| matmul-f32 | 2.243,0 ± 18,8 | 175,8 ± 6,7 | 2.947,3 ± 11,2 | 464,7 ± 2,7 | 467,6 ± 1,8 |
| merge-sort | 224,5 ± 1,5 | 126,5 ± 1,3 | 495,9 ± 7,2 | 228,4 ± 1,9 | 229,5 ± 2,9 |
| parser-tables | 180,5 ± 2,2 | 132,2 ± 1,5 | 1.011,7 ± 18,1 | 444,6 ± 4,2 | 472,4 ± 5,6 |
| particles | 348,2 ± 2,7 | 143,1 ± 1,6 | 589,0 ± 6,5 | 155,1 ± 0,6 | 161,7 ± 2,1 |
| primes | 226,2 ± 2,2 | 106,9 ± 1,2 | 216,7 ± 2,2 | 119,5 ± 1,2 | 121,1 ± 0,9 |
| sat-solver | 883,3 ± 8,8 | 575,2 ± 4,4 | 1.658,1 ± 28,4 | 1.048,5 ± 5,4 | 1.063,4 ± 6,5 |
| search-tree | 273,2 ± 6,3 | 301,5 ± 5,4 | 537,0 ± 9,6 | 304,1 ± 6,1 | 308,1 ± 7,4 |
| spatial-index | 290,8 ± 1,7 | 250,1 ± 2,4 | 879,9 ± 13,4 | 420,9 ± 5,1 | 437,7 ± 5,5 |
| text-columns | 28,3 ± 2,0 | 20,2 ± 0,9 | 159,4 ± 5,8 | 46,6 ± 2,5 | 48,4 ± 1,5 |
| word-count | 145,9 ± 1,0 | 86,8 ± 1,0 | 626,4 ± 11,9 | 179,3 ± 1,6 | 183,4 ± 2,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 d5488950a3e0. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 391,7 ± 4,2 | 194,9 ± 4,7 | não medido | 235,3 ± 5,4 | 270,1 ± 6,6 |
| bodies | 476,0 ± 4,4 | 143,1 ± 1,7 | não medido | 151,6 ± 1,9 | 190,9 ± 3,0 |
| bodies-struct | 607,7 ± 5,2 | 151,1 ± 1,8 | não medido | 161,5 ± 1,8 | 200,4 ± 2,6 |
| calculator | 293,1 ± 3,0 | 279,7 ± 2,2 | não medido | 146,2 ± 1,7 | 187,5 ± 3,1 |
| compile-100k | não medido | não medido | não medido | 957,3 ± 16,2 | não medido |
| crc32c | 4.692,6 ± 19,2 | 947,9 ± 3,2 | não medido | 849,7 ± 5,8 | 887,7 ± 4,7 |
| crc32c-raw | 416,1 ± 3,9 | 294,1 ± 3,2 | não medido | 263,3 ± 2,5 | 299,5 ± 3,8 |
| csv-sum | 308,1 ± 3,2 | 304,7 ± 2,2 | não medido | 161,0 ± 2,7 | 200,2 ± 3,3 |
| exit-zero | 30,3 ± 0,9 | 30,8 ± 0,8 | não medido | 29,7 ± 0,9 | 63,9 ± 1,2 |
| fibonacci | 173,4 ± 1,7 | 105,3 ± 1,3 | não medido | 175,4 ± 1,7 | 209,7 ± 2,3 |
| graph-coloring | 233,8 ± 3,3 | 154,0 ± 2,4 | não medido | 336,2 ± 4,5 | 385,2 ± 4,5 |
| grep | 97,5 ± 1,6 | 78,1 ± 1,6 | não medido | 85,4 ± 2,2 | 120,3 ± 2,6 |
| json-reader | 609,2 ± 4,6 | 522,6 ± 5,1 | não medido | 424,8 ± 5,4 | 465,2 ± 5,8 |
| life | 322,5 ± 9,6 | 176,8 ± 4,4 | não medido | 227,2 ± 4,8 | 281,7 ± 9,2 |
| lzw | 324,6 ± 2,9 | 231,5 ± 3,7 | não medido | 685,3 ± 8,7 | 725,6 ± 11,7 |
| matmul | 118,8 ± 3,6 | 54,9 ± 2,8 | não medido | 56,0 ± 2,8 | 98,8 ± 4,3 |
| matmul-f32 | 2.520,4 ± 55,3 | 215,8 ± 5,3 | não medido | 536,3 ± 88,4 | 574,0 ± 17,7 |
| merge-sort | 334,1 ± 9,1 | 249,1 ± 10,1 | não medido | 273,7 ± 5,0 | 315,7 ± 6,7 |
| parser-tables | 349,3 ± 7,0 | 302,0 ± 4,5 | não medido | 494,2 ± 10,3 | 556,5 ± 8,9 |
| particles | 387,9 ± 2,9 | 176,1 ± 2,9 | não medido | 187,9 ± 3,2 | 232,8 ± 5,4 |
| primes | 263,9 ± 3,4 | 147,5 ± 2,0 | não medido | 148,1 ± 2,1 | 184,9 ± 3,5 |
| sat-solver | 914,8 ± 6,9 | 591,6 ± 3,2 | não medido | 1.075,2 ± 7,8 | 1.118,7 ± 9,0 |
| search-tree | 355,4 ± 6,4 | 393,4 ± 5,0 | não medido | 334,8 ± 6,1 | 371,6 ± 5,5 |
| spatial-index | 363,1 ± 6,7 | 324,0 ± 6,4 | não medido | 468,2 ± 15,4 | 522,2 ± 12,0 |
| text-columns | 84,0 ± 3,4 | 74,0 ± 2,7 | não medido | 75,4 ± 3,9 | 118,8 ± 4,7 |
| word-count | 175,3 ± 2,5 | 123,2 ± 2,6 | não medido | 217,8 ± 4,8 | 256,8 ± 4,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
