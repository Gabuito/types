# Resumo do Types-1

Este é um resumo. A norma é [types-1.md](types-1.md), em inglês, e vale ela onde os dois diferirem.

- **Memória gerenciada:** textos, objetos e vetores que crescem são liberados por um coletor.
- **`string`:** bytes em UTF-8, com `${...}`, e nunca muda. O tamanho e os índices contam bytes.
- **`interface`:** objetos com campos. Dois tipos com os mesmos campos e nomes diferentes são diferentes.
- **`T[]`:** vetores que crescem, com `push`, `map`, `sort` e os outros métodos da lista. `readonly T[]` só lê.
- **`null`:** só existe onde o tipo diz `T | null`, e precisa ser testado antes do uso. `x!` confere na hora e para o programa se for `null`.
- **Quem altera um parâmetro:** só uma função com `ref` antes do nome, e a chamada leva a mesma marca, como em `birthday(ref ana)`. A norma lista os caminhos por onde um objeto ainda pode mudar sem ela.
- **Contas que podem falhar:** `checked` transforma um estouro em um erro, `Overflow`.
- **`types signatures`:** mostra cada função, com os seus erros e efeitos.
