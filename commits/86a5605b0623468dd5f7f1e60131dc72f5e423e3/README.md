# Aprovado: 86a5605

Validado no host da sessão em 2026-12-26T04:43:42.585Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 42 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 8824160: 1331 s |
| Comparação no Linux | ✅ passou | 1605 s |
| Comparação no Windows (Wine) | ✅ passou | 1143 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c | instruções | medidas anteriores | 9.865.011.362 | 12.817.795.424 | 29,9% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.089.496.260 | 4,4% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.083 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 34.202 | 15,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.509 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.756 | 15,1% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.609 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.122 | 20,9% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 28.160 | 12,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 73.728 | 14,3% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 17.920 | 19.968 | 11,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 19a06553b759. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 532,1 ± 1,0 | 130,3 ± 0,5 | 272,6 ± 4,1 | 209,6 ± 1,5 | 214,1 ± 4,2 |
| calculator | 103,3 ± 0,6 | 77,1 ± 0,3 | 310,2 ± 4,4 | 121,1 ± 1,9 | 123,2 ± 1,5 |
| crc32c | 4.624,4 ± 4,4 | 725,7 ± 1,5 | 2.858,2 ± 8,0 | 1.087,9 ± 3,6 | 1.089,4 ± 2,7 |
| crc32c-raw | 734,3 ± 2,5 | 214,5 ± 0,7 | 414,4 ± 2,0 | 247,0 ± 0,5 | 248,6 ± 0,7 |
| csv-sum | 113,3 ± 0,8 | 101,6 ± 0,7 | 465,3 ± 7,2 | 137,3 ± 2,2 | 140,1 ± 1,4 |
| exit-zero | 3,1 ± 0,1 | 3,1 ± 0,1 | 55,9 ± 1,2 | 2,4 ± 0,1 | 3,3 ± 0,1 |
| fibonacci | 140,0 ± 0,8 | 72,4 ± 0,5 | 337,3 ± 3,2 | 119,0 ± 0,7 | 119,6 ± 0,6 |
| graph-coloring | 213,1 ± 2,5 | 118,4 ± 1,3 | 1.199,6 ± 20,6 | 532,1 ± 7,3 | 539,4 ± 6,9 |
| grep | 67,7 ± 0,4 | 42,3 ± 0,6 | 246,3 ± 4,7 | 72,8 ± 1,1 | 74,3 ± 0,9 |
| json-reader | 306,7 ± 2,2 | 231,6 ± 2,2 | 515,4 ± 12,9 | 426,5 ± 15,0 | 431,7 ± 13,4 |
| life | 340,2 ± 3,4 | 121,4 ± 2,0 | 434,5 ± 6,8 | 232,0 ± 3,1 | 235,9 ± 2,8 |
| lzw | 371,1 ± 7,4 | 168,5 ± 2,2 | 1.281,8 ± 20,6 | 747,8 ± 13,0 | 741,4 ± 7,3 |
| matmul | 80,3 ± 0,4 | 33,0 ± 0,2 | 124,9 ± 2,3 | 47,7 ± 0,6 | 49,3 ± 0,6 |
| merge-sort | 222,3 ± 0,7 | 103,3 ± 0,5 | 474,8 ± 5,9 | 237,4 ± 0,8 | 238,8 ± 1,4 |
| parser-tables | 191,0 ± 1,3 | 128,4 ± 1,0 | 987,8 ± 9,6 | 598,4 ± 7,3 | 602,5 ± 7,0 |
| primes | 261,2 ± 17,2 | 152,3 ± 13,6 | 269,3 ± 14,1 | 161,7 ± 14,9 | 177,3 ± 13,4 |
| sat-solver | 1.011,8 ± 2,1 | 519,0 ± 1,4 | 1.672,6 ± 11,7 | 1.242,3 ± 8,6 | 1.248,7 ± 8,5 |
| search-tree | 426,7 ± 5,2 | 296,0 ± 4,9 | 583,1 ± 12,6 | 373,0 ± 8,5 | 376,7 ± 7,5 |
| spatial-index | 311,3 ± 3,0 | 232,4 ± 2,7 | 1.079,8 ± 31,8 | 612,9 ± 24,4 | 614,7 ± 11,5 |
| text-columns | 24,0 ± 0,3 | 17,6 ± 0,2 | 153,3 ± 1,5 | 42,5 ± 0,5 | 44,5 ± 0,4 |
| word-count | 137,9 ± 0,4 | 76,7 ± 0,3 | 601,0 ± 2,7 | 195,4 ± 2,4 | 197,7 ± 1,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 4a62237f97b5. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 564,4 ± 4,7 | 161,4 ± 1,6 | não medido | 248,1 ± 1,7 | 286,3 ± 3,6 |
| calculator | 297,0 ± 2,2 | 272,2 ± 1,8 | não medido | 153,2 ± 1,6 | 192,5 ± 2,4 |
| crc32c | 4.633,3 ± 14,4 | 754,0 ± 0,9 | não medido | 1.115,8 ± 1,1 | 1.150,9 ± 2,8 |
| crc32c-raw | 849,1 ± 2,9 | 262,5 ± 0,8 | não medido | 274,4 ± 0,6 | 309,8 ± 0,7 |
| csv-sum | 300,3 ± 1,0 | 316,8 ± 1,5 | não medido | 159,3 ± 1,1 | 195,4 ± 1,5 |
| exit-zero | 32,0 ± 0,3 | 32,0 ± 0,2 | não medido | 30,5 ± 0,2 | 64,9 ± 0,7 |
| fibonacci | 181,2 ± 0,3 | 99,0 ± 0,3 | não medido | 142,4 ± 0,4 | 177,2 ± 0,4 |
| graph-coloring | 236,8 ± 1,8 | 149,2 ± 0,9 | não medido | 523,0 ± 8,8 | 562,8 ± 9,6 |
| grep | 98,4 ± 0,6 | 79,0 ± 0,6 | não medido | 99,9 ± 0,8 | 136,2 ± 1,1 |
| json-reader | 600,9 ± 2,6 | 508,3 ± 2,8 | não medido | 411,5 ± 7,2 | 449,0 ± 7,4 |
| life | 381,0 ± 0,4 | 150,4 ± 0,5 | não medido | 260,0 ± 0,5 | 295,3 ± 1,1 |
| lzw | 396,4 ± 4,3 | 207,3 ± 1,6 | não medido | 746,8 ± 3,9 | 783,6 ± 4,3 |
| matmul | 110,0 ± 1,2 | 63,2 ± 0,7 | não medido | 76,5 ± 1,0 | 113,6 ± 1,7 |
| merge-sort | 333,5 ± 1,1 | 219,2 ± 0,9 | não medido | 266,5 ± 2,4 | 301,3 ± 2,9 |
| parser-tables | 333,8 ± 1,2 | 288,7 ± 1,5 | não medido | 630,7 ± 9,9 | 672,4 ± 7,8 |
| primes | 278,7 ± 14,1 | 191,4 ± 17,3 | não medido | 208,6 ± 15,6 | 230,0 ± 15,7 |
| sat-solver | 1.046,3 ± 2,9 | 546,8 ± 1,2 | não medido | 1.271,9 ± 10,5 | 1.308,2 ± 5,2 |
| search-tree | 503,0 ± 14,8 | 393,4 ± 15,3 | não medido | 395,5 ± 8,1 | 438,4 ± 9,5 |
| spatial-index | 397,5 ± 2,5 | 301,8 ± 3,2 | não medido | 607,5 ± 21,4 | 648,4 ± 17,0 |
| text-columns | 77,1 ± 0,2 | 71,3 ± 0,4 | não medido | 70,8 ± 0,4 | 105,7 ± 0,6 |
| word-count | 163,8 ± 0,7 | 119,3 ± 0,7 | não medido | 232,4 ± 2,5 | 268,7 ± 3,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
