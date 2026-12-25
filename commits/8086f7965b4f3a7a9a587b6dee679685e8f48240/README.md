# Pode juntar, com 3 dos testes do compilador sem rodar: 8086f79

Validado no host da sessão em 2026-12-25T02:05:19.580Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 59 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 6880136: 655 s |
| Comparação no Linux | ✅ passou | 2285 s |
| Comparação no Windows (Wine) | ✅ passou | 1674 s |
| Segunda medição no Linux | ✅ passou | calculator |
| Comparação no Windows | ✅ passou | em outro computador |
| Comparação no WSL | ✅ passou | em outro computador; não rodou: host, permissão de execução; não rodou: host, pipe que não espera; não rodou: host, writeText e a permissão de execução |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | bytes do binário | 10.632 | 12.353 | 16,2% |  |
| Linux | fibonacci | bytes do binário | 10.792 | 12.353 | 14,5% |  |
| Linux | grep | bytes do binário | 22.732 | 25.180 | 10,8% |  |
| Linux | primes | bytes do binário | 11.205 | 12.350 | 10,2% |  |
| Linux | text-columns | bytes do binário | 22.996 | 25.444 | 10,6% |  |
| Windows | crc32c-raw | bytes do binário | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | 10.773 | 12.373 | 14,9% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | tempo do binário, em vezes o C -O0 | 1,47 | 1,84 | 25,5% | 1,45 |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 46eed0b2582e. Referências em C e TypeScript: 69 de 69 passaram.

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
| graph-coloring/build | ✅ passou |  |
| graph-coloring/gc-stress | ✅ passou |  |
| graph-coloring/run | ✅ passou |  |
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
| lzw/build | ✅ passou |  |
| lzw/memory | ✅ passou |  |
| lzw/alloc-failure | ✅ passou |  |
| lzw/gc-stress | ✅ passou |  |
| lzw/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| sat-solver/build | ✅ passou |  |
| sat-solver/gc-stress | ✅ passou |  |
| sat-solver/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/gc-stress | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| spatial-index/build | ✅ passou |  |
| spatial-index/gc-stress | ✅ passou |  |
| spatial-index/run | ✅ passou |  |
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
| bodies | 717,7 ± 57,8 | 163,2 ± 20,7 | 388,3 ± 48,7 | 336,8 ± 72,0 | 334,3 ± 61,1 |
| calculator | 128,7 ± 50,0 | 95,6 ± 44,3 | 467,3 ± 121,2 | 236,8 ± 62,2 | 200,5 ± 45,6 |
| crc32c | 5.437,4 ± 200,4 | 820,9 ± 17,1 | 3.488,3 ± 174,8 | 3.377,0 ± 280,9 | 3.428,8 ± 172,8 |
| crc32c-raw | 876,9 ± 16,6 | 252,0 ± 6,6 | 506,4 ± 48,0 | 280,0 ± 3,1 | 281,6 ± 4,2 |
| csv-sum | 139,0 ± 16,0 | 122,1 ± 7,1 | 674,2 ± 41,5 | 180,4 ± 40,5 | 187,1 ± 29,5 |
| exit-zero | 4,3 ± 0,4 | 4,4 ± 0,3 | 69,9 ± 1,4 | 3,6 ± 0,5 | 4,7 ± 0,5 |
| fibonacci | 167,9 ± 19,6 | 89,7 ± 13,3 | 427,1 ± 33,7 | 137,4 ± 23,4 | 129,8 ± 4,4 |
| graph-coloring | 276,0 ± 5,2 | 156,6 ± 5,9 | 1.512,2 ± 102,9 | 795,3 ± 14,3 | 794,2 ± 20,4 |
| grep | 75,9 ± 2,1 | 47,4 ± 1,1 | 281,7 ± 6,7 | 81,7 ± 2,7 | 85,5 ± 2,7 |
| json-reader | 361,5 ± 6,6 | 276,6 ± 6,3 | 658,3 ± 27,7 | 730,7 ± 18,3 | 718,7 ± 18,6 |
| life | 368,6 ± 5,5 | 131,8 ± 2,3 | 485,6 ± 13,8 | 423,3 ± 6,5 | 424,1 ± 5,7 |
| lzw | 541,4 ± 22,9 | 228,3 ± 21,7 | 1.831,9 ± 88,9 | 1.082,7 ± 59,2 | 1.091,6 ± 61,3 |
| matmul | 96,5 ± 2,2 | 38,6 ± 0,5 | 163,4 ± 4,6 | 61,0 ± 1,7 | 65,0 ± 8,4 |
| merge-sort | 254,9 ± 5,4 | 119,6 ± 2,3 | 601,9 ± 17,0 | 309,0 ± 24,4 | 308,2 ± 4,6 |
| parser-tables | 225,9 ± 5,9 | 157,6 ± 10,4 | 1.380,7 ± 70,9 | 792,6 ± 50,2 | 799,8 ± 44,2 |
| primes | 503,4 ± 12,2 | 277,1 ± 9,2 | 408,1 ± 13,1 | 295,6 ± 8,4 | 291,4 ± 9,1 |
| sat-solver | 1.110,5 ± 16,6 | 571,3 ± 14,1 | 2.100,6 ± 139,7 | 1.466,0 ± 43,7 | 1.464,0 ± 44,3 |
| search-tree | 596,3 ± 20,4 | 441,5 ± 16,1 | 868,8 ± 44,7 | 575,1 ± 25,1 | 574,3 ± 32,0 |
| spatial-index | 398,9 ± 16,7 | 320,6 ± 10,1 | 1.711,7 ± 207,7 | 935,7 ± 59,3 | 937,0 ± 44,3 |
| text-columns | 28,7 ± 0,6 | 21,2 ± 1,1 | 200,7 ± 6,5 | 59,1 ± 2,3 | 62,7 ± 2,0 |
| word-count | 166,2 ± 12,7 | 91,4 ± 2,8 | 731,7 ± 31,1 | 257,0 ± 11,6 | 258,5 ± 14,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 d80e76cef6bf. Referências em C e TypeScript: 46 de 46 passaram.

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
| graph-coloring/build | ✅ passou |  |
| graph-coloring/gc-stress | ✅ passou |  |
| graph-coloring/run | ✅ passou |  |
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
| lzw/build | ✅ passou |  |
| lzw/memory | ✅ passou |  |
| lzw/alloc-failure | ✅ passou |  |
| lzw/gc-stress | ✅ passou |  |
| lzw/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| sat-solver/build | ✅ passou |  |
| sat-solver/gc-stress | ✅ passou |  |
| sat-solver/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/gc-stress | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| spatial-index/build | ✅ passou |  |
| spatial-index/gc-stress | ✅ passou |  |
| spatial-index/run | ✅ passou |  |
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
| bodies | 706,3 ± 25,5 | 199,5 ± 5,1 | não medido | 367,4 ± 69,7 | 444,6 ± 22,4 |
| calculator | 372,0 ± 12,9 | 339,2 ± 11,3 | não medido | 252,4 ± 17,7 | 335,6 ± 9,3 |
| crc32c | 5.410,2 ± 129,4 | 844,8 ± 16,6 | não medido | 3.476,5 ± 78,7 | 3.581,0 ± 64,3 |
| crc32c-raw | 924,4 ± 10,7 | 300,8 ± 5,5 | não medido | 304,7 ± 3,8 | 376,7 ± 6,7 |
| csv-sum | 360,9 ± 6,4 | 377,1 ± 9,5 | não medido | 218,6 ± 4,1 | 295,0 ± 9,5 |
| exit-zero | 41,0 ± 2,5 | 40,2 ± 2,1 | não medido | 38,4 ± 2,6 | 108,2 ± 6,1 |
| fibonacci | 207,0 ± 3,4 | 117,2 ± 2,7 | não medido | 166,6 ± 3,3 | 237,4 ± 3,8 |
| graph-coloring | 290,1 ± 6,4 | 179,4 ± 2,6 | não medido | 765,0 ± 19,5 | 824,3 ± 14,1 |
| grep | 122,8 ± 2,3 | 100,0 ± 3,3 | não medido | 149,2 ± 5,6 | 223,9 ± 5,1 |
| json-reader | 725,2 ± 12,4 | 630,5 ± 9,6 | não medido | 706,0 ± 13,8 | 789,1 ± 17,6 |
| life | 418,8 ± 7,0 | 172,5 ± 2,8 | não medido | 449,2 ± 7,7 | 520,5 ± 5,3 |
| lzw | 543,4 ± 22,7 | 268,7 ± 18,0 | não medido | 1.066,9 ± 74,2 | 1.142,0 ± 44,8 |
| matmul | 142,8 ± 4,0 | 78,1 ± 2,5 | não medido | 103,0 ± 2,5 | 188,6 ± 8,8 |
| merge-sort | 385,4 ± 13,8 | 263,3 ± 7,4 | não medido | 363,4 ± 8,5 | 431,4 ± 15,1 |
| parser-tables | 398,8 ± 5,4 | 339,9 ± 5,6 | não medido | 827,4 ± 19,4 | 905,1 ± 14,2 |
| primes | 504,0 ± 9,1 | 308,7 ± 6,7 | não medido | 321,9 ± 2,6 | 395,2 ± 7,2 |
| sat-solver | 1.198,9 ± 16,1 | 622,4 ± 8,1 | não medido | 1.573,9 ± 25,5 | 1.640,4 ± 27,4 |
| search-tree | 626,9 ± 19,7 | 530,1 ± 23,2 | não medido | 527,8 ± 21,7 | 610,5 ± 27,6 |
| spatial-index | 499,1 ± 10,6 | 412,8 ± 8,5 | não medido | 986,9 ± 52,4 | 1.061,7 ± 26,4 |
| text-columns | 93,8 ± 2,5 | 86,8 ± 2,4 | não medido | 112,1 ± 3,3 | 183,9 ± 5,2 |
| word-count | 197,9 ± 6,1 | 141,2 ± 2,1 | não medido | 300,0 ± 6,3 | 377,2 ± 8,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 d80e76cef6bf. Referências em C e TypeScript: 69 de 69 passaram.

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
| graph-coloring/build | ✅ passou |  |
| graph-coloring/gc-stress | ✅ passou |  |
| graph-coloring/run | ✅ passou |  |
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
| lzw/build | ✅ passou |  |
| lzw/memory | ✅ passou |  |
| lzw/alloc-failure | ✅ passou |  |
| lzw/gc-stress | ✅ passou |  |
| lzw/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| sat-solver/build | ✅ passou |  |
| sat-solver/gc-stress | ✅ passou |  |
| sat-solver/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/gc-stress | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| spatial-index/build | ✅ passou |  |
| spatial-index/gc-stress | ✅ passou |  |
| spatial-index/run | ✅ passou |  |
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
| programs | ✅ passou | 740 verificações, 0 falhas |
| host | ✅ passou | 105 verificações, 0 falhas |
| fuzz | ✅ passou | 300 programas a partir da semente 1: 0 falhas; finais: {"D0001":33,"ok":81,"D0002":103,"D0003":24,"D0005":16,"D0004":43} |
| fuzz-managed | ✅ passou | 300 programas a partir da semente 1: 0 falhas; 122 nomes de função como valor; 888 métodos com ?.; finais: {"D0004":41,"D0001":34,"ok":130,"D0002":41,"D0006":41,"D0005":3,"D0003":10} |
| numbers | ✅ passou | 342010 números, 0 falhas |
| collector | ✅ passou | ok 10 GiB de lixo com ciclos e até 1 MiB em uso: 1.6 s ok lista de 10 milhões de nós, percorrida e liberada: 0.8 s ok vetores e textos que crescem: 0.6 s |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 611,9 ± 6,0 | 101,7 ± 1,4 | 193,9 ± 4,5 | 183,2 ± 3,3 | 196,9 ± 3,2 |
| calculator | 188,6 ± 15,3 | 161,3 ± 10,5 | 252,2 ± 23,3 | 113,7 ± 9,6 | 129,8 ± 11,6 |
| crc32c | 2.566,2 ± 159,9 | 475,5 ± 8,8 | 1.671,5 ± 42,7 | 1.862,9 ± 93,0 | 1.875,8 ± 98,3 |
| crc32c-raw | 528,0 ± 5,8 | 190,5 ± 2,9 | 261,1 ± 2,9 | 146,2 ± 1,6 | 156,5 ± 2,4 |
| csv-sum | 185,3 ± 10,3 | 178,4 ± 7,7 | 436,8 ± 44,8 | 110,6 ± 12,6 | 125,2 ± 11,8 |
| exit-zero | 7,7 ± 0,3 | 7,6 ± 0,4 | 50,3 ± 1,7 | 7,3 ± 0,3 | 18,7 ± 0,5 |
| fibonacci | 129,5 ± 24,5 | 66,9 ± 11,9 | 341,2 ± 39,8 | 121,2 ± 14,8 | 136,4 ± 12,8 |
| graph-coloring | 184,2 ± 11,4 | 95,1 ± 4,6 | 1.019,3 ± 150,6 | 519,0 ± 28,3 | 523,0 ± 42,5 |
| grep | 62,9 ± 14,1 | 45,9 ± 8,6 | 234,4 ± 28,3 | 70,4 ± 14,6 | 95,0 ± 11,6 |
| json-reader | 557,1 ± 48,4 | 449,2 ± 42,3 | 632,5 ± 43,6 | 518,3 ± 34,5 | 515,2 ± 42,3 |
| life | 263,5 ± 13,5 | 101,5 ± 11,1 | 324,0 ± 26,5 | 347,3 ± 10,9 | 357,8 ± 11,7 |
| lzw | 245,1 ± 19,9 | 155,3 ± 13,1 | 1.010,2 ± 63,6 | 561,6 ± 44,4 | 613,0 ± 45,8 |
| matmul | 85,7 ± 0,9 | 26,3 ± 0,6 | 98,9 ± 2,5 | 52,5 ± 2,6 | 65,5 ± 1,7 |
| merge-sort | 231,5 ± 5,9 | 151,4 ± 4,7 | 429,4 ± 4,9 | 182,6 ± 3,0 | 196,5 ± 2,6 |
| parser-tables | 239,4 ± 16,9 | 190,9 ± 11,8 | 601,5 ± 34,7 | 480,4 ± 27,8 | 477,8 ± 30,9 |
| primes | 154,0 ± 11,8 | 75,9 ± 10,4 | 146,3 ± 7,7 | 81,1 ± 7,4 | 91,6 ± 9,3 |
| sat-solver | 701,0 ± 25,9 | 378,9 ± 14,9 | 1.390,3 ± 44,9 | 980,5 ± 36,7 | 1.006,4 ± 30,3 |
| search-tree | 185,0 ± 3,0 | 178,7 ± 3,9 | 321,8 ± 7,6 | 160,2 ± 7,5 | 167,2 ± 4,4 |
| spatial-index | 300,3 ± 13,4 | 264,7 ± 9,2 | 712,2 ± 35,6 | 361,6 ± 27,6 | 376,5 ± 21,3 |
| text-columns | 40,6 ± 2,4 | 31,8 ± 2,0 | 180,9 ± 3,6 | 54,1 ± 2,7 | 69,4 ± 4,2 |
| word-count | 124,4 ± 6,1 | 94,0 ± 2,8 | 555,1 ± 16,6 | 177,9 ± 5,6 | 192,0 ± 5,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v24.18.0.
Medido com o kit do commit 20594bf. O compilador, os programas de teste e o comparador são os mesmos, byte a byte, deste commit.

## WSL: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 46eed0b2582e. Referências em C e TypeScript: 69 de 69 passaram.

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
| graph-coloring/build | ✅ passou |  |
| graph-coloring/gc-stress | ✅ passou |  |
| graph-coloring/run | ✅ passou |  |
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
| lzw/build | ✅ passou |  |
| lzw/memory | ✅ passou |  |
| lzw/alloc-failure | ✅ passou |  |
| lzw/gc-stress | ✅ passou |  |
| lzw/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| sat-solver/build | ✅ passou |  |
| sat-solver/gc-stress | ✅ passou |  |
| sat-solver/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/gc-stress | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| spatial-index/build | ✅ passou |  |
| spatial-index/gc-stress | ✅ passou |  |
| spatial-index/run | ✅ passou |  |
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
| programs | ✅ passou | 851 verificações, 0 falhas |
| host | ✅ passou | NÃO RODOU permissão de execução: neste disco, um arquivo comum criado pelo Node já nasce executável NÃO RODOU pipe que não espera: este disco não aceita mkfifo: Operation not supported NÃO RODOU writeText e a permissão de execução: neste disco, um arquivo comum criado pelo Node já nasce executável 100 verificações, 0 falhas, 3 não rodaram |
| host, permissão de execução | ⬜ não rodou | neste disco, um arquivo comum criado pelo Node já nasce executável |
| host, pipe que não espera | ⬜ não rodou | este disco não aceita mkfifo: Operation not supported |
| host, writeText e a permissão de execução | ⬜ não rodou | neste disco, um arquivo comum criado pelo Node já nasce executável |
| fuzz | ✅ passou | 300 programas a partir da semente 1: 0 falhas; finais: {"D0001":33,"ok":81,"D0002":103,"D0003":24,"D0005":16,"D0004":43} |
| fuzz-managed | ✅ passou | 300 programas a partir da semente 1: 0 falhas; 122 nomes de função como valor; 888 métodos com ?.; finais: {"D0004":41,"D0001":34,"ok":130,"D0002":41,"D0006":41,"D0005":3,"D0003":10} |
| numbers | ✅ passou | 342010 números, 0 falhas |
| collector | ✅ passou | ok 10 GiB de lixo com ciclos e até 1 MiB em uso: 0.8 s, pico de 5 MiB de até 64 ok lista de 10 milhões de nós, percorrida e liberada: 0.6 s, pico de 528 MiB de até 1024 ok vetores e textos que crescem: 0.1 s, pico de 8 MiB de até 64 ok coleta antes de desistir, com 128 MiB de endereços |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 636,6 ± 7,5 | 104,0 ± 1,3 | 272,6 ± 3,2 | 186,6 ± 2,7 | 200,7 ± 2,6 |
| calculator | 84,1 ± 1,7 | 63,7 ± 1,6 | 323,8 ± 5,8 | 109,8 ± 2,7 | 123,8 ± 3,1 |
| crc32c | 3.044,5 ± 63,0 | 493,8 ± 9,2 | 1.836,2 ± 37,0 | 1.809,0 ± 42,2 | 1.791,1 ± 26,0 |
| crc32c-raw | 567,6 ± 20,9 | 221,1 ± 3,1 | 374,8 ± 14,4 | 175,9 ± 7,9 | 183,8 ± 4,8 |
| csv-sum | 96,4 ± 2,2 | 90,3 ± 1,9 | 503,1 ± 15,2 | 122,0 ± 4,7 | 137,4 ± 5,9 |
| exit-zero | 8,2 ± 0,1 | 8,3 ± 0,2 | 104,9 ± 2,2 | 4,2 ± 0,2 | 13,3 ± 0,3 |
| fibonacci | 110,7 ± 2,8 | 53,1 ± 1,4 | 328,6 ± 6,5 | 94,8 ± 3,1 | 104,3 ± 2,4 |
| graph-coloring | 165,2 ± 3,9 | 92,1 ± 2,5 | 879,7 ± 34,4 | 377,8 ± 12,1 | 393,7 ± 13,9 |
| grep | 53,5 ± 1,0 | 38,3 ± 0,7 | 267,7 ± 4,5 | 60,0 ± 0,9 | 72,0 ± 1,4 |
| json-reader | 253,3 ± 5,7 | 196,2 ± 5,0 | 550,3 ± 24,7 | 478,1 ± 21,6 | 498,7 ± 22,0 |
| life | 248,9 ± 4,4 | 92,7 ± 2,4 | 356,2 ± 9,4 | 307,3 ± 5,1 | 319,1 ± 5,2 |
| lzw | 255,3 ± 8,2 | 161,3 ± 6,5 | 1.130,4 ± 52,8 | 532,5 ± 26,3 | 543,6 ± 22,3 |
| matmul | 83,3 ± 1,3 | 26,2 ± 0,5 | 153,6 ± 2,2 | 39,1 ± 0,5 | 52,1 ± 0,8 |
| merge-sort | 160,4 ± 4,0 | 87,1 ± 1,9 | 510,9 ± 13,2 | 164,9 ± 3,6 | 179,6 ± 5,7 |
| parser-tables | 214,9 ± 11,2 | 157,9 ± 9,3 | 1.075,4 ± 57,3 | 494,3 ± 24,3 | 506,9 ± 21,4 |
| primes | 166,6 ± 16,0 | 76,3 ± 5,2 | 221,8 ± 12,2 | 84,5 ± 7,6 | 95,7 ± 8,2 |
| sat-solver | 776,1 ± 37,5 | 374,9 ± 15,3 | 1.631,9 ± 68,9 | 988,2 ± 44,6 | 977,5 ± 61,6 |
| search-tree | 255,8 ± 13,1 | 245,1 ± 16,3 | 547,4 ± 37,9 | 262,1 ± 23,9 | 281,4 ± 23,2 |
| spatial-index | 224,8 ± 9,3 | 168,7 ± 6,7 | 887,7 ± 36,5 | 423,5 ± 27,7 | 444,9 ± 15,0 |
| text-columns | 25,2 ± 0,7 | 19,5 ± 0,5 | 210,8 ± 4,2 | 39,6 ± 1,3 | 53,5 ± 1,0 |
| word-count | 96,4 ± 2,1 | 72,0 ± 3,2 | 752,6 ± 25,6 | 191,9 ± 8,5 | 206,4 ± 10,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.22.1.
Os arquivos estavam em um disco do Windows, o que pode aumentar o tempo de partida de cada programa.
Medido com o kit do commit 20594bf. O compilador, os programas de teste e o comparador são os mesmos, byte a byte, deste commit.
