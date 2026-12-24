# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 56,00 | 86,00 | 53,6% |  |

## Linux

Último commit: [6b2fc88](commits/6b2fc88f7800d25e50242d49e70203d203acbaa3/README.md), types com SHA-256 9b64e049badf, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 471,8 ± 70,0 | 101,6 ± 11,2 | 239,5 ± 37,2 | 208,1 ± 21,4 | 219,3 ± 29,2 |
| calculator | 95,0 ± 5,6 | 75,2 ± 6,0 | 274,0 ± 9,2 | 140,1 ± 12,2 | 132,8 ± 20,2 |
| crc32c | 4.277,1 ± 274,8 | 842,4 ± 14,5 | 3.140,4 ± 131,4 | 3.045,3 ± 191,5 | 3.201,9 ± 219,8 |
| crc32c-raw | 269,6 ± 39,0 | 215,5 ± 7,3 | 405,6 ± 33,9 | 215,0 ± 2,4 | 216,4 ± 5,6 |
| csv-sum | 100,3 ± 4,9 | 93,5 ± 7,9 | 454,6 ± 14,5 | 134,4 ± 6,3 | 134,8 ± 7,8 |
| exit-zero | 3,1 ± 0,2 | 2,9 ± 0,2 | 52,7 ± 2,3 | 2,8 ± 0,3 | 3,0 ± 0,2 |
| fibonacci | 152,8 ± 8,5 | 79,7 ± 11,2 | 358,4 ± 52,1 | 128,3 ± 9,5 | 124,6 ± 8,5 |
| grep | 66,7 ± 8,5 | 43,7 ± 7,0 | 243,6 ± 8,9 | 74,7 ± 6,4 | 78,8 ± 9,3 |
| json-reader | 261,8 ± 28,7 | 198,4 ± 10,1 | 442,8 ± 17,0 | 598,4 ± 32,3 | 583,1 ± 23,7 |
| life | 234,8 ± 9,9 | 118,9 ± 3,5 | 430,8 ± 12,9 | 237,1 ± 23,4 | 243,0 ± 53,7 |
| matmul | 76,0 ± 5,0 | 20,3 ± 1,1 | 125,2 ± 3,9 | 47,2 ± 15,3 | 47,7 ± 12,8 |
| merge-sort | 204,1 ± 5,3 | 113,4 ± 3,2 | 502,9 ± 14,8 | 236,7 ± 21,5 | 239,5 ± 10,9 |
| primes | 208,6 ± 8,5 | 138,1 ± 2,3 | 238,9 ± 9,2 | 147,9 ± 6,9 | 150,2 ± 5,8 |
| search-tree | 347,1 ± 29,4 | 361,6 ± 22,4 | 692,3 ± 21,5 | 404,1 ± 11,0 | 417,2 ± 36,5 |
| text-columns | 23,7 ± 3,6 | 17,7 ± 1,1 | 144,9 ± 3,9 | 47,3 ± 2,9 | 47,7 ± 7,9 |
| word-count | 134,1 ± 11,1 | 82,4 ± 6,5 | 657,2 ± 21,3 | 211,1 ± 15,2 | 215,0 ± 27,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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

Último commit: [6b2fc88](commits/6b2fc88f7800d25e50242d49e70203d203acbaa3/README.md), types com SHA-256 ad8af8465766, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 431,0 ± 17,9 | 129,2 ± 4,8 | não medido | 241,0 ± 12,2 | 273,8 ± 9,0 |
| calculator | 261,8 ± 17,3 | 254,7 ± 10,3 | não medido | 182,1 ± 12,8 | 212,2 ± 9,9 |
| crc32c | 4.178,4 ± 194,3 | 832,3 ± 22,8 | não medido | 3.103,2 ± 156,1 | 3.124,8 ± 153,9 |
| crc32c-raw | 324,5 ± 15,6 | 246,8 ± 3,6 | não medido | 244,3 ± 2,9 | 270,7 ± 6,9 |
| csv-sum | 272,4 ± 13,0 | 277,1 ± 17,1 | não medido | 180,3 ± 4,6 | 210,5 ± 5,1 |
| exit-zero | 32,6 ± 1,1 | 33,3 ± 1,6 | não medido | 30,5 ± 1,6 | 58,7 ± 3,7 |
| fibonacci | 142,4 ± 2,9 | 91,2 ± 3,0 | não medido | 138,6 ± 2,1 | 169,4 ± 7,5 |
| grep | 91,4 ± 3,9 | 79,0 ± 2,9 | não medido | 114,2 ± 2,4 | 145,1 ± 3,6 |
| json-reader | 537,0 ± 11,7 | 458,0 ± 24,2 | não medido | 647,5 ± 36,2 | 659,3 ± 23,0 |
| life | 283,5 ± 7,2 | 150,6 ± 23,9 | não medido | 272,1 ± 12,2 | 298,0 ± 7,8 |
| matmul | 102,6 ± 3,0 | 46,9 ± 1,9 | não medido | 68,9 ± 2,0 | 99,7 ± 3,5 |
| merge-sort | 294,4 ± 13,2 | 216,8 ± 7,9 | não medido | 288,9 ± 9,6 | 330,0 ± 17,1 |
| primes | 243,6 ± 6,7 | 173,0 ± 8,0 | não medido | 185,3 ± 6,3 | 218,3 ± 6,0 |
| search-tree | 468,8 ± 33,9 | 499,1 ± 34,8 | não medido | 462,7 ± 44,2 | 479,4 ± 25,4 |
| text-columns | 71,6 ± 2,7 | 64,7 ± 2,3 | não medido | 90,4 ± 2,1 | 119,4 ± 3,2 |
| word-count | 154,3 ± 4,4 | 108,2 ± 2,3 | não medido | 248,1 ± 7,1 | 280,2 ± 10,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
