# Aprovado: 6252a0c

Validado no host da sessão em 2026-12-24T02:45:53.606Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 43 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 15745888: 56 s |
| Comparação no Linux | ✅ passou | 651 s |
| Comparação no Windows (Wine) | ✅ passou | 483 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento |
| --- | --- | --- | ---: | ---: | ---: |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 0,97 | 1,83 | 89,2% |

## Linux: 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 e127b49edf3f. Referências em C e TypeScript: 24 de 24 passaram.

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
| crc32c | 4.526,2 ± 304,9 | 845,0 ± 14,9 | 3.198,4 ± 190,1 | 3.234,5 ± 213,5 | 3.351,5 ± 221,9 |
| crc32c-raw | 281,4 ± 26,5 | 213,7 ± 3,6 | 416,1 ± 41,0 | 214,7 ± 3,6 | 216,5 ± 6,8 |
| exit-zero | 3,0 ± 0,2 | 2,9 ± 0,2 | 49,0 ± 1,6 | 2,6 ± 0,3 | 2,7 ± 0,3 |
| fibonacci | 146,7 ± 8,9 | 74,2 ± 4,0 | 308,4 ± 10,8 | 121,9 ± 3,6 | 123,0 ± 4,1 |
| matmul | 81,1 ± 7,5 | 23,3 ± 2,5 | 129,5 ± 8,0 | 51,3 ± 9,3 | 50,8 ± 14,6 |
| primes | 203,0 ± 7,9 | 137,2 ± 9,0 | 242,7 ± 11,2 | 151,4 ± 8,8 | 153,4 ± 9,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 4782e5d2478c. Referências em C e TypeScript: 16 de 16 passaram.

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
| crc32c | 4.287,2 ± 224,6 | 842,3 ± 11,0 | não medido | 3.018,1 ± 181,0 | 3.114,1 ± 207,2 |
| crc32c-raw | 343,1 ± 30,0 | 249,9 ± 6,5 | não medido | 251,5 ± 9,6 | 280,0 ± 7,2 |
| exit-zero | 33,7 ± 1,9 | 33,9 ± 1,7 | não medido | 32,1 ± 1,3 | 61,9 ± 2,1 |
| fibonacci | 147,7 ± 5,1 | 93,7 ± 3,1 | não medido | 151,5 ± 4,6 | 185,5 ± 5,6 |
| matmul | 107,5 ± 4,9 | 52,2 ± 3,2 | não medido | 76,9 ± 5,2 | 107,3 ± 7,0 |
| primes | 245,1 ± 15,9 | 174,9 ± 11,2 | não medido | 185,3 ± 10,6 | 216,6 ± 5,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
