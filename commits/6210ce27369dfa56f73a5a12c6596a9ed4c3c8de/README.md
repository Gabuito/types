# Aprovado: 6210ce2

Validado no host da sessão em 2026-12-25T07:35:40.028Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 48 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 6426830: 499 s |
| Comparação no Linux | ✅ passou | 2100 s |
| Comparação no Windows (Wine) | ✅ passou | 1416 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | bytes do binário | medidas anteriores | 10.632 | 12.353 | 16,2% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 10.792 | 12.353 | 14,5% |  |
| Linux | grep | bytes do binário | medidas anteriores | 22.732 | 25.180 | 10,8% |  |
| Linux | primes | bytes do binário | medidas anteriores | 11.205 | 12.350 | 10,2% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 22.996 | 25.444 | 10,6% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 a4b0d239b5fa. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 599,6 ± 6,7 | 147,5 ± 2,7 | 314,5 ± 4,5 | 265,0 ± 5,3 | 268,9 ± 3,3 |
| calculator | 119,8 ± 2,9 | 89,5 ± 2,0 | 360,0 ± 10,0 | 163,1 ± 4,9 | 169,4 ± 4,4 |
| crc32c | 4.872,2 ± 78,3 | 751,9 ± 12,7 | 3.042,9 ± 64,2 | 3.011,4 ± 53,2 | 3.003,2 ± 52,6 |
| crc32c-raw | 868,8 ± 22,4 | 248,4 ± 3,5 | 510,7 ± 15,1 | 279,4 ± 5,2 | 280,9 ± 3,4 |
| csv-sum | 132,0 ± 3,6 | 119,2 ± 3,0 | 563,2 ± 20,1 | 160,6 ± 5,5 | 166,3 ± 6,2 |
| exit-zero | 3,3 ± 0,3 | 3,2 ± 0,3 | 59,6 ± 1,6 | 2,5 ± 0,2 | 3,2 ± 0,2 |
| fibonacci | 170,0 ± 5,2 | 86,2 ± 1,8 | 412,5 ± 11,5 | 127,3 ± 5,1 | 128,0 ± 3,3 |
| graph-coloring | 245,1 ± 6,2 | 133,9 ± 2,8 | 1.409,1 ± 41,7 | 693,4 ± 16,4 | 689,5 ± 18,6 |
| grep | 79,8 ± 1,4 | 49,4 ± 1,3 | 292,5 ± 7,2 | 85,9 ± 1,5 | 88,8 ± 2,1 |
| json-reader | 361,3 ± 3,8 | 272,8 ± 3,6 | 606,3 ± 36,7 | 614,1 ± 21,4 | 617,2 ± 15,8 |
| life | 380,9 ± 4,7 | 139,4 ± 1,9 | 486,5 ± 10,6 | 435,9 ± 6,2 | 444,9 ± 29,0 |
| lzw | 444,4 ± 13,5 | 199,5 ± 5,4 | 1.565,2 ± 63,3 | 950,1 ± 28,5 | 950,0 ± 29,6 |
| matmul | 101,5 ± 3,3 | 38,6 ± 0,8 | 166,5 ± 12,8 | 63,4 ± 24,9 | 69,1 ± 4,6 |
| merge-sort | 263,1 ± 10,4 | 123,1 ± 3,9 | 614,6 ± 36,0 | 314,5 ± 23,3 | 310,1 ± 9,7 |
| parser-tables | 234,4 ± 14,7 | 157,8 ± 5,1 | 1.375,6 ± 78,6 | 795,3 ± 31,6 | 794,7 ± 24,0 |
| primes | 471,9 ± 11,8 | 264,3 ± 9,5 | 406,8 ± 22,3 | 293,6 ± 22,3 | 289,2 ± 12,9 |
| sat-solver | 1.144,6 ± 32,2 | 588,3 ± 13,4 | 2.186,4 ± 88,9 | 1.515,4 ± 41,4 | 1.498,0 ± 33,7 |
| search-tree | 523,0 ± 14,7 | 373,9 ± 13,1 | 753,9 ± 27,2 | 484,0 ± 16,2 | 492,5 ± 14,4 |
| spatial-index | 357,9 ± 11,7 | 279,9 ± 13,1 | 1.462,6 ± 69,5 | 792,2 ± 32,5 | 800,0 ± 40,4 |
| text-columns | 28,3 ± 0,8 | 20,3 ± 0,6 | 195,0 ± 4,8 | 55,0 ± 2,1 | 58,8 ± 1,6 |
| word-count | 143,0 ± 3,4 | 79,5 ± 1,7 | 622,4 ± 13,3 | 212,7 ± 7,1 | 216,4 ± 5,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 80e617f053e3. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 603,4 ± 8,0 | 171,5 ± 5,4 | não medido | 290,3 ± 6,4 | 328,7 ± 9,7 |
| calculator | 328,4 ± 11,4 | 297,6 ± 10,9 | não medido | 191,8 ± 7,4 | 232,7 ± 11,6 |
| crc32c | 4.657,3 ± 105,7 | 756,6 ± 8,3 | não medido | 3.054,3 ± 37,1 | 3.084,9 ± 38,3 |
| crc32c-raw | 852,1 ± 5,9 | 263,2 ± 1,3 | não medido | 275,5 ± 1,1 | 310,6 ± 2,0 |
| csv-sum | 305,8 ± 2,0 | 318,6 ± 2,5 | não medido | 164,3 ± 2,2 | 200,8 ± 2,9 |
| exit-zero | 34,1 ± 0,5 | 33,8 ± 0,5 | não medido | 32,3 ± 0,5 | 67,9 ± 0,7 |
| fibonacci | 182,7 ± 0,8 | 100,5 ± 0,9 | não medido | 147,4 ± 0,5 | 182,6 ± 0,9 |
| graph-coloring | 238,9 ± 2,4 | 152,1 ± 2,1 | não medido | 578,1 ± 12,7 | 614,2 ± 16,3 |
| grep | 100,1 ± 2,0 | 79,9 ± 1,4 | não medido | 100,9 ± 1,4 | 140,4 ± 4,2 |
| json-reader | 604,4 ± 4,1 | 515,0 ± 6,2 | não medido | 553,2 ± 11,3 | 586,6 ± 8,8 |
| life | 423,0 ± 7,0 | 174,1 ± 4,2 | não medido | 454,7 ± 7,1 | 497,3 ± 13,9 |
| lzw | 459,8 ± 34,2 | 236,9 ± 11,1 | não medido | 934,2 ± 52,3 | 960,7 ± 53,6 |
| matmul | 125,4 ± 3,9 | 69,8 ± 3,0 | não medido | 88,3 ± 4,2 | 129,7 ± 4,0 |
| merge-sort | 349,2 ± 9,1 | 231,5 ± 3,7 | não medido | 300,8 ± 4,7 | 338,3 ± 8,4 |
| parser-tables | 357,1 ± 12,7 | 305,0 ± 9,1 | não medido | 727,3 ± 25,6 | 773,8 ± 15,9 |
| primes | 493,7 ± 9,1 | 293,6 ± 12,1 | não medido | 304,7 ± 9,1 | 349,0 ± 8,2 |
| sat-solver | 1.106,8 ± 23,8 | 583,5 ± 13,9 | não medido | 1.398,8 ± 56,8 | 1.467,8 ± 39,5 |
| search-tree | 582,3 ± 26,1 | 489,6 ± 34,5 | não medido | 496,0 ± 27,1 | 522,7 ± 33,2 |
| spatial-index | 454,0 ± 19,8 | 360,6 ± 14,8 | não medido | 815,2 ± 42,9 | 855,8 ± 39,0 |
| text-columns | 80,6 ± 2,2 | 76,0 ± 2,5 | não medido | 78,9 ± 1,6 | 120,2 ± 2,8 |
| word-count | 185,9 ± 7,0 | 135,8 ± 3,1 | não medido | 272,2 ± 6,9 | 311,8 ± 7,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
