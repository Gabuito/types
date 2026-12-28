# Aprovado: 5e6899c

Validado no host da sessão em 2026-12-28T11:11:35.959Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 55 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 6187161: 1531 s |
| Comparação no Linux | ✅ passou | 1588 s |
| Comparação no Windows (Wine) | ✅ passou | 1125 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c | instruções | medidas anteriores | 9.865.011.362 | 12.817.795.424 | 29,9% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.099.896.544 | 5,4% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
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

Compilador: types com SHA-256 024ff7c5523d. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 422,5 ± 4,7 | 110,0 ± 1,6 | 230,0 ± 2,5 | 183,0 ± 4,6 | 187,6 ± 3,9 |
| calculator | 103,5 ± 2,0 | 79,3 ± 2,5 | 293,5 ± 8,1 | 132,3 ± 1,4 | 137,1 ± 3,6 |
| crc32c | 4.710,2 ± 277,0 | 913,5 ± 13,1 | 3.328,7 ± 125,8 | 816,1 ± 72,4 | 835,0 ± 32,3 |
| crc32c-raw | 384,2 ± 22,3 | 261,2 ± 6,3 | 447,0 ± 11,1 | 236,2 ± 3,6 | 240,8 ± 16,2 |
| csv-sum | 112,3 ± 3,0 | 106,2 ± 1,7 | 446,2 ± 7,8 | 151,3 ± 2,4 | 155,6 ± 9,3 |
| exit-zero | 3,0 ± 0,2 | 2,8 ± 0,2 | 54,8 ± 1,8 | 2,3 ± 0,3 | 3,9 ± 0,3 |
| fibonacci | 171,8 ± 12,7 | 88,5 ± 6,2 | 336,3 ± 15,4 | 140,5 ± 3,2 | 146,3 ± 6,3 |
| graph-coloring | 224,8 ± 29,4 | 123,3 ± 5,0 | 1.031,8 ± 26,1 | 483,4 ± 17,7 | 503,4 ± 13,7 |
| grep | 66,1 ± 3,5 | 47,2 ± 6,4 | 247,7 ± 7,9 | 75,9 ± 3,2 | 78,7 ± 7,8 |
| json-reader | 301,4 ± 6,9 | 220,7 ± 3,9 | 474,6 ± 15,8 | 430,0 ± 9,2 | 436,9 ± 15,8 |
| life | 242,6 ± 2,9 | 123,4 ± 2,7 | 437,0 ± 6,0 | 231,3 ± 3,9 | 233,6 ± 4,7 |
| lzw | 276,5 ± 11,2 | 190,1 ± 6,0 | 1.336,4 ± 28,8 | 695,0 ± 13,2 | 695,3 ± 8,0 |
| matmul | 81,7 ± 1,6 | 20,4 ± 1,0 | 130,6 ± 4,0 | 50,2 ± 1,7 | 52,4 ± 1,3 |
| merge-sort | 226,7 ± 7,4 | 128,2 ± 2,8 | 565,4 ± 8,6 | 245,5 ± 4,2 | 248,5 ± 6,5 |
| parser-tables | 206,2 ± 17,0 | 153,7 ± 3,8 | 1.114,0 ± 30,7 | 627,3 ± 14,3 | 641,7 ± 27,0 |
| primes | 232,1 ± 7,5 | 115,2 ± 5,6 | 234,7 ± 9,8 | 134,7 ± 8,2 | 135,3 ± 5,8 |
| sat-solver | 871,1 ± 10,6 | 568,6 ± 8,4 | 1.664,2 ± 34,4 | 1.156,2 ± 12,5 | 1.173,5 ± 18,2 |
| search-tree | 278,9 ± 8,7 | 302,0 ± 5,4 | 540,9 ± 6,3 | 299,4 ± 4,5 | 306,4 ± 5,7 |
| spatial-index | 283,6 ± 4,6 | 244,2 ± 4,0 | 847,6 ± 13,8 | 461,8 ± 5,3 | 472,0 ± 8,3 |
| text-columns | 26,7 ± 3,3 | 19,5 ± 1,0 | 160,3 ± 5,0 | 48,2 ± 1,4 | 50,5 ± 2,4 |
| word-count | 146,2 ± 14,7 | 95,2 ± 9,8 | 692,4 ± 29,5 | 243,1 ± 15,0 | 249,7 ± 31,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 47c2a00fd746. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 468,3 ± 11,6 | 141,9 ± 6,6 | não medido | 216,4 ± 7,0 | 262,7 ± 10,5 |
| calculator | 295,7 ± 9,8 | 277,8 ± 8,5 | não medido | 160,3 ± 4,3 | 204,4 ± 21,2 |
| crc32c | 4.573,0 ± 74,3 | 928,0 ± 9,1 | não medido | 818,4 ± 7,7 | 853,7 ± 7,6 |
| crc32c-raw | 402,2 ± 9,5 | 290,9 ± 2,7 | não medido | 258,3 ± 2,7 | 292,8 ± 3,6 |
| csv-sum | 307,3 ± 9,6 | 295,3 ± 6,1 | não medido | 178,3 ± 3,5 | 215,8 ± 4,8 |
| exit-zero | 29,7 ± 1,7 | 29,4 ± 1,4 | não medido | 28,3 ± 1,0 | 61,6 ± 2,2 |
| fibonacci | 172,1 ± 4,8 | 104,4 ± 3,0 | não medido | 155,3 ± 1,9 | 191,9 ± 4,7 |
| graph-coloring | 236,7 ± 9,4 | 155,8 ± 9,9 | não medido | 540,0 ± 33,5 | 581,6 ± 32,5 |
| grep | 101,0 ± 8,7 | 83,8 ± 6,3 | não medido | 104,9 ± 4,7 | 147,0 ± 5,9 |
| json-reader | 635,9 ± 34,3 | 550,7 ± 30,8 | não medido | 479,2 ± 14,2 | 529,0 ± 29,4 |
| life | 306,5 ± 17,8 | 162,0 ± 4,1 | não medido | 269,1 ± 39,8 | 302,4 ± 10,3 |
| lzw | 319,3 ± 7,0 | 229,8 ± 8,2 | não medido | 718,6 ± 17,0 | 759,2 ± 16,0 |
| matmul | 107,9 ± 3,3 | 46,6 ± 1,8 | não medido | 74,4 ± 1,8 | 109,5 ± 5,5 |
| merge-sort | 336,9 ± 35,3 | 243,5 ± 24,6 | não medido | 275,8 ± 10,4 | 322,2 ± 16,8 |
| parser-tables | 369,0 ± 10,7 | 321,4 ± 4,7 | não medido | 637,0 ± 27,7 | 676,8 ± 39,6 |
| primes | 254,0 ± 2,9 | 142,8 ± 1,7 | não medido | 149,6 ± 2,6 | 182,0 ± 3,7 |
| sat-solver | 891,6 ± 31,3 | 580,7 ± 14,5 | não medido | 1.192,5 ± 45,4 | 1.215,2 ± 27,5 |
| search-tree | 354,3 ± 15,9 | 386,0 ± 12,0 | não medido | 334,9 ± 13,0 | 370,1 ± 16,1 |
| spatial-index | 359,3 ± 50,5 | 315,0 ± 15,9 | não medido | 509,3 ± 20,6 | 595,3 ± 56,9 |
| text-columns | 73,9 ± 3,5 | 65,3 ± 2,4 | não medido | 72,9 ± 2,5 | 106,2 ± 3,2 |
| word-count | 169,1 ± 4,8 | 116,8 ± 2,6 | não medido | 254,4 ± 2,8 | 284,8 ± 3,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
