# Types

Linguagem com a sintaxe do TypeScript, compilada para binário nativo e executável ao vivo, sem máquina virtual.

O compilador é escrito na própria Types, compila a si mesmo e gera programas para Linux e Windows x64. Por enquanto, a linguagem é o subconjunto Types-0. Ainda não há versão publicada.

- [Especificação](docs/especificacao.md) e [Types-0](docs/types-0.md), o subconjunto que existe hoje
- [Plano da linguagem completa](docs/plano.md), com as regras do [Types-1](docs/types-1.md) e do [Types-2](docs/types-2.md), o [teste de agentes](docs/teste-de-agentes.md) e o [marco do servidor HTTP](docs/marco-http.md)
- [O compilador](compiler/README.md): como construir, testar e quais são os limites
- [Contrato entre o compilador e os testes](docs/contrato.md): pastas, comandos e validação
- [Resultados e desempenho](../../tree/historico), atualizados a cada commit da `main`
