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
node http/differ.ts --count 100000000    # cerca de três minutos com três processos
node http/speed.ts                       # quase oito horas; --rounds, --seconds e --warm encurtam
```

`speed.ts` precisa do oha 1.17.0 (`cargo install oha --version 1.17.0 --locked`), do Node 26 e de uma máquina de quatro
núcleos sem mais nada rodando. Por decisão do dono do projeto, a comparação com Axum e Actix espera a versão estável.

## A velocidade, com uma thread

**Este resultado é intermediário e não cumpre o marco**, que só conta com várias threads e com o Axum e o Actix.

Em 25/12/2026, no commit 093b08b, em uma máquina virtual com 4 núcleos de um Intel Xeon de 2,1 GHz (kernel 6.18), com o
Express 5.3.0, o Node 26.15.1 e o oha 1.17.0. O servidor em Types usa uma thread, e o Express, um processo. As medidas
foram mais curtas que as do documento do marco: 3 rodadas de 8 segundos, com 3 de aquecimento, e não 10 de 30 com 10.
Em cada carga, a mediana das rodadas. O p99 é o do ritmo em que os dois servidores aguentam a carga: 70% da vazão do mais lento.

| Carga, conexões | Types, por segundo | Express, por segundo | Mínimo em C, por segundo | p99 da Types | p99 do Express | Memória da Types | Memória do Express |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Texto, 64 | 90.845 | 36.076 | 146.525 | 0,73 ms | 54,03 ms | 4,4 MiB | 101,4 MiB |
| Texto, 1.024 | 113.137 | 23.859 | 140.852 | 0,80 ms | 34,43 ms | 5,0 MiB | 130,2 MiB |
| JSON, 64 | 86.404 | 30.317 | 150.428 | 0,78 ms | 191,41 ms | 4,5 MiB | 101,7 MiB |
| JSON, 1.024 | 77.386 | 24.065 | 154.614 | 0,91 ms | 213,37 ms | 5,2 MiB | 132,7 MiB |
| Validação, 64 | 55.800 | 17.423 | 131.705 | 0,83 ms | 53,91 ms | 4,5 MiB | 110,9 MiB |
| Validação, 1.024 | 59.699 | 18.170 | 141.381 | 0,93 ms | 32,01 ms | 5,2 MiB | 137,5 MiB |
| Arquivo de 64 KiB, 64 | 35.457 | 8.030 | 54.181 | 0,72 ms | 114,81 ms | 4,6 MiB | 202,0 MiB |
| Arquivo de 64 KiB, 1.024 | 26.371 | 7.333 | 52.709 | 0,83 ms | 86,97 ms | 5,9 MiB | 253,9 MiB |
| Uma conexão por requisição, 64 | 53.827 | 19.730 | 57.490 | 1,61 ms | 150,54 ms | 4,6 MiB | 176,7 MiB |
| Uma conexão por requisição, 1.024 | 45.642 | 21.341 | 50.624 | 2,03 ms | 67,58 ms | 5,0 MiB | 175,7 MiB |

Pela média geométrica das cargas, a Types tem 3,2 vezes a vazão do Express (intervalo de 3,1 a 3,4) e 0,60 da vazão do
servidor mínimo (0,58 a 0,63), com 3% da memória do Express. **A meta do marco contra o Express é 5 vezes a vazão, e esta
versão não chega lá.** O gerador de carga ficou acima de 90% da CPU dele com o servidor mínimo em quase todas as cargas e
com os dois na carga de uma conexão por requisição: nesses casos, a vazão real pode ser maior.

## Uma hora de carga

Em 25/12/2026, com o binário da 0.3.0 (f2d55df), em uma máquina virtual com 4 núcleos: 15,8 milhões de respostas aos
clientes normais e nenhum erro, com requisições erradas, clientes lentos e respostas que ninguém lê ao mesmo tempo. O p99
foi de 0,7 ms. A memória do processo ficou estável em 550 MiB, com `memoryLimit` de 256 MiB: o coletor só recolhe quando a
memória dobra. Esta prova não olha os cortes entre leituras, que ficam com `differ.ts`.

## A comparação com outros leitores

O que importa é onde cada requisição acaba e o que chega ao programa. Uma requisição que os dois aceitam precisa ser a
mesma. Se só um aceita, `differ.rs` procura o motivo entre as regras das RFCs 9110 e 9112 e da seção 10 de
[docs/types-3.md](../docs/types-3.md), sem saber a resposta de `std/http`. Sem motivo, é uma falha.

Cada entrada passa duas vezes pela Types: inteira, em `simulate`, e pelo servidor, com as leituras e os envios cortados em
qualquer ponto por um sorteio, também com o lugar das leituras cheio (`compiler/test/http-cut.ts`). As duas precisam dar o
mesmo. A primeira versão desta prova só usava `simulate`, e por isso não viu três defeitos do servidor nos cortes entre
leituras, já corrigidos: com eles, esta falha nos primeiros milhões de entradas.

Em 25/12/2026, com a semente 7: 100 milhões de entradas, 15,7 milhões de requisições aceitas pela Types e nenhuma falha.
Quase todas as diferenças são recusas da Types por uma dessas regras. Estas são as que vão no outro sentido:

| O que a Types faz e o outro não | Por quê |
| --- | --- |
| Aceita um método que ela não conhece, como `T`. O llhttp recusa (erro 6) | A RFC 9110 deixa a lista aberta, e quem decide é o programa. O Hyper também aceita |
| Aceita `PRI / HTTP/1.1`. O llhttp recusa (erro 9) | `PRI` só é o começo de HTTP/2 com `*` e `HTTP/2.0`, que recebe 505 |
| Aceita `http://a%20` como endereço completo. O Hyper recusa | A RFC 3986 permite `%` no nome do servidor. `Host`, se vier, precisa ser igual |
| Aceita um bloco como `1;`, sem nome de extensão. O llhttp recusa (erro 2) | A gramática pede um nome. A extensão é ignorada, e o fim do bloco não muda. O Hyper também aceita |
| Aceita um espaço antes do `;` da extensão. O llhttp recusa (erro 12) | A RFC 9112 permite, na seção 7.1.1 |
| Aceita `Content-Length` e `Transfer-Encoding` depois do último bloco. O llhttp recusa (erros 11 e 15) | Os campos dali são descartados: não chegam ao programa e não decidem tamanho nenhum |
| Lê outra requisição depois de `Connection: close d`. O llhttp fecha (erro 5) | `close d` não é a opção `close`. O Hyper também continua |
| Fecha depois de `Connection: ÿx, Close`, e continua depois de `Connection:, x, keep-alive` em HTTP/1.0. O Hyper, não | A opção está na lista. Outra parte dela não é uma opção válida, e o Hyper ignora o campo inteiro |
