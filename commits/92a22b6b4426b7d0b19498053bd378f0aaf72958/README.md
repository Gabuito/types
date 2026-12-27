# Aprovado: 92a22b6

Validado no host da sessão em 2026-12-27T06:23:33.808Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 44 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 9609771: 1467 s |
| Comparação no Linux | ✅ passou | 1576 s |
| Comparação no Windows (Wine) | ✅ passou | 1137 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | instruções | medidas anteriores | 1.256.331.826 | 1.498.222.457 | 19,3% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.076.874.071 | 3,2% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | json-reader | instruções | medidas anteriores | 1.977.473.622 | 2.243.503.737 | 13,5% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.083 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 34.202 | 15,6% |  |
| Linux | matmul | instruções | medidas anteriores | 630.191.379 | 684.191.379 | 8,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.509 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.756 | 15,1% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.609 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.122 | 20,9% |  |
| Linux | spatial-index | tempo do binário, em vezes o C -O0 | medidas anteriores | 1,66 | 2,16 | 29,9% |  |
| Linux | spatial-index | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,68 | 2,20 | 30,5% |  |
| Linux | text-columns | instruções | medidas anteriores | 437.904.771 | 466.743.001 | 6,6% |  |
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

Compilador: types com SHA-256 c55305de2a88. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 390,9 ± 4,0 | 101,0 ± 10,8 | 217,2 ± 5,4 | 191,3 ± 5,9 | 195,6 ± 5,0 |
| calculator | 88,4 ± 5,0 | 67,9 ± 1,5 | 257,1 ± 8,5 | 135,8 ± 4,7 | 139,0 ± 5,6 |
| crc32c | 3.818,5 ± 110,3 | 830,5 ± 19,4 | 2.891,3 ± 56,4 | 2.950,0 ± 102,9 | 2.962,1 ± 53,6 |
| crc32c-raw | 267,7 ± 6,3 | 220,0 ± 5,7 | 401,2 ± 10,9 | 219,6 ± 5,9 | 217,8 ± 6,0 |
| csv-sum | 95,5 ± 2,7 | 91,5 ± 2,0 | 453,9 ± 7,3 | 141,9 ± 3,1 | 144,7 ± 3,2 |
| exit-zero | 2,7 ± 0,1 | 2,7 ± 0,1 | 54,2 ± 1,5 | 2,4 ± 0,2 | 3,7 ± 0,1 |
| fibonacci | 142,7 ± 2,2 | 70,8 ± 3,3 | 307,8 ± 4,7 | 120,8 ± 0,7 | 122,5 ± 1,3 |
| graph-coloring | 183,8 ± 7,8 | 112,8 ± 5,5 | 1.031,0 ± 24,5 | 457,6 ± 13,8 | 460,8 ± 22,9 |
| grep | 60,3 ± 1,5 | 40,4 ± 1,0 | 237,6 ± 5,1 | 76,0 ± 0,9 | 77,9 ± 1,5 |
| json-reader | 259,8 ± 8,7 | 198,8 ± 6,1 | 422,0 ± 9,6 | 603,9 ± 16,8 | 589,1 ± 21,5 |
| life | 228,4 ± 5,3 | 114,8 ± 3,2 | 426,1 ± 6,4 | 222,2 ± 1,8 | 224,5 ± 5,8 |
| lzw | 269,3 ± 7,3 | 181,9 ± 5,8 | 1.331,1 ± 31,2 | 703,3 ± 14,2 | 706,7 ± 21,1 |
| matmul | 73,2 ± 1,1 | 19,2 ± 0,4 | 123,0 ± 2,4 | 42,0 ± 3,3 | 44,5 ± 1,9 |
| merge-sort | 197,8 ± 2,7 | 112,9 ± 4,2 | 534,8 ± 10,9 | 230,6 ± 4,6 | 233,8 ± 3,5 |
| parser-tables | 174,8 ± 4,8 | 132,0 ± 2,5 | 927,4 ± 13,8 | 580,0 ± 11,6 | 586,9 ± 14,8 |
| primes | 197,8 ± 9,1 | 130,5 ± 6,8 | 241,8 ± 11,8 | 149,0 ± 8,5 | 142,5 ± 8,9 |
| sat-solver | 764,9 ± 25,3 | 499,3 ± 8,1 | 1.552,6 ± 30,7 | 1.088,0 ± 33,4 | 1.101,5 ± 41,4 |
| search-tree | 317,7 ± 17,8 | 330,4 ± 14,6 | 632,7 ± 19,3 | 373,3 ± 12,8 | 369,1 ± 13,3 |
| spatial-index | 255,4 ± 10,8 | 233,5 ± 9,1 | 951,9 ± 47,5 | 552,4 ± 23,0 | 561,0 ± 21,4 |
| text-columns | 21,8 ± 0,6 | 16,0 ± 0,5 | 143,6 ± 3,2 | 44,5 ± 0,9 | 46,4 ± 1,5 |
| word-count | 125,3 ± 3,2 | 77,6 ± 1,6 | 650,7 ± 12,4 | 229,1 ± 6,4 | 230,6 ± 5,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 c677be2c601d. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 408,6 ± 12,4 | 126,2 ± 2,9 | não medido | 216,5 ± 2,8 | 248,2 ± 4,8 |
| calculator | 245,8 ± 4,3 | 235,5 ± 6,9 | não medido | 158,0 ± 6,4 | 191,7 ± 5,5 |
| crc32c | 3.923,0 ± 156,2 | 836,7 ± 19,2 | não medido | 2.825,5 ± 76,9 | 2.817,1 ± 119,1 |
| crc32c-raw | 317,6 ± 5,7 | 246,1 ± 1,9 | não medido | 245,1 ± 6,6 | 278,1 ± 8,6 |
| csv-sum | 258,1 ± 7,9 | 259,7 ± 13,2 | não medido | 164,4 ± 6,4 | 198,1 ± 6,1 |
| exit-zero | 29,0 ± 0,8 | 29,0 ± 1,2 | não medido | 27,7 ± 1,3 | 60,5 ± 1,7 |
| fibonacci | 134,3 ± 4,6 | 85,3 ± 3,0 | não medido | 133,1 ± 3,6 | 166,5 ± 3,4 |
| graph-coloring | 209,8 ± 8,4 | 139,1 ± 4,5 | não medido | 478,8 ± 20,0 | 492,7 ± 16,6 |
| grep | 88,7 ± 6,4 | 76,8 ± 3,3 | não medido | 96,4 ± 5,6 | 131,2 ± 4,6 |
| json-reader | 525,9 ± 15,0 | 463,4 ± 9,4 | não medido | 594,0 ± 21,5 | 642,3 ± 16,0 |
| life | 270,7 ± 5,6 | 142,2 ± 2,1 | não medido | 242,0 ± 5,5 | 274,9 ± 9,4 |
| lzw | 327,0 ± 9,2 | 231,1 ± 6,6 | não medido | 748,2 ± 15,3 | 775,7 ± 16,4 |
| matmul | 102,2 ± 2,9 | 49,0 ± 2,0 | não medido | 72,1 ± 2,4 | 109,2 ± 3,2 |
| merge-sort | 281,6 ± 3,0 | 212,1 ± 3,9 | não medido | 261,5 ± 7,1 | 295,5 ± 15,7 |
| parser-tables | 321,5 ± 4,4 | 287,4 ± 2,9 | não medido | 612,7 ± 14,5 | 658,3 ± 14,8 |
| primes | 230,9 ± 10,5 | 165,3 ± 7,3 | não medido | 169,9 ± 10,0 | 211,6 ± 9,4 |
| sat-solver | 803,2 ± 12,9 | 518,9 ± 10,6 | não medido | 1.140,1 ± 22,0 | 1.176,9 ± 16,5 |
| search-tree | 407,5 ± 17,0 | 451,7 ± 10,2 | não medido | 399,1 ± 14,9 | 429,1 ± 19,1 |
| spatial-index | 322,6 ± 9,2 | 301,1 ± 8,7 | não medido | 586,2 ± 23,7 | 617,2 ± 24,6 |
| text-columns | 67,6 ± 2,6 | 61,2 ± 2,3 | não medido | 71,8 ± 1,7 | 106,6 ± 1,8 |
| word-count | 149,9 ± 4,1 | 105,4 ± 1,9 | não medido | 251,5 ± 2,7 | 279,6 ± 8,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
