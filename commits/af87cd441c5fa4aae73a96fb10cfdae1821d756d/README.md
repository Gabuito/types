# Aprovado: af87cd4

Validado no host da sessão em 2026-12-26T01:07:07.537Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 45 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 11503565: 1359 s |
| Comparação no Linux | ✅ passou | 1762 s |
| Comparação no Windows (Wine) | ✅ passou | 1314 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | instruções | medidas anteriores | 1.422.162.317 | 1.498.222.457 | 5,3% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.076.874.071 | 3,2% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 10.641 | 12.384 | 16,4% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 10.801 | 12.400 | 14,8% |  |
| Linux | grep | bytes do binário | medidas anteriores | 22.732 | 25.355 | 11,5% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.083 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.259 | 34.202 | 16,9% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.509 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.756 | 15,1% |  |
| Linux | primes | bytes do binário | medidas anteriores | 11.214 | 12.397 | 10,5% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.609 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.122 | 20,9% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 22.996 | 25.411 | 10,5% |  |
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

Compilador: types com SHA-256 c8b6749926b1. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 532,3 ± 0,6 | 130,1 ± 0,9 | 272,9 ± 2,2 | 232,4 ± 3,0 | 235,2 ± 3,1 |
| calculator | 104,3 ± 0,9 | 78,1 ± 0,8 | 328,1 ± 8,5 | 155,4 ± 2,0 | 157,6 ± 1,7 |
| crc32c | 4.648,8 ± 23,2 | 729,7 ± 2,8 | 2.876,5 ± 14,3 | 2.934,8 ± 14,1 | 2.932,2 ± 7,7 |
| crc32c-raw | 743,8 ± 8,4 | 216,3 ± 1,0 | 423,1 ± 2,6 | 250,1 ± 1,2 | 251,0 ± 1,7 |
| csv-sum | 112,4 ± 0,5 | 100,6 ± 0,4 | 436,4 ± 3,4 | 132,5 ± 1,2 | 135,6 ± 1,5 |
| exit-zero | 2,6 ± 0,2 | 2,6 ± 0,1 | 49,0 ± 1,6 | 2,0 ± 0,1 | 2,8 ± 0,1 |
| fibonacci | 139,6 ± 0,8 | 72,1 ± 0,6 | 333,0 ± 2,6 | 118,1 ± 0,7 | 119,1 ± 0,5 |
| graph-coloring | 207,9 ± 1,4 | 116,2 ± 0,5 | 1.153,3 ± 7,2 | 508,8 ± 4,4 | 516,0 ± 6,4 |
| grep | 67,4 ± 0,5 | 42,1 ± 0,5 | 243,4 ± 2,2 | 78,2 ± 0,7 | 79,9 ± 0,9 |
| json-reader | 303,1 ± 1,5 | 229,5 ± 1,1 | 491,6 ± 4,8 | 554,6 ± 7,5 | 556,4 ± 6,6 |
| life | 334,1 ± 1,1 | 118,5 ± 0,2 | 415,9 ± 3,4 | 375,4 ± 1,1 | 377,4 ± 1,2 |
| lzw | 364,1 ± 6,0 | 165,2 ± 2,2 | 1.245,8 ± 13,6 | 785,2 ± 5,2 | 786,2 ± 8,1 |
| matmul | 79,8 ± 0,4 | 32,4 ± 0,3 | 120,5 ± 1,2 | 47,4 ± 0,3 | 49,0 ± 0,6 |
| merge-sort | 222,5 ± 0,7 | 103,3 ± 0,5 | 471,0 ± 6,0 | 248,8 ± 2,1 | 249,3 ± 1,9 |
| parser-tables | 192,4 ± 1,1 | 128,8 ± 0,8 | 1.015,0 ± 13,7 | 603,9 ± 6,2 | 612,9 ± 10,8 |
| primes | 286,7 ± 23,7 | 177,8 ± 13,0 | 286,6 ± 14,7 | 187,8 ± 9,1 | 195,6 ± 11,0 |
| sat-solver | 1.011,8 ± 1,5 | 518,4 ± 1,2 | 1.679,8 ± 8,0 | 1.253,4 ± 6,0 | 1.263,2 ± 5,0 |
| search-tree | 440,6 ± 9,4 | 310,7 ± 9,0 | 624,9 ± 14,5 | 403,1 ± 10,2 | 406,8 ± 11,0 |
| spatial-index | 311,6 ± 1,9 | 235,3 ± 3,1 | 1.116,6 ± 19,8 | 638,5 ± 15,0 | 634,7 ± 11,1 |
| text-columns | 24,0 ± 0,2 | 17,5 ± 0,2 | 155,0 ± 2,1 | 47,1 ± 0,7 | 48,4 ± 0,5 |
| word-count | 138,0 ± 0,6 | 77,0 ± 0,3 | 610,9 ± 4,8 | 203,7 ± 1,7 | 206,4 ± 1,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 1014212d7738. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 563,6 ± 0,9 | 160,6 ± 0,7 | não medido | 265,5 ± 4,3 | 305,2 ± 3,2 |
| calculator | 297,2 ± 1,3 | 271,6 ± 0,9 | não medido | 184,8 ± 1,2 | 222,8 ± 1,3 |
| crc32c | 4.631,0 ± 7,7 | 754,9 ± 1,5 | não medido | 2.854,0 ± 1,6 | 2.890,6 ± 9,9 |
| crc32c-raw | 847,0 ± 3,0 | 263,2 ± 0,5 | não medido | 275,4 ± 0,7 | 310,4 ± 0,7 |
| csv-sum | 301,9 ± 1,7 | 316,7 ± 1,1 | não medido | 162,6 ± 1,6 | 197,9 ± 1,3 |
| exit-zero | 32,9 ± 0,3 | 33,0 ± 0,3 | não medido | 31,5 ± 0,3 | 66,5 ± 0,3 |
| fibonacci | 181,9 ± 0,4 | 99,8 ± 0,4 | não medido | 142,8 ± 0,4 | 178,3 ± 0,6 |
| graph-coloring | 240,1 ± 5,5 | 151,1 ± 2,5 | não medido | 549,6 ± 30,1 | 589,3 ± 26,3 |
| grep | 98,2 ± 0,3 | 78,8 ± 0,3 | não medido | 100,3 ± 0,6 | 135,8 ± 0,7 |
| json-reader | 602,2 ± 2,6 | 510,2 ± 1,2 | não medido | 549,3 ± 4,7 | 586,4 ± 3,6 |
| life | 381,7 ± 0,9 | 151,2 ± 0,5 | não medido | 388,3 ± 0,8 | 423,1 ± 1,1 |
| lzw | 411,8 ± 3,4 | 211,2 ± 2,0 | não medido | 815,2 ± 7,3 | 849,6 ± 6,3 |
| matmul | 109,4 ± 0,4 | 62,5 ± 0,3 | não medido | 77,0 ± 0,5 | 113,2 ± 0,5 |
| merge-sort | 333,7 ± 0,7 | 219,3 ± 0,7 | não medido | 297,6 ± 1,0 | 333,1 ± 1,3 |
| parser-tables | 335,6 ± 0,7 | 290,6 ± 1,2 | não medido | 640,8 ± 5,9 | 680,7 ± 3,4 |
| primes | 396,2 ± 36,3 | 233,1 ± 10,5 | não medido | 246,7 ± 5,1 | 289,3 ± 9,7 |
| sat-solver | 1.052,4 ± 3,4 | 550,7 ± 3,2 | não medido | 1.298,1 ± 17,2 | 1.342,9 ± 8,1 |
| search-tree | 538,9 ± 16,1 | 442,2 ± 18,4 | não medido | 439,6 ± 12,5 | 469,7 ± 17,8 |
| spatial-index | 407,2 ± 2,2 | 316,7 ± 2,4 | não medido | 682,2 ± 17,7 | 725,3 ± 13,9 |
| text-columns | 77,9 ± 0,4 | 72,2 ± 0,3 | não medido | 78,8 ± 0,7 | 114,3 ± 0,7 |
| word-count | 163,8 ± 0,7 | 119,3 ± 0,5 | não medido | 232,5 ± 1,5 | 268,8 ± 1,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
