# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Windows | exit-zero | tempo do runner, em vezes o C -O0 | 0,93 | 4,45 | 380,5% |  |
| Windows | fibonacci | tempo do runner, em vezes o C -O0 | 1,12 | 2,97 | 165,4% |  |
| Windows | matmul | tempo do runner, em vezes o C -O0 | 0,60 | 5,39 | 796,8% |  |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,55 | 2,05 | 275,2% |  |

## Linux

Último commit: [d68fe86](commits/d68fe86d4111c31ecfa6beabdb1be076f9abb944/README.md), types0 com SHA-256 aca4af763580, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.282,2 ± 15,9 | 701,4 ± 1,8 | 2.487,3 ± 11,9 | 2.405,9 ± 9,6 | 2.409,4 ± 19,7 |
| crc32c-raw | 220,3 ± 0,6 | 180,9 ± 0,5 | 327,5 ± 2,0 | 179,6 ± 0,8 | 179,7 ± 0,6 |
| exit-zero | 2,2 ± 0,1 | 2,1 ± 0,1 | 40,6 ± 1,2 | 1,9 ± 0,1 | 1,9 ± 0,1 |
| fibonacci | 117,4 ± 0,3 | 58,5 ± 0,2 | 248,6 ± 1,2 | 100,4 ± 0,3 | 100,8 ± 0,2 |
| matmul | 61,4 ± 0,3 | 16,1 ± 0,1 | 97,3 ± 0,8 | 36,1 ± 0,3 | 36,3 ± 0,2 |
| primes | 151,4 ± 2,3 | 97,5 ± 1,3 | 181,4 ± 2,0 | 105,6 ± 2,4 | 106,4 ± 2,0 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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

Último commit: [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md), types0 com SHA-256 97cc00009c1b, em um computador real.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 2.341,9 ± 46,6 | 464,5 ± 15,9 | 1.533,2 ± 42,5 | 1.716,7 ± 36,2 | 1.824,6 ± 54,2 |
| crc32c-raw | 541,3 ± 15,4 | 194,8 ± 4,2 | 266,0 ± 7,5 | 166,3 ± 3,8 | 197,4 ± 6,0 |
| exit-zero | 6,8 ± 0,2 | 6,7 ± 0,3 | 39,9 ± 0,9 | 6,4 ± 0,2 | 30,3 ± 0,6 |
| fibonacci | 99,9 ± 2,2 | 54,2 ± 1,2 | 269,6 ± 4,7 | 116,8 ± 3,0 | 296,9 ± 5,6 |
| matmul | 79,2 ± 0,6 | 24,5 ± 0,5 | 75,2 ± 1,0 | 41,2 ± 0,7 | 426,9 ± 2,3 |
| primes | 120,1 ± 1,9 | 53,4 ± 1,6 | 111,4 ± 3,0 | 60,6 ± 1,9 | 246,4 ± 2,8 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v24.18.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 02:03 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:11 | 32 de 32 | 0 | 0 |

## Windows (Wine)

Último commit: [d68fe86](commits/d68fe86d4111c31ecfa6beabdb1be076f9abb944/README.md), types0 com SHA-256 7139282adddf, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.367,0 ± 9,4 | 701,8 ± 1,7 | não medido | 2.519,1 ± 7,5 | 2.543,2 ± 8,1 |
| crc32c-raw | 273,4 ± 2,2 | 202,7 ± 0,6 | não medido | 201,3 ± 0,7 | 224,4 ± 0,5 |
| exit-zero | 26,8 ± 0,2 | 26,7 ± 0,2 | não medido | 25,6 ± 0,3 | 47,9 ± 0,3 |
| fibonacci | 118,4 ± 0,3 | 75,0 ± 0,4 | não medido | 118,1 ± 0,4 | 140,6 ± 0,6 |
| matmul | 85,6 ± 0,3 | 40,2 ± 0,4 | não medido | 59,0 ± 0,3 | 81,8 ± 0,5 |
| primes | 171,4 ± 1,6 | 120,4 ± 1,6 | não medido | 130,7 ± 2,2 | 153,2 ± 1,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [d68fe86](commits/d68fe86d4111c31ecfa6beabdb1be076f9abb944/README.md) | 2026-12-24 03:03 | 32 de 32 | 0 | 0 |
| [be2630c](commits/be2630cc4e7743c1db044a7bce97b6205bbc931d/README.md) | 2026-12-24 03:08 | 32 de 32 | 0 | 0 |
| [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md) | 2026-12-24 02:45 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 01:54 | 32 de 32 | 0 | 0 |
| [5747c62](commits/5747c6233c540ccc6d99adb7ada635050d50c17d/README.md) | 2026-12-24 01:46 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:03 | 32 de 32 | 0 | 0 |
| [9fe4e1a](commits/9fe4e1a69dc4a5ff7b4a539274735a75601173e6/README.md) | 2026-12-24 00:32 | 32 de 32 | 0 | 0 |
| [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md) | 2026-12-24 00:23 | 32 de 32 | 0 | 0 |
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-24 00:00 | 0 de 32 | 0 | 32 |
