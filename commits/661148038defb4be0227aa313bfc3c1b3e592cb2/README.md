# Aprovado: 6611480

Validado no host da sessão em 2026-12-24T01:54:48.991Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 38 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 11879728: 48 s |
| Comparação no Linux | ✅ passou | 579 s |
| Comparação no Windows (Wine) | ✅ passou | 448 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento |
| --- | --- | --- | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 59,00 | 61,00 | 3,4% |
| Linux | matmul | tempo do binário, em vezes o C -O0 | 0,62 | 1,03 | 65,1% |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 0,95 | 1,80 | 88,5% |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | 0,77 | 0,98 | 26,4% |

## Linux: 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 347d17b32c91. Referências em C e TypeScript: 24 de 24 passaram.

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
| crc32c | 3.632,5 ± 385,9 | 732,9 ± 32,3 | 2.697,5 ± 255,2 | 2.993,0 ± 298,7 | 2.833,1 ± 192,0 |
| crc32c-raw | 256,3 ± 44,0 | 197,9 ± 5,3 | 375,4 ± 67,5 | 266,1 ± 6,2 | 267,5 ± 9,9 |
| exit-zero | 2,7 ± 0,3 | 2,5 ± 0,3 | 53,1 ± 3,8 | 2,9 ± 0,3 | 2,4 ± 0,3 |
| fibonacci | 133,6 ± 19,1 | 62,3 ± 6,2 | 306,6 ± 57,8 | 118,1 ± 10,4 | 123,1 ± 9,6 |
| matmul | 66,1 ± 10,5 | 17,6 ± 2,8 | 122,5 ± 27,6 | 68,0 ± 12,9 | 42,7 ± 14,6 |
| primes | 166,8 ± 11,9 | 111,7 ± 5,1 | 206,5 ± 9,0 | 126,5 ± 8,3 | 120,6 ± 5,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 97cc00009c1b. Referências em C e TypeScript: 16 de 16 passaram.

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
| crc32c | 3.744,6 ± 148,7 | 730,3 ± 12,3 | não medido | 2.820,0 ± 92,3 | 2.910,0 ± 85,5 |
| crc32c-raw | 315,7 ± 17,4 | 230,6 ± 5,9 | não medido | 294,0 ± 7,9 | 322,4 ± 6,9 |
| exit-zero | 30,6 ± 1,2 | 31,2 ± 0,9 | não medido | 29,2 ± 0,8 | 55,0 ± 2,0 |
| fibonacci | 131,5 ± 10,1 | 84,1 ± 5,5 | não medido | 148,2 ± 6,0 | 181,0 ± 14,1 |
| matmul | 96,3 ± 7,8 | 48,5 ± 3,7 | não medido | 68,0 ± 4,0 | 94,3 ± 4,7 |
| primes | 225,9 ± 24,2 | 154,7 ± 10,6 | não medido | 167,2 ± 9,8 | 188,2 ± 22,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
