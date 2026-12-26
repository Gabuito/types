# Aprovado: 00f6422

Validado no host da sessão em 2026-12-26T01:22:01.420Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 39 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 9392704: 1118 s |
| Comparação no Linux | ✅ passou | 1544 s |
| Comparação no Windows (Wine) | ✅ passou | 1160 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | instruções | medidas anteriores | 1.422.162.317 | 1.498.222.457 | 5,3% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.076.874.071 | 3,2% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,99 | 1,26 | 26,5% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.084 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 34.203 | 15,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.757 | 15,1% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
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
| bodies | 383,3 ± 2,8 | 100,3 ± 1,8 | 204,7 ± 2,5 | 191,3 ± 2,6 | 197,1 ± 3,1 |
| calculator | 96,1 ± 2,3 | 73,2 ± 2,5 | 261,1 ± 6,2 | 143,4 ± 2,1 | 146,6 ± 4,1 |
| crc32c | 3.968,6 ± 54,8 | 803,2 ± 9,1 | 2.944,1 ± 44,3 | 3.039,3 ± 36,2 | 3.028,3 ± 38,3 |
| crc32c-raw | 323,6 ± 2,9 | 221,4 ± 2,7 | 367,5 ± 2,2 | 198,8 ± 1,5 | 199,3 ± 2,0 |
| csv-sum | 96,8 ± 1,1 | 92,1 ± 1,0 | 362,9 ± 4,2 | 120,2 ± 1,0 | 124,3 ± 1,8 |
| exit-zero | 2,3 ± 0,1 | 2,2 ± 0,1 | 43,3 ± 0,9 | 1,9 ± 0,1 | 2,9 ± 0,1 |
| fibonacci | 150,8 ± 2,5 | 73,5 ± 1,4 | 286,7 ± 3,4 | 126,0 ± 2,0 | 126,7 ± 1,3 |
| graph-coloring | 181,9 ± 4,9 | 109,3 ± 2,1 | 890,3 ± 14,1 | 424,8 ± 6,8 | 434,4 ± 11,1 |
| grep | 59,4 ± 2,4 | 41,1 ± 1,2 | 212,5 ± 4,2 | 69,8 ± 1,9 | 71,9 ± 2,1 |
| json-reader | 273,1 ± 5,4 | 202,7 ± 5,4 | 430,7 ± 7,3 | 492,0 ± 9,5 | 499,9 ± 9,0 |
| life | 227,4 ± 4,7 | 116,0 ± 2,3 | 400,9 ± 5,2 | 222,9 ± 4,4 | 223,4 ± 3,8 |
| lzw | 254,9 ± 9,7 | 171,4 ± 4,1 | 1.187,2 ± 21,7 | 665,7 ± 9,6 | 677,7 ± 10,5 |
| matmul | 76,0 ± 2,9 | 18,2 ± 0,7 | 110,3 ± 2,6 | 50,6 ± 1,1 | 52,1 ± 1,0 |
| merge-sort | 201,3 ± 3,2 | 116,3 ± 2,5 | 464,8 ± 8,4 | 227,4 ± 5,2 | 231,1 ± 5,0 |
| parser-tables | 159,2 ± 4,0 | 117,8 ± 1,6 | 898,3 ± 17,6 | 513,2 ± 5,9 | 521,2 ± 8,1 |
| primes | 210,3 ± 3,4 | 100,1 ± 1,8 | 198,9 ± 3,5 | 118,4 ± 1,8 | 121,4 ± 3,6 |
| sat-solver | 795,5 ± 18,0 | 513,0 ± 10,4 | 1.479,7 ± 33,0 | 1.074,6 ± 22,4 | 1.069,8 ± 15,2 |
| search-tree | 247,3 ± 5,7 | 278,5 ± 5,8 | 490,3 ± 11,5 | 276,9 ± 5,7 | 283,0 ± 6,8 |
| spatial-index | 254,5 ± 4,5 | 218,9 ± 6,7 | 756,8 ± 16,6 | 422,6 ± 10,5 | 429,7 ± 11,1 |
| text-columns | 21,2 ± 0,6 | 16,2 ± 0,4 | 131,7 ± 2,1 | 43,2 ± 0,7 | 44,6 ± 1,5 |
| word-count | 133,7 ± 4,2 | 80,0 ± 1,6 | 571,1 ± 8,7 | 205,1 ± 4,6 | 205,9 ± 3,7 |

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
| bodies | 421,5 ± 6,4 | 125,7 ± 2,6 | não medido | 222,8 ± 5,5 | 254,1 ± 5,9 |
| calculator | 268,6 ± 3,4 | 255,2 ± 3,7 | não medido | 169,3 ± 2,4 | 200,2 ± 3,7 |
| crc32c | 4.229,7 ± 101,0 | 850,1 ± 21,4 | não medido | 2.949,8 ± 69,5 | 2.977,8 ± 69,7 |
| crc32c-raw | 381,4 ± 10,5 | 261,3 ± 2,3 | não medido | 235,8 ± 2,8 | 268,3 ± 5,8 |
| csv-sum | 288,2 ± 8,1 | 286,5 ± 8,3 | não medido | 159,8 ± 10,0 | 200,7 ± 22,1 |
| exit-zero | 31,0 ± 2,0 | 30,5 ± 1,4 | não medido | 28,5 ± 1,2 | 61,0 ± 2,2 |
| fibonacci | 161,9 ± 2,5 | 97,8 ± 1,8 | não medido | 146,4 ± 2,0 | 177,5 ± 4,2 |
| graph-coloring | 211,5 ± 3,3 | 137,6 ± 2,3 | não medido | 464,3 ± 5,9 | 501,5 ± 5,4 |
| grep | 91,0 ± 1,9 | 73,6 ± 2,1 | não medido | 91,9 ± 2,0 | 122,5 ± 2,5 |
| json-reader | 549,0 ± 7,3 | 468,4 ± 5,9 | não medido | 509,6 ± 11,2 | 550,2 ± 15,6 |
| life | 277,7 ± 3,3 | 147,7 ± 2,2 | não medido | 250,0 ± 3,8 | 277,5 ± 5,3 |
| lzw | 288,5 ± 4,3 | 205,3 ± 4,3 | não medido | 684,0 ± 6,6 | 713,9 ± 9,1 |
| matmul | 96,2 ± 2,1 | 40,4 ± 1,2 | não medido | 65,7 ± 1,1 | 95,5 ± 3,6 |
| merge-sort | 290,5 ± 5,6 | 216,1 ± 4,5 | não medido | 251,5 ± 4,4 | 281,6 ± 4,6 |
| parser-tables | 312,6 ± 5,7 | 275,6 ± 4,8 | não medido | 575,6 ± 10,1 | 621,1 ± 9,7 |
| primes | 244,7 ± 3,8 | 135,3 ± 1,8 | não medido | 146,9 ± 4,6 | 180,8 ± 6,7 |
| sat-solver | 837,2 ± 12,6 | 536,9 ± 14,3 | não medido | 1.103,5 ± 13,5 | 1.149,8 ± 27,2 |
| search-tree | 337,3 ± 7,7 | 374,0 ± 6,2 | não medido | 316,2 ± 8,0 | 347,3 ± 7,1 |
| spatial-index | 314,1 ± 4,5 | 286,0 ± 5,0 | não medido | 481,3 ± 8,6 | 514,5 ± 8,2 |
| text-columns | 70,6 ± 1,9 | 62,9 ± 1,4 | não medido | 72,9 ± 2,1 | 103,2 ± 3,0 |
| word-count | 156,6 ± 2,0 | 108,2 ± 2,2 | não medido | 226,8 ± 2,9 | 253,6 ± 3,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
