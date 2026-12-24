# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c-raw | tempo do binário, em vezes o C -O0 | 0,53 | 0,82 | 52,8% |  |
| Linux | crc32c-raw | tempo do runner, em vezes o C -O0 | 0,55 | 0,83 | 51,8% |  |
| Windows (Wine) | crc32c-raw | tempo do binário, em vezes o C -O0 | 0,55 | 0,76 | 38,5% |  |
| Windows (Wine) | crc32c-raw | tempo do runner, em vezes o C -O0 | 0,62 | 0,94 | 51,4% |  |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 1,83 | 2,52 | 37,4% |  |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | 0,99 | 1,26 | 27,3% |  |
| Windows (Wine) | text-columns | tempo do runner, em vezes o C -O0 | 1,66 | 2,09 | 25,8% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows (Wine) | json-reader | tempo do runner, em vezes o C -O0 | 1,12 | 1,41 | 25,5% | 1,40 |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux

Último commit: [8f961d8](commits/8f961d87e2ac67890ec425d400f68c687dd42adc/README.md), types com SHA-256 7df50a4a6b74, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 376,0 ± 29,8 | 90,0 ± 6,5 | 200,3 ± 23,9 | 175,7 ± 13,7 | 178,4 ± 10,7 |
| calculator | 77,1 ± 2,2 | 58,6 ± 2,3 | 224,0 ± 10,0 | 110,2 ± 5,3 | 111,5 ± 4,0 |
| crc32c | 3.459,9 ± 267,8 | 707,8 ± 11,1 | 2.538,8 ± 190,5 | 2.548,9 ± 224,4 | 2.487,7 ± 163,9 |
| crc32c-raw | 231,8 ± 33,0 | 189,4 ± 4,7 | 362,8 ± 35,3 | 189,3 ± 4,2 | 192,4 ± 5,3 |
| csv-sum | 92,0 ± 14,3 | 90,9 ± 10,9 | 447,3 ± 34,6 | 141,9 ± 12,6 | 141,0 ± 14,5 |
| exit-zero | 2,9 ± 0,3 | 3,0 ± 0,2 | 49,4 ± 3,7 | 2,7 ± 0,2 | 3,3 ± 0,3 |
| fibonacci | 127,4 ± 12,4 | 63,1 ± 8,1 | 321,4 ± 44,5 | 107,9 ± 8,0 | 109,5 ± 9,0 |
| graph-coloring | 174,1 ± 18,8 | 105,9 ± 7,8 | 1.030,3 ± 135,8 | 433,6 ± 40,1 | 420,1 ± 32,2 |
| grep | 53,0 ± 6,2 | 35,5 ± 2,0 | 209,7 ± 17,4 | 70,8 ± 9,6 | 73,1 ± 10,1 |
| json-reader | 219,4 ± 22,7 | 164,5 ± 6,6 | 388,4 ± 20,2 | 540,5 ± 17,5 | 541,2 ± 29,2 |
| life | 199,7 ± 6,5 | 100,7 ± 3,8 | 381,4 ± 18,9 | 191,0 ± 6,0 | 193,7 ± 6,1 |
| lzw | 247,5 ± 16,6 | 156,9 ± 12,3 | 1.293,2 ± 79,3 | 685,5 ± 54,2 | 704,7 ± 51,1 |
| matmul | 66,6 ± 3,3 | 16,8 ± 2,4 | 110,0 ± 8,6 | 42,0 ± 10,1 | 41,3 ± 7,3 |
| merge-sort | 173,7 ± 16,3 | 96,7 ± 4,6 | 457,0 ± 30,6 | 212,4 ± 19,6 | 206,9 ± 12,6 |
| parser-tables | 155,6 ± 20,2 | 115,1 ± 16,2 | 1.096,5 ± 71,5 | 661,7 ± 74,7 | 641,7 ± 50,2 |
| primes | 173,8 ± 15,0 | 110,4 ± 6,3 | 205,2 ± 20,2 | 120,6 ± 5,7 | 125,0 ± 9,0 |
| sat-solver | 693,7 ± 46,8 | 473,9 ± 37,1 | 1.570,2 ± 74,1 | 1.035,6 ± 71,6 | 1.038,4 ± 99,8 |
| search-tree | 332,2 ± 30,4 | 367,9 ± 26,5 | 667,6 ± 50,0 | 414,4 ± 36,7 | 431,8 ± 28,8 |
| spatial-index | 247,0 ± 18,0 | 220,1 ± 18,0 | 1.170,5 ± 120,5 | 636,7 ± 63,9 | 652,7 ± 54,1 |
| text-columns | 19,2 ± 3,3 | 14,5 ± 2,4 | 125,7 ± 17,2 | 38,4 ± 6,9 | 42,0 ± 5,9 |
| word-count | 120,4 ± 10,3 | 70,9 ± 5,6 | 610,4 ± 40,8 | 213,9 ± 20,4 | 201,1 ± 22,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [be2630c](commits/be2630cc4e7743c1db044a7bce97b6205bbc931d/README.md) | 2026-12-24 03:00 | 32 de 32 | 0 | 0 |
| [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md) | 2026-12-24 02:37 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 01:47 | 32 de 32 | 0 | 0 |
| [5747c62](commits/5747c6233c540ccc6d99adb7ada635050d50c17d/README.md) | 2026-12-24 01:37 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 00:56 | 32 de 32 | 0 | 0 |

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

Último commit: [8f961d8](commits/8f961d87e2ac67890ec425d400f68c687dd42adc/README.md), types com SHA-256 592fb6d7ec57, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 434,9 ± 32,0 | 128,4 ± 5,8 | não medido | 228,2 ± 15,1 | 288,0 ± 17,5 |
| calculator | 257,0 ± 20,7 | 234,4 ± 19,8 | não medido | 173,3 ± 10,9 | 228,0 ± 15,0 |
| crc32c | 3.699,4 ± 142,6 | 725,5 ± 10,9 | não medido | 2.782,7 ± 68,5 | 2.866,5 ± 97,0 |
| crc32c-raw | 282,1 ± 15,9 | 213,1 ± 5,4 | não medido | 214,6 ± 4,2 | 264,9 ± 5,6 |
| csv-sum | 241,9 ± 22,6 | 247,7 ± 13,0 | não medido | 166,1 ± 10,2 | 215,9 ± 15,1 |
| exit-zero | 30,0 ± 1,0 | 30,8 ± 2,1 | não medido | 28,8 ± 0,8 | 75,6 ± 1,4 |
| fibonacci | 124,2 ± 2,5 | 79,1 ± 1,7 | não medido | 120,6 ± 3,1 | 167,1 ± 3,0 |
| graph-coloring | 181,7 ± 2,4 | 121,4 ± 2,0 | não medido | 429,2 ± 2,9 | 480,8 ± 7,8 |
| grep | 81,9 ± 1,9 | 70,7 ± 1,1 | não medido | 100,0 ± 1,1 | 147,3 ± 1,7 |
| json-reader | 473,3 ± 19,3 | 415,0 ± 42,3 | não medido | 636,9 ± 67,5 | 667,2 ± 49,7 |
| life | 242,1 ± 3,2 | 129,4 ± 5,3 | não medido | 232,4 ± 4,8 | 281,1 ± 3,6 |
| lzw | 290,6 ± 15,9 | 205,3 ± 15,8 | não medido | 679,2 ± 36,5 | 735,9 ± 58,1 |
| matmul | 91,0 ± 3,0 | 44,7 ± 1,1 | não medido | 64,3 ± 2,4 | 114,4 ± 4,1 |
| merge-sort | 247,4 ± 8,4 | 185,2 ± 5,1 | não medido | 242,9 ± 5,7 | 293,6 ± 5,4 |
| parser-tables | 294,7 ± 40,7 | 267,1 ± 19,3 | não medido | 684,2 ± 45,8 | 748,6 ± 49,1 |
| primes | 201,1 ± 11,8 | 140,2 ± 9,7 | não medido | 147,0 ± 12,2 | 204,1 ± 15,3 |
| sat-solver | 768,6 ± 48,8 | 491,8 ± 23,7 | não medido | 1.163,3 ± 76,6 | 1.144,9 ± 72,7 |
| search-tree | 451,4 ± 21,6 | 492,7 ± 22,3 | não medido | 453,5 ± 28,7 | 511,4 ± 16,2 |
| spatial-index | 329,4 ± 42,6 | 292,5 ± 16,1 | não medido | 615,7 ± 31,5 | 665,3 ± 57,1 |
| text-columns | 65,4 ± 4,1 | 61,8 ± 5,8 | não medido | 84,1 ± 8,4 | 136,6 ± 4,5 |
| word-count | 150,6 ± 13,4 | 111,6 ± 10,2 | não medido | 269,1 ± 15,7 | 328,7 ± 19,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [be2630c](commits/be2630cc4e7743c1db044a7bce97b6205bbc931d/README.md) | 2026-12-24 03:08 | 32 de 32 | 0 | 0 |
| [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md) | 2026-12-24 02:45 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 01:54 | 32 de 32 | 0 | 0 |
| [5747c62](commits/5747c6233c540ccc6d99adb7ada635050d50c17d/README.md) | 2026-12-24 01:46 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:03 | 32 de 32 | 0 | 0 |
