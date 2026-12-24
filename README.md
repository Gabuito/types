# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 86,00 | 53,6% |  |

## Linux

Último commit: [692eb4f](commits/692eb4f5612762c2553fd18cc7966fcc1b70ac8b/README.md), types com SHA-256 59ec819b0abd, em Intel(R) Xeon(R) Processor @ 2.60GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 546,5 ± 18,1 | 138,1 ± 5,7 | 299,2 ± 74,9 | 255,0 ± 29,5 | 250,4 ± 23,7 |
| calculator | 122,1 ± 21,6 | 87,3 ± 13,4 | 388,4 ± 48,5 | 205,3 ± 48,9 | 176,3 ± 42,8 |
| crc32c | 4.716,4 ± 119,6 | 738,6 ± 11,0 | 2.919,2 ± 80,6 | 2.879,6 ± 71,7 | 2.862,5 ± 70,9 |
| crc32c-raw | 794,4 ± 43,3 | 232,1 ± 25,0 | 458,7 ± 63,3 | 270,2 ± 16,0 | 272,6 ± 17,3 |
| csv-sum | 124,5 ± 35,4 | 113,2 ± 19,1 | 711,2 ± 72,2 | 167,1 ± 36,5 | 171,8 ± 33,6 |
| exit-zero | 3,4 ± 0,6 | 3,5 ± 0,7 | 54,0 ± 3,9 | 2,8 ± 0,6 | 2,7 ± 0,6 |
| fibonacci | 143,5 ± 15,1 | 74,5 ± 10,5 | 342,2 ± 25,1 | 120,8 ± 6,9 | 122,5 ± 17,8 |
| grep | 71,4 ± 12,7 | 46,6 ± 7,0 | 283,7 ± 43,3 | 78,8 ± 4,5 | 81,8 ± 6,7 |
| json-reader | 338,3 ± 78,9 | 275,8 ± 78,4 | 667,3 ± 143,6 | 694,3 ± 125,6 | 717,8 ± 115,7 |
| life | 364,2 ± 19,1 | 129,9 ± 9,3 | 472,5 ± 27,7 | 402,8 ± 28,3 | 415,1 ± 33,7 |
| matmul | 123,6 ± 21,6 | 39,6 ± 2,1 | 184,9 ± 39,2 | 93,9 ± 18,8 | 74,4 ± 22,7 |
| merge-sort | 256,1 ± 23,3 | 124,0 ± 13,7 | 657,8 ± 66,9 | 314,2 ± 29,9 | 314,6 ± 27,0 |
| primes | 551,1 ± 97,1 | 306,5 ± 19,7 | 459,9 ± 28,3 | 346,9 ± 29,6 | 331,3 ± 33,4 |
| search-tree | 612,5 ± 39,9 | 481,1 ± 35,2 | 932,8 ± 66,9 | 597,1 ± 51,0 | 601,0 ± 69,2 |
| text-columns | 29,8 ± 6,6 | 22,5 ± 5,6 | 230,6 ± 36,4 | 61,3 ± 6,9 | 65,9 ± 16,7 |
| word-count | 180,6 ± 22,0 | 98,7 ± 12,4 | 871,7 ± 95,2 | 318,5 ± 41,9 | 291,1 ± 42,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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

Último commit: [692eb4f](commits/692eb4f5612762c2553fd18cc7966fcc1b70ac8b/README.md), types com SHA-256 688a094d1eba, em Intel(R) Xeon(R) Processor @ 2.60GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 766,2 ± 121,5 | 202,4 ± 29,1 | não medido | 381,5 ± 95,0 | 490,4 ± 69,9 |
| calculator | 440,0 ± 79,0 | 383,3 ± 85,0 | não medido | 262,0 ± 43,0 | 314,6 ± 34,6 |
| crc32c | 5.521,0 ± 250,2 | 812,0 ± 35,6 | não medido | 3.393,7 ± 225,7 | 3.575,0 ± 203,4 |
| crc32c-raw | 947,2 ± 23,6 | 357,1 ± 38,4 | não medido | 322,6 ± 26,6 | 377,0 ± 21,6 |
| csv-sum | 379,7 ± 70,9 | 348,2 ± 48,5 | não medido | 222,8 ± 21,7 | 266,7 ± 35,9 |
| exit-zero | 42,2 ± 5,0 | 44,4 ± 4,7 | não medido | 42,4 ± 4,6 | 78,8 ± 8,2 |
| fibonacci | 211,6 ± 22,9 | 120,2 ± 16,0 | não medido | 170,2 ± 23,4 | 203,7 ± 26,2 |
| grep | 120,9 ± 22,6 | 95,4 ± 15,5 | não medido | 146,9 ± 24,9 | 186,2 ± 23,9 |
| json-reader | 700,0 ± 127,6 | 602,8 ± 60,8 | não medido | 819,2 ± 50,9 | 834,2 ± 42,6 |
| life | 404,3 ± 29,6 | 167,1 ± 37,5 | não medido | 440,4 ± 23,6 | 475,4 ± 12,5 |
| matmul | 131,6 ± 24,6 | 79,1 ± 4,9 | não medido | 111,3 ± 27,7 | 145,1 ± 24,7 |
| merge-sort | 379,7 ± 32,2 | 254,3 ± 41,2 | não medido | 367,5 ± 29,5 | 406,3 ± 24,6 |
| primes | 503,1 ± 42,0 | 325,3 ± 20,6 | não medido | 350,3 ± 29,2 | 383,2 ± 38,4 |
| search-tree | 767,8 ± 56,9 | 676,8 ± 78,1 | não medido | 699,9 ± 67,0 | 739,1 ± 52,4 |
| text-columns | 123,1 ± 19,8 | 110,3 ± 13,3 | não medido | 143,2 ± 21,1 | 170,9 ± 19,1 |
| word-count | 195,6 ± 22,0 | 145,6 ± 12,0 | não medido | 303,0 ± 45,1 | 347,6 ± 30,7 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
