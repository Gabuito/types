# Provas do marco HTTP

Programas que conferem e medem um servidor escrito em Types, com as regras de [docs/marco-http.md](../docs/marco-http.md).
Rodam só no Linux, e nenhum faz parte de `node tools/validate.ts`. O marco só conta com várias threads, no Types-5:
até lá, os resultados são intermediários.

| Arquivo | O que faz |
| --- | --- |
| `servers/types/main.ty` | O servidor das cargas do marco |
| `safety.ts` | Conexões lentas, memória cheia, limites, arquivos, contrabando atrás do nginx e do HAProxy, e duração |
| `differ.ts` | Compara o leitor de `std/http` com o Hyper e o llhttp em entradas sorteadas |
| `speed.ts` | Vazão, latência e memória nas cargas do marco, contra o Express e o servidor mínimo em C |
| `servers/express/`, `servers/minimal/` | Os outros servidores de `speed.ts`. O mínimo devolve bytes prontos e só dá o teto da máquina |
| `tools/` | Os clientes de `safety.ts` e o comparador de `differ.ts`, em Rust. `vendor.sh` baixa o llhttp e confere as somas |

As respostas a cada entrada estão em `compiler/test/http.ts`, que faz parte da validação.

```sh
node http/safety.ts                      # uma hora; --only GRUPO,GRUPO e --seconds N encurtam
node http/differ.ts --count 100000000    # cerca de dois minutos com três processos
node http/speed.ts                       # quase oito horas; --rounds, --seconds e --warm encurtam
```

`speed.ts` precisa do oha 1.17.0 (`cargo install oha --version 1.17.0 --locked`), do Node 26 e de uma máquina de quatro
núcleos sem mais nada rodando. Por decisão do dono do projeto, a comparação com Axum e Actix espera a versão estável.

## A comparação com outros leitores

O que importa é onde cada requisição acaba e o que chega ao programa. Uma requisição que os dois aceitam precisa ser a
mesma. Se só um aceita, `differ.rs` procura o motivo entre as regras das RFCs 9110 e 9112 e da seção 10 de
[docs/types-3.md](../docs/types-3.md), sem saber a resposta de `std/http`. Sem motivo, é uma falha.

Em 25/12/2026, com a semente 7: 100 milhões de entradas, 13,8 milhões de requisições aceitas pela Types e nenhuma falha.
Quase todas as diferenças são recusas da Types por uma dessas regras. Estas são as que vão no outro sentido:

| O que a Types faz e o outro não | Por quê |
| --- | --- |
| Aceita um bloco como `1;`, sem nome de extensão. O llhttp recusa (erro 2) | A gramática pede um nome. A extensão é ignorada, e o fim do bloco não muda. O Hyper também aceita |
| Aceita um espaço antes do `;` da extensão. O llhttp recusa (erro 12) | A RFC 9112 permite, na seção 7.1.1 |
| Aceita `Content-Length` e `Transfer-Encoding` depois do último bloco. O llhttp recusa (erros 11 e 15) | Os campos dali são descartados: não chegam ao programa e não decidem tamanho nenhum |
| Lê outra requisição depois de `Connection: close d`. O llhttp fecha (erro 5) | `close d` não é a opção `close`. O Hyper também continua |
| Fecha depois de `Connection: ÿx, Close`. O Hyper continua | `close` está na lista. A outra opção tem um byte que ela não admite, e o Hyper ignora o campo inteiro |
