# Aprovado: fbe45ca

Validado no host da sessão em 2026-12-24T02:18:35.094Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 43 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 16507996: 49 s |
| Comparação no Linux | ✅ passou | 573 s |
| Comparação no Windows (Wine) | ✅ passou | 432 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 59,00 | 61,00 | 3,4% |  |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 0,97 | 1,80 | 85,3% |  |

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
| crc32c | 3.608,0 ± 300,5 | 740,1 ± 25,6 | 2.766,9 ± 254,4 | 2.846,5 ± 225,6 | 2.800,9 ± 216,7 |
| crc32c-raw | 257,8 ± 30,8 | 195,4 ± 4,8 | 366,4 ± 17,2 | 265,4 ± 5,5 | 267,3 ± 6,2 |
| exit-zero | 2,3 ± 0,2 | 2,3 ± 0,1 | 46,6 ± 1,1 | 2,7 ± 0,5 | 2,1 ± 0,2 |
| fibonacci | 131,0 ± 12,1 | 64,5 ± 10,3 | 292,6 ± 29,9 | 141,4 ± 17,6 | 122,6 ± 14,1 |
| matmul | 67,5 ± 7,2 | 18,5 ± 2,1 | 119,9 ± 20,6 | 52,8 ± 15,5 | 41,1 ± 14,0 |
| primes | 164,2 ± 7,8 | 107,1 ± 2,3 | 198,4 ± 4,8 | 122,1 ± 8,6 | 116,1 ± 3,9 |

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
| crc32c | 3.506,7 ± 208,5 | 721,8 ± 8,0 | não medido | 2.705,1 ± 105,4 | 2.742,3 ± 81,9 |
| crc32c-raw | 293,3 ± 4,8 | 215,8 ± 2,6 | não medido | 285,5 ± 2,4 | 310,7 ± 1,8 |
| exit-zero | 30,3 ± 1,0 | 31,2 ± 2,1 | não medido | 29,8 ± 1,4 | 54,4 ± 1,5 |
| fibonacci | 124,6 ± 3,6 | 80,1 ± 3,7 | não medido | 142,1 ± 4,1 | 168,8 ± 10,9 |
| matmul | 94,4 ± 8,9 | 45,7 ± 1,6 | não medido | 65,0 ± 2,5 | 90,9 ± 2,6 |
| primes | 188,1 ± 12,9 | 132,1 ± 2,8 | não medido | 141,9 ± 7,9 | 166,0 ± 6,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
