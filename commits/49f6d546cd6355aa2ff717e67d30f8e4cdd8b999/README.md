# Aprovado: 49f6d54

Validado no host da sessão em 2026-12-24T11:48:17.128Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 41 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 4847317: 143 s |
| Comparação no Linux | ✅ passou | 1084 s |
| Comparação no Windows (Wine) | ✅ passou | 852 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 59,00 | 86,00 | 45,8% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux: 62 de 62 verificações da Types passaram

Compilador: types com SHA-256 ef9b2d9cf30b. Referências em C e TypeScript: 54 de 54 passaram.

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
| bodies | 416,1 ± 30,1 | 104,4 ± 6,4 | 219,6 ± 9,0 | 198,5 ± 14,2 | 205,4 ± 32,6 |
| calculator | 94,9 ± 13,2 | 74,7 ± 7,2 | 278,4 ± 12,3 | 138,8 ± 17,0 | 137,5 ± 13,4 |
| crc32c | 3.902,3 ± 185,3 | 833,7 ± 12,8 | 2.970,2 ± 113,2 | 2.854,9 ± 148,4 | 2.886,4 ± 61,3 |
| crc32c-raw | 297,0 ± 45,3 | 217,4 ± 5,7 | 410,0 ± 21,8 | 216,5 ± 6,5 | 222,7 ± 5,6 |
| csv-sum | 136,8 ± 16,5 | 104,3 ± 12,1 | 523,7 ± 37,9 | 145,9 ± 13,0 | 152,9 ± 10,9 |
| exit-zero | 3,1 ± 0,2 | 3,0 ± 0,2 | 52,3 ± 5,0 | 2,8 ± 0,2 | 3,1 ± 0,2 |
| fibonacci | 152,1 ± 13,4 | 78,2 ± 6,9 | 333,4 ± 40,1 | 127,2 ± 7,8 | 132,5 ± 7,6 |
| grep | 76,4 ± 11,1 | 52,7 ± 8,6 | 251,4 ± 16,6 | 76,5 ± 10,6 | 80,0 ± 10,2 |
| json-reader | 282,9 ± 39,0 | 248,4 ± 47,3 | 478,9 ± 29,2 | 651,4 ± 52,6 | 683,8 ± 66,9 |
| life | 238,1 ± 22,7 | 117,1 ± 16,1 | 429,7 ± 8,0 | 226,6 ± 9,0 | 231,0 ± 13,6 |
| matmul | 76,2 ± 9,1 | 21,5 ± 2,1 | 122,6 ± 3,0 | 44,9 ± 1,8 | 48,1 ± 5,3 |
| merge-sort | 199,7 ± 8,8 | 112,5 ± 3,4 | 492,2 ± 9,4 | 230,8 ± 3,9 | 233,4 ± 3,7 |
| primes | 208,1 ± 15,4 | 137,5 ± 7,2 | 240,5 ± 9,3 | 145,1 ± 11,5 | 148,4 ± 8,8 |
| search-tree | 340,9 ± 16,8 | 351,1 ± 18,3 | 663,9 ± 25,4 | 396,0 ± 17,6 | 395,5 ± 18,7 |
| text-columns | 23,3 ± 3,2 | 16,6 ± 0,7 | 141,1 ± 2,3 | 46,8 ± 1,4 | 50,0 ± 4,1 |
| word-count | 132,4 ± 8,4 | 79,8 ± 6,9 | 644,1 ± 14,5 | 209,6 ± 14,8 | 211,9 ± 8,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 62 de 62 verificações da Types passaram

Compilador: types com SHA-256 0ac6e869e7ea. Referências em C e TypeScript: 36 de 36 passaram.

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
| bodies | 423,7 ± 11,9 | 131,5 ± 3,3 | não medido | 239,6 ± 5,5 | 270,7 ± 4,6 |
| calculator | 251,2 ± 4,1 | 240,1 ± 2,4 | não medido | 175,3 ± 2,6 | 203,5 ± 4,3 |
| crc32c | 4.001,8 ± 41,1 | 828,5 ± 15,6 | não medido | 3.049,1 ± 68,3 | 3.085,9 ± 148,3 |
| crc32c-raw | 325,9 ± 7,1 | 244,0 ± 3,6 | não medido | 243,4 ± 4,0 | 269,5 ± 8,1 |
| csv-sum | 264,2 ± 2,7 | 264,3 ± 5,6 | não medido | 171,0 ± 4,5 | 197,9 ± 3,0 |
| exit-zero | 30,4 ± 0,8 | 30,9 ± 1,4 | não medido | 29,5 ± 1,6 | 54,6 ± 2,8 |
| fibonacci | 138,6 ± 1,8 | 86,4 ± 1,3 | não medido | 135,4 ± 1,5 | 161,0 ± 1,6 |
| grep | 91,1 ± 1,8 | 78,6 ± 2,2 | não medido | 116,3 ± 2,6 | 142,3 ± 3,0 |
| json-reader | 531,6 ± 12,5 | 460,9 ± 21,9 | não medido | 634,0 ± 19,3 | 662,7 ± 20,2 |
| life | 279,3 ± 3,5 | 146,9 ± 3,3 | não medido | 268,7 ± 16,3 | 304,1 ± 24,9 |
| matmul | 103,1 ± 3,7 | 47,0 ± 2,5 | não medido | 71,0 ± 2,7 | 99,3 ± 3,7 |
| merge-sort | 279,3 ± 9,4 | 211,5 ± 3,7 | não medido | 279,6 ± 6,2 | 307,5 ± 9,5 |
| primes | 229,8 ± 11,0 | 168,6 ± 8,3 | não medido | 177,2 ± 7,2 | 199,1 ± 9,9 |
| search-tree | 441,2 ± 9,4 | 482,9 ± 18,2 | não medido | 452,5 ± 26,9 | 480,6 ± 13,6 |
| text-columns | 73,2 ± 5,0 | 65,4 ± 4,7 | não medido | 91,4 ± 6,2 | 119,5 ± 5,7 |
| word-count | 173,1 ± 19,4 | 122,2 ± 12,0 | não medido | 295,4 ± 22,0 | 333,0 ± 33,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
