# Aprovado: 692eb4f

Validado no host da sessão em 2026-12-24T09:10:06.209Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 55 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 9058051: 196 s |
| Comparação no Linux | ✅ passou | 1324 s |
| Comparação no Windows (Wine) | ✅ passou | 1147 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 86,00 | 53,6% |  |

## Linux: 52 de 52 verificações da Types passaram

Compilador: types com SHA-256 59ec819b0abd. Referências em C e TypeScript: 54 de 54 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/run | ✅ passou |  |
| calculator/build | ✅ passou |  |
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
| grep/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| json-reader/build | ✅ passou |  |
| json-reader/run | ✅ passou |  |
| life/build | ✅ passou |  |
| life/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| text-columns/build | ✅ passou |  |
| text-columns/run | ✅ passou |  |
| word-count/build | ✅ passou |  |
| word-count/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 546,5 ± 18,1 | 138,1 ± 5,7 | 299,2 ± 74,9 | 255,0 ± 29,5 | 250,4 ± 23,7 |
| calculator | 122,1 ± 21,6 | 87,3 ± 13,4 | 388,4 ± 48,5 | 205,3 ± 48,9 | 176,3 ± 42,8 |
| crc32c | 4.716,4 ± 119,6 | 738,6 ± 11,0 | 2.919,2 ± 80,6 | 2.879,6 ± 71,7 | 2.862,5 ± 70,9 |
| crc32c-raw | 794,4 ± 43,3 | 232,1 ± 25,0 | 458,7 ± 63,3 | 270,2 ± 16,0 | 272,6 ± 17,3 |
| csv-sum | 124,5 ± 35,4 | 113,2 ± 19,1 | 711,2 ± 72,2 | 167,1 ± 36,5 | 171,8 ± 33,6 |
| exit-zero | 3,4 ± 0,6 | 3,5 ± 0,7 | 54,0 ± 3,9 | 2,8 ± 0,6 | 2,7 ± 0,6 |
| fibonacci | 143,5 ± 15,1 | 74,5 ± 10,5 | 342,2 ± 25,1 | 120,8 ± 6,9 | 122,5 ± 17,8 |
| grep | 71,4 ± 12,7 | 46,6 ± 7,0 | 283,7 ± 43,3 | 78,8 ± 4,5 | 81,8 ± 6,7 |
| json-reader | 338,3 ± 78,9 | 275,8 ± 78,4 | 667,3 ± 143,6 | 694,3 ± 125,6 | 717,8 ± 115,7 |
| life | 364,2 ± 19,1 | 129,9 ± 9,3 | 472,5 ± 27,7 | 402,8 ± 28,3 | 415,1 ± 33,7 |
| matmul | 123,6 ± 21,6 | 39,6 ± 2,1 | 184,9 ± 39,2 | 93,9 ± 18,8 | 74,4 ± 22,7 |
| merge-sort | 256,1 ± 23,3 | 124,0 ± 13,7 | 657,8 ± 66,9 | 314,2 ± 29,9 | 314,6 ± 27,0 |
| primes | 551,1 ± 97,1 | 306,5 ± 19,7 | 459,9 ± 28,3 | 346,9 ± 29,6 | 331,3 ± 33,4 |
| search-tree | 612,5 ± 39,9 | 481,1 ± 35,2 | 932,8 ± 66,9 | 597,1 ± 51,0 | 601,0 ± 69,2 |
| text-columns | 29,8 ± 6,6 | 22,5 ± 5,6 | 230,6 ± 36,4 | 61,3 ± 6,9 | 65,9 ± 16,7 |
| word-count | 180,6 ± 22,0 | 98,7 ± 12,4 | 871,7 ± 95,2 | 318,5 ± 41,9 | 291,1 ± 42,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 52 de 52 verificações da Types passaram

Compilador: types com SHA-256 688a094d1eba. Referências em C e TypeScript: 36 de 36 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/run | ✅ passou |  |
| calculator/build | ✅ passou |  |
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
| grep/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| json-reader/build | ✅ passou |  |
| json-reader/run | ✅ passou |  |
| life/build | ✅ passou |  |
| life/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| text-columns/build | ✅ passou |  |
| text-columns/run | ✅ passou |  |
| word-count/build | ✅ passou |  |
| word-count/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 766,2 ± 121,5 | 202,4 ± 29,1 | não medido | 381,5 ± 95,0 | 490,4 ± 69,9 |
| calculator | 440,0 ± 79,0 | 383,3 ± 85,0 | não medido | 262,0 ± 43,0 | 314,6 ± 34,6 |
| crc32c | 5.521,0 ± 250,2 | 812,0 ± 35,6 | não medido | 3.393,7 ± 225,7 | 3.575,0 ± 203,4 |
| crc32c-raw | 947,2 ± 23,6 | 357,1 ± 38,4 | não medido | 322,6 ± 26,6 | 377,0 ± 21,6 |
| csv-sum | 379,7 ± 70,9 | 348,2 ± 48,5 | não medido | 222,8 ± 21,7 | 266,7 ± 35,9 |
| exit-zero | 42,2 ± 5,0 | 44,4 ± 4,7 | não medido | 42,4 ± 4,6 | 78,8 ± 8,2 |
| fibonacci | 211,6 ± 22,9 | 120,2 ± 16,0 | não medido | 170,2 ± 23,4 | 203,7 ± 26,2 |
| grep | 120,9 ± 22,6 | 95,4 ± 15,5 | não medido | 146,9 ± 24,9 | 186,2 ± 23,9 |
| json-reader | 700,0 ± 127,6 | 602,8 ± 60,8 | não medido | 819,2 ± 50,9 | 834,2 ± 42,6 |
| life | 404,3 ± 29,6 | 167,1 ± 37,5 | não medido | 440,4 ± 23,6 | 475,4 ± 12,5 |
| matmul | 131,6 ± 24,6 | 79,1 ± 4,9 | não medido | 111,3 ± 27,7 | 145,1 ± 24,7 |
| merge-sort | 379,7 ± 32,2 | 254,3 ± 41,2 | não medido | 367,5 ± 29,5 | 406,3 ± 24,6 |
| primes | 503,1 ± 42,0 | 325,3 ± 20,6 | não medido | 350,3 ± 29,2 | 383,2 ± 38,4 |
| search-tree | 767,8 ± 56,9 | 676,8 ± 78,1 | não medido | 699,9 ± 67,0 | 739,1 ± 52,4 |
| text-columns | 123,1 ± 19,8 | 110,3 ± 13,3 | não medido | 143,2 ± 21,1 | 170,9 ± 19,1 |
| word-count | 195,6 ± 22,0 | 145,6 ± 12,0 | não medido | 303,0 ± 45,1 | 347,6 ± 30,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
