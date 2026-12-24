# Aprovado: 5747c62

Validado no host da sessão em 2026-12-24T01:46:16.023Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 45 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 11635753: 54 s |
| Comparação no Linux | ✅ passou | 658 s |
| Comparação no Windows (Wine) | ✅ passou | 499 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento |
| --- | --- | --- | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 59,00 | 61,00 | 3,4% |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 0,94 | 1,77 | 88,4% |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | 0,73 | 0,95 | 29,8% |

## Linux: 32 de 32 verificações da Types passaram

Compilador: sem versão. Referências em C e TypeScript: 24 de 24 passaram.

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
| crc32c | 4.129,7 ± 231,4 | 843,4 ± 24,0 | 3.023,3 ± 179,1 | 3.192,8 ± 168,0 | 3.233,1 ± 118,1 |
| crc32c-raw | 288,1 ± 41,8 | 216,7 ± 6,1 | 428,2 ± 30,5 | 299,9 ± 9,4 | 298,4 ± 7,3 |
| exit-zero | 3,0 ± 0,2 | 2,9 ± 0,3 | 52,3 ± 3,5 | 2,7 ± 0,3 | 2,8 ± 0,3 |
| fibonacci | 159,0 ± 18,6 | 87,9 ± 10,0 | 333,6 ± 56,4 | 145,3 ± 13,8 | 164,1 ± 16,7 |
| matmul | 81,4 ± 8,3 | 20,2 ± 1,8 | 130,7 ± 13,8 | 45,7 ± 13,0 | 55,4 ± 16,5 |
| primes | 207,2 ± 14,2 | 138,4 ± 12,2 | 242,3 ± 18,5 | 152,3 ± 5,6 | 151,9 ± 5,6 |

Node v22.24.0.

## Windows (Wine): 32 de 32 verificações da Types passaram

Compilador: sem versão. Referências em C e TypeScript: 16 de 16 passaram.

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
| crc32c | 4.192,2 ± 250,7 | 839,7 ± 10,2 | não medido | 3.181,0 ± 167,4 | 3.341,0 ± 308,8 |
| crc32c-raw | 320,6 ± 6,4 | 239,5 ± 4,4 | não medido | 322,9 ± 3,7 | 350,2 ± 4,9 |
| exit-zero | 31,4 ± 1,6 | 31,0 ± 1,5 | não medido | 29,4 ± 1,5 | 55,5 ± 1,7 |
| fibonacci | 140,9 ± 1,6 | 88,1 ± 1,9 | não medido | 160,2 ± 2,6 | 187,7 ± 2,3 |
| matmul | 103,9 ± 4,2 | 49,5 ± 2,0 | não medido | 72,4 ± 5,2 | 98,5 ± 5,9 |
| primes | 223,7 ± 11,2 | 159,6 ± 9,3 | não medido | 168,7 ± 10,1 | 194,6 ± 8,6 |

Node v22.24.0.
