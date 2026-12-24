# Aprovado: 3a31444

Validado no host da sessão em 2026-12-24T07:11:16.737Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 40 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 3813700: 127 s |
| Comparação no Linux | ✅ passou | 1041 s |
| Comparação no Windows (Wine) | ✅ passou | 862 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 86,00 | 53,6% |  |

## Linux: 52 de 52 verificações da Types passaram

Compilador: types com SHA-256 3b255f88b709. Referências em C e TypeScript: 54 de 54 passaram.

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
| bodies | 404,9 ± 30,0 | 101,3 ± 2,9 | 215,8 ± 6,4 | 198,3 ± 15,1 | 209,3 ± 16,6 |
| calculator | 94,0 ± 10,8 | 72,8 ± 9,2 | 266,1 ± 22,1 | 131,7 ± 15,6 | 131,6 ± 29,7 |
| crc32c | 3.738,6 ± 218,0 | 812,7 ± 54,1 | 2.876,3 ± 171,4 | 2.700,8 ± 137,6 | 2.771,5 ± 175,4 |
| crc32c-raw | 301,2 ± 26,1 | 213,2 ± 20,9 | 412,0 ± 36,2 | 214,0 ± 7,8 | 219,7 ± 6,2 |
| csv-sum | 100,8 ± 9,9 | 94,6 ± 8,7 | 446,6 ± 17,2 | 135,1 ± 10,3 | 132,2 ± 7,9 |
| exit-zero | 2,8 ± 0,3 | 2,8 ± 0,2 | 49,7 ± 4,7 | 2,8 ± 0,2 | 2,8 ± 0,2 |
| fibonacci | 147,1 ± 16,2 | 74,0 ± 6,2 | 334,0 ± 35,4 | 125,8 ± 9,5 | 129,0 ± 8,3 |
| grep | 69,2 ± 8,6 | 43,8 ± 5,9 | 245,0 ± 14,0 | 76,5 ± 6,1 | 78,4 ± 7,3 |
| json-reader | 263,1 ± 35,6 | 203,7 ± 22,5 | 439,2 ± 20,5 | 569,8 ± 31,4 | 562,9 ± 30,1 |
| life | 268,4 ± 25,2 | 140,0 ± 16,4 | 454,4 ± 36,2 | 267,2 ± 36,9 | 268,0 ± 18,5 |
| matmul | 80,1 ± 5,8 | 19,9 ± 2,9 | 122,9 ± 9,6 | 45,7 ± 3,4 | 45,9 ± 6,5 |
| merge-sort | 203,9 ± 8,5 | 113,9 ± 7,2 | 489,6 ± 21,1 | 235,7 ± 13,3 | 238,2 ± 15,3 |
| primes | 209,6 ± 10,1 | 141,3 ± 8,6 | 252,9 ± 14,6 | 159,4 ± 13,7 | 155,4 ± 9,2 |
| search-tree | 375,6 ± 29,3 | 390,6 ± 36,7 | 725,1 ± 48,3 | 434,2 ± 29,5 | 446,0 ± 36,2 |
| text-columns | 30,2 ± 3,1 | 20,7 ± 2,3 | 169,2 ± 15,5 | 57,2 ± 6,7 | 56,4 ± 5,0 |
| word-count | 137,2 ± 19,4 | 89,4 ± 6,4 | 684,0 ± 38,4 | 238,5 ± 17,6 | 240,7 ± 20,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 52 de 52 verificações da Types passaram

Compilador: types com SHA-256 62fc24e70b04. Referências em C e TypeScript: 36 de 36 passaram.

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
| bodies | 582,9 ± 90,8 | 142,6 ± 12,4 | não medido | 308,6 ± 44,4 | 316,5 ± 25,3 |
| calculator | 307,2 ± 37,1 | 280,5 ± 28,8 | não medido | 204,2 ± 19,2 | 235,4 ± 28,3 |
| crc32c | 4.069,8 ± 236,6 | 832,4 ± 54,1 | não medido | 3.239,6 ± 257,9 | 3.265,5 ± 255,8 |
| crc32c-raw | 322,9 ± 17,4 | 239,4 ± 8,9 | não medido | 243,2 ± 9,5 | 268,1 ± 14,6 |
| csv-sum | 305,3 ± 27,0 | 287,1 ± 22,6 | não medido | 186,7 ± 10,4 | 215,9 ± 13,4 |
| exit-zero | 33,0 ± 1,1 | 32,9 ± 1,3 | não medido | 31,3 ± 1,5 | 60,4 ± 2,5 |
| fibonacci | 143,1 ± 4,9 | 95,9 ± 6,9 | não medido | 143,4 ± 6,3 | 168,5 ± 11,0 |
| grep | 94,7 ± 6,3 | 83,3 ± 8,7 | não medido | 114,8 ± 2,7 | 142,8 ± 6,0 |
| json-reader | 585,9 ± 59,9 | 495,8 ± 49,7 | não medido | 677,3 ± 57,3 | 673,7 ± 50,3 |
| life | 318,5 ± 26,1 | 164,9 ± 14,9 | não medido | 276,7 ± 21,9 | 317,4 ± 38,1 |
| matmul | 107,9 ± 9,1 | 47,8 ± 3,1 | não medido | 80,9 ± 9,2 | 109,7 ± 7,7 |
| merge-sort | 282,8 ± 25,3 | 211,4 ± 8,0 | não medido | 274,5 ± 12,0 | 299,8 ± 12,0 |
| primes | 233,9 ± 8,6 | 164,7 ± 7,1 | não medido | 174,5 ± 8,0 | 208,7 ± 10,0 |
| search-tree | 424,1 ± 32,5 | 453,5 ± 32,1 | não medido | 413,3 ± 25,2 | 444,6 ± 29,7 |
| text-columns | 80,4 ± 8,0 | 75,0 ± 7,8 | não medido | 93,8 ± 6,8 | 124,0 ± 8,9 |
| word-count | 155,3 ± 7,6 | 111,7 ± 9,4 | não medido | 245,7 ± 12,6 | 272,3 ± 13,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
