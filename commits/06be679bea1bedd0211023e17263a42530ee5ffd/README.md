# Aprovado: 06be679

Validado no host da sessão em 2026-12-26T04:45:17.890Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 40 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 441959: 1290 s |
| Comparação no Linux | ✅ passou | 1618 s |
| Comparação no Windows (Wine) | ✅ passou | 1140 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | instruções | medidas anteriores | 1.422.162.317 | 1.498.222.457 | 5,3% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.076.874.071 | 3,2% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.084 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 34.203 | 15,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.757 | 15,1% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
| Linux | spatial-index | tempo do binário, em vezes o C -O0 | medidas anteriores | 1,66 | 2,13 | 27,9% |  |
| Linux | spatial-index | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,68 | 2,16 | 28,2% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 28.160 | 12,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 73.216 | 13,5% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 151d1928deda. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 398,4 ± 6,2 | 103,2 ± 4,6 | 220,4 ± 9,5 | 193,4 ± 4,2 | 199,8 ± 6,2 |
| calculator | 90,1 ± 2,0 | 69,7 ± 1,5 | 264,1 ± 5,5 | 137,5 ± 1,7 | 141,1 ± 1,7 |
| crc32c | 3.964,7 ± 69,1 | 836,3 ± 7,8 | 2.983,2 ± 157,9 | 3.036,7 ± 65,1 | 3.058,4 ± 49,8 |
| crc32c-raw | 267,4 ± 5,9 | 214,5 ± 3,1 | 399,4 ± 12,6 | 215,4 ± 2,0 | 216,5 ± 2,3 |
| csv-sum | 94,9 ± 0,8 | 91,6 ± 1,5 | 441,4 ± 11,1 | 133,2 ± 2,4 | 137,0 ± 1,7 |
| exit-zero | 2,9 ± 0,2 | 2,9 ± 0,2 | 50,5 ± 1,3 | 2,6 ± 0,2 | 3,5 ± 0,2 |
| fibonacci | 142,8 ± 2,1 | 70,0 ± 3,6 | 302,8 ± 4,4 | 120,1 ± 1,0 | 121,7 ± 3,6 |
| graph-coloring | 181,8 ± 2,7 | 114,3 ± 2,3 | 1.023,6 ± 14,5 | 448,9 ± 6,7 | 451,2 ± 5,5 |
| grep | 60,0 ± 1,3 | 39,9 ± 0,8 | 231,9 ± 4,4 | 73,5 ± 1,1 | 76,2 ± 2,3 |
| json-reader | 255,2 ± 2,4 | 189,8 ± 2,2 | 418,0 ± 5,1 | 626,0 ± 9,7 | 627,3 ± 15,6 |
| life | 227,6 ± 0,8 | 114,7 ± 0,8 | 418,2 ± 5,0 | 220,0 ± 2,6 | 221,7 ± 3,0 |
| lzw | 263,4 ± 4,6 | 174,3 ± 3,2 | 1.277,3 ± 16,0 | 703,1 ± 11,4 | 703,6 ± 6,9 |
| matmul | 72,4 ± 0,5 | 19,0 ± 0,2 | 116,4 ± 1,4 | 41,8 ± 0,4 | 43,6 ± 0,4 |
| merge-sort | 195,4 ± 1,0 | 111,0 ± 0,6 | 474,6 ± 10,2 | 225,9 ± 3,0 | 229,0 ± 2,8 |
| parser-tables | 156,2 ± 3,6 | 114,6 ± 0,7 | 876,7 ± 14,7 | 563,7 ± 8,2 | 571,3 ± 8,2 |
| primes | 201,9 ± 5,1 | 131,8 ± 6,8 | 228,4 ± 7,5 | 145,4 ± 5,8 | 147,8 ± 5,5 |
| sat-solver | 769,9 ± 4,0 | 496,3 ± 3,7 | 1.549,6 ± 11,7 | 1.109,9 ± 11,6 | 1.111,2 ± 12,1 |
| search-tree | 327,9 ± 10,0 | 341,0 ± 6,5 | 644,7 ± 10,6 | 387,4 ± 7,8 | 395,7 ± 12,4 |
| spatial-index | 260,6 ± 4,2 | 234,0 ± 4,7 | 981,9 ± 26,7 | 554,9 ± 14,3 | 562,5 ± 28,3 |
| text-columns | 21,7 ± 0,2 | 16,1 ± 0,2 | 138,1 ± 1,9 | 43,8 ± 0,5 | 46,0 ± 0,6 |
| word-count | 126,6 ± 1,0 | 76,3 ± 0,6 | 615,6 ± 7,1 | 208,2 ± 3,4 | 210,6 ± 2,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 8fb459842aaa. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 415,7 ± 9,1 | 127,3 ± 3,2 | não medido | 215,7 ± 5,7 | 251,5 ± 5,8 |
| calculator | 247,8 ± 5,9 | 237,4 ± 2,2 | não medido | 158,6 ± 3,5 | 196,0 ± 2,0 |
| crc32c | 3.920,4 ± 74,9 | 823,0 ± 42,5 | não medido | 2.806,3 ± 53,7 | 2.845,8 ± 43,8 |
| crc32c-raw | 316,9 ± 6,3 | 236,0 ± 1,4 | não medido | 233,7 ± 1,7 | 268,0 ± 3,2 |
| csv-sum | 261,7 ± 3,0 | 263,5 ± 3,3 | não medido | 150,3 ± 4,2 | 186,0 ± 2,4 |
| exit-zero | 30,3 ± 1,0 | 30,3 ± 1,0 | não medido | 28,7 ± 1,4 | 62,4 ± 1,8 |
| fibonacci | 138,7 ± 1,3 | 87,1 ± 1,1 | não medido | 134,6 ± 1,1 | 169,1 ± 2,1 |
| graph-coloring | 209,7 ± 2,6 | 141,1 ± 2,2 | não medido | 470,7 ± 8,9 | 511,7 ± 6,7 |
| grep | 90,2 ± 2,1 | 77,3 ± 1,6 | não medido | 95,4 ± 1,4 | 130,5 ± 2,7 |
| json-reader | 520,6 ± 9,4 | 450,9 ± 4,1 | não medido | 602,2 ± 11,1 | 634,3 ± 7,9 |
| life | 274,3 ± 1,8 | 143,4 ± 1,1 | não medido | 245,7 ± 2,1 | 278,7 ± 2,4 |
| lzw | 314,7 ± 6,2 | 221,3 ± 5,0 | não medido | 716,9 ± 7,6 | 744,7 ± 9,0 |
| matmul | 97,6 ± 0,6 | 44,3 ± 0,9 | não medido | 66,7 ± 0,8 | 99,4 ± 1,0 |
| merge-sort | 274,2 ± 1,6 | 205,1 ± 1,2 | não medido | 250,9 ± 2,6 | 283,6 ± 2,7 |
| parser-tables | 291,8 ± 3,4 | 256,5 ± 3,8 | não medido | 592,3 ± 12,9 | 636,3 ± 11,2 |
| primes | 229,9 ± 7,5 | 152,1 ± 5,9 | não medido | 170,6 ± 5,5 | 205,8 ± 5,6 |
| sat-solver | 799,9 ± 7,6 | 514,8 ± 6,3 | não medido | 1.129,1 ± 13,8 | 1.164,6 ± 26,4 |
| search-tree | 443,2 ± 12,9 | 469,3 ± 12,1 | não medido | 419,5 ± 8,5 | 456,5 ± 8,5 |
| spatial-index | 326,9 ± 4,9 | 304,3 ± 3,9 | não medido | 604,8 ± 21,7 | 636,6 ± 17,4 |
| text-columns | 67,7 ± 0,8 | 60,9 ± 1,0 | não medido | 71,3 ± 1,2 | 105,7 ± 1,0 |
| word-count | 148,0 ± 5,6 | 102,3 ± 3,1 | não medido | 229,6 ± 2,9 | 263,7 ± 4,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
