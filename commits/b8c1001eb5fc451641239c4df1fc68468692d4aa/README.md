# Aprovado: b8c1001

Validado no host da sessão em 2026-12-28T17:52:01.401Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 3 s |
| Testes das ferramentas | ✅ passou | 53 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 12108032: 2215 s |
| Comparação no Linux | ✅ passou | 1713 s |
| Comparação no Windows (Wine) | ✅ passou | 1234 s |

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

Compilador: types com SHA-256 a736ddbb4ad2. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 536,5 ± 2,5 | 132,6 ± 1,0 | 287,9 ± 4,9 | 211,7 ± 4,4 | 218,4 ± 5,5 |
| calculator | 104,9 ± 1,6 | 78,2 ± 1,3 | 338,8 ± 7,2 | 131,2 ± 1,2 | 134,7 ± 1,3 |
| crc32c | 4.764,0 ± 85,9 | 747,4 ± 11,7 | 2.943,4 ± 45,0 | 1.116,2 ± 15,1 | 1.126,7 ± 14,6 |
| crc32c-raw | 748,4 ± 3,3 | 223,8 ± 1,7 | 430,6 ± 4,3 | 255,5 ± 1,7 | 258,0 ± 1,1 |
| csv-sum | 114,2 ± 0,6 | 102,3 ± 0,3 | 474,9 ± 4,4 | 145,4 ± 1,0 | 149,4 ± 1,1 |
| exit-zero | 3,0 ± 0,1 | 2,8 ± 0,1 | 57,6 ± 1,3 | 2,3 ± 0,1 | 3,7 ± 0,2 |
| fibonacci | 142,1 ± 1,8 | 73,6 ± 1,1 | 350,4 ± 6,4 | 120,7 ± 2,1 | 121,6 ± 2,1 |
| graph-coloring | 212,9 ± 2,2 | 118,3 ± 1,5 | 1.196,9 ± 10,0 | 530,6 ± 10,6 | 537,8 ± 8,6 |
| grep | 67,9 ± 0,5 | 42,5 ± 0,3 | 250,2 ± 1,8 | 74,4 ± 0,6 | 76,8 ± 0,7 |
| json-reader | 313,1 ± 4,4 | 242,6 ± 2,7 | 524,7 ± 8,3 | 454,9 ± 15,9 | 460,7 ± 17,5 |
| life | 334,7 ± 0,7 | 119,3 ± 0,5 | 426,1 ± 4,4 | 232,6 ± 0,7 | 235,3 ± 0,8 |
| lzw | 373,9 ± 7,8 | 172,0 ± 4,7 | 1.351,9 ± 44,0 | 765,0 ± 18,5 | 765,4 ± 15,6 |
| matmul | 81,6 ± 0,9 | 33,5 ± 0,4 | 133,1 ± 1,5 | 48,7 ± 0,9 | 51,0 ± 0,8 |
| merge-sort | 234,7 ± 3,0 | 110,4 ± 1,3 | 566,3 ± 7,4 | 258,7 ± 4,1 | 258,2 ± 2,9 |
| parser-tables | 219,7 ± 6,3 | 154,6 ± 3,5 | 1.182,8 ± 61,3 | 686,8 ± 14,4 | 690,3 ± 12,8 |
| primes | 491,6 ± 11,6 | 256,0 ± 5,5 | 384,6 ± 12,2 | 267,6 ± 7,5 | 273,0 ± 9,0 |
| sat-solver | 1.044,0 ± 12,5 | 536,0 ± 8,3 | 1.802,5 ± 46,5 | 1.313,4 ± 22,4 | 1.315,0 ± 28,2 |
| search-tree | 454,7 ± 7,9 | 320,1 ± 10,4 | 648,9 ± 18,0 | 409,6 ± 11,1 | 406,4 ± 10,4 |
| spatial-index | 326,5 ± 6,2 | 252,3 ± 4,1 | 1.273,4 ± 32,3 | 693,8 ± 17,6 | 700,1 ± 26,1 |
| text-columns | 25,0 ± 0,5 | 18,3 ± 0,3 | 175,1 ± 6,3 | 48,7 ± 1,0 | 51,0 ± 1,3 |
| word-count | 145,1 ± 2,5 | 81,9 ± 2,3 | 680,2 ± 11,8 | 227,9 ± 3,8 | 232,9 ± 4,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 9c10e2db7646. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 567,4 ± 3,7 | 161,6 ± 1,7 | não medido | 248,7 ± 3,9 | 288,9 ± 3,2 |
| calculator | 300,7 ± 4,4 | 274,5 ± 5,0 | não medido | 162,2 ± 3,1 | 200,6 ± 3,7 |
| crc32c | 4.710,9 ± 41,1 | 770,6 ± 6,1 | não medido | 1.145,6 ± 20,4 | 1.185,2 ± 19,2 |
| crc32c-raw | 879,2 ± 6,9 | 281,3 ± 4,0 | não medido | 290,4 ± 2,7 | 328,5 ± 3,4 |
| csv-sum | 313,6 ± 6,7 | 327,3 ± 4,4 | não medido | 183,2 ± 3,6 | 225,4 ± 4,6 |
| exit-zero | 37,6 ± 1,5 | 37,7 ± 1,6 | não medido | 35,5 ± 1,4 | 76,9 ± 3,1 |
| fibonacci | 190,6 ± 2,7 | 106,1 ± 3,7 | não medido | 150,7 ± 2,5 | 192,3 ± 2,7 |
| graph-coloring | 254,9 ± 5,5 | 160,9 ± 2,2 | não medido | 601,4 ± 9,3 | 645,8 ± 14,5 |
| grep | 109,2 ± 2,1 | 89,7 ± 2,0 | não medido | 115,5 ± 2,3 | 157,5 ± 2,8 |
| json-reader | 636,2 ± 4,1 | 539,6 ± 6,8 | não medido | 465,3 ± 6,7 | 504,1 ± 10,4 |
| life | 386,5 ± 4,1 | 153,2 ± 0,9 | não medido | 262,6 ± 3,0 | 300,8 ± 4,0 |
| lzw | 440,9 ± 16,5 | 230,3 ± 7,0 | não medido | 844,7 ± 20,2 | 878,2 ± 30,2 |
| matmul | 120,7 ± 3,6 | 67,9 ± 2,0 | não medido | 84,9 ± 3,9 | 126,1 ± 3,6 |
| merge-sort | 347,7 ± 4,3 | 230,9 ± 4,6 | não medido | 293,8 ± 4,3 | 329,8 ± 6,4 |
| parser-tables | 361,9 ± 3,3 | 315,8 ± 2,3 | não medido | 670,6 ± 5,1 | 716,6 ± 9,6 |
| primes | 396,9 ± 35,9 | 234,8 ± 8,1 | não medido | 250,1 ± 11,2 | 290,3 ± 10,2 |
| sat-solver | 1.067,6 ± 14,7 | 554,7 ± 8,2 | não medido | 1.308,0 ± 33,3 | 1.365,3 ± 30,8 |
| search-tree | 581,5 ± 12,3 | 487,2 ± 11,1 | não medido | 475,9 ± 11,6 | 519,6 ± 8,9 |
| spatial-index | 437,3 ± 11,6 | 342,8 ± 9,1 | não medido | 761,6 ± 31,9 | 794,8 ± 37,8 |
| text-columns | 87,6 ± 3,5 | 79,5 ± 2,2 | não medido | 84,5 ± 2,5 | 129,4 ± 6,9 |
| word-count | 170,2 ± 2,8 | 123,2 ± 1,7 | não medido | 254,6 ± 4,1 | 295,0 ± 4,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
