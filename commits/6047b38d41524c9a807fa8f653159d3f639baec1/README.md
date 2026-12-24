# Aprovado: 6047b38

Validado no host da sessão em 2026-12-24T03:03:39.553Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 37 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 6309811: 43 s |
| Comparação no Linux | ✅ passou | 496 s |
| Comparação no Windows (Wine) | ✅ passou | 388 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 1,37 | 1,79 | 30,4% |  |
| Windows | exit-zero | tempo do runner, em vezes o C -O0 | 0,93 | 4,45 | 380,5% |  |
| Windows | fibonacci | tempo do runner, em vezes o C -O0 | 1,12 | 2,97 | 165,4% |  |
| Windows | matmul | tempo do runner, em vezes o C -O0 | 0,60 | 5,39 | 796,8% |  |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,55 | 2,05 | 275,2% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | 0,73 | 1,21 | 64,5% |  |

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
| crc32c | 3.282,2 ± 15,9 | 701,4 ± 1,8 | 2.487,3 ± 11,9 | 2.405,9 ± 9,6 | 2.409,4 ± 19,7 |
| crc32c-raw | 220,3 ± 0,6 | 180,9 ± 0,5 | 327,5 ± 2,0 | 179,6 ± 0,8 | 179,7 ± 0,6 |
| exit-zero | 2,2 ± 0,1 | 2,1 ± 0,1 | 40,6 ± 1,2 | 1,9 ± 0,1 | 1,9 ± 0,1 |
| fibonacci | 117,4 ± 0,3 | 58,5 ± 0,2 | 248,6 ± 1,2 | 100,4 ± 0,3 | 100,8 ± 0,2 |
| matmul | 61,4 ± 0,3 | 16,1 ± 0,1 | 97,3 ± 0,8 | 36,1 ± 0,3 | 36,3 ± 0,2 |
| primes | 151,4 ± 2,3 | 97,5 ± 1,3 | 181,4 ± 2,0 | 105,6 ± 2,4 | 106,4 ± 2,0 |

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
| crc32c | 3.367,0 ± 9,4 | 701,8 ± 1,7 | não medido | 2.519,1 ± 7,5 | 2.543,2 ± 8,1 |
| crc32c-raw | 273,4 ± 2,2 | 202,7 ± 0,6 | não medido | 201,3 ± 0,7 | 224,4 ± 0,5 |
| exit-zero | 26,8 ± 0,2 | 26,7 ± 0,2 | não medido | 25,6 ± 0,3 | 47,9 ± 0,3 |
| fibonacci | 118,4 ± 0,3 | 75,0 ± 0,4 | não medido | 118,1 ± 0,4 | 140,6 ± 0,6 |
| matmul | 85,6 ± 0,3 | 40,2 ± 0,4 | não medido | 59,0 ± 0,3 | 81,8 ± 0,5 |
| primes | 171,4 ± 1,6 | 120,4 ± 1,6 | não medido | 130,7 ± 2,2 | 153,2 ± 1,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
