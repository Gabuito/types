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
| Linux | bodies | tempo do runner, em vezes o C -O0 | 0,45 | 0,59 | 31,4% | 0,43 |

## Linux

Último commit: [5214e20](commits/5214e20d840522e9f8cc13a6023e975984349240/README.md), types com SHA-256 3b255f88b709, em Intel(R) Xeon(R) Processor @ 2.60GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 664,0 ± 128,5 | 163,3 ± 17,3 | 374,3 ± 80,7 | 300,2 ± 82,0 | 394,6 ± 77,0 |
| calculator | 177,7 ± 45,4 | 105,7 ± 36,9 | 461,1 ± 81,8 | 213,9 ± 38,0 | 230,4 ± 46,5 |
| crc32c | 5.436,2 ± 225,9 | 804,8 ± 21,8 | 3.580,9 ± 157,5 | 3.430,2 ± 232,1 | 3.568,5 ± 180,3 |
| crc32c-raw | 850,4 ± 69,7 | 243,8 ± 35,1 | 536,6 ± 100,4 | 268,3 ± 23,6 | 276,6 ± 9,4 |
| csv-sum | 120,0 ± 8,6 | 110,9 ± 12,9 | 619,5 ± 42,6 | 162,5 ± 14,4 | 162,6 ± 16,7 |
| exit-zero | 3,3 ± 0,4 | 3,5 ± 0,3 | 59,5 ± 1,8 | 2,9 ± 0,2 | 3,0 ± 0,3 |
| fibonacci | 153,6 ± 28,9 | 78,8 ± 8,4 | 364,1 ± 35,0 | 128,7 ± 7,9 | 132,3 ± 12,8 |
| grep | 108,9 ± 20,7 | 70,1 ± 14,5 | 333,5 ± 55,1 | 91,6 ± 20,1 | 87,5 ± 19,2 |
| json-reader | 412,0 ± 91,1 | 322,0 ± 102,5 | 658,1 ± 131,9 | 810,8 ± 81,1 | 758,4 ± 102,8 |
| life | 400,2 ± 49,6 | 141,8 ± 25,8 | 555,2 ± 54,9 | 428,4 ± 55,3 | 483,8 ± 58,2 |
| matmul | 103,5 ± 15,1 | 39,7 ± 2,5 | 159,5 ± 31,3 | 72,7 ± 15,5 | 69,8 ± 19,1 |
| merge-sort | 241,0 ± 27,2 | 115,5 ± 10,4 | 642,4 ± 81,8 | 304,9 ± 30,3 | 292,9 ± 32,6 |
| primes | 420,1 ± 81,4 | 235,1 ± 50,2 | 403,1 ± 80,4 | 290,1 ± 57,5 | 273,4 ± 52,3 |
| search-tree | 608,2 ± 23,6 | 440,5 ± 31,2 | 900,8 ± 49,7 | 588,6 ± 36,2 | 589,4 ± 45,9 |
| text-columns | 27,9 ± 7,8 | 22,9 ± 6,3 | 193,6 ± 46,8 | 59,0 ± 16,5 | 61,7 ± 15,5 |
| word-count | 157,1 ± 23,4 | 92,9 ± 8,2 | 823,2 ± 123,3 | 290,7 ± 41,8 | 281,3 ± 52,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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

Último commit: [5214e20](commits/5214e20d840522e9f8cc13a6023e975984349240/README.md), types com SHA-256 62fc24e70b04, em Intel(R) Xeon(R) Processor @ 2.60GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 758,7 ± 136,0 | 202,5 ± 30,8 | não medido | 366,7 ± 89,9 | 393,1 ± 75,3 |
| calculator | 386,0 ± 73,7 | 343,7 ± 76,7 | não medido | 290,3 ± 43,6 | 308,0 ± 51,7 |
| crc32c | 5.258,1 ± 191,4 | 830,5 ± 21,3 | não medido | 3.503,8 ± 235,7 | 3.573,2 ± 243,7 |
| crc32c-raw | 940,0 ± 20,9 | 316,0 ± 38,9 | não medido | 330,8 ± 29,8 | 371,4 ± 21,8 |
| csv-sum | 397,5 ± 57,0 | 422,0 ± 40,9 | não medido | 269,5 ± 42,1 | 318,5 ± 30,8 |
| exit-zero | 45,8 ± 1,7 | 47,3 ± 2,4 | não medido | 42,9 ± 2,7 | 81,5 ± 3,6 |
| fibonacci | 219,8 ± 27,3 | 128,9 ± 16,5 | não medido | 178,6 ± 28,0 | 232,2 ± 21,4 |
| grep | 149,2 ± 18,0 | 119,7 ± 14,4 | não medido | 170,8 ± 26,4 | 220,3 ± 20,6 |
| json-reader | 893,9 ± 127,1 | 681,1 ± 126,5 | não medido | 910,7 ± 92,0 | 930,3 ± 80,8 |
| life | 429,2 ± 52,8 | 178,5 ± 13,6 | não medido | 455,1 ± 56,1 | 500,7 ± 30,9 |
| matmul | 168,4 ± 22,9 | 84,3 ± 5,1 | não medido | 123,9 ± 26,6 | 192,6 ± 33,5 |
| merge-sort | 390,3 ± 56,1 | 262,2 ± 30,4 | não medido | 390,4 ± 38,9 | 427,9 ± 45,4 |
| primes | 563,6 ± 74,3 | 366,7 ± 79,6 | não medido | 362,7 ± 69,1 | 437,1 ± 81,7 |
| search-tree | 699,0 ± 101,1 | 602,3 ± 97,4 | não medido | 636,8 ± 99,1 | 662,4 ± 93,6 |
| text-columns | 102,8 ± 14,8 | 101,0 ± 17,1 | não medido | 126,2 ± 20,0 | 172,8 ± 15,8 |
| word-count | 229,3 ± 26,2 | 145,7 ± 13,1 | não medido | 363,2 ± 65,2 | 443,7 ± 52,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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
