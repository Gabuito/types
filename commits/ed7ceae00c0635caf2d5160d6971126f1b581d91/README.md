# Aprovado: ed7ceae

Validado no host da sessão em 2026-12-29T04:53:54.643Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 3 s |
| Testes das ferramentas | ✅ passou | 51 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 15564010: 1760 s |
| Comparação no Linux | ✅ passou | 1372 s |
| Comparação no Windows (Wine) | ✅ passou | 976 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.406 | 53.744 | 23,8% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 47.922 | 64.840 | 35,3% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.350 | 20.096 | 62,7% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.354 | 20.048 | 62,3% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 48.223 | 64.496 | 33,7% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 118,00 | 37,2% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.353 | 15.064 | 21,9% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,88 | 1,41 | 61,3% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.435 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.353 | 15.192 | 23,0% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 41.638 | 71.232 | 71,1% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.180 | 35.008 | 39,0% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.259 | 72.040 | 32,8% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 33.824 | 61,9% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 50.256 | 69,8% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 19.856 | 60,8% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.754 | 29.256 | 41,0% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 124.216 | 81,5% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.350 | 15.616 | 26,4% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 60.456 | 60,0% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 34.984 | 68,3% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 63.877 | 95.568 | 49,6% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 35.072 | 38,0% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.282 | 39.360 | 55,7% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 37.888 | 52.802 | 39,4% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 41.472 | 62.338 | 50,3% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.704 | 15.884 | 82,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.704 | 15.884 | 82,5% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 45.568 | 62.770 | 37,8% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.168 | 14.412 | 101,1% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 14.452 | 101,6% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 72.170 | 98,5% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 18.944 | 34.580 | 82,5% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 50.176 | 69.774 | 39,1% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 17.920 | 34.190 | 90,8% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 48.560 | 93,6% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 17.838 | 83,4% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 15.872 | 30.484 | 92,1% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 121.462 | 88,3% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.192 | 15.234 | 86,0% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 34.816 | 58.708 | 68,6% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 17.920 | 34.240 | 91,1% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 57.856 | 94.628 | 63,6% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 18.944 | 34.580 | 82,5% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 20.992 | 37.178 | 77,1% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 91 de 91 verificações da Types passaram

Compilador: types com SHA-256 b7e1833a5a8f. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 257,5 ± 1,0 | 115,5 ± 0,7 | 794,6 ± 123,8 | 146,7 ± 0,7 | 149,2 ± 1,1 |
| bodies | 326,7 ± 0,3 | 84,0 ± 0,3 | 177,4 ± 1,0 | 89,3 ± 0,1 | 94,3 ± 0,2 |
| bodies-struct | 424,0 ± 0,4 | 90,1 ± 0,4 | 199,1 ± 1,0 | 99,1 ± 0,1 | 104,5 ± 0,2 |
| calculator | 72,9 ± 0,5 | 56,7 ± 0,2 | 209,2 ± 1,2 | 81,8 ± 0,4 | 87,8 ± 0,4 |
| crc32c | 3.184,1 ± 44,4 | 692,8 ± 7,4 | 2.411,1 ± 38,2 | 608,1 ± 9,2 | 610,9 ± 8,8 |
| crc32c-raw | 221,7 ± 4,0 | 182,9 ± 2,8 | 329,6 ± 4,2 | 179,4 ± 3,3 | 181,5 ± 3,0 |
| csv-sum | 78,1 ± 1,2 | 73,9 ± 1,3 | 343,3 ± 5,8 | 101,7 ± 2,1 | 107,5 ± 1,6 |
| exit-zero | 2,0 ± 0,1 | 2,0 ± 0,0 | 41,4 ± 0,9 | 1,9 ± 0,0 | 2,9 ± 0,1 |
| fibonacci | 117,1 ± 0,8 | 58,0 ± 0,6 | 249,6 ± 2,4 | 103,3 ± 0,4 | 105,0 ± 0,9 |
| graph-coloring | 146,2 ± 0,8 | 90,7 ± 0,5 | 792,5 ± 15,9 | 254,5 ± 1,6 | 265,7 ± 1,8 |
| grep | 50,4 ± 0,2 | 33,4 ± 0,1 | 187,6 ± 1,2 | 53,1 ± 0,4 | 55,1 ± 0,4 |
| json-reader | 216,3 ± 1,4 | 163,9 ± 2,0 | 338,6 ± 4,7 | 327,5 ± 6,0 | 331,5 ± 3,7 |
| life | 191,9 ± 0,4 | 96,6 ± 0,4 | 351,9 ± 2,9 | 136,4 ± 0,3 | 139,1 ± 0,5 |
| lzw | 215,0 ± 1,6 | 142,0 ± 1,2 | 1.047,9 ± 7,5 | 488,9 ± 2,8 | 492,4 ± 4,5 |
| matmul | 60,3 ± 0,2 | 15,9 ± 0,1 | 97,1 ± 0,9 | 16,1 ± 0,1 | 18,5 ± 0,1 |
| matmul-f32 | 1.468,8 ± 5,6 | 153,2 ± 3,3 | 2.185,8 ± 14,7 | 380,4 ± 3,5 | 381,8 ± 3,7 |
| merge-sort | 162,9 ± 1,5 | 94,1 ± 1,0 | 416,7 ± 6,3 | 167,6 ± 1,0 | 168,8 ± 1,2 |
| parser-tables | 143,4 ± 0,8 | 108,0 ± 1,0 | 705,3 ± 10,3 | 324,8 ± 3,3 | 344,8 ± 4,4 |
| particles | 263,7 ± 0,8 | 103,0 ± 0,6 | 473,3 ± 3,9 | 116,9 ± 0,5 | 121,1 ± 0,8 |
| primes | 144,0 ± 1,2 | 95,0 ± 1,5 | 176,4 ± 1,9 | 101,5 ± 2,1 | 103,6 ± 1,1 |
| sat-solver | 646,1 ± 4,6 | 417,5 ± 5,6 | 1.234,7 ± 13,0 | 780,4 ± 10,5 | 789,4 ± 6,7 |
| search-tree | 228,2 ± 8,0 | 248,4 ± 7,0 | 482,0 ± 18,9 | 271,4 ± 16,9 | 273,9 ± 11,8 |
| spatial-index | 212,9 ± 1,7 | 185,3 ± 1,4 | 734,1 ± 14,6 | 356,7 ± 7,8 | 369,0 ± 5,6 |
| text-columns | 18,1 ± 0,2 | 13,2 ± 0,1 | 115,9 ± 0,7 | 32,2 ± 0,3 | 35,2 ± 0,4 |
| word-count | 106,4 ± 0,5 | 64,9 ± 0,3 | 537,7 ± 3,7 | 160,0 ± 1,9 | 162,6 ± 1,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 91 de 91 verificações da Types passaram

Compilador: types com SHA-256 ac1ac1d370e5. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 277,9 ± 1,7 | 138,9 ± 0,6 | não medido | 169,8 ± 0,7 | 200,8 ± 1,3 |
| bodies | 347,2 ± 0,5 | 107,8 ± 0,5 | não medido | 113,1 ± 0,4 | 147,3 ± 0,7 |
| bodies-struct | 443,5 ± 5,8 | 112,6 ± 1,6 | não medido | 121,6 ± 1,8 | 155,4 ± 2,1 |
| calculator | 208,6 ± 0,4 | 199,6 ± 0,6 | não medido | 105,6 ± 0,4 | 140,7 ± 1,0 |
| crc32c | 3.361,4 ± 10,6 | 704,0 ± 2,2 | não medido | 643,0 ± 0,8 | 673,9 ± 1,1 |
| crc32c-raw | 275,4 ± 1,6 | 208,3 ± 0,9 | não medido | 205,1 ± 1,1 | 235,3 ± 1,0 |
| csv-sum | 222,0 ± 0,7 | 223,7 ± 0,5 | não medido | 125,2 ± 1,2 | 158,4 ± 1,5 |
| exit-zero | 25,6 ± 0,2 | 25,7 ± 0,3 | não medido | 24,5 ± 0,3 | 53,8 ± 0,5 |
| fibonacci | 117,0 ± 0,7 | 73,6 ± 0,4 | não medido | 125,9 ± 0,9 | 155,2 ± 0,7 |
| graph-coloring | 173,6 ± 0,9 | 116,0 ± 0,7 | não medido | 283,0 ± 1,1 | 323,4 ± 1,2 |
| grep | 76,8 ± 0,6 | 66,0 ± 0,5 | não medido | 76,6 ± 0,6 | 106,7 ± 0,7 |
| json-reader | 450,1 ± 8,2 | 391,6 ± 7,9 | não medido | 373,4 ± 32,1 | 407,3 ± 25,0 |
| life | 236,6 ± 1,5 | 125,4 ± 0,8 | não medido | 164,1 ± 1,1 | 199,9 ± 1,4 |
| lzw | 277,6 ± 2,7 | 200,0 ± 2,2 | não medido | 562,5 ± 7,0 | 593,4 ± 8,8 |
| matmul | 86,0 ± 0,5 | 41,2 ± 0,4 | não medido | 40,9 ± 0,3 | 73,6 ± 0,6 |
| matmul-f32 | 1.514,8 ± 5,4 | 186,7 ± 2,9 | não medido | 403,8 ± 2,8 | 441,2 ± 4,7 |
| merge-sort | 241,2 ± 1,9 | 181,1 ± 0,9 | não medido | 206,2 ± 2,2 | 238,2 ± 2,6 |
| parser-tables | 279,5 ± 1,8 | 247,7 ± 1,7 | não medido | 414,6 ± 4,5 | 464,6 ± 6,6 |
| particles | 292,3 ± 2,0 | 131,8 ± 1,0 | não medido | 145,8 ± 0,9 | 180,9 ± 1,3 |
| primes | 183,2 ± 2,5 | 130,0 ± 2,7 | não medido | 134,2 ± 2,7 | 167,3 ± 2,9 |
| sat-solver | 680,7 ± 3,7 | 435,6 ± 2,0 | não medido | 827,3 ± 8,2 | 867,1 ± 10,6 |
| search-tree | 343,9 ± 8,5 | 402,1 ± 7,7 | não medido | 354,3 ± 6,1 | 394,6 ± 8,1 |
| spatial-index | 264,3 ± 2,6 | 243,0 ± 3,4 | não medido | 375,7 ± 11,5 | 414,9 ± 9,5 |
| text-columns | 57,5 ± 0,3 | 52,1 ± 0,3 | não medido | 55,6 ± 0,3 | 86,2 ± 0,3 |
| word-count | 129,1 ± 0,5 | 89,7 ± 0,4 | não medido | 180,5 ± 3,1 | 210,9 ± 4,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
