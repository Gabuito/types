# Aprovado: 6aa0b6b

Validado no host da sessão em 2026-12-24T06:29:19.311Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 45 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 6987958: 136 s |
| Comparação no Linux | ✅ passou | 1028 s |
| Comparação no Windows (Wine) | ✅ passou | 793 s |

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
| bodies | 449,4 ± 59,6 | 108,8 ± 12,3 | 250,0 ± 21,2 | 209,2 ± 21,5 | 215,4 ± 19,3 |
| calculator | 95,6 ± 9,1 | 72,0 ± 8,1 | 265,1 ± 15,7 | 135,1 ± 14,7 | 135,3 ± 11,3 |
| crc32c | 3.911,2 ± 249,0 | 799,8 ± 57,7 | 2.884,7 ± 267,6 | 2.859,8 ± 232,7 | 2.928,5 ± 172,9 |
| crc32c-raw | 263,7 ± 20,9 | 211,9 ± 2,1 | 389,5 ± 23,6 | 212,4 ± 8,9 | 211,4 ± 14,7 |
| csv-sum | 97,7 ± 9,8 | 92,4 ± 5,1 | 425,3 ± 19,9 | 130,5 ± 5,0 | 135,3 ± 13,7 |
| exit-zero | 2,6 ± 0,1 | 2,5 ± 0,2 | 47,5 ± 1,8 | 2,3 ± 0,2 | 2,4 ± 0,1 |
| fibonacci | 140,1 ± 16,2 | 69,3 ± 5,0 | 281,5 ± 33,6 | 119,4 ± 12,6 | 120,3 ± 12,6 |
| grep | 60,6 ± 10,5 | 40,8 ± 4,9 | 225,4 ± 10,4 | 69,4 ± 3,7 | 73,1 ± 4,8 |
| json-reader | 264,4 ± 20,5 | 196,1 ± 14,1 | 429,6 ± 23,5 | 562,6 ± 24,2 | 564,0 ± 49,3 |
| life | 233,6 ± 22,3 | 120,2 ± 10,9 | 414,3 ± 21,3 | 226,0 ± 22,1 | 238,9 ± 28,7 |
| matmul | 75,8 ± 8,3 | 21,0 ± 2,0 | 123,4 ± 6,6 | 47,2 ± 7,2 | 56,0 ± 9,5 |
| merge-sort | 196,8 ± 3,0 | 112,1 ± 3,6 | 471,8 ± 12,8 | 221,8 ± 14,5 | 227,6 ± 20,8 |
| primes | 200,2 ± 7,4 | 131,9 ± 4,4 | 230,9 ± 14,2 | 147,8 ± 7,1 | 147,0 ± 5,9 |
| search-tree | 373,6 ± 29,6 | 404,1 ± 46,6 | 671,6 ± 34,7 | 423,5 ± 30,0 | 411,7 ± 22,2 |
| text-columns | 23,5 ± 2,2 | 17,0 ± 1,6 | 143,5 ± 6,4 | 44,9 ± 3,0 | 47,7 ± 5,1 |
| word-count | 129,8 ± 8,9 | 79,3 ± 6,0 | 627,1 ± 29,0 | 202,2 ± 19,5 | 207,4 ± 28,7 |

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
| bodies | 421,4 ± 23,1 | 128,8 ± 8,6 | não medido | 236,9 ± 10,5 | 264,4 ± 8,8 |
| calculator | 250,3 ± 5,8 | 243,1 ± 7,1 | não medido | 172,5 ± 5,5 | 202,8 ± 4,9 |
| crc32c | 3.789,9 ± 198,6 | 811,4 ± 55,6 | não medido | 3.028,0 ± 54,9 | 2.889,1 ± 206,1 |
| crc32c-raw | 313,3 ± 6,7 | 236,6 ± 6,7 | não medido | 236,9 ± 2,9 | 261,5 ± 3,2 |
| csv-sum | 272,5 ± 13,3 | 274,0 ± 8,9 | não medido | 172,2 ± 6,6 | 202,6 ± 11,8 |
| exit-zero | 31,8 ± 2,0 | 32,1 ± 2,0 | não medido | 30,8 ± 1,3 | 57,5 ± 2,8 |
| fibonacci | 141,0 ± 5,4 | 89,8 ± 7,3 | não medido | 135,6 ± 11,6 | 161,7 ± 10,5 |
| grep | 91,7 ± 8,0 | 79,7 ± 3,6 | não medido | 112,7 ± 4,3 | 140,8 ± 7,6 |
| json-reader | 548,6 ± 43,3 | 459,4 ± 34,6 | não medido | 592,5 ± 32,6 | 607,1 ± 27,4 |
| life | 276,2 ± 10,0 | 145,1 ± 3,3 | não medido | 259,1 ± 19,0 | 287,9 ± 12,5 |
| matmul | 99,5 ± 4,0 | 45,8 ± 1,5 | não medido | 69,0 ± 5,7 | 97,3 ± 6,3 |
| merge-sort | 276,2 ± 18,5 | 206,4 ± 12,1 | não medido | 268,6 ± 23,5 | 296,1 ± 22,0 |
| primes | 226,8 ± 16,2 | 159,6 ± 5,5 | não medido | 172,6 ± 4,7 | 201,7 ± 3,9 |
| search-tree | 424,6 ± 25,7 | 459,0 ± 20,3 | não medido | 412,6 ± 27,6 | 439,8 ± 24,8 |
| text-columns | 75,0 ± 6,2 | 67,0 ± 4,8 | não medido | 94,0 ± 4,3 | 120,4 ± 6,3 |
| word-count | 155,4 ± 9,0 | 108,2 ± 5,3 | não medido | 244,2 ± 17,5 | 268,4 ± 10,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
