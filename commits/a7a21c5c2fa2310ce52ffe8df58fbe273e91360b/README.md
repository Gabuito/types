# Aprovado: a7a21c5

Validado no host da sessão em 2026-12-27T14:16:39.407Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 46 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 10986012: 1646 s |
| Comparação no Linux | ✅ passou | 1621 s |
| Comparação no Windows (Wine) | ✅ passou | 1179 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c | instruções | medidas anteriores | 9.865.011.362 | 12.817.795.424 | 29,9% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.099.896.544 | 5,4% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 41.638 | 46.789 | 12,4% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.083 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 34.202 | 15,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.509 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.756 | 15,1% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.609 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.122 | 20,9% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 40.960 | 12,7% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 29.184 | 16,3% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 74.752 | 15,9% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 17.920 | 19.968 | 11,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 f14636494922. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 533,1 ± 0,6 | 130,7 ± 0,5 | 281,7 ± 3,2 | 208,4 ± 1,8 | 212,3 ± 3,1 |
| calculator | 103,4 ± 0,5 | 77,3 ± 0,2 | 320,7 ± 4,4 | 128,7 ± 0,7 | 132,1 ± 0,8 |
| crc32c | 4.625,9 ± 5,2 | 733,2 ± 1,0 | 2.861,2 ± 5,5 | 1.093,5 ± 2,4 | 1.094,8 ± 1,0 |
| crc32c-raw | 742,5 ± 2,7 | 221,2 ± 0,8 | 423,3 ± 1,1 | 253,8 ± 0,7 | 255,3 ± 0,5 |
| csv-sum | 113,4 ± 0,4 | 101,9 ± 0,3 | 456,8 ± 5,1 | 141,2 ± 1,6 | 145,1 ± 1,1 |
| exit-zero | 2,6 ± 0,1 | 2,6 ± 0,2 | 55,4 ± 1,0 | 2,1 ± 0,1 | 3,3 ± 0,1 |
| fibonacci | 138,5 ± 0,2 | 71,5 ± 0,1 | 334,8 ± 1,3 | 117,4 ± 0,2 | 119,0 ± 0,3 |
| graph-coloring | 206,4 ± 0,9 | 115,6 ± 0,4 | 1.142,7 ± 12,7 | 500,2 ± 4,1 | 504,8 ± 6,1 |
| grep | 67,7 ± 0,3 | 42,4 ± 0,3 | 243,9 ± 1,7 | 73,1 ± 0,5 | 75,7 ± 0,6 |
| json-reader | 308,2 ± 1,0 | 235,1 ± 0,5 | 491,9 ± 2,6 | 411,0 ± 4,6 | 414,3 ± 7,1 |
| life | 334,7 ± 0,6 | 118,7 ± 0,2 | 421,8 ± 2,0 | 232,3 ± 0,5 | 234,3 ± 0,4 |
| lzw | 363,4 ± 3,1 | 169,3 ± 1,1 | 1.327,8 ± 14,0 | 749,9 ± 4,4 | 755,8 ± 4,5 |
| matmul | 80,9 ± 0,7 | 33,3 ± 0,2 | 128,5 ± 1,1 | 48,4 ± 0,6 | 50,1 ± 0,5 |
| merge-sort | 223,9 ± 0,6 | 105,3 ± 0,4 | 509,3 ± 4,0 | 241,8 ± 1,5 | 243,6 ± 1,3 |
| parser-tables | 205,5 ± 0,6 | 142,7 ± 0,9 | 1.020,4 ± 9,0 | 623,6 ± 5,8 | 633,0 ± 5,7 |
| primes | 246,9 ± 16,2 | 145,6 ± 11,4 | 266,6 ± 8,1 | 161,3 ± 8,4 | 166,3 ± 10,0 |
| sat-solver | 1.014,2 ± 1,9 | 519,4 ± 1,3 | 1.705,7 ± 9,3 | 1.261,4 ± 9,4 | 1.266,3 ± 5,5 |
| search-tree | 466,7 ± 8,4 | 336,1 ± 6,8 | 683,0 ± 13,8 | 427,5 ± 10,3 | 436,3 ± 16,9 |
| spatial-index | 316,1 ± 2,9 | 237,8 ± 5,1 | 1.125,2 ± 45,5 | 629,9 ± 24,4 | 641,2 ± 20,6 |
| text-columns | 24,1 ± 0,2 | 17,8 ± 0,3 | 165,0 ± 2,6 | 46,2 ± 0,6 | 48,4 ± 0,8 |
| word-count | 140,0 ± 1,1 | 78,1 ± 0,5 | 646,1 ± 6,5 | 218,2 ± 2,6 | 221,7 ± 2,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 4cdb2f07b76f. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 564,4 ± 1,3 | 161,4 ± 1,2 | não medido | 247,4 ± 1,8 | 289,1 ± 2,9 |
| calculator | 296,4 ± 1,0 | 271,6 ± 0,9 | não medido | 158,9 ± 1,4 | 198,1 ± 1,3 |
| crc32c | 4.661,5 ± 26,4 | 763,6 ± 1,9 | não medido | 1.128,0 ± 7,6 | 1.166,9 ± 6,3 |
| crc32c-raw | 867,9 ± 2,6 | 272,6 ± 0,9 | não medido | 284,5 ± 1,0 | 321,1 ± 1,7 |
| csv-sum | 305,2 ± 2,2 | 318,9 ± 1,6 | não medido | 176,6 ± 1,4 | 214,6 ± 1,5 |
| exit-zero | 33,5 ± 0,3 | 33,7 ± 0,3 | não medido | 32,1 ± 0,3 | 69,3 ± 0,5 |
| fibonacci | 182,8 ± 0,5 | 100,3 ± 0,4 | não medido | 143,6 ± 0,4 | 180,6 ± 0,7 |
| graph-coloring | 238,0 ± 4,0 | 151,0 ± 1,5 | não medido | 541,4 ± 24,5 | 581,3 ± 24,7 |
| grep | 100,1 ± 0,5 | 80,5 ± 0,5 | não medido | 104,4 ± 1,2 | 141,5 ± 1,6 |
| json-reader | 624,9 ± 8,9 | 527,5 ± 7,9 | não medido | 446,5 ± 5,0 | 489,1 ± 6,5 |
| life | 382,2 ± 0,8 | 152,0 ± 0,9 | não medido | 260,7 ± 2,0 | 298,2 ± 0,8 |
| lzw | 399,4 ± 2,9 | 215,7 ± 1,6 | não medido | 764,1 ± 4,4 | 799,9 ± 4,3 |
| matmul | 110,8 ± 0,9 | 63,6 ± 0,3 | não medido | 77,7 ± 0,7 | 116,1 ± 1,1 |
| merge-sort | 339,2 ± 4,0 | 224,1 ± 1,9 | não medido | 287,1 ± 2,8 | 325,0 ± 4,1 |
| parser-tables | 359,8 ± 2,3 | 314,6 ± 2,0 | não medido | 659,3 ± 6,7 | 702,2 ± 5,3 |
| primes | 306,2 ± 39,0 | 200,8 ± 15,3 | não medido | 219,9 ± 14,0 | 247,9 ± 19,8 |
| sat-solver | 1.046,0 ± 1,4 | 545,6 ± 0,9 | não medido | 1.259,0 ± 4,7 | 1.298,7 ± 6,1 |
| search-tree | 497,3 ± 7,5 | 390,6 ± 8,9 | não medido | 385,9 ± 8,9 | 424,8 ± 10,4 |
| spatial-index | 404,9 ± 2,7 | 311,1 ± 3,8 | não medido | 651,2 ± 12,9 | 691,9 ± 10,3 |
| text-columns | 79,0 ± 0,5 | 73,3 ± 0,8 | não medido | 76,1 ± 1,6 | 113,4 ± 1,2 |
| word-count | 165,7 ± 0,4 | 121,5 ± 0,3 | não medido | 248,3 ± 1,8 | 285,8 ± 2,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
