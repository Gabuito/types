# Resumo do Types-4

Este é um resumo. A norma é [types-4.md](types-4.md), em inglês, e vale ela onde os dois diferirem. No compilador estão a 0.4.0, `struct`, `[T; N]`, `ref` em números e `struct`, `fill`, `set`, `f32`, a troca, `copy`, o `catch` que desfaz, os defeitos que dizem quem chamou, os símbolos do executável, a troca de funções com o programa rodando, o otimizador, ainda sem a velocidade pedida, `types build --costs`, `types audit`, `raw` com ponteiros na `std` e a 0.6.0. Falta só a velocidade.

- **`struct`:** dados guardados por valor, dentro do vetor ou do objeto. `=` copia, como em um número. Só tem números, `boolean`, outros `struct` e vetores de tamanho fixo, `[T; N]`, com o layout de C. Mudar uma cópia por engano é recusado quando ela está em um `const`, em um `for...of` ou em um parâmetro sem `ref`.
- **`fill` e `set`:** em `own T[]`, `ref T[]` e `[T; N]`, `a.fill(0)` enche o vetor e `a.set(b, 4)` copia `b` para `a` a partir do elemento 4.
- **`f32`:** número de 32 bits, com as mesmas operações de `f64` e sem conversão automática.
- **`copy b`:** uma duplicata completa, que mantém os vínculos entre os objetos. `=` continua a compartilhar, e `{ ...b, x: 3 }`, a montar um objeto novo.
- **Troca:** `[a[i], a[j]] = [a[j], a[i]]` troca dois lugares, sem alocar. É recusada se achar um lugar depende do que o outro muda.
- **Ler ao lado de um `ref`:** `fill(ref line, line.length)` passa a ser aceito.
- **`ref` em números e `struct`:** `function bump(ref count: u32)` altera a variável de quem chamou. `ref` no tipo, como em `a: ref u8[]`, fica só para o que é `own`. Dois lugares que se contêm não podem ser emprestados na mesma chamada.
- **Lugares em um vetor que cresce:** em `rows[0].fill(grow())`, o elemento só é achado depois de `grow` terminar, e o índice é conferido de novo. Assim, um `push` no meio nunca deixa gravar em memória antiga.
- **`readonly Box`:** um objeto que não pode ser alterado por aquele nome, nem no que ele alcança.
- **Desfazer:** em uma função genérica, um `catch` pode desfazer o que foi feito e deixar o erro seguir com `throw e;`.
- **Defeitos:** depois da linha de hoje, uma linha para cada função que chamou.
- **Executáveis:** nomes das funções para os depuradores, endereço aleatório no Windows, e o nome e a versão do projeto.
- **`types run --watch`:** ao salvar, troca as funções cujo corpo mudou, com o programa rodando.
- **`types build --costs` e `types audit`:** mostram o que o programa aloca, copia, confere e libera, depois do otimizador, e cada `raw`, do programa e da biblioteca padrão, com o motivo escrito acima. `ptr<T>`, `raw { }` e o efeito `memory.raw` só existem na `std`: em um programa, são recusados (`T0302`) até o Types-6.
- **`openInside(folder, path)`:** abre um arquivo só se ele estiver dentro da pasta. `fileResponse` passa a usá-la.

**Deixa de ser aceito na 0.4.0:** `types query` e `types edit`; o nome `f32`; uma chamada genérica em que só a ordem dos casos de uma união dava o tipo; uma função `parse`, `checked`, `Map`, `Set` ou `compare` que só chama a si mesma; e `nome = outro;` em um parâmetro `ref`, que só mudava o nome dentro da função: use `let atual = nome;`. Algumas respostas de `fileResponse` mudam, e a saída de um defeito ganha linhas.

**Na 0.6.0:**

- **`Math`** ganha `exp`, `log`, `pow`, `sin`, `cos` e `PI`, em `f64` e `f32`. O resultado é sempre o número mais próximo do exato, igual em todos os sistemas e versões. Nos valores especiais, vale o do JavaScript.
- **Visitar um vetor que cresce:** se a função dada a `map`, `filter`, `find`, `findIndex`, `some`, `every` ou `reduce` acrescenta elementos, e a visita chega ao tamanho do começo com o vetor maior, o programa para com o defeito `D0010`. Em uma versão seguinte, os elementos novos são só ignorados, como no JavaScript. O `sort` com função também para com `D0010` se o vetor termina maior, porque hoje perde o que foi acrescentado. Se o vetor encolhe, a visita acaba no primeiro índice que não existe mais. `for...of` não muda.
- **`ref` que só responde:** deixa de ser aceito também quando há um `break` no `default` de um `switch` aninhado (issue 111).

**Metas principais:** no máximo 1,2 vez o tempo do C com `clang -O2`, na média geométrica; um milhão de programas sorteados com o mesmo resultado com e sem otimizador; troca de uma função em até 100 ms em um projeto de 100 mil linhas; e, em cinco programas pequenos, no máximo 1,1 vez os tokens do TypeScript.
