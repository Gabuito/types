# Aprovado: ed1d0cc

Validado no host da sessão em 2026-12-31T22:30:05.383Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 3 s |
| Testes das ferramentas | ✅ passou | 46 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 15539468: 3013 s |
| Comparação no Linux | ✅ passou | 1834 s |
| Comparação no Windows (Wine) | ✅ passou | 1175 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.136 | 16,0% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 54.400 | 24,4% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 65.832 | 36,1% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.504 | 64,7% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.456 | 64,3% |  |
| Linux | crc32c-raw | tempo do binário, em vezes o C -O0 | medidas anteriores | 0,62 | 0,79 | 27,4% |  |
| Linux | crc32c-raw | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,62 | 0,79 | 27,2% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 65.480 | 24,1% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 124,00 | 6,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.168 | 22,5% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.828 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.288 | 23,3% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 77.944 | 82,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.096 | 58,1% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.024 | 33,2% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 34.472 | 37,4% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 52.376 | 53,1% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.264 | 22,7% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.000 | 63,4% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 74.661 | 130.984 | 75,4% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.112 | 62,2% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 66.936 | 57,1% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 35.968 | 43,2% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 101.880 | 56,6% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.160 | 58,0% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 40.344 | 58,4% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 54.360 | 37,9% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 65.196 | 53,4% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 16.210 | 75,9% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 16.210 | 75,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 65.118 | 39,8% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.042 | 69,8% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 13.594 | 65,9% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 77.900 | 97,6% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 37.440 | 87,5% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 72.122 | 39,5% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 35.236 | 86,0% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 27.648 | 53.266 | 92,7% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 18.162 | 68,9% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 32.040 | 89,6% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 71.680 | 127.704 | 78,2% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 15.558 | 78,7% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 66.486 | 80,4% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 36.586 | 88,0% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 100.870 | 68,4% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 37.440 | 87,5% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 39.014 | 77,2% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 3879202a36ef. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 316,0 ± 12,3 | 145,5 ± 5,5 | 1.234,5 ± 211,4 | 182,8 ± 3,8 | 189,0 ± 9,2 |
| bodies | 407,5 ± 37,3 | 106,5 ± 14,1 | 220,6 ± 11,0 | 110,1 ± 4,8 | 116,9 ± 8,1 |
| bodies-struct | 525,1 ± 33,8 | 113,7 ± 6,6 | 243,9 ± 7,4 | 122,6 ± 7,2 | 127,4 ± 2,5 |
| calculator | 95,6 ± 4,0 | 75,6 ± 10,9 | 277,6 ± 14,5 | 108,5 ± 7,0 | 119,7 ± 16,6 |
| compile-100k | não medido | não medido | não medido | 708,8 ± 21,1 | não medido |
| crc32c | 3.911,4 ± 158,5 | 834,6 ± 3,7 | 2.961,6 ± 36,4 | 727,1 ± 8,8 | 732,3 ± 20,1 |
| crc32c-raw | 270,9 ± 19,2 | 215,0 ± 5,5 | 399,1 ± 8,5 | 212,7 ± 4,3 | 214,9 ± 3,2 |
| csv-sum | 109,2 ± 19,7 | 96,5 ± 10,9 | 469,6 ± 28,6 | 131,9 ± 4,9 | 155,2 ± 21,3 |
| exit-zero | 3,4 ± 0,3 | 3,3 ± 0,2 | 58,7 ± 3,6 | 3,2 ± 0,2 | 4,5 ± 0,2 |
| fibonacci | 150,5 ± 16,1 | 79,9 ± 9,8 | 308,5 ± 7,5 | 125,0 ± 2,5 | 131,0 ± 13,7 |
| graph-coloring | 190,3 ± 8,6 | 119,4 ± 12,5 | 1.038,7 ± 36,9 | 290,4 ± 19,2 | 334,1 ± 34,5 |
| grep | 61,3 ± 5,6 | 40,7 ± 9,7 | 238,1 ± 7,2 | 60,2 ± 2,7 | 63,5 ± 8,2 |
| json-reader | 252,8 ± 5,6 | 195,2 ± 34,0 | 423,9 ± 9,4 | 398,9 ± 10,6 | 410,3 ± 16,6 |
| life | 232,0 ± 10,5 | 122,4 ± 20,3 | 428,0 ± 8,2 | 164,4 ± 2,1 | 168,4 ± 10,6 |
| lzw | 275,3 ± 40,2 | 184,1 ± 18,9 | 1.306,9 ± 42,3 | 617,3 ± 37,1 | 619,1 ± 29,8 |
| matmul | 77,9 ± 12,1 | 19,9 ± 1,4 | 125,8 ± 7,8 | 21,4 ± 2,7 | 25,0 ± 5,1 |
| matmul-f32 | 1.816,8 ± 53,0 | 246,7 ± 27,7 | 2.625,4 ± 40,3 | 463,5 ± 23,5 | 475,9 ± 82,2 |
| merge-sort | 207,8 ± 25,9 | 115,4 ± 5,0 | 511,8 ± 18,9 | 220,5 ± 13,0 | 222,5 ± 25,3 |
| parser-tables | 167,6 ± 41,5 | 122,8 ± 29,3 | 1.017,5 ± 40,7 | 427,2 ± 12,1 | 485,5 ± 71,5 |
| particles | 340,2 ± 17,3 | 155,5 ± 38,7 | 663,4 ± 20,3 | 157,5 ± 12,3 | 168,4 ± 20,4 |
| primes | 197,2 ± 11,8 | 135,5 ± 8,6 | 237,9 ± 8,1 | 139,3 ± 6,1 | 144,4 ± 5,8 |
| sat-solver | 771,5 ± 5,6 | 499,8 ± 8,1 | 1.597,1 ± 36,8 | 977,9 ± 19,6 | 987,6 ± 15,7 |
| search-tree | 320,7 ± 17,5 | 329,9 ± 11,1 | 626,8 ± 15,6 | 361,7 ± 18,0 | 382,1 ± 27,8 |
| spatial-index | 264,8 ± 19,0 | 255,9 ± 28,8 | 990,0 ± 32,9 | 487,0 ± 15,5 | 504,9 ± 32,9 |
| text-columns | 22,2 ± 1,0 | 16,6 ± 0,3 | 139,3 ± 2,5 | 38,7 ± 0,6 | 41,8 ± 0,6 |
| word-count | 127,3 ± 2,8 | 77,2 ± 2,3 | 618,2 ± 7,1 | 176,5 ± 2,8 | 183,2 ± 4,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 4aab9768a14d. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 336,6 ± 2,5 | 167,2 ± 1,9 | não medido | 205,3 ± 3,1 | 242,2 ± 2,9 |
| bodies | 414,4 ± 4,0 | 127,1 ± 1,2 | não medido | 133,8 ± 1,9 | 173,8 ± 2,6 |
| bodies-struct | 532,2 ± 8,4 | 136,2 ± 3,5 | não medido | 145,4 ± 1,9 | 189,1 ± 2,5 |
| calculator | 252,3 ± 4,5 | 241,4 ± 3,0 | não medido | 128,0 ± 1,9 | 170,6 ± 4,2 |
| compile-100k | não medido | não medido | não medido | 851,4 ± 11,5 | não medido |
| crc32c | 3.869,9 ± 103,1 | 824,6 ± 11,3 | não medido | 745,8 ± 6,9 | 772,5 ± 18,1 |
| crc32c-raw | 309,4 ± 5,6 | 239,5 ± 4,4 | não medido | 234,1 ± 6,2 | 275,0 ± 6,4 |
| csv-sum | 265,6 ± 2,8 | 268,6 ± 2,4 | não medido | 156,1 ± 3,4 | 198,0 ± 3,5 |
| exit-zero | 31,4 ± 1,5 | 32,2 ± 1,8 | não medido | 30,5 ± 1,4 | 67,7 ± 3,2 |
| fibonacci | 142,4 ± 2,4 | 89,5 ± 2,9 | não medido | 151,7 ± 1,6 | 189,2 ± 4,0 |
| graph-coloring | 214,5 ± 4,6 | 143,0 ± 3,7 | não medido | 315,2 ± 10,7 | 371,8 ± 10,8 |
| grep | 92,0 ± 2,2 | 77,8 ± 2,7 | não medido | 86,2 ± 2,7 | 123,5 ± 3,8 |
| json-reader | 531,7 ± 17,2 | 458,2 ± 8,4 | não medido | 414,5 ± 11,6 | 472,9 ± 14,2 |
| life | 275,1 ± 4,0 | 144,5 ± 3,8 | não medido | 190,3 ± 3,1 | 224,8 ± 4,7 |
| lzw | 318,1 ± 5,6 | 223,5 ± 5,9 | não medido | 629,0 ± 8,3 | 663,2 ± 13,6 |
| matmul | 99,4 ± 1,5 | 44,6 ± 0,8 | não medido | 44,3 ± 1,0 | 78,7 ± 1,0 |
| matmul-f32 | 1.770,0 ± 52,3 | 251,5 ± 15,5 | não medido | 476,1 ± 16,5 | 507,8 ± 11,8 |
| merge-sort | 276,0 ± 3,8 | 205,9 ± 2,9 | não medido | 235,2 ± 3,8 | 269,3 ± 5,2 |
| parser-tables | 295,0 ± 4,2 | 258,7 ± 5,2 | não medido | 454,7 ± 9,1 | 512,9 ± 13,3 |
| particles | 357,3 ± 10,1 | 165,6 ± 6,0 | não medido | 177,0 ± 4,4 | 221,3 ± 6,1 |
| primes | 229,6 ± 6,7 | 160,0 ± 6,8 | não medido | 162,0 ± 5,6 | 205,2 ± 8,7 |
| sat-solver | 810,8 ± 12,2 | 519,0 ± 14,2 | não medido | 1.020,1 ± 27,0 | 1.063,7 ± 42,8 |
| search-tree | 431,0 ± 14,9 | 462,7 ± 14,9 | não medido | 415,5 ± 19,0 | 458,6 ± 32,5 |
| spatial-index | 332,1 ± 10,2 | 310,1 ± 6,6 | não medido | 513,4 ± 18,1 | 565,1 ± 16,7 |
| text-columns | 72,3 ± 2,9 | 65,3 ± 2,6 | não medido | 69,2 ± 3,5 | 111,1 ± 4,1 |
| word-count | 148,7 ± 3,5 | 104,5 ± 1,4 | não medido | 203,1 ± 2,8 | 240,4 ± 3,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
