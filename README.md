# Resultados da Types

Cada linha é um commit da `main`, validado no host de uma sessão na nuvem. Datas em UTC.

Os binários de Windows rodam no Wine, sobre Linux, e não em um Windows real.

## Regressões no último commit

Nenhuma.

## Linux

Último commit: [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md), sem versão, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 4.130,4 ± 253,6 | 841,9 ± 15,8 | 3.034,9 ± 93,1 | 3.085,9 ± 175,7 | 3.098,9 ± 221,1 |
| crc32c-raw | 270,8 ± 44,9 | 214,7 ± 8,6 | 399,1 ± 11,5 | 296,3 ± 10,2 | 299,6 ± 7,7 |
| exit-zero | 2,9 ± 0,2 | 2,8 ± 0,3 | 49,1 ± 1,1 | 2,7 ± 0,2 | 2,3 ± 0,2 |
| fibonacci | 143,9 ± 6,2 | 71,2 ± 3,5 | 303,9 ± 6,2 | 147,3 ± 13,2 | 148,9 ± 5,6 |
| matmul | 73,2 ± 2,9 | 18,8 ± 0,3 | 115,4 ± 6,7 | 42,9 ± 1,3 | 43,6 ± 1,1 |
| primes | 205,6 ± 9,5 | 138,0 ± 9,3 | 240,7 ± 15,0 | 146,3 ± 7,6 | 166,4 ± 17,6 |

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-linux-x64.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md) | 2026-12-24 00:15 | 32 de 32 | 0 | 0 |
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-23 23:56 | 0 de 32 | 0 | 32 |

## Windows (Wine)

Último commit: [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md), sem versão, em Intel(R) Xeon(R) Processor @ 2.10GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 4.140,9 ± 169,8 | 837,6 ± 12,8 | não medido | 3.243,1 ± 217,8 | 3.232,8 ± 168,8 |
| crc32c-raw | 335,3 ± 26,7 | 243,4 ± 4,3 | não medido | 328,1 ± 13,8 | 326,3 ± 16,1 |
| exit-zero | 33,7 ± 1,3 | 33,6 ± 1,4 | não medido | 31,4 ± 1,4 | 31,5 ± 1,6 |
| fibonacci | 174,1 ± 11,0 | 102,5 ± 9,1 | não medido | 183,8 ± 15,7 | 186,4 ± 8,8 |
| matmul | 120,0 ± 9,9 | 52,9 ± 3,3 | não medido | 95,4 ± 12,0 | 98,3 ± 10,9 |
| primes | 229,0 ± 10,4 | 162,3 ± 7,0 | não medido | 179,4 ± 10,8 | 181,3 ± 13,9 |

![Tempo da Types em relação ao C -O0, por programa e commit](tempo-windows-x64-wine.svg)

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [e8842b8](commits/e8842b8094f26dda110fdedf9c71095ed334f4ac/README.md) | 2026-12-24 00:23 | 32 de 32 | 0 | 0 |
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-24 00:00 | 0 de 32 | 0 | 32 |
