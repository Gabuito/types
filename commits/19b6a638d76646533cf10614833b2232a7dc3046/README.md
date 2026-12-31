# Reprovado: 19b6a63

Validado no host da sessão em 2026-12-31T03:11:06.521Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 39 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 1685158: 0-mutate-1686167: FALHOU /tmp/types-mutate-1686167-3102.ty:  1 /tmp/types-mutate-E8RjeZ/case.ty:36:43: T0201 unknown_name: `free` is not declared ; semente: 1 /tmp/types-mutate-E8RjeZ/case.ty:36:30: T0302 type_mismatch: free  4500 entradas, 1 falhas, 220 correções aplicadas, sugestões deixadas de fora: {"T0201":41,"T0302":2,"T0311":7,"T0102":5}, respostas diferentes da semente dispensadas: {"T0102":169,"palavra reservada":0}, 58 com função usada como valor trocada, 0 operadores de textos, 481 nomes de funções predefinidas, 0 rótulos, 0 chamadas genéricas, 0 `for` sem mudança e 0 `print` de f64 trocados, 48 programas executados, 0 sem fim: {"0":79,"3":3,"T0302":309,"T0102":2713,"T0201":588,"T0203":57,"T0305":37,"T0310":29,"T0319":18,"T0307":106,"T0101":187,"T0311":69,"T0306":24,"T0411":22,"T0505":17,"T0419":10,"T0202":49,"T0510":2,"T0204":6,"T0303":26,"T0304":45,"T0315":2,"T0301":10,"T0701":19,"T0308":6,"T0317":8,"T0205":2,"T0313":2,"T0316":2,"T0414":2,"T0416":5,"T0506":4,"T0312":4,"T04 |
| Comparação no Linux | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |
| Comparação no Windows (Wine) | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 53.840 | 23,1% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 64.936 | 34,2% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.144 | 61,9% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.096 | 61,4% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 64.584 | 22,4% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.128 | 22,1% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 0,92 | 1,26 | 37,3% |  |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.822 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.248 | 23,0% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 77.048 | 80,5% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 35.104 | 38,4% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 72.136 | 31,6% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 33.912 | 35,2% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 51.480 | 50,5% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 19.904 | 20,6% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 33.440 | 60,8% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 74.661 | 125.992 | 68,8% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 15.664 | 26,3% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 66.048 | 55,0% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 35.072 | 39,6% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 100.984 | 55,2% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 35.168 | 38,4% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 39.448 | 54,9% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 52.912 | 34,2% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 62.446 | 46,9% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 16.450 | 78,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 15.938 | 72,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 62.880 | 35,0% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 14.466 | 88,4% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 14.506 | 77,1% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 76.174 | 93,2% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 34.690 | 73,7% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 70.396 | 36,1% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 34.300 | 81,1% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 27.648 | 50.516 | 82,7% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 17.892 | 66,4% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 30.592 | 81,1% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 71.680 | 125.466 | 75,0% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 15.800 | 81,5% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 64.248 | 74,3% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 34.348 | 76,5% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 98.632 | 64,7% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 34.690 | 73,7% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 37.288 | 69,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |
