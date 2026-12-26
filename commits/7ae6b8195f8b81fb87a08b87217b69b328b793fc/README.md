# Aprovado: 7ae6b81

Validado no host da sessão em 2026-12-26T07:19:45.273Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 44 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 8054456: 1320 s |
| Comparação no Linux | ✅ passou | 1571 s |
| Comparação no Windows (Wine) | ✅ passou | 1185 s |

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

Compilador: types com SHA-256 74944550e349. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 532,0 ± 0,8 | 130,9 ± 1,2 | 273,0 ± 2,6 | 209,9 ± 1,6 | 212,4 ± 1,2 |
| calculator | 103,2 ± 0,3 | 77,2 ± 0,2 | 317,2 ± 3,2 | 123,7 ± 0,9 | 126,5 ± 1,6 |
| crc32c | 4.614,3 ± 3,5 | 724,7 ± 0,9 | 2.848,4 ± 3,0 | 1.085,3 ± 2,7 | 1.087,1 ± 1,7 |
| crc32c-raw | 736,1 ± 3,0 | 216,1 ± 1,3 | 416,1 ± 3,1 | 248,2 ± 1,1 | 249,3 ± 1,0 |
| csv-sum | 112,0 ± 0,4 | 100,6 ± 0,3 | 434,3 ± 6,4 | 130,7 ± 0,9 | 133,8 ± 1,0 |
| exit-zero | 2,7 ± 0,1 | 2,7 ± 0,2 | 50,8 ± 1,9 | 2,1 ± 0,1 | 2,9 ± 0,1 |
| fibonacci | 138,6 ± 0,2 | 71,5 ± 0,2 | 330,7 ± 1,9 | 117,4 ± 0,2 | 118,6 ± 0,3 |
| graph-coloring | 205,6 ± 1,1 | 114,6 ± 0,7 | 1.123,2 ± 10,7 | 491,1 ± 6,4 | 490,2 ± 3,1 |
| grep | 67,0 ± 0,5 | 41,9 ± 0,4 | 236,6 ± 3,4 | 71,0 ± 1,1 | 72,7 ± 1,5 |
| json-reader | 299,9 ± 1,5 | 226,9 ± 1,7 | 480,9 ± 5,7 | 393,2 ± 7,2 | 394,4 ± 7,0 |
| life | 338,7 ± 3,2 | 120,7 ± 1,3 | 428,9 ± 9,3 | 232,6 ± 4,2 | 234,5 ± 3,3 |
| lzw | 361,2 ± 7,0 | 164,5 ± 2,1 | 1.241,3 ± 18,4 | 724,6 ± 7,5 | 735,3 ± 7,3 |
| matmul | 79,8 ± 0,4 | 32,5 ± 0,2 | 121,0 ± 1,3 | 47,0 ± 0,3 | 48,8 ± 0,6 |
| merge-sort | 221,2 ± 0,7 | 102,5 ± 0,4 | 455,8 ± 3,5 | 231,0 ± 1,5 | 231,7 ± 1,9 |
| parser-tables | 188,0 ± 0,6 | 126,0 ± 0,8 | 958,6 ± 10,6 | 589,0 ± 10,2 | 588,5 ± 11,7 |
| primes | 216,1 ± 6,1 | 116,1 ± 9,3 | 224,1 ± 10,4 | 127,3 ± 5,9 | 124,8 ± 7,8 |
| sat-solver | 1.008,9 ± 1,5 | 517,0 ± 0,7 | 1.648,4 ± 9,5 | 1.231,3 ± 7,5 | 1.234,7 ± 5,1 |
| search-tree | 411,3 ± 13,3 | 280,6 ± 13,2 | 562,5 ± 28,4 | 356,0 ± 16,5 | 358,4 ± 14,6 |
| spatial-index | 312,1 ± 5,3 | 235,6 ± 7,7 | 1.122,9 ± 39,7 | 622,1 ± 21,6 | 629,2 ± 28,0 |
| text-columns | 24,1 ± 0,2 | 17,6 ± 0,2 | 158,9 ± 1,6 | 43,9 ± 0,5 | 45,5 ± 0,4 |
| word-count | 137,8 ± 0,6 | 77,0 ± 0,3 | 608,3 ± 5,1 | 198,5 ± 1,9 | 201,1 ± 1,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 2a0f5466e8c6. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 564,9 ± 2,9 | 161,2 ± 1,4 | não medido | 248,6 ± 1,9 | 286,5 ± 2,3 |
| calculator | 297,0 ± 1,4 | 272,7 ± 2,1 | não medido | 154,5 ± 1,5 | 191,4 ± 1,9 |
| crc32c | 4.641,0 ± 17,8 | 755,4 ± 2,3 | não medido | 1.117,8 ± 4,6 | 1.153,6 ± 8,5 |
| crc32c-raw | 853,3 ± 3,3 | 263,4 ± 1,7 | não medido | 276,0 ± 1,4 | 311,6 ± 1,8 |
| csv-sum | 302,2 ± 1,5 | 317,6 ± 1,5 | não medido | 162,1 ± 2,0 | 199,2 ± 2,1 |
| exit-zero | 33,6 ± 0,9 | 33,5 ± 0,6 | não medido | 32,2 ± 0,7 | 68,2 ± 1,1 |
| fibonacci | 182,2 ± 1,2 | 99,8 ± 0,6 | não medido | 143,3 ± 0,6 | 179,5 ± 1,1 |
| graph-coloring | 237,8 ± 1,7 | 150,8 ± 1,1 | não medido | 539,2 ± 7,0 | 569,2 ± 9,6 |
| grep | 98,0 ± 0,5 | 78,5 ± 0,2 | não medido | 98,2 ± 0,9 | 133,0 ± 0,7 |
| json-reader | 603,5 ± 3,0 | 511,0 ± 2,4 | não medido | 421,5 ± 10,1 | 459,1 ± 7,1 |
| life | 383,2 ± 2,2 | 151,6 ± 0,7 | não medido | 262,5 ± 1,7 | 297,2 ± 3,1 |
| lzw | 408,2 ± 6,4 | 211,9 ± 3,6 | não medido | 763,5 ± 10,8 | 798,0 ± 16,0 |
| matmul | 110,9 ± 1,4 | 64,6 ± 1,2 | não medido | 77,7 ± 1,1 | 115,5 ± 1,6 |
| merge-sort | 332,7 ± 1,1 | 218,3 ± 0,5 | não medido | 262,9 ± 1,3 | 297,7 ± 2,2 |
| parser-tables | 335,0 ± 2,3 | 288,4 ± 1,4 | não medido | 638,8 ± 8,7 | 674,5 ± 13,2 |
| primes | 335,1 ± 32,3 | 214,3 ± 14,8 | não medido | 230,8 ± 11,7 | 260,9 ± 16,6 |
| sat-solver | 1.072,2 ± 10,5 | 559,5 ± 6,7 | não medido | 1.300,7 ± 31,9 | 1.368,0 ± 28,5 |
| search-tree | 576,3 ± 12,3 | 482,9 ± 13,1 | não medido | 467,9 ± 13,8 | 513,7 ± 17,3 |
| spatial-index | 429,5 ± 12,1 | 335,4 ± 17,3 | não medido | 766,3 ± 52,6 | 827,5 ± 48,9 |
| text-columns | 83,4 ± 1,6 | 76,7 ± 1,1 | não medido | 80,0 ± 1,3 | 121,1 ± 2,2 |
| word-count | 173,4 ± 2,2 | 126,1 ± 3,0 | não medido | 252,5 ± 5,6 | 292,9 ± 7,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
