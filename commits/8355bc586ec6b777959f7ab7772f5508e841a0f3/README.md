# Pode juntar, com a Types pendente (0 de 64 verificações passaram): 8355bc5

Validado no host da sessão em 2026-12-24T00:00:12.602Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 40 s |
| Compilador reproduzível | ⬜ não rodou | ainda não há compilador |
| Comparação no Linux | ✅ passou | 315 s |
| Comparação no Windows (Wine) | ✅ passou | 205 s |

## Regressões de desempenho

Nenhuma.

## Linux: 0 de 32 verificações da Types passaram, 32 não rodaram

Compilador: ainda não existe. Referências em C e TypeScript: 24 de 24 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| crc32c/build | ⬜ não rodou | não há compilador |
| crc32c/run | ⬜ não rodou | não há compilador |
| crc32c/memory | ⬜ não rodou | não há compilador |
| crc32c/alloc-failure | ⬜ não rodou | não há compilador |
| crc32c-raw/build | ⬜ não rodou | não há compilador |
| crc32c-raw/run | ⬜ não rodou | não há compilador |
| crc32c-raw/memory | ⬜ não rodou | não há compilador |
| crc32c-raw/alloc-failure | ⬜ não rodou | não há compilador |
| defects/build | ⬜ não rodou | não há compilador |
| defects/run | ⬜ não rodou | não há compilador |
| defects/memory | ⬜ não rodou | não há compilador |
| defects/alloc-failure | ⬜ não rodou | não há compilador |
| exit-zero/build | ⬜ não rodou | não há compilador |
| exit-zero/run | ⬜ não rodou | não há compilador |
| fibonacci/build | ⬜ não rodou | não há compilador |
| fibonacci/run | ⬜ não rodou | não há compilador |
| invalid-input/build | ⬜ não rodou | não há compilador |
| invalid-input/run | ⬜ não rodou | não há compilador |
| invalid-input/memory | ⬜ não rodou | não há compilador |
| invalid-input/alloc-failure | ⬜ não rodou | não há compilador |
| matmul/build | ⬜ não rodou | não há compilador |
| matmul/run | ⬜ não rodou | não há compilador |
| matmul/memory | ⬜ não rodou | não há compilador |
| matmul/alloc-failure | ⬜ não rodou | não há compilador |
| primes/build | ⬜ não rodou | não há compilador |
| primes/run | ⬜ não rodou | não há compilador |
| primes/memory | ⬜ não rodou | não há compilador |
| primes/alloc-failure | ⬜ não rodou | não há compilador |
| rejected/any-not-allowed | ⬜ não rodou | não há compilador |
| rejected/double-free | ⬜ não rodou | não há compilador |
| rejected/missing-try | ⬜ não rodou | não há compilador |
| rejected/use-after-free | ⬜ não rodou | não há compilador |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.823,5 ± 251,3 | 723,3 ± 10,8 | 2.766,8 ± 258,3 | não medido | não medido |
| crc32c-raw | 286,1 ± 51,5 | 190,5 ± 4,5 | 392,4 ± 54,4 | não medido | não medido |
| exit-zero | 3,5 ± 0,3 | 3,1 ± 0,2 | 49,6 ± 3,5 | não medido | não medido |
| fibonacci | 130,8 ± 13,7 | 64,2 ± 8,6 | 302,3 ± 42,2 | não medido | não medido |
| matmul | 69,3 ± 6,4 | 17,4 ± 1,6 | 115,5 ± 14,1 | não medido | não medido |
| primes | 178,2 ± 18,0 | 107,7 ± 7,8 | 210,2 ± 15,2 | não medido | não medido |

## Windows (Wine): 0 de 32 verificações da Types passaram, 32 não rodaram

Compilador: ainda não existe. Referências em C e TypeScript: 16 de 16 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| crc32c/build | ⬜ não rodou | não há compilador |
| crc32c/run | ⬜ não rodou | não há compilador |
| crc32c/memory | ⬜ não rodou | não há compilador |
| crc32c/alloc-failure | ⬜ não rodou | não há compilador |
| crc32c-raw/build | ⬜ não rodou | não há compilador |
| crc32c-raw/run | ⬜ não rodou | não há compilador |
| crc32c-raw/memory | ⬜ não rodou | não há compilador |
| crc32c-raw/alloc-failure | ⬜ não rodou | não há compilador |
| defects/build | ⬜ não rodou | não há compilador |
| defects/run | ⬜ não rodou | não há compilador |
| defects/memory | ⬜ não rodou | não há compilador |
| defects/alloc-failure | ⬜ não rodou | não há compilador |
| exit-zero/build | ⬜ não rodou | não há compilador |
| exit-zero/run | ⬜ não rodou | não há compilador |
| fibonacci/build | ⬜ não rodou | não há compilador |
| fibonacci/run | ⬜ não rodou | não há compilador |
| invalid-input/build | ⬜ não rodou | não há compilador |
| invalid-input/run | ⬜ não rodou | não há compilador |
| invalid-input/memory | ⬜ não rodou | não há compilador |
| invalid-input/alloc-failure | ⬜ não rodou | não há compilador |
| matmul/build | ⬜ não rodou | não há compilador |
| matmul/run | ⬜ não rodou | não há compilador |
| matmul/memory | ⬜ não rodou | não há compilador |
| matmul/alloc-failure | ⬜ não rodou | não há compilador |
| primes/build | ⬜ não rodou | não há compilador |
| primes/run | ⬜ não rodou | não há compilador |
| primes/memory | ⬜ não rodou | não há compilador |
| primes/alloc-failure | ⬜ não rodou | não há compilador |
| rejected/any-not-allowed | ⬜ não rodou | não há compilador |
| rejected/double-free | ⬜ não rodou | não há compilador |
| rejected/missing-try | ⬜ não rodou | não há compilador |
| rejected/use-after-free | ⬜ não rodou | não há compilador |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.791,9 ± 185,5 | 731,1 ± 13,9 | não medido | não medido | não medido |
| crc32c-raw | 309,1 ± 28,0 | 226,8 ± 6,5 | não medido | não medido | não medido |
| exit-zero | 31,9 ± 2,7 | 31,8 ± 1,2 | não medido | não medido | não medido |
| fibonacci | 139,0 ± 10,8 | 97,1 ± 9,3 | não medido | não medido | não medido |
| matmul | 100,9 ± 9,8 | 50,3 ± 4,8 | não medido | não medido | não medido |
| primes | 233,5 ± 27,7 | 153,5 ± 12,0 | não medido | não medido | não medido |
