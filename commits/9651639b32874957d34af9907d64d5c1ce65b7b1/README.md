# Aprovado: 9651639

Validado no host da sessão em 2026-12-27T12:40:29.922Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 49 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 9851235: 1837 s |
| Comparação no Linux | ✅ passou | 1707 s |
| Comparação no Windows (Wine) | ✅ passou | 1293 s |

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

Compilador: types com SHA-256 d3d70a770b34. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 533,3 ± 3,7 | 132,1 ± 1,5 | 289,9 ± 6,6 | 209,8 ± 5,4 | 212,9 ± 3,6 |
| calculator | 104,1 ± 0,5 | 78,1 ± 0,5 | 340,4 ± 5,1 | 131,1 ± 1,4 | 135,1 ± 1,7 |
| crc32c | 4.655,4 ± 12,7 | 738,4 ± 1,2 | 2.885,9 ± 14,3 | 1.100,4 ± 4,0 | 1.103,9 ± 4,5 |
| crc32c-raw | 749,5 ± 3,3 | 224,2 ± 1,0 | 435,4 ± 4,6 | 257,1 ± 1,1 | 258,7 ± 1,4 |
| csv-sum | 114,7 ± 0,8 | 102,7 ± 0,6 | 479,4 ± 15,2 | 145,9 ± 1,7 | 148,9 ± 2,7 |
| exit-zero | 3,1 ± 0,1 | 3,1 ± 0,2 | 61,6 ± 1,6 | 2,4 ± 0,2 | 3,9 ± 0,2 |
| fibonacci | 140,0 ± 1,5 | 72,8 ± 0,7 | 344,1 ± 3,3 | 119,0 ± 0,9 | 120,1 ± 0,7 |
| graph-coloring | 209,7 ± 1,2 | 117,7 ± 1,0 | 1.194,6 ± 10,0 | 523,7 ± 5,9 | 532,5 ± 4,9 |
| grep | 68,3 ± 0,5 | 43,0 ± 0,4 | 255,2 ± 4,0 | 75,9 ± 0,9 | 77,6 ± 0,5 |
| json-reader | 313,3 ± 2,1 | 239,7 ± 2,6 | 518,9 ± 10,0 | 442,7 ± 9,2 | 440,6 ± 7,8 |
| life | 337,8 ± 1,7 | 119,5 ± 1,1 | 438,3 ± 5,1 | 234,9 ± 2,2 | 237,1 ± 2,1 |
| lzw | 379,0 ± 6,5 | 173,2 ± 2,6 | 1.377,7 ± 39,4 | 770,6 ± 12,8 | 771,6 ± 8,9 |
| matmul | 84,2 ± 1,9 | 34,7 ± 0,4 | 141,2 ± 2,8 | 52,0 ± 1,9 | 53,7 ± 1,4 |
| merge-sort | 236,3 ± 3,6 | 110,7 ± 1,0 | 579,6 ± 10,9 | 261,8 ± 3,2 | 262,3 ± 5,5 |
| parser-tables | 208,8 ± 2,8 | 145,6 ± 1,5 | 1.117,4 ± 36,6 | 650,8 ± 9,3 | 665,9 ± 10,3 |
| primes | 349,6 ± 24,0 | 192,9 ± 14,0 | 315,0 ± 13,3 | 204,7 ± 13,5 | 212,2 ± 14,8 |
| sat-solver | 1.025,7 ± 7,3 | 528,1 ± 4,9 | 1.843,8 ± 62,8 | 1.293,1 ± 15,2 | 1.291,2 ± 18,1 |
| search-tree | 462,3 ± 14,2 | 323,2 ± 13,7 | 671,8 ± 30,8 | 425,5 ± 23,4 | 431,8 ± 18,2 |
| spatial-index | 342,3 ± 6,7 | 276,5 ± 11,4 | 1.410,7 ± 51,9 | 765,7 ± 24,7 | 778,5 ± 29,7 |
| text-columns | 26,0 ± 0,8 | 19,6 ± 0,8 | 195,8 ± 4,3 | 53,7 ± 1,9 | 55,9 ± 1,7 |
| word-count | 147,1 ± 3,8 | 82,9 ± 1,7 | 707,8 ± 24,3 | 242,3 ± 5,8 | 246,3 ± 5,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 25cd7f7bdd7b. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 596,7 ± 7,6 | 173,9 ± 5,3 | não medido | 268,8 ± 2,2 | 319,6 ± 7,3 |
| calculator | 319,0 ± 4,9 | 295,1 ± 7,1 | não medido | 175,0 ± 2,9 | 222,1 ± 7,2 |
| crc32c | 4.786,3 ± 42,1 | 778,3 ± 2,8 | não medido | 1.171,0 ± 7,8 | 1.216,9 ± 14,4 |
| crc32c-raw | 888,5 ± 7,5 | 288,6 ± 4,5 | não medido | 297,3 ± 2,5 | 339,5 ± 3,9 |
| csv-sum | 324,6 ± 6,5 | 340,7 ± 3,4 | não medido | 196,6 ± 3,1 | 245,0 ± 6,8 |
| exit-zero | 37,7 ± 1,6 | 37,5 ± 2,0 | não medido | 36,4 ± 2,3 | 79,1 ± 2,7 |
| fibonacci | 193,6 ± 2,7 | 109,4 ± 2,8 | não medido | 152,0 ± 2,8 | 197,9 ± 3,0 |
| graph-coloring | 261,6 ± 5,3 | 164,7 ± 2,6 | não medido | 628,0 ± 15,2 | 681,5 ± 15,9 |
| grep | 107,0 ± 2,6 | 86,7 ± 2,1 | não medido | 113,6 ± 3,0 | 151,8 ± 4,0 |
| json-reader | 646,6 ± 5,2 | 551,9 ± 4,5 | não medido | 480,1 ± 6,5 | 527,9 ± 8,1 |
| life | 393,8 ± 3,1 | 159,5 ± 1,9 | não medido | 271,7 ± 3,2 | 312,1 ± 3,6 |
| lzw | 449,0 ± 6,8 | 234,0 ± 4,4 | não medido | 850,2 ± 8,7 | 888,7 ± 12,9 |
| matmul | 116,2 ± 2,4 | 67,0 ± 1,7 | não medido | 81,9 ± 2,7 | 122,4 ± 2,0 |
| merge-sort | 351,9 ± 2,7 | 234,1 ± 2,8 | não medido | 298,5 ± 2,2 | 339,3 ± 4,0 |
| parser-tables | 384,9 ± 5,7 | 335,8 ± 5,6 | não medido | 727,1 ± 12,1 | 777,4 ± 13,8 |
| primes | 489,7 ± 12,9 | 296,7 ± 8,9 | não medido | 310,0 ± 8,0 | 350,5 ± 9,8 |
| sat-solver | 1.133,4 ± 24,3 | 584,4 ± 9,9 | não medido | 1.416,6 ± 33,3 | 1.476,6 ± 35,5 |
| search-tree | 608,2 ± 10,3 | 514,2 ± 12,0 | não medido | 507,5 ± 10,4 | 555,3 ± 16,9 |
| spatial-index | 443,7 ± 6,8 | 354,8 ± 7,4 | não medido | 810,8 ± 27,5 | 856,8 ± 25,1 |
| text-columns | 85,5 ± 1,8 | 78,7 ± 1,8 | não medido | 84,8 ± 2,1 | 127,6 ± 3,8 |
| word-count | 174,4 ± 1,5 | 128,6 ± 1,5 | não medido | 267,0 ± 2,6 | 307,8 ± 4,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
