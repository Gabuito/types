# Aprovado: 9fd06bf

Validado no host da sessão em 2026-12-25T22:32:37.940Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 48 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 10473579: 1587 s |
| Comparação no Linux | ✅ passou | 1798 s |
| Comparação no Windows (Wine) | ✅ passou | 1332 s |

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

Compilador: types com SHA-256 62fbee5ad02e. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 543,0 ± 5,9 | 134,5 ± 3,6 | 288,0 ± 9,6 | 239,7 ± 3,1 | 242,0 ± 6,4 |
| calculator | 107,9 ± 1,8 | 80,3 ± 1,0 | 343,8 ± 7,3 | 156,4 ± 4,6 | 160,1 ± 2,9 |
| crc32c | 4.674,3 ± 51,2 | 731,1 ± 5,3 | 2.887,1 ± 33,9 | 2.941,3 ± 11,9 | 2.942,8 ± 19,2 |
| crc32c-raw | 738,4 ± 7,0 | 215,5 ± 1,8 | 417,5 ± 4,1 | 248,8 ± 1,6 | 249,0 ± 1,2 |
| csv-sum | 112,4 ± 0,4 | 101,0 ± 0,3 | 440,2 ± 5,0 | 132,5 ± 0,9 | 135,6 ± 1,1 |
| exit-zero | 2,7 ± 0,1 | 2,6 ± 0,2 | 51,2 ± 1,0 | 2,2 ± 0,1 | 3,0 ± 0,1 |
| fibonacci | 138,8 ± 0,5 | 72,0 ± 0,3 | 330,7 ± 2,9 | 117,9 ± 0,6 | 118,9 ± 0,5 |
| graph-coloring | 207,0 ± 1,4 | 115,3 ± 0,9 | 1.140,7 ± 7,3 | 504,7 ± 5,9 | 506,7 ± 4,7 |
| grep | 66,8 ± 0,6 | 41,6 ± 0,5 | 234,2 ± 2,9 | 75,7 ± 0,9 | 77,4 ± 0,9 |
| json-reader | 298,2 ± 1,0 | 225,2 ± 0,9 | 477,8 ± 5,8 | 512,4 ± 6,5 | 515,2 ± 8,7 |
| life | 334,2 ± 0,5 | 118,6 ± 0,3 | 408,4 ± 1,9 | 375,8 ± 1,5 | 376,4 ± 1,0 |
| lzw | 358,9 ± 5,6 | 165,7 ± 1,7 | 1.247,3 ± 18,4 | 780,0 ± 9,3 | 780,7 ± 8,7 |
| matmul | 80,2 ± 0,5 | 33,0 ± 0,3 | 124,0 ± 1,5 | 47,7 ± 0,5 | 49,5 ± 0,5 |
| merge-sort | 222,3 ± 0,6 | 103,6 ± 0,4 | 477,3 ± 4,9 | 250,1 ± 2,2 | 251,3 ± 2,0 |
| parser-tables | 192,7 ± 1,6 | 129,7 ± 2,8 | 1.026,7 ± 27,2 | 608,7 ± 14,3 | 615,2 ± 12,2 |
| primes | 312,6 ± 21,6 | 188,8 ± 8,4 | 293,1 ± 10,9 | 199,0 ± 9,5 | 202,4 ± 11,0 |
| sat-solver | 1.022,8 ± 6,0 | 521,1 ± 3,1 | 1.736,7 ± 47,8 | 1.276,2 ± 10,3 | 1.284,4 ± 17,3 |
| search-tree | 454,6 ± 5,6 | 323,0 ± 9,0 | 653,8 ± 14,7 | 417,8 ± 10,1 | 417,6 ± 6,6 |
| spatial-index | 324,2 ± 4,4 | 251,9 ± 7,4 | 1.233,8 ± 54,1 | 700,2 ± 22,3 | 703,4 ± 22,2 |
| text-columns | 24,6 ± 0,2 | 18,1 ± 0,2 | 169,7 ± 2,2 | 49,8 ± 1,1 | 51,4 ± 0,7 |
| word-count | 141,7 ± 2,3 | 78,6 ± 0,7 | 628,8 ± 14,5 | 213,3 ± 5,4 | 213,1 ± 3,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 6524827a71e4. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 581,3 ± 8,8 | 168,1 ± 4,6 | não medido | 277,9 ± 4,7 | 320,3 ± 10,4 |
| calculator | 296,8 ± 2,0 | 271,8 ± 2,0 | não medido | 180,2 ± 3,8 | 217,3 ± 2,7 |
| crc32c | 4.683,5 ± 25,3 | 759,7 ± 3,1 | não medido | 2.884,4 ± 14,1 | 2.923,8 ± 16,4 |
| crc32c-raw | 862,5 ± 6,4 | 274,8 ± 3,2 | não medido | 284,0 ± 3,0 | 325,4 ± 5,3 |
| csv-sum | 315,4 ± 3,6 | 330,7 ± 3,8 | não medido | 168,6 ± 4,6 | 211,0 ± 4,4 |
| exit-zero | 35,7 ± 1,7 | 35,6 ± 1,7 | não medido | 33,6 ± 1,2 | 72,8 ± 3,5 |
| fibonacci | 184,7 ± 2,2 | 101,1 ± 1,4 | não medido | 145,5 ± 1,7 | 181,2 ± 1,6 |
| graph-coloring | 242,8 ± 3,4 | 153,1 ± 2,2 | não medido | 563,6 ± 12,1 | 603,1 ± 11,5 |
| grep | 102,6 ± 2,3 | 82,3 ± 1,3 | não medido | 104,7 ± 1,5 | 142,1 ± 3,2 |
| json-reader | 613,1 ± 11,3 | 519,1 ± 8,5 | não medido | 551,5 ± 12,5 | 590,9 ± 13,7 |
| life | 392,0 ± 2,4 | 157,9 ± 2,1 | não medido | 400,5 ± 2,5 | 438,3 ± 2,8 |
| lzw | 414,4 ± 11,1 | 213,7 ± 4,2 | não medido | 818,9 ± 25,2 | 866,3 ± 22,8 |
| matmul | 111,9 ± 1,1 | 64,7 ± 0,7 | não medido | 78,6 ± 0,8 | 116,9 ± 1,2 |
| merge-sort | 334,7 ± 3,0 | 220,1 ± 1,4 | não medido | 298,6 ± 2,8 | 334,9 ± 2,5 |
| parser-tables | 337,3 ± 4,2 | 290,7 ± 3,9 | não medido | 633,9 ± 9,9 | 675,3 ± 9,2 |
| primes | 369,9 ± 30,5 | 230,6 ± 8,9 | não medido | 238,0 ± 11,5 | 281,4 ± 15,4 |
| sat-solver | 1.070,0 ± 13,7 | 553,7 ± 6,6 | não medido | 1.317,3 ± 27,1 | 1.366,0 ± 22,9 |
| search-tree | 515,3 ± 9,4 | 421,1 ± 13,9 | não medido | 408,5 ± 10,4 | 449,4 ± 8,3 |
| spatial-index | 407,2 ± 2,2 | 316,9 ± 5,2 | não medido | 674,8 ± 13,4 | 718,0 ± 15,6 |
| text-columns | 78,6 ± 0,5 | 72,5 ± 0,6 | não medido | 79,2 ± 0,6 | 116,0 ± 0,8 |
| word-count | 164,6 ± 0,7 | 119,6 ± 0,5 | não medido | 230,2 ± 1,2 | 266,0 ± 1,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
