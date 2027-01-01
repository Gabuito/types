# Reprovado: d1e099e

Validado no host da sessão em 2027-01-01T16:21:01.656Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 44 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 13754521: 0-format-13754521: FALHOU memory.ty: linha longa linha 197:   uses io.in, io.out, io.err, process.run, thread.start, time.sleep, net.listen, memory.read, memory.collect { 2488 textos, 0 que passam de um limite do compilador, 161 com erro de sintaxe, 424 binários em três formas, 25670 conferências, 1 falhas 0-modules-13754521: 151 casos, 6000 programas estragados, 0 falhas 0-mutate-13754521: 4500 entradas, 0 falhas, 215 correções aplicadas, sugestões deixadas de fora: {"T0201":39,"T0311":6,"T0102":10,"T0302":2}, respostas diferentes da semente dispensadas: {"T0102":173,"palavra reservada":0}, 65 com função usada como valor trocada, 0 operadores de textos, 482 nomes de funções predefinidas, 0 mudadas sem declarar, 1 rótulos, 0 chamadas genéricas, 0 `for` sem mudança e 0 `print` de f64 trocados, 31 programas executados, 0 sem fim: {"0":58,"3":1,"T0307":116,"T0102":2737,"T0414":2,"T0201":644,"T0305":32,"T0302":269,"T0101":173,"T0701":20,"T0311":70,"T0202":52,"T0320":3,"T0301":15,"T0310":38 |
| Comparação no Linux | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |
| Comparação no Windows (Wine) | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | binary-heap | bytes do binário | medidas anteriores | 29.440 | 34.528 | 17,3% |  |
| Linux | bodies | bytes do binário | medidas anteriores | 43.726 | 54.792 | 25,3% |  |
| Linux | calculator | bytes do binário | medidas anteriores | 48.386 | 66.264 | 36,9% |  |
| Linux | crc32c | bytes do binário | medidas anteriores | 12.446 | 20.824 | 67,3% |  |
| Linux | crc32c-raw | bytes do binário | medidas anteriores | 12.450 | 20.776 | 66,9% |  |
| Linux | csv-sum | bytes do binário | medidas anteriores | 52.751 | 65.912 | 24,9% |  |
| Linux | exit-zero | instruções | medidas anteriores | 116,00 | 130,00 | 12,1% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 12.385 | 15.472 | 24,9% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,01 | 1,27 | 25,7% | 1,29 |
| Linux | fibonacci | instruções | medidas anteriores | 742.675.470 | 1.055.380.844 | 42,1% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 12.401 | 15.600 | 25,8% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 42.694 | 78.376 | 83,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 25.356 | 40.528 | 59,8% |  |
| Linux | json-reader | bytes do binário | medidas anteriores | 54.819 | 73.464 | 34,0% |  |
| Linux | life | bytes do binário | medidas anteriores | 25.084 | 38.960 | 55,3% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 34.203 | 52.808 | 54,4% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 16.510 | 20.584 | 24,7% |  |
| Linux | merge-sort | bytes do binário | medidas anteriores | 20.802 | 34.392 | 65,3% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 78.757 | 131.416 | 66,9% |  |
| Linux | primes | bytes do binário | medidas anteriores | 12.398 | 20.440 | 64,9% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 42.610 | 67.376 | 58,1% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 25.123 | 40.496 | 61,2% |  |
| Linux | spatial-index | bytes do binário | medidas anteriores | 65.077 | 102.312 | 57,2% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 25.412 | 40.592 | 59,7% |  |
| Linux | word-count | bytes do binário | medidas anteriores | 25.474 | 40.776 | 60,1% |  |
| Windows (Wine) | binary-heap | bytes do binário | medidas anteriores | 30.672 | 34.088 | 11,1% |  |
| Windows (Wine) | bodies | bytes do binário | medidas anteriores | 39.424 | 56.272 | 42,7% |  |
| Windows (Wine) | calculator | bytes do binário | medidas anteriores | 42.496 | 66.650 | 56,8% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 9.216 | 17.044 | 84,9% |  |
| Windows (Wine) | csv-sum | bytes do binário | medidas anteriores | 46.592 | 66.570 | 42,9% |  |
| Windows (Wine) | exit-zero | bytes do binário | medidas anteriores | 7.680 | 13.312 | 73,3% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 8.192 | 13.864 | 69,2% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 39.424 | 79.864 | 102,6% |  |
| Windows (Wine) | grep | bytes do binário | medidas anteriores | 19.968 | 38.892 | 94,8% |  |
| Windows (Wine) | json-reader | bytes do binário | medidas anteriores | 51.712 | 73.574 | 42,3% |  |
| Windows (Wine) | life | bytes do binário | medidas anteriores | 18.944 | 37.148 | 96,1% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 28.160 | 54.718 | 94,3% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 10.752 | 18.996 | 76,7% |  |
| Windows (Wine) | merge-sort | bytes do binário | medidas anteriores | 16.896 | 33.952 | 100,9% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 73.216 | 129.668 | 77,1% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 8.704 | 16.392 | 88,3% |  |
| Windows (Wine) | sat-solver | bytes do binário | medidas anteriores | 36.864 | 67.938 | 84,3% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 19.456 | 38.552 | 98,1% |  |
| Windows (Wine) | spatial-index | bytes do binário | medidas anteriores | 59.904 | 102.834 | 71,7% |  |
| Windows (Wine) | text-columns | bytes do binário | medidas anteriores | 19.968 | 38.892 | 94,8% |  |
| Windows (Wine) | word-count | bytes do binário | medidas anteriores | 22.016 | 40.978 | 86,1% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |
