# Aprovado: 53cf32a

Validado no host da sessão em 2026-12-29T14:57:45.916Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 47 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 5492530: 2551 s |
| Comparação no Linux | ✅ passou | 2149 s |
| Comparação no Windows (Wine) | ✅ passou | 1414 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.406 | 53.800 | 23,9% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 47.922 | 64.896 | 35,4% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.350 | 20.144 | 63,1% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.354 | 20.096 | 62,7% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 48.223 | 64.544 | 33,8% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 118,00 | 37,2% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.353 | 15.120 | 22,4% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.435 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.353 | 15.240 | 23,4% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 41.638 | 76.952 | 84,8% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.180 | 35.064 | 39,3% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.259 | 72.088 | 32,9% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 33.872 | 62,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 51.368 | 73,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 19.904 | 61,2% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.754 | 29.304 | 41,2% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 125.872 | 83,9% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.350 | 15.664 | 26,8% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 61.832 | 63,7% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 35.032 | 68,5% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 63.877 | 96.840 | 51,6% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 35.128 | 38,2% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.282 | 39.408 | 55,9% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 37.888 | 52.856 | 39,5% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 41.472 | 62.392 | 50,4% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.704 | 15.938 | 83,1% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.704 | 15.938 | 83,1% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 45.568 | 62.824 | 37,9% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.168 | 14.466 | 101,8% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 14.506 | 102,4% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 74.484 | 104,9% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 18.944 | 34.634 | 82,8% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 50.176 | 70.340 | 40,2% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 17.920 | 34.244 | 91,1% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 50.362 | 100,7% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 17.892 | 83,9% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 15.872 | 30.538 | 92,4% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 124.288 | 92,7% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.192 | 15.800 | 92,9% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 34.816 | 63.582 | 82,6% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 17.920 | 34.294 | 91,4% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 57.856 | 97.966 | 69,3% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 18.944 | 34.634 | 82,8% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 20.992 | 37.232 | 77,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 91 de 91 verificações da Types passaram

Compilador: types com SHA-256 3b935c078a74. Referências em C e TypeScript: 81 de 81 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| binary-heap/build | ✅ passou |  |
| binary-heap/gc-stress | ✅ passou |  |
| binary-heap/run | ✅ passou |  |
| bodies/build | ✅ passou |  |
| bodies/gc-stress | ✅ passou |  |
| bodies/run | ✅ passou |  |
| bodies-struct/build | ✅ passou |  |
| bodies-struct/run | ✅ passou |  |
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
| matmul-f32/build | ✅ passou |  |
| matmul-f32/memory | ✅ passou |  |
| matmul-f32/alloc-failure | ✅ passou |  |
| matmul-f32/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
| particles/build | ✅ passou |  |
| particles/gc-stress | ✅ passou |  |
| particles/run | ✅ passou |  |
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
| binary-heap | 433,6 ± 6,6 | 142,7 ± 1,6 | 1.249,5 ± 42,2 | 189,6 ± 2,9 | 192,3 ± 3,7 |
| bodies | 538,9 ± 3,9 | 132,8 ± 1,6 | 285,2 ± 3,9 | 139,5 ± 1,7 | 145,2 ± 1,4 |
| bodies-struct | 697,1 ± 4,0 | 134,3 ± 1,3 | 316,5 ± 4,6 | 151,6 ± 1,2 | 158,2 ± 1,3 |
| calculator | 104,5 ± 0,9 | 77,8 ± 0,5 | 338,5 ± 5,7 | 116,4 ± 0,9 | 124,0 ± 1,0 |
| crc32c | 4.759,9 ± 90,5 | 750,9 ± 16,2 | 2.937,5 ± 67,1 | 843,3 ± 18,6 | 847,9 ± 13,1 |
| crc32c-raw | 770,3 ± 10,5 | 230,7 ± 3,0 | 450,1 ± 12,0 | 247,1 ± 4,8 | 249,3 ± 3,0 |
| csv-sum | 116,5 ± 1,4 | 104,0 ± 1,4 | 490,4 ± 10,1 | 138,0 ± 3,8 | 145,2 ± 3,2 |
| exit-zero | 2,9 ± 0,2 | 3,0 ± 0,2 | 58,8 ± 1,1 | 2,2 ± 0,1 | 3,7 ± 0,1 |
| fibonacci | 142,5 ± 2,1 | 73,5 ± 2,2 | 350,8 ± 7,2 | 130,3 ± 1,9 | 132,3 ± 2,5 |
| graph-coloring | 225,7 ± 12,7 | 126,7 ± 5,0 | 1.308,4 ± 66,7 | 411,2 ± 27,7 | 418,3 ± 26,0 |
| grep | 75,8 ± 2,1 | 46,9 ± 1,3 | 296,8 ± 7,2 | 76,5 ± 1,7 | 80,1 ± 2,9 |
| json-reader | 354,1 ± 7,3 | 272,7 ± 7,8 | 638,5 ± 27,7 | 468,2 ± 10,1 | 477,5 ± 16,1 |
| life | 358,6 ± 4,9 | 128,7 ± 1,5 | 476,2 ± 8,5 | 174,1 ± 1,8 | 177,5 ± 2,6 |
| lzw | 415,3 ± 9,9 | 190,6 ± 2,7 | 1.529,0 ± 36,7 | 727,5 ± 13,7 | 734,2 ± 14,1 |
| matmul | 92,4 ± 2,4 | 37,5 ± 0,9 | 154,4 ± 2,7 | 39,1 ± 0,9 | 42,5 ± 1,0 |
| matmul-f32 | 2.540,4 ± 58,4 | 189,0 ± 6,8 | 3.573,2 ± 123,4 | 718,5 ± 28,8 | 727,3 ± 23,2 |
| merge-sort | 233,1 ± 7,2 | 109,5 ± 3,8 | 558,9 ± 20,9 | 234,5 ± 8,2 | 241,6 ± 7,2 |
| parser-tables | 216,7 ± 3,3 | 151,5 ± 2,7 | 1.137,9 ± 32,9 | 493,8 ± 11,9 | 520,6 ± 11,1 |
| particles | 547,6 ± 7,3 | 147,1 ± 3,0 | 1.220,1 ± 46,4 | 185,3 ± 42,5 | 189,5 ± 3,5 |
| primes | 486,7 ± 17,0 | 258,1 ± 13,6 | 387,8 ± 17,3 | 263,1 ± 13,8 | 264,0 ± 15,3 |
| sat-solver | 1.088,4 ± 21,8 | 555,0 ± 11,1 | 1.995,7 ± 81,2 | 1.215,2 ± 22,3 | 1.226,8 ± 27,3 |
| search-tree | 460,1 ± 13,0 | 327,2 ± 8,5 | 680,2 ± 23,1 | 422,4 ± 14,6 | 425,2 ± 9,7 |
| spatial-index | 327,5 ± 5,8 | 248,0 ± 8,9 | 1.227,0 ± 36,8 | 589,2 ± 18,7 | 613,2 ± 24,3 |
| text-columns | 24,7 ± 0,3 | 18,1 ± 0,5 | 171,6 ± 4,8 | 42,9 ± 1,2 | 46,1 ± 1,5 |
| word-count | 141,4 ± 1,1 | 78,9 ± 0,6 | 663,7 ± 8,7 | 195,3 ± 2,9 | 200,6 ± 2,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 91 de 91 verificações da Types passaram

Compilador: types com SHA-256 9c298e731b83. Referências em C e TypeScript: 54 de 54 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| binary-heap/build | ✅ passou |  |
| binary-heap/gc-stress | ✅ passou |  |
| binary-heap/run | ✅ passou |  |
| bodies/build | ✅ passou |  |
| bodies/gc-stress | ✅ passou |  |
| bodies/run | ✅ passou |  |
| bodies-struct/build | ✅ passou |  |
| bodies-struct/run | ✅ passou |  |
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
| matmul-f32/build | ✅ passou |  |
| matmul-f32/memory | ✅ passou |  |
| matmul-f32/alloc-failure | ✅ passou |  |
| matmul-f32/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
| particles/build | ✅ passou |  |
| particles/gc-stress | ✅ passou |  |
| particles/run | ✅ passou |  |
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
| binary-heap | 440,1 ± 6,6 | 174,4 ± 1,3 | não medido | 216,9 ± 2,2 | 255,8 ± 2,0 |
| bodies | 565,5 ± 0,8 | 161,4 ± 0,8 | não medido | 174,9 ± 1,7 | 216,3 ± 2,1 |
| bodies-struct | 722,3 ± 3,3 | 164,3 ± 0,6 | não medido | 181,5 ± 0,7 | 225,6 ± 1,5 |
| calculator | 307,5 ± 7,3 | 283,6 ± 5,8 | não medido | 148,0 ± 4,2 | 193,8 ± 6,4 |
| crc32c | 4.890,5 ± 74,5 | 809,3 ± 11,2 | não medido | 801,7 ± 10,8 | 847,3 ± 12,2 |
| crc32c-raw | 875,1 ± 7,8 | 278,0 ± 3,4 | não medido | 272,0 ± 2,5 | 311,2 ± 3,4 |
| csv-sum | 316,2 ± 9,1 | 331,7 ± 6,5 | não medido | 169,0 ± 5,2 | 211,0 ± 7,3 |
| exit-zero | 40,0 ± 1,9 | 39,3 ± 1,9 | não medido | 39,1 ± 1,5 | 84,0 ± 3,1 |
| fibonacci | 188,9 ± 4,1 | 104,2 ± 2,5 | não medido | 164,2 ± 3,1 | 202,8 ± 4,1 |
| graph-coloring | 247,4 ± 5,9 | 157,1 ± 3,1 | não medido | 417,0 ± 16,7 | 473,7 ± 21,1 |
| grep | 104,5 ± 4,1 | 84,8 ± 3,7 | não medido | 104,1 ± 3,9 | 145,2 ± 6,3 |
| json-reader | 661,9 ± 11,4 | 562,8 ± 11,7 | não medido | 466,3 ± 12,1 | 513,4 ± 17,0 |
| life | 387,0 ± 3,4 | 153,7 ± 2,1 | não medido | 191,9 ± 2,1 | 232,4 ± 2,6 |
| lzw | 435,7 ± 25,9 | 236,8 ± 11,4 | não medido | 754,3 ± 32,8 | 791,3 ± 31,3 |
| matmul | 114,1 ± 3,3 | 66,0 ± 1,3 | não medido | 67,1 ± 1,5 | 109,0 ± 1,8 |
| matmul-f32 | 2.505,7 ± 37,4 | 227,4 ± 11,9 | não medido | 585,0 ± 13,8 | 632,4 ± 13,0 |
| merge-sort | 347,4 ± 9,4 | 232,6 ± 7,5 | não medido | 267,3 ± 6,6 | 302,6 ± 7,4 |
| parser-tables | 365,7 ± 9,9 | 320,2 ± 7,1 | não medido | 502,0 ± 7,5 | 568,5 ± 14,7 |
| particles | 503,8 ± 7,1 | 166,5 ± 3,4 | não medido | 197,3 ± 5,3 | 243,0 ± 7,7 |
| primes | 476,1 ± 19,3 | 272,4 ± 16,5 | não medido | 273,7 ± 13,3 | 319,6 ± 13,6 |
| sat-solver | 1.113,3 ± 24,8 | 578,6 ± 11,4 | não medido | 1.243,9 ± 24,0 | 1.311,7 ± 48,0 |
| search-tree | 558,3 ± 17,7 | 470,4 ± 15,5 | não medido | 466,1 ± 19,1 | 512,8 ± 21,9 |
| spatial-index | 414,9 ± 6,0 | 324,3 ± 4,5 | não medido | 623,9 ± 21,9 | 667,4 ± 29,3 |
| text-columns | 83,5 ± 4,4 | 79,6 ± 2,9 | não medido | 79,1 ± 4,3 | 125,2 ± 7,6 |
| word-count | 168,5 ± 2,3 | 124,0 ± 2,0 | não medido | 230,4 ± 4,1 | 270,2 ± 6,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
