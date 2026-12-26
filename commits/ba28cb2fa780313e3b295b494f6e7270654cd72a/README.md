# Aprovado: ba28cb2

Validado no host da sessão em 2026-12-26T03:33:23.560Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 43 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 12200139: 1266 s |
| Comparação no Linux | ✅ passou | 1721 s |
| Comparação no Windows (Wine) | ✅ passou | 1299 s |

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

Compilador: types com SHA-256 151d1928deda. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 532,4 ± 0,5 | 130,7 ± 0,4 | 272,2 ± 2,8 | 232,4 ± 1,6 | 234,9 ± 2,5 |
| calculator | 103,2 ± 0,5 | 77,0 ± 0,2 | 310,9 ± 4,0 | 146,4 ± 1,2 | 149,5 ± 1,1 |
| crc32c | 4.617,9 ± 6,1 | 724,1 ± 0,9 | 2.848,7 ± 3,6 | 2.914,8 ± 2,8 | 2.916,8 ± 3,2 |
| crc32c-raw | 733,7 ± 3,9 | 215,2 ± 0,8 | 415,0 ± 2,1 | 247,5 ± 0,6 | 248,6 ± 0,8 |
| csv-sum | 112,4 ± 0,3 | 100,7 ± 0,3 | 443,9 ± 5,3 | 134,0 ± 1,0 | 137,0 ± 1,2 |
| exit-zero | 2,7 ± 0,1 | 2,6 ± 0,1 | 50,9 ± 1,1 | 2,1 ± 0,1 | 2,9 ± 0,1 |
| fibonacci | 138,8 ± 0,3 | 71,9 ± 0,2 | 331,0 ± 1,3 | 117,6 ± 0,2 | 118,8 ± 0,3 |
| graph-coloring | 207,0 ± 1,1 | 115,5 ± 0,5 | 1.137,5 ± 14,8 | 502,7 ± 6,1 | 503,8 ± 7,7 |
| grep | 66,5 ± 0,4 | 41,3 ± 0,3 | 232,3 ± 1,6 | 75,3 ± 0,5 | 76,5 ± 0,7 |
| json-reader | 300,9 ± 1,6 | 226,9 ± 1,5 | 482,0 ± 4,9 | 526,4 ± 7,5 | 533,3 ± 11,0 |
| life | 334,1 ± 0,3 | 118,5 ± 0,2 | 407,9 ± 1,5 | 374,8 ± 1,0 | 376,1 ± 1,0 |
| lzw | 353,8 ± 3,2 | 164,2 ± 1,2 | 1.224,4 ± 9,5 | 770,2 ± 6,4 | 770,5 ± 5,3 |
| matmul | 80,0 ± 0,9 | 32,7 ± 0,5 | 120,8 ± 1,3 | 47,3 ± 0,6 | 48,9 ± 0,3 |
| merge-sort | 221,4 ± 0,6 | 102,8 ± 0,4 | 464,5 ± 5,0 | 246,3 ± 2,0 | 247,1 ± 2,0 |
| parser-tables | 190,6 ± 1,4 | 128,8 ± 0,9 | 1.011,7 ± 22,6 | 593,3 ± 8,2 | 599,6 ± 5,6 |
| primes | 261,4 ± 20,9 | 169,4 ± 15,6 | 267,6 ± 18,4 | 166,0 ± 12,9 | 171,9 ± 13,8 |
| sat-solver | 1.012,0 ± 1,7 | 518,1 ± 1,1 | 1.665,4 ± 10,7 | 1.247,6 ± 6,6 | 1.251,1 ± 9,1 |
| search-tree | 401,7 ± 12,7 | 273,3 ± 7,0 | 536,5 ± 13,7 | 337,3 ± 14,4 | 344,0 ± 12,1 |
| spatial-index | 306,0 ± 2,7 | 223,9 ± 3,5 | 1.002,0 ± 23,9 | 576,6 ± 8,7 | 581,5 ± 16,6 |
| text-columns | 23,9 ± 0,1 | 17,3 ± 0,1 | 152,2 ± 2,0 | 46,1 ± 0,4 | 47,8 ± 0,5 |
| word-count | 137,2 ± 0,4 | 76,6 ± 0,3 | 597,2 ± 4,6 | 198,5 ± 1,6 | 200,5 ± 2,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 8fb459842aaa. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 561,7 ± 0,7 | 159,4 ± 0,6 | não medido | 264,4 ± 1,6 | 301,0 ± 3,8 |
| calculator | 294,3 ± 0,4 | 269,5 ± 0,9 | não medido | 175,9 ± 1,0 | 212,3 ± 1,0 |
| crc32c | 4.622,6 ± 5,9 | 752,5 ± 1,1 | não medido | 2.849,5 ± 2,7 | 2.885,1 ± 2,4 |
| crc32c-raw | 844,5 ± 2,6 | 262,6 ± 0,6 | não medido | 274,4 ± 0,8 | 309,6 ± 0,8 |
| csv-sum | 301,8 ± 2,0 | 316,7 ± 1,1 | não medido | 159,4 ± 1,3 | 194,4 ± 1,0 |
| exit-zero | 32,2 ± 0,2 | 32,3 ± 0,3 | não medido | 30,8 ± 0,2 | 65,4 ± 0,3 |
| fibonacci | 181,0 ± 0,5 | 99,0 ± 0,2 | não medido | 142,2 ± 0,3 | 177,3 ± 0,5 |
| graph-coloring | 235,2 ± 0,8 | 148,8 ± 0,7 | não medido | 526,3 ± 3,4 | 562,8 ± 3,5 |
| grep | 97,5 ± 0,3 | 78,0 ± 0,4 | não medido | 99,3 ± 0,6 | 133,2 ± 0,8 |
| json-reader | 599,2 ± 1,5 | 507,4 ± 1,1 | não medido | 531,2 ± 7,8 | 565,6 ± 7,4 |
| life | 380,7 ± 0,6 | 150,1 ± 0,5 | não medido | 386,3 ± 0,8 | 421,3 ± 0,6 |
| lzw | 399,9 ± 2,1 | 209,6 ± 1,7 | não medido | 792,6 ± 8,9 | 830,0 ± 7,0 |
| matmul | 108,7 ± 0,4 | 62,1 ± 0,3 | não medido | 76,6 ± 0,4 | 112,0 ± 0,8 |
| merge-sort | 332,0 ± 0,7 | 218,0 ± 0,5 | não medido | 293,3 ± 0,8 | 326,9 ± 1,0 |
| parser-tables | 334,1 ± 1,1 | 287,7 ± 1,0 | não medido | 628,0 ± 6,4 | 669,1 ± 9,5 |
| primes | 356,2 ± 19,8 | 221,7 ± 7,3 | não medido | 238,9 ± 8,1 | 275,6 ± 8,2 |
| sat-solver | 1.048,7 ± 2,6 | 547,8 ± 1,4 | não medido | 1.284,6 ± 3,4 | 1.323,4 ± 6,9 |
| search-tree | 521,0 ± 6,7 | 419,4 ± 9,3 | não medido | 418,7 ± 10,1 | 452,6 ± 14,8 |
| spatial-index | 411,6 ± 7,5 | 323,6 ± 8,4 | não medido | 713,3 ± 22,4 | 756,0 ± 34,1 |
| text-columns | 79,2 ± 1,1 | 73,5 ± 0,8 | não medido | 82,0 ± 1,5 | 118,9 ± 1,0 |
| word-count | 165,7 ± 1,6 | 120,8 ± 0,9 | não medido | 238,1 ± 1,9 | 274,4 ± 2,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
