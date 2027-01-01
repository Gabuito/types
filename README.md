# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real ou de uma máquina virtual, como diz cada parte.

## Regressões no último commit

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.136 | 16,0% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 54.400 | 24,4% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 65.832 | 36,1% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.504 | 64,7% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.456 | 64,3% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 65.480 | 24,1% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 124,00 | 6,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.168 | 22,5% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.828 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.288 | 23,3% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 77.944 | 82,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.096 | 58,1% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.024 | 33,2% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 34.472 | 37,4% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 52.376 | 53,1% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.264 | 22,7% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.000 | 63,4% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 74.661 | 130.984 | 75,4% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.112 | 62,2% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 66.936 | 57,1% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 35.968 | 43,2% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 101.880 | 56,6% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.160 | 58,0% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 40.344 | 58,4% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 54.360 | 37,9% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 65.196 | 53,4% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 16.210 | 75,9% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 16.210 | 75,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 65.118 | 39,8% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.042 | 69,8% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 13.594 | 65,9% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 77.900 | 97,6% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 37.440 | 87,5% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 72.122 | 39,5% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 35.236 | 86,0% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 27.648 | 53.266 | 92,7% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 18.162 | 68,9% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 32.040 | 89,6% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 71.680 | 127.704 | 78,2% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 15.558 | 78,7% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 66.486 | 80,4% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 36.586 | 88,0% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 100.870 | 68,4% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 37.440 | 87,5% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 39.014 | 77,2% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux

Último commit: [ef947af](commits/ef947af5a4fab46532132fe5c520bb3606856a15/README.md), types com SHA-256 3d749ed4fdc6, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| binary-heap | 339,3 ± 9,3 | 152,2 ± 6,0 | 971,4 ± 153,8 | 193,5 ± 2,9 | 195,7 ± 21,3 |
| bodies | 411,0 ± 13,6 | 105,7 ± 3,0 | 218,1 ± 6,9 | 112,3 ± 3,2 | 120,6 ± 3,3 |
| bodies-struct | 554,8 ± 8,6 | 118,1 ± 2,2 | 251,7 ± 6,3 | 130,7 ± 3,6 | 133,9 ± 2,7 |
| calculator | 102,1 ± 2,1 | 77,5 ± 1,7 | 276,6 ± 3,2 | 114,5 ± 1,0 | 122,3 ± 1,0 |
| compile-100k | não medido | não medido | não medido | 676,2 ± 14,9 | não medido |
| crc32c | 4.165,6 ± 78,3 | 840,5 ± 8,4 | 3.057,2 ± 37,7 | 748,2 ± 15,1 | 749,4 ± 15,7 |
| crc32c-raw | 351,6 ± 5,7 | 235,6 ± 5,3 | 397,5 ± 6,5 | 215,8 ± 3,5 | 215,0 ± 4,3 |
| csv-sum | 102,6 ± 2,7 | 98,8 ± 1,8 | 383,4 ± 6,2 | 117,0 ± 2,3 | 123,3 ± 2,9 |
| exit-zero | 2,3 ± 0,1 | 2,3 ± 0,1 | 45,7 ± 1,7 | 2,0 ± 0,1 | 3,1 ± 0,1 |
| fibonacci | 159,6 ± 5,9 | 75,9 ± 2,6 | 293,7 ± 7,9 | 131,9 ± 3,6 | 131,5 ± 5,8 |
| graph-coloring | 186,4 ± 3,4 | 114,0 ± 3,5 | 896,7 ± 28,4 | 264,1 ± 7,2 | 282,5 ± 6,0 |
| grep | 59,9 ± 1,6 | 42,1 ± 0,9 | 215,3 ± 3,7 | 54,4 ± 1,3 | 57,5 ± 1,3 |
| json-reader | 281,5 ± 5,3 | 207,6 ± 3,1 | 429,3 ± 8,1 | 358,8 ± 9,1 | 365,7 ± 12,0 |
| life | 239,6 ± 3,9 | 119,9 ± 2,6 | 410,3 ± 5,9 | 179,9 ± 1,9 | 183,4 ± 3,1 |
| lzw | 250,5 ± 4,2 | 168,7 ± 4,1 | 1.146,1 ± 16,4 | 571,9 ± 9,9 | 581,3 ± 15,1 |
| matmul | 72,9 ± 2,2 | 17,8 ± 0,8 | 107,4 ± 1,6 | 20,1 ± 0,7 | 22,7 ± 0,8 |
| matmul-f32 | 2.000,3 ± 43,9 | 167,1 ± 6,1 | 2.655,3 ± 53,4 | 419,2 ± 7,2 | 421,8 ± 8,6 |
| merge-sort | 213,5 ± 3,9 | 119,3 ± 1,4 | 458,9 ± 6,0 | 214,2 ± 2,1 | 217,9 ± 2,4 |
| parser-tables | 168,5 ± 4,3 | 124,6 ± 2,5 | 840,9 ± 38,3 | 371,9 ± 10,0 | 397,0 ± 8,9 |
| particles | 328,5 ± 7,7 | 136,1 ± 3,6 | 556,5 ± 11,1 | 146,0 ± 3,7 | 152,6 ± 2,5 |
| primes | 209,8 ± 3,6 | 100,5 ± 1,8 | 199,0 ± 3,1 | 111,2 ± 2,9 | 111,9 ± 2,2 |
| sat-solver | 833,8 ± 18,8 | 544,6 ± 12,8 | 1.563,1 ± 30,7 | 986,3 ± 18,1 | 1.004,7 ± 23,5 |
| search-tree | 239,4 ± 5,7 | 266,2 ± 5,3 | 466,4 ± 11,6 | 250,2 ± 5,5 | 261,0 ± 6,1 |
| spatial-index | 268,8 ± 4,5 | 230,8 ± 4,9 | 783,2 ± 15,6 | 373,7 ± 7,4 | 386,1 ± 5,7 |
| text-columns | 22,2 ± 0,7 | 16,7 ± 0,5 | 137,0 ± 2,4 | 39,5 ± 1,2 | 42,3 ± 1,2 |
| word-count | 137,2 ± 2,6 | 81,6 ± 1,2 | 586,4 ± 9,2 | 167,3 ± 3,3 | 175,0 ± 2,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [ef947af](commits/ef947af5a4fab46532132fe5c520bb3606856a15/README.md) | 2027-01-01 05:22 | 92 de 92 | 0 | 0 |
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

Último commit: [ef947af](commits/ef947af5a4fab46532132fe5c520bb3606856a15/README.md), types com SHA-256 896d0fbf2fca, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| binary-heap | 361,6 ± 3,5 | 177,3 ± 2,6 | não medido | 214,0 ± 4,0 | 246,2 ± 3,2 |
| bodies | 441,7 ± 5,3 | 132,8 ± 2,0 | não medido | 141,5 ± 2,4 | 174,4 ± 3,0 |
| bodies-struct | 581,4 ± 7,6 | 145,2 ± 2,1 | não medido | 155,5 ± 2,1 | 190,0 ± 3,4 |
| calculator | 281,1 ± 3,5 | 269,6 ± 4,2 | não medido | 140,9 ± 2,2 | 179,4 ± 3,0 |
| compile-100k | não medido | não medido | não medido | 794,3 ± 12,5 | não medido |
| crc32c | 4.362,3 ± 60,5 | 892,2 ± 11,4 | não medido | 797,6 ± 16,7 | 826,0 ± 11,5 |
| crc32c-raw | 381,6 ± 6,9 | 272,8 ± 7,3 | não medido | 242,3 ± 6,8 | 274,8 ± 4,2 |
| csv-sum | 283,7 ± 3,8 | 282,2 ± 4,8 | não medido | 143,3 ± 2,3 | 177,5 ± 4,2 |
| exit-zero | 24,4 ± 0,7 | 24,2 ± 0,6 | não medido | 23,0 ± 0,6 | 50,4 ± 0,8 |
| fibonacci | 162,0 ± 2,1 | 98,6 ± 1,3 | não medido | 163,2 ± 1,7 | 193,8 ± 2,1 |
| graph-coloring | 210,3 ± 2,2 | 136,8 ± 2,7 | não medido | 297,7 ± 4,5 | 339,5 ± 4,6 |
| grep | 90,2 ± 1,4 | 72,0 ± 1,3 | não medido | 79,9 ± 1,5 | 111,0 ± 1,5 |
| json-reader | 554,9 ± 8,6 | 475,8 ± 6,4 | não medido | 356,4 ± 4,8 | 390,3 ± 7,9 |
| life | 271,1 ± 3,3 | 142,0 ± 2,3 | não medido | 190,3 ± 4,2 | 220,0 ± 4,0 |
| lzw | 294,8 ± 6,3 | 209,7 ± 3,0 | não medido | 608,8 ± 12,3 | 640,6 ± 9,5 |
| matmul | 99,6 ± 1,7 | 41,4 ± 0,9 | não medido | 42,3 ± 1,6 | 72,5 ± 2,1 |
| matmul-f32 | 2.232,4 ± 49,3 | 186,3 ± 5,2 | não medido | 453,2 ± 9,1 | 484,0 ± 13,0 |
| merge-sort | 295,9 ± 7,3 | 222,0 ± 3,7 | não medido | 241,1 ± 5,2 | 269,8 ± 6,1 |
| parser-tables | 311,6 ± 6,4 | 272,5 ± 6,7 | não medido | 418,4 ± 10,7 | 470,9 ± 12,3 |
| particles | 358,7 ± 5,5 | 159,6 ± 3,2 | não medido | 171,8 ± 1,8 | 206,4 ± 3,1 |
| primes | 239,3 ± 2,1 | 131,0 ± 2,2 | não medido | 132,0 ± 2,6 | 162,4 ± 2,4 |
| sat-solver | 844,6 ± 12,5 | 542,1 ± 7,7 | não medido | 992,7 ± 18,2 | 1.028,4 ± 12,5 |
| search-tree | 294,4 ± 8,0 | 325,6 ± 7,1 | não medido | 265,4 ± 7,2 | 296,3 ± 6,6 |
| spatial-index | 316,6 ± 7,0 | 280,9 ± 6,6 | não medido | 395,4 ± 8,0 | 439,4 ± 9,5 |
| text-columns | 70,0 ± 1,4 | 62,1 ± 1,4 | não medido | 64,8 ± 0,8 | 96,2 ± 1,8 |
| word-count | 154,6 ± 4,0 | 107,8 ± 2,1 | não medido | 185,1 ± 3,9 | 215,9 ± 6,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [ef947af](commits/ef947af5a4fab46532132fe5c520bb3606856a15/README.md) | 2027-01-01 05:41 | 92 de 92 | 0 | 0 |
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
