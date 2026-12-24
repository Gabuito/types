# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

Nenhuma.

## Linux

Último commit: [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md), sem versão, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.323,1 ± 325,8 | 707,2 ± 17,3 | 2.506,1 ± 170,1 | 2.534,2 ± 225,5 | 2.536,3 ± 177,6 |
| crc32c-raw | 232,4 ± 38,2 | 185,0 ± 5,2 | 350,4 ± 43,7 | 250,5 ± 11,9 | 251,9 ± 7,2 |
| exit-zero | 2,8 ± 0,3 | 2,7 ± 0,3 | 46,8 ± 4,3 | 2,4 ± 0,3 | 2,0 ± 0,2 |
| fibonacci | 128,9 ± 7,7 | 61,2 ± 7,4 | 299,0 ± 36,7 | 134,4 ± 13,4 | 135,6 ± 10,1 |
| matmul | 71,7 ± 7,0 | 17,6 ± 2,1 | 106,4 ± 23,2 | 53,9 ± 12,4 | 38,9 ± 8,9 |
| primes | 178,1 ± 17,1 | 114,0 ± 8,1 | 215,7 ± 11,2 | 132,2 ± 6,1 | 132,2 ± 10,6 |

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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

Último commit: [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md), sem versão, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.610,6 ± 235,0 | 715,1 ± 13,3 | não medido | 2.868,5 ± 126,4 | 2.975,2 ± 213,2 |
| crc32c-raw | 276,4 ± 3,1 | 208,3 ± 1,1 | não medido | 276,9 ± 2,3 | 277,2 ± 1,5 |
| exit-zero | 29,1 ± 0,8 | 29,5 ± 0,7 | não medido | 28,1 ± 1,1 | 28,2 ± 0,6 |
| fibonacci | 123,1 ± 1,4 | 78,9 ± 1,8 | não medido | 140,7 ± 5,7 | 140,8 ± 1,5 |
| matmul | 90,8 ± 2,0 | 43,7 ± 0,9 | não medido | 62,9 ± 1,0 | 64,2 ± 1,3 |
| primes | 179,7 ± 4,4 | 125,8 ± 1,4 | não medido | 133,9 ± 1,6 | 134,1 ± 2,0 |

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:03 | 32 de 32 | 0 | 0 |
| [9fe4e1a](commits/9fe4e1a69dc4a5ff7b4a539274735a75601173e6/README.md) | 2026-12-24 00:32 | 32 de 32 | 0 | 0 |
| [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md) | 2026-12-24 00:23 | 32 de 32 | 0 | 0 |
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-24 00:00 | 0 de 32 | 0 | 32 |
