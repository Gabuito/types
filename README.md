# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 86,00 | 53,6% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux

Último commit: [ef0294e](commits/ef0294e6a886c720b8f0d6aab8e04276d2d9ea3b/README.md), types com SHA-256 9b64e049badf, em Intel(R) Xeon(R) Processor @ 2.60GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 794,9 ± 94,8 | 206,0 ± 18,3 | 432,0 ± 59,2 | 390,6 ± 72,5 | 375,2 ± 61,7 |
| calculator | 116,8 ± 16,8 | 89,2 ± 26,7 | 410,4 ± 61,7 | 176,9 ± 24,9 | 183,1 ± 30,8 |
| crc32c | 4.754,9 ± 122,9 | 745,0 ± 12,7 | 2.935,9 ± 85,1 | 2.889,5 ± 56,7 | 2.896,6 ± 56,1 |
| crc32c-raw | 763,7 ± 15,3 | 224,3 ± 5,4 | 442,7 ± 13,7 | 257,0 ± 4,9 | 256,6 ± 4,3 |
| csv-sum | 116,9 ± 2,5 | 103,5 ± 1,6 | 477,1 ± 16,4 | 138,5 ± 3,3 | 141,2 ± 4,1 |
| exit-zero | 2,9 ± 0,1 | 3,1 ± 0,2 | 53,8 ± 1,6 | 2,4 ± 0,2 | 2,5 ± 0,2 |
| fibonacci | 140,1 ± 1,1 | 72,4 ± 0,7 | 334,5 ± 3,7 | 118,9 ± 0,8 | 118,9 ± 0,8 |
| grep | 71,3 ± 1,6 | 45,0 ± 0,8 | 265,9 ± 8,7 | 77,9 ± 1,8 | 79,0 ± 2,1 |
| json-reader | 324,8 ± 8,8 | 247,2 ± 4,3 | 557,9 ± 18,9 | 593,9 ± 18,4 | 589,9 ± 15,2 |
| life | 347,8 ± 6,2 | 125,1 ± 2,4 | 449,3 ± 11,1 | 388,1 ± 10,4 | 390,8 ± 10,3 |
| matmul | 85,7 ± 1,3 | 35,8 ± 0,7 | 140,5 ± 3,3 | 59,4 ± 1,1 | 61,9 ± 1,8 |
| merge-sort | 243,2 ± 4,2 | 112,2 ± 1,5 | 542,9 ± 18,7 | 280,8 ± 4,3 | 287,1 ± 7,3 |
| primes | 522,1 ± 28,0 | 280,8 ± 14,9 | 406,7 ± 16,6 | 303,4 ± 12,3 | 298,8 ± 9,9 |
| search-tree | 557,3 ± 35,6 | 398,3 ± 19,1 | 838,6 ± 28,2 | 527,0 ± 34,0 | 524,3 ± 26,7 |
| text-columns | 33,7 ± 6,6 | 22,6 ± 5,5 | 221,3 ± 29,6 | 70,6 ± 18,4 | 74,2 ± 15,8 |
| word-count | 166,0 ± 12,6 | 90,0 ± 5,6 | 770,3 ± 63,4 | 239,7 ± 14,5 | 244,0 ± 11,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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

Último commit: [ef0294e](commits/ef0294e6a886c720b8f0d6aab8e04276d2d9ea3b/README.md), types com SHA-256 ad8af8465766, em Intel(R) Xeon(R) Processor @ 2.60GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 635,0 ± 17,2 | 184,5 ± 6,9 | não medido | 329,7 ± 17,3 | 365,1 ± 16,2 |
| calculator | 322,0 ± 8,4 | 294,4 ± 7,1 | não medido | 211,8 ± 4,8 | 247,6 ± 6,9 |
| crc32c | 4.930,1 ± 90,6 | 794,3 ± 11,4 | não medido | 3.156,8 ± 52,8 | 3.163,6 ± 48,7 |
| crc32c-raw | 898,9 ± 11,4 | 286,2 ± 6,7 | não medido | 295,2 ± 5,3 | 328,2 ± 8,4 |
| csv-sum | 318,9 ± 4,7 | 337,6 ± 7,4 | não medido | 191,8 ± 5,2 | 223,1 ± 5,5 |
| exit-zero | 36,2 ± 1,3 | 35,4 ± 1,2 | não medido | 34,1 ± 2,0 | 67,1 ± 2,4 |
| fibonacci | 192,9 ± 2,3 | 108,0 ± 1,4 | não medido | 152,5 ± 1,7 | 184,8 ± 2,7 |
| grep | 112,7 ± 3,6 | 92,7 ± 2,2 | não medido | 133,3 ± 4,3 | 169,6 ± 3,9 |
| json-reader | 614,2 ± 10,7 | 521,5 ± 8,5 | não medido | 581,9 ± 13,2 | 603,7 ± 13,7 |
| life | 406,2 ± 7,5 | 166,1 ± 4,6 | não medido | 432,2 ± 9,3 | 462,2 ± 8,3 |
| matmul | 122,5 ± 4,0 | 69,9 ± 2,7 | não medido | 88,2 ± 3,2 | 121,9 ± 5,4 |
| merge-sort | 379,1 ± 12,6 | 250,5 ± 10,5 | não medido | 359,9 ± 11,9 | 393,1 ± 18,3 |
| primes | 537,8 ± 18,6 | 313,0 ± 12,1 | não medido | 328,1 ± 11,6 | 367,2 ± 17,3 |
| search-tree | 657,3 ± 24,1 | 567,5 ± 18,2 | não medido | 576,4 ± 28,4 | 623,4 ± 26,6 |
| text-columns | 104,0 ± 8,2 | 93,4 ± 4,3 | não medido | 125,9 ± 7,5 | 172,0 ± 20,4 |
| word-count | 210,4 ± 14,0 | 152,1 ± 7,6 | não medido | 330,1 ± 21,8 | 380,8 ± 15,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
