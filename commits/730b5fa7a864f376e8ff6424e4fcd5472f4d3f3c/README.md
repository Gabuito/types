# Aprovado: 730b5fa

Validado no host da sessão em 2026-12-24T05:27:16.725Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 46 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 7539551: 147 s |
| Comparação no Linux | ✅ passou | 1121 s |
| Comparação no Windows (Wine) | ✅ passou | 838 s |
| Segunda medição no Linux | ✅ passou | matmul |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 59,00 | 5,4% |  |
| Linux | matmul | tempo do runner, em vezes o C -O0 | 0,63 | 0,91 | 45,3% | 0,80 |

## Linux: 52 de 52 verificações da Types passaram

Compilador: types0 com SHA-256 ed578bd79ab8. Referências em C e TypeScript: 54 de 54 passaram.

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
| bodies | 505,1 ± 88,8 | 110,8 ± 11,8 | 234,7 ± 34,4 | 215,1 ± 28,4 | 228,4 ± 22,9 |
| calculator | 127,4 ± 16,7 | 100,9 ± 10,6 | 308,1 ± 33,0 | 165,3 ± 15,4 | 171,7 ± 19,5 |
| crc32c | 4.293,1 ± 321,0 | 844,6 ± 26,6 | 3.192,4 ± 268,0 | 2.886,8 ± 223,4 | 2.977,7 ± 165,7 |
| crc32c-raw | 282,5 ± 43,7 | 215,1 ± 12,0 | 418,4 ± 30,9 | 212,4 ± 13,1 | 214,7 ± 11,6 |
| csv-sum | 100,3 ± 22,8 | 95,6 ± 10,7 | 499,5 ± 16,8 | 143,4 ± 13,2 | 146,1 ± 10,5 |
| exit-zero | 3,1 ± 0,2 | 3,0 ± 0,2 | 53,3 ± 2,4 | 2,9 ± 0,3 | 3,1 ± 0,3 |
| fibonacci | 147,0 ± 13,0 | 73,5 ± 6,5 | 308,3 ± 12,8 | 123,7 ± 7,1 | 123,7 ± 7,0 |
| grep | 67,9 ± 8,8 | 47,0 ± 7,9 | 250,7 ± 17,2 | 81,0 ± 7,6 | 80,0 ± 10,2 |
| json-reader | 287,0 ± 36,3 | 238,7 ± 39,1 | 472,0 ± 28,6 | 618,3 ± 17,6 | 630,9 ± 67,5 |
| life | 268,3 ± 38,3 | 139,0 ± 21,2 | 444,3 ± 28,4 | 285,1 ± 44,8 | 274,9 ± 35,2 |
| matmul | 83,9 ± 6,0 | 22,4 ± 2,4 | 138,6 ± 13,6 | 61,0 ± 13,8 | 76,4 ± 9,9 |
| merge-sort | 212,4 ± 13,0 | 120,5 ± 8,4 | 539,5 ± 32,7 | 246,1 ± 27,2 | 243,3 ± 16,2 |
| primes | 245,7 ± 18,0 | 152,3 ± 14,8 | 281,4 ± 16,5 | 171,8 ± 12,0 | 164,8 ± 13,8 |
| search-tree | 399,7 ± 29,8 | 421,6 ± 30,7 | 746,0 ± 41,9 | 463,2 ± 39,6 | 479,8 ± 40,9 |
| text-columns | 29,0 ± 3,0 | 21,5 ± 1,9 | 157,0 ± 13,3 | 49,2 ± 5,2 | 58,5 ± 7,2 |
| word-count | 132,8 ± 12,3 | 88,2 ± 7,3 | 653,1 ± 30,6 | 213,8 ± 20,9 | 231,2 ± 26,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 52 de 52 verificações da Types passaram

Compilador: types0 com SHA-256 e069a13fca9f. Referências em C e TypeScript: 36 de 36 passaram.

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
| bodies | 428,6 ± 33,3 | 133,5 ± 5,1 | não medido | 239,1 ± 18,8 | 272,0 ± 24,7 |
| calculator | 256,2 ± 13,3 | 246,0 ± 13,2 | não medido | 183,1 ± 10,2 | 218,7 ± 8,1 |
| crc32c | 3.974,8 ± 311,8 | 812,6 ± 46,7 | não medido | 3.085,4 ± 208,9 | 2.984,4 ± 202,5 |
| crc32c-raw | 321,8 ± 23,1 | 240,1 ± 9,3 | não medido | 238,9 ± 15,0 | 265,8 ± 15,0 |
| csv-sum | 273,4 ± 12,7 | 279,8 ± 21,6 | não medido | 179,8 ± 13,4 | 210,9 ± 10,5 |
| exit-zero | 32,7 ± 1,3 | 33,3 ± 1,4 | não medido | 30,8 ± 1,7 | 57,9 ± 2,3 |
| fibonacci | 143,1 ± 6,8 | 91,7 ± 4,2 | não medido | 149,4 ± 4,4 | 171,9 ± 4,7 |
| grep | 92,4 ± 3,4 | 80,0 ± 3,0 | não medido | 114,9 ± 7,1 | 144,0 ± 6,7 |
| json-reader | 538,5 ± 37,3 | 473,7 ± 14,9 | não medido | 655,5 ± 34,8 | 678,6 ± 31,6 |
| life | 284,9 ± 14,4 | 147,0 ± 7,1 | não medido | 272,4 ± 21,2 | 320,2 ± 16,6 |
| matmul | 107,0 ± 7,0 | 50,9 ± 2,6 | não medido | 88,6 ± 16,2 | 110,5 ± 9,0 |
| merge-sort | 288,3 ± 18,7 | 216,6 ± 21,7 | não medido | 284,8 ± 25,6 | 309,1 ± 24,3 |
| primes | 238,7 ± 10,4 | 163,8 ± 8,1 | não medido | 183,7 ± 10,1 | 213,6 ± 8,4 |
| search-tree | 471,0 ± 21,4 | 502,0 ± 26,8 | não medido | 454,0 ± 12,4 | 486,4 ± 15,6 |
| text-columns | 69,4 ± 2,9 | 63,2 ± 3,2 | não medido | 90,1 ± 2,3 | 114,4 ± 4,8 |
| word-count | 153,9 ± 4,3 | 108,0 ± 4,8 | não medido | 248,0 ± 5,7 | 275,0 ± 28,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
