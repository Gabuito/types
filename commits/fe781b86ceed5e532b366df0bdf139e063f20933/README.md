# Aprovado: fe781b8

Validado no host da sessão em 2026-12-27T22:09:01.099Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 39 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 16676891: 1376 s |
| Comparação no Linux | ✅ passou | 1256 s |
| Comparação no Windows (Wine) | ✅ passou | 844 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c | instruções | medidas anteriores | 9.865.011.362 | 12.817.795.424 | 29,9% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.099.896.544 | 5,4% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,88 | 1,32 | 50,1% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 41.638 | 46.790 | 12,4% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.084 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 34.203 | 15,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.757 | 15,1% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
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

Compilador: types com SHA-256 3f171faa4e61. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 333,6 ± 5,6 | 85,7 ± 2,1 | 190,4 ± 7,3 | 144,1 ± 5,3 | 147,0 ± 1,9 |
| calculator | 73,9 ± 0,7 | 57,1 ± 0,3 | 222,5 ± 5,0 | 95,0 ± 0,6 | 98,0 ± 1,3 |
| crc32c | 3.307,4 ± 40,1 | 715,1 ± 6,2 | 2.532,9 ± 48,9 | 642,2 ± 6,6 | 645,6 ± 14,8 |
| crc32c-raw | 233,9 ± 5,3 | 189,0 ± 1,7 | 351,6 ± 14,9 | 192,1 ± 4,5 | 191,6 ± 2,0 |
| csv-sum | 82,6 ± 2,4 | 78,3 ± 1,3 | 406,0 ± 22,5 | 124,7 ± 2,7 | 128,1 ± 2,5 |
| exit-zero | 2,4 ± 0,1 | 2,2 ± 0,1 | 44,7 ± 0,9 | 2,2 ± 0,3 | 3,1 ± 0,1 |
| fibonacci | 120,1 ± 2,6 | 59,0 ± 0,6 | 259,8 ± 5,6 | 101,9 ± 0,9 | 103,0 ± 1,2 |
| graph-coloring | 155,9 ± 12,8 | 96,8 ± 7,0 | 934,7 ± 98,9 | 424,6 ± 48,1 | 390,1 ± 41,1 |
| grep | 51,4 ± 0,7 | 34,3 ± 0,3 | 203,4 ± 5,9 | 63,9 ± 1,5 | 65,1 ± 0,8 |
| json-reader | 227,8 ± 8,8 | 171,7 ± 5,6 | 406,1 ± 23,6 | 395,5 ± 14,2 | 408,0 ± 20,3 |
| life | 198,0 ± 6,0 | 98,7 ± 5,5 | 373,4 ± 6,3 | 185,7 ± 11,0 | 188,7 ± 4,6 |
| lzw | 219,5 ± 5,7 | 146,2 ± 2,0 | 1.097,3 ± 24,2 | 564,9 ± 11,2 | 564,4 ± 5,9 |
| matmul | 62,4 ± 0,7 | 16,5 ± 0,1 | 107,0 ± 1,7 | 38,7 ± 1,0 | 40,1 ± 1,1 |
| merge-sort | 168,0 ± 0,8 | 96,3 ± 0,3 | 463,9 ± 6,1 | 187,1 ± 2,3 | 188,3 ± 1,8 |
| parser-tables | 152,5 ± 4,2 | 116,2 ± 3,3 | 908,1 ± 49,5 | 552,2 ± 36,7 | 556,8 ± 21,9 |
| primes | 160,9 ± 7,1 | 105,9 ± 6,0 | 209,3 ± 22,2 | 118,1 ± 9,9 | 114,4 ± 6,5 |
| sat-solver | 660,8 ± 9,9 | 426,4 ± 6,2 | 1.411,1 ± 68,5 | 920,7 ± 37,9 | 913,0 ± 20,7 |
| search-tree | 226,8 ± 7,2 | 246,9 ± 4,2 | 477,9 ± 16,8 | 260,6 ± 9,1 | 257,8 ± 8,1 |
| spatial-index | 215,0 ± 1,4 | 187,1 ± 1,3 | 750,8 ± 11,7 | 396,1 ± 6,8 | 400,6 ± 9,3 |
| text-columns | 18,3 ± 0,2 | 13,6 ± 0,1 | 123,3 ± 1,6 | 34,5 ± 0,4 | 36,6 ± 0,3 |
| word-count | 108,2 ± 0,6 | 65,9 ± 0,4 | 541,8 ± 13,0 | 197,2 ± 2,1 | 199,3 ± 2,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 7f2545f13e3e. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 354,6 ± 1,0 | 109,3 ± 0,7 | não medido | 166,7 ± 0,6 | 199,1 ± 1,7 |
| calculator | 209,3 ± 1,0 | 200,8 ± 1,5 | não medido | 118,6 ± 0,7 | 150,3 ± 1,2 |
| crc32c | 3.382,6 ± 3,5 | 710,7 ± 0,7 | não medido | 664,7 ± 1,1 | 695,0 ± 1,9 |
| crc32c-raw | 279,6 ± 1,8 | 211,6 ± 0,6 | não medido | 211,1 ± 0,8 | 240,9 ± 1,0 |
| csv-sum | 225,3 ± 0,9 | 226,3 ± 0,8 | não medido | 142,5 ± 2,3 | 175,5 ± 2,5 |
| exit-zero | 26,6 ± 0,3 | 26,3 ± 0,4 | não medido | 25,4 ± 0,3 | 54,8 ± 0,5 |
| fibonacci | 118,5 ± 0,5 | 74,7 ± 0,4 | não medido | 115,8 ± 0,6 | 145,3 ± 1,0 |
| graph-coloring | 179,9 ± 1,3 | 121,0 ± 1,2 | não medido | 398,2 ± 2,8 | 431,8 ± 3,5 |
| grep | 78,3 ± 0,6 | 67,5 ± 0,7 | não medido | 84,9 ± 0,8 | 114,0 ± 1,0 |
| json-reader | 456,7 ± 2,4 | 396,1 ± 1,9 | não medido | 409,5 ± 7,8 | 440,9 ± 5,9 |
| life | 234,0 ± 0,7 | 122,9 ± 0,6 | não medido | 203,3 ± 0,6 | 233,4 ± 0,6 |
| lzw | 268,6 ± 2,7 | 194,5 ± 2,3 | não medido | 589,3 ± 5,9 | 614,2 ± 5,5 |
| matmul | 85,0 ± 0,3 | 40,1 ± 0,3 | não medido | 59,5 ± 0,3 | 89,5 ± 0,6 |
| merge-sort | 234,6 ± 0,4 | 176,8 ± 0,6 | não medido | 211,7 ± 1,3 | 240,3 ± 0,9 |
| parser-tables | 268,0 ± 1,2 | 239,1 ± 1,3 | não medido | 532,8 ± 4,5 | 566,8 ± 7,0 |
| primes | 172,7 ± 1,6 | 123,4 ± 2,4 | não medido | 127,5 ± 2,0 | 157,5 ± 1,9 |
| sat-solver | 674,6 ± 1,2 | 431,7 ± 1,5 | não medido | 907,0 ± 4,4 | 937,4 ± 3,5 |
| search-tree | 292,3 ± 11,0 | 336,8 ± 13,8 | não medido | 276,6 ± 15,1 | 304,0 ± 13,9 |
| spatial-index | 267,8 ± 1,5 | 245,1 ± 2,2 | não medido | 414,9 ± 5,6 | 451,7 ± 7,9 |
| text-columns | 58,0 ± 0,4 | 52,9 ± 0,4 | não medido | 59,3 ± 0,2 | 88,7 ± 0,9 |
| word-count | 128,9 ± 0,7 | 90,1 ± 0,7 | não medido | 212,3 ± 3,4 | 239,4 ± 3,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
