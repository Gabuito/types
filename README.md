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
