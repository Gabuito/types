# Aprovado: 98f765f

Validado no host da sessão em 2026-12-28T23:51:44.118Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 46 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 10024805: 2273 s |
| Comparação no Linux | ✅ passou | 1902 s |
| Comparação no Windows (Wine) | ✅ passou | 1301 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.406 | 53.744 | 23,8% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 47.922 | 64.832 | 35,3% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.350 | 20.096 | 62,7% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.354 | 15.952 | 29,1% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 48.223 | 64.488 | 33,7% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 118,00 | 37,2% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.353 | 15.056 | 21,9% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.435 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.353 | 15.184 | 22,9% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 41.638 | 71.232 | 71,1% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.180 | 35.008 | 39,0% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.259 | 72.032 | 32,8% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 33.824 | 61,9% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 50.256 | 69,8% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 19.856 | 60,8% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.754 | 29.256 | 41,0% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 120.112 | 75,5% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.350 | 15.608 | 26,4% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 60.448 | 60,0% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 34.976 | 68,3% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 63.877 | 95.552 | 49,6% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 35.064 | 38,0% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.282 | 35.264 | 39,5% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 37.888 | 52.802 | 39,4% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 41.472 | 62.338 | 50,3% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.704 | 15.884 | 82,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.704 | 15.884 | 82,5% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 45.568 | 62.258 | 36,6% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.168 | 13.900 | 93,9% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 14.452 | 101,6% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 71.146 | 95,7% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 18.944 | 34.580 | 82,5% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 50.176 | 69.774 | 39,1% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 17.920 | 33.678 | 87,9% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 48.048 | 91,5% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 17.838 | 83,4% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 15.872 | 30.484 | 92,1% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 119.926 | 85,9% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.192 | 15.234 | 86,0% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 34.816 | 57.684 | 65,7% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 17.920 | 34.240 | 91,1% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 57.856 | 93.604 | 61,8% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 18.944 | 34.580 | 82,5% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 20.992 | 36.666 | 74,7% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 91 de 91 verificações da Types passaram

Compilador: types com SHA-256 8c62aa877c6a. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 424,1 ± 4,9 | 140,6 ± 0,8 | 1.189,5 ± 21,0 | 193,8 ± 1,5 | 196,4 ± 1,6 |
| bodies | 533,1 ± 0,6 | 130,7 ± 0,5 | 280,1 ± 2,9 | 138,0 ± 1,0 | 143,6 ± 0,5 |
| bodies-struct | 690,7 ± 1,0 | 133,0 ± 1,4 | 308,4 ± 3,0 | 150,1 ± 0,3 | 156,4 ± 0,3 |
| calculator | 103,1 ± 0,4 | 77,2 ± 0,2 | 318,6 ± 3,9 | 114,2 ± 0,9 | 121,0 ± 1,0 |
| crc32c | 4.631,1 ± 4,0 | 733,3 ± 1,0 | 2.863,1 ± 4,3 | 725,6 ± 1,4 | 727,8 ± 1,3 |
| crc32c-raw | 743,2 ± 1,9 | 221,3 ± 0,7 | 425,5 ± 2,1 | 237,5 ± 0,5 | 239,5 ± 0,7 |
| csv-sum | 113,8 ± 0,6 | 101,9 ± 0,4 | 467,6 ± 5,6 | 135,2 ± 1,1 | 142,1 ± 1,4 |
| exit-zero | 2,8 ± 0,2 | 2,7 ± 0,1 | 56,4 ± 1,4 | 2,1 ± 0,1 | 3,5 ± 0,1 |
| fibonacci | 139,1 ± 0,6 | 71,9 ± 0,2 | 337,0 ± 1,5 | 119,2 ± 0,2 | 121,1 ± 0,2 |
| graph-coloring | 208,4 ± 1,1 | 116,1 ± 0,7 | 1.162,3 ± 15,7 | 360,3 ± 5,8 | 375,4 ± 3,8 |
| grep | 68,0 ± 0,3 | 42,8 ± 0,4 | 247,7 ± 2,8 | 65,0 ± 0,5 | 67,8 ± 0,6 |
| json-reader | 308,9 ± 1,9 | 235,4 ± 1,0 | 493,1 ± 5,8 | 384,6 ± 5,8 | 393,0 ± 5,1 |
| life | 334,2 ± 0,3 | 118,9 ± 0,7 | 421,0 ± 1,5 | 170,5 ± 0,4 | 174,2 ± 0,4 |
| lzw | 359,2 ± 4,8 | 169,0 ± 1,9 | 1.298,5 ± 15,3 | 639,0 ± 5,3 | 648,3 ± 5,8 |
| matmul | 80,9 ± 0,6 | 33,2 ± 0,3 | 127,6 ± 0,8 | 34,5 ± 0,2 | 37,4 ± 0,2 |
| matmul-f32 | 2.281,2 ± 6,0 | 170,2 ± 6,0 | 3.172,0 ± 5,8 | 494,3 ± 1,1 | 498,5 ± 1,3 |
| merge-sort | 224,2 ± 0,9 | 105,8 ± 0,5 | 510,5 ± 10,7 | 222,4 ± 3,3 | 224,6 ± 3,6 |
| parser-tables | 206,2 ± 1,1 | 144,1 ± 1,1 | 1.029,9 ± 10,4 | 446,8 ± 6,2 | 470,9 ± 7,7 |
| particles | 498,2 ± 1,0 | 133,0 ± 0,5 | 691,1 ± 46,7 | 162,6 ± 0,6 | 168,2 ± 0,5 |
| primes | 246,3 ± 20,9 | 138,1 ± 14,5 | 258,8 ± 9,6 | 147,7 ± 14,5 | 151,1 ± 15,3 |
| sat-solver | 1.012,1 ± 1,2 | 518,2 ± 0,8 | 1.670,2 ± 10,0 | 1.104,6 ± 4,3 | 1.111,9 ± 2,7 |
| search-tree | 410,7 ± 6,9 | 281,1 ± 8,2 | 571,2 ± 12,6 | 344,1 ± 15,5 | 351,9 ± 15,5 |
| spatial-index | 309,9 ± 4,9 | 229,9 ± 6,0 | 1.044,8 ± 74,1 | 501,1 ± 29,7 | 518,3 ± 33,6 |
| text-columns | 24,1 ± 0,2 | 17,6 ± 0,2 | 162,9 ± 2,8 | 39,6 ± 0,3 | 42,9 ± 0,5 |
| word-count | 139,3 ± 0,5 | 77,9 ± 0,3 | 636,1 ± 4,1 | 184,2 ± 1,9 | 189,3 ± 2,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 91 de 91 verificações da Types passaram

Compilador: types com SHA-256 19160166ffdb. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 433,1 ± 5,0 | 172,2 ± 1,0 | não medido | 219,8 ± 1,9 | 259,4 ± 1,4 |
| bodies | 565,1 ± 1,3 | 161,0 ± 0,6 | não medido | 174,9 ± 1,3 | 216,0 ± 2,2 |
| bodies-struct | 720,8 ± 1,0 | 163,7 ± 0,7 | não medido | 181,2 ± 0,8 | 224,3 ± 1,2 |
| calculator | 297,3 ± 1,0 | 272,1 ± 1,0 | não medido | 143,0 ± 2,2 | 186,7 ± 1,9 |
| crc32c | 4.658,0 ± 11,2 | 763,4 ± 1,3 | não medido | 755,8 ± 2,9 | 793,6 ± 2,7 |
| crc32c-raw | 866,7 ± 3,0 | 272,2 ± 1,0 | não medido | 267,9 ± 1,0 | 306,2 ± 1,4 |
| csv-sum | 303,5 ± 0,9 | 320,4 ± 1,6 | não medido | 163,2 ± 1,7 | 205,5 ± 1,7 |
| exit-zero | 34,1 ± 0,4 | 34,0 ± 0,4 | não medido | 32,5 ± 0,3 | 70,9 ± 0,7 |
| fibonacci | 183,0 ± 0,4 | 101,1 ± 0,6 | não medido | 157,7 ± 0,9 | 196,6 ± 1,0 |
| graph-coloring | 238,3 ± 1,3 | 150,9 ± 0,7 | não medido | 384,0 ± 3,8 | 434,0 ± 3,6 |
| grep | 99,7 ± 0,5 | 80,2 ± 0,4 | não medido | 94,0 ± 0,6 | 132,2 ± 1,0 |
| json-reader | 614,1 ± 1,8 | 520,7 ± 1,7 | não medido | 408,1 ± 3,7 | 449,8 ± 2,9 |
| life | 382,0 ± 0,5 | 151,6 ± 0,4 | não medido | 199,9 ± 0,7 | 239,3 ± 1,2 |
| lzw | 405,6 ± 3,0 | 217,6 ± 1,8 | não medido | 672,5 ± 4,0 | 710,8 ± 4,0 |
| matmul | 110,4 ± 1,1 | 64,1 ± 0,8 | não medido | 64,8 ± 0,5 | 103,6 ± 0,9 |
| matmul-f32 | 2.325,9 ± 5,1 | 199,9 ± 4,3 | não medido | 525,6 ± 2,5 | 566,3 ± 1,9 |
| merge-sort | 335,8 ± 0,8 | 221,5 ± 0,7 | não medido | 248,5 ± 1,5 | 286,7 ± 1,4 |
| parser-tables | 357,0 ± 2,0 | 312,2 ± 1,7 | não medido | 470,5 ± 4,8 | 529,7 ± 3,2 |
| particles | 497,8 ± 0,9 | 163,0 ± 0,8 | não medido | 192,0 ± 0,5 | 232,9 ± 0,9 |
| primes | 254,0 ± 10,5 | 163,2 ± 10,6 | não medido | 166,7 ± 10,1 | 197,7 ± 7,7 |
| sat-solver | 1.047,0 ± 1,3 | 547,1 ± 1,0 | não medido | 1.134,3 ± 4,6 | 1.180,5 ± 3,7 |
| search-tree | 488,6 ± 9,0 | 382,7 ± 8,4 | não medido | 374,5 ± 10,1 | 414,3 ± 8,7 |
| spatial-index | 396,5 ± 3,1 | 300,5 ± 3,2 | não medido | 498,9 ± 7,5 | 555,7 ± 15,9 |
| text-columns | 78,5 ± 0,5 | 72,7 ± 0,4 | não medido | 69,3 ± 0,6 | 108,1 ± 0,7 |
| word-count | 165,4 ± 0,5 | 121,4 ± 0,6 | não medido | 214,7 ± 1,8 | 252,5 ± 2,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
