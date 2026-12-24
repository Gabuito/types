# Aprovado: cbce443

Validado no host da sessão em 2026-12-24T11:11:46.539Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 47 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 10555723: 149 s |
| Comparação no Linux | ✅ passou | 1058 s |
| Comparação no Windows (Wine) | ✅ passou | 840 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 86,00 | 53,6% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux: 62 de 62 verificações da Types passaram

Compilador: types com SHA-256 9b64e049badf. Referências em C e TypeScript: 54 de 54 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/gc-stress | ✅ passou |  |
| bodies/run | ✅ passou |  |
| calculator/build | ✅ passou |  |
| calculator/gc-stress | ✅ passou |  |
| calculator/run | ✅ passou |  |
| crc32c/build | ✅ passou |  |
| crc32c/memory | ✅ passou |  |
| crc32c/alloc-failure | ✅ passou |  |
| crc32c/run | ✅ passou |  |
| crc32c-raw/build | ✅ passou |  |
| crc32c-raw/memory | ✅ passou |  |
| crc32c-raw/alloc-failure | ✅ passou |  |
| crc32c-raw/run | ✅ passou |  |
| csv-sum/build | ✅ passou |  |
| csv-sum/gc-stress | ✅ passou |  |
| csv-sum/run | ✅ passou |  |
| defects/build | ✅ passou |  |
| defects/memory | ✅ passou |  |
| defects/alloc-failure | ✅ passou |  |
| defects/run | ✅ passou |  |
| exit-zero/build | ✅ passou |  |
| exit-zero/run | ✅ passou |  |
| fibonacci/build | ✅ passou |  |
| fibonacci/run | ✅ passou |  |
| grep/build | ✅ passou |  |
| grep/gc-stress | ✅ passou |  |
| grep/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| json-reader/build | ✅ passou |  |
| json-reader/gc-stress | ✅ passou |  |
| json-reader/run | ✅ passou |  |
| life/build | ✅ passou |  |
| life/gc-stress | ✅ passou |  |
| life/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/gc-stress | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| text-columns/build | ✅ passou |  |
| text-columns/gc-stress | ✅ passou |  |
| text-columns/run | ✅ passou |  |
| word-count/build | ✅ passou |  |
| word-count/gc-stress | ✅ passou |  |
| word-count/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 440,2 ± 82,7 | 106,2 ± 11,7 | 233,4 ± 24,6 | 212,3 ± 40,4 | 214,1 ± 20,8 |
| calculator | 101,7 ± 15,8 | 76,2 ± 13,3 | 275,3 ± 8,2 | 142,1 ± 16,6 | 150,7 ± 21,4 |
| crc32c | 3.938,6 ± 119,9 | 836,7 ± 15,4 | 2.942,7 ± 120,1 | 2.848,1 ± 61,4 | 2.876,5 ± 63,0 |
| crc32c-raw | 276,0 ± 10,4 | 215,5 ± 3,9 | 404,1 ± 13,9 | 217,2 ± 2,5 | 215,5 ± 2,3 |
| csv-sum | 104,6 ± 12,7 | 94,7 ± 7,1 | 464,6 ± 14,9 | 137,2 ± 7,9 | 142,9 ± 20,3 |
| exit-zero | 3,2 ± 0,1 | 3,1 ± 0,2 | 54,3 ± 4,8 | 3,1 ± 0,2 | 3,1 ± 0,2 |
| fibonacci | 147,2 ± 8,1 | 75,2 ± 4,9 | 315,4 ± 9,7 | 123,8 ± 2,1 | 124,6 ± 4,3 |
| grep | 63,1 ± 3,3 | 42,8 ± 4,1 | 244,4 ± 8,5 | 72,9 ± 2,3 | 75,8 ± 3,4 |
| json-reader | 264,7 ± 17,6 | 200,5 ± 19,7 | 453,0 ± 19,7 | 614,1 ± 23,5 | 618,4 ± 35,1 |
| life | 228,9 ± 2,2 | 115,7 ± 1,3 | 419,4 ± 4,5 | 225,5 ± 2,3 | 226,2 ± 1,2 |
| matmul | 76,5 ± 3,4 | 20,2 ± 1,5 | 124,0 ± 3,5 | 44,2 ± 1,9 | 48,2 ± 5,1 |
| merge-sort | 201,6 ± 9,3 | 114,7 ± 3,4 | 499,3 ± 13,2 | 236,7 ± 4,9 | 236,1 ± 6,1 |
| primes | 209,5 ± 9,4 | 133,4 ± 7,9 | 231,4 ± 7,4 | 148,9 ± 8,9 | 153,9 ± 5,9 |
| search-tree | 325,9 ± 15,8 | 338,7 ± 9,8 | 645,0 ± 13,3 | 391,5 ± 15,4 | 388,7 ± 4,1 |
| text-columns | 21,9 ± 0,5 | 16,3 ± 0,5 | 136,0 ± 2,3 | 42,9 ± 1,5 | 45,4 ± 0,8 |
| word-count | 128,7 ± 2,3 | 77,5 ± 1,7 | 629,4 ± 8,3 | 201,5 ± 2,0 | 202,7 ± 5,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 62 de 62 verificações da Types passaram

Compilador: types com SHA-256 ad8af8465766. Referências em C e TypeScript: 36 de 36 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/gc-stress | ✅ passou |  |
| bodies/run | ✅ passou |  |
| calculator/build | ✅ passou |  |
| calculator/gc-stress | ✅ passou |  |
| calculator/run | ✅ passou |  |
| crc32c/build | ✅ passou |  |
| crc32c/memory | ✅ passou |  |
| crc32c/alloc-failure | ✅ passou |  |
| crc32c/run | ✅ passou |  |
| crc32c-raw/build | ✅ passou |  |
| crc32c-raw/memory | ✅ passou |  |
| crc32c-raw/alloc-failure | ✅ passou |  |
| crc32c-raw/run | ✅ passou |  |
| csv-sum/build | ✅ passou |  |
| csv-sum/gc-stress | ✅ passou |  |
| csv-sum/run | ✅ passou |  |
| defects/build | ✅ passou |  |
| defects/memory | ✅ passou |  |
| defects/alloc-failure | ✅ passou |  |
| defects/run | ✅ passou |  |
| exit-zero/build | ✅ passou |  |
| exit-zero/run | ✅ passou |  |
| fibonacci/build | ✅ passou |  |
| fibonacci/run | ✅ passou |  |
| grep/build | ✅ passou |  |
| grep/gc-stress | ✅ passou |  |
| grep/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| json-reader/build | ✅ passou |  |
| json-reader/gc-stress | ✅ passou |  |
| json-reader/run | ✅ passou |  |
| life/build | ✅ passou |  |
| life/gc-stress | ✅ passou |  |
| life/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/gc-stress | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| text-columns/build | ✅ passou |  |
| text-columns/gc-stress | ✅ passou |  |
| text-columns/run | ✅ passou |  |
| word-count/build | ✅ passou |  |
| word-count/gc-stress | ✅ passou |  |
| word-count/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 419,2 ± 7,0 | 127,6 ± 1,9 | não medido | 235,7 ± 3,1 | 262,3 ± 3,1 |
| calculator | 251,8 ± 2,4 | 240,1 ± 2,9 | não medido | 172,2 ± 2,8 | 202,3 ± 3,5 |
| crc32c | 4.173,3 ± 167,6 | 836,0 ± 11,1 | não medido | 3.099,5 ± 170,0 | 3.085,3 ± 110,0 |
| crc32c-raw | 323,4 ± 5,6 | 241,1 ± 4,0 | não medido | 242,4 ± 3,5 | 271,3 ± 4,0 |
| csv-sum | 270,9 ± 7,1 | 271,0 ± 4,4 | não medido | 183,4 ± 7,9 | 206,3 ± 6,4 |
| exit-zero | 31,5 ± 1,1 | 33,0 ± 1,4 | não medido | 30,2 ± 1,7 | 59,2 ± 2,0 |
| fibonacci | 140,6 ± 1,8 | 88,1 ± 1,4 | não medido | 135,7 ± 1,8 | 161,6 ± 2,3 |
| grep | 91,2 ± 3,1 | 78,9 ± 4,3 | não medido | 114,1 ± 3,4 | 142,2 ± 4,6 |
| json-reader | 522,8 ± 5,1 | 453,7 ± 6,3 | não medido | 627,6 ± 13,4 | 649,3 ± 14,7 |
| life | 274,5 ± 1,7 | 144,4 ± 2,0 | não medido | 262,8 ± 2,2 | 288,0 ± 2,4 |
| matmul | 99,8 ± 1,8 | 46,2 ± 1,5 | não medido | 68,8 ± 1,9 | 95,7 ± 1,6 |
| merge-sort | 274,8 ± 2,5 | 205,0 ± 13,9 | não medido | 272,8 ± 3,4 | 298,2 ± 3,5 |
| primes | 231,0 ± 9,3 | 158,4 ± 7,3 | não medido | 165,2 ± 7,9 | 192,3 ± 8,6 |
| search-tree | 438,6 ± 12,5 | 480,2 ± 18,2 | não medido | 444,5 ± 13,4 | 472,2 ± 24,6 |
| text-columns | 71,8 ± 1,6 | 63,7 ± 2,7 | não medido | 91,6 ± 2,0 | 121,3 ± 4,3 |
| word-count | 154,0 ± 2,8 | 109,5 ± 2,4 | não medido | 249,1 ± 7,2 | 273,3 ± 6,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
