# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 10.632 | 12.388 | 16,5% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 10.792 | 12.404 | 14,9% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 40.246 | 46.937 | 16,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 22.732 | 25.359 | 11,6% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.087 | 20,1% |  |
| Linux | lzw | instruções | medidas anteriores | 4.393.124.101 | 4.701.810.186 | 7,0% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.259 | 34.206 | 16,9% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.513 | 33,7% |  |
| Linux | primes | bytes do binário | medidas anteriores | 11.205 | 12.401 | 10,7% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.613 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.126 | 20,9% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 22.996 | 25.415 | 10,5% |  |
| Linux | exit-zero | instruções | versão 0.2.0 | 86,00 | 116,00 | 34,9% |  |
| Linux | graph-coloring | bytes do binário | versão 0.2.0 | 41.638 | 46.937 | 12,7% |  |
| Linux | life | bytes do binário | versão 0.2.0 | 20.892 | 25.087 | 20,1% |  |
| Linux | lzw | instruções | versão 0.2.0 | 4.393.636.555 | 4.701.810.186 | 7,0% |  |
| Linux | lzw | bytes do binário | versão 0.2.0 | 29.595 | 34.206 | 15,6% |  |
| Linux | matmul | bytes do binário | versão 0.2.0 | 12.350 | 16.513 | 33,7% |  |
| Linux | sat-solver | bytes do binário | versão 0.2.0 | 37.778 | 42.613 | 12,8% |  |
| Linux | search-tree | bytes do binário | versão 0.2.0 | 20.787 | 25.126 | 20,9% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 40.448 | 11,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 27.648 | 10,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 71.680 | 11,1% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| Windows (Wine) | fibonacci | bytes do binário | versão 0.2.0 | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | graph-coloring | bytes do binário | versão 0.2.0 | 36.352 | 40.448 | 11,3% |  |
| Windows (Wine) | lzw | bytes do binário | versão 0.2.0 | 25.088 | 27.648 | 10,2% |  |
| Windows (Wine) | matmul | bytes do binário | versão 0.2.0 | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | versão 0.2.0 | 65.024 | 71.680 | 10,2% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows (Wine) | matmul | tempo do binário, em vezes o C -O0 | medidas anteriores | 0,69 | 0,89 | 28,8% | 0,70 |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,98 | 1,25 | 27,9% | 1,04 |

## Linux

Último commit: [7cd58da](commits/7cd58daf7d8fc85d76b0b7398d8f2daedb6f32e1/README.md), types com SHA-256 5d7a050c7ce6, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 459,7 ± 22,8 | 117,8 ± 18,1 | 245,2 ± 11,2 | 221,6 ± 7,6 | 229,2 ± 23,7 |
| calculator | 137,8 ± 34,6 | 88,0 ± 20,9 | 306,8 ± 18,1 | 163,6 ± 15,4 | 164,2 ± 9,6 |
| crc32c | 4.610,9 ± 223,2 | 913,8 ± 15,4 | 3.428,7 ± 159,0 | 3.560,4 ± 295,2 | 3.526,2 ± 129,0 |
| crc32c-raw | 373,0 ± 17,8 | 249,3 ± 3,7 | 424,8 ± 6,2 | 226,0 ± 11,9 | 227,0 ± 6,9 |
| csv-sum | 113,8 ± 21,4 | 108,8 ± 12,3 | 430,9 ± 25,1 | 134,4 ± 3,4 | 142,2 ± 18,0 |
| exit-zero | 2,4 ± 0,1 | 2,4 ± 0,1 | 45,0 ± 1,5 | 1,9 ± 0,1 | 2,7 ± 0,2 |
| fibonacci | 168,8 ± 11,1 | 84,3 ± 7,0 | 322,9 ± 8,5 | 142,0 ± 7,7 | 143,3 ± 5,3 |
| graph-coloring | 201,0 ± 17,9 | 128,0 ± 14,4 | 1.002,9 ± 45,6 | 509,1 ± 17,1 | 525,2 ± 88,1 |
| grep | 72,0 ± 11,9 | 52,9 ± 10,3 | 261,1 ± 26,7 | 83,4 ± 15,0 | 95,8 ± 17,2 |
| json-reader | 338,0 ± 82,4 | 243,7 ± 70,2 | 557,8 ± 55,3 | 576,7 ± 84,0 | 622,8 ± 86,7 |
| life | 369,9 ± 51,0 | 176,8 ± 31,1 | 469,6 ± 33,5 | 367,7 ± 56,6 | 378,0 ± 57,3 |
| lzw | 297,8 ± 25,6 | 193,8 ± 17,3 | 1.316,9 ± 35,0 | 731,8 ± 53,5 | 759,1 ± 90,1 |
| matmul | 83,7 ± 8,2 | 21,2 ± 1,9 | 122,4 ± 4,1 | 54,4 ± 1,8 | 57,0 ± 6,1 |
| merge-sort | 221,5 ± 12,6 | 129,6 ± 10,9 | 482,3 ± 10,0 | 247,5 ± 2,3 | 249,3 ± 16,0 |
| parser-tables | 181,0 ± 14,5 | 132,2 ± 4,9 | 1.055,0 ± 62,5 | 568,3 ± 7,2 | 572,6 ± 29,0 |
| primes | 219,6 ± 2,5 | 104,7 ± 1,8 | 207,8 ± 3,2 | 125,8 ± 2,3 | 126,1 ± 1,3 |
| sat-solver | 860,1 ± 23,9 | 566,0 ± 17,2 | 1.652,5 ± 94,2 | 1.162,8 ± 32,4 | 1.157,5 ± 41,7 |
| search-tree | 294,4 ± 16,9 | 322,4 ± 17,7 | 580,5 ± 30,8 | 343,2 ± 40,6 | 330,9 ± 27,9 |
| spatial-index | 295,7 ± 15,3 | 255,7 ± 26,7 | 947,8 ± 84,3 | 501,4 ± 44,2 | 503,5 ± 72,5 |
| text-columns | 32,6 ± 3,7 | 23,4 ± 2,8 | 163,1 ± 10,2 | 54,7 ± 7,1 | 64,2 ± 10,3 |
| word-count | 148,1 ± 18,5 | 89,8 ± 8,0 | 701,8 ± 44,5 | 242,7 ± 26,7 | 245,4 ± 27,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [cbce443](commits/cbce443a2d7567e6c30dc869b5ceedb87bee52d4/README.md) | 2026-12-24 10:57 | 62 de 62 | 0 | 0 |
| [ef0294e](commits/ef0294e6a886c720b8f0d6aab8e04276d2d9ea3b/README.md) | 2026-12-24 09:37 | 62 de 62 | 0 | 0 |
| [6b2fc88](commits/6b2fc88f7800d25e50242d49e70203d203acbaa3/README.md) | 2026-12-24 09:34 | 62 de 62 | 0 | 0 |
| [692eb4f](commits/692eb4f5612762c2553fd18cc7966fcc1b70ac8b/README.md) | 2026-12-24 08:50 | 52 de 52 | 0 | 0 |
| [25b5c1a](commits/25b5c1a131f36fb725b0efe8c68d23b1e9b00e85/README.md) | 2026-12-24 08:24 | 52 de 52 | 0 | 0 |
| [5214e20](commits/5214e20d840522e9f8cc13a6023e975984349240/README.md) | 2026-12-24 07:10 | 52 de 52 | 0 | 0 |
| [cfbe775](commits/cfbe7750f0cbd24d4a0b4ce4560720871bdd3c8f/README.md) | 2026-12-24 06:16 | 52 de 52 | 0 | 0 |
| [646da92](commits/646da92148bce55559ab233841a3367a303e1271/README.md) | 2026-12-24 05:21 | 52 de 52 | 0 | 0 |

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

Último commit: [7cd58da](commits/7cd58daf7d8fc85d76b0b7398d8f2daedb6f32e1/README.md), types com SHA-256 8069d7e020db, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 494,1 ± 64,5 | 147,8 ± 6,8 | não medido | 258,6 ± 11,4 | 301,2 ± 48,3 |
| calculator | 295,8 ± 6,0 | 280,4 ± 9,4 | não medido | 183,1 ± 3,1 | 217,3 ± 3,4 |
| crc32c | 5.466,8 ± 202,0 | 970,0 ± 10,4 | não medido | 3.830,1 ± 113,5 | 3.841,0 ± 248,5 |
| crc32c-raw | 519,0 ± 37,3 | 313,2 ± 21,9 | não medido | 272,5 ± 11,4 | 313,1 ± 11,2 |
| csv-sum | 365,1 ± 42,5 | 391,4 ± 46,6 | não medido | 201,5 ± 23,1 | 262,1 ± 21,3 |
| exit-zero | 37,6 ± 1,2 | 36,7 ± 1,2 | não medido | 35,3 ± 1,2 | 75,6 ± 1,3 |
| fibonacci | 209,3 ± 10,5 | 131,3 ± 6,6 | não medido | 182,1 ± 15,0 | 236,7 ± 14,8 |
| graph-coloring | 284,8 ± 22,8 | 182,7 ± 12,7 | não medido | 718,3 ± 86,4 | 769,6 ± 72,3 |
| grep | 130,1 ± 8,0 | 107,1 ± 8,4 | não medido | 136,7 ± 9,5 | 176,1 ± 5,4 |
| json-reader | 833,2 ± 109,9 | 690,7 ± 83,7 | não medido | 765,2 ± 62,2 | 797,2 ± 61,3 |
| life | 341,0 ± 46,0 | 180,2 ± 23,9 | não medido | 324,5 ± 64,6 | 350,8 ± 57,1 |
| lzw | 347,8 ± 22,8 | 259,2 ± 25,7 | não medido | 865,3 ± 52,2 | 960,0 ± 63,8 |
| matmul | 126,2 ± 10,8 | 58,5 ± 1,9 | não medido | 112,4 ± 13,4 | 157,4 ± 13,7 |
| merge-sort | 377,3 ± 28,0 | 284,2 ± 19,9 | não medido | 311,6 ± 21,6 | 375,6 ± 24,2 |
| parser-tables | 376,4 ± 31,5 | 361,7 ± 36,6 | não medido | 698,0 ± 77,6 | 753,8 ± 87,7 |
| primes | 265,2 ± 5,9 | 151,5 ± 6,4 | não medido | 163,6 ± 9,0 | 205,0 ± 10,3 |
| sat-solver | 973,1 ± 55,2 | 662,8 ± 59,3 | não medido | 1.372,3 ± 110,0 | 1.386,5 ± 94,8 |
| search-tree | 408,0 ± 36,2 | 450,2 ± 30,3 | não medido | 408,8 ± 31,6 | 470,9 ± 40,6 |
| spatial-index | 378,9 ± 45,8 | 330,1 ± 39,0 | não medido | 558,8 ± 25,8 | 606,1 ± 56,3 |
| text-columns | 78,8 ± 3,3 | 72,5 ± 8,3 | não medido | 79,7 ± 3,7 | 116,7 ± 7,1 |
| word-count | 179,2 ± 15,4 | 129,0 ± 7,1 | não medido | 261,3 ± 25,4 | 292,7 ± 33,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [cbce443](commits/cbce443a2d7567e6c30dc869b5ceedb87bee52d4/README.md) | 2026-12-24 11:11 | 62 de 62 | 0 | 0 |
| [ef0294e](commits/ef0294e6a886c720b8f0d6aab8e04276d2d9ea3b/README.md) | 2026-12-24 09:54 | 62 de 62 | 0 | 0 |
| [6b2fc88](commits/6b2fc88f7800d25e50242d49e70203d203acbaa3/README.md) | 2026-12-24 09:49 | 62 de 62 | 0 | 0 |
| [692eb4f](commits/692eb4f5612762c2553fd18cc7966fcc1b70ac8b/README.md) | 2026-12-24 09:10 | 52 de 52 | 0 | 0 |
| [25b5c1a](commits/25b5c1a131f36fb725b0efe8c68d23b1e9b00e85/README.md) | 2026-12-24 08:38 | 52 de 52 | 0 | 0 |
| [5214e20](commits/5214e20d840522e9f8cc13a6023e975984349240/README.md) | 2026-12-24 07:30 | 52 de 52 | 0 | 0 |
| [cfbe775](commits/cfbe7750f0cbd24d4a0b4ce4560720871bdd3c8f/README.md) | 2026-12-24 06:29 | 52 de 52 | 0 | 0 |
| [646da92](commits/646da92148bce55559ab233841a3367a303e1271/README.md) | 2026-12-24 05:35 | 52 de 52 | 0 | 0 |
