# Aprovado: 008d699

Validado no host da sessão em 2026-12-25T21:06:44.556Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 41 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 36201: 1205 s |
| Comparação no Linux | ✅ passou | 1533 s |
| Comparação no Windows (Wine) | ✅ passou | 1148 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | instruções | medidas anteriores | 1.422.162.317 | 1.498.222.457 | 5,3% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.076.874.071 | 3,2% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 10.641 | 12.385 | 16,4% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 10.801 | 12.401 | 14,8% |  |
| Linux | grep | bytes do binário | medidas anteriores | 22.732 | 25.356 | 11,5% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.084 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.259 | 34.203 | 16,9% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.757 | 15,1% |  |
| Linux | primes | bytes do binário | medidas anteriores | 11.214 | 12.398 | 10,6% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 22.996 | 25.412 | 10,5% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 28.160 | 12,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 73.216 | 13,5% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 741db04c52de. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 378,3 ± 21,8 | 99,5 ± 4,6 | 204,3 ± 8,8 | 189,6 ± 8,3 | 192,4 ± 7,9 |
| calculator | 86,9 ± 4,5 | 68,5 ± 1,7 | 243,3 ± 8,4 | 133,9 ± 2,9 | 138,0 ± 4,4 |
| crc32c | 3.750,4 ± 90,9 | 803,7 ± 24,4 | 2.878,2 ± 102,4 | 2.926,4 ± 86,9 | 2.917,5 ± 105,7 |
| crc32c-raw | 256,2 ± 9,2 | 208,7 ± 5,5 | 358,8 ± 15,9 | 203,7 ± 8,7 | 204,1 ± 8,5 |
| csv-sum | 92,3 ± 2,8 | 89,9 ± 2,5 | 401,6 ± 6,5 | 123,3 ± 2,2 | 126,4 ± 3,3 |
| exit-zero | 2,6 ± 0,1 | 2,5 ± 0,1 | 44,8 ± 2,0 | 2,3 ± 0,2 | 3,1 ± 0,2 |
| fibonacci | 141,4 ± 3,7 | 69,1 ± 2,1 | 293,4 ± 8,0 | 115,5 ± 4,5 | 120,8 ± 4,0 |
| graph-coloring | 168,9 ± 8,1 | 108,2 ± 3,3 | 938,1 ± 39,7 | 434,7 ± 19,6 | 445,9 ± 22,9 |
| grep | 58,5 ± 3,2 | 38,5 ± 2,0 | 213,6 ± 6,3 | 70,1 ± 2,4 | 67,1 ± 4,2 |
| json-reader | 247,4 ± 12,1 | 183,1 ± 10,0 | 385,6 ± 9,5 | 461,3 ± 29,1 | 469,8 ± 15,9 |
| life | 227,0 ± 5,1 | 114,0 ± 3,3 | 396,6 ± 13,3 | 208,3 ± 7,6 | 213,5 ± 7,0 |
| lzw | 263,7 ± 9,2 | 170,1 ± 10,7 | 1.212,5 ± 23,8 | 652,7 ± 24,9 | 669,4 ± 24,6 |
| matmul | 73,4 ± 5,3 | 22,2 ± 2,4 | 118,8 ± 4,4 | 42,5 ± 2,2 | 44,6 ± 2,7 |
| merge-sort | 197,1 ± 5,7 | 111,0 ± 3,1 | 468,3 ± 22,8 | 214,7 ± 14,1 | 224,8 ± 8,5 |
| parser-tables | 155,9 ± 4,7 | 113,9 ± 4,3 | 843,1 ± 28,6 | 519,9 ± 18,9 | 533,2 ± 18,9 |
| primes | 192,6 ± 12,1 | 117,4 ± 8,1 | 210,6 ± 11,7 | 141,6 ± 8,6 | 140,5 ± 10,0 |
| sat-solver | 771,9 ± 22,1 | 497,2 ± 12,6 | 1.586,5 ± 32,6 | 1.106,7 ± 33,0 | 1.114,2 ± 41,6 |
| search-tree | 300,8 ± 18,5 | 314,4 ± 31,0 | 599,9 ± 21,9 | 343,5 ± 13,7 | 340,8 ± 22,6 |
| spatial-index | 269,0 ± 28,1 | 227,8 ± 12,3 | 937,9 ± 32,3 | 520,7 ± 28,0 | 524,0 ± 23,6 |
| text-columns | 24,3 ± 3,2 | 16,9 ± 1,2 | 138,9 ± 2,8 | 45,8 ± 1,4 | 46,9 ± 2,7 |
| word-count | 127,9 ± 6,0 | 77,8 ± 2,2 | 611,7 ± 15,3 | 202,0 ± 5,1 | 205,4 ± 16,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 9ab742516473. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 410,1 ± 10,4 | 125,9 ± 4,3 | não medido | 214,9 ± 4,9 | 250,8 ± 6,2 |
| calculator | 238,1 ± 8,3 | 233,5 ± 7,0 | não medido | 150,4 ± 6,3 | 186,6 ± 5,7 |
| crc32c | 3.871,1 ± 117,0 | 811,1 ± 16,7 | não medido | 2.765,2 ± 61,3 | 2.820,7 ± 117,9 |
| crc32c-raw | 321,4 ± 9,9 | 239,1 ± 6,0 | não medido | 237,4 ± 7,5 | 272,3 ± 8,9 |
| csv-sum | 259,0 ± 9,2 | 262,8 ± 9,8 | não medido | 148,2 ± 6,9 | 180,2 ± 9,8 |
| exit-zero | 27,9 ± 1,2 | 27,9 ± 0,8 | não medido | 26,4 ± 0,7 | 57,4 ± 1,8 |
| fibonacci | 137,7 ± 2,9 | 85,7 ± 2,8 | não medido | 134,4 ± 2,7 | 167,7 ± 3,8 |
| graph-coloring | 207,2 ± 5,3 | 137,4 ± 5,9 | não medido | 467,1 ± 19,2 | 504,1 ± 9,2 |
| grep | 90,4 ± 3,8 | 78,8 ± 2,4 | não medido | 96,0 ± 4,0 | 131,5 ± 3,9 |
| json-reader | 530,0 ± 14,8 | 455,3 ± 12,9 | não medido | 535,4 ± 31,4 | 574,1 ± 19,8 |
| life | 271,4 ± 5,9 | 141,5 ± 4,0 | não medido | 241,4 ± 7,0 | 276,5 ± 4,6 |
| lzw | 318,6 ± 10,6 | 223,1 ± 7,8 | não medido | 708,3 ± 25,6 | 750,8 ± 21,4 |
| matmul | 105,2 ± 6,4 | 50,5 ± 3,5 | não medido | 76,2 ± 15,1 | 113,4 ± 10,3 |
| merge-sort | 289,6 ± 16,9 | 214,8 ± 13,3 | não medido | 253,1 ± 12,1 | 299,5 ± 16,0 |
| parser-tables | 306,4 ± 22,2 | 272,0 ± 15,1 | não medido | 592,3 ± 35,4 | 649,0 ± 49,8 |
| primes | 232,0 ± 11,9 | 162,5 ± 9,5 | não medido | 174,8 ± 12,3 | 218,4 ± 13,4 |
| sat-solver | 819,4 ± 50,5 | 524,2 ± 48,4 | não medido | 1.154,0 ± 49,3 | 1.193,1 ± 58,7 |
| search-tree | 372,3 ± 13,9 | 410,5 ± 15,5 | não medido | 362,5 ± 14,9 | 395,1 ± 14,1 |
| spatial-index | 317,2 ± 11,8 | 299,9 ± 13,8 | não medido | 540,1 ± 25,1 | 576,4 ± 25,7 |
| text-columns | 73,2 ± 9,7 | 66,0 ± 4,2 | não medido | 74,5 ± 5,8 | 113,1 ± 7,8 |
| word-count | 171,2 ± 19,1 | 110,8 ± 11,9 | não medido | 245,0 ± 24,9 | 286,4 ± 23,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
