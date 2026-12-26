# Reprovado: 30c10af

Validado no host da sessão em 2026-12-26T20:22:45.500Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 56 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 3195146: 0-errors-3195146: FALHOU 3195146-1816: falta /tmp/types-errors-i1Ha3r/case-1.ty:2:3: T0701 invalid_raw: found `raw`, expected an instruction or a label obtido /tmp/types-errors-i1Ha3r/case-1.ty:3:3: T0701 invalid_raw: found `:` in a new line, expected it in the line of what comes before it  4000 programas, 1 falhas (7 programas certos que o antigo recusa ficaram de fora): {"iguais":3130,"aceitos":282,"com mais de um erro":771,"pares":875,"não suportados":0,"quedas do antigo":7,"nomes trocados":825,"palavras que agora são nomes":23,"escondidos por outro erro":55,"f<T>(x) com um f que não existe":3,"own ou ref antes de outro nome":0,"var, um nome antes":91,"--fix de tudo":250,"--fix de uma parte":256,"--fix sem efeito":3210,"correções que --fix não aceita":3}, {"T0101":33,"T0102":2332,"T0201":273,"T0202":41,"T0203":134,"T0301":7,"T0302":495,"T0303":21,"T0304":33,"T0305":44,"T0306":11,"T0307":74,"T0308":2,"T0310":37,"T0311":84,"T0312":11,"T0313":3,"T0314":9,"T0315":7,"T0316":4,"T0317":9," |
| Comparação no Linux | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |
| Comparação no Windows (Wine) | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | instruções | medidas anteriores | 1.422.162.317 | 1.498.222.457 | 5,3% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.076.874.071 | 3,2% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.084 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.595 | 34.203 | 15,6% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.757 | 15,1% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
| Linux | spatial-index | tempo do binário, em vezes o C -O0 | medidas anteriores | 1,66 | 2,13 | 27,9% |  |
| Linux | spatial-index | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,68 | 2,16 | 28,2% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 28.160 | 12,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 73.216 | 13,5% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |
