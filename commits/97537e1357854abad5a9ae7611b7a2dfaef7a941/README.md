# Aprovado: 97537e1

Validado no host da sessão em 2026-12-31T13:18:40.036Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 39 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 9917310: 2054 s |
| Comparação no Linux | ✅ passou | 1472 s |
| Comparação no Windows (Wine) | ✅ passou | 966 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 33.624 | 14,2% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 53.888 | 23,2% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 64.976 | 34,3% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.192 | 62,2% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.144 | 61,8% |  |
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

Compilador: types com SHA-256 2cbb4bef012a. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 261,6 ± 1,7 | 117,1 ± 1,0 | 874,6 ± 138,5 | 150,8 ± 1,3 | 152,6 ± 2,7 |
| bodies | 329,7 ± 1,5 | 85,0 ± 0,7 | 179,5 ± 2,7 | 90,3 ± 0,4 | 94,8 ± 0,3 |
| bodies-struct | 424,9 ± 0,9 | 90,9 ± 0,8 | 199,2 ± 1,5 | 100,1 ± 0,4 | 104,7 ± 0,3 |
| calculator | 73,7 ± 0,5 | 57,2 ± 0,3 | 216,7 ± 4,2 | 82,3 ± 1,0 | 87,2 ± 0,9 |
| compile-100k | não medido | não medido | não medido | 621,7 ± 19,2 | não medido |
| crc32c | 3.265,2 ± 11,7 | 700,1 ± 0,7 | 2.471,1 ± 2,9 | 613,4 ± 0,8 | 615,1 ± 0,8 |
| crc32c-raw | 219,2 ± 1,6 | 179,5 ± 1,1 | 327,7 ± 2,6 | 176,8 ± 1,1 | 177,7 ± 0,7 |
| csv-sum | 79,3 ± 0,5 | 75,5 ± 0,5 | 337,0 ± 6,3 | 102,0 ± 1,9 | 106,6 ± 1,5 |
| exit-zero | 2,0 ± 0,1 | 2,1 ± 0,1 | 37,9 ± 0,9 | 1,7 ± 0,1 | 2,4 ± 0,1 |
| fibonacci | 117,5 ± 0,2 | 58,3 ± 0,2 | 247,9 ± 1,8 | 93,3 ± 0,3 | 94,6 ± 0,3 |
| graph-coloring | 147,6 ± 0,8 | 91,1 ± 0,6 | 802,6 ± 18,6 | 218,7 ± 1,0 | 230,0 ± 1,8 |
| grep | 50,4 ± 0,3 | 33,4 ± 0,5 | 187,6 ± 4,8 | 49,1 ± 0,8 | 50,4 ± 0,5 |
| json-reader | 211,7 ± 1,0 | 161,7 ± 0,9 | 344,5 ± 9,8 | 315,8 ± 6,4 | 323,9 ± 8,5 |
| life | 192,8 ± 1,4 | 97,6 ± 1,2 | 348,6 ± 3,9 | 137,1 ± 1,0 | 139,1 ± 0,9 |
| lzw | 214,5 ± 1,2 | 142,1 ± 1,7 | 991,5 ± 15,3 | 481,1 ± 7,0 | 487,0 ± 4,3 |
| matmul | 61,8 ± 1,4 | 16,0 ± 0,3 | 99,0 ± 2,1 | 16,4 ± 0,8 | 18,2 ± 0,6 |
| matmul-f32 | 1.612,1 ± 114,0 | 159,9 ± 8,1 | 2.380,2 ± 97,5 | 369,9 ± 24,5 | 369,9 ± 21,5 |
| merge-sort | 164,1 ± 0,4 | 92,8 ± 0,4 | 377,9 ± 7,2 | 168,6 ± 0,5 | 169,9 ± 0,5 |
| parser-tables | 133,5 ± 1,0 | 97,3 ± 0,8 | 747,7 ± 28,7 | 306,8 ± 7,3 | 320,2 ± 5,8 |
| particles | 267,4 ± 3,0 | 105,4 ± 1,0 | 482,0 ± 6,9 | 119,2 ± 1,8 | 123,3 ± 2,4 |
| primes | 153,5 ± 3,6 | 98,7 ± 1,4 | 184,0 ± 3,0 | 105,6 ± 1,8 | 105,9 ± 1,6 |
| sat-solver | 660,4 ± 19,7 | 425,7 ± 15,4 | 1.451,3 ± 74,7 | 838,6 ± 91,6 | 840,0 ± 54,8 |
| search-tree | 259,2 ± 8,9 | 289,6 ± 12,0 | 561,1 ± 15,8 | 332,0 ± 15,5 | 338,9 ± 16,1 |
| spatial-index | 220,0 ± 2,1 | 193,7 ± 3,5 | 816,9 ± 35,6 | 394,6 ± 20,6 | 398,8 ± 21,6 |
| text-columns | 18,7 ± 0,3 | 13,9 ± 0,2 | 121,0 ± 2,6 | 32,5 ± 0,7 | 34,4 ± 0,6 |
| word-count | 107,5 ± 1,0 | 64,9 ± 0,4 | 505,9 ± 9,9 | 149,7 ± 4,1 | 152,7 ± 3,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 6bc3ab87c022. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 294,1 ± 3,6 | 144,8 ± 2,4 | não medido | 178,6 ± 1,5 | 213,1 ± 2,8 |
| bodies | 358,9 ± 2,1 | 110,8 ± 1,1 | não medido | 115,9 ± 0,7 | 151,4 ± 1,5 |
| bodies-struct | 457,6 ± 2,7 | 117,1 ± 1,1 | não medido | 125,6 ± 0,9 | 161,9 ± 1,7 |
| calculator | 211,4 ± 0,9 | 203,4 ± 1,1 | não medido | 107,7 ± 1,0 | 143,3 ± 1,3 |
| compile-100k | não medido | não medido | não medido | 695,3 ± 11,0 | não medido |
| crc32c | 3.369,3 ± 8,8 | 704,1 ± 2,2 | não medido | 640,9 ± 2,0 | 672,1 ± 2,6 |
| crc32c-raw | 254,2 ± 1,6 | 203,8 ± 0,8 | não medido | 200,8 ± 1,0 | 231,3 ± 1,4 |
| csv-sum | 223,0 ± 1,2 | 225,3 ± 0,5 | não medido | 129,4 ± 2,2 | 163,2 ± 3,4 |
| exit-zero | 27,0 ± 0,7 | 26,8 ± 0,6 | não medido | 26,0 ± 0,5 | 56,1 ± 0,7 |
| fibonacci | 119,0 ± 0,6 | 74,9 ± 0,6 | não medido | 128,4 ± 0,6 | 158,3 ± 0,9 |
| graph-coloring | 178,9 ± 2,2 | 119,3 ± 1,6 | não medido | 251,3 ± 2,2 | 291,8 ± 3,1 |
| grep | 76,8 ± 0,5 | 65,7 ± 0,4 | não medido | 72,0 ± 0,5 | 101,9 ± 0,9 |
| json-reader | 445,6 ± 2,8 | 385,6 ± 1,9 | não medido | 360,2 ± 5,4 | 393,2 ± 5,8 |
| life | 231,8 ± 0,6 | 121,6 ± 0,3 | não medido | 159,3 ± 0,6 | 190,4 ± 0,7 |
| lzw | 262,0 ± 3,3 | 187,2 ± 3,1 | não medido | 522,6 ± 6,5 | 552,7 ± 8,6 |
| matmul | 84,6 ± 0,4 | 39,7 ± 0,3 | não medido | 39,2 ± 0,3 | 69,4 ± 0,5 |
| matmul-f32 | 1.497,1 ± 3,8 | 174,5 ± 2,6 | não medido | 363,6 ± 1,5 | 396,2 ± 2,2 |
| merge-sort | 231,9 ± 0,4 | 173,6 ± 0,4 | não medido | 193,2 ± 0,6 | 222,0 ± 1,1 |
| parser-tables | 243,9 ± 0,8 | 214,8 ± 1,5 | não medido | 322,0 ± 2,9 | 371,7 ± 3,6 |
| particles | 286,8 ± 1,2 | 127,3 ± 0,6 | não medido | 141,1 ± 0,9 | 173,7 ± 1,2 |
| primes | 169,4 ± 2,9 | 118,1 ± 1,1 | não medido | 123,3 ± 0,7 | 153,6 ± 1,2 |
| sat-solver | 673,5 ± 1,9 | 430,8 ± 1,5 | não medido | 812,1 ± 6,8 | 848,8 ± 7,1 |
| search-tree | 285,7 ± 10,4 | 330,2 ± 8,2 | não medido | 281,2 ± 12,1 | 315,5 ± 9,2 |
| spatial-index | 267,0 ± 1,9 | 244,3 ± 2,6 | não medido | 369,2 ± 6,2 | 411,9 ± 7,3 |
| text-columns | 58,1 ± 0,3 | 53,1 ± 0,5 | não medido | 55,4 ± 0,6 | 86,3 ± 0,6 |
| word-count | 127,1 ± 0,6 | 88,5 ± 0,3 | não medido | 166,0 ± 1,5 | 196,9 ± 2,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
