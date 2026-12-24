# Resultados da Types

Cada linha é um commit da `main`, validado no host de uma sessão na nuvem. Datas em UTC.

Os binários de Windows rodam no Wine, sobre Linux, e não em um Windows real.

## Regressões no último commit

Nenhuma.

## Linux

Último commit: [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md), ainda sem compilador, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.823,5 ± 251,3 | 723,3 ± 10,8 | 2.766,8 ± 258,3 | não medido | não medido |
| crc32c-raw | 286,1 ± 51,5 | 190,5 ± 4,5 | 392,4 ± 54,4 | não medido | não medido |
| exit-zero | 3,5 ± 0,3 | 3,1 ± 0,2 | 49,6 ± 3,5 | não medido | não medido |
| fibonacci | 130,8 ± 13,7 | 64,2 ± 8,6 | 302,3 ± 42,2 | não medido | não medido |
| matmul | 69,3 ± 6,4 | 17,4 ± 1,6 | 115,5 ± 14,1 | não medido | não medido |
| primes | 178,2 ± 18,0 | 107,7 ± 7,8 | 210,2 ± 15,2 | não medido | não medido |

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-23 23:56 | 0 de 32 | 0 | 32 |

## Windows (Wine)

Último commit: [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md), ainda sem compilador, em Intel(R) Xeon(R) Processor @ 2.30GHz.

Tempo em ms, mediana de 30 rodadas:

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| crc32c | 3.791,9 ± 185,5 | 731,1 ± 13,9 | não medido | não medido | não medido |
| crc32c-raw | 309,1 ± 28,0 | 226,8 ± 6,5 | não medido | não medido | não medido |
| exit-zero | 31,9 ± 2,7 | 31,8 ± 1,2 | não medido | não medido | não medido |
| fibonacci | 139,0 ± 10,8 | 97,1 ± 9,3 | não medido | não medido | não medido |
| matmul | 100,9 ± 9,8 | 50,3 ± 4,8 | não medido | não medido | não medido |
| primes | 233,5 ± 27,7 | 153,5 ± 12,0 | não medido | não medido | não medido |

| Commit | Data | Passaram | Falharam | Não rodaram |
| --- | --- | ---: | ---: | ---: |
| [3a9ab6c](commits/3a9ab6ca0e1c931775af1e9f129fcea3f4bef372/README.md) | 2026-12-24 00:00 | 0 de 32 | 0 | 32 |
