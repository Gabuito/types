# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 86,00 | 53,6% |  |

## Linux

Último commit: [cfbe775](commits/cfbe7750f0cbd24d4a0b4ce4560720871bdd3c8f/README.md), types com SHA-256 3b255f88b709, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 449,4 ± 59,6 | 108,8 ± 12,3 | 250,0 ± 21,2 | 209,2 ± 21,5 | 215,4 ± 19,3 |
| calculator | 95,6 ± 9,1 | 72,0 ± 8,1 | 265,1 ± 15,7 | 135,1 ± 14,7 | 135,3 ± 11,3 |
| crc32c | 3.911,2 ± 249,0 | 799,8 ± 57,7 | 2.884,7 ± 267,6 | 2.859,8 ± 232,7 | 2.928,5 ± 172,9 |
| crc32c-raw | 263,7 ± 20,9 | 211,9 ± 2,1 | 389,5 ± 23,6 | 212,4 ± 8,9 | 211,4 ± 14,7 |
| csv-sum | 97,7 ± 9,8 | 92,4 ± 5,1 | 425,3 ± 19,9 | 130,5 ± 5,0 | 135,3 ± 13,7 |
| exit-zero | 2,6 ± 0,1 | 2,5 ± 0,2 | 47,5 ± 1,8 | 2,3 ± 0,2 | 2,4 ± 0,1 |
| fibonacci | 140,1 ± 16,2 | 69,3 ± 5,0 | 281,5 ± 33,6 | 119,4 ± 12,6 | 120,3 ± 12,6 |
| grep | 60,6 ± 10,5 | 40,8 ± 4,9 | 225,4 ± 10,4 | 69,4 ± 3,7 | 73,1 ± 4,8 |
| json-reader | 264,4 ± 20,5 | 196,1 ± 14,1 | 429,6 ± 23,5 | 562,6 ± 24,2 | 564,0 ± 49,3 |
| life | 233,6 ± 22,3 | 120,2 ± 10,9 | 414,3 ± 21,3 | 226,0 ± 22,1 | 238,9 ± 28,7 |
| matmul | 75,8 ± 8,3 | 21,0 ± 2,0 | 123,4 ± 6,6 | 47,2 ± 7,2 | 56,0 ± 9,5 |
| merge-sort | 196,8 ± 3,0 | 112,1 ± 3,6 | 471,8 ± 12,8 | 221,8 ± 14,5 | 227,6 ± 20,8 |
| primes | 200,2 ± 7,4 | 131,9 ± 4,4 | 230,9 ± 14,2 | 147,8 ± 7,1 | 147,0 ± 5,9 |
| search-tree | 373,6 ± 29,6 | 404,1 ± 46,6 | 671,6 ± 34,7 | 423,5 ± 30,0 | 411,7 ± 22,2 |
| text-columns | 23,5 ± 2,2 | 17,0 ± 1,6 | 143,5 ± 6,4 | 44,9 ± 3,0 | 47,7 ± 5,1 |
| word-count | 129,8 ± 8,9 | 79,3 ± 6,0 | 627,1 ± 29,0 | 202,2 ± 19,5 | 207,4 ± 28,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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

Último commit: [cfbe775](commits/cfbe7750f0cbd24d4a0b4ce4560720871bdd3c8f/README.md), types com SHA-256 62fc24e70b04, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 421,4 ± 23,1 | 128,8 ± 8,6 | não medido | 236,9 ± 10,5 | 264,4 ± 8,8 |
| calculator | 250,3 ± 5,8 | 243,1 ± 7,1 | não medido | 172,5 ± 5,5 | 202,8 ± 4,9 |
| crc32c | 3.789,9 ± 198,6 | 811,4 ± 55,6 | não medido | 3.028,0 ± 54,9 | 2.889,1 ± 206,1 |
| crc32c-raw | 313,3 ± 6,7 | 236,6 ± 6,7 | não medido | 236,9 ± 2,9 | 261,5 ± 3,2 |
| csv-sum | 272,5 ± 13,3 | 274,0 ± 8,9 | não medido | 172,2 ± 6,6 | 202,6 ± 11,8 |
| exit-zero | 31,8 ± 2,0 | 32,1 ± 2,0 | não medido | 30,8 ± 1,3 | 57,5 ± 2,8 |
| fibonacci | 141,0 ± 5,4 | 89,8 ± 7,3 | não medido | 135,6 ± 11,6 | 161,7 ± 10,5 |
| grep | 91,7 ± 8,0 | 79,7 ± 3,6 | não medido | 112,7 ± 4,3 | 140,8 ± 7,6 |
| json-reader | 548,6 ± 43,3 | 459,4 ± 34,6 | não medido | 592,5 ± 32,6 | 607,1 ± 27,4 |
| life | 276,2 ± 10,0 | 145,1 ± 3,3 | não medido | 259,1 ± 19,0 | 287,9 ± 12,5 |
| matmul | 99,5 ± 4,0 | 45,8 ± 1,5 | não medido | 69,0 ± 5,7 | 97,3 ± 6,3 |
| merge-sort | 276,2 ± 18,5 | 206,4 ± 12,1 | não medido | 268,6 ± 23,5 | 296,1 ± 22,0 |
| primes | 226,8 ± 16,2 | 159,6 ± 5,5 | não medido | 172,6 ± 4,7 | 201,7 ± 3,9 |
| search-tree | 424,6 ± 25,7 | 459,0 ± 20,3 | não medido | 412,6 ± 27,6 | 439,8 ± 24,8 |
| text-columns | 75,0 ± 6,2 | 67,0 ± 4,8 | não medido | 94,0 ± 4,3 | 120,4 ± 6,3 |
| word-count | 155,4 ± 9,0 | 108,2 ± 5,3 | não medido | 244,2 ± 17,5 | 268,4 ± 10,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
