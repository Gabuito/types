# Types

Linguagem com a sintaxe do TypeScript, compilada para binário nativo e executável ao vivo, sem máquina virtual.

O compilador é escrito na própria Types, compila a si mesmo e gera programas para Linux e Windows x64. Por enquanto, a linguagem tem os recursos do Types-0, do Types-1 e do Types-2: funções, erros, memória de dono único, texto, objetos, vetores, `null`, coletor, uniões, funções como valores, genéricos, `Map` e `Set`. A versão [0.2.0](docs/versoes/0.2.0.md) tem todos eles; a [0.1.0](docs/versoes/0.1.0.md) não tem os do Types-2.

- [Especificação](docs/especificacao.md) e as regras do que existe hoje: [Types-0](docs/types-0.md), [Types-1](docs/types-1.md) e [Types-2](docs/types-2.md)
- [Plano da linguagem completa](docs/plano.md), com as regras da próxima etapa, [Types-3](docs/types-3.md), o [teste de agentes](docs/teste-de-agentes.md) e o [marco do servidor HTTP](docs/marco-http.md)
- [Um servidor MCP](examples/mcp-notes/README.md), que dá a um agente a leitura das notas de uma pasta, e só dela
- [O compilador](compiler/README.md): como construir, testar e quais são os limites
- [Contrato entre o compilador e os testes](docs/contrato.md): pastas, comandos e validação
- [Resultados e desempenho](../../tree/historico), atualizados a cada commit da `main`

Licença: [Apache 2.0 com a exceção do LLVM](LICENSE) (`Apache-2.0 WITH LLVM-exception`). Um programa feito em Types não precisa levar a licença da Types junto. Copyright 2026 The Types Authors. Há partes de terceiros, com os [créditos](THIRD-PARTY.md).

Para avisar de uma falha de segurança em particular, veja [SECURITY.md](SECURITY.md).
