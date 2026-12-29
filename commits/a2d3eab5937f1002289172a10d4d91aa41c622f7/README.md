# Aprovado: a2d3eab

Validado no host da sessão em 2026-12-29T10:40:35.771Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 45 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 10671082: 2425 s |
| Comparação no Linux | ✅ passou | 2105 s |
| Comparação no Windows (Wine) | ✅ passou | 1432 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.406 | 53.800 | 23,9% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 47.922 | 64.896 | 35,4% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.350 | 20.144 | 63,1% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.354 | 20.096 | 62,7% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 48.223 | 64.544 | 33,8% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 118,00 | 37,2% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.353 | 15.120 | 22,4% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,05 | 1,35 | 29,3% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.435 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.353 | 15.240 | 23,4% |  |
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

Compilador: types com SHA-256 632f605b014f. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 421,9 ± 4,0 | 140,8 ± 1,0 | 1.169,3 ± 40,4 | 184,7 ± 1,3 | 188,5 ± 1,7 |
| bodies | 533,2 ± 1,1 | 130,8 ± 0,8 | 279,8 ± 3,9 | 137,8 ± 0,7 | 143,8 ± 0,6 |
| bodies-struct | 690,5 ± 0,6 | 133,1 ± 0,5 | 310,2 ± 2,9 | 149,9 ± 0,3 | 156,2 ± 0,3 |
| calculator | 103,6 ± 0,5 | 77,6 ± 1,0 | 320,9 ± 4,0 | 112,2 ± 1,1 | 118,8 ± 1,2 |
| crc32c | 4.635,5 ± 7,2 | 734,9 ± 2,0 | 2.868,1 ± 6,0 | 823,5 ± 2,2 | 825,8 ± 1,8 |
| crc32c-raw | 745,8 ± 5,1 | 222,9 ± 2,0 | 429,3 ± 3,4 | 239,6 ± 1,7 | 241,0 ± 1,4 |
| csv-sum | 113,8 ± 0,4 | 102,0 ± 0,5 | 457,9 ± 4,4 | 129,9 ± 1,2 | 137,8 ± 1,5 |
| exit-zero | 2,6 ± 0,1 | 2,7 ± 0,1 | 54,9 ± 1,0 | 2,1 ± 0,1 | 3,5 ± 0,1 |
| fibonacci | 139,0 ± 0,2 | 71,8 ± 0,3 | 336,2 ± 2,0 | 127,4 ± 0,3 | 129,2 ± 0,4 |
| graph-coloring | 209,2 ± 2,0 | 117,0 ± 1,4 | 1.174,8 ± 23,5 | 357,8 ± 7,8 | 372,2 ± 8,2 |
| grep | 68,9 ± 0,9 | 43,1 ± 0,6 | 253,7 ± 3,1 | 68,2 ± 0,7 | 71,1 ± 0,9 |
| json-reader | 325,2 ± 9,3 | 248,0 ± 7,5 | 537,5 ± 28,8 | 416,2 ± 11,0 | 421,9 ± 11,5 |
| life | 345,1 ± 6,9 | 122,7 ± 1,6 | 441,1 ± 12,0 | 167,0 ± 3,0 | 170,1 ± 3,9 |
| lzw | 394,7 ± 10,1 | 183,9 ± 3,6 | 1.453,4 ± 59,7 | 699,9 ± 27,2 | 706,2 ± 14,0 |
| matmul | 89,6 ± 2,8 | 36,1 ± 0,6 | 151,5 ± 3,2 | 38,5 ± 0,6 | 41,8 ± 0,5 |
| matmul-f32 | 2.464,1 ± 100,1 | 187,3 ± 10,8 | 3.479,3 ± 120,0 | 698,3 ± 22,2 | 701,4 ± 19,5 |
| merge-sort | 238,8 ± 4,2 | 112,7 ± 1,8 | 570,1 ± 9,0 | 242,2 ± 3,0 | 243,5 ± 3,8 |
| parser-tables | 221,8 ± 2,8 | 156,1 ± 3,5 | 1.217,5 ± 36,9 | 509,1 ± 9,7 | 539,3 ± 8,9 |
| particles | 545,8 ± 22,5 | 147,0 ± 5,1 | 1.241,1 ± 114,1 | 181,4 ± 4,1 | 186,8 ± 5,4 |
| primes | 532,3 ± 13,2 | 282,4 ± 8,8 | 419,2 ± 13,6 | 293,5 ± 11,8 | 293,2 ± 11,5 |
| sat-solver | 1.047,7 ± 20,1 | 529,8 ± 11,0 | 1.798,5 ± 46,3 | 1.161,3 ± 25,3 | 1.189,8 ± 26,0 |
| search-tree | 478,2 ± 16,2 | 338,1 ± 14,7 | 707,7 ± 30,4 | 446,3 ± 16,0 | 447,0 ± 12,1 |
| spatial-index | 326,5 ± 6,9 | 255,5 ± 7,7 | 1.266,4 ± 44,9 | 594,0 ± 16,5 | 617,1 ± 20,5 |
| text-columns | 24,3 ± 0,2 | 17,8 ± 0,2 | 167,1 ± 2,7 | 41,8 ± 0,6 | 45,1 ± 0,6 |
| word-count | 139,5 ± 0,6 | 78,3 ± 0,3 | 647,4 ± 3,0 | 189,5 ± 2,5 | 193,6 ± 1,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 91 de 91 verificações da Types passaram

Compilador: types com SHA-256 6eb5c1487999. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 449,1 ± 12,4 | 175,9 ± 3,5 | não medido | 219,4 ± 3,5 | 260,0 ± 5,9 |
| bodies | 566,0 ± 6,1 | 162,1 ± 0,8 | não medido | 175,2 ± 1,5 | 217,7 ± 2,6 |
| bodies-struct | 740,4 ± 14,0 | 165,9 ± 4,4 | não medido | 184,2 ± 4,0 | 227,6 ± 4,6 |
| calculator | 315,0 ± 6,9 | 288,9 ± 4,2 | não medido | 155,6 ± 3,0 | 201,9 ± 5,4 |
| crc32c | 4.736,3 ± 28,6 | 775,1 ± 7,0 | não medido | 777,5 ± 8,9 | 821,2 ± 8,4 |
| crc32c-raw | 885,6 ± 9,7 | 284,8 ± 3,1 | não medido | 277,1 ± 3,4 | 316,4 ± 6,8 |
| csv-sum | 322,1 ± 4,4 | 336,4 ± 7,0 | não medido | 178,1 ± 4,4 | 226,3 ± 3,8 |
| exit-zero | 35,8 ± 0,9 | 35,9 ± 1,3 | não medido | 33,8 ± 0,8 | 73,7 ± 2,2 |
| fibonacci | 186,1 ± 1,5 | 102,4 ± 0,8 | não medido | 160,3 ± 1,7 | 201,8 ± 2,1 |
| graph-coloring | 251,8 ± 4,7 | 159,4 ± 3,3 | não medido | 429,5 ± 12,7 | 482,4 ± 16,8 |
| grep | 101,2 ± 1,2 | 82,0 ± 1,3 | não medido | 99,7 ± 1,4 | 139,2 ± 1,3 |
| json-reader | 642,9 ± 17,1 | 542,9 ± 13,7 | não medido | 452,0 ± 12,1 | 497,6 ± 14,9 |
| life | 402,2 ± 5,7 | 163,7 ± 3,6 | não medido | 204,9 ± 3,3 | 251,2 ± 5,6 |
| lzw | 462,4 ± 23,7 | 239,1 ± 9,7 | não medido | 759,1 ± 18,5 | 805,9 ± 17,4 |
| matmul | 114,7 ± 2,5 | 66,3 ± 1,6 | não medido | 67,1 ± 1,6 | 109,0 ± 1,3 |
| matmul-f32 | 2.443,7 ± 41,9 | 217,2 ± 10,9 | não medido | 551,5 ± 17,2 | 604,5 ± 13,0 |
| merge-sort | 353,8 ± 9,2 | 232,8 ± 5,1 | não medido | 272,6 ± 7,4 | 316,0 ± 10,8 |
| parser-tables | 406,7 ± 7,3 | 354,7 ± 5,9 | não medido | 574,0 ± 11,5 | 653,4 ± 14,8 |
| particles | 530,6 ± 10,9 | 181,3 ± 4,5 | não medido | 213,2 ± 6,7 | 257,3 ± 9,0 |
| primes | 484,9 ± 20,8 | 280,5 ± 12,3 | não medido | 278,6 ± 14,3 | 318,0 ± 12,5 |
| sat-solver | 1.074,5 ± 12,4 | 558,3 ± 7,9 | não medido | 1.179,0 ± 29,9 | 1.232,5 ± 32,5 |
| search-tree | 573,0 ± 20,8 | 475,2 ± 21,7 | não medido | 476,6 ± 27,9 | 516,8 ± 21,0 |
| spatial-index | 456,1 ± 8,2 | 372,7 ± 8,7 | não medido | 746,2 ± 23,0 | 818,2 ± 19,4 |
| text-columns | 87,5 ± 1,8 | 81,3 ± 2,2 | não medido | 84,6 ± 3,0 | 131,9 ± 4,4 |
| word-count | 179,5 ± 3,7 | 132,0 ± 3,5 | não medido | 246,3 ± 5,9 | 289,7 ± 7,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
