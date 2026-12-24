# Reprovado: da1bd5b

Validado no host da sessão em 2026-12-24T01:34:27.451Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 42 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 14293973: :11,"T0502":5,"T0414":1,"T0412":2,"T0415":10,"T0505":8,"T0506":1,"T0308":2,"T0503":6,"T0504":5,"T0411":8,"T0305":9,"T0416":5,"T0203":4,"T0413":1} 5-sistema: 33 verificações, 0 falhas 6-programas-wine: 141 verificações, 0 falhas 7-aleatorios-wine: 100 programas a partir da semente 14294973: 0 falhas; finais: {"D0002":45,"ok":20,"D0001":13,"D0004":10,"D0005":7,"D0003":5} 8-sistema-wine: 33 verificações, 0 falhas 9-semente-programas: 133 verificações, 0 falhas 9-semente-recusas: 178 casos, 0 falhas |
| Comparação no Linux | ✅ passou | 589 s |
| Comparação no Windows (Wine) | ✅ passou | 449 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento |
| --- | --- | --- | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 59,00 | 61,00 | 3,4% |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 0,94 | 1,73 | 84,3% |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | 0,73 | 1,00 | 37,4% |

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
| crc32c | 3.674,4 ± 182,8 | 737,6 ± 14,4 | 2.761,8 ± 158,2 | 2.871,5 ± 105,2 | 2.906,1 ± 178,7 |
| crc32c-raw | 251,3 ± 44,9 | 197,7 ± 7,2 | 401,4 ± 53,2 | 268,9 ± 7,2 | 268,6 ± 12,7 |
| exit-zero | 3,0 ± 0,2 | 2,9 ± 0,1 | 58,8 ± 3,8 | 2,9 ± 0,2 | 2,6 ± 0,2 |
| fibonacci | 118,5 ± 11,7 | 59,3 ± 4,3 | 263,7 ± 29,9 | 111,1 ± 15,6 | 112,4 ± 11,9 |
| matmul | 64,5 ± 10,9 | 18,8 ± 2,3 | 127,2 ± 26,2 | 50,9 ± 17,5 | 37,2 ± 12,8 |
| primes | 232,0 ± 39,3 | 143,8 ± 16,2 | 259,0 ± 21,9 | 160,3 ± 14,0 | 149,5 ± 24,8 |

Node v22.24.0.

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
| crc32c | 3.701,9 ± 285,3 | 732,6 ± 16,3 | não medido | 2.870,3 ± 208,4 | 2.899,4 ± 217,4 |
| crc32c-raw | 298,4 ± 9,1 | 220,9 ± 5,9 | não medido | 290,2 ± 8,2 | 315,6 ± 6,6 |
| exit-zero | 31,4 ± 1,9 | 31,1 ± 1,7 | não medido | 28,7 ± 2,2 | 54,3 ± 1,2 |
| fibonacci | 123,5 ± 3,5 | 79,4 ± 4,8 | não medido | 141,1 ± 3,7 | 166,3 ± 2,9 |
| matmul | 95,3 ± 7,1 | 46,9 ± 3,8 | não medido | 67,5 ± 14,7 | 95,5 ± 11,8 |
| primes | 197,4 ± 11,4 | 139,3 ± 4,6 | não medido | 148,5 ± 10,9 | 174,0 ± 9,3 |

Node v22.24.0.
