# Aprovado: 54f762e

Validado no host da sessão em 2026-12-26T06:07:00.900Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 4 s |
| Testes das ferramentas | ✅ passou | 58 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 5568354: 991 s |
| Comparação no Linux | ✅ passou | 1338 s |
| Comparação no Windows (Wine) | ✅ passou | 1009 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | instruções | medidas anteriores | 1.422.162.317 | 1.498.222.457 | 5,3% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.076.874.071 | 3,2% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.088 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 34.207 | 15,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.514 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.761 | 15,1% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.614 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.127 | 20,9% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 28.160 | 12,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 73.216 | 13,5% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 ca5ce2f8662b. Referências em C e TypeScript: 69 de 69 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/gc-stress | ✅ passou |  |
| bodies/run | ✅ passou |  |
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
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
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
| bodies | 328,2 ± 6,1 | 85,7 ± 4,5 | 176,1 ± 4,2 | 165,6 ± 3,9 | 166,3 ± 6,6 |
| calculator | 76,2 ± 0,9 | 58,1 ± 1,0 | 207,7 ± 4,3 | 114,7 ± 1,8 | 118,2 ± 1,8 |
| crc32c | 3.635,5 ± 85,1 | 722,7 ± 33,8 | 2.696,4 ± 67,2 | 2.771,3 ± 96,6 | 2.774,8 ± 90,6 |
| crc32c-raw | 314,9 ± 7,9 | 215,4 ± 8,2 | 359,7 ± 8,2 | 194,6 ± 4,5 | 196,6 ± 4,2 |
| csv-sum | 95,9 ± 0,9 | 91,5 ± 1,6 | 356,0 ± 4,2 | 116,3 ± 1,4 | 118,8 ± 1,5 |
| exit-zero | 1,9 ± 0,1 | 1,9 ± 0,1 | 38,0 ± 1,8 | 1,5 ± 0,1 | 2,2 ± 0,2 |
| fibonacci | 133,6 ± 5,0 | 66,0 ± 2,8 | 253,7 ± 7,3 | 111,8 ± 2,8 | 112,0 ± 3,9 |
| graph-coloring | 158,1 ± 4,7 | 99,0 ± 3,1 | 757,4 ± 11,4 | 378,8 ± 10,9 | 387,3 ± 7,5 |
| grep | 49,2 ± 1,4 | 34,1 ± 1,4 | 179,5 ± 4,9 | 58,7 ± 1,3 | 61,3 ± 2,2 |
| json-reader | 229,5 ± 7,1 | 168,2 ± 3,8 | 355,0 ± 8,0 | 380,1 ± 10,3 | 383,3 ± 9,3 |
| life | 193,0 ± 4,7 | 98,6 ± 2,1 | 329,5 ± 10,4 | 185,5 ± 5,8 | 189,5 ± 3,4 |
| lzw | 208,3 ± 5,5 | 139,7 ± 3,1 | 959,9 ± 19,9 | 539,5 ± 8,3 | 541,0 ± 8,6 |
| matmul | 60,2 ± 1,9 | 14,2 ± 0,3 | 86,6 ± 2,2 | 40,9 ± 1,2 | 42,6 ± 1,5 |
| merge-sort | 166,7 ± 1,8 | 94,0 ± 2,5 | 350,7 ± 6,4 | 188,8 ± 3,7 | 189,3 ± 4,8 |
| parser-tables | 139,4 ± 3,4 | 103,3 ± 2,8 | 645,4 ± 19,0 | 398,6 ± 12,2 | 412,8 ± 12,7 |
| primes | 191,1 ± 3,6 | 89,5 ± 2,2 | 175,2 ± 4,8 | 105,3 ± 1,7 | 106,3 ± 2,4 |
| sat-solver | 680,8 ± 14,1 | 446,3 ± 14,8 | 1.262,5 ± 14,5 | 908,6 ± 24,1 | 925,8 ± 12,6 |
| search-tree | 203,9 ± 4,5 | 220,7 ± 6,1 | 398,7 ± 7,1 | 220,4 ± 4,9 | 225,4 ± 5,0 |
| spatial-index | 224,3 ± 7,3 | 192,3 ± 5,7 | 667,9 ± 13,7 | 372,8 ± 6,4 | 373,7 ± 5,8 |
| text-columns | 19,0 ± 0,9 | 14,3 ± 0,9 | 117,7 ± 3,0 | 37,8 ± 1,9 | 38,9 ± 1,8 |
| word-count | 113,1 ± 3,4 | 69,1 ± 2,7 | 504,3 ± 10,4 | 173,6 ± 4,2 | 177,4 ± 6,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 09535cd19751. Referências em C e TypeScript: 46 de 46 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/gc-stress | ✅ passou |  |
| bodies/run | ✅ passou |  |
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
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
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
| bodies | 362,3 ± 9,0 | 108,3 ± 3,2 | não medido | 189,3 ± 6,0 | 213,2 ± 3,6 |
| calculator | 229,0 ± 5,8 | 218,3 ± 8,2 | não medido | 144,3 ± 4,9 | 170,4 ± 4,7 |
| crc32c | 3.760,2 ± 83,1 | 767,1 ± 15,2 | não medido | 2.633,7 ± 56,7 | 2.658,9 ± 47,6 |
| crc32c-raw | 335,9 ± 9,2 | 234,8 ± 6,5 | não medido | 210,3 ± 6,6 | 231,7 ± 6,4 |
| csv-sum | 244,6 ± 6,3 | 242,3 ± 5,2 | não medido | 128,4 ± 3,1 | 153,7 ± 2,6 |
| exit-zero | 21,1 ± 0,8 | 20,9 ± 1,2 | não medido | 20,2 ± 1,0 | 42,8 ± 1,1 |
| fibonacci | 141,0 ± 3,6 | 83,9 ± 2,6 | não medido | 126,7 ± 4,3 | 153,5 ± 2,9 |
| graph-coloring | 189,3 ± 4,3 | 123,9 ± 3,0 | não medido | 419,0 ± 6,1 | 445,0 ± 7,7 |
| grep | 81,0 ± 1,1 | 64,0 ± 0,9 | não medido | 82,6 ± 1,9 | 108,0 ± 1,5 |
| json-reader | 507,3 ± 8,9 | 437,4 ± 7,6 | não medido | 417,2 ± 11,2 | 440,4 ± 13,3 |
| life | 241,6 ± 6,3 | 128,1 ± 4,4 | não medido | 214,2 ± 6,5 | 240,9 ± 6,2 |
| lzw | 271,8 ± 6,1 | 191,9 ± 2,4 | não medido | 639,8 ± 9,5 | 666,7 ± 7,5 |
| matmul | 90,8 ± 0,7 | 37,5 ± 0,9 | não medido | 61,6 ± 0,8 | 88,0 ± 1,8 |
| merge-sort | 265,9 ± 4,7 | 196,7 ± 2,7 | não medido | 231,7 ± 3,7 | 257,3 ± 3,3 |
| parser-tables | 273,1 ± 7,3 | 243,0 ± 5,5 | não medido | 454,5 ± 15,4 | 487,6 ± 11,9 |
| primes | 213,2 ± 4,0 | 114,2 ± 1,7 | não medido | 121,9 ± 2,4 | 145,7 ± 3,5 |
| sat-solver | 768,0 ± 15,5 | 498,0 ± 10,6 | não medido | 1.006,1 ± 23,3 | 1.030,8 ± 27,7 |
| search-tree | 269,7 ± 12,1 | 306,8 ± 14,8 | não medido | 254,5 ± 9,6 | 277,9 ± 10,3 |
| spatial-index | 292,2 ± 3,9 | 263,4 ± 3,9 | não medido | 420,5 ± 13,6 | 450,9 ± 14,6 |
| text-columns | 61,9 ± 1,0 | 55,1 ± 1,3 | não medido | 63,4 ± 0,7 | 89,8 ± 1,8 |
| word-count | 143,6 ± 2,5 | 98,2 ± 2,2 | não medido | 199,0 ± 5,0 | 223,4 ± 3,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
