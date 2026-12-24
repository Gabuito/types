# Reprovado: 0deafdb

Validado no host da sessão em 2026-12-24T04:49:48.235Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 39 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 912125: 137 s |
| Comparação no Linux | ❌ falhou | bodies/c-O0: clang: "/usr/bin/ld: /tmp/ref-5380c0.o: in function `energy':\nref.c:(.text+0x5bc): undefined reference to `sqrt'\n/usr/bin/ld: /tmp/ref-5380c0.o: in function `advance':\nref.c:(.text+0x6f3): undefined reference…" |
| Comparação no Windows (Wine) | ❌ falhou | bodies/c-O0: caso base: saída "-0.169075164\n-0.169026286\n-4.784224713037146\n", esperada "-0.169075164\n-0.169026286\n-4.784224707689013\n" |
| Segunda medição no Windows (Wine) | ✅ passou | matmul |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 59,00 | 5,4% |  |
| Linux | matmul | bytes do binário | 12.414 | 29.550 | 138,0% |  |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 1,77 | 2,48 | 40,2% |  |
| Windows (Wine) | matmul | bytes do binário | 9.216 | 28.160 | 205,6% |  |
| Windows (Wine) | matmul | tempo do binário, em vezes o C -O0 | 0,71 | 0,92 | 30,1% | 0,94 |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | 0,96 | 1,36 | 42,6% | 1,44 |

## Linux: 52 de 52 verificações da Types passaram

Compilador: types0 com SHA-256 857e57694c27. Referências em C e TypeScript: 53 de 54 passaram.

### O que bloqueia

- bodies/c-O0: clang: "/usr/bin/ld: /tmp/ref-5380c0.o: in function `energy':\nref.c:(.text+0x5bc): undefined reference to `sqrt'\n/usr/bin/ld: /tmp/ref-5380c0.o: in function `advance':\nref.c:(.text+0x6f3): undefined reference…"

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
| bodies | não medido | 102,3 ± 6,0 | 211,2 ± 6,4 | 194,5 ± 7,1 | 193,5 ± 9,3 |
| calculator | 89,1 ± 3,9 | 70,3 ± 2,9 | 263,5 ± 6,3 | 133,8 ± 3,4 | 137,1 ± 26,8 |
| crc32c | 4.096,4 ± 307,9 | 838,3 ± 6,0 | 2.961,7 ± 142,9 | 2.854,0 ± 126,6 | 2.860,9 ± 103,1 |
| crc32c-raw | 323,0 ± 53,2 | 213,6 ± 9,6 | 413,0 ± 16,3 | 213,7 ± 8,7 | 216,2 ± 7,1 |
| csv-sum | 103,4 ± 17,4 | 112,3 ± 16,1 | 479,1 ± 24,4 | 138,9 ± 14,9 | 162,8 ± 20,1 |
| exit-zero | 3,4 ± 0,2 | 3,3 ± 0,2 | 53,8 ± 4,3 | 3,0 ± 0,1 | 3,2 ± 0,2 |
| fibonacci | 146,4 ± 11,8 | 73,4 ± 8,4 | 307,2 ± 7,5 | 120,2 ± 6,5 | 121,8 ± 5,0 |
| grep | 67,0 ± 8,7 | 50,5 ± 6,8 | 247,2 ± 10,9 | 77,0 ± 5,1 | 89,0 ± 10,8 |
| json-reader | 298,2 ± 44,6 | 207,5 ± 30,0 | 489,2 ± 32,0 | 686,2 ± 54,4 | 709,4 ± 67,3 |
| life | 250,5 ± 28,2 | 131,9 ± 17,1 | 464,4 ± 34,7 | 242,5 ± 24,0 | 247,9 ± 39,3 |
| matmul | 85,4 ± 10,7 | 25,3 ± 2,0 | 147,1 ± 20,2 | 62,8 ± 10,6 | 64,1 ± 13,7 |
| merge-sort | 212,2 ± 20,7 | 119,4 ± 7,1 | 523,0 ± 31,9 | 259,2 ± 29,8 | 258,9 ± 25,1 |
| primes | 231,0 ± 23,2 | 147,0 ± 13,4 | 262,2 ± 19,7 | 164,2 ± 15,1 | 167,2 ± 13,9 |
| search-tree | 426,3 ± 30,6 | 446,8 ± 54,1 | 791,8 ± 55,0 | 451,5 ± 40,7 | 501,2 ± 40,4 |
| text-columns | 28,8 ± 3,7 | 21,3 ± 1,6 | 155,7 ± 12,2 | 52,2 ± 7,5 | 55,2 ± 6,8 |
| word-count | 131,3 ± 8,0 | 82,8 ± 6,7 | 654,6 ± 18,2 | 217,8 ± 23,1 | 231,4 ± 32,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 52 de 52 verificações da Types passaram

Compilador: types0 com SHA-256 601c5ae1e4ae. Referências em C e TypeScript: 35 de 36 passaram.

### O que bloqueia

- bodies/c-O0: caso base: saída "-0.169075164\n-0.169026286\n-4.784224713037146\n", esperada "-0.169075164\n-0.169026286\n-4.784224707689013\n"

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
| bodies | não medido | 136,9 ± 8,8 | não medido | 259,4 ± 34,8 | 329,0 ± 26,5 |
| calculator | 268,1 ± 17,8 | 253,9 ± 13,6 | não medido | 185,5 ± 7,7 | 242,7 ± 15,7 |
| crc32c | 4.280,9 ± 239,8 | 833,5 ± 27,2 | não medido | 3.087,3 ± 147,9 | 3.174,1 ± 192,8 |
| crc32c-raw | 357,4 ± 33,2 | 249,4 ± 5,5 | não medido | 249,7 ± 9,5 | 304,5 ± 8,1 |
| csv-sum | 342,8 ± 26,8 | 323,1 ± 32,3 | não medido | 210,4 ± 21,6 | 265,9 ± 13,3 |
| exit-zero | 35,8 ± 1,4 | 35,8 ± 1,3 | não medido | 34,9 ± 1,3 | 88,7 ± 2,5 |
| fibonacci | 153,2 ± 11,6 | 104,5 ± 10,3 | não medido | 156,7 ± 6,3 | 208,5 ± 7,0 |
| grep | 110,7 ± 7,5 | 91,2 ± 5,6 | não medido | 131,8 ± 9,1 | 186,7 ± 6,4 |
| json-reader | 598,2 ± 69,6 | 504,4 ± 77,3 | não medido | 731,6 ± 44,6 | 781,2 ± 54,7 |
| life | 310,2 ± 19,5 | 165,0 ± 10,3 | não medido | 291,1 ± 19,4 | 356,8 ± 31,6 |
| matmul | 110,5 ± 5,5 | 53,0 ± 2,5 | não medido | 101,5 ± 18,1 | 150,6 ± 8,9 |
| merge-sort | 304,2 ± 13,8 | 224,2 ± 8,6 | não medido | 288,5 ± 18,3 | 353,2 ± 15,4 |
| primes | 279,7 ± 21,1 | 184,4 ± 8,4 | não medido | 194,4 ± 11,2 | 251,3 ± 11,5 |
| search-tree | 554,4 ± 32,9 | 585,6 ± 42,9 | não medido | 558,2 ± 35,5 | 632,7 ± 39,9 |
| text-columns | 78,7 ± 10,0 | 79,5 ± 9,1 | não medido | 99,9 ± 7,7 | 156,6 ± 8,6 |
| word-count | 167,8 ± 21,6 | 115,4 ± 8,5 | não medido | 270,2 ± 24,5 | 327,7 ± 26,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
