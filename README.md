# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | bytes do binário | 10.632 | 12.353 | 16,2% |  |
| Linux | fibonacci | bytes do binário | 10.792 | 12.353 | 14,5% |  |
| Linux | grep | bytes do binário | 22.732 | 25.180 | 10,8% |  |
| Linux | primes | bytes do binário | 11.205 | 12.350 | 10,2% |  |
| Linux | text-columns | bytes do binário | 22.996 | 25.444 | 10,6% |  |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 1,87 | 2,99 | 59,5% |  |
| Windows (Wine) | grep | tempo do runner, em vezes o C -O0 | 1,60 | 2,11 | 31,8% | 2,02 |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | 1,05 | 1,44 | 37,0% |  |
| Windows (Wine) | text-columns | tempo do runner, em vezes o C -O0 | 1,68 | 2,30 | 37,2% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux

Último commit: [1eb3711](commits/1eb3711ba476d1bc176785207291f89d67693ba9/README.md), types com SHA-256 8034f2d84765, em Intel(R) Xeon(R) Processor @ 2.60GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 540,1 ± 4,6 | 133,2 ± 1,8 | 292,7 ± 4,2 | 236,5 ± 4,4 | 241,7 ± 5,6 |
| calculator | 107,8 ± 2,0 | 81,2 ± 1,5 | 369,9 ± 13,2 | 162,6 ± 3,9 | 164,3 ± 3,7 |
| crc32c | 4.781,7 ± 106,7 | 749,9 ± 13,9 | 2.963,2 ± 108,4 | 2.925,1 ± 89,5 | 2.919,5 ± 110,9 |
| crc32c-raw | 759,8 ± 6,0 | 225,1 ± 2,2 | 439,0 ± 5,3 | 257,9 ± 1,6 | 259,4 ± 1,5 |
| csv-sum | 114,7 ± 0,7 | 103,0 ± 1,0 | 488,4 ± 10,7 | 146,6 ± 1,6 | 151,5 ± 1,9 |
| exit-zero | 3,1 ± 0,1 | 3,2 ± 0,2 | 60,4 ± 1,6 | 2,4 ± 0,1 | 3,8 ± 0,2 |
| fibonacci | 140,5 ± 1,1 | 72,5 ± 0,6 | 343,1 ± 2,7 | 108,4 ± 0,5 | 109,5 ± 0,6 |
| graph-coloring | 217,7 ± 4,1 | 119,3 ± 1,9 | 1.227,0 ± 23,4 | 600,4 ± 17,3 | 602,5 ± 13,6 |
| grep | 67,5 ± 0,3 | 42,5 ± 0,4 | 245,2 ± 2,5 | 74,0 ± 0,6 | 78,0 ± 0,5 |
| json-reader | 309,8 ± 2,3 | 236,4 ± 1,3 | 503,0 ± 5,6 | 556,2 ± 9,8 | 562,4 ± 8,0 |
| life | 339,9 ± 6,1 | 121,0 ± 1,7 | 448,4 ± 10,1 | 388,8 ± 6,3 | 395,5 ± 8,0 |
| lzw | 392,6 ± 8,2 | 178,8 ± 2,9 | 1.419,4 ± 51,2 | 837,8 ± 9,7 | 849,6 ± 21,1 |
| matmul | 84,1 ± 2,0 | 34,4 ± 0,3 | 140,0 ± 2,7 | 51,3 ± 1,0 | 55,9 ± 1,4 |
| merge-sort | 237,5 ± 4,8 | 111,2 ± 2,6 | 591,1 ± 13,3 | 280,4 ± 5,8 | 285,7 ± 6,3 |
| parser-tables | 222,9 ± 6,9 | 158,2 ± 7,8 | 1.305,8 ± 101,1 | 767,6 ± 63,3 | 771,4 ± 42,2 |
| primes | 504,8 ± 9,8 | 270,6 ± 10,2 | 408,3 ± 12,9 | 299,7 ± 13,6 | 293,5 ± 14,8 |
| sat-solver | 1.034,6 ± 20,8 | 533,4 ± 16,1 | 1.876,3 ± 90,3 | 1.319,6 ± 48,5 | 1.320,9 ± 48,0 |
| search-tree | 473,3 ± 16,7 | 336,5 ± 14,9 | 683,2 ± 29,0 | 435,0 ± 16,4 | 438,1 ± 11,8 |
| spatial-index | 337,9 ± 13,5 | 269,8 ± 8,4 | 1.382,1 ± 95,0 | 760,9 ± 52,9 | 779,1 ± 46,7 |
| text-columns | 25,3 ± 0,6 | 19,0 ± 0,7 | 184,1 ± 4,5 | 50,7 ± 2,0 | 54,8 ± 1,6 |
| word-count | 140,5 ± 0,8 | 79,0 ± 0,7 | 658,1 ± 6,9 | 225,7 ± 2,8 | 229,9 ± 3,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [be2630c](commits/be2630cc4e7743c1db044a7bce97b6205bbc931d/README.md) | 2026-12-24 03:00 | 32 de 32 | 0 | 0 |
| [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md) | 2026-12-24 02:37 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 01:47 | 32 de 32 | 0 | 0 |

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

Último commit: [1eb3711](commits/1eb3711ba476d1bc176785207291f89d67693ba9/README.md), types com SHA-256 7fdb54031ba5, em Intel(R) Xeon(R) Processor @ 2.60GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 612,4 ± 25,6 | 175,4 ± 6,8 | não medido | 321,1 ± 12,7 | 395,9 ± 19,6 |
| calculator | 314,2 ± 4,1 | 286,9 ± 4,2 | não medido | 226,6 ± 7,0 | 305,0 ± 7,5 |
| crc32c | 4.886,4 ± 152,8 | 792,4 ± 10,8 | não medido | 3.212,7 ± 73,3 | 3.289,6 ± 52,0 |
| crc32c-raw | 902,5 ± 15,4 | 299,6 ± 8,0 | não medido | 307,1 ± 8,1 | 389,8 ± 9,0 |
| csv-sum | 353,8 ± 22,7 | 365,3 ± 16,7 | não medido | 241,8 ± 14,6 | 330,2 ± 17,5 |
| exit-zero | 42,3 ± 2,0 | 42,2 ± 2,0 | não medido | 41,3 ± 1,7 | 126,4 ± 4,3 |
| fibonacci | 213,7 ± 8,5 | 121,6 ± 6,6 | não medido | 175,4 ± 6,3 | 267,0 ± 7,5 |
| graph-coloring | 308,1 ± 15,5 | 185,6 ± 9,2 | não medido | 885,0 ± 59,9 | 955,4 ± 98,7 |
| grep | 144,4 ± 15,1 | 114,5 ± 7,7 | não medido | 200,7 ± 19,9 | 304,2 ± 30,6 |
| json-reader | 686,3 ± 28,2 | 592,4 ± 21,3 | não medido | 730,0 ± 39,6 | 828,5 ± 52,8 |
| life | 409,4 ± 7,2 | 167,6 ± 3,5 | não medido | 446,6 ± 5,3 | 533,2 ± 11,3 |
| lzw | 606,9 ± 66,3 | 311,6 ± 44,3 | não medido | 1.239,5 ± 112,6 | 1.333,5 ± 98,4 |
| matmul | 140,8 ± 11,5 | 79,9 ± 1,2 | não medido | 99,9 ± 2,8 | 202,2 ± 8,2 |
| merge-sort | 391,8 ± 37,3 | 260,9 ± 17,9 | não medido | 388,4 ± 15,8 | 469,5 ± 18,2 |
| parser-tables | 438,1 ± 21,9 | 379,3 ± 24,0 | não medido | 914,0 ± 61,3 | 991,0 ± 65,5 |
| primes | 542,0 ± 20,2 | 362,6 ± 12,8 | não medido | 383,3 ± 13,9 | 478,7 ± 13,3 |
| sat-solver | 1.233,0 ± 50,5 | 643,3 ± 58,6 | não medido | 1.663,6 ± 85,1 | 1.773,7 ± 106,0 |
| search-tree | 658,6 ± 34,1 | 555,2 ± 14,4 | não medido | 586,1 ± 36,8 | 675,1 ± 42,5 |
| spatial-index | 457,8 ± 10,6 | 375,5 ± 8,8 | não medido | 908,9 ± 24,2 | 993,2 ± 14,9 |
| text-columns | 89,9 ± 1,6 | 81,5 ± 1,9 | não medido | 121,2 ± 2,4 | 207,2 ± 4,0 |
| word-count | 188,7 ± 2,7 | 137,4 ± 2,7 | não medido | 331,8 ± 10,3 | 417,5 ± 9,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [be2630c](commits/be2630cc4e7743c1db044a7bce97b6205bbc931d/README.md) | 2026-12-24 03:08 | 32 de 32 | 0 | 0 |
| [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md) | 2026-12-24 02:45 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 01:54 | 32 de 32 | 0 | 0 |
