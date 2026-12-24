# Resultados da Types

Cada linha é um commit da `main`, validado no host de uma sessão na nuvem. Datas em UTC.

Os binários de Windows rodam no Wine, sobre Linux, e não em um Windows real.

## Regressões no último commit

Nenhuma.

## Linux

Último commit: [9fe4e1a](commits/9fe4e1a69dc4a5ff7b4a539274735a75601173e6/README.md), sem versão, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.548,6 ± 280,2 | 717,9 ± 12,4 | 2.782,9 ± 173,7 | 2.777,0 ± 174,2 | 2.761,4 ± 133,3 |
| crc32c-raw | 268,1 ± 45,5 | 190,4 ± 5,0 | 377,8 ± 45,5 | 262,5 ± 12,4 | 261,7 ± 9,3 |
| exit-zero | 2,7 ± 0,3 | 2,4 ± 0,3 | 46,0 ± 4,0 | 2,6 ± 0,3 | 2,1 ± 0,3 |
| fibonacci | 130,4 ± 11,2 | 61,9 ± 9,3 | 270,2 ± 13,1 | 134,4 ± 14,7 | 129,3 ± 15,6 |
| matmul | 64,1 ± 9,1 | 17,2 ± 2,2 | 110,5 ± 20,5 | 42,2 ± 13,8 | 36,8 ± 9,3 |
| primes | 298,1 ± 115,0 | 160,7 ± 3,6 | 252,9 ± 18,4 | 170,5 ± 14,2 | 172,8 ± 6,6 |

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [9fe4e1a](commits/9fe4e1a69dc4a5ff7b4a539274735a75601173e6/README.md) | 2026-12-24 00:25 | 32 de 32 | 0 | 0 |
| [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md) | 2026-12-24 00:15 | 32 de 32 | 0 | 0 |
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-23 23:56 | 0 de 32 | 0 | 32 |

## Windows (Wine)

Último commit: [9fe4e1a](commits/9fe4e1a69dc4a5ff7b4a539274735a75601173e6/README.md), sem versão, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.610,7 ± 299,8 | 731,2 ± 15,2 | não medido | 2.979,3 ± 178,5 | 3.005,4 ± 246,5 |
| crc32c-raw | 299,4 ± 35,9 | 221,0 ± 6,4 | não medido | 288,5 ± 9,6 | 288,2 ± 7,2 |
| exit-zero | 32,8 ± 1,6 | 32,3 ± 2,0 | não medido | 30,7 ± 2,0 | 30,8 ± 2,9 |
| fibonacci | 136,6 ± 13,3 | 84,3 ± 4,7 | não medido | 147,9 ± 5,1 | 149,5 ± 16,0 |
| matmul | 95,3 ± 7,3 | 47,1 ± 3,5 | não medido | 69,5 ± 9,9 | 69,5 ± 14,3 |
| primes | 193,9 ± 7,0 | 135,6 ± 6,9 | não medido | 144,1 ± 7,0 | 144,3 ± 4,8 |

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [9fe4e1a](commits/9fe4e1a69dc4a5ff7b4a539274735a75601173e6/README.md) | 2026-12-24 00:32 | 32 de 32 | 0 | 0 |
| [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md) | 2026-12-24 00:23 | 32 de 32 | 0 | 0 |
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-24 00:00 | 0 de 32 | 0 | 32 |
