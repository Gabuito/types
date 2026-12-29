# Reprovado: 65b33a3

Validado no host da sessão em 2026-12-29T22:29:46.799Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 45 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 6665018: 4-corrompidos: FALHOU /tmp/types-mutate-6665018-6117.ty:  0 ; semente: 1 /tmp/types-mutate-me08j4/case.ty:1:34: T0302 type_mismatch: found f64  9000 entradas, 1 falhas, 437 correções aplicadas, sugestões deixadas de fora: {"T0201":83,"T0102":19,"T0311":11,"T0205":1,"T0302":3}, respostas diferentes da semente dispensadas: {"T0102":339,"palavra reservada":0}, 124 com função usada como valor trocada, 0 operadores de textos, 964 nomes de funções predefinidas, 0 rótulos, 0 chamadas genéricas, 0 `for` sem mudança e 0 `print` de f64 trocados, 71 programas executados, 1 sem fim: {"0":112,"3":3,"T0201":1274,"T0102":5349,"T0101":395,"T0307":216,"T0203":131,"T0311":134,"T0302":626,"T0310":68,"T0305":86,"T0319":27,"T0411":27,"T0304":77,"T0204":9,"T0306":42,"T0505":19,"T0301":35,"T0701":43,"T0417":3,"T0314":27,"T0510":7,"T0506":15,"T0308":7,"T0202":97,"T0205":2,"T0412":15,"T0415":7,"T0303":44,"T0316":7,"T0508":14,"T0312":9,"T0414":7,"T0313":9,"T0318":2,"T0317":9,"T0501":2,"T0320":5,"T0416":10,"T041 |
| Comparação no Linux | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |
| Comparação no Windows (Wine) | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c | instruções | medidas anteriores | 9.865.011.362 | 12.817.795.424 | 29,9% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.099.896.544 | 5,4% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 41.638 | 46.790 | 12,4% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.084 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 34.203 | 15,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.757 | 15,1% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 40.960 | 12,7% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 29.184 | 16,3% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 74.752 | 15,9% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 17.920 | 19.968 | 11,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |
