# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real ou de uma máquina virtual, como diz cada parte.

## Regressões no último commit

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.528 | 17,3% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 54.792 | 25,3% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 66.264 | 36,9% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.824 | 67,3% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.776 | 66,9% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 65.912 | 24,9% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 130,00 | 12,1% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.472 | 24,9% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,01 | 1,27 | 25,7% | 1,29 |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.844 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.600 | 25,8% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 78.376 | 83,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.528 | 59,8% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.464 | 34,0% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 38.960 | 55,3% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 52.808 | 54,4% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.584 | 24,7% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.392 | 65,3% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 78.757 | 131.416 | 66,9% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.440 | 64,9% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 67.376 | 58,1% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 40.496 | 61,2% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 102.312 | 57,2% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.592 | 59,7% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 40.776 | 60,1% |  |
| Windows (Wine) | binary-heap | bytes do binário | medidas anteriores | 30.672 | 34.088 | 11,1% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 56.272 | 42,7% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 66.650 | 56,8% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 66.570 | 42,9% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.312 | 73,3% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 13.864 | 69,2% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 79.864 | 102,6% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 38.892 | 94,8% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 73.574 | 42,3% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 37.148 | 96,1% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 28.160 | 54.718 | 94,3% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 18.996 | 76,7% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 33.952 | 100,9% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 73.216 | 129.668 | 77,1% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 16.392 | 88,3% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 67.938 | 84,3% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 38.552 | 98,1% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 102.834 | 71,7% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 38.892 | 94,8% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 40.978 | 86,1% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux

Último commit: [dd1d779](commits/dd1d7790be39287b1c90f348c8553b045fcf07f8/README.md), types com SHA-256 1191a4415a32, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| binary-heap | 258,7 ± 0,9 | 116,3 ± 0,8 | 801,2 ± 60,2 | 148,6 ± 0,9 | 150,2 ± 0,8 |
| bodies | 327,2 ± 1,3 | 84,1 ± 0,5 | 174,3 ± 1,8 | 89,4 ± 0,4 | 94,0 ± 0,4 |
| bodies-struct | 424,2 ± 1,2 | 90,1 ± 0,7 | 195,6 ± 1,2 | 99,1 ± 0,2 | 104,3 ± 0,2 |
| calculator | 72,5 ± 0,5 | 56,1 ± 0,2 | 202,1 ± 1,9 | 79,0 ± 0,3 | 84,5 ± 0,3 |
| compile-100k | não medido | não medido | não medido | 544,2 ± 6,1 | não medido |
| crc32c | 3.239,0 ± 14,7 | 697,7 ± 2,1 | 2.458,0 ± 12,5 | 603,4 ± 1,8 | 605,2 ± 2,0 |
| crc32c-raw | 219,3 ± 1,1 | 178,8 ± 0,5 | 325,0 ± 1,6 | 176,1 ± 0,5 | 177,3 ± 0,4 |
| csv-sum | 79,2 ± 0,3 | 75,3 ± 0,4 | 337,0 ± 9,0 | 97,2 ± 1,0 | 101,5 ± 1,4 |
| exit-zero | 2,0 ± 0,1 | 2,0 ± 0,1 | 38,3 ± 0,9 | 1,7 ± 0,2 | 2,6 ± 0,1 |
| fibonacci | 116,9 ± 0,2 | 57,8 ± 0,2 | 245,0 ± 1,0 | 103,5 ± 0,2 | 104,7 ± 0,3 |
| graph-coloring | 146,0 ± 0,6 | 90,1 ± 0,4 | 776,8 ± 7,6 | 217,0 ± 1,2 | 227,5 ± 1,2 |
| grep | 49,3 ± 0,2 | 32,5 ± 0,2 | 177,8 ± 1,4 | 47,1 ± 0,3 | 49,4 ± 0,3 |
| json-reader | 208,2 ± 1,1 | 157,0 ± 0,7 | 319,4 ± 5,2 | 273,3 ± 12,2 | 281,4 ± 13,0 |
| life | 189,4 ± 1,5 | 95,2 ± 0,6 | 321,8 ± 2,8 | 134,4 ± 1,1 | 136,1 ± 1,5 |
| lzw | 211,5 ± 1,2 | 138,9 ± 1,3 | 984,0 ± 13,1 | 473,2 ± 6,0 | 479,4 ± 6,3 |
| matmul | 60,6 ± 0,3 | 15,6 ± 0,1 | 94,8 ± 1,3 | 15,9 ± 0,1 | 18,1 ± 0,1 |
| matmul-f32 | 1.473,4 ± 2,6 | 154,9 ± 4,1 | 2.193,7 ± 3,6 | 342,3 ± 1,6 | 345,3 ± 2,0 |
| merge-sort | 162,9 ± 0,6 | 92,3 ± 0,5 | 354,0 ± 10,6 | 166,7 ± 0,9 | 169,0 ± 1,1 |
| parser-tables | 130,9 ± 0,6 | 95,5 ± 0,5 | 651,8 ± 21,2 | 318,7 ± 3,7 | 340,4 ± 4,1 |
| particles | 263,9 ± 0,9 | 103,1 ± 0,5 | 472,3 ± 5,0 | 117,5 ± 0,7 | 121,6 ± 0,5 |
| primes | 145,8 ± 2,5 | 94,0 ± 1,2 | 175,5 ± 2,1 | 101,9 ± 1,0 | 103,3 ± 1,1 |
| sat-solver | 645,4 ± 2,2 | 416,6 ± 1,5 | 1.230,1 ± 6,5 | 783,0 ± 4,8 | 791,8 ± 4,2 |
| search-tree | 208,9 ± 2,9 | 237,7 ± 5,2 | 435,3 ± 12,4 | 247,8 ± 10,2 | 253,1 ± 10,6 |
| spatial-index | 208,7 ± 1,6 | 181,7 ± 1,7 | 690,3 ± 10,4 | 331,6 ± 4,7 | 344,4 ± 5,8 |
| text-columns | 17,6 ± 0,2 | 12,8 ± 0,2 | 108,9 ± 1,1 | 31,4 ± 0,4 | 33,7 ± 0,4 |
| word-count | 104,6 ± 0,6 | 63,3 ± 0,3 | 475,7 ± 7,8 | 130,7 ± 2,8 | 135,0 ± 2,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [dd1d779](commits/dd1d7790be39287b1c90f348c8553b045fcf07f8/README.md) | 2027-01-01 09:31 | 92 de 92 | 0 | 0 |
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

Último commit: [dd1d779](commits/dd1d7790be39287b1c90f348c8553b045fcf07f8/README.md), types com SHA-256 fc5f1dc72ad6, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| binary-heap | 272,7 ± 1,9 | 133,9 ± 1,6 | não medido | 166,7 ± 1,3 | 194,4 ± 2,1 |
| bodies | 341,6 ± 3,2 | 104,3 ± 1,7 | não medido | 109,6 ± 1,3 | 138,7 ± 1,9 |
| bodies-struct | 444,3 ± 2,3 | 111,6 ± 1,4 | não medido | 120,3 ± 0,7 | 151,6 ± 1,7 |
| calculator | 208,3 ± 1,6 | 199,4 ± 2,1 | não medido | 104,7 ± 1,0 | 137,1 ± 2,5 |
| compile-100k | não medido | não medido | não medido | 713,1 ± 8,2 | não medido |
| crc32c | 3.356,6 ± 13,8 | 700,8 ± 3,6 | não medido | 629,3 ± 2,5 | 657,6 ± 2,9 |
| crc32c-raw | 252,1 ± 2,3 | 202,6 ± 1,6 | não medido | 199,2 ± 2,3 | 229,3 ± 3,9 |
| csv-sum | 222,7 ± 2,4 | 224,0 ± 1,6 | não medido | 122,9 ± 2,5 | 155,2 ± 2,8 |
| exit-zero | 24,1 ± 0,7 | 24,0 ± 1,3 | não medido | 22,9 ± 1,3 | 50,9 ± 1,8 |
| fibonacci | 116,5 ± 1,4 | 72,2 ± 0,8 | não medido | 125,6 ± 1,1 | 152,8 ± 2,0 |
| graph-coloring | 174,9 ± 2,5 | 116,3 ± 2,6 | não medido | 248,6 ± 3,7 | 287,4 ± 4,1 |
| grep | 74,7 ± 1,1 | 63,6 ± 1,5 | não medido | 70,4 ± 1,1 | 98,3 ± 2,2 |
| json-reader | 440,3 ± 3,3 | 379,3 ± 1,7 | não medido | 331,7 ± 6,4 | 365,1 ± 5,2 |
| life | 234,1 ± 2,1 | 121,7 ± 2,0 | não medido | 160,2 ± 1,5 | 193,1 ± 3,9 |
| lzw | 267,2 ± 3,7 | 188,5 ± 1,9 | não medido | 535,0 ± 6,0 | 567,4 ± 5,0 |
| matmul | 83,1 ± 1,3 | 38,0 ± 1,5 | não medido | 37,4 ± 1,7 | 67,0 ± 1,5 |
| matmul-f32 | 1.494,7 ± 6,9 | 175,5 ± 3,4 | não medido | 364,2 ± 2,9 | 394,9 ± 4,0 |
| merge-sort | 234,3 ± 2,0 | 175,8 ± 2,4 | não medido | 197,3 ± 1,5 | 229,7 ± 3,4 |
| parser-tables | 247,8 ± 2,4 | 217,4 ± 1,9 | não medido | 378,3 ± 6,7 | 426,7 ± 6,0 |
| particles | 286,8 ± 2,4 | 126,4 ± 2,1 | não medido | 139,9 ± 1,6 | 172,3 ± 2,9 |
| primes | 169,1 ± 4,9 | 118,9 ± 1,8 | não medido | 124,5 ± 2,7 | 152,0 ± 3,4 |
| sat-solver | 673,5 ± 2,7 | 428,6 ± 2,2 | não medido | 810,8 ± 5,3 | 847,2 ± 5,7 |
| search-tree | 298,5 ± 6,4 | 340,0 ± 6,7 | não medido | 290,2 ± 9,8 | 320,6 ± 9,8 |
| spatial-index | 267,1 ± 1,7 | 245,2 ± 2,4 | não medido | 374,4 ± 11,9 | 412,1 ± 10,0 |
| text-columns | 55,4 ± 1,2 | 49,3 ± 0,9 | não medido | 52,1 ± 0,9 | 81,4 ± 1,6 |
| word-count | 123,2 ± 1,2 | 85,2 ± 1,1 | não medido | 166,5 ± 2,2 | 194,9 ± 2,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [dd1d779](commits/dd1d7790be39287b1c90f348c8553b045fcf07f8/README.md) | 2027-01-01 09:47 | 92 de 92 | 0 | 0 |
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
