# Aprovado: 6d6c7a0

Validado no host da sessão em 2026-12-30T19:32:19.850Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 46 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 7171194: 2715 s |
| Comparação no Linux | ✅ passou | 1954 s |
| Comparação no Windows (Wine) | ✅ passou | 1271 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 33.624 | 14,2% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 53.888 | 23,2% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 64.976 | 34,3% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.192 | 62,2% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.144 | 61,8% |  |
| Linux | crc32c-raw | tempo do binário, em vezes o C -O0 | medidas anteriores | 0,62 | 0,79 | 28,0% |  |
| Linux | crc32c-raw | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,62 | 0,80 | 27,6% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 64.632 | 22,5% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.168 | 22,5% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.288 | 23,3% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 77.096 | 80,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 35.144 | 38,6% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 72.176 | 31,7% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 33.960 | 35,4% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 51.528 | 50,7% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 19.952 | 20,8% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 33.488 | 61,0% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 74.661 | 126.032 | 68,8% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 15.712 | 26,7% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 66.088 | 55,1% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 35.120 | 39,8% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 101.032 | 55,2% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 35.208 | 38,5% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 39.496 | 55,0% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 53.478 | 35,6% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 63.014 | 48,3% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 16.506 | 79,1% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 16.506 | 79,1% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 63.446 | 36,2% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 14.520 | 89,1% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 14.560 | 77,7% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 76.228 | 93,4% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 35.768 | 79,1% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 70.450 | 36,2% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 34.866 | 84,0% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 27.648 | 51.082 | 84,8% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 17.946 | 66,9% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 31.160 | 84,4% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 71.680 | 125.520 | 75,1% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 15.854 | 82,1% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 64.302 | 74,4% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 34.916 | 79,5% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 99.198 | 65,6% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 35.768 | 79,1% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 37.342 | 69,6% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 5ed0253f7e90. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 353,7 ± 44,0 | 160,3 ± 18,3 | 1.453,6 ± 192,6 | 201,0 ± 24,9 | 224,9 ± 29,0 |
| bodies | 435,1 ± 58,4 | 122,8 ± 15,7 | 231,2 ± 13,8 | 119,7 ± 19,8 | 125,1 ± 8,3 |
| bodies-struct | 546,0 ± 44,2 | 119,3 ± 13,6 | 261,2 ± 7,0 | 129,8 ± 15,2 | 138,1 ± 17,7 |
| calculator | 117,7 ± 17,5 | 96,2 ± 16,6 | 304,4 ± 28,8 | 118,9 ± 22,2 | 137,8 ± 18,9 |
| compile-100k | não medido | não medido | não medido | 884,8 ± 89,8 | não medido |
| crc32c | 4.066,5 ± 161,0 | 853,5 ± 39,2 | 3.083,6 ± 97,2 | 745,9 ± 17,9 | 752,8 ± 21,6 |
| crc32c-raw | 272,0 ± 23,4 | 217,1 ± 7,4 | 404,5 ± 10,2 | 214,5 ± 3,4 | 216,5 ± 4,4 |
| csv-sum | 98,4 ± 6,2 | 93,1 ± 8,4 | 454,8 ± 13,2 | 130,6 ± 3,0 | 143,9 ± 20,7 |
| exit-zero | 3,2 ± 0,3 | 3,2 ± 0,2 | 53,3 ± 2,5 | 3,0 ± 0,3 | 4,1 ± 0,3 |
| fibonacci | 144,8 ± 7,4 | 71,6 ± 4,7 | 310,3 ± 10,5 | 113,0 ± 2,2 | 115,6 ± 5,8 |
| graph-coloring | 213,0 ± 25,6 | 117,8 ± 6,7 | 1.055,3 ± 32,4 | 310,1 ± 37,5 | 335,4 ± 38,7 |
| grep | 64,6 ± 5,2 | 43,0 ± 9,6 | 239,5 ± 9,3 | 61,0 ± 3,1 | 68,0 ± 8,0 |
| json-reader | 295,0 ± 58,5 | 220,8 ± 46,1 | 458,7 ± 26,0 | 417,7 ± 32,6 | 460,8 ± 49,2 |
| life | 253,6 ± 46,6 | 130,4 ± 13,5 | 440,2 ± 12,2 | 182,6 ± 26,1 | 175,2 ± 25,2 |
| lzw | 299,7 ± 23,8 | 205,6 ± 15,1 | 1.463,1 ± 35,0 | 642,8 ± 39,2 | 676,4 ± 62,0 |
| matmul | 80,0 ± 7,0 | 22,5 ± 2,2 | 131,4 ± 13,8 | 25,4 ± 3,8 | 26,9 ± 4,1 |
| matmul-f32 | 2.165,4 ± 190,8 | 252,6 ± 19,9 | 3.080,4 ± 338,2 | 560,5 ± 74,1 | 559,9 ± 94,6 |
| merge-sort | 225,7 ± 22,6 | 121,8 ± 5,8 | 528,0 ± 30,8 | 224,3 ± 16,0 | 246,1 ± 21,6 |
| parser-tables | 170,6 ± 31,6 | 122,2 ± 24,4 | 1.026,6 ± 44,0 | 393,7 ± 21,5 | 428,4 ± 43,9 |
| particles | 402,4 ± 49,2 | 165,9 ± 26,4 | 676,9 ± 29,3 | 170,6 ± 19,3 | 182,4 ± 38,7 |
| primes | 219,0 ± 15,8 | 143,8 ± 9,0 | 251,6 ± 13,9 | 142,6 ± 9,5 | 148,3 ± 12,5 |
| sat-solver | 832,5 ± 108,2 | 552,3 ± 50,1 | 1.814,5 ± 93,6 | 1.072,4 ± 60,7 | 1.038,1 ± 135,7 |
| search-tree | 335,2 ± 16,4 | 348,4 ± 18,4 | 661,0 ± 17,8 | 388,6 ± 9,2 | 403,4 ± 20,0 |
| spatial-index | 274,2 ± 19,9 | 247,4 ± 25,7 | 1.123,7 ± 78,0 | 514,9 ± 28,9 | 567,1 ± 68,2 |
| text-columns | 27,5 ± 3,5 | 18,7 ± 2,5 | 156,7 ± 8,9 | 40,5 ± 5,8 | 44,6 ± 7,3 |
| word-count | 133,9 ± 5,6 | 81,8 ± 9,0 | 684,0 ± 30,3 | 186,8 ± 20,9 | 200,8 ± 26,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 a2833ab420f7. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 351,9 ± 15,5 | 172,0 ± 7,4 | não medido | 216,6 ± 7,3 | 260,7 ± 10,1 |
| bodies | 448,2 ± 22,3 | 136,4 ± 15,1 | não medido | 143,0 ± 13,0 | 193,9 ± 12,6 |
| bodies-struct | 574,5 ± 48,7 | 141,7 ± 5,9 | não medido | 156,9 ± 10,7 | 203,3 ± 18,7 |
| calculator | 257,0 ± 11,6 | 248,1 ± 12,4 | não medido | 136,2 ± 9,9 | 187,3 ± 12,0 |
| compile-100k | não medido | não medido | não medido | 985,0 ± 46,0 | não medido |
| crc32c | 4.086,6 ± 188,8 | 841,2 ± 22,1 | não medido | 764,2 ± 10,3 | 815,9 ± 21,8 |
| crc32c-raw | 318,0 ± 37,3 | 245,3 ± 4,6 | não medido | 244,1 ± 4,3 | 285,1 ± 7,0 |
| csv-sum | 271,1 ± 11,5 | 270,2 ± 3,7 | não medido | 158,9 ± 3,8 | 201,7 ± 8,5 |
| exit-zero | 32,7 ± 1,1 | 32,5 ± 1,6 | não medido | 31,0 ± 1,0 | 68,5 ± 2,3 |
| fibonacci | 140,7 ± 3,0 | 88,8 ± 3,3 | não medido | 152,3 ± 2,8 | 189,5 ± 4,2 |
| graph-coloring | 224,0 ± 10,6 | 151,6 ± 6,5 | não medido | 328,1 ± 11,3 | 393,7 ± 19,6 |
| grep | 93,3 ± 3,2 | 83,2 ± 3,8 | não medido | 89,0 ± 4,4 | 128,3 ± 4,9 |
| json-reader | 538,7 ± 17,8 | 466,1 ± 6,2 | não medido | 448,4 ± 9,1 | 491,0 ± 17,4 |
| life | 295,3 ± 20,3 | 154,2 ± 13,7 | não medido | 198,4 ± 12,1 | 247,5 ± 10,8 |
| lzw | 344,7 ± 19,2 | 247,6 ± 13,7 | não medido | 703,8 ± 26,0 | 730,8 ± 26,9 |
| matmul | 105,3 ± 4,9 | 50,5 ± 2,6 | não medido | 50,3 ± 1,8 | 90,3 ± 4,1 |
| matmul-f32 | 1.919,0 ± 158,2 | 265,2 ± 16,9 | não medido | 522,5 ± 23,7 | 542,1 ± 52,4 |
| merge-sort | 287,1 ± 7,4 | 212,1 ± 3,2 | não medido | 246,8 ± 7,5 | 286,0 ± 5,7 |
| parser-tables | 304,9 ± 13,7 | 266,2 ± 8,6 | não medido | 415,8 ± 15,2 | 487,4 ± 33,7 |
| particles | 393,6 ± 27,6 | 170,8 ± 7,8 | não medido | 195,3 ± 21,4 | 236,9 ± 15,1 |
| primes | 233,0 ± 11,7 | 168,9 ± 7,4 | não medido | 169,1 ± 7,3 | 210,1 ± 6,4 |
| sat-solver | 826,7 ± 27,6 | 525,1 ± 22,2 | não medido | 1.051,2 ± 81,3 | 1.078,1 ± 47,5 |
| search-tree | 454,9 ± 18,4 | 488,4 ± 27,2 | não medido | 440,5 ± 17,9 | 478,1 ± 39,8 |
| spatial-index | 330,7 ± 8,6 | 311,8 ± 10,0 | não medido | 527,7 ± 24,5 | 585,3 ± 22,6 |
| text-columns | 72,7 ± 2,4 | 66,5 ± 4,5 | não medido | 70,8 ± 4,5 | 112,4 ± 4,7 |
| word-count | 157,9 ± 12,2 | 112,6 ± 9,3 | não medido | 217,6 ± 11,6 | 261,4 ± 11,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
