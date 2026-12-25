# Reprovado: 064f75f

Validado no host da sessão em 2026-12-25T00:54:21.788Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 45 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 413557: 4-gerenciados: FALHOU semente 414931 (build): /tmp/types-fuzz-managed-lewD80/414931.ty   esperado: código 101, defect D0002 integer_overflow at /tmp/types-fuzz-managed-lewD80/414931.ty:37:89, saída "445\n"   obtido:   código 1, /tmp/types-fuzz-managed-lewD80/414931.ty:179:127: T0302 type_mismatch: `(\",a77b\")` is not a generic function, so it takes no types: to compare, put parentheses around `(\",a77b\") < v57`, saída "" 1500 programas a partir da semente 413557: 1 falhas; 425 nomes de função como valor; 4448 métodos com ?.; finais: {"D0003":130,"ok":576,"D0004":163,"D0001":294,"D0002":179,"D0006":143,"D0005":15} 4-numeros: 542010 números, 0 falhas 4-passagem: 1500 programas a partir da semente 413557: 0 falhas; recusados: {"T0302":3787,"T0601":1214,"T0504":363,"T0502":636}, e 1035 por uma função entregue depois 5-colecoes: 1000000 sequências, 0 falhas 5-colisoes: inserir 2^20 chaves sorteadas: 166 ms; feitas para colidir: 174 ms; 1.05 vez 5-compatibilidade: 2632 programas, 1724 acei |
| Comparação no Linux | ✅ passou | 1931 s |
| Comparação no Windows (Wine) | ✅ passou | 1350 s |
| Segunda medição no Linux | ✅ passou | lzw |

## Regressões de desempenho

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | exit-zero | bytes do binário | 10.632 | 12.358 | 16,2% |  |
| Linux | fibonacci | bytes do binário | 10.792 | 12.358 | 14,5% |  |
| Linux | grep | bytes do binário | 22.732 | 25.185 | 10,8% |  |
| Linux | primes | bytes do binário | 11.205 | 12.355 | 10,3% |  |
| Linux | text-columns | bytes do binário | 22.996 | 25.449 | 10,7% |  |

**Inconclusivo por ruído**

O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.

| Sistema | Programa | Medida | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | lzw | tempo do runner, em vezes o C -O0 | 2,17 | 2,71 | 25,2% | 2,57 |
| Windows | primes | tempo do runner, em vezes o C -O0 | 0,57 | 0,72 | 27,4% |  |

## Linux: 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 f8b9ef05ce57. Referências em C e TypeScript: 69 de 69 passaram.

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
| bodies | 473,8 ± 49,3 | 119,1 ± 7,4 | 246,4 ± 18,3 | 231,7 ± 27,3 | 236,8 ± 43,6 |
| calculator | 112,1 ± 25,5 | 84,1 ± 6,0 | 317,5 ± 18,2 | 160,2 ± 5,2 | 166,1 ± 8,7 |
| crc32c | 4.980,8 ± 189,3 | 920,8 ± 9,2 | 3.624,5 ± 113,7 | 3.631,9 ± 287,4 | 3.535,0 ± 236,8 |
| crc32c-raw | 402,3 ± 28,9 | 252,4 ± 7,8 | 450,8 ± 39,5 | 241,6 ± 10,0 | 235,3 ± 7,2 |
| csv-sum | 124,6 ± 22,0 | 123,0 ± 18,3 | 478,7 ± 23,2 | 147,6 ± 20,2 | 159,3 ± 25,9 |
| exit-zero | 3,0 ± 0,2 | 3,0 ± 0,2 | 52,5 ± 5,1 | 2,8 ± 0,2 | 3,5 ± 0,3 |
| fibonacci | 180,5 ± 12,7 | 90,2 ± 6,4 | 349,3 ± 26,9 | 133,8 ± 6,8 | 134,3 ± 11,6 |
| graph-coloring | 217,8 ± 25,6 | 147,8 ± 13,5 | 1.155,3 ± 114,3 | 566,4 ± 82,0 | 579,8 ± 98,3 |
| grep | 77,5 ± 12,9 | 58,6 ± 9,5 | 255,1 ± 15,2 | 79,5 ± 11,9 | 103,7 ± 16,7 |
| json-reader | 358,6 ± 60,7 | 244,9 ± 29,5 | 521,0 ± 36,9 | 572,1 ± 38,9 | 557,9 ± 42,8 |
| life | 333,8 ± 39,7 | 161,9 ± 28,0 | 488,2 ± 25,2 | 296,6 ± 55,7 | 330,6 ± 48,1 |
| lzw | 276,7 ± 16,1 | 197,5 ± 15,6 | 1.363,6 ± 45,3 | 740,9 ± 69,9 | 750,3 ± 56,3 |
| matmul | 82,6 ± 3,5 | 22,1 ± 2,4 | 120,1 ± 7,9 | 49,1 ± 4,2 | 55,0 ± 18,3 |
| merge-sort | 224,5 ± 22,1 | 127,8 ± 5,5 | 526,6 ± 21,0 | 252,7 ± 9,9 | 256,9 ± 24,0 |
| parser-tables | 241,1 ± 32,0 | 184,3 ± 28,7 | 1.333,5 ± 88,7 | 748,4 ± 70,5 | 793,1 ± 72,5 |
| primes | 229,0 ± 5,3 | 119,3 ± 5,1 | 258,8 ± 23,4 | 143,6 ± 8,6 | 144,5 ± 8,3 |
| sat-solver | 996,9 ± 74,5 | 666,4 ± 43,8 | 1.973,7 ± 106,2 | 1.441,7 ± 132,0 | 1.387,0 ± 105,5 |
| search-tree | 316,3 ± 34,9 | 327,5 ± 16,2 | 613,8 ± 34,2 | 335,1 ± 28,3 | 350,2 ± 21,2 |
| spatial-index | 298,7 ± 19,5 | 262,4 ± 20,1 | 915,7 ± 66,7 | 510,7 ± 37,7 | 497,6 ± 19,5 |
| text-columns | 26,9 ± 3,8 | 24,5 ± 3,3 | 169,8 ± 20,3 | 52,2 ± 5,6 | 57,5 ± 7,2 |
| word-count | 148,9 ± 6,2 | 92,7 ± 10,6 | 685,1 ± 40,7 | 222,6 ± 14,1 | 227,6 ± 22,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.

## Windows (Wine): 79 de 79 verificações da Types passaram

Compilador: types com SHA-256 5184a13b2651. Referências em C e TypeScript: 46 de 46 passaram.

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
| bodies | 468,7 ± 12,2 | 139,9 ± 4,4 | não medido | 268,4 ± 10,7 | 328,1 ± 10,2 |
| calculator | 287,3 ± 7,5 | 271,9 ± 4,8 | não medido | 196,5 ± 7,0 | 254,6 ± 6,5 |
| crc32c | 5.036,6 ± 261,5 | 937,0 ± 11,2 | não medido | 3.638,4 ± 114,0 | 3.900,3 ± 206,6 |
| crc32c-raw | 414,2 ± 19,7 | 289,9 ± 10,8 | não medido | 258,7 ± 5,1 | 316,9 ± 8,2 |
| csv-sum | 318,7 ± 20,3 | 315,9 ± 15,2 | não medido | 186,9 ± 7,7 | 254,8 ± 17,8 |
| exit-zero | 34,3 ± 1,3 | 33,7 ± 1,6 | não medido | 32,7 ± 1,3 | 98,1 ± 3,9 |
| fibonacci | 176,7 ± 6,1 | 106,4 ± 5,8 | não medido | 159,2 ± 4,0 | 211,7 ± 8,5 |
| graph-coloring | 234,9 ± 7,1 | 155,5 ± 3,8 | não medido | 588,6 ± 30,2 | 636,1 ± 19,7 |
| grep | 86,6 ± 7,0 | 68,6 ± 7,3 | não medido | 109,2 ± 9,7 | 154,1 ± 19,6 |
| json-reader | 611,6 ± 15,1 | 526,5 ± 17,4 | não medido | 557,0 ± 27,5 | 613,1 ± 14,8 |
| life | 301,3 ± 3,3 | 159,8 ± 4,0 | não medido | 294,0 ± 5,6 | 351,7 ± 8,8 |
| lzw | 316,6 ± 7,4 | 226,5 ± 6,1 | não medido | 765,5 ± 14,2 | 815,2 ± 18,1 |
| matmul | 113,3 ± 4,3 | 51,3 ± 4,4 | não medido | 85,4 ± 3,9 | 152,0 ± 13,8 |
| merge-sort | 306,5 ± 6,0 | 230,1 ± 5,2 | não medido | 283,6 ± 4,1 | 342,7 ± 10,7 |
| parser-tables | 342,4 ± 9,1 | 294,3 ± 6,0 | não medido | 639,2 ± 28,6 | 695,3 ± 22,7 |
| primes | 254,7 ± 4,8 | 146,4 ± 5,2 | não medido | 155,4 ± 9,2 | 217,7 ± 5,8 |
| sat-solver | 901,5 ± 12,5 | 582,5 ± 12,4 | não medido | 1.211,7 ± 33,7 | 1.280,8 ± 22,1 |
| search-tree | 345,5 ± 17,1 | 386,1 ± 12,3 | não medido | 343,4 ± 8,7 | 410,8 ± 13,1 |
| spatial-index | 340,8 ± 8,9 | 306,2 ± 6,1 | não medido | 521,9 ± 14,8 | 583,0 ± 24,7 |
| text-columns | 74,0 ± 2,9 | 65,6 ± 2,6 | não medido | 89,6 ± 2,9 | 146,6 ± 5,0 |
| word-count | 165,2 ± 1,3 | 113,1 ± 2,0 | não medido | 245,7 ± 2,8 | 300,2 ± 5,9 |

O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.

Node v22.24.0.
