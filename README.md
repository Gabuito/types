# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento |
| --- | --- | --- | ---: | ---: | ---: |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 1,37 | 1,73 | 26,5% |

## Linux

Último commit: [be2630c](commits/be2630cc4e7743c1db044a7bce97b6205bbc931d/README.md), types0 com SHA-256 aca4af763580, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 4.614,0 ± 204,4 | 869,1 ± 21,6 | 3.500,2 ± 178,4 | 3.389,1 ± 196,8 | 3.372,2 ± 167,8 |
| crc32c-raw | 335,9 ± 49,5 | 219,8 ± 6,8 | 445,3 ± 53,1 | 223,1 ± 6,7 | 221,7 ± 9,7 |
| exit-zero | 3,3 ± 0,2 | 3,2 ± 0,1 | 56,5 ± 4,1 | 3,0 ± 0,2 | 3,0 ± 0,2 |
| fibonacci | 160,2 ± 12,2 | 80,9 ± 10,9 | 365,9 ± 59,9 | 129,3 ± 7,7 | 130,5 ± 7,6 |
| matmul | 103,5 ± 8,7 | 23,9 ± 1,6 | 149,3 ± 25,9 | 70,6 ± 12,9 | 72,9 ± 14,1 |
| primes | 230,7 ± 12,7 | 142,9 ± 7,4 | 260,2 ± 27,4 | 155,4 ± 10,1 | 160,7 ± 9,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [be2630c](commits/be2630cc4e7743c1db044a7bce97b6205bbc931d/README.md) | 2026-12-24 03:00 | 32 de 32 | 0 | 0 |
| [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md) | 2026-12-24 02:37 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 01:47 | 32 de 32 | 0 | 0 |
| [5747c62](commits/5747c6233c540ccc6d99adb7ada635050d50c17d/README.md) | 2026-12-24 01:37 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 00:56 | 32 de 32 | 0 | 0 |
| [9fe4e1a](commits/9fe4e1a69dc4a5ff7b4a539274735a75601173e6/README.md) | 2026-12-24 00:25 | 32 de 32 | 0 | 0 |
| [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md) | 2026-12-24 00:15 | 32 de 32 | 0 | 0 |
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-23 23:56 | 0 de 32 | 0 | 32 |

## WSL

Último commit: [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md), types0 com SHA-256 347d17b32c91, em um computador real.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.022,7 ± 66,6 | 503,9 ± 16,5 | 1.820,1 ± 46,0 | 1.762,4 ± 43,2 | 1.786,0 ± 32,8 |
| crc32c-raw | 571,3 ± 29,5 | 216,9 ± 11,1 | 361,2 ± 10,8 | 181,7 ± 8,6 | 186,3 ± 6,4 |
| exit-zero | 8,3 ± 0,3 | 8,4 ± 0,2 | 108,2 ± 7,0 | 4,3 ± 0,2 | 10,0 ± 0,4 |
| fibonacci | 111,4 ± 2,6 | 53,6 ± 1,0 | 333,8 ± 6,1 | 110,5 ± 3,0 | 117,5 ± 3,2 |
| matmul | 84,6 ± 1,8 | 26,8 ± 0,4 | 155,3 ± 2,7 | 39,9 ± 0,9 | 46,6 ± 0,6 |
| primes | 149,0 ± 3,1 | 69,5 ± 2,8 | 205,0 ± 2,5 | 73,8 ± 2,5 | 82,0 ± 2,4 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.22.1.
Os arquivos estavam em um disco do Windows, o que pode aumentar o tempo de partida de cada programa.
A única falha é a verificação de permissão de execução nos testes do compilador. O disco do Windows montado no WSL mostra todo arquivo como executável, mesmo depois de chmod 644, e não deixa conferir a permissão que o compilador gravou. Os kits seguintes registram esse caso como "não rodou".

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64-wsl.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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

Último commit: [be2630c](commits/be2630cc4e7743c1db044a7bce97b6205bbc931d/README.md), types0 com SHA-256 7139282adddf, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 4.316,0 ± 271,9 | 842,9 ± 33,5 | não medido | 3.187,7 ± 198,2 | 3.362,4 ± 123,0 |
| crc32c-raw | 328,2 ± 30,4 | 239,8 ± 5,0 | não medido | 241,5 ± 4,2 | 268,7 ± 4,4 |
| exit-zero | 32,9 ± 1,7 | 31,9 ± 1,9 | não medido | 30,1 ± 1,5 | 57,0 ± 2,0 |
| fibonacci | 146,3 ± 4,0 | 92,5 ± 3,8 | não medido | 141,7 ± 4,4 | 175,6 ± 8,5 |
| matmul | 107,5 ± 5,6 | 51,7 ± 3,0 | não medido | 75,9 ± 13,0 | 104,1 ± 6,9 |
| primes | 242,8 ± 20,6 | 167,1 ± 8,8 | não medido | 184,4 ± 7,4 | 212,8 ± 11,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [be2630c](commits/be2630cc4e7743c1db044a7bce97b6205bbc931d/README.md) | 2026-12-24 03:08 | 32 de 32 | 0 | 0 |
| [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md) | 2026-12-24 02:45 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 01:54 | 32 de 32 | 0 | 0 |
| [5747c62](commits/5747c6233c540ccc6d99adb7ada635050d50c17d/README.md) | 2026-12-24 01:46 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:03 | 32 de 32 | 0 | 0 |
| [9fe4e1a](commits/9fe4e1a69dc4a5ff7b4a539274735a75601173e6/README.md) | 2026-12-24 00:32 | 32 de 32 | 0 | 0 |
| [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md) | 2026-12-24 00:23 | 32 de 32 | 0 | 0 |
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-24 00:00 | 0 de 32 | 0 | 32 |
