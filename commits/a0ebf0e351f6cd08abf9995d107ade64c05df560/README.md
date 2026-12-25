# Reprovado: a0ebf0e

Validado no host da sessão em 2026-12-25T22:53:59.819Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 1 s |
| Testes das ferramentas | ✅ passou | 46 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 10546160: 0-mutate-10548178: FALHOU /tmp/types-mutate-10548178-720.ty:  0 ; semente: 1 /tmp/types-mutate-Pp47dH/case.ty:1:40: T0202 duplicate_name: alloc  4500 entradas, 1 falhas, 199 correções aplicadas, sugestões deixadas de fora: {"T0201":48,"T0311":5,"T0102":6,"T0302":1}, respostas diferentes da semente dispensadas: {"T0102":155,"palavra reservada":1}, 65 com função usada como valor trocada, 0 operadores de textos, 490 nomes de funções predefinidas, 0 chamadas genéricas e 0 `print` de f64 trocados, 31 programas executados, 1 sem fim: {"0":54,"3":2,"T0301":13,"T0310":34,"T0302":341,"T0102":2692,"T0311":71,"T0701":27,"T0201":599,"T0307":84,"T0305":49,"T0101":198,"T0202":57,"T0306":18,"T0203":66,"T0317":8,"T0504":3,"T0314":13,"T0204":5,"T0411":14,"T0303":31,"T0304":36,"T0415":8,"T0508":3,"T0505":13,"T0507":3,"T0501":3,"T0312":5,"T0308":5,"T0318":1,"T0506":7,"T0412":6,"T0413":2,"T0319":15,"T0419":3,"T0417":1,"T0416":2,"T0313":3,"T0320":1,"T0414":2,"T0316":1,"T0315":1} 0-own-10548178: 62 casos fi |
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
