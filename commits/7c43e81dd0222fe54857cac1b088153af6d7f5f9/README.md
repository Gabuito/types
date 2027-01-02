# Aprovado: 7c43e81

Validado no host da sessão em 2027-01-02T07:38:36.584Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 40 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 8143848: 2791 s |
| Comparação no Linux | ✅ passou | 1969 s |
| Comparação no Windows (Wine) | ✅ passou | 1364 s |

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
| Linux | graph-coloring | instruções | medidas anteriores | 1.646.578.753 | 1.707.462.794 | 3,7% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 82.920 | 94,2% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.832 | 61,0% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.760 | 34,6% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 39.128 | 56,0% |  |
| Linux | lzw | instruções | medidas anteriores | 3.995.144.467 | 4.227.933.061 | 5,8% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 57.360 | 67,7% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.688 | 25,3% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.560 | 66,1% |  |
| Linux | parser-tables | instruções | medidas anteriores | 2.772.138.509 | 2.883.424.995 | 4,0% |  |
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

Compilador: types com SHA-256 35cb5cb4b25d. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 354,2 ± 2,9 | 158,3 ± 1,4 | 1.024,8 ± 188,8 | 202,6 ± 2,0 | 204,7 ± 2,4 |
| bodies | 441,2 ± 3,2 | 114,4 ± 1,1 | 235,2 ± 2,6 | 123,8 ± 1,3 | 128,9 ± 0,8 |
| bodies-struct | 584,1 ± 5,1 | 125,2 ± 1,1 | 266,0 ± 1,4 | 136,7 ± 1,1 | 143,3 ± 1,6 |
| calculator | 105,6 ± 1,1 | 81,2 ± 1,5 | 290,2 ± 5,0 | 119,0 ± 1,1 | 126,1 ± 1,0 |
| compile-100k | não medido | não medido | não medido | 731,6 ± 16,3 | não medido |
| crc32c | 4.597,0 ± 17,9 | 924,4 ± 2,7 | 3.373,9 ± 6,8 | 822,8 ± 2,2 | 823,5 ± 2,9 |
| crc32c-raw | 389,8 ± 3,7 | 256,4 ± 3,1 | 437,1 ± 5,6 | 235,4 ± 2,1 | 238,7 ± 4,5 |
| csv-sum | 116,8 ± 2,9 | 111,1 ± 3,0 | 444,8 ± 11,5 | 133,3 ± 1,7 | 139,3 ± 2,0 |
| exit-zero | 2,6 ± 0,1 | 2,6 ± 0,1 | 49,8 ± 1,1 | 2,2 ± 0,2 | 3,3 ± 0,1 |
| fibonacci | 173,5 ± 1,7 | 84,2 ± 1,4 | 334,2 ± 5,6 | 150,5 ± 0,9 | 153,1 ± 1,1 |
| graph-coloring | 201,0 ± 3,3 | 123,7 ± 2,6 | 1.021,3 ± 21,7 | 297,6 ± 4,5 | 309,7 ± 4,7 |
| grep | 65,2 ± 1,0 | 45,9 ± 0,9 | 241,2 ± 5,8 | 59,2 ± 1,0 | 61,8 ± 2,4 |
| json-reader | 309,4 ± 23,3 | 231,1 ± 11,6 | 522,1 ± 22,6 | 396,9 ± 9,0 | 403,5 ± 9,8 |
| life | 290,6 ± 48,8 | 141,5 ± 8,1 | 498,8 ± 15,2 | 211,9 ± 17,5 | 216,8 ± 33,0 |
| lzw | 295,8 ± 9,6 | 193,9 ± 9,0 | 1.426,0 ± 59,1 | 701,2 ± 22,9 | 716,4 ± 84,1 |
| matmul | 86,4 ± 6,1 | 21,6 ± 1,7 | 127,8 ± 3,4 | 24,4 ± 2,1 | 27,7 ± 2,0 |
| matmul-f32 | 2.287,2 ± 38,0 | 179,1 ± 12,3 | 3.010,2 ± 51,3 | 469,5 ± 6,0 | 473,7 ± 7,1 |
| merge-sort | 227,8 ± 4,6 | 129,5 ± 5,5 | 515,2 ± 11,9 | 234,8 ± 4,2 | 238,2 ± 6,5 |
| parser-tables | 185,7 ± 10,3 | 138,5 ± 5,7 | 1.144,9 ± 78,9 | 460,2 ± 13,0 | 489,2 ± 18,3 |
| particles | 353,4 ± 2,2 | 145,7 ± 2,4 | 607,5 ± 6,6 | 161,9 ± 4,1 | 166,4 ± 3,6 |
| primes | 227,8 ± 3,4 | 110,4 ± 3,7 | 222,7 ± 2,4 | 122,8 ± 2,8 | 125,6 ± 3,0 |
| sat-solver | 892,1 ± 10,3 | 581,4 ± 8,1 | 1.754,5 ± 53,0 | 1.062,2 ± 8,7 | 1.077,3 ± 11,5 |
| search-tree | 294,9 ± 8,2 | 321,9 ± 5,4 | 584,7 ± 18,4 | 340,2 ± 6,4 | 341,3 ± 6,1 |
| spatial-index | 292,9 ± 3,4 | 252,1 ± 2,2 | 915,3 ± 13,5 | 437,6 ± 5,6 | 456,4 ± 7,4 |
| text-columns | 25,2 ± 0,4 | 19,2 ± 0,5 | 153,6 ± 2,6 | 44,0 ± 0,5 | 47,3 ± 0,9 |
| word-count | 146,1 ± 1,4 | 86,5 ± 0,7 | 629,2 ± 10,4 | 179,6 ± 1,9 | 184,0 ± 1,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 62499e27391c. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 391,0 ± 3,9 | 193,2 ± 2,6 | não medido | 230,8 ± 4,0 | 272,5 ± 4,9 |
| bodies | 478,4 ± 7,9 | 145,0 ± 4,3 | não medido | 153,9 ± 4,2 | 195,9 ± 8,2 |
| bodies-struct | 635,1 ± 13,7 | 162,0 ± 3,1 | não medido | 172,7 ± 4,3 | 222,3 ± 5,1 |
| calculator | 304,9 ± 8,4 | 290,9 ± 6,2 | não medido | 153,6 ± 3,1 | 198,6 ± 5,9 |
| compile-100k | não medido | não medido | não medido | 995,2 ± 31,7 | não medido |
| crc32c | 4.706,2 ± 15,0 | 952,1 ± 5,3 | não medido | 851,3 ± 4,1 | 890,3 ± 4,5 |
| crc32c-raw | 418,1 ± 5,2 | 295,4 ± 2,7 | não medido | 267,4 ± 2,0 | 305,9 ± 4,6 |
| csv-sum | 307,7 ± 4,2 | 306,7 ± 3,7 | não medido | 162,8 ± 2,1 | 205,2 ± 3,7 |
| exit-zero | 32,9 ± 1,9 | 31,9 ± 2,3 | não medido | 31,3 ± 1,6 | 69,3 ± 2,7 |
| fibonacci | 178,8 ± 2,9 | 110,4 ± 1,5 | não medido | 180,6 ± 2,5 | 219,4 ± 2,9 |
| graph-coloring | 234,1 ± 2,9 | 153,3 ± 1,5 | não medido | 334,0 ± 3,0 | 386,7 ± 4,0 |
| grep | 98,8 ± 1,5 | 78,9 ± 1,2 | não medido | 86,9 ± 1,6 | 125,3 ± 1,9 |
| json-reader | 607,6 ± 4,8 | 524,8 ± 6,4 | não medido | 425,2 ± 2,6 | 467,2 ± 4,2 |
| life | 313,4 ± 3,8 | 169,2 ± 3,2 | não medido | 222,2 ± 3,1 | 262,7 ± 5,3 |
| lzw | 333,2 ± 4,9 | 238,8 ± 7,1 | não medido | 718,7 ± 16,5 | 752,0 ± 22,5 |
| matmul | 125,0 ± 6,1 | 60,1 ± 3,3 | não medido | 63,7 ± 4,4 | 111,6 ± 5,4 |
| matmul-f32 | 2.514,8 ± 53,2 | 212,1 ± 9,3 | não medido | 519,1 ± 84,1 | 582,2 ± 57,1 |
| merge-sort | 336,2 ± 18,6 | 266,2 ± 28,4 | não medido | 273,1 ± 25,0 | 321,2 ± 8,8 |
| parser-tables | 363,5 ± 10,1 | 316,5 ± 8,7 | não medido | 514,5 ± 10,1 | 586,0 ± 26,8 |
| particles | 404,7 ± 19,9 | 188,0 ± 5,7 | não medido | 200,5 ± 45,8 | 252,0 ± 21,4 |
| primes | 267,7 ± 3,5 | 155,1 ± 3,4 | não medido | 156,7 ± 2,7 | 201,5 ± 4,0 |
| sat-solver | 932,2 ± 9,7 | 598,7 ± 4,5 | não medido | 1.095,6 ± 17,8 | 1.149,6 ± 18,5 |
| search-tree | 383,3 ± 11,3 | 420,0 ± 11,1 | não medido | 359,3 ± 11,8 | 411,8 ± 15,2 |
| spatial-index | 360,7 ± 7,6 | 323,4 ± 9,4 | não medido | 468,9 ± 12,2 | 528,8 ± 14,2 |
| text-columns | 86,7 ± 4,4 | 76,0 ± 3,3 | não medido | 78,5 ± 2,7 | 122,0 ± 2,8 |
| word-count | 179,8 ± 3,3 | 129,5 ± 4,2 | não medido | 220,1 ± 5,5 | 261,3 ± 5,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
