# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 86,00 | 53,6% |  |

## Linux

Último commit: [646da92](commits/646da92148bce55559ab233841a3367a303e1271/README.md), types0 com SHA-256 2777478b0a2a, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 461,6 ± 131,6 | 111,6 ± 14,7 | 231,2 ± 24,6 | 208,4 ± 30,1 | 198,0 ± 29,7 |
| calculator | 98,3 ± 20,4 | 70,5 ± 8,1 | 269,0 ± 13,6 | 140,6 ± 18,7 | 133,1 ± 8,9 |
| crc32c | 3.868,8 ± 89,4 | 831,0 ± 12,6 | 2.947,5 ± 84,9 | 2.806,4 ± 108,0 | 2.832,5 ± 112,7 |
| crc32c-raw | 261,4 ± 6,8 | 211,3 ± 2,7 | 398,8 ± 13,4 | 213,5 ± 2,5 | 213,6 ± 3,8 |
| csv-sum | 103,1 ± 21,5 | 98,3 ± 6,5 | 479,8 ± 22,9 | 138,0 ± 5,3 | 138,2 ± 14,3 |
| exit-zero | 3,1 ± 0,2 | 3,2 ± 0,2 | 52,7 ± 2,8 | 2,8 ± 0,3 | 3,0 ± 0,2 |
| fibonacci | 147,0 ± 4,7 | 73,0 ± 5,4 | 316,8 ± 14,1 | 123,1 ± 4,9 | 124,8 ± 4,8 |
| grep | 64,2 ± 8,2 | 47,4 ± 8,4 | 244,0 ± 10,3 | 72,5 ± 2,3 | 77,5 ± 7,4 |
| json-reader | 274,1 ± 40,7 | 218,1 ± 42,3 | 480,4 ± 32,8 | 670,8 ± 82,5 | 606,5 ± 81,3 |
| life | 273,6 ± 48,2 | 136,8 ± 25,9 | 442,4 ± 14,7 | 246,7 ± 46,8 | 236,3 ± 16,8 |
| matmul | 75,1 ± 6,1 | 21,1 ± 2,1 | 123,8 ± 6,2 | 45,0 ± 5,5 | 48,8 ± 14,0 |
| merge-sort | 207,0 ± 18,8 | 116,2 ± 7,6 | 505,7 ± 20,5 | 240,3 ± 18,3 | 270,6 ± 29,3 |
| primes | 219,1 ± 12,2 | 147,4 ± 9,8 | 253,9 ± 23,9 | 156,4 ± 8,4 | 160,4 ± 6,9 |
| search-tree | 388,2 ± 35,4 | 412,8 ± 34,7 | 709,6 ± 67,8 | 421,0 ± 31,1 | 422,6 ± 28,6 |
| text-columns | 24,1 ± 4,2 | 17,6 ± 2,1 | 149,6 ± 20,7 | 53,3 ± 8,3 | 52,3 ± 9,0 |
| word-count | 139,0 ± 13,3 | 85,8 ± 8,4 | 685,7 ± 31,7 | 222,3 ± 25,6 | 225,0 ± 24,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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

Último commit: [d68fe86](commits/d68fe86d4111c31ecfa6beabdb1be076f9abb944/README.md), types0 com SHA-256 aca4af763580, em um computador real.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.012,5 ± 68,6 | 495,1 ± 12,1 | 1.810,1 ± 56,4 | 1.751,2 ± 76,5 | 1.779,5 ± 65,7 |
| crc32c-raw | 560,8 ± 10,6 | 214,6 ± 3,7 | 363,1 ± 10,6 | 171,5 ± 2,8 | 180,1 ± 3,8 |
| exit-zero | 8,1 ± 0,3 | 8,1 ± 0,2 | 103,9 ± 3,3 | 4,0 ± 0,2 | 9,8 ± 0,3 |
| fibonacci | 109,1 ± 2,4 | 53,1 ± 0,9 | 323,4 ± 4,2 | 93,3 ± 1,8 | 99,7 ± 2,3 |
| matmul | 84,3 ± 1,4 | 26,3 ± 0,5 | 155,5 ± 4,2 | 38,9 ± 0,8 | 45,8 ± 1,0 |
| primes | 149,8 ± 7,1 | 67,6 ± 3,6 | 205,8 ± 5,6 | 74,7 ± 3,0 | 82,1 ± 3,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.22.1.
Os arquivos estavam em um disco do Windows, o que pode aumentar o tempo de partida de cada programa.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64-wsl.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [d68fe86](commits/d68fe86d4111c31ecfa6beabdb1be076f9abb944/README.md) | 2026-12-24 03:26 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 02:11 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:17 | 32 de 32 | 0 | 0 |

## Windows

Último commit: [d68fe86](commits/d68fe86d4111c31ecfa6beabdb1be076f9abb944/README.md), types0 com SHA-256 7139282adddf, em um computador real.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.087,8 ± 452,9 | 526,9 ± 52,0 | 1.839,1 ± 244,3 | 2.101,2 ± 308,7 | 2.157,4 ± 324,6 |
| crc32c-raw | 713,7 ± 50,8 | 269,9 ± 17,8 | 347,1 ± 29,3 | 217,5 ± 22,7 | 230,4 ± 22,8 |
| exit-zero | 6,7 ± 0,2 | 6,8 ± 0,2 | 42,5 ± 1,0 | 6,5 ± 0,1 | 14,2 ± 0,2 |
| fibonacci | 150,7 ± 12,1 | 80,6 ± 6,2 | 421,2 ± 35,1 | 139,7 ± 6,5 | 148,9 ± 5,9 |
| matmul | 100,5 ± 1,1 | 31,5 ± 0,9 | 122,9 ± 8,0 | 68,8 ± 5,7 | 82,6 ± 5,3 |
| primes | 129,6 ± 9,8 | 59,9 ± 8,4 | 121,9 ± 6,1 | 68,8 ± 7,8 | 73,4 ± 7,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v24.18.0.
O computador estava ocupado durante esta medição, e as medidas têm mais ruído. Uma repetição de 30 rodadas, feita em seguida e que não está nos dados, deu em ms: fibonacci com C -O0 104,9 ± 4,8, Types binário 105,6 ± 4,1 e Types runner 110,5 ± 2,3; matmul com C -O0 84,3 ± 1,6, Types binário 43,3 ± 1,3 e Types runner 52,7 ± 1,9.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [d68fe86](commits/d68fe86d4111c31ecfa6beabdb1be076f9abb944/README.md) | 2026-12-24 03:19 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 02:03 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:11 | 32 de 32 | 0 | 0 |

## Windows (Wine)

Último commit: [646da92](commits/646da92148bce55559ab233841a3367a303e1271/README.md), types0 com SHA-256 dd538f45224e, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 455,3 ± 94,5 | 138,9 ± 9,0 | não medido | 259,6 ± 32,4 | 287,7 ± 21,1 |
| calculator | 257,8 ± 15,7 | 254,5 ± 16,4 | não medido | 176,5 ± 4,4 | 206,6 ± 12,9 |
| crc32c | 3.993,2 ± 178,4 | 829,4 ± 24,0 | não medido | 3.037,6 ± 71,8 | 3.102,2 ± 98,6 |
| crc32c-raw | 314,8 ± 4,0 | 236,9 ± 1,5 | não medido | 235,3 ± 3,5 | 260,8 ± 3,4 |
| csv-sum | 262,1 ± 1,9 | 264,2 ± 2,8 | não medido | 172,7 ± 4,3 | 195,3 ± 2,9 |
| exit-zero | 29,7 ± 0,7 | 30,0 ± 1,4 | não medido | 28,0 ± 0,7 | 54,2 ± 1,3 |
| fibonacci | 137,3 ± 1,5 | 85,1 ± 0,7 | não medido | 134,1 ± 1,1 | 158,6 ± 2,1 |
| grep | 88,7 ± 0,7 | 75,5 ± 0,7 | não medido | 108,6 ± 1,5 | 133,2 ± 1,1 |
| json-reader | 522,9 ± 3,4 | 450,0 ± 3,0 | não medido | 579,3 ± 15,7 | 630,2 ± 16,5 |
| life | 273,2 ± 1,8 | 141,2 ± 1,8 | não medido | 258,1 ± 2,4 | 285,4 ± 2,2 |
| matmul | 98,1 ± 1,3 | 44,6 ± 0,8 | não medido | 66,9 ± 1,2 | 93,1 ± 1,5 |
| merge-sort | 274,4 ± 1,4 | 205,4 ± 1,7 | não medido | 265,4 ± 3,4 | 292,8 ± 3,5 |
| primes | 215,0 ± 9,9 | 147,8 ± 7,4 | não medido | 169,7 ± 8,7 | 196,5 ± 8,5 |
| search-tree | 415,5 ± 13,3 | 450,1 ± 15,4 | não medido | 402,6 ± 12,5 | 431,3 ± 12,5 |
| text-columns | 67,0 ± 1,4 | 60,7 ± 0,6 | não medido | 86,1 ± 1,0 | 112,3 ± 2,0 |
| word-count | 147,9 ± 2,6 | 102,5 ± 1,6 | não medido | 231,1 ± 4,7 | 257,3 ± 6,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
