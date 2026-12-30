# Aprovado: 61cb58d

Validado no host da sessão em 2026-12-30T00:39:39.599Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 40 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 6409048: 2186 s |
| Comparação no Linux | ✅ passou | 1759 s |
| Comparação no Windows (Wine) | ✅ passou | 1223 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.406 | 53.800 | 23,9% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 47.922 | 64.896 | 35,4% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.350 | 20.144 | 63,1% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.354 | 20.096 | 62,7% |  |
| Linux | crc32c-raw | tempo do binário, em vezes o C -O0 | medidas anteriores | 0,62 | 0,79 | 27,8% |  |
| Linux | crc32c-raw | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,62 | 0,82 | 31,4% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 48.223 | 64.544 | 33,8% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 118,00 | 37,2% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.353 | 15.128 | 22,5% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.435 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.353 | 15.248 | 23,4% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 41.638 | 76.952 | 84,8% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.180 | 35.064 | 39,3% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.259 | 72.088 | 32,9% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 33.872 | 62,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 51.368 | 73,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 19.904 | 61,2% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.754 | 29.304 | 41,2% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 125.872 | 83,9% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.350 | 15.664 | 26,8% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 61.832 | 63,7% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 35.032 | 68,5% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 63.877 | 96.840 | 51,6% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 35.128 | 38,2% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.282 | 39.408 | 55,9% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 37.888 | 52.856 | 39,5% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 41.472 | 62.392 | 50,4% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.704 | 15.938 | 83,1% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.704 | 15.938 | 83,1% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 45.568 | 62.824 | 37,9% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.168 | 14.466 | 101,8% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 14.506 | 102,4% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 74.484 | 104,9% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 18.944 | 34.634 | 82,8% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 50.176 | 70.340 | 40,2% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 17.920 | 34.244 | 91,1% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 50.362 | 100,7% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 17.892 | 83,9% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 15.872 | 30.538 | 92,4% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 124.288 | 92,7% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.192 | 15.800 | 92,9% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 34.816 | 63.582 | 82,6% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 17.920 | 34.294 | 91,4% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 57.856 | 97.966 | 69,3% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 18.944 | 34.634 | 82,8% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 20.992 | 37.232 | 77,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 91 de 91 verificações da Types passaram

Compilador: types com SHA-256 feea62a758c7. Referências em C e TypeScript: 81 de 81 passaram.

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
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| binary-heap | 321,5 ± 12,7 | 145,0 ± 4,2 | 1.180,2 ± 160,1 | 180,2 ± 6,9 | 187,4 ± 7,9 |
| bodies | 446,5 ± 53,5 | 105,5 ± 4,8 | 230,4 ± 16,7 | 126,8 ± 16,8 | 124,3 ± 11,8 |
| bodies-struct | 516,9 ± 17,1 | 111,5 ± 3,8 | 244,1 ± 6,1 | 121,1 ± 2,1 | 136,7 ± 15,5 |
| calculator | 98,5 ± 10,0 | 75,7 ± 7,7 | 281,4 ± 14,9 | 109,3 ± 6,5 | 117,1 ± 9,3 |
| crc32c | 3.968,5 ± 104,3 | 836,0 ± 8,3 | 3.052,2 ± 119,3 | 733,8 ± 5,9 | 735,4 ± 14,5 |
| crc32c-raw | 267,0 ± 11,8 | 214,4 ± 3,2 | 402,5 ± 11,9 | 210,2 ± 1,9 | 218,9 ± 9,5 |
| csv-sum | 105,4 ± 19,0 | 103,0 ± 11,2 | 475,8 ± 10,9 | 127,4 ± 5,8 | 145,0 ± 16,9 |
| exit-zero | 3,3 ± 0,3 | 3,3 ± 0,3 | 53,0 ± 5,2 | 3,1 ± 0,2 | 4,2 ± 0,2 |
| fibonacci | 146,6 ± 13,9 | 71,0 ± 2,4 | 309,5 ± 8,1 | 124,3 ± 0,9 | 133,0 ± 8,3 |
| graph-coloring | 185,0 ± 9,7 | 118,3 ± 16,4 | 1.033,9 ± 35,3 | 328,8 ± 14,5 | 341,6 ± 7,6 |
| grep | 65,3 ± 8,2 | 41,4 ± 3,6 | 237,3 ± 10,3 | 62,7 ± 2,0 | 65,4 ± 4,1 |
| json-reader | 267,4 ± 32,3 | 200,0 ± 32,3 | 426,3 ± 11,9 | 400,7 ± 22,9 | 410,0 ± 36,5 |
| life | 237,1 ± 20,6 | 120,6 ± 8,0 | 434,8 ± 7,9 | 166,0 ± 4,3 | 183,3 ± 20,4 |
| lzw | 289,3 ± 15,7 | 190,0 ± 17,7 | 1.395,0 ± 34,0 | 615,1 ± 35,3 | 635,5 ± 25,5 |
| matmul | 90,4 ± 10,4 | 24,5 ± 2,2 | 131,8 ± 13,9 | 28,6 ± 4,3 | 30,7 ± 3,3 |
| matmul-f32 | 1.787,0 ± 55,8 | 228,1 ± 15,4 | 2.672,7 ± 101,5 | 500,6 ± 29,2 | 527,3 ± 37,2 |
| merge-sort | 195,5 ± 6,7 | 111,5 ± 1,4 | 469,1 ± 12,1 | 198,4 ± 4,9 | 203,1 ± 2,4 |
| parser-tables | 159,2 ± 4,7 | 115,2 ± 2,5 | 866,0 ± 24,5 | 391,2 ± 10,8 | 411,2 ± 14,4 |
| particles | 331,3 ± 9,8 | 134,8 ± 6,0 | 631,8 ± 31,4 | 149,0 ± 6,8 | 159,1 ± 5,3 |
| primes | 197,0 ± 8,7 | 127,5 ± 7,2 | 228,5 ± 8,3 | 136,1 ± 7,5 | 138,0 ± 6,1 |
| sat-solver | 768,9 ± 7,2 | 496,3 ± 7,5 | 1.528,4 ± 20,6 | 942,7 ± 33,8 | 941,2 ± 28,6 |
| search-tree | 305,1 ± 10,5 | 324,4 ± 23,6 | 616,5 ± 21,9 | 365,2 ± 20,1 | 372,1 ± 14,0 |
| spatial-index | 264,5 ± 9,0 | 229,3 ± 5,3 | 953,5 ± 23,0 | 480,8 ± 26,9 | 475,1 ± 19,4 |
| text-columns | 22,1 ± 1,3 | 16,0 ± 0,5 | 137,2 ± 4,3 | 37,9 ± 1,5 | 41,9 ± 1,1 |
| word-count | 126,2 ± 3,5 | 76,1 ± 1,8 | 613,6 ± 5,0 | 171,7 ± 4,4 | 176,8 ± 3,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 91 de 91 verificações da Types passaram

Compilador: types com SHA-256 22741c15b7cf. Referências em C e TypeScript: 54 de 54 passaram.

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
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| binary-heap | 338,6 ± 4,0 | 167,7 ± 3,1 | não medido | 208,4 ± 4,8 | 245,3 ± 6,1 |
| bodies | 419,3 ± 6,9 | 127,7 ± 4,2 | não medido | 134,6 ± 4,2 | 175,7 ± 5,8 |
| bodies-struct | 534,5 ± 7,5 | 134,6 ± 3,4 | não medido | 144,7 ± 1,8 | 184,0 ± 4,9 |
| calculator | 250,2 ± 3,4 | 237,8 ± 3,6 | não medido | 126,0 ± 2,4 | 167,2 ± 5,8 |
| crc32c | 3.939,9 ± 72,6 | 826,4 ± 7,4 | não medido | 745,8 ± 13,9 | 789,7 ± 10,3 |
| crc32c-raw | 306,4 ± 6,4 | 240,8 ± 4,0 | não medido | 236,9 ± 6,9 | 275,2 ± 7,6 |
| csv-sum | 271,6 ± 10,5 | 271,2 ± 5,4 | não medido | 148,9 ± 4,9 | 192,1 ± 7,2 |
| exit-zero | 33,5 ± 2,0 | 32,9 ± 1,8 | não medido | 31,9 ± 1,5 | 70,8 ± 3,4 |
| fibonacci | 147,6 ± 5,2 | 93,7 ± 7,1 | não medido | 155,8 ± 3,7 | 196,1 ± 8,1 |
| graph-coloring | 223,6 ± 13,3 | 155,0 ± 10,7 | não medido | 372,4 ± 18,9 | 438,7 ± 25,3 |
| grep | 97,6 ± 4,5 | 84,1 ± 7,2 | não medido | 94,7 ± 5,1 | 137,1 ± 6,5 |
| json-reader | 550,4 ± 22,5 | 479,1 ± 19,3 | não medido | 427,0 ± 18,0 | 476,9 ± 20,2 |
| life | 279,6 ± 3,5 | 150,4 ± 3,6 | não medido | 197,0 ± 13,6 | 234,7 ± 10,6 |
| lzw | 331,6 ± 15,7 | 238,0 ± 9,6 | não medido | 654,1 ± 27,6 | 680,2 ± 30,0 |
| matmul | 103,1 ± 2,5 | 48,1 ± 2,9 | não medido | 47,1 ± 2,7 | 86,2 ± 4,0 |
| matmul-f32 | 1.869,7 ± 59,4 | 262,0 ± 11,1 | não medido | 549,5 ± 29,8 | 580,4 ± 32,0 |
| merge-sort | 289,5 ± 13,6 | 216,5 ± 6,9 | não medido | 242,5 ± 7,9 | 286,5 ± 10,1 |
| parser-tables | 320,9 ± 34,6 | 284,6 ± 16,9 | não medido | 475,0 ± 45,8 | 552,2 ± 22,3 |
| particles | 403,1 ± 50,1 | 183,4 ± 30,8 | não medido | 204,5 ± 29,9 | 261,4 ± 24,7 |
| primes | 233,4 ± 11,7 | 166,4 ± 9,2 | não medido | 167,7 ± 5,7 | 206,7 ± 7,3 |
| sat-solver | 840,1 ± 39,5 | 526,5 ± 18,7 | não medido | 1.065,2 ± 53,5 | 1.134,6 ± 106,8 |
| search-tree | 422,0 ± 20,8 | 446,4 ± 20,4 | não medido | 411,9 ± 11,7 | 445,8 ± 13,6 |
| spatial-index | 325,2 ± 4,0 | 300,7 ± 4,7 | não medido | 494,0 ± 18,8 | 546,8 ± 18,2 |
| text-columns | 75,7 ± 4,3 | 67,5 ± 4,1 | não medido | 70,7 ± 2,5 | 113,6 ± 5,5 |
| word-count | 157,5 ± 5,3 | 109,7 ± 3,8 | não medido | 210,0 ± 6,2 | 247,6 ± 6,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
