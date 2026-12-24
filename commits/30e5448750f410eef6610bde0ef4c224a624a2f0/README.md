# Aprovado: 30e5448

Validado no host da sessão em 2026-12-24T03:52:04.463Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 43 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 13201463: 84 s |
| Comparação no Linux | ✅ passou | 595 s |
| Comparação no Windows (Wine) | ✅ passou | 450 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 59,00 | 5,4% |  |

## Linux: 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 055e481e0580. Referências em C e TypeScript: 24 de 24 passaram.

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
| crc32c | 3.852,5 ± 101,5 | 830,5 ± 8,0 | 2.956,9 ± 31,3 | 2.826,0 ± 73,0 | 2.789,3 ± 51,4 |
| crc32c-raw | 262,6 ± 3,6 | 211,9 ± 3,0 | 393,1 ± 6,5 | 212,4 ± 1,6 | 213,6 ± 1,8 |
| exit-zero | 2,8 ± 0,3 | 2,9 ± 0,2 | 49,1 ± 2,7 | 2,6 ± 0,2 | 2,7 ± 0,3 |
| fibonacci | 159,2 ± 13,2 | 74,6 ± 9,9 | 313,5 ± 21,8 | 113,8 ± 8,9 | 116,7 ± 8,4 |
| matmul | 77,4 ± 5,2 | 21,2 ± 2,0 | 125,9 ± 8,1 | 45,2 ± 2,7 | 53,0 ± 12,7 |
| primes | 206,4 ± 10,4 | 136,1 ± 8,3 | 242,7 ± 4,5 | 153,8 ± 7,6 | 154,4 ± 3,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 996ca7936bb6. Referências em C e TypeScript: 16 de 16 passaram.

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
| crc32c | 3.973,0 ± 205,5 | 831,1 ± 14,4 | não medido | 2.836,1 ± 62,8 | 2.861,2 ± 79,6 |
| crc32c-raw | 322,1 ± 7,4 | 238,5 ± 3,0 | não medido | 240,8 ± 3,6 | 265,8 ± 7,1 |
| exit-zero | 32,3 ± 1,5 | 32,8 ± 1,7 | não medido | 30,3 ± 1,7 | 57,5 ± 2,3 |
| fibonacci | 146,1 ± 9,7 | 93,8 ± 3,9 | não medido | 141,6 ± 4,8 | 171,9 ± 5,8 |
| matmul | 109,9 ± 5,3 | 51,6 ± 2,5 | não medido | 75,4 ± 4,3 | 107,4 ± 7,5 |
| primes | 234,3 ± 10,7 | 157,9 ± 4,6 | não medido | 180,8 ± 11,2 | 213,8 ± 10,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
