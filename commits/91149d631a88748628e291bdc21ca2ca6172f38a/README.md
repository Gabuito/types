# Aprovado: 91149d6

Validado no host da sessão em 2026-12-24T03:08:32.866Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 47 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 9507997: 74 s |
| Comparação no Linux | ✅ passou | 646 s |
| Comparação no Windows (Wine) | ✅ passou | 486 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento |
| --- | --- | --- | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 59,00 | 5,4% |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 1,37 | 1,79 | 30,6% |

## Linux: 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 bd8ffce8dea9. Referências em C e TypeScript: 24 de 24 passaram.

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
| crc32c | 4.371,2 ± 293,6 | 841,9 ± 21,8 | 3.129,0 ± 154,5 | 3.168,6 ± 184,0 | 3.056,0 ± 161,1 |
| crc32c-raw | 339,2 ± 49,8 | 218,3 ± 13,9 | 440,7 ± 41,3 | 217,1 ± 21,4 | 222,1 ± 6,8 |
| exit-zero | 3,6 ± 0,3 | 3,3 ± 0,3 | 59,5 ± 4,5 | 3,0 ± 0,3 | 3,1 ± 0,2 |
| fibonacci | 156,3 ± 10,9 | 81,1 ± 9,1 | 377,3 ± 39,0 | 116,8 ± 7,8 | 124,7 ± 10,9 |
| matmul | 85,7 ± 10,4 | 21,8 ± 2,4 | 149,3 ± 14,4 | 62,1 ± 9,5 | 60,0 ± 9,7 |
| primes | 230,3 ± 16,8 | 152,6 ± 7,9 | 272,8 ± 19,7 | 163,4 ± 9,1 | 164,4 ± 13,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 c2b8455e1955. Referências em C e TypeScript: 16 de 16 passaram.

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
| crc32c | 4.250,0 ± 155,5 | 839,1 ± 48,9 | não medido | 3.151,0 ± 234,5 | 3.063,1 ± 187,5 |
| crc32c-raw | 327,4 ± 13,3 | 241,9 ± 13,2 | não medido | 242,8 ± 16,5 | 268,8 ± 18,3 |
| exit-zero | 32,4 ± 2,5 | 31,5 ± 2,1 | não medido | 30,3 ± 1,8 | 58,0 ± 2,7 |
| fibonacci | 148,3 ± 7,8 | 95,3 ± 6,4 | não medido | 142,1 ± 9,3 | 175,3 ± 9,6 |
| matmul | 111,8 ± 8,5 | 50,1 ± 3,1 | não medido | 83,3 ± 15,0 | 119,6 ± 6,9 |
| primes | 243,3 ± 16,1 | 170,1 ± 11,1 | não medido | 181,4 ± 16,9 | 216,9 ± 7,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
