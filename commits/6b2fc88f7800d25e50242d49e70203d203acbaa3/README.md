# Aprovado: 6b2fc88

Validado no host da sessão em 2026-12-24T09:49:13.306Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 42 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 8520162: 134 s |
| Comparação no Linux | ✅ passou | 1113 s |
| Comparação no Windows (Wine) | ✅ passou | 873 s |
| Comparação no Windows | ✅ passou | em outro computador |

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
| bodies | 471,8 ± 70,0 | 101,6 ± 11,2 | 239,5 ± 37,2 | 208,1 ± 21,4 | 219,3 ± 29,2 |
| calculator | 95,0 ± 5,6 | 75,2 ± 6,0 | 274,0 ± 9,2 | 140,1 ± 12,2 | 132,8 ± 20,2 |
| crc32c | 4.277,1 ± 274,8 | 842,4 ± 14,5 | 3.140,4 ± 131,4 | 3.045,3 ± 191,5 | 3.201,9 ± 219,8 |
| crc32c-raw | 269,6 ± 39,0 | 215,5 ± 7,3 | 405,6 ± 33,9 | 215,0 ± 2,4 | 216,4 ± 5,6 |
| csv-sum | 100,3 ± 4,9 | 93,5 ± 7,9 | 454,6 ± 14,5 | 134,4 ± 6,3 | 134,8 ± 7,8 |
| exit-zero | 3,1 ± 0,2 | 2,9 ± 0,2 | 52,7 ± 2,3 | 2,8 ± 0,3 | 3,0 ± 0,2 |
| fibonacci | 152,8 ± 8,5 | 79,7 ± 11,2 | 358,4 ± 52,1 | 128,3 ± 9,5 | 124,6 ± 8,5 |
| grep | 66,7 ± 8,5 | 43,7 ± 7,0 | 243,6 ± 8,9 | 74,7 ± 6,4 | 78,8 ± 9,3 |
| json-reader | 261,8 ± 28,7 | 198,4 ± 10,1 | 442,8 ± 17,0 | 598,4 ± 32,3 | 583,1 ± 23,7 |
| life | 234,8 ± 9,9 | 118,9 ± 3,5 | 430,8 ± 12,9 | 237,1 ± 23,4 | 243,0 ± 53,7 |
| matmul | 76,0 ± 5,0 | 20,3 ± 1,1 | 125,2 ± 3,9 | 47,2 ± 15,3 | 47,7 ± 12,8 |
| merge-sort | 204,1 ± 5,3 | 113,4 ± 3,2 | 502,9 ± 14,8 | 236,7 ± 21,5 | 239,5 ± 10,9 |
| primes | 208,6 ± 8,5 | 138,1 ± 2,3 | 238,9 ± 9,2 | 147,9 ± 6,9 | 150,2 ± 5,8 |
| search-tree | 347,1 ± 29,4 | 361,6 ± 22,4 | 692,3 ± 21,5 | 404,1 ± 11,0 | 417,2 ± 36,5 |
| text-columns | 23,7 ± 3,6 | 17,7 ± 1,1 | 144,9 ± 3,9 | 47,3 ± 2,9 | 47,7 ± 7,9 |
| word-count | 134,1 ± 11,1 | 82,4 ± 6,5 | 657,2 ± 21,3 | 211,1 ± 15,2 | 215,0 ± 27,6 |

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
| bodies | 431,0 ± 17,9 | 129,2 ± 4,8 | não medido | 241,0 ± 12,2 | 273,8 ± 9,0 |
| calculator | 261,8 ± 17,3 | 254,7 ± 10,3 | não medido | 182,1 ± 12,8 | 212,2 ± 9,9 |
| crc32c | 4.178,4 ± 194,3 | 832,3 ± 22,8 | não medido | 3.103,2 ± 156,1 | 3.124,8 ± 153,9 |
| crc32c-raw | 324,5 ± 15,6 | 246,8 ± 3,6 | não medido | 244,3 ± 2,9 | 270,7 ± 6,9 |
| csv-sum | 272,4 ± 13,0 | 277,1 ± 17,1 | não medido | 180,3 ± 4,6 | 210,5 ± 5,1 |
| exit-zero | 32,6 ± 1,1 | 33,3 ± 1,6 | não medido | 30,5 ± 1,6 | 58,7 ± 3,7 |
| fibonacci | 142,4 ± 2,9 | 91,2 ± 3,0 | não medido | 138,6 ± 2,1 | 169,4 ± 7,5 |
| grep | 91,4 ± 3,9 | 79,0 ± 2,9 | não medido | 114,2 ± 2,4 | 145,1 ± 3,6 |
| json-reader | 537,0 ± 11,7 | 458,0 ± 24,2 | não medido | 647,5 ± 36,2 | 659,3 ± 23,0 |
| life | 283,5 ± 7,2 | 150,6 ± 23,9 | não medido | 272,1 ± 12,2 | 298,0 ± 7,8 |
| matmul | 102,6 ± 3,0 | 46,9 ± 1,9 | não medido | 68,9 ± 2,0 | 99,7 ± 3,5 |
| merge-sort | 294,4 ± 13,2 | 216,8 ± 7,9 | não medido | 288,9 ± 9,6 | 330,0 ± 17,1 |
| primes | 243,6 ± 6,7 | 173,0 ± 8,0 | não medido | 185,3 ± 6,3 | 218,3 ± 6,0 |
| search-tree | 468,8 ± 33,9 | 499,1 ± 34,8 | não medido | 462,7 ± 44,2 | 479,4 ± 25,4 |
| text-columns | 71,6 ± 2,7 | 64,7 ± 2,3 | não medido | 90,4 ± 2,1 | 119,4 ± 3,2 |
| word-count | 154,3 ± 4,4 | 108,2 ± 2,3 | não medido | 248,1 ± 7,1 | 280,2 ± 10,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows: 62 de 62 verificações da Types passaram

Compilador: types com SHA-256 ad8af8465766. Referências em C e TypeScript: 54 de 54 passaram.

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

### Testes próprios do compilador

| Teste | Situação | Resultado |
| --- | --- | --- |
| programs | ✅ passou | 376 verificações, 0 falhas |
| host | ✅ passou | 93 verificações, 0 falhas |
| fuzz | ✅ passou | 300 programas a partir da semente 1: 0 falhas; finais: {"D0001":33,"ok":81,"D0002":103,"D0003":24,"D0005":16,"D0004":43} |
| fuzz-managed | ✅ passou | 300 programas a partir da semente 1: 0 falhas; finais: {"ok":138,"D0004":33,"D0006":23,"D0003":23,"D0002":41,"D0001":39,"D0005":3} |
| numbers | ✅ passou | 342010 números, 0 falhas |
| collector | ✅ passou | ok 10 GiB de lixo com ciclos e até 1 MiB em uso: 1.6 s ok lista de 10 milhões de nós, percorrida e liberada: 0.7 s ok vetores e textos que crescem: 0.6 s |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 726,6 ± 43,1 | 140,0 ± 16,7 | 308,5 ± 50,7 | 294,8 ± 29,8 | 312,7 ± 47,7 |
| calculator | 182,6 ± 8,8 | 160,9 ± 10,7 | 245,3 ± 8,6 | 116,4 ± 6,7 | 126,9 ± 6,2 |
| crc32c | 2.621,2 ± 132,2 | 462,0 ± 9,6 | 1.652,8 ± 47,0 | 2.007,9 ± 76,7 | 2.001,3 ± 74,6 |
| crc32c-raw | 543,6 ± 21,6 | 201,9 ± 18,8 | 280,3 ± 8,1 | 169,6 ± 8,1 | 174,2 ± 7,2 |
| csv-sum | 202,9 ± 26,3 | 192,0 ± 35,5 | 489,5 ± 16,0 | 126,6 ± 17,0 | 126,2 ± 19,0 |
| exit-zero | 7,3 ± 0,3 | 7,5 ± 0,5 | 49,2 ± 2,4 | 7,1 ± 0,2 | 16,3 ± 0,5 |
| fibonacci | 105,1 ± 22,8 | 53,9 ± 16,0 | 330,9 ± 37,2 | 113,7 ± 24,3 | 137,4 ± 20,3 |
| grep | 71,5 ± 18,4 | 51,6 ± 13,0 | 229,0 ± 29,4 | 80,4 ± 21,2 | 101,8 ± 16,8 |
| json-reader | 566,5 ± 72,9 | 535,1 ± 52,4 | 652,5 ± 45,7 | 521,6 ± 37,4 | 570,3 ± 54,3 |
| life | 277,1 ± 17,5 | 117,7 ± 9,2 | 293,9 ± 22,0 | 359,4 ± 12,1 | 366,5 ± 20,5 |
| matmul | 84,2 ± 1,7 | 26,9 ± 1,6 | 109,0 ± 10,4 | 46,3 ± 9,2 | 58,7 ± 3,2 |
| merge-sort | 224,6 ± 20,2 | 139,4 ± 13,4 | 416,9 ± 8,2 | 170,1 ± 10,0 | 188,1 ± 8,7 |
| primes | 131,4 ± 9,3 | 57,3 ± 8,4 | 141,7 ± 9,1 | 81,3 ± 10,4 | 94,8 ± 13,3 |
| search-tree | 228,1 ± 11,4 | 195,4 ± 15,3 | 378,4 ± 18,9 | 194,6 ± 10,7 | 203,0 ± 18,1 |
| text-columns | 38,6 ± 9,9 | 29,2 ± 9,2 | 198,5 ± 32,3 | 46,6 ± 14,9 | 62,6 ± 14,6 |
| word-count | 110,3 ± 14,0 | 78,7 ± 4,5 | 548,4 ± 28,7 | 153,6 ± 23,0 | 179,8 ± 22,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v24.18.0.
Tempos com ruído nos programas curtos.
