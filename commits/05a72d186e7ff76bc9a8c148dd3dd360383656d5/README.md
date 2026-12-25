# Aprovado: 05a72d1

Validado no host da sessão em 2026-12-25T12:15:03.164Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 48 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 370477: 919 s |
| Comparação no Linux | ✅ passou | 1980 s |
| Comparação no Windows (Wine) | ✅ passou | 1418 s |
| Segunda medição no Linux | ✅ passou | exit-zero, matmul |
| Segunda medição no Windows (Wine) | ✅ passou | exit-zero |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | instruções | medidas anteriores | 1.422.162.317 | 1.498.222.499 | 5,3% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.076.874.701 | 3,2% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 10.641 | 12.388 | 16,4% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 10.801 | 12.404 | 14,8% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 40.246 | 46.937 | 16,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 22.732 | 25.359 | 11,6% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.087 | 20,1% |  |
| Linux | lzw | instruções | medidas anteriores | 4.393.124.101 | 4.701.595.166 | 7,0% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.259 | 34.206 | 16,9% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.513 | 33,7% |  |
| Linux | primes | bytes do binário | medidas anteriores | 11.214 | 12.401 | 10,6% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.613 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.126 | 20,9% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 22.996 | 25.415 | 10,5% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 40.448 | 11,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 27.648 | 10,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 71.680 | 11,1% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,98 | 1,24 | 25,8% | 1,18 |
| Linux | matmul | tempo do binário, em vezes o C -O0 | medidas anteriores | 0,60 | 0,77 | 29,6% | 0,66 |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,81 | 2,30 | 27,4% | 2,09 |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 6c08755e1f38. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 438,3 ± 6,7 | 113,6 ± 10,2 | 241,3 ± 9,1 | 221,2 ± 16,8 | 221,0 ± 5,7 |
| calculator | 103,8 ± 2,6 | 79,8 ± 6,5 | 333,5 ± 18,9 | 163,1 ± 10,2 | 159,2 ± 5,4 |
| crc32c | 4.731,2 ± 274,9 | 913,1 ± 15,7 | 3.451,2 ± 126,7 | 3.597,7 ± 177,1 | 3.542,4 ± 197,1 |
| crc32c-raw | 367,3 ± 2,8 | 249,5 ± 2,1 | 419,8 ± 5,1 | 225,3 ± 2,1 | 226,4 ± 1,5 |
| csv-sum | 112,5 ± 4,2 | 109,2 ± 7,0 | 440,7 ± 13,8 | 139,3 ± 4,4 | 143,5 ± 9,3 |
| exit-zero | 2,9 ± 0,3 | 2,9 ± 0,2 | 51,0 ± 1,4 | 2,7 ± 0,2 | 3,6 ± 0,4 |
| fibonacci | 173,8 ± 8,6 | 85,6 ± 9,6 | 356,3 ± 25,8 | 148,2 ± 7,8 | 149,3 ± 13,7 |
| graph-coloring | 232,7 ± 22,9 | 140,7 ± 13,1 | 1.231,4 ± 138,4 | 636,6 ± 78,7 | 586,3 ± 97,8 |
| grep | 83,4 ± 9,8 | 62,6 ± 7,7 | 279,0 ± 28,0 | 98,1 ± 12,4 | 97,8 ± 10,7 |
| json-reader | 317,7 ± 56,1 | 243,4 ± 29,4 | 588,9 ± 47,8 | 594,9 ± 68,3 | 601,5 ± 63,0 |
| life | 355,1 ± 41,0 | 174,7 ± 26,6 | 547,0 ± 50,2 | 350,5 ± 53,8 | 321,4 ± 60,4 |
| lzw | 321,7 ± 22,9 | 224,0 ± 16,2 | 1.581,2 ± 105,7 | 913,4 ± 75,4 | 915,6 ± 71,9 |
| matmul | 105,8 ± 6,6 | 24,7 ± 0,7 | 187,9 ± 19,3 | 82,0 ± 2,0 | 82,8 ± 5,4 |
| merge-sort | 268,1 ± 19,9 | 142,4 ± 7,8 | 594,9 ± 44,2 | 298,0 ± 21,5 | 316,0 ± 23,5 |
| parser-tables | 268,1 ± 28,9 | 195,9 ± 26,9 | 1.415,9 ± 33,6 | 732,8 ± 65,0 | 680,6 ± 73,1 |
| primes | 227,4 ± 4,1 | 120,0 ± 7,5 | 239,2 ± 25,1 | 146,8 ± 6,8 | 137,5 ± 7,3 |
| sat-solver | 927,8 ± 66,0 | 654,7 ± 57,3 | 1.988,2 ± 89,0 | 1.428,9 ± 151,7 | 1.481,3 ± 134,1 |
| search-tree | 308,2 ± 25,8 | 332,8 ± 22,4 | 621,2 ± 41,5 | 355,0 ± 31,4 | 332,9 ± 19,4 |
| spatial-index | 329,9 ± 30,5 | 314,5 ± 28,0 | 1.086,8 ± 80,7 | 598,6 ± 83,0 | 601,0 ± 67,8 |
| text-columns | 25,9 ± 1,9 | 19,8 ± 2,0 | 166,2 ± 28,1 | 51,2 ± 6,0 | 61,0 ± 11,0 |
| word-count | 175,4 ± 14,5 | 104,0 ± 8,2 | 761,0 ± 47,2 | 274,3 ± 24,5 | 290,2 ± 23,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 8a1e6012932c. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 572,7 ± 77,7 | 161,2 ± 20,2 | não medido | 279,2 ± 47,7 | 294,1 ± 33,6 |
| calculator | 337,0 ± 52,5 | 317,6 ± 59,6 | não medido | 233,9 ± 28,3 | 259,7 ± 30,9 |
| crc32c | 5.258,1 ± 258,4 | 965,6 ± 14,1 | não medido | 3.802,6 ± 257,1 | 3.740,9 ± 173,4 |
| crc32c-raw | 526,2 ± 39,1 | 320,5 ± 17,4 | não medido | 284,8 ± 10,2 | 330,4 ± 9,0 |
| csv-sum | 419,1 ± 17,2 | 408,9 ± 32,3 | não medido | 229,2 ± 12,7 | 270,6 ± 14,3 |
| exit-zero | 18,2 ± 10,2 | 18,0 ± 10,1 | não medido | 16,7 ± 9,9 | 41,9 ± 19,2 |
| fibonacci | 194,6 ± 9,0 | 114,4 ± 3,9 | não medido | 162,9 ± 8,8 | 188,1 ± 11,5 |
| graph-coloring | 268,2 ± 11,8 | 163,9 ± 7,3 | não medido | 699,5 ± 37,9 | 745,2 ± 35,2 |
| grep | 103,9 ± 6,7 | 81,8 ± 5,3 | não medido | 113,6 ± 11,2 | 132,8 ± 8,6 |
| json-reader | 722,3 ± 97,2 | 661,7 ± 85,0 | não medido | 705,8 ± 63,1 | 684,5 ± 45,5 |
| life | 330,7 ± 41,3 | 188,9 ± 25,6 | não medido | 308,9 ± 49,8 | 338,5 ± 50,2 |
| lzw | 330,4 ± 27,4 | 235,9 ± 9,2 | não medido | 770,1 ± 32,7 | 825,1 ± 50,5 |
| matmul | 114,1 ± 4,7 | 52,7 ± 2,7 | não medido | 85,7 ± 13,9 | 127,3 ± 14,5 |
| merge-sort | 357,1 ± 26,0 | 266,0 ± 23,2 | não medido | 309,1 ± 18,7 | 339,0 ± 20,0 |
| parser-tables | 378,5 ± 28,6 | 335,1 ± 23,4 | não medido | 674,8 ± 29,5 | 747,1 ± 68,0 |
| primes | 253,1 ± 5,2 | 146,9 ± 4,8 | não medido | 155,8 ± 9,2 | 186,3 ± 16,0 |
| sat-solver | 921,3 ± 28,4 | 618,8 ± 32,9 | não medido | 1.238,1 ± 62,0 | 1.278,4 ± 76,8 |
| search-tree | 362,2 ± 11,6 | 397,3 ± 16,6 | não medido | 332,9 ± 12,9 | 375,3 ± 15,3 |
| spatial-index | 373,0 ± 25,0 | 332,1 ± 14,3 | não medido | 556,7 ± 31,9 | 594,3 ± 22,2 |
| text-columns | 85,3 ± 9,3 | 76,9 ± 8,1 | não medido | 89,6 ± 9,6 | 126,9 ± 5,8 |
| word-count | 178,9 ± 6,6 | 123,1 ± 3,4 | não medido | 250,9 ± 12,0 | 288,6 ± 8,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
