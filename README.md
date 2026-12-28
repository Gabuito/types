# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real ou de uma máquina virtual, como diz cada parte.

## Regressões no último commit

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c | instruções | medidas anteriores | 9.865.011.362 | 12.817.795.424 | 29,9% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.099.896.544 | 5,4% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 41.638 | 46.790 | 12,4% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.084 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 34.203 | 15,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.757 | 15,1% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 40.960 | 12,7% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 29.184 | 16,3% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 74.752 | 15,9% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 17.920 | 19.968 | 11,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux

Último commit: [49e6853](commits/49e68533383639eb4284251a8aae39a0dbd35bbd/README.md), types com SHA-256 024ff7c5523d, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 453,5 ± 7,2 | 119,3 ± 2,6 | 253,4 ± 5,7 | 195,4 ± 3,2 | 201,5 ± 5,7 |
| calculator | 117,2 ± 5,6 | 93,5 ± 14,7 | 340,6 ± 12,9 | 147,8 ± 6,5 | 154,6 ± 17,8 |
| crc32c | 4.989,6 ± 279,4 | 976,0 ± 19,3 | 3.559,2 ± 180,7 | 871,1 ± 39,9 | 862,0 ± 32,4 |
| crc32c-raw | 412,1 ± 7,6 | 272,8 ± 6,9 | 455,0 ± 5,2 | 246,4 ± 2,7 | 250,0 ± 4,8 |
| csv-sum | 121,5 ± 5,0 | 114,8 ± 7,8 | 496,7 ± 12,0 | 166,8 ± 6,5 | 182,6 ± 24,6 |
| exit-zero | 2,9 ± 0,1 | 2,9 ± 0,3 | 59,7 ± 2,6 | 2,5 ± 0,3 | 4,1 ± 0,3 |
| fibonacci | 176,3 ± 4,5 | 90,7 ± 12,4 | 348,6 ± 7,4 | 148,5 ± 3,8 | 151,3 ± 2,5 |
| graph-coloring | 237,9 ± 26,2 | 140,9 ± 12,6 | 1.171,5 ± 55,6 | 545,6 ± 61,4 | 540,0 ± 53,7 |
| grep | 72,6 ± 8,9 | 52,4 ± 3,1 | 278,0 ± 11,5 | 81,8 ± 2,6 | 86,9 ± 15,1 |
| json-reader | 331,1 ± 60,2 | 240,6 ± 11,6 | 566,0 ± 34,3 | 484,3 ± 13,8 | 498,3 ± 79,7 |
| life | 259,4 ± 3,3 | 133,3 ± 14,1 | 474,2 ± 7,4 | 246,6 ± 2,1 | 250,0 ± 2,7 |
| lzw | 297,0 ± 31,2 | 200,0 ± 19,5 | 1.496,7 ± 52,2 | 745,9 ± 12,4 | 751,0 ± 15,2 |
| matmul | 85,3 ± 2,1 | 21,5 ± 1,1 | 133,2 ± 2,8 | 52,4 ± 1,5 | 55,2 ± 1,2 |
| merge-sort | 244,5 ± 16,4 | 137,0 ± 6,5 | 632,5 ± 13,4 | 271,1 ± 7,1 | 274,5 ± 18,8 |
| parser-tables | 235,4 ± 48,7 | 167,8 ± 8,5 | 1.314,2 ± 38,0 | 723,8 ± 56,2 | 738,0 ± 91,3 |
| primes | 260,0 ± 8,5 | 135,7 ± 9,4 | 248,0 ± 6,1 | 145,8 ± 8,0 | 148,6 ± 11,2 |
| sat-solver | 899,4 ± 9,3 | 586,9 ± 10,7 | 1.769,9 ± 74,4 | 1.210,8 ± 25,2 | 1.243,3 ± 95,0 |
| search-tree | 329,1 ± 31,8 | 355,3 ± 22,1 | 649,6 ± 29,5 | 383,6 ± 17,5 | 384,1 ± 21,4 |
| spatial-index | 318,0 ± 47,4 | 274,8 ± 19,2 | 1.089,2 ± 26,9 | 569,3 ± 24,4 | 600,5 ± 38,9 |
| text-columns | 27,1 ± 2,9 | 21,7 ± 1,9 | 169,1 ± 5,5 | 49,5 ± 0,8 | 52,5 ± 4,7 |
| word-count | 153,1 ± 4,4 | 95,2 ± 5,1 | 739,0 ± 25,6 | 271,3 ± 13,8 | 268,3 ± 39,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [921838b](commits/921838b6567332b9844cb7155dae68700587e52a/README.md) | 2026-12-24 16:40 | 79 de 79 | 0 | 0 |
| [bf3cd3f](commits/bf3cd3f432e5be8aff1adf7c7985ca323cfa6143/README.md) | 2026-12-24 11:34 | 62 de 62 | 0 | 0 |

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

Último commit: [49e6853](commits/49e68533383639eb4284251a8aae39a0dbd35bbd/README.md), types com SHA-256 47c2a00fd746, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 505,7 ± 21,9 | 148,9 ± 5,3 | não medido | 226,6 ± 4,7 | 273,9 ± 7,4 |
| calculator | 308,9 ± 8,1 | 289,6 ± 6,8 | não medido | 169,0 ± 3,6 | 211,4 ± 5,7 |
| crc32c | 4.945,6 ± 279,5 | 980,1 ± 14,6 | não medido | 870,8 ± 68,4 | 935,2 ± 31,7 |
| crc32c-raw | 440,9 ± 14,2 | 309,2 ± 3,8 | não medido | 274,4 ± 5,8 | 312,1 ± 7,1 |
| csv-sum | 317,8 ± 5,5 | 311,8 ± 5,2 | não medido | 192,3 ± 5,2 | 226,5 ± 5,2 |
| exit-zero | 30,0 ± 1,4 | 29,9 ± 1,0 | não medido | 29,3 ± 1,9 | 63,7 ± 3,2 |
| fibonacci | 180,9 ± 3,2 | 111,7 ± 7,5 | não medido | 165,0 ± 3,4 | 204,3 ± 9,9 |
| graph-coloring | 249,5 ± 16,8 | 164,1 ± 10,0 | não medido | 581,7 ± 30,4 | 628,3 ± 46,2 |
| grep | 106,4 ± 8,0 | 90,5 ± 6,3 | não medido | 118,0 ± 5,3 | 157,6 ± 7,5 |
| json-reader | 693,6 ± 78,4 | 596,8 ± 52,5 | não medido | 556,5 ± 69,9 | 580,5 ± 26,4 |
| life | 317,2 ± 13,2 | 171,2 ± 3,2 | não medido | 278,9 ± 6,8 | 316,0 ± 8,2 |
| lzw | 339,1 ± 7,0 | 247,4 ± 3,8 | não medido | 793,0 ± 48,8 | 831,5 ± 19,9 |
| matmul | 113,8 ± 2,9 | 50,3 ± 2,0 | não medido | 79,5 ± 2,7 | 120,2 ± 3,6 |
| merge-sort | 327,6 ± 4,0 | 245,8 ± 1,9 | não medido | 291,2 ± 4,8 | 328,8 ± 6,4 |
| parser-tables | 379,7 ± 4,2 | 342,0 ± 5,4 | não medido | 704,4 ± 11,6 | 751,6 ± 15,8 |
| primes | 269,2 ± 3,9 | 152,3 ± 3,3 | não medido | 158,0 ± 2,0 | 192,8 ± 2,7 |
| sat-solver | 921,0 ± 2,0 | 593,9 ± 3,4 | não medido | 1.208,0 ± 7,2 | 1.247,9 ± 7,5 |
| search-tree | 388,5 ± 7,7 | 441,2 ± 4,7 | não medido | 380,6 ± 11,7 | 410,1 ± 12,4 |
| spatial-index | 360,3 ± 5,2 | 323,1 ± 5,9 | não medido | 567,0 ± 11,3 | 610,2 ± 17,1 |
| text-columns | 76,9 ± 1,2 | 68,7 ± 1,4 | não medido | 75,6 ± 1,3 | 110,5 ± 1,9 |
| word-count | 177,2 ± 1,9 | 122,3 ± 2,8 | não medido | 278,9 ± 7,7 | 314,8 ± 10,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [921838b](commits/921838b6567332b9844cb7155dae68700587e52a/README.md) | 2026-12-24 17:12 | 79 de 79 | 0 | 0 |
| [bf3cd3f](commits/bf3cd3f432e5be8aff1adf7c7985ca323cfa6143/README.md) | 2026-12-24 11:48 | 62 de 62 | 0 | 0 |
