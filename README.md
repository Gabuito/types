# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 59,00 | 5,4% |  |
| Linux | matmul | tempo do runner, em vezes o C -O0 | 0,63 | 0,91 | 45,3% | 0,80 |

## Linux

Último commit: [4559a9a](commits/4559a9ae0615e6134aa91ae9af57204d0072154b/README.md), types0 com SHA-256 ed578bd79ab8, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 505,1 ± 88,8 | 110,8 ± 11,8 | 234,7 ± 34,4 | 215,1 ± 28,4 | 228,4 ± 22,9 |
| calculator | 127,4 ± 16,7 | 100,9 ± 10,6 | 308,1 ± 33,0 | 165,3 ± 15,4 | 171,7 ± 19,5 |
| crc32c | 4.293,1 ± 321,0 | 844,6 ± 26,6 | 3.192,4 ± 268,0 | 2.886,8 ± 223,4 | 2.977,7 ± 165,7 |
| crc32c-raw | 282,5 ± 43,7 | 215,1 ± 12,0 | 418,4 ± 30,9 | 212,4 ± 13,1 | 214,7 ± 11,6 |
| csv-sum | 100,3 ± 22,8 | 95,6 ± 10,7 | 499,5 ± 16,8 | 143,4 ± 13,2 | 146,1 ± 10,5 |
| exit-zero | 3,1 ± 0,2 | 3,0 ± 0,2 | 53,3 ± 2,4 | 2,9 ± 0,3 | 3,1 ± 0,3 |
| fibonacci | 147,0 ± 13,0 | 73,5 ± 6,5 | 308,3 ± 12,8 | 123,7 ± 7,1 | 123,7 ± 7,0 |
| grep | 67,9 ± 8,8 | 47,0 ± 7,9 | 250,7 ± 17,2 | 81,0 ± 7,6 | 80,0 ± 10,2 |
| json-reader | 287,0 ± 36,3 | 238,7 ± 39,1 | 472,0 ± 28,6 | 618,3 ± 17,6 | 630,9 ± 67,5 |
| life | 268,3 ± 38,3 | 139,0 ± 21,2 | 444,3 ± 28,4 | 285,1 ± 44,8 | 274,9 ± 35,2 |
| matmul | 83,9 ± 6,0 | 22,4 ± 2,4 | 138,6 ± 13,6 | 61,0 ± 13,8 | 76,4 ± 9,9 |
| merge-sort | 212,4 ± 13,0 | 120,5 ± 8,4 | 539,5 ± 32,7 | 246,1 ± 27,2 | 243,3 ± 16,2 |
| primes | 245,7 ± 18,0 | 152,3 ± 14,8 | 281,4 ± 16,5 | 171,8 ± 12,0 | 164,8 ± 13,8 |
| search-tree | 399,7 ± 29,8 | 421,6 ± 30,7 | 746,0 ± 41,9 | 463,2 ± 39,6 | 479,8 ± 40,9 |
| text-columns | 29,0 ± 3,0 | 21,5 ± 1,9 | 157,0 ± 13,3 | 49,2 ± 5,2 | 58,5 ± 7,2 |
| word-count | 132,8 ± 12,3 | 88,2 ± 7,3 | 653,1 ± 30,6 | 213,8 ± 20,9 | 231,2 ± 26,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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

Último commit: [4559a9a](commits/4559a9ae0615e6134aa91ae9af57204d0072154b/README.md), types0 com SHA-256 e069a13fca9f, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 428,6 ± 33,3 | 133,5 ± 5,1 | não medido | 239,1 ± 18,8 | 272,0 ± 24,7 |
| calculator | 256,2 ± 13,3 | 246,0 ± 13,2 | não medido | 183,1 ± 10,2 | 218,7 ± 8,1 |
| crc32c | 3.974,8 ± 311,8 | 812,6 ± 46,7 | não medido | 3.085,4 ± 208,9 | 2.984,4 ± 202,5 |
| crc32c-raw | 321,8 ± 23,1 | 240,1 ± 9,3 | não medido | 238,9 ± 15,0 | 265,8 ± 15,0 |
| csv-sum | 273,4 ± 12,7 | 279,8 ± 21,6 | não medido | 179,8 ± 13,4 | 210,9 ± 10,5 |
| exit-zero | 32,7 ± 1,3 | 33,3 ± 1,4 | não medido | 30,8 ± 1,7 | 57,9 ± 2,3 |
| fibonacci | 143,1 ± 6,8 | 91,7 ± 4,2 | não medido | 149,4 ± 4,4 | 171,9 ± 4,7 |
| grep | 92,4 ± 3,4 | 80,0 ± 3,0 | não medido | 114,9 ± 7,1 | 144,0 ± 6,7 |
| json-reader | 538,5 ± 37,3 | 473,7 ± 14,9 | não medido | 655,5 ± 34,8 | 678,6 ± 31,6 |
| life | 284,9 ± 14,4 | 147,0 ± 7,1 | não medido | 272,4 ± 21,2 | 320,2 ± 16,6 |
| matmul | 107,0 ± 7,0 | 50,9 ± 2,6 | não medido | 88,6 ± 16,2 | 110,5 ± 9,0 |
| merge-sort | 288,3 ± 18,7 | 216,6 ± 21,7 | não medido | 284,8 ± 25,6 | 309,1 ± 24,3 |
| primes | 238,7 ± 10,4 | 163,8 ± 8,1 | não medido | 183,7 ± 10,1 | 213,6 ± 8,4 |
| search-tree | 471,0 ± 21,4 | 502,0 ± 26,8 | não medido | 454,0 ± 12,4 | 486,4 ± 15,6 |
| text-columns | 69,4 ± 2,9 | 63,2 ± 3,2 | não medido | 90,1 ± 2,3 | 114,4 ± 4,8 |
| word-count | 153,9 ± 4,3 | 108,0 ± 4,8 | não medido | 248,0 ± 5,7 | 275,0 ± 28,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
