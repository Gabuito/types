# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c-raw | tempo do binário, em vezes o C -O0 | 0,34 | 0,73 | 115,1% |  |
| Linux | crc32c-raw | tempo do runner, em vezes o C -O0 | 0,34 | 0,73 | 114,5% |  |
| Linux | exit-zero | bytes do binário | 10.632 | 12.353 | 16,2% |  |
| Linux | fibonacci | bytes do binário | 10.792 | 12.353 | 14,5% |  |
| Linux | grep | bytes do binário | 22.732 | 25.180 | 10,8% |  |
| Linux | lzw | tempo do binário, em vezes o C -O0 | 2,13 | 2,94 | 37,8% |  |
| Linux | lzw | tempo do runner, em vezes o C -O0 | 2,16 | 2,82 | 30,4% |  |
| Linux | primes | bytes do binário | 11.205 | 12.350 | 10,2% |  |
| Linux | text-columns | bytes do binário | 22.996 | 25.444 | 10,6% |  |
| Windows (Wine) | crc32c-raw | tempo do binário, em vezes o C -O0 | 0,34 | 0,76 | 123,7% |  |
| Windows (Wine) | crc32c-raw | tempo do runner, em vezes o C -O0 | 0,42 | 0,95 | 125,5% |  |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 2,14 | 2,71 | 26,5% |  |
| Windows (Wine) | fibonacci | tempo do runner, em vezes o C -O0 | 1,13 | 1,46 | 29,7% | 1,38 |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows (Wine) | fibonacci | tempo do binário, em vezes o C -O0 | 0,81 | 1,03 | 27,4% | 0,96 |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux

Último commit: [c32651b](commits/c32651beb63fcb92358ce6b6b3885d48c8c4e639/README.md), types com SHA-256 8034f2d84765, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 380,0 ± 96,5 | 99,0 ± 12,9 | 207,0 ± 33,6 | 194,4 ± 31,9 | 167,8 ± 23,3 |
| calculator | 88,7 ± 15,9 | 58,5 ± 11,5 | 254,3 ± 27,5 | 123,0 ± 11,0 | 125,1 ± 14,8 |
| crc32c | 3.730,1 ± 117,2 | 727,9 ± 6,0 | 2.815,0 ± 138,6 | 2.728,0 ± 207,3 | 2.692,3 ± 183,2 |
| crc32c-raw | 255,1 ± 19,9 | 186,6 ± 5,0 | 374,1 ± 32,8 | 186,5 ± 4,3 | 187,3 ± 2,2 |
| csv-sum | 83,1 ± 3,9 | 79,0 ± 4,0 | 390,1 ± 14,9 | 117,1 ± 6,1 | 117,9 ± 2,8 |
| exit-zero | 2,4 ± 0,3 | 2,6 ± 0,3 | 41,8 ± 4,5 | 2,5 ± 0,2 | 2,7 ± 0,3 |
| fibonacci | 122,7 ± 3,9 | 60,8 ± 2,7 | 273,3 ± 15,3 | 102,2 ± 8,1 | 100,7 ± 4,6 |
| graph-coloring | 156,2 ± 8,8 | 95,1 ± 2,3 | 1.010,8 ± 170,7 | 431,4 ± 72,5 | 423,2 ± 23,7 |
| grep | 54,9 ± 9,4 | 37,3 ± 5,9 | 202,6 ± 7,2 | 64,0 ± 9,6 | 65,0 ± 8,6 |
| json-reader | 218,2 ± 3,0 | 163,8 ± 3,2 | 390,4 ± 26,6 | 538,4 ± 57,4 | 523,6 ± 28,8 |
| life | 198,3 ± 7,0 | 99,1 ± 2,3 | 362,6 ± 6,4 | 195,2 ± 10,2 | 197,7 ± 4,0 |
| lzw | 231,3 ± 10,9 | 150,8 ± 8,9 | 1.216,4 ± 81,0 | 680,5 ± 60,8 | 652,7 ± 42,8 |
| matmul | 71,4 ± 7,6 | 17,5 ± 1,6 | 119,9 ± 25,0 | 43,0 ± 11,8 | 45,7 ± 13,3 |
| merge-sort | 172,5 ± 5,1 | 98,2 ± 3,0 | 461,0 ± 17,6 | 205,2 ± 19,8 | 204,4 ± 9,3 |
| parser-tables | 151,7 ± 21,0 | 106,2 ± 10,2 | 1.060,8 ± 61,1 | 627,5 ± 68,0 | 607,2 ± 65,6 |
| primes | 162,0 ± 7,7 | 109,1 ± 6,2 | 206,7 ± 18,3 | 123,0 ± 9,8 | 120,0 ± 12,4 |
| sat-solver | 712,6 ± 54,8 | 456,8 ± 26,3 | 1.616,7 ± 73,7 | 1.062,9 ± 71,6 | 1.070,3 ± 60,5 |
| search-tree | 271,7 ± 11,6 | 289,5 ± 15,4 | 554,3 ± 23,9 | 331,1 ± 20,5 | 331,9 ± 23,6 |
| spatial-index | 226,3 ± 11,1 | 198,2 ± 8,9 | 876,4 ± 79,8 | 473,2 ± 43,4 | 469,3 ± 36,9 |
| text-columns | 19,5 ± 0,5 | 14,4 ± 0,7 | 122,7 ± 4,6 | 38,4 ± 2,1 | 41,4 ± 3,0 |
| word-count | 108,7 ± 1,7 | 65,5 ± 0,6 | 511,7 ± 14,1 | 175,9 ± 7,2 | 180,6 ± 3,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [be2630c](commits/be2630cc4e7743c1db044a7bce97b6205bbc931d/README.md) | 2026-12-24 03:00 | 32 de 32 | 0 | 0 |
| [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md) | 2026-12-24 02:37 | 32 de 32 | 0 | 0 |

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

Último commit: [c32651b](commits/c32651beb63fcb92358ce6b6b3885d48c8c4e639/README.md), types com SHA-256 7fdb54031ba5, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 374,9 ± 24,9 | 114,7 ± 3,9 | não medido | 221,4 ± 15,3 | 271,2 ± 11,1 |
| calculator | 217,3 ± 1,8 | 208,8 ± 1,5 | não medido | 149,6 ± 1,5 | 199,9 ± 2,0 |
| crc32c | 3.512,8 ± 135,6 | 709,7 ± 4,3 | não medido | 2.636,4 ± 86,2 | 2.681,6 ± 78,6 |
| crc32c-raw | 275,7 ± 29,4 | 208,9 ± 1,7 | não medido | 210,3 ± 3,6 | 262,7 ± 2,7 |
| csv-sum | 236,1 ± 15,2 | 236,2 ± 7,3 | não medido | 153,7 ± 2,4 | 206,7 ± 4,0 |
| exit-zero | 31,1 ± 1,6 | 30,2 ± 1,6 | não medido | 29,3 ± 1,3 | 84,3 ± 4,2 |
| fibonacci | 131,3 ± 14,2 | 83,8 ± 6,7 | não medido | 135,9 ± 8,6 | 191,8 ± 5,6 |
| graph-coloring | 203,8 ± 18,2 | 131,5 ± 14,2 | não medido | 510,5 ± 43,5 | 555,7 ± 47,2 |
| grep | 85,4 ± 7,9 | 72,8 ± 5,4 | não medido | 108,6 ± 10,2 | 164,9 ± 13,7 |
| json-reader | 461,3 ± 25,0 | 401,5 ± 21,9 | não medido | 526,9 ± 19,3 | 588,1 ± 32,3 |
| life | 240,1 ± 4,9 | 127,2 ± 2,3 | não medido | 228,7 ± 1,8 | 280,7 ± 3,6 |
| lzw | 280,1 ± 9,4 | 200,4 ± 10,6 | não medido | 651,0 ± 31,5 | 695,5 ± 28,5 |
| matmul | 90,1 ± 1,5 | 43,0 ± 0,6 | não medido | 63,2 ± 1,4 | 117,9 ± 1,6 |
| merge-sort | 243,2 ± 5,0 | 183,1 ± 3,6 | não medido | 231,9 ± 5,3 | 285,3 ± 4,0 |
| parser-tables | 274,9 ± 18,0 | 240,1 ± 19,7 | não medido | 634,8 ± 38,5 | 691,3 ± 66,0 |
| primes | 213,4 ± 15,0 | 142,6 ± 7,6 | não medido | 159,5 ± 10,9 | 213,8 ± 12,1 |
| sat-solver | 756,1 ± 27,2 | 474,8 ± 21,0 | não medido | 1.130,5 ± 79,6 | 1.153,5 ± 62,2 |
| search-tree | 412,7 ± 11,6 | 451,6 ± 17,8 | não medido | 421,9 ± 19,2 | 477,0 ± 10,6 |
| spatial-index | 318,1 ± 46,7 | 309,7 ± 27,7 | não medido | 636,8 ± 37,7 | 690,9 ± 44,7 |
| text-columns | 70,1 ± 8,6 | 63,8 ± 4,7 | não medido | 89,3 ± 8,0 | 144,9 ± 8,1 |
| word-count | 152,4 ± 17,7 | 105,0 ± 10,7 | não medido | 260,2 ± 13,9 | 315,8 ± 9,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
| [be2630c](commits/be2630cc4e7743c1db044a7bce97b6205bbc931d/README.md) | 2026-12-24 03:08 | 32 de 32 | 0 | 0 |
| [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md) | 2026-12-24 02:45 | 32 de 32 | 0 | 0 |
