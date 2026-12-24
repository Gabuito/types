# Aprovado: dbeace1

Validado no host da sessão em 2026-12-24T03:34:41.377Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 51 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 14412494: 63 s |
| Comparação no Linux | ✅ passou | 705 s |
| Comparação no Windows (Wine) | ✅ passou | 562 s |

## Regressões de desempenho

Nenhuma.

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
| crc32c | 4.771,9 ± 75,4 | 740,7 ± 9,0 | 2.943,7 ± 39,5 | 2.933,2 ± 81,4 | 2.945,2 ± 118,9 |
| crc32c-raw | 765,6 ± 53,2 | 223,8 ± 5,6 | 445,6 ± 18,5 | 255,7 ± 3,1 | 258,1 ± 5,0 |
| exit-zero | 3,8 ± 0,8 | 3,7 ± 0,9 | 56,1 ± 4,6 | 3,4 ± 0,8 | 3,4 ± 0,8 |
| fibonacci | 147,2 ± 23,6 | 74,3 ± 1,4 | 351,1 ± 13,2 | 121,2 ± 3,6 | 121,8 ± 3,2 |
| matmul | 89,8 ± 8,1 | 38,8 ± 2,9 | 147,0 ± 25,1 | 70,2 ± 16,2 | 65,4 ± 12,0 |
| primes | 457,2 ± 111,8 | 298,7 ± 49,1 | 384,4 ± 61,0 | 287,3 ± 53,7 | 283,1 ± 54,6 |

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
| crc32c | 4.735,7 ± 57,5 | 772,5 ± 6,7 | não medido | 3.078,1 ± 26,1 | 3.137,2 ± 49,7 |
| crc32c-raw | 882,0 ± 25,3 | 291,2 ± 39,0 | não medido | 297,8 ± 18,2 | 331,0 ± 7,2 |
| exit-zero | 43,0 ± 2,8 | 43,1 ± 3,2 | não medido | 40,9 ± 3,6 | 76,7 ± 5,0 |
| fibonacci | 199,3 ± 16,6 | 113,1 ± 18,2 | não medido | 150,5 ± 23,7 | 198,9 ± 29,1 |
| matmul | 126,7 ± 19,5 | 76,3 ± 5,1 | não medido | 92,5 ± 28,7 | 132,7 ± 19,3 |
| primes | 457,1 ± 80,3 | 311,0 ± 48,0 | não medido | 315,3 ± 41,2 | 384,9 ± 34,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
