# Reprovado: fe59f76

Validado no host da sessão em 2026-12-27T02:13:14.665Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 61 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 16669175: 0-errors-16669175: FALHOU 16669175-3168: falta /tmp/types-errors-JfGiT2/case-1.ty:2:38: T0201 unknown_name: `push` is not declared obtido /tmp/types-errors-JfGiT2/case-1.ty:2:36: T0203 assign_to_const: `l` is lent with `ref`: `l = ...` would not reach who called. Change its elements, or use another name: `let current = l;` /tmp/types-errors-JfGiT2/case-1.ty:10:28: T0102 syntax_error: found `=`, expected `)` /tmp/types-errors-JfGiT2/case-1.ty:11:16: T0102 syntax_error: found `{`, expected an expression  4000 programas, 1 falhas (9 programas certos que o antigo recusa ficaram de fora): {"iguais":3144,"aceitos":286,"com mais de um erro":754,"pares":874,"não suportados":0,"quedas do antigo":3,"nomes trocados":832,"palavras que agora são nomes":20,"ref que agora é aceito":0,"sem o ref, só o novo recusa":0,"escondidos por outro erro":54,"f<T>(x) com um f que não existe":4,"own ou ref antes de outro nome":0,"var, um nome antes":121,"--fix de tudo":254,"--fix de uma parte":229,"--fix sem efeit |
| Comparação no Linux | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |
| Comparação no Windows (Wine) | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | crc32c | instruções | medidas anteriores | 9.865.011.362 | 12.817.795.424 | 29,9% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.089.496.260 | 4,4% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,07 | 1,38 | 29,5% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.084 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 34.203 | 15,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.757 | 15,1% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 28.160 | 12,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 73.728 | 14,3% |  |
| Windows (Wine) | search-tree | bytes do binário | medidas anteriores | 17.920 | 19.968 | 11,4% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |
