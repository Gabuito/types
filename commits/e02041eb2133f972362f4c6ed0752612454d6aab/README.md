# Aprovado: e02041e

Validado no host da sessão em 2026-12-24T08:38:17.879Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 39 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 14688321: 131 s |
| Comparação no Linux | ✅ passou | 973 s |
| Comparação no Windows (Wine) | ✅ passou | 820 s |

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
| bodies | 391,2 ± 15,3 | 100,6 ± 2,2 | 210,7 ± 5,0 | 192,3 ± 3,6 | 195,2 ± 6,2 |
| calculator | 87,0 ± 3,3 | 67,2 ± 4,9 | 249,7 ± 6,0 | 127,5 ± 2,4 | 130,9 ± 2,6 |
| crc32c | 3.734,0 ± 202,4 | 814,9 ± 30,1 | 2.805,4 ± 134,6 | 2.810,2 ± 93,8 | 2.682,6 ± 151,9 |
| crc32c-raw | 267,0 ± 14,5 | 211,1 ± 18,7 | 382,2 ± 36,3 | 209,2 ± 12,1 | 214,3 ± 4,2 |
| csv-sum | 94,5 ± 8,1 | 92,5 ± 5,1 | 421,8 ± 13,7 | 123,7 ± 9,8 | 128,4 ± 8,7 |
| exit-zero | 2,5 ± 0,1 | 2,4 ± 0,3 | 45,9 ± 3,7 | 2,2 ± 0,1 | 2,5 ± 0,2 |
| fibonacci | 142,7 ± 2,8 | 69,7 ± 4,8 | 303,2 ± 17,2 | 121,1 ± 8,1 | 121,3 ± 8,9 |
| grep | 60,3 ± 1,4 | 40,4 ± 1,5 | 221,2 ± 8,3 | 69,5 ± 1,2 | 70,4 ± 1,5 |
| json-reader | 254,8 ± 5,5 | 192,0 ± 5,4 | 406,9 ± 11,2 | 517,2 ± 19,8 | 508,7 ± 29,3 |
| life | 230,0 ± 14,8 | 115,7 ± 10,9 | 402,8 ± 30,8 | 224,5 ± 17,3 | 226,1 ± 9,0 |
| matmul | 73,7 ± 3,2 | 19,2 ± 0,9 | 117,5 ± 4,5 | 43,9 ± 4,4 | 46,2 ± 4,1 |
| merge-sort | 195,2 ± 8,2 | 110,9 ± 4,7 | 466,5 ± 14,5 | 225,2 ± 11,9 | 220,7 ± 14,5 |
| primes | 197,7 ± 10,3 | 133,3 ± 8,7 | 231,3 ± 11,5 | 145,7 ± 8,6 | 146,1 ± 9,6 |
| search-tree | 320,8 ± 28,9 | 353,6 ± 23,2 | 633,9 ± 36,8 | 369,2 ± 34,3 | 367,7 ± 17,2 |
| text-columns | 24,1 ± 2,6 | 17,5 ± 2,2 | 146,3 ± 13,1 | 50,7 ± 7,1 | 47,7 ± 5,2 |
| word-count | 120,9 ± 13,4 | 80,7 ± 6,6 | 615,7 ± 34,0 | 204,7 ± 18,7 | 203,0 ± 16,5 |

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
| bodies | 499,7 ± 50,3 | 147,6 ± 12,8 | não medido | 276,9 ± 38,4 | 300,2 ± 24,5 |
| calculator | 273,0 ± 28,5 | 257,4 ± 15,6 | não medido | 184,9 ± 19,8 | 224,5 ± 17,9 |
| crc32c | 4.029,0 ± 159,1 | 819,3 ± 61,2 | não medido | 3.065,2 ± 151,2 | 2.959,2 ± 195,5 |
| crc32c-raw | 320,0 ± 28,2 | 241,2 ± 19,5 | não medido | 241,4 ± 9,4 | 266,7 ± 6,2 |
| csv-sum | 269,0 ± 19,5 | 267,7 ± 18,5 | não medido | 168,7 ± 6,6 | 199,1 ± 9,0 |
| exit-zero | 31,2 ± 1,9 | 30,9 ± 1,7 | não medido | 29,8 ± 1,2 | 56,5 ± 2,6 |
| fibonacci | 144,1 ± 8,0 | 89,6 ± 8,9 | não medido | 139,4 ± 4,3 | 165,9 ± 10,4 |
| grep | 91,0 ± 5,9 | 78,2 ± 3,7 | não medido | 112,0 ± 3,9 | 146,4 ± 8,3 |
| json-reader | 557,8 ± 62,9 | 475,8 ± 30,4 | não medido | 599,6 ± 41,4 | 605,5 ± 49,0 |
| life | 294,6 ± 19,0 | 151,9 ± 9,9 | não medido | 275,7 ± 15,4 | 295,0 ± 24,0 |
| matmul | 108,3 ± 7,1 | 48,9 ± 3,4 | não medido | 76,4 ± 5,7 | 106,2 ± 12,3 |
| merge-sort | 285,9 ± 22,3 | 210,1 ± 11,2 | não medido | 268,1 ± 20,4 | 297,1 ± 22,3 |
| primes | 229,8 ± 17,0 | 161,7 ± 10,8 | não medido | 179,0 ± 14,8 | 201,4 ± 8,1 |
| search-tree | 399,7 ± 28,2 | 466,9 ± 31,2 | não medido | 404,1 ± 29,4 | 436,7 ± 49,2 |
| text-columns | 74,7 ± 3,5 | 67,3 ± 4,9 | não medido | 91,3 ± 8,7 | 117,8 ± 6,2 |
| word-count | 150,8 ± 14,7 | 103,0 ± 9,7 | não medido | 234,9 ± 6,7 | 266,2 ± 9,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
