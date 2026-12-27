# Reprovado: 33f0c54

Validado no host da sessão em 2026-12-27T00:00:18.254Z (UTC).

| Etapa | Situação | Detalhe |
| --- | --- | --- |
| Tipos das ferramentas | ✅ passou | 2 s |
| Testes das ferramentas | ✅ passou | 55 s |
| Compilador reproduzível | ✅ passou | duas construções idênticas |
| Testes próprios do compilador | ❌ falhou | semente 3403973: 8-sem-uso-wine: 0 programas dos testes e 100 sorteados (60 aceitos, 37 com T0203), 60 aceitos e 40 recusados ao todo: 0 falhas 8-sistema-wine: 101 verificações, 0 falhas 8-sozinhas-wine: 62 programas, 0 falhas 8-std-wine: NÃO RODOU a falha de cada chamada ao sistema: precisa do strace, no Linux 241 verificações, 0 falhas 8-testes-wine: 400 pares sorteados, 199 iguais 476 verificações, 0 falhas 8-wrap-wine: 10000 expressões a partir da semente 3404973 e 150 defeitos: 0 falhas 9-semente-programas: 148 verificações, 0 falhas 9-semente-recusas: 229 casos, 0 falhas |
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
