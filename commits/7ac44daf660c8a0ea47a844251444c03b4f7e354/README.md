# Aprovado: 7ac44da

Validado no host da sessão em 2026-12-28T02:36:35.939Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 39 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 8045645: 1316 s |
| Comparação no Linux | ✅ passou | 1181 s |
| Comparação no Windows (Wine) | ✅ passou | 865 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c | instruções | medidas anteriores | 9.865.011.362 | 12.817.795.424 | 29,9% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.099.896.544 | 5,4% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,88 | 1,35 | 54,3% |  |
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

Compilador: types com SHA-256 ced1c3549556. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 325,8 ± 1,1 | 83,6 ± 0,5 | 180,7 ± 1,4 | 140,4 ± 0,4 | 144,2 ± 0,7 |
| calculator | 73,2 ± 0,6 | 56,6 ± 0,1 | 216,3 ± 1,9 | 94,6 ± 0,3 | 97,7 ± 0,6 |
| crc32c | 3.240,9 ± 23,8 | 706,0 ± 3,6 | 2.470,1 ± 23,5 | 633,8 ± 7,6 | 633,1 ± 7,8 |
| crc32c-raw | 233,0 ± 1,0 | 192,1 ± 0,7 | 346,0 ± 1,9 | 193,5 ± 1,2 | 194,8 ± 0,8 |
| csv-sum | 80,8 ± 0,3 | 77,0 ± 0,5 | 382,3 ± 7,8 | 125,5 ± 3,1 | 128,6 ± 3,2 |
| exit-zero | 2,2 ± 0,1 | 2,2 ± 0,1 | 46,1 ± 0,9 | 2,0 ± 0,1 | 3,0 ± 0,1 |
| fibonacci | 117,5 ± 0,1 | 58,1 ± 0,1 | 253,4 ± 1,2 | 100,3 ± 0,2 | 101,9 ± 0,1 |
| graph-coloring | 149,7 ± 1,9 | 92,3 ± 0,7 | 888,3 ± 14,2 | 365,8 ± 3,2 | 370,4 ± 2,9 |
| grep | 50,7 ± 0,2 | 33,9 ± 0,1 | 197,5 ± 1,3 | 63,8 ± 0,7 | 65,2 ± 0,6 |
| json-reader | 220,1 ± 0,7 | 167,5 ± 1,0 | 361,7 ± 4,5 | 391,8 ± 9,4 | 397,7 ± 5,8 |
| life | 191,0 ± 0,6 | 96,4 ± 0,6 | 360,8 ± 2,3 | 178,0 ± 0,9 | 180,1 ± 0,8 |
| lzw | 216,9 ± 3,8 | 143,2 ± 2,4 | 1.114,1 ± 16,7 | 576,1 ± 7,4 | 576,2 ± 10,6 |
| matmul | 61,1 ± 0,3 | 16,1 ± 0,2 | 101,9 ± 0,4 | 36,7 ± 0,3 | 38,7 ± 0,2 |
| merge-sort | 167,1 ± 0,4 | 96,6 ± 0,3 | 469,3 ± 3,8 | 189,5 ± 1,4 | 191,6 ± 1,0 |
| parser-tables | 147,7 ± 1,6 | 112,0 ± 1,2 | 795,8 ± 19,8 | 530,0 ± 11,9 | 534,4 ± 10,1 |
| primes | 151,6 ± 1,7 | 100,6 ± 1,2 | 182,9 ± 2,5 | 106,1 ± 1,2 | 107,2 ± 1,2 |
| sat-solver | 628,9 ± 6,3 | 406,7 ± 4,9 | 1.226,0 ± 7,5 | 870,4 ± 9,6 | 870,8 ± 7,6 |
| search-tree | 226,9 ± 17,1 | 250,6 ± 16,1 | 503,9 ± 44,2 | 284,9 ± 31,4 | 261,2 ± 29,7 |
| spatial-index | 209,9 ± 1,8 | 183,2 ± 1,9 | 703,1 ± 14,4 | 377,3 ± 4,6 | 379,1 ± 8,8 |
| text-columns | 18,3 ± 0,2 | 13,4 ± 0,1 | 118,1 ± 0,9 | 33,6 ± 0,3 | 36,1 ± 0,3 |
| word-count | 106,3 ± 1,0 | 65,0 ± 0,3 | 548,9 ± 5,3 | 195,6 ± 2,3 | 197,5 ± 2,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 93fc88c6ab34. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 349,0 ± 0,8 | 108,6 ± 0,5 | não medido | 165,3 ± 0,5 | 198,5 ± 0,7 |
| calculator | 208,8 ± 0,9 | 200,3 ± 1,1 | não medido | 118,3 ± 0,7 | 150,1 ± 0,9 |
| crc32c | 3.376,7 ± 11,8 | 709,3 ± 1,9 | não medido | 661,3 ± 2,4 | 691,9 ± 3,3 |
| crc32c-raw | 278,9 ± 0,8 | 211,5 ± 0,7 | não medido | 210,7 ± 0,7 | 242,0 ± 1,2 |
| csv-sum | 223,4 ± 0,7 | 225,2 ± 0,5 | não medido | 144,2 ± 1,5 | 175,8 ± 1,7 |
| exit-zero | 27,4 ± 0,2 | 27,3 ± 0,2 | não medido | 26,1 ± 0,3 | 56,1 ± 0,5 |
| fibonacci | 119,0 ± 0,4 | 75,4 ± 0,2 | não medido | 116,2 ± 0,3 | 147,2 ± 0,8 |
| graph-coloring | 180,6 ± 1,6 | 120,3 ± 1,2 | não medido | 398,6 ± 2,8 | 429,4 ± 3,2 |
| grep | 79,4 ± 0,5 | 68,7 ± 0,3 | não medido | 87,2 ± 0,7 | 118,3 ± 0,9 |
| json-reader | 462,8 ± 1,9 | 399,4 ± 1,5 | não medido | 420,4 ± 6,1 | 453,6 ± 4,8 |
| life | 236,2 ± 1,2 | 124,5 ± 1,1 | não medido | 204,8 ± 1,3 | 236,4 ± 2,0 |
| lzw | 281,1 ± 3,0 | 201,7 ± 2,7 | não medido | 612,6 ± 4,5 | 647,1 ± 4,7 |
| matmul | 87,9 ± 1,0 | 42,1 ± 0,6 | não medido | 62,0 ± 0,6 | 94,5 ± 1,0 |
| merge-sort | 236,8 ± 1,3 | 178,7 ± 1,5 | não medido | 219,1 ± 2,5 | 249,7 ± 3,1 |
| parser-tables | 272,8 ± 1,2 | 242,7 ± 1,5 | não medido | 548,1 ± 4,4 | 586,5 ± 2,9 |
| primes | 184,8 ± 4,1 | 132,4 ± 3,2 | não medido | 139,0 ± 3,7 | 170,9 ± 3,5 |
| sat-solver | 690,2 ± 2,7 | 441,4 ± 1,9 | não medido | 955,3 ± 9,5 | 991,3 ± 9,5 |
| search-tree | 344,5 ± 19,9 | 394,2 ± 15,6 | não medido | 346,1 ± 20,2 | 382,2 ± 22,7 |
| spatial-index | 268,2 ± 1,6 | 245,9 ± 1,8 | não medido | 426,5 ± 6,7 | 460,2 ± 10,1 |
| text-columns | 60,0 ± 0,3 | 54,1 ± 0,6 | não medido | 60,2 ± 0,4 | 90,9 ± 0,8 |
| word-count | 129,6 ± 0,6 | 90,1 ± 0,4 | não medido | 206,3 ± 1,4 | 236,4 ± 1,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
