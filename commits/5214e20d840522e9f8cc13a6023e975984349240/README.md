# Aprovado: 5214e20

Validado no host da sessão em 2026-12-24T07:31:17.564Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 59 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 1831040: 213 s |
| Comparação no Linux | ✅ passou | 1419 s |
| Comparação no Windows (Wine) | ✅ passou | 1167 s |
| Segunda medição no Linux | ✅ passou | bodies |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 86,00 | 53,6% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | tempo do runner, em vezes o C -O0 | 0,45 | 0,59 | 31,4% | 0,43 |

## Linux: 52 de 52 verificações da Types passaram

Compilador: types com SHA-256 3b255f88b709. Referências em C e TypeScript: 54 de 54 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/run | ✅ passou |  |
| calculator/build | ✅ passou |  |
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
| grep/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| json-reader/build | ✅ passou |  |
| json-reader/run | ✅ passou |  |
| life/build | ✅ passou |  |
| life/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| text-columns/build | ✅ passou |  |
| text-columns/run | ✅ passou |  |
| word-count/build | ✅ passou |  |
| word-count/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 664,0 ± 128,5 | 163,3 ± 17,3 | 374,3 ± 80,7 | 300,2 ± 82,0 | 394,6 ± 77,0 |
| calculator | 177,7 ± 45,4 | 105,7 ± 36,9 | 461,1 ± 81,8 | 213,9 ± 38,0 | 230,4 ± 46,5 |
| crc32c | 5.436,2 ± 225,9 | 804,8 ± 21,8 | 3.580,9 ± 157,5 | 3.430,2 ± 232,1 | 3.568,5 ± 180,3 |
| crc32c-raw | 850,4 ± 69,7 | 243,8 ± 35,1 | 536,6 ± 100,4 | 268,3 ± 23,6 | 276,6 ± 9,4 |
| csv-sum | 120,0 ± 8,6 | 110,9 ± 12,9 | 619,5 ± 42,6 | 162,5 ± 14,4 | 162,6 ± 16,7 |
| exit-zero | 3,3 ± 0,4 | 3,5 ± 0,3 | 59,5 ± 1,8 | 2,9 ± 0,2 | 3,0 ± 0,3 |
| fibonacci | 153,6 ± 28,9 | 78,8 ± 8,4 | 364,1 ± 35,0 | 128,7 ± 7,9 | 132,3 ± 12,8 |
| grep | 108,9 ± 20,7 | 70,1 ± 14,5 | 333,5 ± 55,1 | 91,6 ± 20,1 | 87,5 ± 19,2 |
| json-reader | 412,0 ± 91,1 | 322,0 ± 102,5 | 658,1 ± 131,9 | 810,8 ± 81,1 | 758,4 ± 102,8 |
| life | 400,2 ± 49,6 | 141,8 ± 25,8 | 555,2 ± 54,9 | 428,4 ± 55,3 | 483,8 ± 58,2 |
| matmul | 103,5 ± 15,1 | 39,7 ± 2,5 | 159,5 ± 31,3 | 72,7 ± 15,5 | 69,8 ± 19,1 |
| merge-sort | 241,0 ± 27,2 | 115,5 ± 10,4 | 642,4 ± 81,8 | 304,9 ± 30,3 | 292,9 ± 32,6 |
| primes | 420,1 ± 81,4 | 235,1 ± 50,2 | 403,1 ± 80,4 | 290,1 ± 57,5 | 273,4 ± 52,3 |
| search-tree | 608,2 ± 23,6 | 440,5 ± 31,2 | 900,8 ± 49,7 | 588,6 ± 36,2 | 589,4 ± 45,9 |
| text-columns | 27,9 ± 7,8 | 22,9 ± 6,3 | 193,6 ± 46,8 | 59,0 ± 16,5 | 61,7 ± 15,5 |
| word-count | 157,1 ± 23,4 | 92,9 ± 8,2 | 823,2 ± 123,3 | 290,7 ± 41,8 | 281,3 ± 52,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 52 de 52 verificações da Types passaram

Compilador: types com SHA-256 62fc24e70b04. Referências em C e TypeScript: 36 de 36 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/run | ✅ passou |  |
| calculator/build | ✅ passou |  |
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
| grep/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| json-reader/build | ✅ passou |  |
| json-reader/run | ✅ passou |  |
| life/build | ✅ passou |  |
| life/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| text-columns/build | ✅ passou |  |
| text-columns/run | ✅ passou |  |
| word-count/build | ✅ passou |  |
| word-count/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 758,7 ± 136,0 | 202,5 ± 30,8 | não medido | 366,7 ± 89,9 | 393,1 ± 75,3 |
| calculator | 386,0 ± 73,7 | 343,7 ± 76,7 | não medido | 290,3 ± 43,6 | 308,0 ± 51,7 |
| crc32c | 5.258,1 ± 191,4 | 830,5 ± 21,3 | não medido | 3.503,8 ± 235,7 | 3.573,2 ± 243,7 |
| crc32c-raw | 940,0 ± 20,9 | 316,0 ± 38,9 | não medido | 330,8 ± 29,8 | 371,4 ± 21,8 |
| csv-sum | 397,5 ± 57,0 | 422,0 ± 40,9 | não medido | 269,5 ± 42,1 | 318,5 ± 30,8 |
| exit-zero | 45,8 ± 1,7 | 47,3 ± 2,4 | não medido | 42,9 ± 2,7 | 81,5 ± 3,6 |
| fibonacci | 219,8 ± 27,3 | 128,9 ± 16,5 | não medido | 178,6 ± 28,0 | 232,2 ± 21,4 |
| grep | 149,2 ± 18,0 | 119,7 ± 14,4 | não medido | 170,8 ± 26,4 | 220,3 ± 20,6 |
| json-reader | 893,9 ± 127,1 | 681,1 ± 126,5 | não medido | 910,7 ± 92,0 | 930,3 ± 80,8 |
| life | 429,2 ± 52,8 | 178,5 ± 13,6 | não medido | 455,1 ± 56,1 | 500,7 ± 30,9 |
| matmul | 168,4 ± 22,9 | 84,3 ± 5,1 | não medido | 123,9 ± 26,6 | 192,6 ± 33,5 |
| merge-sort | 390,3 ± 56,1 | 262,2 ± 30,4 | não medido | 390,4 ± 38,9 | 427,9 ± 45,4 |
| primes | 563,6 ± 74,3 | 366,7 ± 79,6 | não medido | 362,7 ± 69,1 | 437,1 ± 81,7 |
| search-tree | 699,0 ± 101,1 | 602,3 ± 97,4 | não medido | 636,8 ± 99,1 | 662,4 ± 93,6 |
| text-columns | 102,8 ± 14,8 | 101,0 ± 17,1 | não medido | 126,2 ± 20,0 | 172,8 ± 15,8 |
| word-count | 229,3 ± 26,2 | 145,7 ± 13,1 | não medido | 363,2 ± 65,2 | 443,7 ± 52,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
