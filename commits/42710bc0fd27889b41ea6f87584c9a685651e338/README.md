# Aprovado: 42710bc

Validado no host da sessão em 2027-01-01T21:40:45.499Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 43 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 4354315: 2588 s |
| Comparação no Linux | ✅ passou | 1968 s |
| Comparação no Windows (Wine) | ✅ passou | 1326 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.576 | 17,4% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 58.920 | 34,7% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 66.440 | 37,3% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.848 | 67,5% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.800 | 67,1% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 66.088 | 25,3% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 130,00 | 12,1% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.472 | 24,9% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.844 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.600 | 25,8% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 78.576 | 84,0% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.704 | 60,5% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.632 | 34,3% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 39.000 | 55,5% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 57.104 | 67,0% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.608 | 24,8% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.432 | 65,5% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 78.757 | 131.608 | 67,1% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.456 | 65,0% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 67.560 | 58,6% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 40.672 | 61,9% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 102.504 | 57,5% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.760 | 60,4% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 40.960 | 60,8% |  |
| Windows (Wine) | binary-heap | bytes do binário | medidas anteriores | 30.672 | 34.654 | 13,0% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 56.838 | 44,2% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 67.436 | 58,7% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 67.358 | 44,6% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.312 | 73,3% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 13.864 | 69,2% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 80.652 | 104,6% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 40.192 | 101,3% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 74.874 | 44,8% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 37.714 | 99,1% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 28.160 | 55.506 | 97,1% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 18.996 | 76,7% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 34.518 | 104,3% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 73.216 | 130.456 | 78,2% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 16.392 | 88,3% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 69.238 | 87,8% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 39.338 | 102,2% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 103.622 | 73,0% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 40.192 | 101,3% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 42.278 | 92,0% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 9463a04b268c. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 423,0 ± 52,7 | 177,1 ± 20,7 | 1.236,9 ± 182,3 | 199,3 ± 9,1 | 205,0 ± 31,3 |
| bodies | 625,5 ± 129,0 | 148,9 ± 22,1 | 255,4 ± 45,6 | 133,7 ± 24,7 | 172,7 ± 19,8 |
| bodies-struct | 774,0 ± 122,7 | 150,9 ± 15,4 | 337,0 ± 69,6 | 165,7 ± 21,7 | 173,6 ± 24,1 |
| calculator | 156,0 ± 18,5 | 129,5 ± 26,1 | 360,2 ± 66,8 | 150,7 ± 15,9 | 161,0 ± 22,6 |
| compile-100k | não medido | não medido | não medido | 794,9 ± 62,9 | não medido |
| crc32c | 4.280,0 ± 101,6 | 863,0 ± 15,1 | 3.145,3 ± 49,2 | 768,3 ± 12,8 | 774,5 ± 14,6 |
| crc32c-raw | 358,9 ± 2,0 | 243,1 ± 5,0 | 400,7 ± 8,6 | 220,1 ± 3,1 | 222,0 ± 4,1 |
| csv-sum | 117,5 ± 15,9 | 112,9 ± 13,1 | 442,3 ± 23,2 | 128,1 ± 3,6 | 142,0 ± 28,6 |
| exit-zero | 2,8 ± 0,3 | 2,6 ± 0,4 | 48,5 ± 3,2 | 2,5 ± 0,4 | 3,7 ± 0,4 |
| fibonacci | 161,2 ± 2,7 | 79,4 ± 1,7 | 306,8 ± 6,0 | 139,7 ± 2,5 | 141,2 ± 2,2 |
| graph-coloring | 189,4 ± 2,6 | 118,0 ± 3,6 | 920,7 ± 15,1 | 271,7 ± 5,2 | 285,0 ± 5,9 |
| grep | 61,4 ± 1,9 | 42,5 ± 1,2 | 217,5 ± 3,8 | 56,4 ± 1,2 | 57,6 ± 1,2 |
| json-reader | 279,5 ± 4,5 | 208,9 ± 6,2 | 429,9 ± 11,3 | 350,3 ± 6,0 | 357,0 ± 11,2 |
| life | 239,2 ± 5,0 | 121,6 ± 3,4 | 411,7 ± 7,3 | 179,2 ± 2,0 | 182,2 ± 2,4 |
| lzw | 264,1 ± 14,0 | 176,5 ± 11,3 | 1.203,5 ± 57,9 | 597,8 ± 28,1 | 604,4 ± 21,2 |
| matmul | 96,2 ± 10,6 | 23,4 ± 1,6 | 139,6 ± 10,6 | 32,1 ± 5,8 | 29,5 ± 7,2 |
| matmul-f32 | 2.220,3 ± 135,2 | 176,6 ± 19,3 | 2.989,7 ± 301,9 | 452,3 ± 9,1 | 470,5 ± 61,5 |
| merge-sort | 213,9 ± 16,8 | 121,5 ± 2,2 | 485,2 ± 8,8 | 217,0 ± 3,2 | 221,3 ± 5,1 |
| parser-tables | 184,0 ± 31,6 | 136,5 ± 20,5 | 1.098,5 ± 43,8 | 418,9 ± 48,8 | 464,0 ± 40,3 |
| particles | 349,8 ± 20,7 | 155,3 ± 26,9 | 591,7 ± 16,4 | 159,2 ± 31,2 | 171,4 ± 38,8 |
| primes | 218,2 ± 2,8 | 107,9 ± 6,7 | 215,1 ± 4,4 | 119,1 ± 5,5 | 122,0 ± 8,0 |
| sat-solver | 904,1 ± 61,4 | 597,3 ± 41,8 | 1.877,0 ± 83,7 | 1.093,7 ± 110,6 | 1.185,7 ± 89,0 |
| search-tree | 300,8 ± 24,9 | 310,9 ± 19,7 | 567,9 ± 33,8 | 327,7 ± 39,7 | 341,8 ± 41,5 |
| spatial-index | 324,8 ± 28,3 | 270,7 ± 22,7 | 1.097,3 ± 64,8 | 490,6 ± 47,5 | 512,0 ± 51,3 |
| text-columns | 27,4 ± 4,8 | 20,5 ± 3,0 | 149,2 ± 3,4 | 44,1 ± 2,3 | 47,1 ± 4,3 |
| word-count | 152,7 ± 15,1 | 86,7 ± 10,0 | 668,0 ± 22,1 | 194,4 ± 21,7 | 215,8 ± 24,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 92 de 92 verificações da Types passaram

Compilador: types com SHA-256 bd0909227155. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 406,1 ± 25,0 | 203,6 ± 17,2 | não medido | 239,5 ± 26,6 | 291,6 ± 24,0 |
| bodies | 563,5 ± 109,7 | 151,3 ± 16,9 | não medido | 160,5 ± 11,3 | 205,7 ± 26,4 |
| bodies-struct | 643,8 ± 98,6 | 162,8 ± 19,4 | não medido | 167,9 ± 13,0 | 225,8 ± 18,5 |
| calculator | 307,3 ± 31,5 | 282,9 ± 14,8 | não medido | 147,8 ± 10,8 | 196,8 ± 11,9 |
| compile-100k | não medido | não medido | não medido | 801,7 ± 14,5 | não medido |
| crc32c | 5.024,6 ± 227,2 | 928,0 ± 8,0 | não medido | 861,8 ± 27,9 | 905,9 ± 34,3 |
| crc32c-raw | 408,1 ± 15,7 | 285,6 ± 6,2 | não medido | 257,8 ± 6,7 | 294,8 ± 8,0 |
| csv-sum | 323,4 ± 53,4 | 316,1 ± 18,2 | não medido | 173,8 ± 14,3 | 218,3 ± 22,6 |
| exit-zero | 33,7 ± 1,6 | 33,7 ± 1,9 | não medido | 30,7 ± 1,8 | 69,5 ± 3,3 |
| fibonacci | 185,7 ± 12,7 | 114,8 ± 10,9 | não medido | 181,9 ± 9,6 | 231,8 ± 15,5 |
| graph-coloring | 280,1 ± 13,3 | 179,2 ± 9,7 | não medido | 403,5 ± 22,1 | 465,9 ± 30,8 |
| grep | 118,0 ± 8,1 | 101,6 ± 6,7 | não medido | 116,4 ± 9,0 | 157,2 ± 9,2 |
| json-reader | 742,6 ± 77,7 | 654,4 ± 90,4 | não medido | 514,8 ± 67,6 | 586,4 ± 47,7 |
| life | 312,4 ± 12,5 | 172,8 ± 19,1 | não medido | 224,8 ± 26,0 | 272,5 ± 30,6 |
| lzw | 317,3 ± 16,2 | 229,6 ± 17,2 | não medido | 687,2 ± 25,2 | 716,2 ± 30,7 |
| matmul | 108,1 ± 4,5 | 49,0 ± 2,4 | não medido | 53,2 ± 6,1 | 91,9 ± 3,3 |
| matmul-f32 | 2.578,9 ± 160,3 | 210,6 ± 21,2 | não medido | 498,3 ± 63,2 | 559,9 ± 85,9 |
| merge-sort | 316,4 ± 9,5 | 233,6 ± 6,6 | não medido | 250,0 ± 8,9 | 297,1 ± 28,4 |
| parser-tables | 329,5 ± 22,8 | 287,1 ± 7,8 | não medido | 456,3 ± 32,4 | 518,3 ± 61,9 |
| particles | 354,7 ± 3,9 | 160,9 ± 3,2 | não medido | 169,0 ± 2,5 | 207,5 ± 3,9 |
| primes | 242,8 ± 3,8 | 134,0 ± 2,2 | não medido | 135,2 ± 1,8 | 167,1 ± 2,0 |
| sat-solver | 816,0 ± 6,2 | 528,9 ± 7,7 | não medido | 959,2 ± 8,5 | 994,0 ± 9,9 |
| search-tree | 298,5 ± 4,4 | 331,1 ± 6,8 | não medido | 277,1 ± 3,7 | 306,2 ± 5,9 |
| spatial-index | 299,5 ± 1,8 | 269,1 ± 3,2 | não medido | 378,1 ± 2,7 | 421,8 ± 6,6 |
| text-columns | 64,2 ± 1,2 | 56,7 ± 1,1 | não medido | 59,1 ± 1,2 | 87,9 ± 1,4 |
| word-count | 149,5 ± 1,8 | 102,2 ± 1,0 | não medido | 183,9 ± 2,0 | 214,4 ± 1,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
