# Aprovado: 7cecac9

Validado no host da sessão em 2026-12-24T03:30:20.374Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 42 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 8187052: 71 s |
| Comparação no Linux | ✅ passou | 578 s |
| Comparação no Windows (Wine) | ✅ passou | 444 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 59,00 | 5,4% |  |

## Linux: 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 deba5145cb6b. Referências em C e TypeScript: 24 de 24 passaram.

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
| crc32c | 3.828,9 ± 230,0 | 817,7 ± 48,7 | 2.863,5 ± 99,2 | 2.774,7 ± 149,7 | 2.805,6 ± 98,2 |
| crc32c-raw | 246,7 ± 21,5 | 209,4 ± 16,0 | 391,5 ± 10,7 | 209,1 ± 4,0 | 211,8 ± 16,9 |
| exit-zero | 3,0 ± 0,4 | 3,0 ± 0,4 | 53,5 ± 5,1 | 2,6 ± 0,2 | 2,9 ± 0,4 |
| fibonacci | 143,6 ± 18,4 | 71,6 ± 4,5 | 322,9 ± 16,8 | 112,2 ± 11,3 | 114,0 ± 5,8 |
| matmul | 84,0 ± 10,1 | 23,9 ± 2,4 | 147,3 ± 14,5 | 64,5 ± 14,7 | 58,0 ± 11,8 |
| primes | 206,8 ± 14,1 | 140,4 ± 9,0 | 250,0 ± 15,2 | 155,0 ± 6,6 | 155,5 ± 9,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 fcf48e8fccca. Referências em C e TypeScript: 16 de 16 passaram.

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
| crc32c | 3.850,8 ± 287,7 | 810,7 ± 42,5 | não medido | 2.741,5 ± 127,6 | 2.833,1 ± 179,7 |
| crc32c-raw | 326,0 ± 17,8 | 240,7 ± 20,7 | não medido | 227,4 ± 21,2 | 269,8 ± 7,8 |
| exit-zero | 33,2 ± 1,7 | 33,5 ± 2,3 | não medido | 31,2 ± 2,6 | 58,7 ± 2,8 |
| fibonacci | 145,0 ± 7,4 | 91,5 ± 7,5 | não medido | 141,8 ± 6,7 | 169,9 ± 12,7 |
| matmul | 107,3 ± 4,6 | 50,0 ± 2,6 | não medido | 73,4 ± 5,9 | 101,6 ± 8,6 |
| primes | 240,7 ± 8,4 | 169,9 ± 9,5 | não medido | 183,2 ± 15,6 | 203,0 ± 11,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
