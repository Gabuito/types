# Aprovado: be2630c

Validado no host da sessão em 2026-12-24T03:08:18.437Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 47 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 14965247: 60 s |
| Comparação no Linux | ✅ passou | 686 s |
| Comparação no Windows (Wine) | ✅ passou | 495 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento |
| --- | --- | --- | ---: | ---: | ---: |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 1,37 | 1,73 | 26,5% |

## Linux: 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 aca4af763580. Referências em C e TypeScript: 24 de 24 passaram.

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
| crc32c | 4.614,0 ± 204,4 | 869,1 ± 21,6 | 3.500,2 ± 178,4 | 3.389,1 ± 196,8 | 3.372,2 ± 167,8 |
| crc32c-raw | 335,9 ± 49,5 | 219,8 ± 6,8 | 445,3 ± 53,1 | 223,1 ± 6,7 | 221,7 ± 9,7 |
| exit-zero | 3,3 ± 0,2 | 3,2 ± 0,1 | 56,5 ± 4,1 | 3,0 ± 0,2 | 3,0 ± 0,2 |
| fibonacci | 160,2 ± 12,2 | 80,9 ± 10,9 | 365,9 ± 59,9 | 129,3 ± 7,7 | 130,5 ± 7,6 |
| matmul | 103,5 ± 8,7 | 23,9 ± 1,6 | 149,3 ± 25,9 | 70,6 ± 12,9 | 72,9 ± 14,1 |
| primes | 230,7 ± 12,7 | 142,9 ± 7,4 | 260,2 ± 27,4 | 155,4 ± 10,1 | 160,7 ± 9,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 7139282adddf. Referências em C e TypeScript: 16 de 16 passaram.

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
| crc32c | 4.316,0 ± 271,9 | 842,9 ± 33,5 | não medido | 3.187,7 ± 198,2 | 3.362,4 ± 123,0 |
| crc32c-raw | 328,2 ± 30,4 | 239,8 ± 5,0 | não medido | 241,5 ± 4,2 | 268,7 ± 4,4 |
| exit-zero | 32,9 ± 1,7 | 31,9 ± 1,9 | não medido | 30,1 ± 1,5 | 57,0 ± 2,0 |
| fibonacci | 146,3 ± 4,0 | 92,5 ± 3,8 | não medido | 141,7 ± 4,4 | 175,6 ± 8,5 |
| matmul | 107,5 ± 5,6 | 51,7 ± 3,0 | não medido | 75,9 ± 13,0 | 104,1 ± 6,9 |
| primes | 242,8 ± 20,6 | 167,1 ± 8,8 | não medido | 184,4 ± 7,4 | 212,8 ± 11,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
