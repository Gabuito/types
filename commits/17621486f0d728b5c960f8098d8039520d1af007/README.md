# Reprovado: 1762148

Validado no host da sessão em 2026-12-25T13:20:47.162Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 58 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 1532436: 5-divisao: FALHOU graph-coloring (errado 193): /tmp/types-split-failure-0SHYi5   esperado: 1 main.ty:98:32: T0201 unknown_name: `taken` is not declared main.ty:98:37: T0102 syntax_error: found `.`, expected `>` ""   obtido:   1 main.ty:98:37: T0102 syntax_error: found `.`, expected `>` "" 1000 divisões de 519 programas (de 0 outros, as assinaturas não puderam ser escritas), em média 4.7 módulos, 8888 nomes com `as` (6936 iguais a campos ou variáveis do arquivo), 561 defeitos; 1035 programas errados, e 89 em que a função exportada precisava declarar mais, ou 1 com um nome que não se importa; 1 falhas 5-enganos: 116 programas: 46 com correção, 31 com sugestão e 39 sem nenhuma; T0102: 14, T0201: 24, T0204: 7, T0205: 7, T0302: 16, T0310: 4, T0311: 9, T0501: 7, T0502: 5, T0503: 5, T0509: 4, T0601: 5, T0203: 2, T0417: 2, T0418: 1, T0306: 1, T0316: 1, T0312: 1, T0305: 1; 0 falhas 5-erros: 4000 programas, 0 falhas (7 programas certos que o antigo recusa ficaram de fora): {"iguais":3149,"aceito |
| Comparação no Linux | ✅ passou | 1728 s |
| Comparação no Windows (Wine) | ✅ passou | 1216 s |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | instruções | medidas anteriores | 1.422.162.317 | 1.498.222.499 | 5,3% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.076.874.701 | 3,2% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 10.641 | 12.385 | 16,4% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 10.801 | 12.401 | 14,8% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 40.246 | 46.934 | 16,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 22.732 | 25.356 | 11,5% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.084 | 20,1% |  |
| Linux | lzw | instruções | medidas anteriores | 4.393.124.101 | 4.700.717.207 | 7,0% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.259 | 34.203 | 16,9% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | primes | bytes do binário | medidas anteriores | 11.214 | 12.398 | 10,6% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 22.996 | 25.412 | 10,5% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 40.448 | 11,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 27.648 | 10,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 71.680 | 11,1% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 6c08755e1f38. Referências em C e TypeScript: 69 de 69 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/gc-stress | ✅ passou |  |
| bodies/run | ✅ passou |  |
| calculator/build | ✅ passou |  |
| calculator/gc-stress | ✅ passou |  |
| calculator/run | ✅ passou |  |
| crc32c/build | ✅ passou |  |
| crc32c/memory | ✅ passou |  |
| crc32c/alloc-failure | ✅ passou |  |
| crc32c/run | ✅ passou |  |
| crc32c-raw/build | ✅ passou |  |
| crc32c-raw/memory | ✅ passou |  |
| crc32c-raw/alloc-failure | ✅ passou |  |
| crc32c-raw/run | ✅ passou |  |
| csv-sum/build | ✅ passou |  |
| csv-sum/gc-stress | ✅ passou |  |
| csv-sum/run | ✅ passou |  |
| defects/build | ✅ passou |  |
| defects/memory | ✅ passou |  |
| defects/alloc-failure | ✅ passou |  |
| defects/run | ✅ passou |  |
| exit-zero/build | ✅ passou |  |
| exit-zero/run | ✅ passou |  |
| fibonacci/build | ✅ passou |  |
| fibonacci/run | ✅ passou |  |
| graph-coloring/build | ✅ passou |  |
| graph-coloring/gc-stress | ✅ passou |  |
| graph-coloring/run | ✅ passou |  |
| grep/build | ✅ passou |  |
| grep/gc-stress | ✅ passou |  |
| grep/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| json-reader/build | ✅ passou |  |
| json-reader/gc-stress | ✅ passou |  |
| json-reader/run | ✅ passou |  |
| life/build | ✅ passou |  |
| life/gc-stress | ✅ passou |  |
| life/run | ✅ passou |  |
| lzw/build | ✅ passou |  |
| lzw/memory | ✅ passou |  |
| lzw/alloc-failure | ✅ passou |  |
| lzw/gc-stress | ✅ passou |  |
| lzw/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| sat-solver/build | ✅ passou |  |
| sat-solver/gc-stress | ✅ passou |  |
| sat-solver/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/gc-stress | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| spatial-index/build | ✅ passou |  |
| spatial-index/gc-stress | ✅ passou |  |
| spatial-index/run | ✅ passou |  |
| text-columns/build | ✅ passou |  |
| text-columns/gc-stress | ✅ passou |  |
| text-columns/run | ✅ passou |  |
| word-count/build | ✅ passou |  |
| word-count/gc-stress | ✅ passou |  |
| word-count/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 409,3 ± 36,8 | 108,3 ± 16,1 | 218,4 ± 4,5 | 203,4 ± 6,1 | 207,1 ± 15,9 |
| calculator | 116,3 ± 29,1 | 108,2 ± 24,3 | 287,8 ± 27,9 | 150,7 ± 22,1 | 192,7 ± 21,7 |
| crc32c | 4.244,0 ± 87,6 | 846,4 ± 9,3 | 3.118,2 ± 44,8 | 3.204,9 ± 71,0 | 3.247,5 ± 106,0 |
| crc32c-raw | 358,9 ± 63,1 | 234,5 ± 5,2 | 399,4 ± 7,5 | 213,1 ± 4,7 | 214,3 ± 3,6 |
| csv-sum | 111,1 ± 21,9 | 102,1 ± 7,1 | 422,7 ± 12,3 | 135,9 ± 10,8 | 149,1 ± 25,3 |
| exit-zero | 2,7 ± 0,2 | 2,6 ± 0,3 | 47,1 ± 2,6 | 2,7 ± 0,3 | 3,3 ± 0,3 |
| fibonacci | 159,3 ± 8,9 | 94,2 ± 10,5 | 316,2 ± 22,2 | 135,3 ± 8,2 | 152,8 ± 6,7 |
| graph-coloring | 203,2 ± 22,3 | 134,6 ± 14,9 | 1.108,0 ± 118,4 | 519,0 ± 26,3 | 537,0 ± 48,3 |
| grep | 70,5 ± 11,5 | 59,1 ± 7,0 | 260,7 ± 22,4 | 84,4 ± 13,2 | 93,5 ± 12,1 |
| json-reader | 302,1 ± 44,2 | 230,6 ± 54,4 | 513,9 ± 44,0 | 538,6 ± 45,2 | 546,2 ± 66,5 |
| life | 292,9 ± 53,8 | 161,7 ± 27,9 | 447,1 ± 33,6 | 289,2 ± 62,1 | 316,9 ± 50,4 |
| lzw | 272,6 ± 27,2 | 184,2 ± 7,5 | 1.275,8 ± 41,2 | 712,1 ± 26,3 | 717,9 ± 24,1 |
| matmul | 79,8 ± 3,0 | 20,8 ± 2,0 | 118,0 ± 4,0 | 53,5 ± 3,3 | 55,4 ± 2,4 |
| merge-sort | 212,0 ± 2,4 | 119,5 ± 1,6 | 466,8 ± 11,2 | 237,1 ± 3,1 | 237,4 ± 2,8 |
| parser-tables | 174,0 ± 7,5 | 128,1 ± 4,4 | 998,9 ± 40,3 | 554,6 ± 15,0 | 564,9 ± 23,6 |
| primes | 216,6 ± 4,3 | 105,2 ± 4,2 | 207,2 ± 2,2 | 124,8 ± 3,9 | 127,6 ± 3,5 |
| sat-solver | 836,1 ± 84,1 | 540,3 ± 34,5 | 1.645,5 ± 63,1 | 1.129,3 ± 75,2 | 1.123,2 ± 43,9 |
| search-tree | 262,0 ± 16,1 | 289,9 ± 20,8 | 516,7 ± 11,5 | 291,8 ± 8,4 | 300,2 ± 32,6 |
| spatial-index | 273,3 ± 14,9 | 236,1 ± 9,1 | 821,9 ± 20,7 | 454,8 ± 14,9 | 461,0 ± 29,4 |
| text-columns | 24,6 ± 2,6 | 18,1 ± 1,0 | 141,5 ± 3,5 | 47,2 ± 2,4 | 49,5 ± 8,8 |
| word-count | 135,0 ± 3,8 | 81,5 ± 3,6 | 590,3 ± 8,4 | 212,6 ± 4,4 | 214,5 ± 4,6 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 8a1e6012932c. Referências em C e TypeScript: 46 de 46 passaram.

### Verificações da Types

| Verificação | Situação | Motivo |
| --- | --- | --- |
| bodies/build | ✅ passou |  |
| bodies/gc-stress | ✅ passou |  |
| bodies/run | ✅ passou |  |
| calculator/build | ✅ passou |  |
| calculator/gc-stress | ✅ passou |  |
| calculator/run | ✅ passou |  |
| crc32c/build | ✅ passou |  |
| crc32c/memory | ✅ passou |  |
| crc32c/alloc-failure | ✅ passou |  |
| crc32c/run | ✅ passou |  |
| crc32c-raw/build | ✅ passou |  |
| crc32c-raw/memory | ✅ passou |  |
| crc32c-raw/alloc-failure | ✅ passou |  |
| crc32c-raw/run | ✅ passou |  |
| csv-sum/build | ✅ passou |  |
| csv-sum/gc-stress | ✅ passou |  |
| csv-sum/run | ✅ passou |  |
| defects/build | ✅ passou |  |
| defects/memory | ✅ passou |  |
| defects/alloc-failure | ✅ passou |  |
| defects/run | ✅ passou |  |
| exit-zero/build | ✅ passou |  |
| exit-zero/run | ✅ passou |  |
| fibonacci/build | ✅ passou |  |
| fibonacci/run | ✅ passou |  |
| graph-coloring/build | ✅ passou |  |
| graph-coloring/gc-stress | ✅ passou |  |
| graph-coloring/run | ✅ passou |  |
| grep/build | ✅ passou |  |
| grep/gc-stress | ✅ passou |  |
| grep/run | ✅ passou |  |
| invalid-input/build | ✅ passou |  |
| invalid-input/memory | ✅ passou |  |
| invalid-input/alloc-failure | ✅ passou |  |
| invalid-input/run | ✅ passou |  |
| json-reader/build | ✅ passou |  |
| json-reader/gc-stress | ✅ passou |  |
| json-reader/run | ✅ passou |  |
| life/build | ✅ passou |  |
| life/gc-stress | ✅ passou |  |
| life/run | ✅ passou |  |
| lzw/build | ✅ passou |  |
| lzw/memory | ✅ passou |  |
| lzw/alloc-failure | ✅ passou |  |
| lzw/gc-stress | ✅ passou |  |
| lzw/run | ✅ passou |  |
| matmul/build | ✅ passou |  |
| matmul/memory | ✅ passou |  |
| matmul/alloc-failure | ✅ passou |  |
| matmul/run | ✅ passou |  |
| merge-sort/build | ✅ passou |  |
| merge-sort/gc-stress | ✅ passou |  |
| merge-sort/run | ✅ passou |  |
| parser-tables/build | ✅ passou |  |
| parser-tables/gc-stress | ✅ passou |  |
| parser-tables/run | ✅ passou |  |
| primes/build | ✅ passou |  |
| primes/memory | ✅ passou |  |
| primes/alloc-failure | ✅ passou |  |
| primes/run | ✅ passou |  |
| sat-solver/build | ✅ passou |  |
| sat-solver/gc-stress | ✅ passou |  |
| sat-solver/run | ✅ passou |  |
| search-tree/build | ✅ passou |  |
| search-tree/gc-stress | ✅ passou |  |
| search-tree/run | ✅ passou |  |
| spatial-index/build | ✅ passou |  |
| spatial-index/gc-stress | ✅ passou |  |
| spatial-index/run | ✅ passou |  |
| text-columns/build | ✅ passou |  |
| text-columns/gc-stress | ✅ passou |  |
| text-columns/run | ✅ passou |  |
| word-count/build | ✅ passou |  |
| word-count/gc-stress | ✅ passou |  |
| word-count/run | ✅ passou |  |
| rejected/any-not-allowed | ✅ passou |  |
| rejected/double-free | ✅ passou |  |
| rejected/missing-try | ✅ passou |  |
| rejected/use-after-free | ✅ passou |  |

### Tempo em ms, mediana de 30 rodadas

| Programa | C -O0 | C -O2 | Node | Types binário | Types runner |
| --- | ---: | ---: | ---: | ---: | ---: |
| bodies | 451,4 ± 15,1 | 134,4 ± 2,7 | não medido | 235,5 ± 6,9 | 270,5 ± 14,2 |
| calculator | 271,2 ± 6,4 | 258,2 ± 5,7 | não medido | 172,5 ± 5,3 | 205,4 ± 4,3 |
| crc32c | 4.648,6 ± 302,4 | 876,1 ± 6,7 | não medido | 3.155,4 ± 179,4 | 3.120,6 ± 131,5 |
| crc32c-raw | 412,2 ± 60,8 | 269,9 ± 14,3 | não medido | 244,8 ± 11,2 | 287,7 ± 14,1 |
| csv-sum | 279,9 ± 6,3 | 284,1 ± 10,3 | não medido | 154,9 ± 3,4 | 189,6 ± 6,0 |
| exit-zero | 31,7 ± 1,5 | 30,4 ± 1,3 | não medido | 29,5 ± 1,7 | 64,6 ± 2,2 |
| fibonacci | 163,6 ± 10,0 | 105,3 ± 5,3 | não medido | 150,6 ± 4,3 | 192,4 ± 15,1 |
| graph-coloring | 213,6 ± 4,1 | 139,6 ± 4,1 | não medido | 500,1 ± 4,6 | 535,5 ± 10,6 |
| grep | 88,1 ± 2,1 | 70,2 ± 1,9 | não medido | 89,9 ± 2,3 | 118,2 ± 3,5 |
| json-reader | 559,9 ± 21,5 | 487,4 ± 22,6 | não medido | 528,3 ± 17,4 | 567,1 ± 23,9 |
| life | 286,9 ± 14,4 | 152,0 ± 3,9 | não medido | 250,2 ± 5,4 | 286,7 ± 19,2 |
| lzw | 299,6 ± 26,5 | 209,1 ± 5,9 | não medido | 693,4 ± 18,8 | 732,1 ± 20,1 |
| matmul | 108,1 ± 5,9 | 47,2 ± 2,2 | não medido | 73,3 ± 3,4 | 109,8 ± 5,4 |
| merge-sort | 311,5 ± 32,8 | 230,5 ± 20,7 | não medido | 265,6 ± 13,7 | 297,6 ± 18,9 |
| parser-tables | 315,7 ± 6,6 | 277,3 ± 4,6 | não medido | 587,4 ± 15,3 | 624,6 ± 15,3 |
| primes | 239,6 ± 3,5 | 133,9 ± 2,7 | não medido | 141,3 ± 2,4 | 170,8 ± 3,2 |
| sat-solver | 816,1 ± 11,9 | 523,3 ± 9,4 | não medido | 1.078,1 ± 10,9 | 1.104,6 ± 12,4 |
| search-tree | 331,1 ± 12,9 | 370,5 ± 9,0 | não medido | 310,0 ± 11,0 | 341,5 ± 10,5 |
| spatial-index | 319,9 ± 5,3 | 288,1 ± 5,3 | não medido | 488,9 ± 17,8 | 524,7 ± 20,5 |
| text-columns | 68,4 ± 1,9 | 61,6 ± 1,9 | não medido | 70,4 ± 1,6 | 101,1 ± 3,4 |
| word-count | 156,8 ± 2,6 | 108,0 ± 1,1 | não medido | 222,3 ± 2,3 | 249,3 ± 4,3 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
