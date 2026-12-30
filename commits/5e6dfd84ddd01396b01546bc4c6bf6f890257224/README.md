# Aprovado: 5e6dfd8

Validado no host da sessão em 2026-12-30T08:50:42.512Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 43 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 6188541: 2961 s |
| Comparação no Linux | ✅ passou | 2078 s |
| Comparação no Windows (Wine) | ✅ passou | 1390 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 53.840 | 23,1% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 64.936 | 34,2% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.144 | 61,9% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.096 | 61,4% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 64.584 | 22,4% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.120 | 22,1% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.240 | 22,9% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 76.976 | 80,3% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 35.104 | 38,4% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 72.136 | 31,6% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 33.912 | 35,2% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 51.408 | 50,3% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 19.904 | 20,6% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 29.344 | 41,1% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 74.661 | 125.920 | 68,7% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 15.664 | 26,3% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 61.872 | 45,2% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 35.072 | 39,6% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 100.912 | 55,1% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 35.168 | 38,4% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 39.448 | 54,9% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 52.912 | 34,2% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 62.446 | 46,9% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 16.450 | 78,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 15.938 | 72,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 62.880 | 35,0% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 14.466 | 88,4% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 14.506 | 77,1% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 75.564 | 91,7% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 34.690 | 73,7% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 70.396 | 36,1% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 34.300 | 81,1% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 27.648 | 50.418 | 82,4% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 17.892 | 66,4% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 30.592 | 81,1% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 71.680 | 125.368 | 74,9% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 15.800 | 81,5% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 64.150 | 74,0% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 34.348 | 76,5% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 98.534 | 64,5% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 34.690 | 73,7% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 37.288 | 69,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 38ad16b26783. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 454,4 ± 5,8 | 148,5 ± 2,4 | 1.368,2 ± 135,7 | 204,9 ± 5,9 | 208,6 ± 3,0 |
| bodies | 564,5 ± 7,6 | 139,3 ± 2,7 | 305,5 ± 7,7 | 147,1 ± 2,9 | 153,0 ± 2,3 |
| bodies-struct | 720,8 ± 11,5 | 139,6 ± 1,6 | 329,5 ± 7,0 | 157,6 ± 2,2 | 164,0 ± 3,1 |
| calculator | 112,2 ± 3,1 | 84,7 ± 1,4 | 376,3 ± 10,6 | 130,5 ± 2,2 | 137,1 ± 2,1 |
| compile-100k | não medido | não medido | não medido | 730,4 ± 8,1 | não medido |
| crc32c | 4.855,1 ± 37,6 | 757,4 ± 9,2 | 3.015,4 ± 41,1 | 851,7 ± 10,4 | 853,0 ± 7,1 |
| crc32c-raw | 766,8 ± 9,3 | 226,7 ± 2,8 | 443,4 ± 8,9 | 243,0 ± 3,9 | 243,5 ± 2,5 |
| csv-sum | 117,7 ± 0,8 | 104,8 ± 1,0 | 491,1 ± 15,0 | 135,3 ± 2,2 | 141,1 ± 2,1 |
| exit-zero | 3,5 ± 0,5 | 3,3 ± 0,3 | 60,1 ± 2,1 | 2,7 ± 0,4 | 3,9 ± 0,5 |
| fibonacci | 146,3 ± 1,5 | 75,4 ± 0,7 | 355,2 ± 3,4 | 134,6 ± 1,1 | 134,6 ± 1,4 |
| graph-coloring | 218,9 ± 4,1 | 121,0 ± 1,9 | 1.246,1 ± 17,5 | 343,0 ± 11,9 | 362,8 ± 7,6 |
| grep | 68,3 ± 0,8 | 42,7 ± 0,6 | 245,8 ± 5,4 | 63,9 ± 0,8 | 66,5 ± 1,0 |
| json-reader | 315,4 ± 5,6 | 236,1 ± 3,9 | 534,3 ± 16,5 | 388,3 ± 8,9 | 396,3 ± 8,5 |
| life | 342,2 ± 4,4 | 121,3 ± 2,0 | 431,6 ± 5,7 | 184,7 ± 2,5 | 186,4 ± 1,7 |
| lzw | 396,2 ± 7,9 | 179,8 ± 3,7 | 1.370,7 ± 29,0 | 674,4 ± 8,6 | 677,9 ± 12,1 |
| matmul | 82,9 ± 1,9 | 34,0 ± 0,5 | 131,5 ± 3,1 | 34,7 ± 0,5 | 37,1 ± 0,6 |
| matmul-f32 | 2.380,0 ± 28,3 | 174,5 ± 6,6 | 3.298,4 ± 32,2 | 426,7 ± 7,2 | 428,4 ± 10,2 |
| merge-sort | 232,5 ± 2,1 | 107,3 ± 1,2 | 512,3 ± 11,6 | 234,3 ± 3,3 | 234,3 ± 2,6 |
| parser-tables | 200,0 ± 2,8 | 135,7 ± 3,6 | 1.106,2 ± 32,7 | 442,9 ± 9,1 | 468,9 ± 14,0 |
| particles | 508,9 ± 5,4 | 136,4 ± 2,0 | 913,0 ± 68,8 | 162,6 ± 2,1 | 167,9 ± 2,6 |
| primes | 389,5 ± 41,8 | 199,0 ± 10,6 | 320,8 ± 8,3 | 215,5 ± 11,0 | 212,6 ± 9,8 |
| sat-solver | 1.024,9 ± 7,6 | 526,1 ± 6,3 | 1.724,2 ± 23,2 | 1.134,3 ± 9,5 | 1.137,4 ± 9,2 |
| search-tree | 485,5 ± 7,0 | 349,2 ± 6,3 | 709,9 ± 18,3 | 450,0 ± 11,8 | 451,2 ± 7,7 |
| spatial-index | 319,7 ± 3,6 | 245,7 ± 5,8 | 1.186,7 ± 37,5 | 560,5 ± 21,6 | 582,0 ± 13,4 |
| text-columns | 24,3 ± 0,3 | 18,0 ± 0,4 | 163,6 ± 3,6 | 40,3 ± 0,6 | 42,7 ± 0,7 |
| word-count | 139,0 ± 1,9 | 77,3 ± 1,3 | 605,0 ± 10,9 | 172,2 ± 5,5 | 175,7 ± 5,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 30e433f5eb5b. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 487,1 ± 13,8 | 189,5 ± 5,6 | não medido | 249,4 ± 11,4 | 294,1 ± 11,3 |
| bodies | 595,8 ± 4,5 | 174,2 ± 4,6 | não medido | 187,1 ± 3,0 | 238,2 ± 3,6 |
| bodies-struct | 760,1 ± 5,7 | 173,4 ± 1,9 | não medido | 192,0 ± 2,5 | 239,8 ± 2,7 |
| calculator | 309,9 ± 4,0 | 285,3 ± 2,1 | não medido | 156,2 ± 2,4 | 204,2 ± 3,0 |
| compile-100k | não medido | não medido | não medido | 914,5 ± 14,7 | não medido |
| crc32c | 4.688,3 ± 18,4 | 763,7 ± 3,6 | não medido | 761,6 ± 4,1 | 795,2 ± 7,0 |
| crc32c-raw | 869,8 ± 8,1 | 277,3 ± 2,7 | não medido | 271,2 ± 4,2 | 315,7 ± 5,6 |
| csv-sum | 314,1 ± 1,9 | 330,7 ± 3,7 | não medido | 165,1 ± 2,4 | 211,0 ± 4,8 |
| exit-zero | 35,4 ± 0,6 | 35,6 ± 0,6 | não medido | 33,7 ± 0,7 | 73,3 ± 0,9 |
| fibonacci | 187,6 ± 1,5 | 104,2 ± 1,2 | não medido | 162,5 ± 1,8 | 202,3 ± 2,2 |
| graph-coloring | 253,5 ± 5,4 | 158,8 ± 3,6 | não medido | 388,4 ± 6,7 | 446,0 ± 12,8 |
| grep | 101,4 ± 0,8 | 81,7 ± 1,1 | não medido | 94,6 ± 0,5 | 133,8 ± 1,4 |
| json-reader | 618,5 ± 10,4 | 533,5 ± 12,3 | não medido | 433,6 ± 9,9 | 483,0 ± 7,3 |
| life | 384,7 ± 0,8 | 153,7 ± 0,5 | não medido | 212,1 ± 0,5 | 252,9 ± 1,1 |
| lzw | 426,7 ± 8,6 | 218,6 ± 3,3 | não medido | 685,8 ± 10,9 | 730,9 ± 13,8 |
| matmul | 112,4 ± 1,4 | 65,2 ± 1,0 | não medido | 65,6 ± 0,7 | 106,1 ± 1,0 |
| matmul-f32 | 2.377,1 ± 24,7 | 199,5 ± 6,4 | não medido | 440,4 ± 6,4 | 482,2 ± 9,4 |
| merge-sort | 335,5 ± 0,8 | 221,0 ± 0,6 | não medido | 253,2 ± 2,1 | 292,4 ± 1,9 |
| parser-tables | 336,7 ± 2,1 | 290,8 ± 0,7 | não medido | 463,5 ± 3,5 | 525,7 ± 4,6 |
| particles | 497,8 ± 0,8 | 163,5 ± 0,5 | não medido | 189,0 ± 0,6 | 229,8 ± 1,0 |
| primes | 446,5 ± 31,2 | 249,5 ± 10,2 | não medido | 256,3 ± 9,8 | 295,4 ± 10,3 |
| sat-solver | 1.055,6 ± 8,2 | 554,6 ± 4,6 | não medido | 1.159,6 ± 19,4 | 1.205,2 ± 13,9 |
| search-tree | 556,4 ± 14,9 | 469,4 ± 13,1 | não medido | 461,8 ± 17,0 | 508,0 ± 11,8 |
| spatial-index | 416,8 ± 6,7 | 330,7 ± 6,0 | não medido | 623,4 ± 14,7 | 674,7 ± 18,1 |
| text-columns | 81,2 ± 1,1 | 75,4 ± 1,3 | não medido | 74,2 ± 1,8 | 115,5 ± 2,1 |
| word-count | 168,1 ± 1,9 | 123,5 ± 1,6 | não medido | 212,1 ± 3,9 | 254,8 ± 3,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
