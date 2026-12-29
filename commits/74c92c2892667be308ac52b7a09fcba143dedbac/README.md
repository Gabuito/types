# Aprovado: 74c92c2

Validado no host da sessão em 2026-12-29T03:32:43.504Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 42 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 7653676: 2242 s |
| Comparação no Linux | ✅ passou | 2015 s |
| Comparação no Windows (Wine) | ✅ passou | 1385 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.406 | 53.744 | 23,8% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 47.922 | 64.840 | 35,3% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.350 | 20.096 | 62,7% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.354 | 20.048 | 62,3% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 48.223 | 64.496 | 33,7% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 118,00 | 37,2% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.353 | 15.056 | 21,9% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.435 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.353 | 15.184 | 22,9% |  |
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
| binary-heap | 441,1 ± 5,2 | 144,6 ± 2,3 | 1.384,4 ± 34,3 | 192,3 ± 2,6 | 195,7 ± 5,3 |
| bodies | 534,4 ± 1,1 | 132,8 ± 1,6 | 287,6 ± 3,9 | 138,3 ± 0,5 | 144,8 ± 1,0 |
| bodies-struct | 699,6 ± 5,6 | 135,9 ± 1,2 | 324,2 ± 6,1 | 152,5 ± 1,6 | 159,7 ± 1,7 |
| calculator | 104,9 ± 2,3 | 78,7 ± 1,9 | 345,5 ± 11,8 | 119,3 ± 2,3 | 126,1 ± 2,7 |
| crc32c | 4.633,9 ± 4,9 | 735,1 ± 1,3 | 2.869,6 ± 5,0 | 824,6 ± 2,4 | 826,6 ± 1,6 |
| crc32c-raw | 749,0 ± 3,5 | 224,7 ± 0,6 | 433,7 ± 1,9 | 241,3 ± 0,6 | 243,1 ± 1,2 |
| csv-sum | 114,4 ± 0,5 | 102,6 ± 0,4 | 473,4 ± 5,3 | 134,6 ± 1,6 | 141,5 ± 1,9 |
| exit-zero | 3,1 ± 0,1 | 2,9 ± 0,1 | 57,8 ± 1,4 | 2,3 ± 0,1 | 3,8 ± 0,1 |
| fibonacci | 139,5 ± 0,6 | 72,2 ± 0,3 | 340,0 ± 2,1 | 128,0 ± 0,5 | 129,7 ± 0,4 |
| graph-coloring | 213,2 ± 2,6 | 119,4 ± 1,2 | 1.228,2 ± 21,2 | 383,2 ± 7,6 | 399,9 ± 7,0 |
| grep | 69,5 ± 0,7 | 43,5 ± 0,6 | 260,3 ± 4,7 | 70,3 ± 0,9 | 73,2 ± 0,8 |
| json-reader | 327,3 ± 9,6 | 250,6 ± 7,5 | 552,9 ± 21,2 | 450,1 ± 16,9 | 453,6 ± 15,1 |
| life | 342,9 ± 5,8 | 122,3 ± 1,6 | 458,8 ± 13,4 | 165,3 ± 2,6 | 169,5 ± 3,3 |
| lzw | 374,0 ± 4,8 | 172,5 ± 2,9 | 1.360,4 ± 21,4 | 670,9 ± 8,9 | 677,9 ± 9,0 |
| matmul | 81,1 ± 0,5 | 33,2 ± 0,3 | 130,7 ± 1,5 | 35,1 ± 0,3 | 38,0 ± 0,2 |
| matmul-f32 | 2.315,1 ± 28,2 | 171,1 ± 7,8 | 3.194,0 ± 20,0 | 647,4 ± 4,0 | 650,5 ± 4,3 |
| merge-sort | 225,8 ± 0,7 | 107,3 ± 0,6 | 541,5 ± 8,3 | 229,8 ± 2,4 | 231,5 ± 3,2 |
| parser-tables | 210,2 ± 1,7 | 146,7 ± 1,7 | 1.070,1 ± 14,7 | 475,4 ± 7,8 | 503,8 ± 7,1 |
| particles | 499,4 ± 0,7 | 133,5 ± 0,5 | 909,5 ± 48,9 | 165,5 ± 0,7 | 171,1 ± 0,5 |
| primes | 360,6 ± 23,7 | 198,0 ± 9,9 | 320,3 ± 9,4 | 206,7 ± 4,3 | 207,3 ± 6,3 |
| sat-solver | 1.013,7 ± 1,6 | 519,3 ± 1,1 | 1.709,3 ± 7,0 | 1.109,4 ± 5,5 | 1.125,3 ± 5,2 |
| search-tree | 471,2 ± 8,2 | 334,6 ± 10,2 | 692,7 ± 16,3 | 441,9 ± 11,7 | 442,0 ± 12,6 |
| spatial-index | 327,5 ± 3,1 | 257,7 ± 5,4 | 1.268,0 ± 21,7 | 620,1 ± 20,9 | 638,5 ± 13,3 |
| text-columns | 24,3 ± 0,2 | 17,8 ± 0,2 | 169,1 ± 2,0 | 42,3 ± 0,8 | 45,5 ± 0,5 |
| word-count | 140,2 ± 0,6 | 78,6 ± 0,4 | 656,5 ± 6,3 | 196,3 ± 2,3 | 200,9 ± 3,6 |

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
| binary-heap | 447,3 ± 3,6 | 175,3 ± 2,6 | não medido | 218,4 ± 2,3 | 260,0 ± 3,2 |
| bodies | 570,2 ± 6,5 | 163,6 ± 1,6 | não medido | 175,8 ± 1,9 | 218,9 ± 1,8 |
| bodies-struct | 730,1 ± 9,6 | 166,2 ± 1,7 | não medido | 183,4 ± 1,7 | 226,5 ± 2,2 |
| calculator | 298,9 ± 2,6 | 274,1 ± 1,3 | não medido | 148,8 ± 1,6 | 193,0 ± 1,8 |
| crc32c | 4.667,1 ± 9,9 | 767,2 ± 1,7 | não medido | 758,9 ± 3,6 | 799,5 ± 3,7 |
| crc32c-raw | 874,2 ± 1,8 | 275,7 ± 1,0 | não medido | 270,7 ± 1,2 | 310,4 ± 1,1 |
| csv-sum | 305,9 ± 2,1 | 320,4 ± 1,9 | não medido | 166,6 ± 2,1 | 209,7 ± 2,2 |
| exit-zero | 38,8 ± 4,5 | 36,6 ± 3,6 | não medido | 37,0 ± 3,2 | 82,3 ± 8,4 |
| fibonacci | 183,9 ± 0,6 | 101,5 ± 0,5 | não medido | 158,3 ± 0,9 | 197,5 ± 1,3 |
| graph-coloring | 244,7 ± 5,5 | 154,3 ± 1,9 | não medido | 410,9 ± 7,9 | 464,1 ± 11,6 |
| grep | 101,4 ± 0,7 | 81,7 ± 0,4 | não medido | 99,3 ± 1,1 | 138,5 ± 1,2 |
| json-reader | 623,5 ± 5,7 | 532,3 ± 5,8 | não medido | 444,8 ± 13,6 | 493,7 ± 13,4 |
| life | 384,0 ± 0,8 | 152,6 ± 0,3 | não medido | 190,5 ± 0,7 | 230,9 ± 0,9 |
| lzw | 434,2 ± 10,5 | 227,0 ± 3,4 | não medido | 718,8 ± 14,7 | 766,7 ± 19,2 |
| matmul | 112,8 ± 1,3 | 65,6 ± 0,6 | não medido | 66,5 ± 0,5 | 107,5 ± 0,7 |
| matmul-f32 | 2.395,6 ± 19,2 | 207,9 ± 9,9 | não medido | 532,1 ± 7,5 | 574,5 ± 8,6 |
| merge-sort | 341,3 ± 4,1 | 225,3 ± 1,1 | não medido | 262,9 ± 2,9 | 302,4 ± 3,9 |
| parser-tables | 388,0 ± 6,3 | 339,2 ± 9,1 | não medido | 561,0 ± 19,0 | 635,6 ± 20,0 |
| particles | 515,3 ± 8,0 | 169,8 ± 4,2 | não medido | 201,6 ± 5,8 | 249,7 ± 7,0 |
| primes | 489,1 ± 14,8 | 282,3 ± 10,4 | não medido | 288,0 ± 6,8 | 325,5 ± 8,2 |
| sat-solver | 1.076,2 ± 10,8 | 561,6 ± 8,3 | não medido | 1.205,4 ± 23,0 | 1.258,5 ± 24,4 |
| search-tree | 578,4 ± 27,5 | 479,6 ± 28,2 | não medido | 489,3 ± 34,1 | 518,7 ± 26,7 |
| spatial-index | 420,0 ± 15,8 | 336,4 ± 18,3 | não medido | 643,9 ± 50,7 | 683,2 ± 48,6 |
| text-columns | 79,6 ± 0,8 | 73,5 ± 0,4 | não medido | 72,2 ± 0,9 | 111,7 ± 1,5 |
| word-count | 165,7 ± 0,5 | 121,5 ± 0,5 | não medido | 217,9 ± 1,7 | 257,1 ± 1,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
