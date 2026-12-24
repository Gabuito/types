# Aprovado: 9a49ca7

Validado no host da sessão em 2026-12-24T12:50:01.469Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 43 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 10111434: 223 s |
| Comparação no Linux | ✅ passou | 1963 s |
| Comparação no Windows (Wine) | ✅ passou | 1427 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 59,00 | 86,00 | 45,8% |  |
| Linux | search-tree | bytes do binário | 29.139 | 32.691 | 12,2% |  |
| Windows (Wine) | search-tree | bytes do binário | 27.648 | 31.232 | 13,0% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 5428e4840ab2. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 542,4 ± 12,2 | 134,7 ± 2,5 | 284,5 ± 5,4 | 242,6 ± 6,4 | 243,3 ± 6,8 |
| calculator | 108,0 ± 3,3 | 81,5 ± 1,7 | 345,9 ± 10,8 | 155,5 ± 5,1 | 158,6 ± 3,1 |
| crc32c | 4.733,5 ± 109,3 | 734,7 ± 11,9 | 2.920,4 ± 72,2 | 2.920,2 ± 68,3 | 2.886,9 ± 75,2 |
| crc32c-raw | 792,0 ± 23,2 | 228,3 ± 7,2 | 458,4 ± 23,2 | 261,7 ± 7,0 | 265,4 ± 6,4 |
| csv-sum | 113,1 ± 1,1 | 101,2 ± 0,5 | 474,1 ± 9,1 | 134,9 ± 2,5 | 139,0 ± 2,8 |
| exit-zero | 2,5 ± 0,1 | 2,5 ± 0,1 | 51,4 ± 1,0 | 2,0 ± 0,1 | 2,3 ± 0,1 |
| fibonacci | 138,8 ± 0,4 | 71,7 ± 0,2 | 332,0 ± 1,5 | 117,8 ± 0,2 | 118,2 ± 0,2 |
| graph-coloring | 211,1 ± 3,8 | 117,0 ± 1,2 | 1.182,9 ± 33,2 | 567,9 ± 15,2 | 582,9 ± 20,2 |
| grep | 70,4 ± 2,2 | 43,8 ± 1,8 | 257,7 ± 9,4 | 82,2 ± 3,1 | 84,3 ± 3,0 |
| json-reader | 318,8 ± 8,9 | 239,9 ± 6,7 | 542,8 ± 23,1 | 580,7 ± 12,5 | 589,9 ± 27,0 |
| life | 346,2 ± 5,5 | 123,5 ± 2,0 | 446,4 ± 10,6 | 388,6 ± 6,0 | 392,3 ± 8,9 |
| lzw | 421,1 ± 16,0 | 184,7 ± 4,2 | 1.435,3 ± 45,9 | 866,0 ± 31,2 | 862,8 ± 29,8 |
| matmul | 87,0 ± 3,1 | 35,2 ± 1,1 | 143,3 ± 6,9 | 63,0 ± 2,4 | 65,3 ± 3,3 |
| merge-sort | 236,2 ± 4,4 | 109,8 ± 1,8 | 535,4 ± 16,7 | 270,1 ± 7,3 | 272,5 ± 6,8 |
| parser-tables | 204,5 ± 4,0 | 140,0 ± 4,0 | 1.169,3 ± 95,5 | 705,2 ± 25,7 | 713,4 ± 22,6 |
| primes | 561,1 ± 19,2 | 292,7 ± 17,5 | 423,8 ± 26,3 | 325,4 ± 20,4 | 319,6 ± 19,8 |
| sat-solver | 1.104,1 ± 29,5 | 568,6 ± 14,9 | 2.139,2 ± 130,5 | 1.450,3 ± 77,9 | 1.469,9 ± 78,9 |
| search-tree | 516,7 ± 19,2 | 378,3 ± 14,0 | 774,3 ± 26,7 | 488,2 ± 17,8 | 492,8 ± 19,2 |
| spatial-index | 349,1 ± 16,7 | 283,7 ± 19,2 | 1.493,2 ± 100,9 | 871,0 ± 91,1 | 808,8 ± 63,8 |
| text-columns | 25,3 ± 0,4 | 18,6 ± 0,3 | 175,9 ± 3,1 | 51,5 ± 0,8 | 54,3 ± 0,9 |
| word-count | 142,0 ± 3,8 | 80,1 ± 2,1 | 621,0 ± 11,7 | 215,5 ± 6,7 | 216,6 ± 6,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 6172e2442f8e. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 566,9 ± 4,1 | 161,9 ± 2,0 | não medido | 285,5 ± 7,3 | 316,3 ± 5,7 |
| calculator | 298,5 ± 1,8 | 273,0 ± 0,8 | não medido | 201,6 ± 4,7 | 231,1 ± 6,0 |
| crc32c | 4.845,9 ± 132,3 | 781,3 ± 20,1 | não medido | 3.106,1 ± 122,7 | 3.134,2 ± 80,6 |
| crc32c-raw | 878,8 ± 12,0 | 272,4 ± 6,5 | não medido | 284,3 ± 7,7 | 313,1 ± 13,2 |
| csv-sum | 316,5 ± 14,2 | 328,5 ± 9,8 | não medido | 185,1 ± 8,1 | 219,2 ± 7,6 |
| exit-zero | 35,8 ± 1,4 | 36,3 ± 1,7 | não medido | 34,5 ± 1,3 | 64,9 ± 2,5 |
| fibonacci | 194,1 ± 10,0 | 106,4 ± 2,8 | não medido | 151,8 ± 3,0 | 183,5 ± 4,8 |
| graph-coloring | 255,9 ± 11,4 | 158,9 ± 5,3 | não medido | 653,8 ± 36,2 | 701,4 ± 37,7 |
| grep | 100,2 ± 1,1 | 80,8 ± 1,3 | não medido | 118,7 ± 2,0 | 150,2 ± 2,0 |
| json-reader | 671,4 ± 23,5 | 559,6 ± 27,8 | não medido | 626,6 ± 25,9 | 667,9 ± 25,9 |
| life | 400,5 ± 15,3 | 162,1 ± 5,7 | não medido | 431,8 ± 10,6 | 464,6 ± 17,0 |
| lzw | 447,2 ± 24,1 | 230,6 ± 11,2 | não medido | 884,1 ± 40,0 | 928,3 ± 44,4 |
| matmul | 119,6 ± 3,5 | 68,1 ± 1,3 | não medido | 86,0 ± 2,3 | 118,9 ± 3,8 |
| merge-sort | 336,2 ± 3,4 | 220,6 ± 1,7 | não medido | 318,2 ± 3,2 | 343,7 ± 4,8 |
| parser-tables | 336,8 ± 3,7 | 291,9 ± 1,8 | não medido | 687,9 ± 10,1 | 718,1 ± 8,7 |
| primes | 445,5 ± 24,9 | 261,3 ± 10,5 | não medido | 269,1 ± 12,2 | 294,5 ± 8,5 |
| sat-solver | 1.140,1 ± 31,0 | 603,4 ± 21,3 | não medido | 1.494,4 ± 82,4 | 1.540,2 ± 73,9 |
| search-tree | 545,8 ± 27,1 | 456,1 ± 17,7 | não medido | 453,9 ± 20,4 | 492,3 ± 18,9 |
| spatial-index | 422,5 ± 10,9 | 327,2 ± 11,0 | não medido | 756,1 ± 33,3 | 795,7 ± 27,0 |
| text-columns | 78,8 ± 0,6 | 72,5 ± 0,5 | não medido | 92,9 ± 0,8 | 123,0 ± 1,2 |
| word-count | 167,3 ± 2,2 | 121,0 ± 1,7 | não medido | 254,5 ± 4,4 | 285,3 ± 4,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
