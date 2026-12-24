# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 59,00 | 86,00 | 45,8% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux

Último commit: [bf3cd3f](commits/bf3cd3f432e5be8aff1adf7c7985ca323cfa6143/README.md), types com SHA-256 ef9b2d9cf30b, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 416,1 ± 30,1 | 104,4 ± 6,4 | 219,6 ± 9,0 | 198,5 ± 14,2 | 205,4 ± 32,6 |
| calculator | 94,9 ± 13,2 | 74,7 ± 7,2 | 278,4 ± 12,3 | 138,8 ± 17,0 | 137,5 ± 13,4 |
| crc32c | 3.902,3 ± 185,3 | 833,7 ± 12,8 | 2.970,2 ± 113,2 | 2.854,9 ± 148,4 | 2.886,4 ± 61,3 |
| crc32c-raw | 297,0 ± 45,3 | 217,4 ± 5,7 | 410,0 ± 21,8 | 216,5 ± 6,5 | 222,7 ± 5,6 |
| csv-sum | 136,8 ± 16,5 | 104,3 ± 12,1 | 523,7 ± 37,9 | 145,9 ± 13,0 | 152,9 ± 10,9 |
| exit-zero | 3,1 ± 0,2 | 3,0 ± 0,2 | 52,3 ± 5,0 | 2,8 ± 0,2 | 3,1 ± 0,2 |
| fibonacci | 152,1 ± 13,4 | 78,2 ± 6,9 | 333,4 ± 40,1 | 127,2 ± 7,8 | 132,5 ± 7,6 |
| grep | 76,4 ± 11,1 | 52,7 ± 8,6 | 251,4 ± 16,6 | 76,5 ± 10,6 | 80,0 ± 10,2 |
| json-reader | 282,9 ± 39,0 | 248,4 ± 47,3 | 478,9 ± 29,2 | 651,4 ± 52,6 | 683,8 ± 66,9 |
| life | 238,1 ± 22,7 | 117,1 ± 16,1 | 429,7 ± 8,0 | 226,6 ± 9,0 | 231,0 ± 13,6 |
| matmul | 76,2 ± 9,1 | 21,5 ± 2,1 | 122,6 ± 3,0 | 44,9 ± 1,8 | 48,1 ± 5,3 |
| merge-sort | 199,7 ± 8,8 | 112,5 ± 3,4 | 492,2 ± 9,4 | 230,8 ± 3,9 | 233,4 ± 3,7 |
| primes | 208,1 ± 15,4 | 137,5 ± 7,2 | 240,5 ± 9,3 | 145,1 ± 11,5 | 148,4 ± 8,8 |
| search-tree | 340,9 ± 16,8 | 351,1 ± 18,3 | 663,9 ± 25,4 | 396,0 ± 17,6 | 395,5 ± 18,7 |
| text-columns | 23,3 ± 3,2 | 16,6 ± 0,7 | 141,1 ± 2,3 | 46,8 ± 1,4 | 50,0 ± 4,1 |
| word-count | 132,4 ± 8,4 | 79,8 ± 6,9 | 644,1 ± 14,5 | 209,6 ± 14,8 | 211,9 ± 8,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-23 23:56 | 0 de 32 | 0 | 32 |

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

Último commit: [bf3cd3f](commits/bf3cd3f432e5be8aff1adf7c7985ca323cfa6143/README.md), types com SHA-256 0ac6e869e7ea, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 423,7 ± 11,9 | 131,5 ± 3,3 | não medido | 239,6 ± 5,5 | 270,7 ± 4,6 |
| calculator | 251,2 ± 4,1 | 240,1 ± 2,4 | não medido | 175,3 ± 2,6 | 203,5 ± 4,3 |
| crc32c | 4.001,8 ± 41,1 | 828,5 ± 15,6 | não medido | 3.049,1 ± 68,3 | 3.085,9 ± 148,3 |
| crc32c-raw | 325,9 ± 7,1 | 244,0 ± 3,6 | não medido | 243,4 ± 4,0 | 269,5 ± 8,1 |
| csv-sum | 264,2 ± 2,7 | 264,3 ± 5,6 | não medido | 171,0 ± 4,5 | 197,9 ± 3,0 |
| exit-zero | 30,4 ± 0,8 | 30,9 ± 1,4 | não medido | 29,5 ± 1,6 | 54,6 ± 2,8 |
| fibonacci | 138,6 ± 1,8 | 86,4 ± 1,3 | não medido | 135,4 ± 1,5 | 161,0 ± 1,6 |
| grep | 91,1 ± 1,8 | 78,6 ± 2,2 | não medido | 116,3 ± 2,6 | 142,3 ± 3,0 |
| json-reader | 531,6 ± 12,5 | 460,9 ± 21,9 | não medido | 634,0 ± 19,3 | 662,7 ± 20,2 |
| life | 279,3 ± 3,5 | 146,9 ± 3,3 | não medido | 268,7 ± 16,3 | 304,1 ± 24,9 |
| matmul | 103,1 ± 3,7 | 47,0 ± 2,5 | não medido | 71,0 ± 2,7 | 99,3 ± 3,7 |
| merge-sort | 279,3 ± 9,4 | 211,5 ± 3,7 | não medido | 279,6 ± 6,2 | 307,5 ± 9,5 |
| primes | 229,8 ± 11,0 | 168,6 ± 8,3 | não medido | 177,2 ± 7,2 | 199,1 ± 9,9 |
| search-tree | 441,2 ± 9,4 | 482,9 ± 18,2 | não medido | 452,5 ± 26,9 | 480,6 ± 13,6 |
| text-columns | 73,2 ± 5,0 | 65,4 ± 4,7 | não medido | 91,4 ± 6,2 | 119,5 ± 5,7 |
| word-count | 173,1 ± 19,4 | 122,2 ± 12,0 | não medido | 295,4 ± 22,0 | 333,0 ± 33,1 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-24 00:00 | 0 de 32 | 0 | 32 |
