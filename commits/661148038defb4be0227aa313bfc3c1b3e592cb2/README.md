# Reprovado: 6611480

Validado no host da sessão em 2026-12-24T01:54:48.991Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 38 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 11879728: 48 s |
| Comparação no Linux | ✅ passou | 579 s |
| Comparação no Windows (Wine) | ✅ passou | 448 s |
| Comparação no Windows | ✅ passou | em outro computador |
| Comparação no WSL | ❌ falhou | testes do compilador, host: FALHOU permissão de execução   esperado: [73,0]   obtido:   [73,73] 33 verificações, 1 falhas |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 59,00 | 61,00 | 3,4% |  |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 0,95 | 1,80 | 88,5% |  |
| Windows | exit-zero | tempo do runner, em vezes o C -O0 | 0,93 | 4,45 | 380,5% |  |
| Windows | fibonacci | tempo do runner, em vezes o C -O0 | 1,12 | 2,97 | 165,4% |  |
| Windows | matmul | tempo do runner, em vezes o C -O0 | 0,60 | 5,39 | 796,8% |  |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,55 | 2,05 | 275,2% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | 0,73 | 1,21 | 64,5% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | matmul | tempo do binário, em vezes o C -O0 | 0,62 | 1,03 | 65,1% |  |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | 0,77 | 0,98 | 26,4% |  |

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
| crc32c | 3.632,5 ± 385,9 | 732,9 ± 32,3 | 2.697,5 ± 255,2 | 2.993,0 ± 298,7 | 2.833,1 ± 192,0 |
| crc32c-raw | 256,3 ± 44,0 | 197,9 ± 5,3 | 375,4 ± 67,5 | 266,1 ± 6,2 | 267,5 ± 9,9 |
| exit-zero | 2,7 ± 0,3 | 2,5 ± 0,3 | 53,1 ± 3,8 | 2,9 ± 0,3 | 2,4 ± 0,3 |
| fibonacci | 133,6 ± 19,1 | 62,3 ± 6,2 | 306,6 ± 57,8 | 118,1 ± 10,4 | 123,1 ± 9,6 |
| matmul | 66,1 ± 10,5 | 17,6 ± 2,8 | 122,5 ± 27,6 | 68,0 ± 12,9 | 42,7 ± 14,6 |
| primes | 166,8 ± 11,9 | 111,7 ± 5,1 | 206,5 ± 9,0 | 126,5 ± 8,3 | 120,6 ± 5,0 |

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
| crc32c | 3.744,6 ± 148,7 | 730,3 ± 12,3 | não medido | 2.820,0 ± 92,3 | 2.910,0 ± 85,5 |
| crc32c-raw | 315,7 ± 17,4 | 230,6 ± 5,9 | não medido | 294,0 ± 7,9 | 322,4 ± 6,9 |
| exit-zero | 30,6 ± 1,2 | 31,2 ± 0,9 | não medido | 29,2 ± 0,8 | 55,0 ± 2,0 |
| fibonacci | 131,5 ± 10,1 | 84,1 ± 5,5 | não medido | 148,2 ± 6,0 | 181,0 ± 14,1 |
| matmul | 96,3 ± 7,8 | 48,5 ± 3,7 | não medido | 68,0 ± 4,0 | 94,3 ± 4,7 |
| primes | 225,9 ± 24,2 | 154,7 ± 10,6 | não medido | 167,2 ± 9,8 | 188,2 ± 22,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows: 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 97cc00009c1b. Referências em C e TypeScript: 24 de 24 passaram.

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

### Testes próprios do compilador

| Teste | Situação | Resultado |
| --- | --- | --- |
| programs | ✅ passou | 133 verificações, 0 falhas |
| host | ✅ passou | 33 verificações, 0 falhas |
| fuzz | ✅ passou | 300 programas a partir da semente 1: 0 falhas; finais: {"D0001":33,"ok":81,"D0002":103,"D0003":24,"D0005":16,"D0004":43} |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 2.341,9 ± 46,6 | 464,5 ± 15,9 | 1.533,2 ± 42,5 | 1.716,7 ± 36,2 | 1.824,6 ± 54,2 |
| crc32c-raw | 541,3 ± 15,4 | 194,8 ± 4,2 | 266,0 ± 7,5 | 166,3 ± 3,8 | 197,4 ± 6,0 |
| exit-zero | 6,8 ± 0,2 | 6,7 ± 0,3 | 39,9 ± 0,9 | 6,4 ± 0,2 | 30,3 ± 0,6 |
| fibonacci | 99,9 ± 2,2 | 54,2 ± 1,2 | 269,6 ± 4,7 | 116,8 ± 3,0 | 296,9 ± 5,6 |
| matmul | 79,2 ± 0,6 | 24,5 ± 0,5 | 75,2 ± 1,0 | 41,2 ± 0,7 | 426,9 ± 2,3 |
| primes | 120,1 ± 1,9 | 53,4 ± 1,6 | 111,4 ± 3,0 | 60,6 ± 1,9 | 246,4 ± 2,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v24.18.0.

## WSL: 32 de 32 verificações da Types passaram

Compilador: types0 com SHA-256 347d17b32c91. Referências em C e TypeScript: 24 de 24 passaram.

### O que bloqueia

- testes do compilador, host: FALHOU permissão de execução   esperado: [73,0]   obtido:   [73,73] 33 verificações, 1 falhas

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

### Testes próprios do compilador

| Teste | Situação | Resultado |
| --- | --- | --- |
| programs | ✅ passou | 133 verificações, 0 falhas |
| host | ❌ falhou | FALHOU permissão de execução   esperado: [73,0]   obtido:   [73,73] 33 verificações, 1 falhas |
| fuzz | ✅ passou | 300 programas a partir da semente 1: 0 falhas; finais: {"D0001":33,"ok":81,"D0002":103,"D0003":24,"D0005":16,"D0004":43} |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.022,7 ± 66,6 | 503,9 ± 16,5 | 1.820,1 ± 46,0 | 1.762,4 ± 43,2 | 1.786,0 ± 32,8 |
| crc32c-raw | 571,3 ± 29,5 | 216,9 ± 11,1 | 361,2 ± 10,8 | 181,7 ± 8,6 | 186,3 ± 6,4 |
| exit-zero | 8,3 ± 0,3 | 8,4 ± 0,2 | 108,2 ± 7,0 | 4,3 ± 0,2 | 10,0 ± 0,4 |
| fibonacci | 111,4 ± 2,6 | 53,6 ± 1,0 | 333,8 ± 6,1 | 110,5 ± 3,0 | 117,5 ± 3,2 |
| matmul | 84,6 ± 1,8 | 26,8 ± 0,4 | 155,3 ± 2,7 | 39,9 ± 0,9 | 46,6 ± 0,6 |
| primes | 149,0 ± 3,1 | 69,5 ± 2,8 | 205,0 ± 2,5 | 73,8 ± 2,5 | 82,0 ± 2,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.22.1.
Os arquivos estavam em um disco do Windows, o que pode aumentar o tempo de partida de cada programa.
A única falha é a verificação de permissão de execução nos testes do compilador. O disco do Windows montado no WSL mostra todo arquivo como executável, mesmo depois de chmod 644, e não deixa conferir a permissão que o compilador gravou. Os kits seguintes registram esse caso como "não rodou".
