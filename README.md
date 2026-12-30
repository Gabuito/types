# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real ou de uma máquina virtual, como diz cada parte.

## Regressões no último commit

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

## Linux

Último commit: [dd406fe](commits/dd406fea99bbed98192a5d4069b26f19344ef502/README.md), types com SHA-256 d8ea352554a7, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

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

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [921838b](commits/921838b6567332b9844cb7155dae68700587e52a/README.md) | 2026-12-24 16:40 | 79 de 79 | 0 | 0 |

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

Último commit: [dd406fe](commits/dd406fea99bbed98192a5d4069b26f19344ef502/README.md), types com SHA-256 c7cecddcfac3, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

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

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [921838b](commits/921838b6567332b9844cb7155dae68700587e52a/README.md) | 2026-12-24 17:12 | 79 de 79 | 0 | 0 |
