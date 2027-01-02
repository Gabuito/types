# Aprovado: 47a9645

Validado no host da sessão em 2027-01-02T10:46:44.985Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 37 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 4696420: 2993 s |
| Comparação no Linux | ✅ passou | 1784 s |
| Comparação no Windows (Wine) | ✅ passou | 1175 s |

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
| Linux | graph-coloring | instruções | medidas anteriores | 1.646.578.753 | 1.707.065.702 | 3,7% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 82.920 | 94,2% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.832 | 61,0% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.760 | 34,6% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 39.128 | 56,0% |  |
| Linux | lzw | instruções | medidas anteriores | 3.995.144.467 | 4.228.584.881 | 5,8% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 57.360 | 67,7% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.688 | 25,3% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.560 | 66,1% |  |
| Linux | parser-tables | instruções | medidas anteriores | 2.772.138.509 | 2.872.415.579 | 3,6% |  |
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

Compilador: types com SHA-256 e1ab9dd118e3. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 317,1 ± 5,5 | 140,4 ± 4,7 | 886,5 ± 161,7 | 181,4 ± 3,1 | 182,7 ± 2,3 |
| bodies | 382,8 ± 1,9 | 99,9 ± 1,1 | 203,5 ± 1,3 | 105,7 ± 1,1 | 111,9 ± 1,1 |
| bodies-struct | 518,0 ± 5,5 | 109,5 ± 1,6 | 236,2 ± 2,0 | 118,9 ± 1,5 | 126,6 ± 1,2 |
| calculator | 91,2 ± 1,6 | 69,6 ± 1,5 | 249,7 ± 5,2 | 102,5 ± 1,6 | 108,8 ± 1,5 |
| compile-100k | não medido | não medido | não medido | 748,3 ± 47,0 | não medido |
| crc32c | 4.105,8 ± 46,8 | 825,8 ± 11,9 | 3.031,9 ± 31,1 | 738,6 ± 8,2 | 742,7 ± 11,2 |
| crc32c-raw | 351,8 ± 4,9 | 235,5 ± 1,9 | 395,9 ± 5,8 | 215,5 ± 1,8 | 219,4 ± 3,2 |
| csv-sum | 105,2 ± 18,6 | 100,8 ± 14,8 | 437,8 ± 21,7 | 122,4 ± 3,7 | 128,4 ± 22,3 |
| exit-zero | 2,6 ± 0,3 | 2,5 ± 0,2 | 46,8 ± 1,9 | 2,4 ± 0,2 | 3,7 ± 0,2 |
| fibonacci | 172,4 ± 12,4 | 76,6 ± 5,0 | 304,0 ± 7,6 | 137,3 ± 15,0 | 141,9 ± 9,2 |
| graph-coloring | 184,6 ± 5,7 | 113,6 ± 2,0 | 931,6 ± 26,4 | 270,0 ± 5,1 | 285,1 ± 15,7 |
| grep | 61,1 ± 1,5 | 43,6 ± 8,2 | 222,1 ± 3,2 | 56,0 ± 1,9 | 57,7 ± 2,1 |
| json-reader | 275,0 ± 5,3 | 202,6 ± 3,7 | 435,1 ± 6,0 | 360,9 ± 5,1 | 373,5 ± 10,1 |
| life | 233,0 ± 3,5 | 118,1 ± 2,2 | 412,6 ± 7,0 | 177,2 ± 2,7 | 180,8 ± 2,5 |
| lzw | 252,8 ± 2,5 | 169,3 ± 4,5 | 1.172,4 ± 28,0 | 586,0 ± 10,1 | 593,7 ± 9,9 |
| matmul | 73,8 ± 2,5 | 18,0 ± 0,9 | 122,1 ± 8,6 | 21,0 ± 2,2 | 22,2 ± 0,5 |
| matmul-f32 | 2.015,4 ± 24,6 | 170,3 ± 9,3 | 2.658,6 ± 16,1 | 419,9 ± 3,5 | 427,6 ± 6,4 |
| merge-sort | 207,7 ± 5,3 | 117,2 ± 3,3 | 476,3 ± 11,5 | 211,3 ± 2,7 | 213,4 ± 5,3 |
| parser-tables | 186,7 ± 24,9 | 132,6 ± 10,2 | 1.077,0 ± 52,5 | 427,1 ± 56,3 | 461,6 ± 33,3 |
| particles | 321,2 ± 6,3 | 135,6 ± 3,2 | 557,4 ± 9,4 | 145,7 ± 5,2 | 160,6 ± 13,8 |
| primes | 212,9 ± 6,9 | 109,5 ± 6,7 | 206,5 ± 6,6 | 118,1 ± 8,5 | 116,4 ± 5,0 |
| sat-solver | 813,2 ± 31,0 | 590,5 ± 66,8 | 1.693,7 ± 95,1 | 980,2 ± 72,9 | 1.011,2 ± 64,2 |
| search-tree | 265,4 ± 10,8 | 292,4 ± 7,2 | 551,3 ± 26,1 | 302,9 ± 5,8 | 302,4 ± 12,2 |
| spatial-index | 268,6 ± 9,9 | 230,6 ± 4,8 | 845,9 ± 32,8 | 406,6 ± 14,2 | 416,7 ± 15,3 |
| text-columns | 23,4 ± 0,9 | 17,9 ± 0,5 | 141,9 ± 4,3 | 40,6 ± 1,3 | 43,4 ± 1,0 |
| word-count | 133,9 ± 1,4 | 79,5 ± 1,4 | 574,9 ± 6,9 | 169,9 ± 2,8 | 174,2 ± 3,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 1ebdf3f78114. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 349,7 ± 3,7 | 173,1 ± 2,5 | não medido | 208,7 ± 3,2 | 241,8 ± 3,4 |
| bodies | 426,3 ± 3,5 | 127,8 ± 2,4 | não medido | 135,5 ± 2,0 | 170,3 ± 2,8 |
| bodies-struct | 552,1 ± 6,6 | 135,4 ± 1,6 | não medido | 145,1 ± 2,6 | 180,2 ± 2,5 |
| calculator | 270,4 ± 3,7 | 255,5 ± 2,3 | não medido | 133,2 ± 1,7 | 173,2 ± 3,9 |
| compile-100k | não medido | não medido | não medido | 878,3 ± 18,6 | não medido |
| crc32c | 4.279,9 ± 20,2 | 866,1 ± 4,2 | não medido | 772,1 ± 4,4 | 808,2 ± 7,6 |
| crc32c-raw | 374,9 ± 9,4 | 263,9 ± 3,9 | não medido | 237,5 ± 2,8 | 269,1 ± 4,9 |
| csv-sum | 280,2 ± 4,4 | 278,6 ± 3,0 | não medido | 147,2 ± 2,8 | 185,1 ± 5,4 |
| exit-zero | 25,5 ± 1,2 | 25,6 ± 1,3 | não medido | 23,9 ± 1,5 | 55,2 ± 2,4 |
| fibonacci | 156,5 ± 1,9 | 94,4 ± 1,4 | não medido | 159,9 ± 1,9 | 188,8 ± 1,8 |
| graph-coloring | 209,5 ± 3,2 | 137,3 ± 3,3 | não medido | 301,8 ± 2,5 | 347,1 ± 5,1 |
| grep | 88,3 ± 1,5 | 70,9 ± 1,4 | não medido | 78,5 ± 2,2 | 110,0 ± 3,2 |
| json-reader | 552,5 ± 3,3 | 476,8 ± 3,0 | não medido | 386,5 ± 4,9 | 428,5 ± 5,4 |
| life | 280,3 ± 4,1 | 150,6 ± 4,3 | não medido | 197,8 ± 5,1 | 234,5 ± 6,9 |
| lzw | 289,6 ± 3,4 | 204,7 ± 2,0 | não medido | 615,8 ± 8,9 | 650,6 ± 7,5 |
| matmul | 99,4 ± 2,4 | 43,0 ± 1,7 | não medido | 44,2 ± 1,6 | 79,2 ± 3,8 |
| matmul-f32 | 2.196,4 ± 12,4 | 189,5 ± 6,0 | não medido | 442,7 ± 3,3 | 477,7 ± 7,5 |
| merge-sort | 275,2 ± 3,0 | 204,2 ± 2,4 | não medido | 221,2 ± 2,2 | 252,2 ± 4,0 |
| parser-tables | 308,5 ± 4,8 | 271,7 ± 3,7 | não medido | 448,5 ± 6,4 | 499,7 ± 4,4 |
| particles | 342,2 ± 3,1 | 155,3 ± 1,7 | não medido | 164,8 ± 2,9 | 199,8 ± 2,7 |
| primes | 237,4 ± 3,0 | 129,5 ± 1,5 | não medido | 131,0 ± 1,8 | 160,6 ± 2,1 |
| sat-solver | 818,8 ± 12,1 | 526,3 ± 7,2 | não medido | 962,2 ± 10,0 | 1.009,9 ± 13,4 |
| search-tree | 309,0 ± 4,7 | 340,6 ± 5,0 | não medido | 285,2 ± 4,2 | 318,2 ± 5,8 |
| spatial-index | 317,9 ± 4,2 | 284,7 ± 2,1 | não medido | 413,2 ± 5,3 | 458,5 ± 6,5 |
| text-columns | 69,9 ± 1,8 | 63,0 ± 1,5 | não medido | 63,7 ± 1,7 | 97,4 ± 2,5 |
| word-count | 159,7 ± 2,2 | 110,0 ± 4,3 | não medido | 199,1 ± 3,0 | 235,4 ± 3,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
