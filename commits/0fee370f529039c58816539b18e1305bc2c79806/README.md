# Reprovado: 0fee370

Validado no host da sessão em 2026-12-29T20:52:33.948Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 47 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 1044023: 0-mutate-1046041: FALHOU /tmp/types-mutate-1046041-2016.ty:  1 /tmp/types-mutate-iSbFaD/case.ty:1:100: T0201 unknown_name: `free` is not declared ; semente: 1 /tmp/types-mutate-iSbFaD/case.ty:1:34: T0302 type_mismatch: free  4500 entradas, 1 falhas, 219 correções aplicadas, sugestões deixadas de fora: {"T0201":54,"T0102":9,"T0311":10}, respostas diferentes da semente dispensadas: {"T0102":187,"palavra reservada":0}, 61 com função usada como valor trocada, 0 operadores de textos, 482 nomes de funções predefinidas, 0 rótulos, 0 chamadas genéricas, 0 `for` sem mudança e 0 `print` de f64 trocados, 32 programas executados, 0 sem fim: {"0":46,"3":5,"T0201":672,"T0102":2663,"T0202":58,"T0307":110,"T0101":199,"T0302":305,"T0312":7,"T0311":69,"T0305":36,"T0203":58,"T0304":38,"T0506":6,"T0310":35,"T0701":27,"T0301":13,"T0303":26,"T0319":13,"T0411":8,"T0505":10,"T0313":4,"T0415":3,"T0419":4,"T0508":3,"T0314":13,"T0412":11,"T0204":2,"T0306":17,"T0315":2,"T0308":6,"T0504":3,"T0317":2,"T0417":5,"T06 |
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
