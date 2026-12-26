# Aprovado: b77983d

Validado no host da sessão em 2026-12-26T22:30:28.715Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 3 s |
| Testes das ferramentas | ✅ passou | 62 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 12024195: 2857 s |
| Comparação no Linux | ✅ passou | 2491 s |
| Comparação no Windows (Wine) | ✅ passou | 1658 s |

## Regressões de desempenho

- **Linux:** tempo não comparado: processador sem medida anterior.
- **Windows (Wine):** tempo não comparado: processador sem medida anterior.

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c | instruções | medidas anteriores | 9.865.011.362 | 12.817.795.424 | 29,9% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.090.296.334 | 4,5% |  |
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

Compilador: types com SHA-256 63871bdc6545. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 908,6 ± 125,0 | 220,6 ± 29,2 | 545,5 ± 66,2 | 446,8 ± 52,9 | 409,6 ± 61,2 |
| calculator | 197,3 ± 40,7 | 160,0 ± 36,8 | 555,5 ± 61,7 | 236,0 ± 42,4 | 249,8 ± 50,2 |
| crc32c | 4.687,1 ± 254,2 | 732,3 ± 21,9 | 3.520,1 ± 334,2 | 1.543,2 ± 205,5 | 1.494,5 ± 178,5 |
| crc32c-raw | 733,7 ± 93,6 | 260,2 ± 55,0 | 608,1 ± 247,2 | 278,2 ± 57,0 | 260,4 ± 55,2 |
| csv-sum | 165,6 ± 9,3 | 142,0 ± 2,6 | 700,4 ± 46,2 | 222,5 ± 58,8 | 223,3 ± 8,6 |
| exit-zero | 5,0 ± 0,8 | 4,8 ± 0,8 | 99,6 ± 14,8 | 4,1 ± 0,3 | 6,5 ± 1,0 |
| fibonacci | 177,0 ± 74,8 | 92,2 ± 24,7 | 528,3 ± 233,0 | 130,8 ± 59,5 | 129,1 ± 54,5 |
| graph-coloring | 227,0 ± 46,1 | 132,7 ± 2,3 | 1.689,5 ± 506,1 | 722,1 ± 178,8 | 726,7 ± 52,4 |
| grep | 86,8 ± 10,5 | 67,2 ± 1,5 | 394,2 ± 13,6 | 122,6 ± 9,1 | 125,4 ± 10,4 |
| json-reader | 561,6 ± 118,0 | 392,0 ± 130,3 | 857,5 ± 157,4 | 711,4 ± 158,5 | 714,2 ± 164,9 |
| life | 403,0 ± 65,3 | 170,0 ± 40,6 | 684,6 ± 49,5 | 524,6 ± 137,0 | 541,5 ± 148,7 |
| lzw | 543,8 ± 29,0 | 264,5 ± 42,1 | 2.100,1 ± 209,3 | 1.050,0 ± 142,4 | 1.067,0 ± 94,6 |
| matmul | 110,1 ± 15,8 | 40,8 ± 2,2 | 224,3 ± 19,6 | 105,1 ± 15,8 | 106,3 ± 15,5 |
| merge-sort | 273,4 ± 42,9 | 134,9 ± 9,7 | 800,5 ± 22,9 | 338,0 ± 57,1 | 346,9 ± 52,5 |
| parser-tables | 315,9 ± 92,5 | 236,7 ± 40,1 | 2.107,6 ± 159,1 | 1.247,7 ± 118,8 | 1.211,7 ± 114,0 |
| primes | 696,5 ± 46,9 | 371,5 ± 23,7 | 569,1 ± 19,7 | 408,2 ± 19,5 | 416,4 ± 28,6 |
| sat-solver | 1.135,6 ± 159,7 | 604,8 ± 74,6 | 3.608,7 ± 353,4 | 1.994,0 ± 320,3 | 2.059,2 ± 498,2 |
| search-tree | 498,2 ± 45,9 | 412,4 ± 44,7 | 855,2 ± 63,5 | 510,9 ± 62,5 | 536,4 ± 60,7 |
| spatial-index | 385,5 ± 24,6 | 290,9 ± 17,1 | 1.755,3 ± 284,5 | 890,6 ± 133,6 | 926,0 ± 120,8 |
| text-columns | 27,6 ± 1,0 | 20,6 ± 1,0 | 222,9 ± 13,3 | 67,5 ± 16,3 | 69,1 ± 1,4 |
| word-count | 216,8 ± 34,8 | 92,7 ± 7,1 | 916,3 ± 64,9 | 362,7 ± 74,3 | 362,6 ± 79,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 da022ec64fe6. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 865,8 ± 163,2 | 239,5 ± 17,2 | não medido | 444,3 ± 51,2 | 466,4 ± 55,3 |
| calculator | 482,7 ± 91,1 | 454,9 ± 74,5 | não medido | 272,0 ± 38,5 | 321,9 ± 34,1 |
| crc32c | 4.500,1 ± 278,1 | 784,9 ± 11,6 | não medido | 1.434,5 ± 171,8 | 1.423,0 ± 109,0 |
| crc32c-raw | 829,0 ± 3,5 | 326,7 ± 12,1 | não medido | 329,9 ± 20,2 | 386,9 ± 59,7 |
| csv-sum | 400,8 ± 27,2 | 391,9 ± 14,0 | não medido | 273,0 ± 8,9 | 334,1 ± 19,5 |
| exit-zero | 50,8 ± 1,8 | 51,5 ± 2,4 | não medido | 49,1 ± 1,4 | 106,4 ± 3,7 |
| fibonacci | 228,0 ± 9,0 | 126,6 ± 4,5 | não medido | 184,7 ± 32,3 | 247,3 ± 33,4 |
| graph-coloring | 346,0 ± 27,9 | 199,2 ± 7,3 | não medido | 913,3 ± 87,7 | 967,7 ± 65,9 |
| grep | 142,0 ± 2,9 | 117,3 ± 20,2 | não medido | 175,4 ± 20,0 | 233,5 ± 8,6 |
| json-reader | 849,1 ± 38,9 | 722,0 ± 27,7 | não medido | 655,9 ± 22,0 | 717,6 ± 32,4 |
| life | 442,3 ± 13,3 | 234,6 ± 8,5 | não medido | 510,1 ± 12,6 | 572,8 ± 18,2 |
| lzw | 602,5 ± 17,7 | 317,4 ± 6,3 | não medido | 1.094,3 ± 44,5 | 1.127,9 ± 26,8 |
| matmul | 148,5 ± 5,9 | 82,3 ± 3,2 | não medido | 144,2 ± 3,8 | 194,9 ± 9,1 |
| merge-sort | 417,2 ± 9,6 | 296,1 ± 8,5 | não medido | 376,3 ± 20,2 | 432,8 ± 8,4 |
| parser-tables | 526,9 ± 6,5 | 443,3 ± 15,7 | não medido | 924,2 ± 16,4 | 996,9 ± 27,8 |
| primes | 522,9 ± 11,6 | 329,3 ± 20,7 | não medido | 371,2 ± 23,8 | 428,7 ± 15,3 |
| sat-solver | 1.202,2 ± 20,4 | 686,7 ± 7,6 | não medido | 1.916,6 ± 46,1 | 1.959,2 ± 54,6 |
| search-tree | 678,4 ± 9,2 | 613,1 ± 17,9 | não medido | 613,9 ± 15,3 | 663,3 ± 14,0 |
| spatial-index | 507,1 ± 12,7 | 424,3 ± 9,8 | não medido | 990,9 ± 38,3 | 1.053,3 ± 24,3 |
| text-columns | 104,0 ± 2,9 | 96,7 ± 3,2 | não medido | 108,2 ± 2,6 | 162,9 ± 4,8 |
| word-count | 261,2 ± 3,7 | 143,5 ± 2,2 | não medido | 395,8 ± 5,6 | 446,6 ± 6,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
