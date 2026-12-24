# Aprovado: 3063890

Validado no host da sessão em 2026-12-24T09:54:28.123Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 55 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 3171209: 208 s |
| Comparação no Linux | ✅ passou | 1291 s |
| Comparação no Windows (Wine) | ✅ passou | 1035 s |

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
| bodies | 794,9 ± 94,8 | 206,0 ± 18,3 | 432,0 ± 59,2 | 390,6 ± 72,5 | 375,2 ± 61,7 |
| calculator | 116,8 ± 16,8 | 89,2 ± 26,7 | 410,4 ± 61,7 | 176,9 ± 24,9 | 183,1 ± 30,8 |
| crc32c | 4.754,9 ± 122,9 | 745,0 ± 12,7 | 2.935,9 ± 85,1 | 2.889,5 ± 56,7 | 2.896,6 ± 56,1 |
| crc32c-raw | 763,7 ± 15,3 | 224,3 ± 5,4 | 442,7 ± 13,7 | 257,0 ± 4,9 | 256,6 ± 4,3 |
| csv-sum | 116,9 ± 2,5 | 103,5 ± 1,6 | 477,1 ± 16,4 | 138,5 ± 3,3 | 141,2 ± 4,1 |
| exit-zero | 2,9 ± 0,1 | 3,1 ± 0,2 | 53,8 ± 1,6 | 2,4 ± 0,2 | 2,5 ± 0,2 |
| fibonacci | 140,1 ± 1,1 | 72,4 ± 0,7 | 334,5 ± 3,7 | 118,9 ± 0,8 | 118,9 ± 0,8 |
| grep | 71,3 ± 1,6 | 45,0 ± 0,8 | 265,9 ± 8,7 | 77,9 ± 1,8 | 79,0 ± 2,1 |
| json-reader | 324,8 ± 8,8 | 247,2 ± 4,3 | 557,9 ± 18,9 | 593,9 ± 18,4 | 589,9 ± 15,2 |
| life | 347,8 ± 6,2 | 125,1 ± 2,4 | 449,3 ± 11,1 | 388,1 ± 10,4 | 390,8 ± 10,3 |
| matmul | 85,7 ± 1,3 | 35,8 ± 0,7 | 140,5 ± 3,3 | 59,4 ± 1,1 | 61,9 ± 1,8 |
| merge-sort | 243,2 ± 4,2 | 112,2 ± 1,5 | 542,9 ± 18,7 | 280,8 ± 4,3 | 287,1 ± 7,3 |
| primes | 522,1 ± 28,0 | 280,8 ± 14,9 | 406,7 ± 16,6 | 303,4 ± 12,3 | 298,8 ± 9,9 |
| search-tree | 557,3 ± 35,6 | 398,3 ± 19,1 | 838,6 ± 28,2 | 527,0 ± 34,0 | 524,3 ± 26,7 |
| text-columns | 33,7 ± 6,6 | 22,6 ± 5,5 | 221,3 ± 29,6 | 70,6 ± 18,4 | 74,2 ± 15,8 |
| word-count | 166,0 ± 12,6 | 90,0 ± 5,6 | 770,3 ± 63,4 | 239,7 ± 14,5 | 244,0 ± 11,2 |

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
| bodies | 635,0 ± 17,2 | 184,5 ± 6,9 | não medido | 329,7 ± 17,3 | 365,1 ± 16,2 |
| calculator | 322,0 ± 8,4 | 294,4 ± 7,1 | não medido | 211,8 ± 4,8 | 247,6 ± 6,9 |
| crc32c | 4.930,1 ± 90,6 | 794,3 ± 11,4 | não medido | 3.156,8 ± 52,8 | 3.163,6 ± 48,7 |
| crc32c-raw | 898,9 ± 11,4 | 286,2 ± 6,7 | não medido | 295,2 ± 5,3 | 328,2 ± 8,4 |
| csv-sum | 318,9 ± 4,7 | 337,6 ± 7,4 | não medido | 191,8 ± 5,2 | 223,1 ± 5,5 |
| exit-zero | 36,2 ± 1,3 | 35,4 ± 1,2 | não medido | 34,1 ± 2,0 | 67,1 ± 2,4 |
| fibonacci | 192,9 ± 2,3 | 108,0 ± 1,4 | não medido | 152,5 ± 1,7 | 184,8 ± 2,7 |
| grep | 112,7 ± 3,6 | 92,7 ± 2,2 | não medido | 133,3 ± 4,3 | 169,6 ± 3,9 |
| json-reader | 614,2 ± 10,7 | 521,5 ± 8,5 | não medido | 581,9 ± 13,2 | 603,7 ± 13,7 |
| life | 406,2 ± 7,5 | 166,1 ± 4,6 | não medido | 432,2 ± 9,3 | 462,2 ± 8,3 |
| matmul | 122,5 ± 4,0 | 69,9 ± 2,7 | não medido | 88,2 ± 3,2 | 121,9 ± 5,4 |
| merge-sort | 379,1 ± 12,6 | 250,5 ± 10,5 | não medido | 359,9 ± 11,9 | 393,1 ± 18,3 |
| primes | 537,8 ± 18,6 | 313,0 ± 12,1 | não medido | 328,1 ± 11,6 | 367,2 ± 17,3 |
| search-tree | 657,3 ± 24,1 | 567,5 ± 18,2 | não medido | 576,4 ± 28,4 | 623,4 ± 26,6 |
| text-columns | 104,0 ± 8,2 | 93,4 ± 4,3 | não medido | 125,9 ± 7,5 | 172,0 ± 20,4 |
| word-count | 210,4 ± 14,0 | 152,1 ± 7,6 | não medido | 330,1 ± 21,8 | 380,8 ± 15,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
