# Aprovado: 9b48c27

Validado no host da sessão em 2026-12-24T00:23:48.874Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 42 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Comparação no Linux | ✅ passou | 643 s |
| Comparação no Windows (Wine) | ✅ passou | 497 s |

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
| crc32c | 4.130,4 ± 253,6 | 841,9 ± 15,8 | 3.034,9 ± 93,1 | 3.085,9 ± 175,7 | 3.098,9 ± 221,1 |
| crc32c-raw | 270,8 ± 44,9 | 214,7 ± 8,6 | 399,1 ± 11,5 | 296,3 ± 10,2 | 299,6 ± 7,7 |
| exit-zero | 2,9 ± 0,2 | 2,8 ± 0,3 | 49,1 ± 1,1 | 2,7 ± 0,2 | 2,3 ± 0,2 |
| fibonacci | 143,9 ± 6,2 | 71,2 ± 3,5 | 303,9 ± 6,2 | 147,3 ± 13,2 | 148,9 ± 5,6 |
| matmul | 73,2 ± 2,9 | 18,8 ± 0,3 | 115,4 ± 6,7 | 42,9 ± 1,3 | 43,6 ± 1,1 |
| primes | 205,6 ± 9,5 | 138,0 ± 9,3 | 240,7 ± 15,0 | 146,3 ± 7,6 | 166,4 ± 17,6 |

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
| crc32c | 4.140,9 ± 169,8 | 837,6 ± 12,8 | não medido | 3.243,1 ± 217,8 | 3.232,8 ± 168,8 |
| crc32c-raw | 335,3 ± 26,7 | 243,4 ± 4,3 | não medido | 328,1 ± 13,8 | 326,3 ± 16,1 |
| exit-zero | 33,7 ± 1,3 | 33,6 ± 1,4 | não medido | 31,4 ± 1,4 | 31,5 ± 1,6 |
| fibonacci | 174,1 ± 11,0 | 102,5 ± 9,1 | não medido | 183,8 ± 15,7 | 186,4 ± 8,8 |
| matmul | 120,0 ± 9,9 | 52,9 ± 3,3 | não medido | 95,4 ± 12,0 | 98,3 ± 10,9 |
| primes | 229,0 ± 10,4 | 162,3 ± 7,0 | não medido | 179,4 ± 10,8 | 181,3 ± 13,9 |
