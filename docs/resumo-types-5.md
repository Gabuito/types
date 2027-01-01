# Resumo do Types-5

Este é um resumo. A norma é [types-5.md](types-5.md), em inglês, e vale ela onde os dois diferirem. **No compilador estão a parte da memória** (`std/memory`, a devolução ao sistema e o limite do contêiner) **e, de `std/thread`, as tarefas com função comum, `Shared`, `region`, `Atomic`, `Mutex` e `Channel`.** Ainda não: `async`, cancelamento (por isso, um erro em uma tarefa ainda não acorda outra que espera em um canal: feche o canal também no `catch`) e o servidor com várias threads.

- **Áreas de memória:** cada thread tem a sua, cada `Mutex` também, e uma área congelada não muda mais. Um objeto nunca é alcançado por duas threads que possam alterá-lo. O que passa de uma área para outra é número, `struct`, texto (copiado), valor compartilhado, `own` (muda de dono) ou `copy x`, sempre escrito.
- **Valores compartilhados**, em `std/thread`:
  - `Shared<T>`: só leitura. Nasce de `region(() => ...)`, sem cópia, ou de `new Shared(copy x)`.
  - `Atomic<T>`: um número ou `boolean`, com `read`, `write` e `update`.
  - `Mutex<T>`: qualquer dado, também um `Map` de objetos. Só se mexe nele dentro de `lock((ref value) => ...)`, e nada espera ali dentro. Um de objetos tem uma área própria, de uns 16 KiB: um processo no Linux aguenta cerca de 13.000 deles.
  - `Channel<T>`: uma fila entre threads, de números, textos, `struct`, `Shared`, listas `own` e recursos.
- **Tarefas:** `scope({ threads, stackSize, cores, priority }, (ref tasks) => { ... })` abre threads do sistema e só termina quando todas acabaram. O primeiro erro de uma tarefa cancela as outras e sobe pelo `scope`.
- **Cancelar:** a tarefa acaba na próxima chamada que pode esperar, sem passar por `catch`, e os seus `own` são soltos. Nenhum valor de um canal, de uma trava ou de um `join` se perde. Uma conexão fecha, um programa aberto por `run` é encerrado, e o outro lado pode já ter feito o que foi pedido. `isCancelled()` avisa um cálculo longo, ou um laço de arquivos, que não contam como espera.
- **`own` de fora:** o corpo do `scope` leva cada `own` que usa, e dele uma tarefa pode levá-lo. Para usá-lo depois, o corpo o devolve com `return`. Ainda não está no compilador.
- **Com `containDefects: true`,** as outras tarefas continuam quando uma tem defeito. Por isso, quem espera por ela usa `timeout`.
- **Esperar:** uma só função para cada ação. Em uma função `async`, a chamada que espera leva `await` e deixa a thread livre. Em uma comum, a mesma chamada, sem `await`, ocupa a thread até terminar. Vale também para as funções `async` do programa. Não há `then`, `Promise.all` nem espera esquecida. O caso que o compilador não vê para com o defeito `D0011`, em vez de travar o servidor.
- **Travas:** dentro de `lock` nada pode esperar, nem por outra trava: o compilador recusa. Assim não há ciclo de travas, e cancelar não deixa dados pela metade em um `Mutex`. Uma trava que um defeito deixou pela metade é recusada com `D0012`, até um `repair`, que também devolve a memória. Uma conexão usada por várias tarefas fica em um `Channel`.
- **O que sai de uma área:** um erro só leva campos que podem atravessar, uma variável de fora não é alterada de dentro de `lock` ou `region`, e um arquivo em gravação não vai para `Channel` nem `Mutex`.
- **Memória**, em `std/memory`: `collectMemory()` coleta só a área da thread que chama, e `memoryStats()` diz a memória em uso, o número de coletas e o tempo gasto nelas. Depois de um pico, o que sobra volta ao sistema, também quando o programa fica mais de um segundo à espera. Em um contêiner, o limite dele é respeitado. Não há como desligar o coletor.
- **Coletor por gerações:** não, por ora. Reabre se, no servidor com várias threads e muitos dados em memória, o coletor passar de 20% do tempo ou fizer perder a meta de p99.
- **Servidor HTTP:**
  - `serveThreads` responde com várias threads, com a mesma função de resposta de `serve`, e as duas aceitam uma resposta `async`.
  - Um defeito em uma resposta encerra só ela, com 500, e o servidor continua. O que ela já tinha mudado fora de um `Mutex` fica mudado, sem aviso: dados que precisam concordar entre si ficam em um `Mutex`.
  - Uma resposta que usa memória demais recebe 503. Se nem há memória para ler os pedidos, o servidor fecha conexões e, depois de 10 segundos sem nenhuma resposta, o processo acaba com 105. Isso pede um limite de contêiner: sem ele, o sistema pode encerrar o processo antes.
  - O corpo pode chegar e sair em partes, com `readBody` e `startResponse`, o que serve para arquivos grandes, proxies, modelos de linguagem e WebSocket. `openRequest` faz o mesmo no cliente.

**Nenhum programa deixa de ser aceito.** Mudam quatro respostas: um defeito ou a falta de memória dentro de uma resposta de `serve` não derruba mais o processo (`containDefects: false` volta ao de antes); passar do limite do contêiner termina com 105, e não morto pelo sistema; e `types signatures` marca com `waits` as funções que podem esperar.

**Metas principais:** nenhuma de 100 corridas de dados conhecidas compila; um milhão de programas sorteados sem uma referência fora da sua área; 24 horas da biblioteca de threads sem defeito; no máximo 8 KiB por tarefa que espera; soma paralela com 4 threads pelo menos 3 vezes mais rápida; no máximo 2% mais lento onde não há threads; e o [marco HTTP](marco-http.md) medido inteiro, em uma máquina com mais de quatro núcleos, porque nesta o gerador de carga é o limite.
