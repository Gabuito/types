# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real ou de uma máquina virtual, como diz cada parte.

## Regressões no último commit

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 53.840 | 23,1% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 64.936 | 34,2% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.144 | 61,9% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.096 | 61,4% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 64.584 | 22,4% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.128 | 22,1% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,92 | 1,26 | 37,3% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.248 | 23,0% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 77.048 | 80,5% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 35.104 | 38,4% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 72.136 | 31,6% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 33.912 | 35,2% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 51.480 | 50,5% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 19.904 | 20,6% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 33.440 | 60,8% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 74.661 | 125.992 | 68,8% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 15.664 | 26,3% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 66.048 | 55,0% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 35.072 | 39,6% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 100.984 | 55,2% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 35.168 | 38,4% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 39.448 | 54,9% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 52.912 | 34,2% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 62.446 | 46,9% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 16.450 | 78,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 15.938 | 72,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 62.880 | 35,0% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 14.466 | 88,4% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 14.506 | 77,1% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 76.174 | 93,2% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 34.690 | 73,7% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 70.396 | 36,1% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 34.300 | 81,1% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 27.648 | 50.516 | 82,7% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 17.892 | 66,4% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 30.592 | 81,1% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 71.680 | 125.466 | 75,0% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 15.800 | 81,5% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 64.248 | 74,3% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 34.348 | 76,5% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 98.632 | 64,7% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 34.690 | 73,7% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 37.288 | 69,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux

Último commit: [af50aed](commits/af50aed38c51b8c7bd1409c2685f4e1d5c6e439c/README.md), types com SHA-256 7d249e7ca472, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| binary-heap | 260,7 ± 1,8 | 115,9 ± 0,7 | 946,3 ± 152,3 | 148,3 ± 1,3 | 149,7 ± 1,7 |
| bodies | 326,6 ± 0,5 | 84,1 ± 0,3 | 176,0 ± 1,2 | 89,5 ± 0,3 | 94,0 ± 0,3 |
| bodies-struct | 423,2 ± 1,0 | 89,9 ± 0,2 | 196,4 ± 1,3 | 99,2 ± 0,3 | 104,0 ± 0,3 |
| calculator | 73,4 ± 0,5 | 56,7 ± 0,3 | 213,2 ± 3,5 | 82,3 ± 0,4 | 87,7 ± 0,8 |
| compile-100k | não medido | não medido | não medido | 635,4 ± 39,4 | não medido |
| crc32c | 3.265,1 ± 14,5 | 700,2 ± 1,6 | 2.484,6 ± 22,9 | 613,4 ± 1,4 | 614,2 ± 1,4 |
| crc32c-raw | 220,0 ± 1,6 | 179,8 ± 1,5 | 330,0 ± 2,0 | 178,3 ± 1,6 | 178,3 ± 1,3 |
| csv-sum | 79,4 ± 0,6 | 75,3 ± 0,3 | 344,4 ± 8,4 | 98,3 ± 1,6 | 102,7 ± 1,8 |
| exit-zero | 2,1 ± 0,1 | 2,0 ± 0,1 | 38,7 ± 1,1 | 1,8 ± 0,0 | 2,6 ± 0,1 |
| fibonacci | 117,3 ± 0,6 | 58,4 ± 0,4 | 248,7 ± 1,3 | 103,5 ± 0,5 | 104,8 ± 0,6 |
| graph-coloring | 147,4 ± 0,9 | 91,0 ± 0,5 | 820,5 ± 9,2 | 216,2 ± 1,3 | 228,1 ± 1,7 |
| grep | 49,8 ± 0,2 | 33,1 ± 0,2 | 184,5 ± 3,4 | 51,0 ± 1,0 | 52,5 ± 0,7 |
| json-reader | 211,9 ± 2,4 | 159,3 ± 1,5 | 354,4 ± 7,6 | 331,9 ± 20,0 | 330,5 ± 9,9 |
| life | 191,8 ± 0,6 | 96,6 ± 0,4 | 348,6 ± 2,4 | 136,4 ± 0,6 | 138,9 ± 0,4 |
| lzw | 212,4 ± 1,3 | 140,8 ± 1,5 | 1.015,3 ± 6,4 | 486,3 ± 4,2 | 489,8 ± 5,0 |
| matmul | 60,8 ± 0,6 | 15,7 ± 0,1 | 97,8 ± 2,1 | 16,0 ± 0,2 | 18,2 ± 0,2 |
| matmul-f32 | 1.479,7 ± 19,0 | 156,1 ± 6,0 | 2.211,3 ± 17,5 | 345,0 ± 4,6 | 349,0 ± 3,2 |
| merge-sort | 168,2 ± 7,5 | 96,1 ± 3,2 | 430,1 ± 26,1 | 176,5 ± 17,0 | 173,6 ± 3,9 |
| parser-tables | 135,4 ± 2,2 | 98,6 ± 1,9 | 823,9 ± 34,8 | 313,1 ± 6,6 | 334,9 ± 7,4 |
| particles | 266,4 ± 2,0 | 104,4 ± 0,6 | 481,0 ± 8,7 | 117,2 ± 1,4 | 121,5 ± 0,7 |
| primes | 149,3 ± 1,9 | 96,9 ± 1,0 | 177,8 ± 2,3 | 104,2 ± 1,3 | 105,0 ± 1,2 |
| sat-solver | 659,6 ± 10,2 | 428,1 ± 11,7 | 1.378,8 ± 63,4 | 850,3 ± 77,8 | 835,5 ± 25,8 |
| search-tree | 304,4 ± 18,0 | 322,7 ± 13,0 | 618,1 ± 38,9 | 392,0 ± 19,7 | 387,0 ± 17,2 |
| spatial-index | 227,7 ± 9,7 | 212,7 ± 13,4 | 995,9 ± 100,0 | 462,0 ± 49,6 | 442,4 ± 31,1 |
| text-columns | 18,6 ± 0,2 | 13,8 ± 0,1 | 120,3 ± 2,4 | 33,6 ± 0,5 | 36,1 ± 1,3 |
| word-count | 108,6 ± 2,0 | 65,3 ± 0,5 | 535,3 ± 14,9 | 159,9 ± 5,0 | 165,1 ± 3,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [af50aed](commits/af50aed38c51b8c7bd1409c2685f4e1d5c6e439c/README.md) | 2026-12-30 15:02 | 92 de 92 | 0 | 0 |
| [dd406fe](commits/dd406fea99bbed98192a5d4069b26f19344ef502/README.md) | 2026-12-30 03:28 | 91 de 91 | 0 | 0 |
| [49e6853](commits/49e68533383639eb4284251a8aae39a0dbd35bbd/README.md) | 2026-12-28 15:23 | 79 de 79 | 0 | 0 |
| [2f4a1c0](commits/2f4a1c0eeb1f121066482bfc91911a06ac2fdb9b/README.md) | 2026-12-27 10:55 | 79 de 79 | 0 | 0 |
| [3159e80](commits/3159e80c28befe0dd408ac8f14a50526668012a2/README.md) | 2026-12-26 20:24 | 79 de 79 | 0 | 0 |
| [4612fb2](commits/4612fb24224fc3cf79b0887bae84c0514312482f/README.md) | 2026-12-26 04:26 | 79 de 79 | 0 | 0 |
| [00f6422](commits/00f6422ca034914293f90ae7d100956bb0be5dae/README.md) | 2026-12-26 01:02 | 79 de 79 | 0 | 0 |
| [8142441](commits/8142441d664d6d625124b7e8e1c7080bc4b011d8/README.md) | 2026-12-25 23:55 | 79 de 79 | 0 | 0 |
| [8cd9d33](commits/8cd9d33d65e8942df0da4db5aecb3b297bec5d58/README.md) | 2026-12-25 13:34 | 79 de 79 | 0 | 0 |
| [37f750a](commits/37f750a492402853b995f093797c52d51bbda2a4/README.md) | 2026-12-25 11:19 | 79 de 79 | 0 | 0 |
| [7cd58da](commits/7cd58daf7d8fc85d76b0b7398d8f2daedb6f32e1/README.md) | 2026-12-25 08:32 | 79 de 79 | 0 | 0 |
| [72f62fd](commits/72f62fd6f9eb90a76c99d6a866a830b1bc1bd81b/README.md) | 2026-12-25 05:22 | 79 de 79 | 0 | 0 |
| [9b39f80](commits/9b39f80f91f5330b9c92a593b691c1b948738ab5/README.md) | 2026-12-25 04:09 | 79 de 79 | 0 | 0 |
| [14cef46](commits/14cef463fc834ac7d62f9c3694fc0d4e22807664/README.md) | 2026-12-25 02:52 | 79 de 79 | 0 | 0 |
| [8086f79](commits/8086f7965b4f3a7a9a587b6dee679685e8f48240/README.md) | 2026-12-25 01:36 | 79 de 79 | 0 | 0 |
| [c32651b](commits/c32651beb63fcb92358ce6b6b3885d48c8c4e639/README.md) | 2026-12-24 23:11 | 79 de 79 | 0 | 0 |
| [1eb3711](commits/1eb3711ba476d1bc176785207291f89d67693ba9/README.md) | 2026-12-24 22:43 | 79 de 79 | 0 | 0 |
| [9a65d68](commits/9a65d689e3a2039da7ba912e849fad23ea5c2f37/README.md) | 2026-12-24 20:23 | 79 de 79 | 0 | 0 |
| [8f961d8](commits/8f961d87e2ac67890ec425d400f68c687dd42adc/README.md) | 2026-12-24 19:01 | 79 de 79 | 0 | 0 |
| [a7c4fb5](commits/a7c4fb5f9b5fd32e22fcba2026876583c6c6de91/README.md) | 2026-12-24 18:56 | 79 de 79 | 0 | 0 |

## WSL

Último commit: [8086f79](commits/8086f7965b4f3a7a9a587b6dee679685e8f48240/README.md), types com SHA-256 46eed0b2582e, em um computador real.

Tempo em ms, mediana de 30 rodadas:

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
A carga do computador foi anotada durante a rodada: entre 7% e 30%.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64-wsl.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [8086f79](commits/8086f7965b4f3a7a9a587b6dee679685e8f48240/README.md) | 2026-12-25 01:03 | 79 de 79 | 0 | 0 |
| [6b2fc88](commits/6b2fc88f7800d25e50242d49e70203d203acbaa3/README.md) | 2026-12-24 10:30 | 62 de 62 | 0 | 0 |
| [d68fe86](commits/d68fe86d4111c31ecfa6beabdb1be076f9abb944/README.md) | 2026-12-24 03:26 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 02:11 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:17 | 32 de 32 | 0 | 0 |

## Windows

Último commit: [8086f79](commits/8086f7965b4f3a7a9a587b6dee679685e8f48240/README.md), types com SHA-256 d80e76cef6bf, em um computador real.

Tempo em ms, mediana de 30 rodadas:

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

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [8086f79](commits/8086f7965b4f3a7a9a587b6dee679685e8f48240/README.md) | 2026-12-24 23:57 | 79 de 79 | 0 | 0 |
| [6b2fc88](commits/6b2fc88f7800d25e50242d49e70203d203acbaa3/README.md) | 2026-12-24 10:14 | 62 de 62 | 0 | 0 |
| [d68fe86](commits/d68fe86d4111c31ecfa6beabdb1be076f9abb944/README.md) | 2026-12-24 03:19 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 02:03 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:11 | 32 de 32 | 0 | 0 |

## Windows (Wine)

Último commit: [af50aed](commits/af50aed38c51b8c7bd1409c2685f4e1d5c6e439c/README.md), types com SHA-256 7b0096a29c03, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| binary-heap | 291,3 ± 8,4 | 143,4 ± 2,2 | não medido | 179,3 ± 3,9 | 209,3 ± 4,8 |
| bodies | 443,5 ± 74,3 | 119,1 ± 11,7 | não medido | 129,1 ± 17,8 | 166,4 ± 15,6 |
| bodies-struct | 569,0 ± 63,0 | 128,1 ± 9,2 | não medido | 130,5 ± 11,9 | 172,7 ± 12,6 |
| calculator | 239,1 ± 19,9 | 230,6 ± 16,8 | não medido | 121,1 ± 11,4 | 164,2 ± 14,3 |
| compile-100k | não medido | não medido | não medido | 720,1 ± 11,4 | não medido |
| crc32c | 3.440,6 ± 101,5 | 705,9 ± 4,9 | não medido | 642,1 ± 4,2 | 672,5 ± 6,7 |
| crc32c-raw | 255,8 ± 4,9 | 203,6 ± 1,9 | não medido | 200,4 ± 1,7 | 229,7 ± 2,8 |
| csv-sum | 221,8 ± 1,5 | 224,5 ± 2,4 | não medido | 122,6 ± 2,0 | 155,6 ± 3,6 |
| exit-zero | 25,1 ± 1,1 | 24,5 ± 1,2 | não medido | 22,7 ± 1,2 | 51,9 ± 2,1 |
| fibonacci | 116,9 ± 1,5 | 73,4 ± 1,7 | não medido | 127,3 ± 1,3 | 155,1 ± 2,7 |
| graph-coloring | 179,1 ± 2,9 | 117,4 ± 1,2 | não medido | 250,6 ± 3,0 | 291,5 ± 4,9 |
| grep | 74,5 ± 1,4 | 64,9 ± 1,6 | não medido | 74,5 ± 1,9 | 101,8 ± 1,8 |
| json-reader | 455,7 ± 12,1 | 391,9 ± 10,1 | não medido | 371,7 ± 11,0 | 408,3 ± 20,2 |
| life | 240,1 ± 4,8 | 126,3 ± 6,6 | não medido | 167,2 ± 5,0 | 196,3 ± 4,5 |
| lzw | 275,9 ± 7,5 | 197,5 ± 6,2 | não medido | 558,2 ± 21,8 | 589,0 ± 21,1 |
| matmul | 88,4 ± 3,0 | 41,5 ± 2,1 | não medido | 39,2 ± 2,0 | 72,6 ± 3,8 |
| matmul-f32 | 1.549,4 ± 78,4 | 183,7 ± 8,9 | não medido | 377,0 ± 9,3 | 411,0 ± 13,3 |
| merge-sort | 240,0 ± 3,2 | 179,6 ± 4,8 | não medido | 196,1 ± 3,8 | 226,1 ± 4,9 |
| parser-tables | 256,3 ± 10,0 | 221,2 ± 3,1 | não medido | 355,2 ± 14,9 | 406,1 ± 7,4 |
| particles | 296,7 ± 10,9 | 129,0 ± 2,6 | não medido | 144,3 ± 6,8 | 178,1 ± 3,7 |
| primes | 176,3 ± 5,2 | 123,3 ± 2,9 | não medido | 127,8 ± 3,5 | 157,9 ± 3,9 |
| sat-solver | 685,3 ± 8,3 | 437,1 ± 3,5 | não medido | 838,6 ± 11,1 | 885,3 ± 25,8 |
| search-tree | 327,4 ± 18,3 | 365,1 ± 17,2 | não medido | 324,0 ± 12,5 | 360,2 ± 18,0 |
| spatial-index | 269,0 ± 2,5 | 247,7 ± 2,6 | não medido | 376,7 ± 9,4 | 421,1 ± 18,6 |
| text-columns | 57,9 ± 1,7 | 52,6 ± 2,5 | não medido | 56,4 ± 1,3 | 85,8 ± 2,1 |
| word-count | 127,2 ± 2,7 | 89,0 ± 1,4 | não medido | 169,2 ± 1,6 | 200,6 ± 2,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [af50aed](commits/af50aed38c51b8c7bd1409c2685f4e1d5c6e439c/README.md) | 2026-12-30 15:19 | 92 de 92 | 0 | 0 |
| [dd406fe](commits/dd406fea99bbed98192a5d4069b26f19344ef502/README.md) | 2026-12-30 03:44 | 91 de 91 | 0 | 0 |
| [49e6853](commits/49e68533383639eb4284251a8aae39a0dbd35bbd/README.md) | 2026-12-28 15:43 | 79 de 79 | 0 | 0 |
| [2f4a1c0](commits/2f4a1c0eeb1f121066482bfc91911a06ac2fdb9b/README.md) | 2026-12-27 11:12 | 79 de 79 | 0 | 0 |
| [3159e80](commits/3159e80c28befe0dd408ac8f14a50526668012a2/README.md) | 2026-12-26 20:44 | 79 de 79 | 0 | 0 |
| [4612fb2](commits/4612fb24224fc3cf79b0887bae84c0514312482f/README.md) | 2026-12-26 04:45 | 79 de 79 | 0 | 0 |
| [00f6422](commits/00f6422ca034914293f90ae7d100956bb0be5dae/README.md) | 2026-12-26 01:21 | 79 de 79 | 0 | 0 |
| [8142441](commits/8142441d664d6d625124b7e8e1c7080bc4b011d8/README.md) | 2026-12-26 00:15 | 79 de 79 | 0 | 0 |
| [8cd9d33](commits/8cd9d33d65e8942df0da4db5aecb3b297bec5d58/README.md) | 2026-12-25 14:00 | 79 de 79 | 0 | 0 |
| [37f750a](commits/37f750a492402853b995f093797c52d51bbda2a4/README.md) | 2026-12-25 11:43 | 79 de 79 | 0 | 0 |
| [7cd58da](commits/7cd58daf7d8fc85d76b0b7398d8f2daedb6f32e1/README.md) | 2026-12-25 08:56 | 79 de 79 | 0 | 0 |
| [72f62fd](commits/72f62fd6f9eb90a76c99d6a866a830b1bc1bd81b/README.md) | 2026-12-25 05:46 | 79 de 79 | 0 | 0 |
| [9b39f80](commits/9b39f80f91f5330b9c92a593b691c1b948738ab5/README.md) | 2026-12-25 04:36 | 79 de 79 | 0 | 0 |
| [14cef46](commits/14cef463fc834ac7d62f9c3694fc0d4e22807664/README.md) | 2026-12-25 03:15 | 79 de 79 | 0 | 0 |
| [8086f79](commits/8086f7965b4f3a7a9a587b6dee679685e8f48240/README.md) | 2026-12-25 02:04 | 79 de 79 | 0 | 0 |
| [c32651b](commits/c32651beb63fcb92358ce6b6b3885d48c8c4e639/README.md) | 2026-12-24 23:30 | 79 de 79 | 0 | 0 |
| [1eb3711](commits/1eb3711ba476d1bc176785207291f89d67693ba9/README.md) | 2026-12-24 23:11 | 79 de 79 | 0 | 0 |
| [9a65d68](commits/9a65d689e3a2039da7ba912e849fad23ea5c2f37/README.md) | 2026-12-24 20:47 | 79 de 79 | 0 | 0 |
| [8f961d8](commits/8f961d87e2ac67890ec425d400f68c687dd42adc/README.md) | 2026-12-24 19:20 | 79 de 79 | 0 | 0 |
| [a7c4fb5](commits/a7c4fb5f9b5fd32e22fcba2026876583c6c6de91/README.md) | 2026-12-24 19:20 | 79 de 79 | 0 | 0 |
