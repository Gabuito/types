# Aprovado: 618ca4e

Validado no host da sessão em 2026-12-24T02:24:13.210Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 52 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 6392996: 63 s |
| Comparação no Linux | ✅ passou | 729 s |
| Comparação no Windows (Wine) | ✅ passou | 614 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento |
| --- | --- | --- | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 59,00 | 61,00 | 3,4% |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 0,97 | 1,79 | 84,6% |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | 0,82 | 1,12 | 36,1% |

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
| crc32c | 4.720,6 ± 110,3 | 741,4 ± 9,2 | 2.942,0 ± 87,1 | 3.128,0 ± 39,0 | 3.141,3 ± 53,9 |
| crc32c-raw | 755,1 ± 11,5 | 228,8 ± 6,1 | 442,1 ± 9,1 | 368,1 ± 11,0 | 366,9 ± 6,1 |
| exit-zero | 3,7 ± 0,3 | 3,6 ± 0,3 | 66,7 ± 4,6 | 2,9 ± 0,2 | 3,0 ± 0,3 |
| fibonacci | 154,2 ± 12,0 | 77,3 ± 3,3 | 358,6 ± 18,0 | 138,5 ± 2,0 | 143,0 ± 4,2 |
| matmul | 85,3 ± 2,3 | 35,3 ± 0,6 | 138,9 ± 2,5 | 51,5 ± 1,8 | 52,9 ± 2,9 |
| primes | 501,2 ± 89,5 | 265,1 ± 30,6 | 408,5 ± 37,7 | 313,6 ± 29,3 | 310,3 ± 22,2 |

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
| crc32c | 4.957,6 ± 113,5 | 783,1 ± 17,8 | não medido | 3.317,6 ± 213,6 | 3.252,9 ± 179,2 |
| crc32c-raw | 910,1 ± 33,3 | 296,1 ± 31,4 | não medido | 422,9 ± 20,9 | 475,7 ± 38,7 |
| exit-zero | 39,9 ± 3,5 | 40,0 ± 2,7 | não medido | 38,1 ± 3,4 | 71,3 ± 4,9 |
| fibonacci | 211,8 ± 26,1 | 117,1 ± 11,6 | não medido | 196,3 ± 46,1 | 230,0 ± 42,0 |
| matmul | 171,8 ± 29,2 | 83,6 ± 4,9 | não medido | 145,4 ± 16,4 | 191,6 ± 31,0 |
| primes | 680,3 ± 90,3 | 396,5 ± 45,7 | não medido | 409,0 ± 35,9 | 452,6 ± 29,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
