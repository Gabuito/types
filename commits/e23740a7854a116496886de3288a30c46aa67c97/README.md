# Aprovado: e23740a

Validado no host da sessão em 2026-12-27T07:31:20.112Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 41 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 14825280: 1434 s |
| Comparação no Linux | ✅ passou | 1606 s |
| Comparação no Windows (Wine) | ✅ passou | 1171 s |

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

Compilador: types com SHA-256 492a7635f494. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 532,1 ± 0,4 | 130,5 ± 1,3 | 278,1 ± 3,1 | 207,6 ± 2,8 | 211,6 ± 1,1 |
| calculator | 103,0 ± 0,3 | 77,0 ± 0,3 | 318,2 ± 4,1 | 126,5 ± 0,9 | 129,8 ± 1,1 |
| crc32c | 4.625,3 ± 5,1 | 733,0 ± 1,0 | 2.861,6 ± 4,0 | 1.094,8 ± 1,7 | 1.096,1 ± 1,4 |
| crc32c-raw | 741,0 ± 1,8 | 220,3 ± 0,8 | 421,5 ± 2,0 | 253,0 ± 0,7 | 254,5 ± 0,8 |
| csv-sum | 113,0 ± 0,4 | 101,3 ± 0,3 | 452,1 ± 4,2 | 140,1 ± 1,1 | 143,5 ± 1,3 |
| exit-zero | 2,4 ± 0,1 | 2,4 ± 0,1 | 52,8 ± 1,0 | 2,0 ± 0,0 | 3,1 ± 0,1 |
| fibonacci | 138,3 ± 0,4 | 71,3 ± 0,2 | 334,4 ± 1,5 | 117,2 ± 0,2 | 118,8 ± 0,2 |
| graph-coloring | 205,8 ± 0,9 | 114,6 ± 0,5 | 1.129,6 ± 10,6 | 495,7 ± 3,4 | 501,3 ± 5,1 |
| grep | 67,0 ± 0,3 | 41,9 ± 0,2 | 241,0 ± 1,7 | 72,6 ± 0,5 | 74,5 ± 0,5 |
| json-reader | 307,5 ± 0,9 | 234,7 ± 1,3 | 492,7 ± 4,0 | 411,3 ± 4,4 | 419,6 ± 5,3 |
| life | 333,7 ± 0,4 | 118,4 ± 0,2 | 416,9 ± 2,5 | 231,2 ± 0,4 | 233,1 ± 0,3 |
| lzw | 356,0 ± 3,1 | 166,8 ± 1,3 | 1.286,0 ± 9,7 | 739,5 ± 4,6 | 740,5 ± 5,0 |
| matmul | 80,5 ± 0,4 | 33,1 ± 0,2 | 129,8 ± 1,9 | 48,0 ± 0,5 | 50,1 ± 0,4 |
| merge-sort | 224,0 ± 0,6 | 105,6 ± 0,5 | 519,9 ± 5,2 | 244,6 ± 1,3 | 246,5 ± 1,0 |
| parser-tables | 204,2 ± 1,2 | 142,7 ± 1,0 | 1.020,8 ± 15,0 | 624,9 ± 6,8 | 632,8 ± 11,3 |
| primes | 257,0 ± 20,0 | 151,3 ± 11,9 | 276,1 ± 9,5 | 170,9 ± 10,6 | 167,8 ± 15,0 |
| sat-solver | 1.010,6 ± 2,0 | 517,6 ± 1,0 | 1.677,1 ± 12,8 | 1.240,5 ± 6,1 | 1.246,0 ± 3,4 |
| search-tree | 433,4 ± 7,6 | 302,1 ± 10,2 | 616,2 ± 18,7 | 386,8 ± 11,0 | 388,7 ± 10,6 |
| spatial-index | 315,4 ± 2,6 | 237,6 ± 4,6 | 1.128,6 ± 38,2 | 624,0 ± 9,7 | 638,1 ± 16,5 |
| text-columns | 23,9 ± 0,1 | 17,6 ± 0,2 | 159,9 ± 3,3 | 44,6 ± 0,6 | 47,0 ± 0,4 |
| word-count | 138,9 ± 0,3 | 78,0 ± 0,3 | 638,3 ± 2,9 | 213,3 ± 1,3 | 217,1 ± 1,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 12cc5d3a09bf. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 563,6 ± 0,8 | 160,4 ± 1,2 | não medido | 244,5 ± 3,4 | 284,6 ± 2,3 |
| calculator | 296,7 ± 1,1 | 272,2 ± 0,9 | não medido | 157,3 ± 1,9 | 197,6 ± 1,8 |
| crc32c | 4.644,5 ± 14,6 | 761,6 ± 1,2 | não medido | 1.120,9 ± 3,2 | 1.157,7 ± 2,3 |
| crc32c-raw | 864,6 ± 3,8 | 271,0 ± 0,9 | não medido | 282,9 ± 0,9 | 319,6 ± 1,4 |
| csv-sum | 305,4 ± 2,3 | 319,4 ± 1,9 | não medido | 173,8 ± 1,2 | 211,8 ± 1,1 |
| exit-zero | 33,1 ± 0,3 | 33,1 ± 0,2 | não medido | 31,5 ± 0,3 | 68,0 ± 0,5 |
| fibonacci | 182,0 ± 0,5 | 100,0 ± 0,4 | não medido | 143,4 ± 0,4 | 180,2 ± 0,8 |
| graph-coloring | 237,7 ± 1,4 | 150,9 ± 0,9 | não medido | 538,5 ± 6,9 | 578,6 ± 5,5 |
| grep | 100,2 ± 0,8 | 80,7 ± 0,7 | não medido | 104,6 ± 0,5 | 141,4 ± 1,6 |
| json-reader | 613,8 ± 1,5 | 520,9 ± 1,1 | não medido | 438,9 ± 4,0 | 476,0 ± 4,4 |
| life | 382,5 ± 1,4 | 151,7 ± 0,8 | não medido | 259,8 ± 0,6 | 297,7 ± 1,7 |
| lzw | 405,8 ± 4,4 | 217,8 ± 2,1 | não medido | 777,3 ± 7,3 | 814,7 ± 4,2 |
| matmul | 111,0 ± 1,1 | 64,3 ± 0,8 | não medido | 77,8 ± 0,8 | 116,5 ± 1,0 |
| merge-sort | 335,4 ± 0,7 | 221,8 ± 0,6 | não medido | 282,6 ± 2,0 | 319,2 ± 2,4 |
| parser-tables | 362,4 ± 2,5 | 316,7 ± 2,1 | não medido | 674,2 ± 5,9 | 717,9 ± 9,0 |
| primes | 346,6 ± 38,5 | 213,9 ± 14,7 | não medido | 227,1 ± 20,4 | 259,9 ± 24,0 |
| sat-solver | 1.047,4 ± 2,3 | 548,0 ± 1,8 | não medido | 1.265,7 ± 5,4 | 1.307,7 ± 6,0 |
| search-tree | 513,9 ± 21,6 | 414,9 ± 21,7 | não medido | 408,0 ± 19,7 | 448,7 ± 18,2 |
| spatial-index | 407,7 ± 3,3 | 314,9 ± 4,1 | não medido | 674,9 ± 15,3 | 711,2 ± 15,0 |
| text-columns | 78,9 ± 0,4 | 73,3 ± 0,5 | não medido | 76,5 ± 0,7 | 114,7 ± 1,3 |
| word-count | 166,1 ± 0,6 | 122,0 ± 0,6 | não medido | 248,0 ± 3,0 | 287,5 ± 3,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
