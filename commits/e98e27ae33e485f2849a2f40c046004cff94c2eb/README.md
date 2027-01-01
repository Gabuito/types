# Aprovado: e98e27a

Validado no host da sessão em 2027-01-01T07:42:44.196Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 44 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 15306279: 2373 s |
| Comparação no Linux | ✅ passou | 1840 s |
| Comparação no Windows (Wine) | ✅ passou | 1257 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.136 | 16,0% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 54.400 | 24,4% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 65.832 | 36,1% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.504 | 64,7% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.456 | 64,3% |  |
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
| Linux | parser-tables | bytes do binário | medidas anteriores | 78.757 | 130.984 | 66,3% |  |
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
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 28.160 | 53.266 | 89,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 18.162 | 68,9% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 32.040 | 89,6% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 73.216 | 127.704 | 74,4% |  |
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

Compilador: types com SHA-256 3d749ed4fdc6. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 351,0 ± 1,8 | 155,7 ± 1,3 | 980,4 ± 165,1 | 200,2 ± 1,4 | 202,6 ± 2,5 |
| bodies | 444,3 ± 1,8 | 115,0 ± 1,0 | 234,6 ± 2,1 | 123,8 ± 1,0 | 129,6 ± 1,3 |
| bodies-struct | 585,2 ± 4,3 | 126,0 ± 3,7 | 265,8 ± 3,8 | 136,8 ± 1,4 | 142,2 ± 1,1 |
| calculator | 104,1 ± 2,2 | 79,6 ± 0,7 | 280,1 ± 1,7 | 118,0 ± 1,2 | 126,0 ± 2,2 |
| compile-100k | não medido | não medido | não medido | 686,9 ± 19,4 | não medido |
| crc32c | 4.516,1 ± 95,1 | 897,7 ± 22,4 | 3.294,5 ± 68,7 | 806,8 ± 12,9 | 814,0 ± 18,2 |
| crc32c-raw | 364,9 ± 9,8 | 241,0 ± 7,1 | 410,7 ± 10,1 | 222,6 ± 6,1 | 225,2 ± 6,1 |
| csv-sum | 112,8 ± 0,4 | 107,5 ± 0,6 | 412,4 ± 4,4 | 127,9 ± 1,2 | 134,5 ± 1,9 |
| exit-zero | 2,3 ± 0,0 | 2,4 ± 0,1 | 46,9 ± 1,3 | 1,9 ± 0,1 | 3,1 ± 0,1 |
| fibonacci | 173,9 ± 0,6 | 83,0 ± 0,7 | 326,8 ± 2,9 | 147,5 ± 0,5 | 149,1 ± 1,0 |
| graph-coloring | 199,5 ± 2,7 | 122,2 ± 1,1 | 959,5 ± 13,4 | 282,8 ± 2,6 | 299,3 ± 2,7 |
| grep | 64,3 ± 0,8 | 44,6 ± 0,6 | 227,0 ± 2,0 | 58,1 ± 0,6 | 60,3 ± 0,9 |
| json-reader | 295,4 ± 3,3 | 216,9 ± 2,2 | 442,1 ± 10,3 | 349,1 ± 11,4 | 350,9 ± 13,1 |
| life | 242,7 ± 4,5 | 123,3 ± 1,8 | 418,2 ± 7,7 | 180,8 ± 4,0 | 185,7 ± 3,7 |
| lzw | 269,4 ± 3,2 | 178,7 ± 2,1 | 1.223,8 ± 11,4 | 612,3 ± 9,4 | 617,3 ± 6,1 |
| matmul | 78,5 ± 1,0 | 18,9 ± 0,5 | 113,8 ± 2,1 | 21,1 ± 0,3 | 23,8 ± 0,7 |
| matmul-f32 | 2.225,9 ± 26,7 | 172,8 ± 4,4 | 2.917,6 ± 29,4 | 460,3 ± 4,7 | 466,5 ± 4,1 |
| merge-sort | 226,8 ± 3,5 | 128,7 ± 3,4 | 497,7 ± 7,7 | 228,6 ± 2,2 | 230,0 ± 2,4 |
| parser-tables | 182,2 ± 1,4 | 132,9 ± 0,9 | 1.016,9 ± 15,1 | 418,1 ± 4,8 | 446,5 ± 6,2 |
| particles | 350,4 ± 1,9 | 143,3 ± 1,3 | 586,8 ± 5,3 | 155,6 ± 1,1 | 161,8 ± 1,3 |
| primes | 220,4 ± 3,4 | 105,3 ± 1,5 | 213,2 ± 3,9 | 117,7 ± 1,4 | 118,6 ± 1,5 |
| sat-solver | 871,3 ± 13,9 | 565,0 ± 8,2 | 1.630,7 ± 29,7 | 1.030,8 ± 11,4 | 1.042,1 ± 14,0 |
| search-tree | 253,3 ± 6,8 | 278,7 ± 4,3 | 486,1 ± 6,9 | 267,0 ± 6,5 | 269,8 ± 5,2 |
| spatial-index | 291,4 ± 2,6 | 250,4 ± 2,7 | 875,3 ± 7,8 | 420,1 ± 11,3 | 437,1 ± 8,1 |
| text-columns | 25,4 ± 0,8 | 19,2 ± 0,4 | 154,5 ± 4,7 | 44,5 ± 1,9 | 47,9 ± 1,6 |
| word-count | 144,2 ± 2,2 | 85,5 ± 1,8 | 618,2 ± 12,4 | 180,9 ± 7,8 | 185,4 ± 5,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 896d0fbf2fca. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 365,3 ± 3,9 | 175,5 ± 2,9 | não medido | 213,0 ± 2,5 | 245,0 ± 4,1 |
| bodies | 442,3 ± 8,7 | 133,6 ± 2,8 | não medido | 141,1 ± 3,0 | 174,2 ± 3,5 |
| bodies-struct | 572,0 ± 10,7 | 141,1 ± 3,0 | não medido | 150,9 ± 2,8 | 185,5 ± 4,2 |
| calculator | 274,9 ± 5,5 | 260,1 ± 5,0 | não medido | 136,4 ± 2,9 | 172,1 ± 4,3 |
| compile-100k | não medido | não medido | não medido | 847,4 ± 10,6 | não medido |
| crc32c | 4.501,6 ± 167,4 | 918,8 ± 33,6 | não medido | 821,7 ± 32,3 | 853,1 ± 31,8 |
| crc32c-raw | 433,2 ± 6,9 | 297,1 ± 3,2 | não medido | 264,0 ± 4,5 | 297,8 ± 6,3 |
| csv-sum | 303,3 ± 1,4 | 301,6 ± 1,3 | não medido | 158,5 ± 2,6 | 196,0 ± 2,9 |
| exit-zero | 26,8 ± 0,7 | 26,4 ± 0,4 | não medido | 25,3 ± 0,4 | 56,0 ± 1,5 |
| fibonacci | 170,9 ± 0,4 | 103,1 ± 0,8 | não medido | 171,5 ± 1,0 | 202,8 ± 1,4 |
| graph-coloring | 229,8 ± 1,9 | 149,7 ± 1,8 | não medido | 324,0 ± 3,1 | 370,6 ± 3,5 |
| grep | 94,9 ± 1,0 | 76,2 ± 0,8 | não medido | 83,9 ± 1,4 | 118,1 ± 1,5 |
| json-reader | 596,4 ± 3,7 | 512,8 ± 4,2 | não medido | 398,7 ± 7,7 | 438,8 ± 7,8 |
| life | 306,4 ± 2,5 | 162,1 ± 0,9 | não medido | 216,4 ± 2,2 | 249,4 ± 1,4 |
| lzw | 323,7 ± 46,5 | 227,8 ± 26,5 | não medido | 681,2 ± 86,3 | 713,7 ± 81,4 |
| matmul | 105,7 ± 0,6 | 43,8 ± 0,7 | não medido | 45,0 ± 0,5 | 77,3 ± 1,1 |
| matmul-f32 | 2.423,2 ± 19,6 | 195,9 ± 4,0 | não medido | 485,6 ± 5,2 | 520,9 ± 4,0 |
| merge-sort | 314,9 ± 2,4 | 233,4 ± 2,2 | não medido | 253,8 ± 2,4 | 285,5 ± 3,0 |
| parser-tables | 334,0 ± 2,9 | 294,1 ± 3,0 | não medido | 447,5 ± 5,8 | 504,9 ± 5,3 |
| particles | 378,1 ± 3,3 | 168,3 ± 2,2 | não medido | 182,5 ± 2,0 | 220,1 ± 3,8 |
| primes | 269,3 ± 8,4 | 150,3 ± 4,7 | não medido | 149,8 ± 5,1 | 186,0 ± 5,9 |
| sat-solver | 921,8 ± 27,6 | 597,4 ± 19,9 | não medido | 1.099,5 ± 50,0 | 1.135,9 ± 27,1 |
| search-tree | 322,3 ± 9,7 | 360,8 ± 9,9 | não medido | 299,4 ± 8,4 | 328,0 ± 6,3 |
| spatial-index | 341,7 ± 3,4 | 306,4 ± 4,6 | não medido | 417,5 ± 5,5 | 468,3 ± 6,1 |
| text-columns | 73,2 ± 0,6 | 65,7 ± 0,9 | não medido | 68,1 ± 0,6 | 100,4 ± 0,7 |
| word-count | 169,6 ± 1,1 | 116,6 ± 1,0 | não medido | 204,2 ± 1,8 | 236,1 ± 1,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
