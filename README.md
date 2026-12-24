# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento |
| --- | --- | --- | ---: | ---: | ---: |
| Linux | exit-zero | instruções | 59,00 | 61,00 | 3,4% |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 0,94 | 1,77 | 88,4% |
| Windows (Wine) | matmul | tempo do runner, em vezes o C -O0 | 0,73 | 0,95 | 29,8% |

## Linux

Último commit: [5747c62](commits/5747c6233c540ccc6d99adb7ada635050d50c17d/README.md), sem versão, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 4.129,7 ± 231,4 | 843,4 ± 24,0 | 3.023,3 ± 179,1 | 3.192,8 ± 168,0 | 3.233,1 ± 118,1 |
| crc32c-raw | 288,1 ± 41,8 | 216,7 ± 6,1 | 428,2 ± 30,5 | 299,9 ± 9,4 | 298,4 ± 7,3 |
| exit-zero | 3,0 ± 0,2 | 2,9 ± 0,3 | 52,3 ± 3,5 | 2,7 ± 0,3 | 2,8 ± 0,3 |
| fibonacci | 159,0 ± 18,6 | 87,9 ± 10,0 | 333,6 ± 56,4 | 145,3 ± 13,8 | 164,1 ± 16,7 |
| matmul | 81,4 ± 8,3 | 20,2 ± 1,8 | 130,7 ± 13,8 | 45,7 ± 13,0 | 55,4 ± 16,5 |
| primes | 207,2 ± 14,2 | 138,4 ± 12,2 | 242,3 ± 18,5 | 152,3 ± 5,6 | 151,9 ± 5,6 |

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [5747c62](commits/5747c6233c540ccc6d99adb7ada635050d50c17d/README.md) | 2026-12-24 01:37 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 00:56 | 32 de 32 | 0 | 0 |
| [9fe4e1a](commits/9fe4e1a69dc4a5ff7b4a539274735a75601173e6/README.md) | 2026-12-24 00:25 | 32 de 32 | 0 | 0 |
| [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md) | 2026-12-24 00:15 | 32 de 32 | 0 | 0 |
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-23 23:56 | 0 de 32 | 0 | 32 |

## WSL

Último commit: [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md), sem versão, em um computador real.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.067,3 ± 103,2 | 491,7 ± 14,1 | 1.795,0 ± 45,0 | 1.756,9 ± 35,5 | 1.738,3 ± 40,2 |
| crc32c-raw | 556,4 ± 6,5 | 213,1 ± 2,8 | 360,9 ± 4,1 | 179,1 ± 4,1 | 181,1 ± 4,3 |
| exit-zero | 8,0 ± 0,2 | 8,0 ± 0,2 | 100,4 ± 0,9 | 4,1 ± 0,2 | 5,9 ± 0,2 |
| fibonacci | 108,1 ± 1,2 | 52,5 ± 0,8 | 324,9 ± 4,0 | 121,5 ± 1,3 | 124,0 ± 1,5 |
| matmul | 82,3 ± 0,5 | 25,7 ± 0,2 | 151,3 ± 1,5 | 40,1 ± 0,6 | 42,1 ± 0,9 |
| primes | 148,4 ± 4,3 | 64,6 ± 2,2 | 204,3 ± 7,4 | 78,5 ± 2,0 | 80,0 ± 3,1 |

Node v22.22.1.
Os arquivos estavam em um disco do Windows, o que pode aumentar o tempo de partida de cada programa.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64-wsl.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:17 | 32 de 32 | 0 | 0 |

## Windows

Último commit: [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md), sem versão, em um computador real.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 2.354,1 ± 90,5 | 454,1 ± 8,3 | 1.523,4 ± 44,2 | 1.690,4 ± 62,0 | 1.686,0 ± 50,3 |
| crc32c-raw | 559,4 ± 24,2 | 201,7 ± 12,6 | 279,5 ± 7,4 | 185,5 ± 19,3 | 181,1 ± 13,7 |
| exit-zero | 7,6 ± 0,5 | 7,4 ± 0,5 | 48,6 ± 3,4 | 7,2 ± 0,6 | 7,0 ± 0,4 |
| fibonacci | 110,3 ± 16,8 | 59,9 ± 8,3 | 316,4 ± 23,4 | 148,8 ± 18,4 | 123,5 ± 9,3 |
| matmul | 83,1 ± 1,2 | 25,1 ± 0,6 | 94,2 ± 8,1 | 54,3 ± 10,6 | 50,0 ± 9,7 |
| primes | 144,1 ± 12,0 | 62,3 ± 8,2 | 142,5 ± 10,7 | 69,3 ± 10,2 | 78,8 ± 11,5 |

Node v24.18.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:11 | 32 de 32 | 0 | 0 |

## Windows (Wine)

Último commit: [5747c62](commits/5747c6233c540ccc6d99adb7ada635050d50c17d/README.md), sem versão, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 4.192,2 ± 250,7 | 839,7 ± 10,2 | não medido | 3.181,0 ± 167,4 | 3.341,0 ± 308,8 |
| crc32c-raw | 320,6 ± 6,4 | 239,5 ± 4,4 | não medido | 322,9 ± 3,7 | 350,2 ± 4,9 |
| exit-zero | 31,4 ± 1,6 | 31,0 ± 1,5 | não medido | 29,4 ± 1,5 | 55,5 ± 1,7 |
| fibonacci | 140,9 ± 1,6 | 88,1 ± 1,9 | não medido | 160,2 ± 2,6 | 187,7 ± 2,3 |
| matmul | 103,9 ± 4,2 | 49,5 ± 2,0 | não medido | 72,4 ± 5,2 | 98,5 ± 5,9 |
| primes | 223,7 ± 11,2 | 159,6 ± 9,3 | não medido | 168,7 ± 10,1 | 194,6 ± 8,6 |

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [5747c62](commits/5747c6233c540ccc6d99adb7ada635050d50c17d/README.md) | 2026-12-24 01:46 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:03 | 32 de 32 | 0 | 0 |
| [9fe4e1a](commits/9fe4e1a69dc4a5ff7b4a539274735a75601173e6/README.md) | 2026-12-24 00:32 | 32 de 32 | 0 | 0 |
| [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md) | 2026-12-24 00:23 | 32 de 32 | 0 | 0 |
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-24 00:00 | 0 de 32 | 0 | 32 |
