# Reprovado: ec2e804

Validado no host da sessão em 2026-12-25T15:34:57.432Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 49 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 15478400: 0-errors-15479409: FALHOU 15479409-460: falta /tmp/types-errors-yqeVzP/case-3.ty:1:10: T0301 any_not_allowed: `any` does not exist in Types: declare the exact type obtido /tmp/types-errors-yqeVzP/case-3.ty:1:10: T0102 syntax_error: `any` is a reserved word, so it cannot be a name  4000 programas, 1 falhas (7 programas certos que o antigo recusa ficaram de fora): {"iguais":3170,"aceitos":302,"com mais de um erro":777,"pares":812,"não suportados":0,"quedas do antigo":2,"escondidos por outro erro":38,"f<T>(x) com um f que não existe":6,"own ou ref antes de outro nome":7,"var, um nome antes":129,"--fix de tudo":250,"--fix de uma parte":197,"--fix sem efeito":3249,"correções que --fix não aceita":1}, {"T0101":42,"T0102":2360,"T0201":250,"T0202":68,"T0203":138,"T0301":4,"T0302":475,"T0303":20,"T0304":31,"T0305":31,"T0306":19,"T0307":66,"T0308":3,"T0310":47,"T0311":75,"T0312":10,"T0313":2,"T0314":14,"T0315":3,"T0316":4,"T0317":9,"T0318":6,"T0319":38,"T0320":5,"T0411":17,"T0412":4,"T0413":6,"T |
| Comparação no Linux | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |
| Comparação no Windows (Wine) | ⬜ não rodou | não rodou, porque uma etapa anterior falhou |

## Regressões de desempenho

| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Linux | calculator | instruções | medidas anteriores | 1.422.162.317 | 1.498.222.499 | 5,3% |  |
| Linux | csv-sum | instruções | medidas anteriores | 1.043.554.189 | 1.076.874.701 | 3,2% |  |
| Linux | exit-zero | instruções | medidas anteriores | 86,00 | 116,00 | 34,9% |  |
| Linux | exit-zero | bytes do binário | medidas anteriores | 10.641 | 12.385 | 16,4% |  |
| Linux | fibonacci | bytes do binário | medidas anteriores | 10.801 | 12.401 | 14,8% |  |
| Linux | graph-coloring | bytes do binário | medidas anteriores | 40.246 | 46.934 | 16,6% |  |
| Linux | grep | bytes do binário | medidas anteriores | 22.732 | 25.356 | 11,5% |  |
| Linux | life | bytes do binário | medidas anteriores | 20.892 | 25.084 | 20,1% |  |
| Linux | lzw | bytes do binário | medidas anteriores | 29.259 | 34.203 | 16,9% |  |
| Linux | matmul | bytes do binário | medidas anteriores | 12.350 | 16.510 | 33,7% |  |
| Linux | parser-tables | bytes do binário | medidas anteriores | 68.453 | 78.757 | 15,1% |  |
| Linux | primes | bytes do binário | medidas anteriores | 11.214 | 12.398 | 10,6% |  |
| Linux | sat-solver | bytes do binário | medidas anteriores | 37.778 | 42.610 | 12,8% |  |
| Linux | search-tree | bytes do binário | medidas anteriores | 20.787 | 25.123 | 20,9% |  |
| Linux | text-columns | bytes do binário | medidas anteriores | 22.996 | 25.412 | 10,5% |  |
| Windows (Wine) | crc32c | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | crc32c-raw | bytes do binário | medidas anteriores | 8.192 | 9.216 | 12,5% |  |
| Windows (Wine) | fibonacci | bytes do binário | medidas anteriores | 7.168 | 8.192 | 14,3% |  |
| Windows (Wine) | graph-coloring | bytes do binário | medidas anteriores | 36.352 | 40.448 | 11,3% |  |
| Windows (Wine) | lzw | bytes do binário | medidas anteriores | 25.088 | 28.160 | 12,2% |  |
| Windows (Wine) | matmul | bytes do binário | medidas anteriores | 9.728 | 10.752 | 10,5% |  |
| Windows (Wine) | parser-tables | bytes do binário | medidas anteriores | 64.512 | 73.216 | 13,5% |  |
| Windows (Wine) | primes | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| Windows | crc32c-raw | bytes do binário | medidas anteriores | 7.680 | 8.704 | 13,3% |  |
| WSL | crc32c-raw | bytes do binário | medidas anteriores | 11.113 | 12.377 | 11,4% |  |
| WSL | exit-zero | bytes do binário | medidas anteriores | 10.200 | 12.376 | 21,3% |  |
| WSL | exit-zero | tempo do runner, em vezes o C -O0 | medidas anteriores | 1,21 | 1,62 | 34,2% |  |
| WSL | fibonacci | bytes do binário | medidas anteriores | 10.376 | 12.376 | 19,3% |  |
| WSL | primes | bytes do binário | medidas anteriores | 10.773 | 12.373 | 14,9% |  |
