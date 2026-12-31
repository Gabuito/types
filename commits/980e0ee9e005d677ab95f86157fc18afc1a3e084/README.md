# Aprovado: 980e0ee

Validado no host da sessão em 2026-12-31T14:36:27.329Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 34 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 9965070: 2063 s |
| Comparação no Linux | ✅ passou | 1455 s |
| Comparação no Windows (Wine) | ✅ passou | 988 s |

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
| binary-heap | 261,1 ± 1,5 | 117,4 ± 1,0 | 903,1 ± 110,8 | 149,7 ± 1,0 | 151,6 ± 0,9 |
| bodies | 327,8 ± 0,7 | 84,4 ± 0,3 | 179,0 ± 1,6 | 89,9 ± 0,4 | 94,6 ± 0,2 |
| bodies-struct | 424,6 ± 0,6 | 91,4 ± 0,6 | 197,9 ± 1,8 | 99,7 ± 0,2 | 104,5 ± 0,3 |
| calculator | 73,3 ± 0,4 | 56,7 ± 0,2 | 209,2 ± 3,0 | 81,3 ± 0,4 | 86,9 ± 0,3 |
| compile-100k | não medido | não medido | não medido | 571,4 ± 7,7 | não medido |
| crc32c | 3.281,1 ± 28,5 | 704,0 ± 1,5 | 2.486,1 ± 14,0 | 617,0 ± 2,5 | 619,3 ± 1,7 |
| crc32c-raw | 227,4 ± 11,0 | 183,0 ± 1,2 | 334,5 ± 3,6 | 180,6 ± 1,9 | 181,8 ± 0,8 |
| csv-sum | 80,0 ± 0,5 | 76,4 ± 0,4 | 362,5 ± 6,8 | 110,6 ± 1,6 | 116,6 ± 2,2 |
| exit-zero | 2,3 ± 0,1 | 2,2 ± 0,1 | 40,5 ± 0,9 | 1,9 ± 0,1 | 2,8 ± 0,1 |
| fibonacci | 118,2 ± 0,9 | 58,8 ± 0,4 | 252,0 ± 2,0 | 94,3 ± 0,6 | 95,3 ± 0,5 |
| graph-coloring | 151,0 ± 2,2 | 93,3 ± 1,5 | 866,2 ± 23,0 | 225,0 ± 6,2 | 235,5 ± 6,1 |
| grep | 50,2 ± 0,1 | 33,4 ± 0,2 | 186,1 ± 2,1 | 49,2 ± 0,7 | 51,2 ± 0,5 |
| json-reader | 214,6 ± 2,3 | 162,8 ± 1,3 | 363,0 ± 11,2 | 353,4 ± 5,2 | 361,6 ± 4,6 |
| life | 193,6 ± 1,1 | 97,4 ± 0,9 | 363,6 ± 3,9 | 138,9 ± 11,4 | 140,6 ± 0,6 |
| lzw | 217,9 ± 3,1 | 143,1 ± 1,7 | 1.066,2 ± 24,8 | 511,3 ± 8,0 | 507,6 ± 5,7 |
| matmul | 61,6 ± 0,4 | 16,4 ± 0,2 | 101,7 ± 1,6 | 16,4 ± 0,2 | 18,6 ± 0,2 |
| matmul-f32 | 1.480,2 ± 5,2 | 160,1 ± 4,1 | 2.211,5 ± 15,1 | 345,1 ± 2,7 | 345,9 ± 2,0 |
| merge-sort | 167,3 ± 2,6 | 95,3 ± 0,7 | 436,3 ± 8,5 | 180,4 ± 3,7 | 179,5 ± 3,5 |
| parser-tables | 135,3 ± 1,6 | 99,3 ± 1,2 | 827,6 ± 41,7 | 326,1 ± 8,1 | 348,9 ± 6,9 |
| particles | 266,3 ± 1,0 | 104,3 ± 1,0 | 483,9 ± 7,0 | 118,6 ± 1,1 | 122,5 ± 1,6 |
| primes | 150,3 ± 2,2 | 97,7 ± 1,0 | 179,2 ± 2,5 | 104,7 ± 1,1 | 105,9 ± 1,6 |
| sat-solver | 651,0 ± 3,3 | 420,0 ± 4,0 | 1.293,3 ± 29,2 | 803,1 ± 10,4 | 807,0 ± 8,0 |
| search-tree | 245,4 ± 22,0 | 256,9 ± 20,4 | 502,6 ± 43,5 | 280,4 ± 35,6 | 286,1 ± 33,2 |
| spatial-index | 217,4 ± 3,1 | 189,5 ± 3,3 | 791,7 ± 41,6 | 369,4 ± 30,6 | 372,9 ± 11,9 |
| text-columns | 18,3 ± 0,3 | 13,6 ± 0,1 | 117,7 ± 2,7 | 31,5 ± 0,5 | 33,8 ± 0,4 |
| word-count | 106,7 ± 0,8 | 64,4 ± 0,3 | 503,1 ± 8,8 | 144,6 ± 2,1 | 146,3 ± 1,3 |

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
| binary-heap | 286,6 ± 1,9 | 142,4 ± 0,9 | não medido | 175,1 ± 1,7 | 207,3 ± 2,4 |
| bodies | 353,9 ± 1,1 | 108,3 ± 0,6 | não medido | 114,2 ± 0,4 | 147,2 ± 0,7 |
| bodies-struct | 463,7 ± 3,8 | 116,8 ± 0,8 | não medido | 125,7 ± 0,9 | 161,9 ± 2,0 |
| calculator | 213,8 ± 1,9 | 205,6 ± 1,3 | não medido | 108,5 ± 1,5 | 144,9 ± 2,2 |
| compile-100k | não medido | não medido | não medido | 744,4 ± 9,9 | não medido |
| crc32c | 3.366,1 ± 13,0 | 702,4 ± 2,2 | não medido | 638,4 ± 1,6 | 669,5 ± 2,6 |
| crc32c-raw | 255,6 ± 2,0 | 204,5 ± 0,5 | não medido | 201,2 ± 0,7 | 232,0 ± 1,7 |
| csv-sum | 228,6 ± 2,2 | 229,2 ± 1,9 | não medido | 137,9 ± 2,3 | 174,5 ± 3,0 |
| exit-zero | 28,4 ± 0,8 | 28,1 ± 0,8 | não medido | 26,6 ± 0,4 | 58,6 ± 1,3 |
| fibonacci | 119,7 ± 1,0 | 75,8 ± 0,5 | não medido | 129,0 ± 0,5 | 159,1 ± 1,4 |
| graph-coloring | 177,6 ± 2,3 | 118,3 ± 1,3 | não medido | 251,5 ± 3,2 | 292,1 ± 2,2 |
| grep | 78,2 ± 0,9 | 67,5 ± 0,6 | não medido | 73,7 ± 0,8 | 104,1 ± 1,1 |
| json-reader | 441,5 ± 3,1 | 382,7 ± 3,0 | não medido | 369,6 ± 6,8 | 400,3 ± 10,2 |
| life | 234,8 ± 0,7 | 123,6 ± 0,6 | não medido | 162,1 ± 0,8 | 195,0 ± 1,4 |
| lzw | 274,8 ± 2,5 | 197,9 ± 2,9 | não medido | 549,7 ± 6,5 | 583,6 ± 6,5 |
| matmul | 87,7 ± 1,0 | 42,1 ± 0,7 | não medido | 41,2 ± 0,8 | 74,0 ± 1,6 |
| matmul-f32 | 1.515,0 ± 7,1 | 184,7 ± 5,0 | não medido | 372,3 ± 1,7 | 405,2 ± 1,8 |
| merge-sort | 233,5 ± 1,2 | 175,1 ± 0,8 | não medido | 195,4 ± 1,6 | 226,0 ± 1,4 |
| parser-tables | 252,9 ± 3,4 | 223,5 ± 1,8 | não medido | 361,5 ± 8,1 | 408,4 ± 7,0 |
| particles | 290,8 ± 1,1 | 130,7 ± 1,1 | não medido | 145,1 ± 1,4 | 180,3 ± 1,7 |
| primes | 180,4 ± 5,2 | 126,4 ± 2,5 | não medido | 132,1 ± 3,5 | 163,0 ± 3,2 |
| sat-solver | 679,8 ± 2,0 | 435,8 ± 3,9 | não medido | 825,8 ± 11,0 | 868,5 ± 9,4 |
| search-tree | 306,6 ± 8,9 | 352,7 ± 11,2 | não medido | 305,1 ± 11,5 | 338,4 ± 13,0 |
| spatial-index | 269,4 ± 2,4 | 248,1 ± 2,4 | não medido | 374,9 ± 10,7 | 420,9 ± 9,9 |
| text-columns | 60,3 ± 0,6 | 54,9 ± 0,9 | não medido | 56,9 ± 0,3 | 89,3 ± 1,7 |
| word-count | 128,9 ± 0,8 | 90,6 ± 1,3 | não medido | 169,6 ± 2,1 | 201,8 ± 1,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
