# Reprovado: a9f8a69

Validado no host da sessão em 2026-12-30T13:25:37.652Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 34 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 11139238: 0-errors-11139238: FALHOU 11139238-205: de 1 para 1 - 1:27: T0201 unknown_name: there is no effect `memory.raw` + 1:27: T0302 type_mismatch: `memory`: pointers and `raw { }` exist only in `std` until Types-6, because nothing checks what they reach FALHOU 11139238-2635: de 1 para 1 - 1:41: T0201 unknown_name: `ptr` is not declared + 1:41: T0302 type_mismatch: `ptr`: pointers and `raw { }` exist only in `std` until Types-6, because nothing checks what they reach FALHOU 11139238-3058: de 1 para 1 - 1:44: T0201 unknown_name: `ptr` is not declared + 1:44: T0302 type_mismatch: `ptr`: pointers and `raw { }` exist only in `std` until Types-6, because nothing checks what they reach FALHOU 11139238-3416: de 1 para 1 |
| Comparação no Linux | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |
| Comparação no Windows (Wine) | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.406 | 53.800 | 23,9% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 47.922 | 64.896 | 35,4% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.350 | 20.144 | 63,1% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.354 | 20.096 | 62,7% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 48.223 | 64.544 | 33,8% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 118,00 | 37,2% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.353 | 15.128 | 22,5% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,88 | 1,24 | 41,9% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.435 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.353 | 15.248 | 23,4% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 41.638 | 76.952 | 84,8% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.180 | 35.064 | 39,3% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.259 | 72.088 | 32,9% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 33.872 | 62,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 51.368 | 73,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 19.904 | 61,2% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.754 | 29.304 | 41,2% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 125.872 | 83,9% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.350 | 15.664 | 26,8% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 61.832 | 63,7% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 35.032 | 68,5% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 63.877 | 96.840 | 51,6% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 35.128 | 38,2% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.282 | 39.408 | 55,9% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 37.888 | 52.856 | 39,5% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 41.472 | 62.392 | 50,4% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.704 | 15.938 | 83,1% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.704 | 15.938 | 83,1% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 45.568 | 62.824 | 37,9% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.168 | 14.466 | 101,8% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 14.506 | 102,4% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 74.484 | 104,9% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 18.944 | 34.634 | 82,8% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 50.176 | 70.340 | 40,2% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 17.920 | 34.244 | 91,1% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 50.362 | 100,7% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 17.892 | 83,9% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 15.872 | 30.538 | 92,4% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 124.288 | 92,7% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.192 | 15.800 | 92,9% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 34.816 | 63.582 | 82,6% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 17.920 | 34.294 | 91,4% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 57.856 | 97.966 | 69,3% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 18.944 | 34.634 | 82,8% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 20.992 | 37.232 | 77,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |
