# Aprovado: 52740fd

Validado no host da sessão em 2026-12-24T08:04:56.650Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 41 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 5403663: 140 s |
| Comparação no Linux | ✅ passou | 1043 s |
| Comparação no Windows (Wine) | ✅ passou | 786 s |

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
| bodies | 452,6 ± 110,7 | 105,3 ± 3,3 | 233,2 ± 15,6 | 211,5 ± 17,9 | 206,8 ± 21,1 |
| calculator | 94,7 ± 10,8 | 72,4 ± 7,2 | 259,2 ± 12,7 | 133,0 ± 11,2 | 139,1 ± 11,1 |
| crc32c | 3.870,1 ± 140,8 | 846,0 ± 40,8 | 3.041,4 ± 110,3 | 2.917,0 ± 296,9 | 3.155,3 ± 264,7 |
| crc32c-raw | 292,5 ± 49,6 | 209,3 ± 5,2 | 406,7 ± 24,5 | 212,5 ± 7,8 | 212,7 ± 7,2 |
| csv-sum | 100,5 ± 13,9 | 93,7 ± 7,4 | 454,2 ± 18,9 | 131,2 ± 8,5 | 140,4 ± 18,9 |
| exit-zero | 3,1 ± 0,2 | 2,9 ± 0,2 | 51,9 ± 3,0 | 2,8 ± 0,1 | 2,9 ± 0,3 |
| fibonacci | 146,8 ± 10,7 | 69,8 ± 4,3 | 301,2 ± 18,8 | 120,1 ± 3,8 | 121,6 ± 6,3 |
| grep | 56,2 ± 3,9 | 38,3 ± 1,6 | 219,3 ± 3,8 | 67,0 ± 1,8 | 69,5 ± 2,2 |
| json-reader | 279,4 ± 53,1 | 212,4 ± 23,2 | 430,8 ± 19,0 | 542,9 ± 82,8 | 541,1 ± 35,7 |
| life | 241,7 ± 44,1 | 120,6 ± 25,7 | 412,0 ± 14,3 | 221,2 ± 11,3 | 269,9 ± 41,5 |
| matmul | 76,7 ± 8,5 | 20,1 ± 1,8 | 119,5 ± 10,9 | 44,8 ± 3,5 | 49,5 ± 4,6 |
| merge-sort | 205,2 ± 11,1 | 116,0 ± 6,0 | 483,7 ± 24,9 | 235,0 ± 28,1 | 236,9 ± 22,1 |
| primes | 200,7 ± 5,7 | 135,5 ± 6,5 | 238,0 ± 6,1 | 151,4 ± 9,0 | 151,0 ± 9,1 |
| search-tree | 326,8 ± 31,8 | 331,9 ± 23,1 | 618,6 ± 18,3 | 365,5 ± 23,9 | 370,6 ± 19,0 |
| text-columns | 23,6 ± 1,7 | 16,8 ± 1,6 | 140,8 ± 9,8 | 44,4 ± 2,2 | 47,2 ± 4,2 |
| word-count | 129,5 ± 5,2 | 77,9 ± 3,4 | 609,2 ± 24,8 | 195,3 ± 19,1 | 201,7 ± 21,4 |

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
| bodies | 423,4 ± 13,2 | 130,3 ± 3,7 | não medido | 235,4 ± 6,5 | 263,4 ± 5,3 |
| calculator | 258,3 ± 7,0 | 241,5 ± 12,2 | não medido | 172,1 ± 10,8 | 204,9 ± 10,7 |
| crc32c | 3.843,4 ± 217,6 | 823,0 ± 29,6 | não medido | 3.105,4 ± 104,4 | 3.087,5 ± 167,1 |
| crc32c-raw | 318,2 ± 4,8 | 237,9 ± 5,5 | não medido | 237,0 ± 3,9 | 263,7 ± 5,0 |
| csv-sum | 257,8 ± 17,6 | 263,9 ± 7,7 | não medido | 164,8 ± 5,8 | 188,9 ± 8,7 |
| exit-zero | 28,9 ± 1,3 | 29,0 ± 1,0 | não medido | 26,8 ± 0,8 | 51,5 ± 1,6 |
| fibonacci | 138,9 ± 2,4 | 85,5 ± 2,3 | não medido | 133,7 ± 2,0 | 157,2 ± 4,2 |
| grep | 86,5 ± 2,3 | 74,3 ± 3,4 | não medido | 107,0 ± 4,8 | 132,4 ± 3,3 |
| json-reader | 528,5 ± 34,0 | 451,2 ± 28,5 | não medido | 526,1 ± 29,9 | 559,5 ± 24,5 |
| life | 275,0 ± 8,1 | 143,8 ± 4,5 | não medido | 262,0 ± 9,1 | 287,7 ± 6,9 |
| matmul | 98,9 ± 4,5 | 46,0 ± 2,9 | não medido | 69,4 ± 4,1 | 97,5 ± 3,8 |
| merge-sort | 278,7 ± 9,2 | 207,9 ± 4,3 | não medido | 267,4 ± 9,4 | 292,5 ± 6,9 |
| primes | 218,3 ± 8,1 | 158,7 ± 7,8 | não medido | 169,4 ± 6,7 | 190,8 ± 7,4 |
| search-tree | 396,4 ± 15,2 | 436,6 ± 12,0 | não medido | 382,4 ± 9,9 | 402,4 ± 13,3 |
| text-columns | 68,8 ± 2,5 | 61,7 ± 1,8 | não medido | 87,7 ± 2,3 | 114,4 ± 3,5 |
| word-count | 148,4 ± 13,2 | 101,5 ± 2,4 | não medido | 226,9 ± 11,1 | 244,4 ± 17,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
