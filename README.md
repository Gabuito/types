# Resultados da Types

Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.

"Windows (Wine)" são os binários de Windows rodando sobre Linux. "Windows" e "WSL" vêm de um computador real, quando há.

## Regressões no último commit

| Sistema | Programa | Medida | Antes | Agora | Aumento |
| --- | --- | --- | ---: | ---: | ---: |
| Windows (Wine) | exit-zero | tempo do runner, em vezes o C -O0 | 0,97 | 1,83 | 89,2% |

## Linux

Último commit: [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md), types0 com SHA-256 e127b49edf3f, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 4.526,2 ± 304,9 | 845,0 ± 14,9 | 3.198,4 ± 190,1 | 3.234,5 ± 213,5 | 3.351,5 ± 221,9 |
| crc32c-raw | 281,4 ± 26,5 | 213,7 ± 3,6 | 416,1 ± 41,0 | 214,7 ± 3,6 | 216,5 ± 6,8 |
| exit-zero | 3,0 ± 0,2 | 2,9 ± 0,2 | 49,0 ± 1,6 | 2,6 ± 0,3 | 2,7 ± 0,3 |
| fibonacci | 146,7 ± 8,9 | 74,2 ± 4,0 | 308,4 ± 10,8 | 121,9 ± 3,6 | 123,0 ± 4,1 |
| matmul | 81,1 ± 7,5 | 23,3 ± 2,5 | 129,5 ± 8,0 | 51,3 ± 9,3 | 50,8 ± 14,6 |
| primes | 203,0 ± 7,9 | 137,2 ± 9,0 | 242,7 ± 11,2 | 151,4 ± 8,8 | 153,4 ± 9,2 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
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

Último commit: [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md), types0 com SHA-256 4782e5d2478c, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 4.287,2 ± 224,6 | 842,3 ± 11,0 | não medido | 3.018,1 ± 181,0 | 3.114,1 ± 207,2 |
| crc32c-raw | 343,1 ± 30,0 | 249,9 ± 6,5 | não medido | 251,5 ± 9,6 | 280,0 ± 7,2 |
| exit-zero | 33,7 ± 1,9 | 33,9 ± 1,7 | não medido | 32,1 ± 1,3 | 61,9 ± 2,1 |
| fibonacci | 147,7 ± 5,1 | 93,7 ± 3,1 | não medido | 151,5 ± 4,6 | 185,5 ± 5,6 |
| matmul | 107,5 ± 4,9 | 52,2 ± 3,2 | não medido | 76,9 ± 5,2 | 107,3 ± 7,0 |
| primes | 245,1 ± 15,9 | 174,9 ± 11,2 | não medido | 185,3 ± 10,6 | 216,6 ± 5,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [6252a0c](commits/6252a0c743fc08ffe331bcccb27d0c80de0855ab/README.md) | 2026-12-24 02:45 | 32 de 32 | 0 | 0 |
| [6611480](commits/661148038defb4be0227aa313bfc3c1b3e592cb2/README.md) | 2026-12-24 01:54 | 32 de 32 | 0 | 0 |
| [5747c62](commits/5747c6233c540ccc6d99adb7ada635050d50c17d/README.md) | 2026-12-24 01:46 | 32 de 32 | 0 | 0 |
| [5f1c1a8](commits/5f1c1a829ef29d4d2ccc0577cd61dad40d2dd4c4/README.md) | 2026-12-24 01:03 | 32 de 32 | 0 | 0 |
| [9fe4e1a](commits/9fe4e1a69dc4a5ff7b4a539274735a75601173e6/README.md) | 2026-12-24 00:32 | 32 de 32 | 0 | 0 |
| [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md) | 2026-12-24 00:23 | 32 de 32 | 0 | 0 |
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-24 00:00 | 0 de 32 | 0 | 32 |
