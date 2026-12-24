# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 59,00 | 86,00 | 45,8% |  |
| Linux | search-tree | bytes do binário | 29.139 | 32.682 | 12,2% |  |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 1,81 | 2,44 | 34,9% |  |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | 0,98 | 1,29 | 32,2% |  |
| Windows (Wine) | search-tree | bytes do binário | 27.648 | 31.232 | 13,0% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux

Último commit: [921838b](commits/921838b6567332b9844cb7155dae68700587e52a/README.md), types com SHA-256 f3a29ac4c17f, em Intel(R) Xeon(R) Processor @ 2.60GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 567,2 ± 12,3 | 140,7 ± 2,6 | 302,7 ± 8,7 | 252,9 ± 4,8 | 254,2 ± 8,4 |
| calculator | 107,1 ± 1,8 | 81,3 ± 2,1 | 347,8 ± 9,9 | 156,8 ± 3,6 | 159,1 ± 3,4 |
| crc32c | 5.287,3 ± 266,8 | 811,8 ± 25,6 | 3.238,3 ± 138,3 | 3.371,8 ± 257,2 | 3.298,9 ± 170,6 |
| crc32c-raw | 926,0 ± 69,1 | 283,0 ± 36,7 | 602,4 ± 92,3 | 296,7 ± 14,7 | 309,4 ± 17,0 |
| csv-sum | 172,4 ± 26,7 | 162,4 ± 30,3 | 700,8 ± 58,7 | 207,1 ± 23,3 | 207,8 ± 27,2 |
| exit-zero | 4,4 ± 0,4 | 4,6 ± 0,6 | 75,9 ± 5,1 | 3,7 ± 0,4 | 4,8 ± 0,5 |
| fibonacci | 190,2 ± 29,0 | 95,6 ± 16,3 | 559,4 ± 90,3 | 148,1 ± 16,9 | 154,3 ± 14,7 |
| graph-coloring | 243,2 ± 15,3 | 132,7 ± 5,1 | 1.472,6 ± 183,8 | 717,8 ± 67,0 | 724,5 ± 56,5 |
| grep | 71,7 ± 1,1 | 45,0 ± 0,7 | 270,0 ± 7,4 | 83,5 ± 1,5 | 87,2 ± 1,5 |
| json-reader | 347,6 ± 34,8 | 278,3 ± 32,5 | 617,8 ± 60,2 | 684,1 ± 60,7 | 675,3 ± 59,4 |
| life | 405,6 ± 28,7 | 142,9 ± 10,6 | 551,4 ± 29,6 | 475,0 ± 27,3 | 477,4 ± 37,7 |
| lzw | 556,0 ± 61,9 | 232,3 ± 32,1 | 1.888,1 ± 169,7 | 1.122,5 ± 132,1 | 1.197,0 ± 108,4 |
| matmul | 94,0 ± 3,2 | 37,1 ± 0,5 | 155,0 ± 8,3 | 71,4 ± 23,8 | 67,9 ± 5,5 |
| merge-sort | 270,3 ± 20,6 | 126,2 ± 11,4 | 626,0 ± 26,2 | 310,5 ± 23,7 | 320,4 ± 27,2 |
| parser-tables | 339,1 ± 33,3 | 217,2 ± 32,9 | 1.738,9 ± 108,7 | 1.027,5 ± 83,3 | 1.073,3 ± 79,6 |
| primes | 525,9 ± 16,6 | 320,5 ± 18,7 | 487,3 ± 27,3 | 344,1 ± 13,5 | 357,9 ± 17,3 |
| sat-solver | 1.327,8 ± 108,4 | 646,1 ± 59,5 | 2.597,3 ± 260,9 | 1.835,3 ± 233,5 | 1.850,5 ± 257,1 |
| search-tree | 795,2 ± 86,3 | 625,5 ± 74,9 | 1.261,0 ± 152,9 | 826,1 ± 101,5 | 824,8 ± 81,9 |
| spatial-index | 493,6 ± 50,7 | 410,0 ± 31,5 | 2.453,5 ± 262,2 | 1.343,7 ± 185,1 | 1.285,0 ± 182,3 |
| text-columns | 34,5 ± 6,8 | 28,0 ± 5,8 | 245,9 ± 22,8 | 82,3 ± 13,5 | 78,9 ± 14,1 |
| word-count | 187,6 ± 21,1 | 102,6 ± 15,8 | 882,4 ± 90,6 | 343,1 ± 44,4 | 335,9 ± 52,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [be2630c](commits/be2630cc4e7743c1db044a7bce97b6205bbc931d/README.md) | 2026-12-24 03:00 | 32 de 32 | 0 | 0 |
| [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md) | 2026-12-24 02:37 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 01:47 | 32 de 32 | 0 | 0 |
| [5747c62](commits/5747c6233c540ccc6d99adb7ada635050d50c17d/README.md) | 2026-12-24 01:37 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 00:56 | 32 de 32 | 0 | 0 |
| [9fe4e1a](commits/9fe4e1a69dc4a5ff7b4a539274735a75601173e6/README.md) | 2026-12-24 00:25 | 32 de 32 | 0 | 0 |
| [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md) | 2026-12-24 00:15 | 32 de 32 | 0 | 0 |

## WSL

Último commit: [6b2fc88](commits/6b2fc88f7800d25e50242d49e70203d203acbaa3/README.md), types com SHA-256 9b64e049badf, em um computador real.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 664,6 ± 27,6 | 110,8 ± 3,9 | 284,6 ± 10,3 | 196,6 ± 5,3 | 208,7 ± 8,0 |
| calculator | 88,8 ± 2,6 | 68,1 ± 2,3 | 334,5 ± 11,5 | 112,2 ± 4,8 | 122,6 ± 5,6 |
| crc32c | 2.990,4 ± 74,5 | 513,4 ± 29,9 | 1.807,5 ± 18,8 | 1.749,8 ± 18,0 | 1.760,0 ± 22,6 |
| crc32c-raw | 570,0 ± 57,5 | 243,8 ± 19,8 | 369,4 ± 11,4 | 173,6 ± 18,4 | 181,2 ± 16,6 |
| csv-sum | 96,8 ± 3,4 | 90,9 ± 3,3 | 483,1 ± 9,4 | 118,1 ± 2,6 | 129,4 ± 3,0 |
| exit-zero | 8,3 ± 0,2 | 8,3 ± 0,2 | 106,4 ± 2,2 | 4,2 ± 0,1 | 11,5 ± 0,2 |
| fibonacci | 111,2 ± 4,5 | 54,1 ± 1,0 | 337,9 ± 9,8 | 97,0 ± 4,0 | 105,7 ± 3,0 |
| grep | 54,1 ± 1,2 | 39,7 ± 0,9 | 284,7 ± 6,4 | 63,7 ± 1,8 | 75,5 ± 2,3 |
| json-reader | 246,7 ± 5,7 | 191,8 ± 5,6 | 537,9 ± 23,6 | 461,7 ± 17,2 | 473,9 ± 15,1 |
| life | 242,7 ± 2,1 | 89,9 ± 1,0 | 347,5 ± 8,1 | 318,8 ± 4,7 | 329,8 ± 7,1 |
| matmul | 82,6 ± 1,5 | 26,1 ± 0,5 | 153,8 ± 3,1 | 39,7 ± 0,9 | 49,8 ± 1,5 |
| merge-sort | 154,9 ± 2,2 | 84,3 ± 0,6 | 503,6 ± 16,3 | 160,1 ± 3,5 | 173,8 ± 4,1 |
| primes | 147,2 ± 1,8 | 66,3 ± 1,6 | 209,4 ± 3,5 | 75,1 ± 1,8 | 84,3 ± 1,4 |
| search-tree | 181,9 ± 3,4 | 171,8 ± 4,0 | 411,1 ± 9,4 | 171,0 ± 6,7 | 182,1 ± 5,1 |
| text-columns | 23,9 ± 1,1 | 19,0 ± 0,9 | 202,4 ± 12,1 | 38,4 ± 1,3 | 49,4 ± 2,3 |
| word-count | 92,8 ± 15,3 | 68,5 ± 7,9 | 957,9 ± 195,1 | 233,2 ± 88,3 | 253,0 ± 87,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.22.1.
Os arquivos estavam em um disco do Windows, o que pode aumentar o tempo de partida de cada programa.
O disco do Windows, visto pelo WSL, não aceita mkfifo e mostra todo arquivo como executável. Por isso o teste host parou no meio e não conta como falha da Types; as duas situações passaram no Linux da validação. Tempo com ruído em word-count.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64-wsl.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [6b2fc88](commits/6b2fc88f7800d25e50242d49e70203d203acbaa3/README.md) | 2026-12-24 10:30 | 62 de 62 | 0 | 0 |
| [d68fe86](commits/d68fe86d4111c31ecfa6beabdb1be076f9abb944/README.md) | 2026-12-24 03:26 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 02:11 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:17 | 32 de 32 | 0 | 0 |

## Windows

Último commit: [6b2fc88](commits/6b2fc88f7800d25e50242d49e70203d203acbaa3/README.md), types com SHA-256 ad8af8465766, em um computador real.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 726,6 ± 43,1 | 140,0 ± 16,7 | 308,5 ± 50,7 | 294,8 ± 29,8 | 312,7 ± 47,7 |
| calculator | 182,6 ± 8,8 | 160,9 ± 10,7 | 245,3 ± 8,6 | 116,4 ± 6,7 | 126,9 ± 6,2 |
| crc32c | 2.621,2 ± 132,2 | 462,0 ± 9,6 | 1.652,8 ± 47,0 | 2.007,9 ± 76,7 | 2.001,3 ± 74,6 |
| crc32c-raw | 543,6 ± 21,6 | 201,9 ± 18,8 | 280,3 ± 8,1 | 169,6 ± 8,1 | 174,2 ± 7,2 |
| csv-sum | 202,9 ± 26,3 | 192,0 ± 35,5 | 489,5 ± 16,0 | 126,6 ± 17,0 | 126,2 ± 19,0 |
| exit-zero | 7,3 ± 0,3 | 7,5 ± 0,5 | 49,2 ± 2,4 | 7,1 ± 0,2 | 16,3 ± 0,5 |
| fibonacci | 105,1 ± 22,8 | 53,9 ± 16,0 | 330,9 ± 37,2 | 113,7 ± 24,3 | 137,4 ± 20,3 |
| grep | 71,5 ± 18,4 | 51,6 ± 13,0 | 229,0 ± 29,4 | 80,4 ± 21,2 | 101,8 ± 16,8 |
| json-reader | 566,5 ± 72,9 | 535,1 ± 52,4 | 652,5 ± 45,7 | 521,6 ± 37,4 | 570,3 ± 54,3 |
| life | 277,1 ± 17,5 | 117,7 ± 9,2 | 293,9 ± 22,0 | 359,4 ± 12,1 | 366,5 ± 20,5 |
| matmul | 84,2 ± 1,7 | 26,9 ± 1,6 | 109,0 ± 10,4 | 46,3 ± 9,2 | 58,7 ± 3,2 |
| merge-sort | 224,6 ± 20,2 | 139,4 ± 13,4 | 416,9 ± 8,2 | 170,1 ± 10,0 | 188,1 ± 8,7 |
| primes | 131,4 ± 9,3 | 57,3 ± 8,4 | 141,7 ± 9,1 | 81,3 ± 10,4 | 94,8 ± 13,3 |
| search-tree | 228,1 ± 11,4 | 195,4 ± 15,3 | 378,4 ± 18,9 | 194,6 ± 10,7 | 203,0 ± 18,1 |
| text-columns | 38,6 ± 9,9 | 29,2 ± 9,2 | 198,5 ± 32,3 | 46,6 ± 14,9 | 62,6 ± 14,6 |
| word-count | 110,3 ± 14,0 | 78,7 ± 4,5 | 548,4 ± 28,7 | 153,6 ± 23,0 | 179,8 ± 22,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v24.18.0.
Tempos com ruído nos programas curtos.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [6b2fc88](commits/6b2fc88f7800d25e50242d49e70203d203acbaa3/README.md) | 2026-12-24 10:14 | 62 de 62 | 0 | 0 |
| [d68fe86](commits/d68fe86d4111c31ecfa6beabdb1be076f9abb944/README.md) | 2026-12-24 03:19 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 02:03 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:11 | 32 de 32 | 0 | 0 |

## Windows (Wine)

Último commit: [921838b](commits/921838b6567332b9844cb7155dae68700587e52a/README.md), types com SHA-256 5cbac70f3218, em Intel(R) Xeon(R) Processor @ 2.60GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 747,1 ± 96,9 | 223,4 ± 14,9 | não medido | 385,9 ± 35,6 | 466,2 ± 35,4 |
| calculator | 446,5 ± 83,0 | 395,0 ± 69,2 | não medido | 312,4 ± 35,7 | 419,5 ± 42,5 |
| crc32c | 5.965,5 ± 292,5 | 905,2 ± 25,8 | não medido | 3.945,2 ± 188,5 | 3.876,8 ± 391,7 |
| crc32c-raw | 1.008,3 ± 25,5 | 341,8 ± 22,2 | não medido | 344,5 ± 10,8 | 416,9 ± 15,8 |
| csv-sum | 401,4 ± 44,2 | 394,9 ± 27,9 | não medido | 236,9 ± 22,0 | 333,2 ± 32,0 |
| exit-zero | 47,8 ± 1,4 | 47,5 ± 1,7 | não medido | 45,7 ± 1,1 | 116,6 ± 4,0 |
| fibonacci | 227,1 ± 15,7 | 127,9 ± 4,6 | não medido | 180,5 ± 8,3 | 250,4 ± 15,2 |
| graph-coloring | 296,5 ± 11,1 | 181,4 ± 3,2 | não medido | 791,1 ± 38,8 | 865,2 ± 27,5 |
| grep | 125,4 ± 4,6 | 102,4 ± 3,3 | não medido | 149,8 ± 8,7 | 224,4 ± 13,4 |
| json-reader | 782,3 ± 63,0 | 652,8 ± 60,1 | não medido | 788,6 ± 42,6 | 891,4 ± 58,2 |
| life | 442,9 ± 23,8 | 186,2 ± 20,4 | não medido | 473,8 ± 32,7 | 544,5 ± 25,3 |
| lzw | 563,5 ± 32,2 | 293,6 ± 16,9 | não medido | 1.124,3 ± 64,6 | 1.186,2 ± 35,7 |
| matmul | 144,4 ± 9,3 | 81,4 ± 2,5 | não medido | 105,2 ± 10,5 | 187,0 ± 15,1 |
| merge-sort | 467,1 ± 31,6 | 301,5 ± 30,3 | não medido | 430,5 ± 21,3 | 511,6 ± 25,8 |
| parser-tables | 561,7 ± 54,6 | 444,5 ± 35,9 | não medido | 1.100,8 ± 80,0 | 1.194,7 ± 101,6 |
| primes | 531,3 ± 16,1 | 370,7 ± 18,1 | não medido | 395,9 ± 18,1 | 458,8 ± 9,1 |
| sat-solver | 1.348,3 ± 65,9 | 719,3 ± 49,5 | não medido | 1.962,5 ± 128,7 | 2.094,5 ± 169,0 |
| search-tree | 816,3 ± 50,7 | 691,3 ± 35,3 | não medido | 718,1 ± 50,5 | 805,8 ± 29,9 |
| spatial-index | 662,6 ± 50,6 | 522,6 ± 38,6 | não medido | 1.473,5 ± 86,9 | 1.467,4 ± 104,8 |
| text-columns | 124,2 ± 11,5 | 115,7 ± 9,8 | não medido | 162,8 ± 11,8 | 244,6 ± 14,4 |
| word-count | 248,9 ± 37,5 | 169,8 ± 10,0 | não medido | 419,6 ± 37,3 | 526,9 ± 46,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [be2630c](commits/be2630cc4e7743c1db044a7bce97b6205bbc931d/README.md) | 2026-12-24 03:08 | 32 de 32 | 0 | 0 |
| [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md) | 2026-12-24 02:45 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 01:54 | 32 de 32 | 0 | 0 |
| [5747c62](commits/5747c6233c540ccc6d99adb7ada635050d50c17d/README.md) | 2026-12-24 01:46 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:03 | 32 de 32 | 0 | 0 |
| [9fe4e1a](commits/9fe4e1a69dc4a5ff7b4a539274735a75601173e6/README.md) | 2026-12-24 00:32 | 32 de 32 | 0 | 0 |
| [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md) | 2026-12-24 00:23 | 32 de 32 | 0 | 0 |
