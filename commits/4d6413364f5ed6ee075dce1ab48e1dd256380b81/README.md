# Aprovado: 4d64133

Validado no host da sessão em 2026-12-26T00:15:43.106Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 39 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 5071891: 1204 s |
| Comparação no Linux | ✅ passou | 1666 s |
| Comparação no Windows (Wine) | ✅ passou | 1186 s |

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

Compilador: types com SHA-256 7d52e97409d4. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 439,6 ± 16,9 | 114,1 ± 2,9 | 233,3 ± 7,7 | 217,5 ± 4,3 | 223,1 ± 9,0 |
| calculator | 114,6 ± 15,9 | 82,9 ± 5,3 | 299,5 ± 16,7 | 158,6 ± 21,8 | 160,5 ± 25,9 |
| crc32c | 4.465,0 ± 30,6 | 901,3 ± 4,7 | 3.289,4 ± 29,8 | 3.396,8 ± 25,6 | 3.400,5 ± 30,5 |
| crc32c-raw | 370,2 ± 8,6 | 251,1 ± 3,1 | 416,5 ± 5,8 | 225,8 ± 2,4 | 227,8 ± 2,8 |
| csv-sum | 112,6 ± 3,7 | 106,2 ± 2,1 | 409,7 ± 7,4 | 134,4 ± 1,6 | 138,8 ± 2,9 |
| exit-zero | 2,8 ± 0,2 | 2,7 ± 0,2 | 48,9 ± 1,9 | 2,6 ± 0,2 | 3,3 ± 0,2 |
| fibonacci | 168,2 ± 1,2 | 81,9 ± 1,4 | 319,1 ± 2,8 | 140,0 ± 1,4 | 142,5 ± 1,1 |
| graph-coloring | 198,1 ± 7,2 | 120,3 ± 2,2 | 957,6 ± 14,3 | 465,6 ± 6,8 | 466,5 ± 4,2 |
| grep | 61,3 ± 1,3 | 42,1 ± 1,2 | 216,2 ± 3,9 | 71,5 ± 1,2 | 73,2 ± 2,1 |
| json-reader | 280,8 ± 3,9 | 207,8 ± 4,0 | 430,4 ± 8,9 | 460,7 ± 15,5 | 467,5 ± 15,7 |
| life | 245,9 ± 2,5 | 125,6 ± 1,6 | 431,8 ± 6,1 | 240,5 ± 2,2 | 242,6 ± 3,8 |
| lzw | 266,1 ± 3,0 | 177,9 ± 3,3 | 1.220,5 ± 20,0 | 690,0 ± 7,4 | 693,4 ± 6,7 |
| matmul | 81,7 ± 1,8 | 20,4 ± 1,9 | 117,4 ± 2,6 | 54,2 ± 1,0 | 56,3 ± 1,2 |
| merge-sort | 214,9 ± 3,0 | 121,7 ± 1,5 | 468,3 ± 5,1 | 239,5 ± 2,5 | 240,9 ± 2,8 |
| parser-tables | 174,3 ± 4,4 | 128,4 ± 1,8 | 909,3 ± 27,4 | 530,6 ± 13,5 | 541,5 ± 19,8 |
| primes | 219,5 ± 2,2 | 104,9 ± 1,9 | 211,1 ± 2,3 | 126,9 ± 1,3 | 128,2 ± 1,5 |
| sat-solver | 840,5 ± 15,0 | 544,2 ± 12,2 | 1.544,9 ± 17,8 | 1.116,2 ± 21,0 | 1.130,7 ± 27,3 |
| search-tree | 228,7 ± 4,5 | 250,4 ± 5,5 | 434,9 ± 9,9 | 251,4 ± 7,3 | 254,0 ± 8,7 |
| spatial-index | 267,1 ± 9,0 | 228,7 ± 6,1 | 766,7 ± 15,7 | 433,4 ± 13,5 | 439,5 ± 11,3 |
| text-columns | 22,0 ± 1,0 | 16,6 ± 0,6 | 134,6 ± 4,3 | 44,6 ± 1,7 | 46,8 ± 1,8 |
| word-count | 133,0 ± 2,2 | 79,3 ± 2,2 | 572,7 ± 12,2 | 194,1 ± 3,9 | 198,3 ± 4,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 8b612ac6b2b6. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 437,2 ± 9,7 | 130,2 ± 2,9 | não medido | 227,5 ± 4,6 | 259,3 ± 5,9 |
| calculator | 260,6 ± 5,8 | 252,4 ± 4,8 | não medido | 165,9 ± 3,5 | 191,6 ± 2,6 |
| crc32c | 4.503,9 ± 65,1 | 905,2 ± 10,1 | não medido | 3.119,0 ± 29,5 | 3.156,5 ± 38,1 |
| crc32c-raw | 397,3 ± 10,5 | 279,8 ± 4,4 | não medido | 248,4 ± 4,0 | 279,4 ± 3,3 |
| csv-sum | 291,2 ± 2,7 | 287,7 ± 3,4 | não medido | 154,1 ± 2,1 | 183,9 ± 3,3 |
| exit-zero | 27,8 ± 1,6 | 27,2 ± 1,5 | não medido | 26,4 ± 1,3 | 58,8 ± 3,2 |
| fibonacci | 166,4 ± 2,2 | 99,7 ± 2,2 | não medido | 151,8 ± 1,8 | 181,5 ± 2,4 |
| graph-coloring | 223,5 ± 2,8 | 144,6 ± 2,7 | não medido | 499,3 ± 9,5 | 530,8 ± 8,0 |
| grep | 92,4 ± 1,9 | 73,4 ± 0,9 | não medido | 94,3 ± 1,1 | 123,2 ± 1,7 |
| json-reader | 581,3 ± 6,9 | 499,8 ± 4,3 | não medido | 498,1 ± 14,8 | 524,2 ± 12,9 |
| life | 295,6 ± 2,7 | 157,9 ± 1,9 | não medido | 263,2 ± 3,6 | 291,2 ± 4,6 |
| lzw | 306,2 ± 4,8 | 217,0 ± 2,5 | não medido | 721,7 ± 6,3 | 757,0 ± 12,0 |
| matmul | 100,8 ± 1,9 | 41,8 ± 0,8 | não medido | 68,1 ± 1,4 | 98,6 ± 2,6 |
| merge-sort | 307,6 ± 4,5 | 228,6 ± 5,4 | não medido | 265,7 ± 3,6 | 295,4 ± 5,1 |
| parser-tables | 324,7 ± 6,5 | 289,3 ± 6,1 | não medido | 570,2 ± 10,0 | 602,8 ± 15,8 |
| primes | 249,8 ± 2,5 | 138,7 ± 1,8 | não medido | 147,5 ± 1,6 | 177,9 ± 2,6 |
| sat-solver | 888,8 ± 7,9 | 571,6 ± 4,0 | não medido | 1.165,3 ± 6,2 | 1.205,8 ± 21,7 |
| search-tree | 315,2 ± 7,5 | 352,5 ± 6,4 | não medido | 293,6 ± 5,0 | 318,5 ± 4,4 |
| spatial-index | 327,9 ± 4,2 | 293,7 ± 2,6 | não medido | 467,6 ± 7,7 | 496,6 ± 8,1 |
| text-columns | 69,0 ± 1,0 | 61,7 ± 1,3 | não medido | 71,1 ± 0,8 | 99,4 ± 1,3 |
| word-count | 162,4 ± 2,9 | 109,8 ± 2,2 | não medido | 221,7 ± 4,3 | 249,3 ± 5,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
