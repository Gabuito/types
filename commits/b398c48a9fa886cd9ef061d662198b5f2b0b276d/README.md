# Aprovado: b398c48

Validado no host da sessão em 2026-12-23T23:50:06.941Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 41 s |
| Compilador reproduzível | ✅ passou | ainda não há compilador |
| Comparação no Linux | ✅ passou | 313 s |
| Comparação no Windows (Wine) | ✅ passou | 200 s |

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
| crc32c | 3.852,9 ± 363,3 | 727,7 ± 23,6 | 2.793,3 ± 217,6 | não medido | não medido |
| crc32c-raw | 238,9 ± 32,1 | 188,5 ± 5,6 | 350,8 ± 17,4 | não medido | não medido |
| exit-zero | 3,8 ± 0,3 | 3,0 ± 0,2 | 47,7 ± 2,9 | não medido | não medido |
| fibonacci | 134,4 ± 13,2 | 64,3 ± 8,4 | 306,2 ± 57,9 | não medido | não medido |
| matmul | 72,8 ± 10,9 | 17,2 ± 2,9 | 109,3 ± 20,8 | não medido | não medido |
| primes | 210,8 ± 18,0 | 122,9 ± 15,4 | 240,7 ± 21,6 | não medido | não medido |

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
| crc32c | 3.667,1 ± 142,8 | 725,2 ± 7,6 | não medido | não medido | não medido |
| crc32c-raw | 316,2 ± 35,9 | 222,5 ± 6,9 | não medido | não medido | não medido |
| exit-zero | 33,4 ± 2,0 | 34,1 ± 2,2 | não medido | não medido | não medido |
| fibonacci | 130,5 ± 3,1 | 86,0 ± 5,5 | não medido | não medido | não medido |
| matmul | 110,9 ± 9,1 | 53,8 ± 3,2 | não medido | não medido | não medido |
| primes | 207,9 ± 14,9 | 147,0 ± 6,7 | não medido | não medido | não medido |
