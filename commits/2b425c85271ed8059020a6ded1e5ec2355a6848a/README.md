# Aprovado: 2b425c8

Validado no host da sessão em 2026-12-24T10:35:58.015Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 45 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 2835036: 141 s |
| Comparação no Linux | ✅ passou | 1132 s |
| Comparação no Windows (Wine) | ✅ passou | 919 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 86,00 | 53,6% |  |

## Linux: 62 de 62 verificações da Types passaram

Compilador: types com SHA-256 9b64e049badf. Referências em C e TypeScript: 54 de 54 passaram.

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
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/gc-stress | ✅ passou |  |
| search-tree/run | ✅ passou |  |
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
| bodies | 403,7 ± 8,7 | 103,9 ± 7,2 | 220,4 ± 7,1 | 201,1 ± 20,4 | 200,8 ± 9,5 |
| calculator | 96,1 ± 10,2 | 81,1 ± 13,6 | 273,7 ± 12,2 | 134,9 ± 21,3 | 142,5 ± 19,9 |
| crc32c | 3.906,3 ± 230,2 | 836,4 ± 9,8 | 2.984,9 ± 55,9 | 2.924,8 ± 111,1 | 2.908,2 ± 89,0 |
| crc32c-raw | 271,8 ± 15,5 | 218,2 ± 6,7 | 404,3 ± 8,9 | 218,7 ± 2,8 | 219,8 ± 5,6 |
| csv-sum | 101,4 ± 3,6 | 96,1 ± 3,8 | 487,9 ± 15,3 | 141,6 ± 3,4 | 145,1 ± 7,9 |
| exit-zero | 3,4 ± 0,2 | 3,2 ± 0,2 | 53,9 ± 2,8 | 3,3 ± 0,3 | 3,3 ± 0,3 |
| fibonacci | 150,7 ± 8,9 | 76,2 ± 4,1 | 325,3 ± 22,4 | 128,4 ± 4,6 | 131,6 ± 6,9 |
| grep | 69,9 ± 9,3 | 51,0 ± 7,6 | 272,3 ± 13,7 | 86,4 ± 8,3 | 82,4 ± 8,2 |
| json-reader | 276,2 ± 36,5 | 202,2 ± 37,7 | 469,0 ± 28,1 | 638,7 ± 49,3 | 635,2 ± 47,6 |
| life | 236,9 ± 25,3 | 126,8 ± 16,3 | 452,6 ± 9,8 | 230,3 ± 8,6 | 234,7 ± 22,5 |
| matmul | 76,0 ± 3,2 | 20,0 ± 0,3 | 126,7 ± 3,0 | 45,7 ± 1,8 | 47,6 ± 1,4 |
| merge-sort | 203,5 ± 4,6 | 117,4 ± 5,8 | 552,3 ± 14,2 | 253,5 ± 5,8 | 258,9 ± 12,4 |
| primes | 241,9 ± 8,6 | 158,5 ± 7,8 | 268,4 ± 12,2 | 179,6 ± 12,6 | 181,5 ± 14,0 |
| search-tree | 434,8 ± 35,8 | 486,2 ± 73,0 | 824,6 ± 49,2 | 509,1 ± 69,3 | 511,6 ± 57,4 |
| text-columns | 30,8 ± 2,5 | 20,0 ± 2,5 | 163,9 ± 12,6 | 50,0 ± 6,1 | 54,7 ± 8,5 |
| word-count | 141,8 ± 11,3 | 84,0 ± 8,0 | 729,4 ± 31,9 | 238,9 ± 25,7 | 240,6 ± 28,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 62 de 62 verificações da Types passaram

Compilador: types com SHA-256 ad8af8465766. Referências em C e TypeScript: 36 de 36 passaram.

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
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/gc-stress | ✅ passou |  |
| search-tree/run | ✅ passou |  |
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
| bodies | 445,4 ± 47,1 | 134,9 ± 3,7 | não medido | 247,9 ± 28,7 | 286,2 ± 17,6 |
| calculator | 258,9 ± 8,2 | 249,5 ± 7,3 | não medido | 177,6 ± 5,7 | 210,3 ± 12,1 |
| crc32c | 4.211,5 ± 370,7 | 843,8 ± 17,4 | não medido | 3.100,2 ± 135,0 | 3.143,0 ± 206,1 |
| crc32c-raw | 358,0 ± 39,7 | 247,9 ± 6,6 | não medido | 249,9 ± 6,6 | 283,8 ± 7,0 |
| csv-sum | 277,8 ± 17,9 | 279,4 ± 20,7 | não medido | 181,5 ± 12,7 | 233,0 ± 18,6 |
| exit-zero | 34,3 ± 1,0 | 34,8 ± 1,3 | não medido | 32,4 ± 1,5 | 61,2 ± 1,7 |
| fibonacci | 151,4 ± 11,9 | 103,0 ± 11,7 | não medido | 144,2 ± 6,1 | 172,3 ± 4,9 |
| grep | 96,0 ± 5,7 | 84,0 ± 7,7 | não medido | 122,1 ± 8,9 | 153,0 ± 7,2 |
| json-reader | 553,7 ± 28,7 | 475,7 ± 33,6 | não medido | 704,1 ± 26,3 | 706,3 ± 21,7 |
| life | 301,7 ± 28,4 | 155,7 ± 8,9 | não medido | 289,4 ± 32,4 | 318,7 ± 32,8 |
| matmul | 121,0 ± 11,4 | 55,5 ± 1,9 | não medido | 92,6 ± 12,6 | 135,1 ± 10,0 |
| merge-sort | 331,5 ± 21,2 | 230,3 ± 14,2 | não medido | 318,4 ± 14,9 | 361,6 ± 22,2 |
| primes | 265,2 ± 14,4 | 188,5 ± 5,4 | não medido | 199,2 ± 14,0 | 230,8 ± 10,7 |
| search-tree | 516,2 ± 36,1 | 582,5 ± 34,0 | não medido | 542,8 ± 28,9 | 579,6 ± 32,2 |
| text-columns | 85,2 ± 7,6 | 76,3 ± 7,4 | não medido | 103,2 ± 8,3 | 138,1 ± 6,7 |
| word-count | 166,0 ± 12,0 | 121,9 ± 5,9 | não medido | 278,7 ± 17,3 | 317,4 ± 21,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
