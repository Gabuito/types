# Marco: servidor HTTP

Um servidor HTTP escrito em Types precisa ser muito mais rápido e mais seguro que o Express e que os servidores mais usados em Rust. Este documento define como isso é medido. Ele foi escrito em 24 de dezembro de 2026, antes de existir servidor ou resultado.

O marco é separado do [teste de agentes](teste-de-agentes.md) e só conta como cumprido na versão com **várias threads**, ao fim do [Types-5](plano.md#types-5-concurrency-and-network).

## Concorrentes

| Servidor | Versões mínimas | Configuração |
| --- | --- | --- |
| [Express](https://expressjs.com/en/advanced/best-practice-performance) | Express 5.3.0, Node 26.15.1 | `NODE_ENV=production` e um processo por núcleo, com `cluster`, como o projeto recomenda |
| [Axum](https://crates.io/crates/axum) | Axum 0.8.9, Hyper 1.13.1, Tokio 1.55.0, Rust 1.100.1 | Perfil `release` com LTO e um só `codegen-unit`, e uma thread do Tokio por núcleo |
| [Actix Web](https://crates.io/crates/actix-web) | Actix Web 4.24.2, Rust 1.100.1 | O mesmo perfil, e um `worker` por núcleo |

São as versões estáveis de 24 de dezembro de 2026. Axum e Actix Web são os dois frameworks Rust com mais downloads recentes entre os consultados no crates.io.

- No dia da medição, usa-se a versão estável mais nova de cada um, nunca uma mais antiga que as da tabela.
- Os servidores em Rust são medidos com o alocador padrão e com o `mimalloc`. Vale o melhor dos dois em cada carga.
- O código dos concorrentes fica no repositório antes da medição. Qualquer pessoa pode propor uma melhoria, e toda proposta que acelere um concorrente sem mudar o comportamento é aceita até a medição.
- Não há proxy na frente de nenhum deles. O Express recomenda um, mas isso mediria o proxy.

## Regras iguais para todos

Todos os servidores respondem os mesmos bytes no corpo e enviam `Date`, `Content-Type` e `Content-Length`. Todos usam os mesmos limites, também na medição de velocidade: 16 KiB de cabeçalhos, 1 MiB de corpo, 10 segundos para receber os cabeçalhos e 30 segundos de conexão parada. Se um concorrente não oferece um limite, isso é registrado como falha no teste de segurança correspondente, e ele é medido sem ele.

O servidor em Types usa as opções padrão de `types build`, com todas as checagens. O binário medido é o mesmo dos testes de segurança.

## Desempenho

**Ambiente:** o host da sessão, com 4 núcleos: 2 fixados para o servidor e 2 para o gerador de carga, pela interface `127.0.0.1`. Nada mais roda durante a medição. O relatório traz o modelo da CPU, o kernel e as versões. **Este host não prova escala:** com 2 núcleos para o servidor, o resultado diz pouco sobre muitas threads. Todo relatório repete isso, e nenhum anúncio pode afirmar o contrário sem uma medição em máquina maior.

| Carga | Pedido e resposta |
| --- | --- |
| Texto | `GET /` com resposta de 13 bytes |
| JSON | `GET /users/:id`, que lê o parâmetro e devolve um objeto de cerca de 200 bytes |
| Validação | `POST /orders` com JSON de 1 KiB, que valida todos os campos, soma os itens e devolve o total |
| Arquivo | `GET /files/a.bin`, com 64 KiB lidos do disco |
| Conexão nova | A carga de texto, com uma conexão por pedido |

Cada carga é medida com 64 e com 1.024 conexões, o que dá dez combinações.

| Medida | Como |
| --- | --- |
| Vazão | Pedidos por segundo com o `oha` 1.17.0 no máximo, em 10 rodadas de 30 segundos após 10 de aquecimento |
| Latência p50 e p99 | Com ritmo fixo de 70% da menor vazão entre os dois comparados, e correção para pedidos que atrasam os seguintes |
| Latência na própria vazão | p50 e p99 de cada servidor com ritmo fixo de 70% da vazão dele. Contra o Express, a medida anterior deixa Types quase parado e esconderia as pausas do coletor. É publicada e não decide |
| CPU do gerador | Uso de CPU do gerador de carga em cada rodada. Acima de 90% dos seus núcleos, o relatório avisa que o limite medido pode ser o dele |
| Memória | Maior soma da memória proporcional (PSS) de todos os processos do servidor, com 1.024 conexões |

A ordem dos servidores é sorteada em cada rodada. Uma rodada com qualquer resposta errada ou perdida conta como falha daquele servidor na combinação e é publicada. A comparação é a média geométrica das razões nas dez combinações. O intervalo de 95% sorteia as rodadas com reposição, 100 mil vezes.

Há dois níveis, e os dois são publicados:

| Nível | Contra o Express | Contra o Rust |
| --- | --- | --- |
| **Supera** | Vazão pelo menos 5 vezes maior, p99 e memória no máximo metade | Vazão maior que a do Axum e a do Actix Web, com os dois intervalos inteiros acima de 1,00, e p99 e memória não maiores que os de nenhum deles |
| **Marco cumprido** | O mesmo | O mesmo, e vazão pelo menos **1,5 vez** a do melhor dos dois |

O melhor dos dois é o de maior média geométrica de vazão nas dez combinações. Só o dono do projeto pode reduzir o 1,5.

Se o intervalo da vazão contra um servidor Rust contém 1,00, o relatório diz **empate**. Se está abaixo, diz **derrota**. Superar o Rust sem chegar a 1,5 vez é publicado assim, e o marco continua aberto.

### Servidor mínimo

Antes do [Types-5](plano.md#types-5-concurrency-and-network), mede-se nas dez combinações um servidor que só faz as chamadas ao sistema: aceita, lê até o fim do pedido e envia bytes prontos, sem interpretar nada. Ele é escrito em C, com uma thread por núcleo, e publicado com o código.

Em algumas cargas, como “Conexão nova” e “Arquivo”, grande parte do tempo é do sistema operacional, e nenhuma linguagem a reduz. O servidor mínimo mostra o maior ganho possível em cada carga. A medição serve para decidir com números. Ela não muda nenhuma meta: só o dono do projeto pode reduzir o 1,5.

## Segurança

Todos os servidores passam pelos mesmos testes, e os resultados são publicados lado a lado. Uma falha encontrada em um concorrente é avisada em particular ao projeto dele antes da publicação, com autorização do dono deste projeto.

| Grupo | O que é testado | Correto |
| --- | --- | --- |
| Requisições malformadas | Pelo menos 200 casos da RFC 9110 e da RFC 9112: método, alvo, versão, `Host` ausente ou repetido, espaço antes de `:`, linhas dobradas, `CR` ou `LF` soltos, `NUL` | Resposta 4xx e conexão fechada, ou o que a RFC permite. Nunca chega à aplicação |
| Contrabando de requisições | `Content-Length` com `Transfer-Encoding`, repetidos, com sinal ou grandes demais; variações de `chunked`; tamanhos de bloco inválidos. Direto e atrás do nginx e do HAProxy | O número de requisições vistas pela aplicação é o mesmo que o cliente legítimo enviou |
| Limites | Alvo, cabeçalhos, corpo e blocos acima do limite, também sem declarar o tamanho | 414, 431 ou 413, com memória estável |
| Conexões lentas | Mil conexões que enviam 1 byte a cada 5 segundos, mil que não leem a resposta e mil que leem 1 byte por segundo de uma resposta de 1 MiB | Encerradas no prazo, sem falta de memória; clientes normais continuam com p99 abaixo de 100 ms |
| Memória cheia | Um endereço que pede 300 respostas de 1 MiB por segundo, não as lê e renova as conexões, enquanto outro baixa 10 MiB a 1 MiB por segundo e outros fazem requisições pequenas | O download termina inteiro, os clientes normais continuam com p99 abaixo de 100 ms, e a memória fica dentro do limite |
| Arquivos | `..`, codificações duplas, `\`, `NUL`, caminhos absolutos e atalhos | Nada fora da pasta é lido |
| Entradas sorteadas | 100 milhões de requisições geradas por mutação, com o parser de Types comparado ao do Hyper e ao `llhttp` | Zero queda, zero defeito, zero crescimento de memória. Toda diferença é explicada pela RFC |
| Duração | 24 horas sob carga mista e entradas inválidas | Nenhuma queda, e memória estável depois da primeira hora |

As coleções públicas [Http11Probe](https://mda2av.github.io/Http11Probe) e [HTTP Garden](https://github.com/narfindustries/http-garden) servem de ponto de partida para os casos.

**Código sem garantia de memória.** O servidor, a aplicação e `std/http` têm **zero** trechos `raw`. Os que existem no runtime, em `std/net` e na biblioteca de threads são listados um a um no relatório, com o motivo, pelo `types audit`. 

A conta é a mesma para todos: tudo o que roda dentro do processo do servidor, do sistema operacional até a aplicação.

| Servidor | O que entra |
| --- | --- |
| Types | O runtime em Assembly, os trechos `raw` e qualquer biblioteca C carregada |
| Express | O Node, com o V8, a libuv e as demais bibliotecas em C e C++, e as dependências nativas |
| Axum e Actix Web | As linhas em blocos e funções `unsafe` da biblioteca padrão, do Tokio, do framework e das dependências, o alocador e a biblioteca C |

Contam-se linhas de código, sem comentários nem linhas vazias, com o mesmo programa para todos, publicado com o resultado. O total é dividido por parte, para que se veja de onde vem. Só o código que entra no binário ou é carregado conta, e na dúvida ele conta para Types e não para o concorrente.

Types supera um concorrente em segurança se passa em **todos** os testes e tem menos linhas sem garantia de memória. Se o concorrente também passa em todos, o relatório diz que os testes empataram e que a diferença está só na garantia de memória.

## Resultado

O marco está cumprido se Types atingir o nível “marco cumprido” em desempenho **e** superar os três concorrentes em segurança, com várias threads. O relatório traz cada comparação, inclusive as que Types perder. Os limites acima não são afrouxados depois da primeira medição.

### Resultados intermediários

Ao fim do [Types-3](plano.md#types-3-projects-and-tools) há um servidor de uma thread. Ele passa pelos mesmos testes de segurança e é medido contra o Express, com um processo, e contra o servidor mínimo, com uma thread. O resultado é publicado como intermediário e não cumpre o marco. O mesmo vale para qualquer medição antes do fim do Types-5.

A medição contra o Axum e o Actix Web fica para a versão estável, por decisão do dono do projeto em 25 de dezembro de 2026, tomada antes de qualquer medição e não por causa de um resultado. As metas contra os dois não mudam, e sem ela o marco não é cumprido.
