# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c-raw | tempo do binário, em vezes o C -O0 | 0,34 | 0,60 | 78,6% |  |
| Linux | crc32c-raw | tempo do runner, em vezes o C -O0 | 0,34 | 0,60 | 77,7% |  |
| Linux | exit-zero | bytes do binário | 10.632 | 12.358 | 16,2% |  |
| Linux | fibonacci | bytes do binário | 10.792 | 12.358 | 14,5% |  |
| Linux | grep | bytes do binário | 22.732 | 25.185 | 10,8% |  |
| Linux | primes | bytes do binário | 11.205 | 12.355 | 10,3% |  |
| Linux | text-columns | bytes do binário | 22.996 | 25.449 | 10,7% |  |
| Windows (Wine) | crc32c-raw | tempo do binário, em vezes o C -O0 | 0,34 | 0,62 | 82,9% |  |
| Windows (Wine) | crc32c-raw | tempo do runner, em vezes o C -O0 | 0,42 | 0,75 | 78,4% |  |
| Windows | crc32c-raw | bytes do binário | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | 10.773 | 12.373 | 14,9% |  |

## Linux

Último commit: [14cef46](commits/14cef463fc834ac7d62f9c3694fc0d4e22807664/README.md), types com SHA-256 ac1420d3507d, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 491,8 ± 44,3 | 132,1 ± 14,3 | 259,5 ± 29,1 | 234,5 ± 15,5 | 247,7 ± 13,9 |
| calculator | 109,0 ± 4,4 | 83,2 ± 2,4 | 333,8 ± 38,8 | 162,0 ± 4,4 | 164,3 ± 7,8 |
| crc32c | 4.651,5 ± 63,4 | 932,7 ± 10,0 | 3.398,9 ± 56,5 | 3.350,3 ± 40,2 | 3.379,9 ± 79,8 |
| crc32c-raw | 430,7 ± 10,4 | 286,0 ± 6,4 | 498,7 ± 15,9 | 259,9 ± 6,2 | 259,3 ± 3,7 |
| csv-sum | 145,8 ± 16,6 | 140,8 ± 16,9 | 569,0 ± 70,8 | 183,3 ± 22,9 | 187,1 ± 22,1 |
| exit-zero | 2,5 ± 0,1 | 2,5 ± 0,1 | 47,6 ± 1,6 | 2,2 ± 0,2 | 2,8 ± 0,2 |
| fibonacci | 173,4 ± 2,7 | 85,5 ± 2,1 | 334,6 ± 7,2 | 132,2 ± 1,5 | 133,8 ± 3,9 |
| graph-coloring | 204,8 ± 2,3 | 125,5 ± 2,5 | 1.022,7 ± 33,2 | 513,2 ± 6,8 | 520,6 ± 16,0 |
| grep | 65,6 ± 0,8 | 45,9 ± 0,5 | 238,2 ± 3,1 | 72,4 ± 0,9 | 76,8 ± 1,1 |
| json-reader | 300,2 ± 2,4 | 222,0 ± 2,9 | 467,9 ± 7,9 | 492,9 ± 9,1 | 494,1 ± 10,0 |
| life | 257,6 ± 3,0 | 130,2 ± 2,4 | 442,7 ± 5,8 | 249,6 ± 4,3 | 254,1 ± 4,2 |
| lzw | 278,0 ± 12,1 | 187,1 ± 3,2 | 1.282,0 ± 29,1 | 710,5 ± 11,2 | 715,2 ± 16,3 |
| matmul | 82,6 ± 1,8 | 20,6 ± 1,0 | 121,7 ± 2,2 | 48,7 ± 0,6 | 52,1 ± 2,1 |
| merge-sort | 227,1 ± 2,3 | 129,6 ± 8,7 | 501,7 ± 12,1 | 252,4 ± 3,0 | 255,4 ± 8,8 |
| parser-tables | 183,1 ± 4,8 | 138,6 ± 20,5 | 1.048,3 ± 32,9 | 616,1 ± 14,4 | 614,6 ± 20,8 |
| primes | 225,4 ± 4,5 | 110,2 ± 7,9 | 220,4 ± 3,5 | 127,4 ± 2,3 | 130,1 ± 9,3 |
| sat-solver | 891,6 ± 9,5 | 580,9 ± 5,1 | 1.670,9 ± 29,3 | 1.188,3 ± 14,7 | 1.190,4 ± 15,1 |
| search-tree | 279,0 ± 8,0 | 304,0 ± 5,4 | 526,3 ± 7,7 | 306,2 ± 9,6 | 312,3 ± 10,6 |
| spatial-index | 290,3 ± 2,4 | 249,5 ± 2,5 | 862,7 ± 13,1 | 484,4 ± 12,9 | 487,2 ± 9,0 |
| text-columns | 24,9 ± 0,4 | 18,7 ± 0,4 | 149,1 ± 1,8 | 50,4 ± 0,7 | 54,7 ± 0,9 |
| word-count | 145,8 ± 1,5 | 86,9 ± 0,7 | 624,2 ± 8,7 | 209,7 ± 3,9 | 213,3 ± 3,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [4559a9a](commits/4559a9ae0615e6134aa91ae9af57204d0072154b/README.md) | 2026-12-24 05:13 | 52 de 52 | 0 | 0 |
| [30e5448](commits/30e5448750f410eef6610bde0ef4c224a624a2f0/README.md) | 2026-12-24 03:44 | 32 de 32 | 0 | 0 |
| [d68fe86](commits/d68fe86d4111c31ecfa6beabdb1be076f9abb944/README.md) | 2026-12-24 02:57 | 32 de 32 | 0 | 0 |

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

Último commit: [14cef46](commits/14cef463fc834ac7d62f9c3694fc0d4e22807664/README.md), types com SHA-256 c452712c6b59, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 464,6 ± 4,2 | 139,3 ± 2,2 | não medido | 260,8 ± 2,6 | 317,8 ± 4,1 |
| calculator | 291,4 ± 1,9 | 278,7 ± 1,5 | não medido | 196,9 ± 1,7 | 253,2 ± 2,2 |
| crc32c | 4.674,9 ± 26,0 | 944,3 ± 6,0 | não medido | 3.510,0 ± 21,4 | 3.555,0 ± 32,5 |
| crc32c-raw | 409,7 ± 6,8 | 286,4 ± 2,5 | não medido | 255,4 ± 1,7 | 308,9 ± 4,0 |
| csv-sum | 309,0 ± 6,6 | 305,7 ± 6,5 | não medido | 180,0 ± 3,9 | 239,1 ± 6,6 |
| exit-zero | 33,6 ± 1,5 | 31,9 ± 1,6 | não medido | 31,6 ± 1,4 | 94,1 ± 3,3 |
| fibonacci | 174,5 ± 1,6 | 105,5 ± 2,7 | não medido | 160,4 ± 4,7 | 217,3 ± 3,7 |
| graph-coloring | 240,7 ± 6,6 | 160,1 ± 7,0 | não medido | 588,7 ± 19,4 | 651,5 ± 21,7 |
| grep | 100,7 ± 2,8 | 82,6 ± 2,2 | não medido | 123,5 ± 2,4 | 187,4 ± 5,5 |
| json-reader | 622,8 ± 31,0 | 532,5 ± 8,8 | não medido | 559,7 ± 11,1 | 627,2 ± 18,4 |
| life | 321,4 ± 7,8 | 171,4 ± 9,1 | não medido | 314,0 ± 10,7 | 374,4 ± 9,9 |
| lzw | 328,9 ± 11,0 | 234,7 ± 6,4 | não medido | 781,4 ± 20,9 | 851,6 ± 30,0 |
| matmul | 113,8 ± 2,7 | 52,2 ± 3,0 | não medido | 83,7 ± 3,4 | 154,5 ± 6,2 |
| merge-sort | 325,9 ± 7,8 | 244,0 ± 3,1 | não medido | 299,7 ± 5,4 | 359,3 ± 8,1 |
| parser-tables | 350,0 ± 16,5 | 306,2 ± 6,2 | não medido | 654,2 ± 9,9 | 717,6 ± 20,0 |
| primes | 260,8 ± 2,9 | 145,9 ± 1,9 | não medido | 157,3 ± 2,7 | 217,2 ± 4,9 |
| sat-solver | 926,6 ± 11,4 | 594,4 ± 8,6 | não medido | 1.242,9 ± 16,1 | 1.317,4 ± 15,3 |
| search-tree | 360,3 ± 7,8 | 396,1 ± 8,9 | não medido | 355,6 ± 9,0 | 415,0 ± 7,9 |
| spatial-index | 349,9 ± 4,6 | 314,5 ± 4,7 | não medido | 542,1 ± 13,5 | 604,1 ± 10,0 |
| text-columns | 81,3 ± 3,0 | 73,1 ± 3,1 | não medido | 97,6 ± 3,3 | 162,4 ± 5,9 |
| word-count | 180,5 ± 5,9 | 126,2 ± 3,2 | não medido | 276,2 ± 13,6 | 343,4 ± 8,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [4559a9a](commits/4559a9ae0615e6134aa91ae9af57204d0072154b/README.md) | 2026-12-24 05:26 | 52 de 52 | 0 | 0 |
| [30e5448](commits/30e5448750f410eef6610bde0ef4c224a624a2f0/README.md) | 2026-12-24 03:52 | 32 de 32 | 0 | 0 |
| [d68fe86](commits/d68fe86d4111c31ecfa6beabdb1be076f9abb944/README.md) | 2026-12-24 03:03 | 32 de 32 | 0 | 0 |
