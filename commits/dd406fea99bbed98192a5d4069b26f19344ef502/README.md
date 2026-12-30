# Aprovado: dd406fe

Validado no host da sessão em 2026-12-30T03:44:25.679Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 35 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ✅ passou | semente 8270809: 1808 s |
| Comparação no Linux | ✅ passou | 1325 s |
| Comparação no Windows (Wine) | ✅ passou | 926 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.406 | 53.800 | 23,9% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 47.922 | 64.896 | 35,4% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.350 | 20.144 | 63,1% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.354 | 20.096 | 62,7% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 48.223 | 64.544 | 33,8% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 118,00 | 37,2% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.353 | 15.128 | 22,5% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,88 | 1,24 | 41,9% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.435 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.353 | 15.248 | 23,4% |  |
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

Compilador: types com SHA-256 d8ea352554a7. Referências em C e TypeScript: 81 de 81 passaram.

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
| binary-heap | 247,3 ± 1,2 | 110,6 ± 1,1 | 805,3 ± 136,9 | 141,0 ± 0,9 | 142,3 ± 0,7 |
| bodies | 311,4 ± 2,8 | 79,8 ± 0,4 | 167,9 ± 1,9 | 85,2 ± 0,2 | 89,7 ± 0,4 |
| bodies-struct | 406,4 ± 5,5 | 87,4 ± 0,9 | 188,9 ± 2,9 | 95,4 ± 1,2 | 99,9 ± 1,1 |
| calculator | 70,1 ± 0,7 | 54,2 ± 0,8 | 198,4 ± 2,3 | 78,5 ± 1,1 | 83,3 ± 1,0 |
| crc32c | 3.122,6 ± 13,0 | 668,8 ± 5,6 | 2.372,1 ± 7,7 | 586,4 ± 2,3 | 586,7 ± 2,0 |
| crc32c-raw | 209,8 ± 1,1 | 172,2 ± 0,8 | 312,6 ± 3,5 | 168,4 ± 1,1 | 169,5 ± 0,5 |
| csv-sum | 76,3 ± 1,2 | 72,2 ± 1,3 | 337,2 ± 4,8 | 97,3 ± 1,8 | 102,3 ± 1,4 |
| exit-zero | 2,2 ± 0,1 | 2,2 ± 0,1 | 38,5 ± 1,0 | 1,9 ± 0,1 | 2,7 ± 0,1 |
| fibonacci | 113,3 ± 1,4 | 56,1 ± 0,6 | 237,0 ± 2,3 | 98,8 ± 0,7 | 99,9 ± 1,1 |
| graph-coloring | 141,0 ± 2,8 | 87,5 ± 1,6 | 769,4 ± 16,1 | 239,8 ± 3,8 | 250,8 ± 2,4 |
| grep | 47,7 ± 0,4 | 31,7 ± 0,4 | 177,3 ± 2,3 | 49,0 ± 0,4 | 50,6 ± 0,4 |
| json-reader | 201,0 ± 1,9 | 152,5 ± 1,4 | 325,9 ± 4,6 | 308,2 ± 5,8 | 310,9 ± 4,7 |
| life | 182,7 ± 2,3 | 91,9 ± 0,5 | 335,7 ± 2,4 | 129,8 ± 1,4 | 131,4 ± 1,3 |
| lzw | 205,8 ± 2,4 | 134,7 ± 1,9 | 987,6 ± 11,4 | 467,7 ± 4,3 | 471,9 ± 6,7 |
| matmul | 58,3 ± 1,0 | 15,5 ± 0,2 | 92,4 ± 1,3 | 15,7 ± 0,2 | 17,7 ± 0,3 |
| matmul-f32 | 1.420,0 ± 11,5 | 155,2 ± 5,3 | 2.109,6 ± 12,2 | 366,2 ± 4,3 | 367,5 ± 4,8 |
| merge-sort | 155,8 ± 1,0 | 89,0 ± 1,0 | 377,0 ± 3,7 | 158,8 ± 1,3 | 160,3 ± 2,0 |
| parser-tables | 126,3 ± 1,0 | 92,4 ± 0,7 | 699,9 ± 12,9 | 316,9 ± 5,5 | 334,4 ± 4,3 |
| particles | 260,4 ± 4,1 | 101,9 ± 1,8 | 468,0 ± 7,3 | 116,0 ± 2,1 | 119,7 ± 1,9 |
| primes | 145,8 ± 1,4 | 94,4 ± 0,8 | 175,5 ± 1,6 | 102,3 ± 1,0 | 103,7 ± 0,9 |
| sat-solver | 622,6 ± 6,6 | 403,1 ± 3,6 | 1.204,4 ± 10,0 | 762,5 ± 7,8 | 775,2 ± 5,4 |
| search-tree | 208,3 ± 2,4 | 230,3 ± 1,9 | 450,5 ± 13,9 | 258,0 ± 3,6 | 259,7 ± 4,7 |
| spatial-index | 201,1 ± 0,8 | 174,8 ± 1,4 | 684,3 ± 8,4 | 333,4 ± 4,7 | 343,9 ± 3,6 |
| text-columns | 17,2 ± 0,2 | 12,8 ± 0,2 | 107,8 ± 1,0 | 30,6 ± 0,3 | 32,3 ± 0,2 |
| word-count | 100,9 ± 1,2 | 61,0 ± 0,3 | 488,2 ± 7,5 | 139,6 ± 1,2 | 143,4 ± 1,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 91 de 91 verificações da Types passaram

Compilador: types com SHA-256 c7cecddcfac3. Referências em C e TypeScript: 54 de 54 passaram.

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
| binary-heap | 272,2 ± 2,8 | 137,6 ± 1,7 | não medido | 167,4 ± 1,5 | 199,1 ± 1,4 |
| bodies | 334,8 ± 0,8 | 107,5 ± 0,7 | não medido | 112,7 ± 0,8 | 148,4 ± 1,4 |
| bodies-struct | 431,4 ± 1,0 | 113,4 ± 1,0 | não medido | 121,8 ± 0,9 | 157,1 ± 1,4 |
| calculator | 204,4 ± 2,0 | 195,7 ± 2,9 | não medido | 106,1 ± 1,3 | 143,0 ± 1,2 |
| crc32c | 3.179,1 ± 8,7 | 670,9 ± 1,7 | não medido | 608,8 ± 2,3 | 641,1 ± 1,4 |
| crc32c-raw | 242,0 ± 1,5 | 197,3 ± 1,0 | não medido | 193,2 ± 1,2 | 226,2 ± 1,1 |
| csv-sum | 214,7 ± 0,7 | 216,4 ± 1,3 | não medido | 120,1 ± 2,5 | 156,0 ± 2,9 |
| exit-zero | 30,0 ± 0,4 | 29,4 ± 0,6 | não medido | 28,1 ± 0,6 | 61,1 ± 1,2 |
| fibonacci | 116,9 ± 0,5 | 75,1 ± 0,5 | não medido | 125,5 ± 0,6 | 157,9 ± 1,0 |
| graph-coloring | 171,0 ± 0,9 | 115,8 ± 1,0 | não medido | 275,0 ± 1,4 | 317,7 ± 1,6 |
| grep | 78,2 ± 0,9 | 67,5 ± 1,0 | não medido | 75,7 ± 0,7 | 109,5 ± 1,7 |
| json-reader | 424,2 ± 1,1 | 367,5 ± 1,8 | não medido | 335,8 ± 3,2 | 373,9 ± 3,1 |
| life | 225,6 ± 0,6 | 120,4 ± 1,0 | não medido | 156,0 ± 0,9 | 189,5 ± 0,9 |
| lzw | 252,5 ± 1,3 | 181,0 ± 1,8 | não medido | 490,3 ± 2,2 | 522,8 ± 2,5 |
| matmul | 84,9 ± 0,8 | 42,0 ± 0,5 | não medido | 42,2 ± 0,5 | 75,1 ± 0,7 |
| matmul-f32 | 1.447,5 ± 7,0 | 180,6 ± 4,0 | não medido | 386,9 ± 3,7 | 420,2 ± 3,1 |
| merge-sort | 229,8 ± 2,9 | 174,1 ± 1,9 | não medido | 190,3 ± 2,1 | 221,9 ± 3,0 |
| parser-tables | 242,4 ± 2,4 | 215,3 ± 2,7 | não medido | 361,7 ± 4,2 | 410,7 ± 5,1 |
| particles | 285,5 ± 3,0 | 130,7 ± 1,5 | não medido | 141,3 ± 1,8 | 178,6 ± 1,9 |
| primes | 173,3 ± 1,7 | 124,4 ± 1,6 | não medido | 127,2 ± 1,8 | 160,7 ± 1,9 |
| sat-solver | 655,5 ± 5,7 | 419,6 ± 4,1 | não medido | 801,8 ± 11,3 | 840,8 ± 6,2 |
| search-tree | 296,5 ± 18,6 | 343,2 ± 19,5 | não medido | 293,5 ± 25,4 | 339,2 ± 27,9 |
| spatial-index | 256,7 ± 1,1 | 235,1 ± 1,9 | não medido | 341,0 ± 5,6 | 389,1 ± 6,1 |
| text-columns | 60,3 ± 0,8 | 55,0 ± 0,9 | não medido | 57,3 ± 0,9 | 91,0 ± 1,4 |
| word-count | 126,8 ± 1,4 | 89,8 ± 1,3 | não medido | 163,8 ± 2,1 | 197,2 ± 2,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
