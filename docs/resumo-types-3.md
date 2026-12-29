# Resumo do Types-3

Este é um resumo. A norma é [types-3.md](types-3.md), em inglês, e vale ela onde os dois diferirem.

- **Módulos:** `import { a } from "./b.ty"`, sem `import type` nem `import *`. O `types.json` diz o arquivo principal e os efeitos que o programa pode usar.
- **`types test`:** testes escritos ao lado do código, com `test("nome", () => { ... })`, em ordem sorteada por uma semente.
- **Recursos:** arquivos e conexões têm um só dono e são fechados pelo compilador. Um arquivo que recebeu dados precisa ser fechado com `closeFile`, que pode falhar.
- **Biblioteca padrão:** `std/fs`, `std/path`, `std/process`, `std/time`, `std/random`, `std/env`, `std/json`, `std/net`, `std/http` e `std/test`.
- **JSON:** `parseJson<T>` confere o texto contra o tipo e diz onde está o erro.
- **HTTP:** `serve` com uma thread, limites ligados por padrão e regras estritas. `simulate` testa sem rede.
- **Mensagens:** todos os erros de uma vez, com correção pronta. `types check --fix` só aplica a que não muda o resultado de um programa certo.
- **`types guide`, `format` e `pack`:** o manual da versão, inteiro, por seção ou por palavras, a formatação única e a forma sem formatação.
- **Um só caminho:** na 0.3.0 saíram `forEach`, `number`, `for` sem atualização e outras formas que repetiam uma que ficou.
- **Pendente:** o piloto com agentes. `types query` e `types edit` não cumpriram a meta e saem na 0.4.0.
