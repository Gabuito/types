# Reprovado: 3b46d74

Validado no host da sessão em 2027-01-01T08:28:47.019Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 33 s |
| Compilador reproduzível | ❌ falhou | commit 89a3487b73d2cfd279129f7799dcf4599e8150cd is not in this copy of the repository: git fetch --unshallow |
| Testes próprios do compilador | ⬜ não rodou | o compilador não foi construído |
| Comparação no Linux | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |
| Comparação no Windows (Wine) | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.136 | 16,0% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 54.400 | 24,4% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 65.832 | 36,1% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.504 | 64,7% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.456 | 64,3% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 65.480 | 24,1% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 124,00 | 6,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.168 | 22,5% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.828 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.288 | 23,3% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 77.944 | 82,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.096 | 58,1% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.024 | 33,2% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 34.472 | 37,4% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 52.376 | 53,1% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.264 | 22,7% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.000 | 63,4% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 74.661 | 130.984 | 75,4% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.112 | 62,2% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 66.936 | 57,1% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 35.968 | 43,2% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 101.880 | 56,6% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.160 | 58,0% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 40.344 | 58,4% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 54.360 | 37,9% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 65.196 | 53,4% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 16.210 | 75,9% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 16.210 | 75,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 65.118 | 39,8% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.042 | 69,8% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 13.594 | 65,9% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 77.900 | 97,6% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 37.440 | 87,5% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 72.122 | 39,5% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 35.236 | 86,0% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 27.648 | 53.266 | 92,7% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 18.162 | 68,9% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 32.040 | 89,6% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 71.680 | 127.704 | 78,2% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 15.558 | 78,7% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 66.486 | 80,4% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 36.586 | 88,0% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 100.870 | 68,4% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 37.440 | 87,5% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 39.014 | 77,2% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |
