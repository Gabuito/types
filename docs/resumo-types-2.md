# Resumo do Types-2

Este é um resumo. A norma é [types-2.md](types-2.md), em inglês, e vale ela onde os dois diferirem.

- **Uniões:** `type Expr = Num | Add`, com um campo de texto que diz o caso. O `switch` precisa tratar todos.
- **Funções como valores:** podem ser guardadas, passadas e escritas no lugar, com os erros e os efeitos no tipo. Elas usam as próprias variáveis de fora, e não uma cópia.
- **Genéricos:** `function first<T>(items: T[]): T`, com limites como `Ordered`, `Key` e campos. Uma genérica também repassa os erros e os efeitos da função que recebe.
- **`Map` e `Set`:** mantêm a ordem em que as chaves entraram.
- **Erros com campos:** `class NotFound extends Error { readonly path: string; }`.
- **Comodidades:** `?.`, `??`, `...`, desestruturação e campos opcionais.
- **Só de leitura:** `readonly` em campos, vetores, `Map` e `Set`.
