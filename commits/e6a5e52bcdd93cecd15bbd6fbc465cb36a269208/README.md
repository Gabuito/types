# Aprovado: e6a5e52

Validado no host da sessão em 2026-12-24T02:24:37.655Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 42 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 15115749: 53 s |
| Comparação no Linux | ✅ passou | 630 s |
| Comparação no Windows (Wine) | ✅ passou | 452 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento |
| --- | --- | --- | ---: | ---: | ---: |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 0,97 | 1,75 | 80,7% |

## Linux: 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 e127b49edf3f. Referências em C e TypeScript: 24 de 24 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| crc32c/build | ✅ passou |  |
| crc32c/memory | ✅ passou |  |
| crc32c/alloc-failure | ✅ passou |  |
| crc32c/run | ✅ passou |  |
| crc32c-raw/build | ✅ passou |  |
| crc32c-raw/memory | ✅ passou |  |
| crc32c-raw/alloc-failure | ✅ passou |  |
| crc32c-raw/run | ✅ passou |  |
| defects/build | ✅ passou |  |
| defects/memory | ✅ passou |  |
| defects/alloc-failure | ✅ passou |  |
| defects/run | ✅ passou |  |
| exit-zero/build | ✅ passou |  |
| exit-zero/run | ✅ passou |  |
| fibonacci/build | ✅ passou |  |
| fibonacci/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 4.118,7 ± 333,7 | 845,8 ± 12,4 | 3.057,0 ± 77,4 | 2.944,6 ± 225,5 | 3.002,6 ± 165,4 |
| crc32c-raw | 272,4 ± 6,9 | 214,5 ± 3,3 | 405,8 ± 13,5 | 213,6 ± 4,5 | 216,3 ± 6,0 |
| exit-zero | 2,7 ± 0,2 | 2,8 ± 0,2 | 49,8 ± 1,9 | 2,7 ± 0,2 | 2,6 ± 0,2 |
| fibonacci | 149,0 ± 7,8 | 78,1 ± 8,4 | 356,8 ± 37,4 | 127,9 ± 9,6 | 129,0 ± 7,1 |
| matmul | 76,0 ± 8,2 | 19,9 ± 1,8 | 123,0 ± 5,1 | 44,4 ± 1,7 | 45,7 ± 2,7 |
| primes | 207,8 ± 9,2 | 138,2 ± 7,9 | 241,6 ± 18,3 | 150,8 ± 8,3 | 150,7 ± 10,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 4782e5d2478c. Referências em C e TypeScript: 16 de 16 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| crc32c/build | ✅ passou |  |
| crc32c/memory | ✅ passou |  |
| crc32c/alloc-failure | ✅ passou |  |
| crc32c/run | ✅ passou |  |
| crc32c-raw/build | ✅ passou |  |
| crc32c-raw/memory | ✅ passou |  |
| crc32c-raw/alloc-failure | ✅ passou |  |
| crc32c-raw/run | ✅ passou |  |
| defects/build | ✅ passou |  |
| defects/memory | ✅ passou |  |
| defects/alloc-failure | ✅ passou |  |
| defects/run | ✅ passou |  |
| exit-zero/build | ✅ passou |  |
| exit-zero/run | ✅ passou |  |
| fibonacci/build | ✅ passou |  |
| fibonacci/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.965,1 ± 170,4 | 829,7 ± 11,1 | não medido | 2.845,4 ± 68,7 | 2.900,9 ± 80,0 |
| crc32c-raw | 324,0 ± 7,0 | 241,7 ± 5,0 | não medido | 240,2 ± 3,4 | 266,9 ± 4,5 |
| exit-zero | 31,8 ± 1,8 | 31,6 ± 2,8 | não medido | 30,1 ± 2,4 | 55,6 ± 3,8 |
| fibonacci | 141,2 ± 3,1 | 88,0 ± 2,3 | não medido | 148,1 ± 4,3 | 173,3 ± 3,7 |
| matmul | 102,1 ± 3,1 | 46,3 ± 1,5 | não medido | 70,0 ± 1,6 | 97,9 ± 4,3 |
| primes | 228,7 ± 9,9 | 160,3 ± 5,5 | não medido | 174,4 ± 7,7 | 201,5 ± 10,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
