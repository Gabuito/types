# Aprovado: ebdafc8

Validado no host da sessão em 2027-01-01T12:16:44.626Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 44 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 15457020: 2702 s |
| Comparação no Linux | ✅ passou | 1886 s |
| Comparação no Windows (Wine) | ✅ passou | 1331 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.512 | 17,2% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 58.864 | 34,6% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 66.240 | 36,9% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.832 | 67,4% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.784 | 66,9% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 65.888 | 24,9% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 130,00 | 12,1% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.472 | 24,9% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.844 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.600 | 25,8% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 78.352 | 83,5% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.504 | 59,7% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.440 | 34,0% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 38.944 | 55,3% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 52.784 | 54,3% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.592 | 24,7% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.376 | 65,3% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 78.757 | 131.392 | 66,8% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.440 | 64,9% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 67.352 | 58,1% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 40.472 | 61,1% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 102.288 | 57,2% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.568 | 59,6% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 40.752 | 60,0% |  |
| Windows (Wine) | binary-heap | bytes do binário | medidas anteriores | 30.672 | 34.088 | 11,1% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 56.272 | 42,7% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 66.650 | 56,8% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 66.570 | 42,9% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.312 | 73,3% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 13.864 | 69,2% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 79.864 | 102,6% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 39.404 | 97,3% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 73.574 | 42,3% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 37.660 | 98,8% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 28.160 | 54.718 | 94,3% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 18.996 | 76,7% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 33.952 | 100,9% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 73.216 | 130.180 | 77,8% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 16.392 | 88,3% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 68.450 | 85,7% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 39.064 | 100,8% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 102.834 | 71,7% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 39.404 | 97,3% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 40.978 | 86,1% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 0b4314957b19. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 373,9 ± 13,8 | 169,2 ± 9,9 | 1.132,2 ± 170,0 | 211,2 ± 19,8 | 209,5 ± 8,1 |
| bodies | 447,4 ± 7,0 | 117,0 ± 1,8 | 239,7 ± 2,3 | 124,8 ± 1,7 | 130,5 ± 2,2 |
| bodies-struct | 584,8 ± 9,6 | 125,6 ± 2,3 | 267,1 ± 5,2 | 136,0 ± 2,0 | 143,4 ± 2,0 |
| calculator | 101,2 ± 2,4 | 77,5 ± 1,6 | 274,1 ± 5,1 | 115,7 ± 2,4 | 122,8 ± 2,5 |
| compile-100k | não medido | não medido | não medido | 729,9 ± 8,0 | não medido |
| crc32c | 4.412,6 ± 135,9 | 889,0 ± 26,4 | 3.237,7 ± 117,6 | 801,5 ± 26,2 | 805,6 ± 23,2 |
| crc32c-raw | 370,4 ± 13,0 | 254,5 ± 8,4 | 417,4 ± 11,7 | 226,9 ± 7,4 | 228,3 ± 8,5 |
| csv-sum | 113,0 ± 2,9 | 107,6 ± 2,3 | 417,2 ± 10,6 | 129,3 ± 5,4 | 139,7 ± 7,9 |
| exit-zero | 2,8 ± 0,2 | 2,8 ± 0,2 | 50,3 ± 1,5 | 2,5 ± 0,2 | 3,6 ± 0,3 |
| fibonacci | 170,4 ± 3,3 | 82,3 ± 1,1 | 323,7 ± 6,5 | 147,5 ± 2,1 | 150,8 ± 2,6 |
| graph-coloring | 204,0 ± 7,6 | 123,8 ± 2,6 | 1.011,9 ± 40,1 | 292,7 ± 6,1 | 310,1 ± 7,3 |
| grep | 62,6 ± 1,5 | 43,8 ± 0,9 | 226,1 ± 3,6 | 57,6 ± 1,5 | 60,4 ± 1,8 |
| json-reader | 296,6 ± 6,3 | 217,0 ± 3,8 | 455,2 ± 9,0 | 377,0 ± 8,6 | 387,0 ± 10,9 |
| life | 240,5 ± 7,1 | 122,3 ± 2,9 | 420,7 ± 8,4 | 183,2 ± 5,0 | 185,4 ± 5,4 |
| lzw | 277,0 ± 6,0 | 185,3 ± 5,0 | 1.275,1 ± 23,2 | 632,0 ± 14,3 | 641,5 ± 20,5 |
| matmul | 81,8 ± 0,7 | 20,3 ± 0,9 | 122,0 ± 2,6 | 22,0 ± 0,3 | 25,4 ± 0,4 |
| matmul-f32 | 2.270,7 ± 27,2 | 183,8 ± 6,5 | 2.970,2 ± 25,7 | 468,5 ± 7,0 | 472,8 ± 4,2 |
| merge-sort | 225,6 ± 1,3 | 128,1 ± 1,0 | 530,8 ± 6,1 | 232,3 ± 2,2 | 238,4 ± 5,7 |
| parser-tables | 184,6 ± 2,6 | 137,1 ± 1,7 | 1.074,7 ± 21,4 | 453,7 ± 6,4 | 483,1 ± 7,2 |
| particles | 353,8 ± 1,2 | 147,9 ± 1,7 | 606,9 ± 5,2 | 157,7 ± 1,4 | 164,4 ± 1,5 |
| primes | 247,5 ± 5,2 | 116,2 ± 2,1 | 226,6 ± 2,6 | 128,8 ± 2,6 | 130,7 ± 3,1 |
| sat-solver | 885,3 ± 7,4 | 579,4 ± 5,1 | 1.690,3 ± 25,7 | 1.061,0 ± 7,5 | 1.070,6 ± 8,2 |
| search-tree | 267,5 ± 7,6 | 296,3 ± 8,8 | 519,5 ± 17,9 | 295,6 ± 17,4 | 302,6 ± 15,7 |
| spatial-index | 279,5 ± 4,2 | 241,3 ± 2,8 | 854,2 ± 23,7 | 411,8 ± 10,1 | 422,8 ± 7,2 |
| text-columns | 24,7 ± 0,7 | 18,9 ± 0,9 | 150,5 ± 2,7 | 42,2 ± 0,5 | 45,7 ± 1,5 |
| word-count | 142,3 ± 3,2 | 85,2 ± 3,3 | 610,0 ± 12,7 | 180,1 ± 2,3 | 182,5 ± 2,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 955859405e87. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 368,4 ± 3,7 | 181,7 ± 2,6 | não medido | 218,1 ± 3,7 | 255,3 ± 5,5 |
| bodies | 470,3 ± 4,9 | 140,3 ± 2,8 | não medido | 147,8 ± 2,1 | 186,8 ± 4,6 |
| bodies-struct | 610,0 ± 3,1 | 150,5 ± 1,5 | não medido | 161,9 ± 0,9 | 202,0 ± 2,5 |
| calculator | 294,6 ± 4,7 | 282,1 ± 4,3 | não medido | 148,3 ± 2,7 | 191,9 ± 5,4 |
| compile-100k | não medido | não medido | não medido | 913,8 ± 23,7 | não medido |
| crc32c | 4.678,3 ± 93,5 | 947,9 ± 14,3 | não medido | 846,7 ± 13,7 | 882,3 ± 13,5 |
| crc32c-raw | 404,7 ± 11,8 | 290,7 ± 4,8 | não medido | 260,8 ± 11,3 | 298,1 ± 7,4 |
| csv-sum | 313,8 ± 10,5 | 308,5 ± 7,0 | não medido | 166,5 ± 7,4 | 210,9 ± 24,8 |
| exit-zero | 32,9 ± 1,5 | 31,6 ± 1,6 | não medido | 30,0 ± 1,6 | 69,3 ± 2,1 |
| fibonacci | 176,3 ± 5,3 | 109,9 ± 3,8 | não medido | 181,9 ± 14,4 | 218,8 ± 9,3 |
| graph-coloring | 238,4 ± 11,6 | 157,5 ± 7,5 | não medido | 335,6 ± 11,8 | 394,1 ± 25,9 |
| grep | 100,2 ± 3,4 | 82,5 ± 9,0 | não medido | 91,2 ± 2,9 | 132,8 ± 6,1 |
| json-reader | 603,7 ± 25,0 | 515,1 ± 9,6 | não medido | 425,5 ± 12,2 | 471,5 ± 14,9 |
| life | 312,4 ± 5,8 | 168,3 ± 4,4 | não medido | 229,5 ± 17,1 | 273,6 ± 10,1 |
| lzw | 320,9 ± 7,6 | 234,2 ± 15,0 | não medido | 668,8 ± 14,6 | 719,8 ± 43,2 |
| matmul | 110,2 ± 3,9 | 48,4 ± 2,4 | não medido | 49,7 ± 4,5 | 90,8 ± 5,0 |
| matmul-f32 | 2.390,7 ± 39,5 | 199,0 ± 5,7 | não medido | 480,9 ± 4,6 | 520,0 ± 19,6 |
| merge-sort | 315,7 ± 6,0 | 232,9 ± 5,5 | não medido | 257,2 ± 3,3 | 290,7 ± 9,3 |
| parser-tables | 334,4 ± 4,2 | 293,8 ± 9,1 | não medido | 458,0 ± 11,1 | 518,1 ± 20,7 |
| particles | 396,1 ± 39,5 | 183,4 ± 29,7 | não medido | 192,6 ± 20,4 | 279,7 ± 44,9 |
| primes | 279,1 ± 16,6 | 156,6 ± 8,3 | não medido | 153,1 ± 16,2 | 201,7 ± 9,0 |
| sat-solver | 943,4 ± 92,9 | 600,0 ± 65,6 | não medido | 1.097,2 ± 52,2 | 1.182,0 ± 91,2 |
| search-tree | 365,3 ± 16,6 | 396,0 ± 11,5 | não medido | 333,9 ± 13,7 | 377,2 ± 15,3 |
| spatial-index | 351,8 ± 21,8 | 322,4 ± 9,7 | não medido | 480,3 ± 40,7 | 554,7 ± 64,5 |
| text-columns | 84,0 ± 13,0 | 84,5 ± 11,0 | não medido | 70,3 ± 8,2 | 119,4 ± 11,7 |
| word-count | 177,8 ± 7,9 | 120,2 ± 8,3 | não medido | 221,3 ± 11,7 | 256,1 ± 12,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
