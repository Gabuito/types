# Aprovado: 493ab77

Validado no host da sessão em 2026-12-26T04:49:39.357Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 44 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 4799159: 1187 s |
| Comparação no Linux | ✅ passou | 1690 s |
| Comparação no Windows (Wine) | ✅ passou | 1177 s |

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
| bodies | 443,4 ± 15,6 | 114,8 ± 0,6 | 233,6 ± 2,0 | 221,4 ± 3,8 | 224,9 ± 3,7 |
| calculator | 104,5 ± 1,0 | 80,0 ± 0,7 | 279,2 ± 3,3 | 157,6 ± 0,9 | 162,0 ± 1,5 |
| crc32c | 4.525,9 ± 39,4 | 914,6 ± 7,5 | 3.326,2 ± 23,2 | 3.436,7 ± 22,9 | 3.444,3 ± 26,0 |
| crc32c-raw | 371,3 ± 5,8 | 251,4 ± 4,2 | 418,6 ± 3,7 | 225,0 ± 2,1 | 227,4 ± 2,9 |
| csv-sum | 111,3 ± 0,7 | 106,1 ± 0,5 | 399,5 ± 3,0 | 132,5 ± 1,0 | 136,3 ± 2,2 |
| exit-zero | 2,3 ± 0,0 | 2,3 ± 0,1 | 44,5 ± 0,7 | 2,0 ± 0,1 | 2,7 ± 0,1 |
| fibonacci | 171,1 ± 1,7 | 82,6 ± 0,2 | 324,0 ± 2,2 | 143,1 ± 0,3 | 144,6 ± 0,5 |
| graph-coloring | 198,7 ± 1,4 | 121,1 ± 1,1 | 958,4 ± 20,9 | 472,3 ± 3,2 | 477,1 ± 3,6 |
| grep | 64,5 ± 0,3 | 44,7 ± 0,3 | 227,6 ± 1,7 | 76,0 ± 0,7 | 77,0 ± 0,7 |
| json-reader | 296,1 ± 2,8 | 218,7 ± 2,2 | 455,5 ± 7,7 | 508,8 ± 16,4 | 511,1 ± 11,6 |
| life | 254,1 ± 2,5 | 128,7 ± 1,0 | 436,7 ± 5,5 | 247,7 ± 3,2 | 251,3 ± 3,2 |
| lzw | 270,2 ± 2,6 | 179,8 ± 3,2 | 1.225,9 ± 21,8 | 698,8 ± 8,4 | 705,0 ± 9,2 |
| matmul | 80,2 ± 0,7 | 19,2 ± 0,4 | 114,9 ± 1,9 | 53,2 ± 0,6 | 55,2 ± 0,9 |
| merge-sort | 220,9 ± 1,9 | 124,6 ± 1,2 | 468,8 ± 15,6 | 245,8 ± 1,3 | 247,2 ± 1,7 |
| parser-tables | 177,9 ± 1,7 | 130,6 ± 1,0 | 908,4 ± 20,9 | 530,0 ± 8,1 | 540,4 ± 10,5 |
| primes | 221,2 ± 1,9 | 106,1 ± 1,1 | 212,1 ± 1,8 | 127,1 ± 0,9 | 128,6 ± 0,6 |
| sat-solver | 875,7 ± 4,7 | 570,7 ± 4,1 | 1.604,4 ± 16,0 | 1.175,9 ± 9,7 | 1.179,5 ± 6,6 |
| search-tree | 251,0 ± 4,8 | 278,2 ± 4,8 | 478,4 ± 10,4 | 270,9 ± 4,1 | 276,8 ± 6,2 |
| spatial-index | 280,2 ± 4,7 | 243,4 ± 2,9 | 823,4 ± 15,2 | 464,7 ± 10,6 | 468,1 ± 12,5 |
| text-columns | 23,8 ± 0,3 | 18,0 ± 0,2 | 143,4 ± 2,1 | 47,5 ± 0,4 | 49,2 ± 0,6 |
| word-count | 141,0 ± 1,7 | 83,7 ± 1,1 | 604,4 ± 12,7 | 204,4 ± 3,5 | 209,3 ± 4,4 |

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
| bodies | 449,0 ± 4,4 | 132,9 ± 1,0 | não medido | 234,4 ± 2,2 | 264,3 ± 2,7 |
| calculator | 276,2 ± 2,9 | 261,7 ± 3,3 | não medido | 172,7 ± 2,7 | 202,3 ± 3,0 |
| crc32c | 4.593,8 ± 51,7 | 924,0 ± 10,5 | não medido | 3.183,1 ± 23,1 | 3.219,0 ± 35,7 |
| crc32c-raw | 402,9 ± 11,2 | 280,7 ± 5,4 | não medido | 249,1 ± 1,7 | 277,7 ± 2,1 |
| csv-sum | 295,4 ± 3,7 | 289,0 ± 3,3 | não medido | 154,9 ± 3,5 | 184,5 ± 3,6 |
| exit-zero | 24,1 ± 0,5 | 23,7 ± 0,8 | não medido | 22,9 ± 0,4 | 50,2 ± 1,1 |
| fibonacci | 161,4 ± 1,6 | 97,2 ± 1,3 | não medido | 148,6 ± 2,7 | 175,5 ± 1,2 |
| graph-coloring | 208,0 ± 6,3 | 136,9 ± 4,3 | não medido | 469,3 ± 8,6 | 494,3 ± 12,6 |
| grep | 85,9 ± 2,3 | 67,6 ± 0,7 | não medido | 86,8 ± 1,4 | 114,1 ± 2,5 |
| json-reader | 551,3 ± 13,1 | 470,6 ± 7,1 | não medido | 416,7 ± 11,3 | 451,9 ± 13,0 |
| life | 294,1 ± 3,8 | 154,8 ± 2,3 | não medido | 259,6 ± 2,9 | 286,2 ± 2,5 |
| lzw | 307,2 ± 3,6 | 214,6 ± 2,0 | não medido | 719,3 ± 5,6 | 746,7 ± 10,9 |
| matmul | 102,6 ± 0,6 | 41,7 ± 0,5 | não medido | 68,8 ± 0,4 | 97,6 ± 0,6 |
| merge-sort | 305,4 ± 1,9 | 225,7 ± 2,6 | não medido | 264,9 ± 2,7 | 291,1 ± 3,7 |
| parser-tables | 327,1 ± 2,7 | 287,3 ± 2,3 | não medido | 544,0 ± 12,4 | 581,4 ± 6,5 |
| primes | 247,7 ± 2,4 | 135,6 ± 1,4 | não medido | 145,1 ± 1,5 | 173,9 ± 2,0 |
| sat-solver | 875,4 ± 12,2 | 567,7 ± 9,0 | não medido | 1.150,7 ± 18,4 | 1.175,4 ± 21,0 |
| search-tree | 303,9 ± 10,9 | 330,2 ± 13,7 | não medido | 285,3 ± 10,4 | 311,7 ± 7,7 |
| spatial-index | 331,4 ± 3,7 | 296,7 ± 3,2 | não medido | 474,7 ± 6,7 | 501,5 ± 8,0 |
| text-columns | 69,9 ± 0,8 | 61,2 ± 1,0 | não medido | 70,4 ± 1,0 | 98,9 ± 1,1 |
| word-count | 164,2 ± 2,6 | 111,4 ± 1,3 | não medido | 221,7 ± 3,4 | 246,5 ± 3,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
