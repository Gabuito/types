# Aprovado: d3b5d76

Validado no host da sessão em 2026-12-25T19:49:04.569Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 41 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 13874647: 1238 s |
| Comparação no Linux | ✅ passou | 1658 s |
| Comparação no Windows (Wine) | ✅ passou | 1214 s |
| Segunda medição no Linux | ✅ passou | exit-zero |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | instruções | medidas anteriores | 1.422.162.317 | 1.498.222.457 | 5,3% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.076.874.071 | 3,2% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 10.641 | 12.385 | 16,4% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,98 | 1,24 | 26,1% | 1,23 |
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
| bodies | 535,0 ± 94,6 | 129,4 ± 14,9 | 262,6 ± 31,0 | 212,1 ± 22,0 | 238,4 ± 31,1 |
| calculator | 123,0 ± 10,0 | 96,8 ± 13,3 | 300,0 ± 11,4 | 157,5 ± 18,6 | 165,1 ± 19,0 |
| crc32c | 4.072,3 ± 372,3 | 829,5 ± 30,7 | 3.153,5 ± 269,4 | 3.218,0 ± 262,9 | 3.176,3 ± 223,4 |
| crc32c-raw | 280,2 ± 66,7 | 210,9 ± 8,2 | 387,9 ± 12,6 | 210,2 ± 7,0 | 213,6 ± 11,6 |
| csv-sum | 112,7 ± 23,0 | 94,3 ± 15,6 | 432,2 ± 16,1 | 125,9 ± 7,2 | 132,3 ± 13,6 |
| exit-zero | 2,8 ± 0,2 | 2,7 ± 0,2 | 46,4 ± 1,4 | 2,9 ± 0,2 | 3,5 ± 0,2 |
| fibonacci | 143,2 ± 10,4 | 69,9 ± 3,1 | 303,5 ± 7,5 | 120,1 ± 1,4 | 122,5 ± 3,1 |
| graph-coloring | 178,3 ± 6,0 | 112,8 ± 13,4 | 971,8 ± 26,1 | 467,0 ± 36,6 | 453,6 ± 43,5 |
| grep | 60,6 ± 2,5 | 40,4 ± 4,5 | 225,2 ± 4,3 | 71,3 ± 1,2 | 72,5 ± 1,9 |
| json-reader | 255,8 ± 20,0 | 189,9 ± 6,3 | 410,9 ± 11,8 | 494,4 ± 22,3 | 499,3 ± 32,9 |
| life | 236,8 ± 30,6 | 115,1 ± 1,9 | 394,0 ± 18,2 | 221,6 ± 4,3 | 223,2 ± 21,8 |
| lzw | 264,3 ± 13,2 | 177,4 ± 8,1 | 1.216,6 ± 32,7 | 671,5 ± 21,4 | 677,9 ± 16,6 |
| matmul | 72,9 ± 4,5 | 19,4 ± 0,9 | 117,2 ± 3,3 | 42,4 ± 1,7 | 45,3 ± 14,8 |
| merge-sort | 195,5 ± 6,3 | 111,3 ± 1,3 | 448,7 ± 16,2 | 222,4 ± 5,8 | 221,3 ± 5,5 |
| parser-tables | 170,3 ± 34,6 | 116,8 ± 8,4 | 938,4 ± 62,0 | 551,2 ± 26,9 | 580,4 ± 61,0 |
| primes | 196,4 ± 13,8 | 130,9 ± 10,7 | 244,1 ± 11,9 | 148,4 ± 7,4 | 151,5 ± 8,8 |
| sat-solver | 782,2 ± 16,0 | 505,8 ± 13,4 | 1.645,8 ± 68,0 | 1.140,3 ± 59,2 | 1.145,0 ± 65,0 |
| search-tree | 303,1 ± 14,3 | 341,7 ± 25,7 | 610,3 ± 16,8 | 349,6 ± 15,9 | 367,0 ± 33,8 |
| spatial-index | 283,2 ± 25,0 | 245,7 ± 15,9 | 995,6 ± 34,9 | 555,5 ± 29,9 | 574,0 ± 22,3 |
| text-columns | 25,1 ± 4,2 | 19,5 ± 1,6 | 143,6 ± 7,2 | 47,9 ± 4,9 | 48,5 ± 3,4 |
| word-count | 133,0 ± 15,4 | 78,0 ± 8,3 | 619,3 ± 14,0 | 205,0 ± 3,7 | 210,5 ± 21,9 |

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
| bodies | 420,2 ± 12,6 | 128,3 ± 6,4 | não medido | 222,5 ± 8,1 | 257,7 ± 8,7 |
| calculator | 257,4 ± 14,2 | 250,6 ± 8,3 | não medido | 166,4 ± 11,2 | 203,0 ± 9,7 |
| crc32c | 3.961,7 ± 124,4 | 826,0 ± 21,3 | não medido | 2.879,5 ± 96,2 | 2.860,4 ± 99,6 |
| crc32c-raw | 320,8 ± 13,5 | 238,3 ± 8,4 | não medido | 239,2 ± 2,7 | 274,3 ± 13,0 |
| csv-sum | 299,6 ± 21,7 | 286,1 ± 21,6 | não medido | 160,9 ± 9,6 | 200,9 ± 15,4 |
| exit-zero | 33,2 ± 1,4 | 32,8 ± 1,9 | não medido | 31,7 ± 1,8 | 67,4 ± 3,1 |
| fibonacci | 149,0 ± 10,4 | 92,5 ± 3,6 | não medido | 141,3 ± 3,9 | 181,0 ± 4,9 |
| graph-coloring | 225,1 ± 12,3 | 150,1 ± 9,4 | não medido | 498,9 ± 23,4 | 549,5 ± 37,7 |
| grep | 99,2 ± 7,6 | 84,2 ± 2,9 | não medido | 104,8 ± 12,4 | 140,7 ± 7,8 |
| json-reader | 575,9 ± 34,5 | 485,8 ± 35,5 | não medido | 586,6 ± 62,4 | 632,0 ± 29,5 |
| life | 297,2 ± 28,9 | 158,7 ± 19,4 | não medido | 270,7 ± 27,5 | 330,5 ± 34,9 |
| lzw | 342,3 ± 22,1 | 244,9 ± 15,3 | não medido | 773,4 ± 47,0 | 853,7 ± 64,1 |
| matmul | 107,8 ± 9,8 | 50,2 ± 3,3 | não medido | 72,2 ± 3,7 | 116,3 ± 13,0 |
| merge-sort | 321,7 ± 24,4 | 228,6 ± 18,1 | não medido | 287,3 ± 21,2 | 329,5 ± 18,6 |
| parser-tables | 350,0 ± 30,2 | 298,0 ± 22,5 | não medido | 663,3 ± 31,2 | 706,1 ± 52,9 |
| primes | 237,3 ± 11,3 | 165,9 ± 9,6 | não medido | 173,5 ± 11,3 | 216,2 ± 13,0 |
| sat-solver | 814,4 ± 24,2 | 517,2 ± 12,3 | não medido | 1.120,7 ± 48,6 | 1.209,3 ± 98,2 |
| search-tree | 408,1 ± 20,2 | 425,8 ± 16,6 | não medido | 395,6 ± 26,7 | 423,9 ± 21,2 |
| spatial-index | 338,0 ± 39,4 | 324,2 ± 17,6 | não medido | 558,9 ± 34,4 | 606,1 ± 23,0 |
| text-columns | 71,5 ± 3,0 | 64,2 ± 2,7 | não medido | 74,9 ± 5,7 | 111,1 ± 3,9 |
| word-count | 150,2 ± 3,6 | 104,5 ± 2,8 | não medido | 224,7 ± 6,8 | 258,5 ± 8,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
