# Resumo do Types-0

Este é um resumo. A norma é [types-0.md](types-0.md), em inglês, e vale ela onde os dois diferirem.

- **O que é:** o núcleo mínimo da linguagem, com que o primeiro compilador, em Assembly, compila o compilador escrito em Types.
- **Tipos:** inteiros de 8 a 64 bits, `usize`, `f64`, `boolean` e vetores `own`, `ref` e `ref readonly`. Nada é convertido sozinho: `u32(x)` converte e confere se o valor cabe.
- **Memória:** `alloc` cria um vetor com um só dono. `free` o solta, ou o compilador, no fim do bloco. Usar depois de soltar, soltar duas vezes e emprestar o que será consumido não compilam.
- **Erros:** uma função declara em `throws` o que lança, a chamada leva `try`, e o `catch` trata cada caso.
- **Efeitos:** `uses` diz o que a função usa do sistema, como `io.out`.
- **Defeitos:** índice fora do limite, estouro e divisão por zero param o programa, com o código 101 e a posição.
- **`raw x64`:** funções com instruções da CPU.
- **Comandos:** `types check`, `build` e `run`, com mensagens de código fixo, que também saem em JSON.
