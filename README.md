# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 86,00 | 53,6% |  |

## Linux

Último commit: [25b5c1a](commits/25b5c1a131f36fb725b0efe8c68d23b1e9b00e85/README.md), types com SHA-256 59ec819b0abd, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 391,2 ± 15,3 | 100,6 ± 2,2 | 210,7 ± 5,0 | 192,3 ± 3,6 | 195,2 ± 6,2 |
| calculator | 87,0 ± 3,3 | 67,2 ± 4,9 | 249,7 ± 6,0 | 127,5 ± 2,4 | 130,9 ± 2,6 |
| crc32c | 3.734,0 ± 202,4 | 814,9 ± 30,1 | 2.805,4 ± 134,6 | 2.810,2 ± 93,8 | 2.682,6 ± 151,9 |
| crc32c-raw | 267,0 ± 14,5 | 211,1 ± 18,7 | 382,2 ± 36,3 | 209,2 ± 12,1 | 214,3 ± 4,2 |
| csv-sum | 94,5 ± 8,1 | 92,5 ± 5,1 | 421,8 ± 13,7 | 123,7 ± 9,8 | 128,4 ± 8,7 |
| exit-zero | 2,5 ± 0,1 | 2,4 ± 0,3 | 45,9 ± 3,7 | 2,2 ± 0,1 | 2,5 ± 0,2 |
| fibonacci | 142,7 ± 2,8 | 69,7 ± 4,8 | 303,2 ± 17,2 | 121,1 ± 8,1 | 121,3 ± 8,9 |
| grep | 60,3 ± 1,4 | 40,4 ± 1,5 | 221,2 ± 8,3 | 69,5 ± 1,2 | 70,4 ± 1,5 |
| json-reader | 254,8 ± 5,5 | 192,0 ± 5,4 | 406,9 ± 11,2 | 517,2 ± 19,8 | 508,7 ± 29,3 |
| life | 230,0 ± 14,8 | 115,7 ± 10,9 | 402,8 ± 30,8 | 224,5 ± 17,3 | 226,1 ± 9,0 |
| matmul | 73,7 ± 3,2 | 19,2 ± 0,9 | 117,5 ± 4,5 | 43,9 ± 4,4 | 46,2 ± 4,1 |
| merge-sort | 195,2 ± 8,2 | 110,9 ± 4,7 | 466,5 ± 14,5 | 225,2 ± 11,9 | 220,7 ± 14,5 |
| primes | 197,7 ± 10,3 | 133,3 ± 8,7 | 231,3 ± 11,5 | 145,7 ± 8,6 | 146,1 ± 9,6 |
| search-tree | 320,8 ± 28,9 | 353,6 ± 23,2 | 633,9 ± 36,8 | 369,2 ± 34,3 | 367,7 ± 17,2 |
| text-columns | 24,1 ± 2,6 | 17,5 ± 2,2 | 146,3 ± 13,1 | 50,7 ± 7,1 | 47,7 ± 5,2 |
| word-count | 120,9 ± 13,4 | 80,7 ± 6,6 | 615,7 ± 34,0 | 204,7 ± 18,7 | 203,0 ± 16,5 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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

Último commit: [25b5c1a](commits/25b5c1a131f36fb725b0efe8c68d23b1e9b00e85/README.md), types com SHA-256 688a094d1eba, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 499,7 ± 50,3 | 147,6 ± 12,8 | não medido | 276,9 ± 38,4 | 300,2 ± 24,5 |
| calculator | 273,0 ± 28,5 | 257,4 ± 15,6 | não medido | 184,9 ± 19,8 | 224,5 ± 17,9 |
| crc32c | 4.029,0 ± 159,1 | 819,3 ± 61,2 | não medido | 3.065,2 ± 151,2 | 2.959,2 ± 195,5 |
| crc32c-raw | 320,0 ± 28,2 | 241,2 ± 19,5 | não medido | 241,4 ± 9,4 | 266,7 ± 6,2 |
| csv-sum | 269,0 ± 19,5 | 267,7 ± 18,5 | não medido | 168,7 ± 6,6 | 199,1 ± 9,0 |
| exit-zero | 31,2 ± 1,9 | 30,9 ± 1,7 | não medido | 29,8 ± 1,2 | 56,5 ± 2,6 |
| fibonacci | 144,1 ± 8,0 | 89,6 ± 8,9 | não medido | 139,4 ± 4,3 | 165,9 ± 10,4 |
| grep | 91,0 ± 5,9 | 78,2 ± 3,7 | não medido | 112,0 ± 3,9 | 146,4 ± 8,3 |
| json-reader | 557,8 ± 62,9 | 475,8 ± 30,4 | não medido | 599,6 ± 41,4 | 605,5 ± 49,0 |
| life | 294,6 ± 19,0 | 151,9 ± 9,9 | não medido | 275,7 ± 15,4 | 295,0 ± 24,0 |
| matmul | 108,3 ± 7,1 | 48,9 ± 3,4 | não medido | 76,4 ± 5,7 | 106,2 ± 12,3 |
| merge-sort | 285,9 ± 22,3 | 210,1 ± 11,2 | não medido | 268,1 ± 20,4 | 297,1 ± 22,3 |
| primes | 229,8 ± 17,0 | 161,7 ± 10,8 | não medido | 179,0 ± 14,8 | 201,4 ± 8,1 |
| search-tree | 399,7 ± 28,2 | 466,9 ± 31,2 | não medido | 404,1 ± 29,4 | 436,7 ± 49,2 |
| text-columns | 74,7 ± 3,5 | 67,3 ± 4,9 | não medido | 91,3 ± 8,7 | 117,8 ± 6,2 |
| word-count | 150,8 ± 14,7 | 103,0 ± 9,7 | não medido | 234,9 ± 6,7 | 266,2 ± 9,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
