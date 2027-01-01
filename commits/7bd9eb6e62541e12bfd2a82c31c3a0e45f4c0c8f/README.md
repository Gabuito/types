# Aprovado: 7bd9eb6

Validado no host da sessão em 2027-01-01T03:36:23.166Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 33 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 8116715: 1920 s |
| Comparação no Linux | ✅ passou | 1393 s |
| Comparação no Windows (Wine) | ✅ passou | 960 s |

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
| binary-heap | 259,0 ± 1,3 | 115,6 ± 0,7 | 838,6 ± 69,0 | 149,5 ± 0,9 | 151,1 ± 1,1 |
| bodies | 326,7 ± 1,0 | 83,9 ± 0,4 | 174,1 ± 1,9 | 89,4 ± 0,2 | 93,9 ± 0,1 |
| bodies-struct | 418,7 ± 4,0 | 89,6 ± 0,8 | 192,5 ± 2,3 | 98,7 ± 1,0 | 103,5 ± 1,2 |
| calculator | 71,5 ± 1,0 | 55,0 ± 0,3 | 200,4 ± 3,3 | 78,4 ± 1,5 | 84,2 ± 1,5 |
| compile-100k | não medido | não medido | não medido | 577,0 ± 6,2 | não medido |
| crc32c | 3.229,0 ± 51,8 | 695,4 ± 7,6 | 2.455,6 ± 31,7 | 601,6 ± 6,1 | 604,5 ± 6,3 |
| crc32c-raw | 217,0 ± 1,5 | 178,6 ± 1,0 | 320,9 ± 2,0 | 174,8 ± 0,5 | 176,3 ± 0,9 |
| csv-sum | 79,1 ± 0,6 | 75,4 ± 0,6 | 325,1 ± 7,7 | 98,1 ± 3,2 | 103,4 ± 2,9 |
| exit-zero | 2,2 ± 0,1 | 2,2 ± 0,0 | 38,8 ± 0,9 | 1,9 ± 0,1 | 2,7 ± 0,1 |
| fibonacci | 117,6 ± 0,4 | 58,2 ± 0,2 | 248,2 ± 1,3 | 103,3 ± 0,3 | 104,6 ± 0,3 |
| graph-coloring | 146,6 ± 1,0 | 91,0 ± 0,8 | 799,8 ± 14,8 | 218,5 ± 2,1 | 230,1 ± 1,9 |
| grep | 49,6 ± 0,2 | 33,0 ± 0,2 | 179,8 ± 2,0 | 47,9 ± 0,3 | 49,8 ± 0,4 |
| json-reader | 210,0 ± 1,5 | 159,2 ± 1,3 | 336,5 ± 4,0 | 323,0 ± 6,3 | 326,3 ± 9,4 |
| life | 191,5 ± 0,6 | 96,1 ± 0,3 | 345,7 ± 2,6 | 136,0 ± 0,3 | 138,4 ± 0,7 |
| lzw | 212,7 ± 1,2 | 140,9 ± 1,2 | 998,4 ± 8,2 | 483,3 ± 3,2 | 491,5 ± 6,3 |
| matmul | 60,2 ± 0,2 | 15,6 ± 0,2 | 93,7 ± 1,1 | 15,8 ± 0,1 | 17,9 ± 0,2 |
| matmul-f32 | 1.466,2 ± 13,7 | 150,6 ± 4,8 | 2.173,3 ± 19,9 | 339,6 ± 6,4 | 341,3 ± 3,7 |
| merge-sort | 162,9 ± 1,2 | 92,3 ± 0,6 | 367,5 ± 8,3 | 167,9 ± 0,8 | 169,6 ± 1,3 |
| parser-tables | 132,4 ± 0,8 | 96,1 ± 0,6 | 689,6 ± 13,9 | 327,4 ± 5,3 | 342,0 ± 4,4 |
| particles | 265,3 ± 1,3 | 104,0 ± 0,7 | 470,2 ± 8,0 | 117,9 ± 1,1 | 127,3 ± 2,1 |
| primes | 142,8 ± 1,8 | 93,2 ± 1,3 | 174,1 ± 1,5 | 101,2 ± 1,0 | 102,0 ± 1,6 |
| sat-solver | 649,0 ± 4,3 | 418,5 ± 0,9 | 1.240,0 ± 11,6 | 788,3 ± 4,5 | 800,9 ± 6,5 |
| search-tree | 225,1 ± 12,2 | 254,1 ± 10,1 | 493,9 ± 30,1 | 287,4 ± 30,6 | 289,3 ± 23,8 |
| spatial-index | 210,7 ± 1,1 | 183,6 ± 1,0 | 701,8 ± 13,5 | 336,4 ± 5,0 | 349,2 ± 6,2 |
| text-columns | 18,1 ± 0,2 | 13,3 ± 0,1 | 111,8 ± 1,1 | 32,1 ± 0,3 | 34,5 ± 0,4 |
| word-count | 106,6 ± 0,6 | 64,0 ± 0,3 | 506,5 ± 6,0 | 146,0 ± 2,9 | 149,0 ± 2,3 |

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
| binary-heap | 278,9 ± 1,5 | 138,5 ± 0,6 | não medido | 171,5 ± 1,2 | 201,5 ± 1,4 |
| bodies | 347,5 ± 1,8 | 107,5 ± 0,5 | não medido | 113,4 ± 0,6 | 145,7 ± 0,8 |
| bodies-struct | 448,9 ± 2,1 | 113,8 ± 0,5 | não medido | 122,5 ± 0,3 | 155,3 ± 0,8 |
| calculator | 209,3 ± 0,7 | 199,8 ± 0,6 | não medido | 104,8 ± 0,6 | 139,0 ± 1,4 |
| compile-100k | não medido | não medido | não medido | 721,4 ± 9,6 | não medido |
| crc32c | 3.323,5 ± 21,2 | 696,8 ± 4,6 | não medido | 628,0 ± 3,2 | 658,7 ± 4,6 |
| crc32c-raw | 251,8 ± 3,9 | 202,4 ± 2,6 | não medido | 198,1 ± 2,6 | 227,2 ± 1,6 |
| csv-sum | 220,4 ± 1,0 | 222,3 ± 0,7 | não medido | 124,8 ± 1,4 | 157,1 ± 1,4 |
| exit-zero | 25,7 ± 0,4 | 25,7 ± 0,2 | não medido | 24,6 ± 0,4 | 53,5 ± 0,6 |
| fibonacci | 117,4 ± 0,6 | 74,1 ± 0,7 | não medido | 126,1 ± 0,6 | 155,8 ± 0,8 |
| graph-coloring | 173,0 ± 0,7 | 115,5 ± 0,9 | não medido | 244,8 ± 1,7 | 285,1 ± 1,9 |
| grep | 76,0 ± 0,5 | 65,3 ± 0,6 | não medido | 71,0 ± 0,5 | 100,3 ± 1,0 |
| json-reader | 443,3 ± 2,4 | 382,3 ± 1,8 | não medido | 349,6 ± 21,0 | 381,0 ± 20,2 |
| life | 232,2 ± 0,5 | 122,3 ± 0,4 | não medido | 159,5 ± 0,7 | 190,8 ± 0,8 |
| lzw | 261,3 ± 1,9 | 186,2 ± 1,3 | não medido | 520,6 ± 4,7 | 552,3 ± 5,5 |
| matmul | 84,2 ± 0,3 | 39,1 ± 0,4 | não medido | 38,8 ± 0,3 | 68,5 ± 0,6 |
| matmul-f32 | 1.501,7 ± 3,9 | 178,9 ± 4,7 | não medido | 367,0 ± 2,7 | 396,8 ± 2,9 |
| merge-sort | 228,5 ± 3,1 | 172,2 ± 2,5 | não medido | 191,9 ± 2,1 | 219,5 ± 2,7 |
| parser-tables | 244,4 ± 2,6 | 215,9 ± 2,3 | não medido | 360,7 ± 20,6 | 408,6 ± 20,3 |
| particles | 287,5 ± 1,4 | 128,1 ± 0,7 | não medido | 141,5 ± 0,7 | 174,4 ± 1,1 |
| primes | 170,5 ± 2,3 | 120,4 ± 2,4 | não medido | 125,9 ± 2,0 | 155,3 ± 1,6 |
| sat-solver | 673,6 ± 2,3 | 431,7 ± 1,8 | não medido | 814,5 ± 5,8 | 851,8 ± 6,9 |
| search-tree | 288,6 ± 6,9 | 332,8 ± 8,8 | não medido | 278,4 ± 12,1 | 306,7 ± 10,8 |
| spatial-index | 265,8 ± 2,2 | 243,3 ± 2,1 | não medido | 363,7 ± 7,2 | 406,8 ± 5,6 |
| text-columns | 58,1 ± 0,5 | 52,5 ± 0,4 | não medido | 55,6 ± 0,3 | 85,9 ± 0,8 |
| word-count | 126,7 ± 0,3 | 88,7 ± 0,7 | não medido | 172,8 ± 2,8 | 203,0 ± 2,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
