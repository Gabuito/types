# Reprovado: 795159b

Validado no host da sessão em 2026-12-27T02:56:14.794Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 44 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 7950681: 0-errors-7951690: FALHOU 7951690-317: falta /tmp/types-errors-hi33GL/case-3.ty:2:39: T0302 type_mismatch: found `null`, expected `f64` obtido /tmp/types-errors-hi33GL/case-3.ty:2:39: T0304 literal_without_type: nothing here tells the type of this `null`: declare it, as in `const x: T \| null = null`  4000 programas, 1 falhas (9 programas certos que o antigo recusa ficaram de fora): {"iguais":3177,"aceitos":279,"com mais de um erro":778,"pares":813,"não suportados":0,"quedas do antigo":0,"nomes trocados":808,"palavras que agora são nomes":18,"ref que agora é aceito":1,"sem o ref, só o novo recusa":0,"escondidos por outro erro":36,"f<T>(x) com um f que não existe":2,"own ou ref antes de outro nome":0,"var, um nome antes":113,"--fix de tudo":248,"--fix de uma parte":228,"--fix sem efeito":3245,"correções que --fix não aceita":3}, {"T0101":24,"T0102":2389,"T0201":249,"T0202":42,"T0203":153,"T0301":5,"T0302":521,"T0303":18,"T0304":21,"T0305":65,"T0306":17,"T0307":77,"T0308":5,"T0310":26,"T03 |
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
