# Aprovado: 3afe7ec

Validado no host da sessão em 2026-12-24T00:32:44.708Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 43 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 3866238: 33 s |
| Comparação no Linux | ✅ passou | 581 s |
| Comparação no Windows (Wine) | ✅ passou | 450 s |

## Regressões de desempenho

Nenhuma.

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
| crc32c | 3.548,6 ± 280,2 | 717,9 ± 12,4 | 2.782,9 ± 173,7 | 2.777,0 ± 174,2 | 2.761,4 ± 133,3 |
| crc32c-raw | 268,1 ± 45,5 | 190,4 ± 5,0 | 377,8 ± 45,5 | 262,5 ± 12,4 | 261,7 ± 9,3 |
| exit-zero | 2,7 ± 0,3 | 2,4 ± 0,3 | 46,0 ± 4,0 | 2,6 ± 0,3 | 2,1 ± 0,3 |
| fibonacci | 130,4 ± 11,2 | 61,9 ± 9,3 | 270,2 ± 13,1 | 134,4 ± 14,7 | 129,3 ± 15,6 |
| matmul | 64,1 ± 9,1 | 17,2 ± 2,2 | 110,5 ± 20,5 | 42,2 ± 13,8 | 36,8 ± 9,3 |
| primes | 298,1 ± 115,0 | 160,7 ± 3,6 | 252,9 ± 18,4 | 170,5 ± 14,2 | 172,8 ± 6,6 |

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
| crc32c | 3.610,7 ± 299,8 | 731,2 ± 15,2 | não medido | 2.979,3 ± 178,5 | 3.005,4 ± 246,5 |
| crc32c-raw | 299,4 ± 35,9 | 221,0 ± 6,4 | não medido | 288,5 ± 9,6 | 288,2 ± 7,2 |
| exit-zero | 32,8 ± 1,6 | 32,3 ± 2,0 | não medido | 30,7 ± 2,0 | 30,8 ± 2,9 |
| fibonacci | 136,6 ± 13,3 | 84,3 ± 4,7 | não medido | 147,9 ± 5,1 | 149,5 ± 16,0 |
| matmul | 95,3 ± 7,3 | 47,1 ± 3,5 | não medido | 69,5 ± 9,9 | 69,5 ± 14,3 |
| primes | 193,9 ± 7,0 | 135,6 ± 6,9 | não medido | 144,1 ± 7,0 | 144,3 ± 4,8 |
