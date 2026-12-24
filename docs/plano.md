# Plano da linguagem completa

Este plano divide a [especificação 0.2](especificacao.md) em etapas pequenas depois do [Types-0](types-0.md). A ordem segue uma pergunta: o que falta para um agente escrever um programa útil? O objetivo final é o [teste de agentes](teste-de-agentes.md), cujas regras já estão fechadas. Há também um [marco do servidor HTTP](marco-http.md), com critério próprio.

## Etapas

| Etapa | Entrega | Pronto quando, em resumo |
| --- | --- | --- |
| [Types-1](types-1.md) | Texto, vetores que crescem, objetos, `null` e coletor | Dez programas comuns rodam, com tempo médio até o do Node |
| [Types-2](types-2.md) | Uniões, funções como valores, genéricos, `Map`, `Set` e erros com campos | O compilador é reescrito com tipos no lugar do vetor de números |
| [Types-3](#types-3-projetos-e-ferramentas) | Módulos, `types test`, `types guide`, erros com correção, JSON e arquivos | O compilador é um projeto com módulos, um servidor HTTP de uma thread passa nos testes de segurança, e o piloto de agentes roda |
| [Types-4](#types-4-desempenho) | `struct`, `f32`, otimizador e troca de função ao vivo | Até 1,2 vez o tempo do `clang -O2` |
| [Types-5](#types-5-concorrência-e-rede) | Threads do sistema geridas pelo código, `async` e servidor HTTP com várias threads | Zero corrida de dados, e o [marco HTTP](marco-http.md) medido |
| **[Teste de agentes](teste-de-agentes.md)** | Resultado publicado | Types vence, pelas regras já fixadas |
| [Types-6](#types-6-classes-e-fronteiras) | Classes, `unknown`, `any` no runner, consulta e edição por símbolo | Um arquivo TS real é importado e um módulo roda no Node |
| [Types-7](#types-7-c-e-memória-bruta) | `raw` com ponteiros, `layout c` e interface com C | Uma biblioteca C é usada, e uma em Types é usada por C |
| [Types-8](#types-8-kernel) | `throws never` e perfil `kernel` | Um kernel mínimo sobrevive a toda falha injetada |
| [Types-9](#types-9-provas-e-versão-10) | Provas, até 1,1 vez o `clang -O2`, pacotes e GPU | Os testes da versão 1.0 |

O teste de agentes vem depois do Types-5 porque suas tarefas usam módulos, threads e rede. Se Types empatar ou perder, as etapas seguintes esperam, e o trabalho volta para o que faltou.

## Regras para todas as etapas

1. **Texto antes do código.** Cada etapa tem um documento normativo, no nível de detalhe do `types-0.md`, escrito antes da implementação. O Types-1 e o Types-2 estão assim. As seções abaixo fixam o conteúdo, as decisões e o critério das demais.
2. **Nada quebra.** Um programa válido em uma etapa continua válido e com o mesmo resultado nas seguintes. As exceções são palavras novas reservadas e, até a versão 1.0, uma forma que passa a ser lida como no TypeScript. Cada uma é listada no documento da etapa, e o programa afetado é sempre recusado com uma mensagem clara, nunca muda de sentido em silêncio.
3. **Nenhuma garantia diminui.** Memória, tipos e erros nunca ficam mais fracos para uma etapa passar.
4. **Sem atalhos silenciosos.** O que não está pronto é recusado com 3 ou 104. A etapa só termina sem nenhuma dessas respostas para recursos dela.
5. **Critério comum.** Além do critério próprio, valem em toda etapa: todos os testes anteriores passam no Linux e no Wine; o compilador compila a si mesmo com bytes idênticos; cada regra e cada código de erro novos têm teste de aceite e de recusa; e o gerador de programas sorteados cobre os recursos novos.
6. **Windows real e WSL.** São testados ao fim de cada etapa.
7. **Reconstrução a partir da semente.** Cada versão do compilador só usa recursos que uma versão anterior da corrente já compila. O repositório registra cada elo dessa corrente, com o commit e o SHA-256 do binário, e um comando a refaz desde a semente até os mesmos bytes. Esse comando é testado ao fechar cada etapa. Sem isso, a confiança na autocompilação se perderia no primeiro recurso novo usado pelo compilador.

## Types-2: dados e abstração

As regras exatas, os exemplos e o critério de pronto estão em [`types-2.md`](types-2.md).

## Types-3: projetos e ferramentas

**Regras**

- **Módulos:** `import { a } from "./b.ty"` e `export`. Um caminho sempre inclui a extensão. Ciclos entre módulos são aceitos, porque não há código executado ao importar. Biblioteca padrão: `import { parseJson } from "std/json"`.
- **Manifesto:** `types.json` com nome, versão, arquivo principal e efeitos aceitos. Sem ele, um arquivo sozinho continua funcionando.
- **`types test`:** cada `test("nome", () => { ... })` roda isolado, em ordem sorteada com semente impressa. Relógio, acaso e arquivos só entram por `uses`.
- **Erros:** o compilador passa a relatar todos os erros independentes. Com `--json`, cada um traz a causa e, quando houver uma correção única, a edição pronta.
- **`types guide`:** imprime o manual da versão, com no máximo 8 mil tokens em `o200k_base`. Todo exemplo dele é compilado e executado na validação.
- **`types format`:** um único estilo, sem opções. **`types pack` e `types view`** tiram e devolvem a formatação, sem perda.
- **`types query` e `types edit`,** por último na etapa e antes do piloto. `types query NOME` mostra a assinatura com erros e efeitos, quem chama a função, o que ela chama e o texto dela com um hash. `types edit NOME --expect HASH` recebe o texto novo, recusa se a função mudou desde a leitura, confere o projeto inteiro e só grava se ele compila, de uma vez e sem tocar no resto do arquivo.
- **Estouro de pilha:** deixa de terminar por sinal, com código indefinido. O runtime o detecta na página de guarda, em toda thread, e encerra com o código 101 e um defeito próprio, que indica a função. A memória continua nunca sendo corrompida.
- **`std`:** JSON tipado (`parseJson<T>`, com erro que diz o caminho do campo errado), pastas, caminhos, tempo, acaso, variáveis de ambiente, entrada e saída em partes, processos com argumentos e saída capturada.
- **Rede, em uma thread:** `std/net`, com TCP, e `std/http`, com cliente e servidor HTTP/1.1. Toda espera tem limite de tempo, e os limites de tamanho vêm ligados. O servidor atende muitas conexões ao mesmo tempo, mas executa uma função de resposta por vez. A leitura das requisições e a forma de declarar rotas são as mesmas do Types-5. A função de resposta tem já a forma final: recebe a requisição e devolve a resposta. No Types-5, `serve` aceita também uma função `async` com os mesmos tipos, e a síncrona continua valendo, ocupando a thread enquanto roda. O documento do Types-3 traz as duas formas, para que a primeira não precise mudar.

**Aceito**

```ts
import { parseJson } from "std/json";
import { readText } from "std/fs";

interface Config {
  readonly name: string;
  readonly port: u16;
}

export function load(path: string): Config
  throws ReadFailed | InvalidJson uses fs.read {
  return try parseJson<Config>(try readText(path));
}
```

**Recusado**

| Trecho | Motivo |
| --- | --- |
| `import { a } from "./b"` | Falta a extensão |
| `import { hidden } from "./b.ty"`, sem `export` | O nome não é exportado |
| `parseJson<Tree>`, com uma função entre os campos | JSON não representa uma função |
| Usar rede sem o efeito no manifesto | Efeito não aceito pelo projeto |

**Pronto quando**

- O compilador é um projeto com módulos, e `build.sh` não junta mais arquivos.
- Em 100 programas com um erro cada, a correção proposta, quando existe, compila e passa nos testes em todos os casos, e existe em pelo menos 60 deles.
- `parseJson` concorda com o Node em todos os arquivos da coleção pública JSONTestSuite em que o resultado é obrigatório.
- O servidor de uma thread passa em todos os [testes de segurança](marco-http.md#segurança) do marco HTTP, exceto o de 24 horas, que roda por uma hora. A medição de velocidade é publicada como intermediária.
- Em 20 mudanças em um projeto próprio, fora das tarefas do teste de agentes e escritas em um commit antes da medição, os tokens lidos para achar e alterar a função com `types query` e `types edit` são no máximo metade dos que se leem com `grep` e a leitura só do trecho. O número contra a leitura do arquivo inteiro também é publicado. Se a meta não for atingida, os dois comandos voltam para o Types-6.
- O [piloto de agentes](teste-de-agentes.md#piloto) roda do começo ao fim e publica acerto, tokens e custo, se o gasto tiver sido aprovado. Sem aprovação, a etapa termina sem o piloto, e ele fica pendente até antes do teste.

## Types-4: desempenho

**Regras**

- **`struct`:** objeto guardado por valor, dentro do vetor ou do objeto que o contém. Atribuir copia. Só contém escalares, `f32`, vetores de tamanho fixo `[T; N]` e outros `struct`.
- **`own` e `ref`:** passam a aceitar `struct`, e `ref` aceita um escalar, como `ref u32`. O argumento pode ser uma variável local, um campo de `struct` local ou um elemento de `own T[]`, de `ref T[]` ou de `[T; N]`. Nunca um elemento de um `T[]` gerenciado: em `bump(ref a[0], ref a)`, um `push` mudaria o vetor de lugar, e o primeiro `ref` apontaria para memória antiga. Antes disso não faz falta: um cursor é um objeto de um campo, e dois resultados são um objeto. O que resta é o custo de alocar esse objeto em código crítico e o perfil `kernel`, que não tem objetos gerenciados. As regras de posse e empréstimo não mudam.
- **`simd<T, N>`:** operações portáteis, com o mesmo resultado em qualquer CPU.
- **Otimizador:** alocação de registradores, expansão de funções, remoção de checagens provadas, movimento de código para fora de laços. Nunca muda um resultado, um defeito ou a posição dele.
- **`raw` com ponteiros, só para a biblioteca padrão:** as threads e a rede do Types-5 dependem dele. `ptr<T>` e `uses raw` passam a existir, mas só nos arquivos de `std`; no programa, o compilador os recusa até o Types-7.
- **`types audit`:** lista cada trecho `raw`, com o motivo escrito ao lado, e o número de linhas de Assembly do runtime.
- **`types view --costs`:** mostra as alocações, checagens e liberações que o compilador inseriu.
- **Leitura de arquivos:** `readText` deixa de ler para um vetor `own` e copiar tudo para a memória gerenciada.
- **Runner:** `types run --watch` verifica o arquivo inteiro a cada gravação e troca só as funções alteradas, todas de uma vez. Uma chamada em andamento termina com o código antigo. Se mudar uma assinatura, incluindo erros e efeitos, ou um tipo, nada é trocado e o comando avisa que é preciso reiniciar. O programa segue em outro processo, sem memória gravável e executável ao mesmo tempo.

**Aceito**

```ts
struct Body {
  x: f64;
  y: f64;
  mass: f64;
}

function totalMass(bodies: ref readonly Body[]): f64 {
  let total: f64 = 0;
  for (const body of bodies) {
    total += body.mass;
  }
  return total;
}
```

**Recusado**

| Trecho | Motivo |
| --- | --- |
| `struct A { next: A; }` | Tamanho infinito |
| `struct A { name: string; }` | Referência gerenciada dentro de memória que pode ser `own` |
| Guardar um `ref Body` em um campo | O empréstimo termina com a chamada |
| `bump(ref a[0])`, com `a: u32[]` | O vetor gerenciado pode mudar de lugar |
| `ptr<T>` fora de `std` | Só no Types-7 |

**Pronto quando**

- Em uma coleção de 20 programas, fixada antes da otimização, a média geométrica do tempo é até 1,2 vez a do `clang -O2`, sem nenhum acima de 3 vezes. É o mesmo limite do teste de agentes, que vem logo depois do Types-5. Se a etapa terminar sem alcançar isso, a decisão sobre usar LLVM nos binários finais vai ao coordenador, com o custo: dois geradores e uma parte fora da reconstrução a partir da semente.
- Fibonacci fica igual ou melhor que o `clang -O0` no Windows real e no WSL.
- Alterar uma função em um projeto de 100 mil linhas a coloca em execução em até 100 ms.
- Um milhão de programas sorteados dão o mesmo resultado com e sem otimização.

## Types-5: concorrência e rede

**Antes de escrever o documento desta etapa**

- **Só de leitura no tipo dos objetos.** O Types-1 deixa [três saídas](types-1.md#quem-pode-alterar-um-parâmetro) por onde uma função altera um argumento sem a marca. Entre threads elas não podem existir. A forma de um `readonly` no tipo dos objetos, que as fecha, precisa ser decidida aqui, com o efeito nos programas que já existem.
- **Um erro lançado por thread.** Hoje, os campos de um erro a caminho do `catch` ficam em um lugar só para o processo inteiro (`D_THROWN`, no runtime). Com duas threads, uma receberia o erro da outra. Esse lugar passa a ser de cada thread. O teste: duas threads lançam e apanham, ao mesmo tempo e um milhão de vezes cada uma, erros com campos diferentes, com coletas no meio, e cada `catch` recebe exatamente o que a sua thread lançou. Tudo o mais que ainda é do processo inteiro, na lista do [README do compilador](../compiler/README.md), também precisa de uma decisão: de cada thread, trava ou operação atômica.
- **Quanto dá para ganhar.** O [servidor mínimo](marco-http.md#servidor-mínimo) do marco HTTP é medido.

**Regras**

- As da seção [Concorrência](especificacao.md#concorrência) da especificação: `scope`, `region`, `Shared<T>`, `Mutex<T>`, `Atomic<T>`, `Channel<T>`, coletor por thread, `async` e `await`. Um `string` que atravessa threads é copiado.
- **`Shared<T>`** só nasce de uma `region` ou de uma cópia. Congelar um objeto que já existe não é aceito: em `const b = a; new Shared(a); b.age = 31`, o compilador não sabe que `b` é o mesmo objeto. Cada área mantém uma lista dos `Shared` que os seus objetos usam, conferida a cada coleta. Assim, um `Shared` guardado em um objeto que morreu também é solto.
- **`Mutex<T>` e `Channel<T>`** só levam escalares, `string` copiado, `own` e `Shared`. Um `Mutex<Map<K, V>>` guardaria objetos criados nas áreas de threads diferentes, o que a regra 3 do coletor proíbe. O documento da etapa precisa dizer como se escreve um cache compartilhado, por exemplo com uma área própria para cada `Mutex`, em que tudo entra e sai por cópia.
- **Memória por pedido:** a falta de memória gerenciada encerra o processo. Um servidor precisa poder limitar a memória de cada pedido e recusar só ele. O coletor também devolve ao sistema a memória que sobrou depois de um pico.
- **Threads do sistema:** cada tarefa de `scope` roda em uma thread real do Linux ou do Windows. Não há laço de eventos único nem máquina virtual. `async` existe por cima disso, para esperar sem ocupar uma thread.
- **Gestão pelo código:** nada é decidido às escondidas. `std/thread` oferece:

| Controle | Como |
| --- | --- |
| Criação e quantidade | `tasks.spawn(f, { name, stackSize, cores, priority })`, ou `new ThreadPool({ threads, cores, priority })`. `cpuCount()` diz quantos núcleos o processo pode usar |
| Fixação em núcleos | `cores: [0, 1]`. Um núcleo que não existe lança `InvalidCores` |
| Prioridade | `"low"`, `"normal"` ou `"high"`. Se o sistema recusar, lança `PermissionDenied`, nunca ignora |
| Espera | `task.join()` devolve o resultado ou lança o erro da tarefa. `task.join({ timeout })` pode lançar `TimedOut` |
| Cancelamento | `task.cancel()` pede o fim. Toda espera da tarefa passa a lançar `Cancelled`, e um laço longo consulta `isCancelled()`. Nenhuma thread é morta à força |
| Encerramento | `pool.close()` termina o que já foi aceito. `pool.cancel()` cancela o resto. Os dois esperam todas as threads acabarem |
| Observação | `pool.stats()` com threads, fila e tarefas concluídas |

- Criar threads exige o efeito `thread`. Falta de recursos lança `ThreadFailed`.
- `spawn` e `region` só aceitam um literal de função escrito ali ou uma função do programa. Um valor de função guardado em variável é recusado, porque o tipo dele não diz o que ele capturou.
- Uma função enviada a outra thread, ou passada a `region`, só captura `Shared`, `Mutex`, `Atomic`, `Channel`, escalares, `string` e `own` transferido.
- **Nenhuma alteração por outra referência entre threads.** No Types-1, a falta da marca `ref` não promete que um objeto fique igual, porque ele pode ser alterado por outro caminho. Isso não pode valer entre threads: um objeto alcançável por duas delas é imutável por inteiro ou só é acessado com a proteção de `Mutex`, `Atomic` ou `Channel`, e o compilador recusa o resto. O que está dentro de um `Mutex` não pode sair dele por uma referência guardada.
- Um erro em uma tarefa cancela as irmãs e sobe pelo `scope`. O cancelamento só acontece em pontos de espera.
- **Servidor HTTP com várias threads:** `serve({ port, threads, cores })`. Cada thread aceita e atende as próprias conexões, com a sua área gerenciada, e o encerramento termina as respostas em andamento.
- **Um defeito em uma resposta** hoje derrubaria o servidor inteiro, porque encerra o processo. O documento do Types-5 precisa resolver isso sem deixar memória em estado inválido e sem derrubar as outras conexões. Reiniciar o processo não serve, porque derruba todas e contraria as 24 horas sem queda do marco. A proposta é encerrar só a resposta: o que ela criou fica para o coletor, os `own` dela são liberados, e uma trava que ela segurava passa a recusar o uso, em vez de liberar dados pela metade.
- TLS usa uma biblioteca C já auditada e, por isso, fica para o Types-7.

**Aceito:** `parallelSum`, na especificação, e:

```ts
const pool = try new ThreadPool({ threads: 2, cores: [0, 1], priority: "normal" });
const task = try pool.spawn(() => countPrimes(1000000));
const total = try task.join({ timeout: seconds(5) });
try pool.close();
```

**Recusado**

| Trecho | Motivo |
| --- | --- |
| `tasks.spawn(() => { list.push(1); })`, com `list` de fora | Objeto gerenciado comum não atravessa threads |
| `tasks.spawn(f)`, com `f` em uma variável | Ninguém sabe o que `f` capturou |
| `new Shared(a)`, com `a` já usado por outro nome | Só `region` ou uma cópia criam um `Shared` |
| `new Mutex<Map<string, u32>>(...)` | Um objeto gerenciado teria partes em áreas diferentes |
| Guardar fora do `Mutex` uma referência ao que ele protege | O objeto seria alterado sem a trava |
| Alterar um objeto depois de colocá-lo em um `Shared` | Outra thread pode estar lendo |
| Usar um `own` depois de enviá-lo | A posse mudou de thread |
| Guardar uma tarefa fora do seu `scope` | A tarefa sobreviveria ao dono |
| `await` com um `Mutex` travado | Bloquearia as demais tarefas |
| Sair da função sem `close` nem `cancel` em um `ThreadPool` | Threads ficariam sem dono |
| `priority: "max"` | Fora dos valores aceitos |

**Pronto quando**

- Em 100 programas com corrida de dados, traduzidos de defeitos conhecidos em C, nenhum compila.
- A biblioteca de concorrência, cuja parte interna é `raw`, passa por 24 horas de execução com trocas de thread sorteadas, sem defeito.
- Cada linha da tabela de gestão tem teste no Linux e no Windows que confere o efeito no sistema: número de threads, núcleos permitidos, prioridade e nenhuma thread viva depois do encerramento.
- O [marco HTTP](marco-http.md) é medido por inteiro, e o resultado, publicado. Se ele não for cumprido, a etapa continua aberta até que seja, ou até o dono do projeto decidir outra coisa.
- A soma paralela com 4 threads é pelo menos 3 vezes mais rápida que com uma, em uma máquina com 4 núcleos livres.

## Types-6: classes e fronteiras

**Regras**

- **Classes:** campos, construtor, métodos, `private` e `implements`. Sem herança entre classes, exceto `extends Error`. Um método que altera o próprio objeto precisa dizer isso na declaração, e o documento da etapa define como a chamada o mostra. Interfaces ganham métodos, e uma classe só atende a uma interface que declara com `implements`.
- **`unknown`:** só recebe dados externos e precisa ser verificado com `is` na mesma função. `x is T` confere a estrutura inteira.
- **`as`:** converte com checagem, nunca só silencia o compilador.
- **Limites com interface:** `T extends Meters` passa a existir, e só aceita uma classe que declara `implements Meters`.
- **`any`:** só no runner, com checagem em cada uso. `types build` o recusa.
- **Alteração por símbolo em todo o projeto:** renomear e mudar uma assinatura com todos os usos, sobre o `types query` e o `types edit` do Types-3.
- **`types import`, `types build --node`, `types lsp` e `types fix`,** como na especificação.

**Aceito:** `readAge`, na especificação.

**Recusado**

| Trecho | Motivo |
| --- | --- |
| `function f(x: unknown): unknown { return x; }` | `unknown` sai sem verificação |
| `types build` com um `any` no programa | `any` só existe no runner |
| Passar um objeto com os mesmos campos no lugar de uma classe que declara a interface | Os tipos são identificados pelo nome |

**Pronto quando**

- De 50 arquivos TypeScript públicos sem dependências, escolhidos por regra escrita antes, `types import` converte pelo menos 30 com os testes originais passando, e explica cada linha dos demais que não converteu.
- Um projeto Node existente troca um módulo pelo de Types e passa nos próprios testes.
- `types lsp` responde em até 100 ms em um projeto de 100 mil linhas.

## Types-7: C e memória bruta

**Regras**

- `raw` com ponteiros, que `std` já usa desde o Types-4, passa a valer em qualquer programa. Dentro dele, `ptr<T>` tem leitura, escrita e aritmética. Uma função que contém `raw` declara `uses raw`, e quem a envolve em uma interface segura diz por quê em um comentário obrigatório, listado por `types audit`.
- `struct` com `layout c`, `export "C"`, `types bind` e biblioteca dinâmica nos dois sistemas.
- Uma função C sempre é `raw`. Um erro de Types não atravessa C: vira código de retorno.

**Aceito:** `raw { const first = p.read(); }`, com `p: ptr<u32>`. **Recusado:** `p.read()` fora de `raw`; um `ref` gerenciado passado a C que o guarde; `layout c` com campo `string`.

**Pronto quando**

- O SQLite é usado por Types, por meio de `types bind`, com a mesma saída da versão em C em mil consultas.
- Uma biblioteca escrita em Types é chamada por um programa em C, no Linux e no Windows.
- O layout de mil `struct` sorteados é idêntico ao do `clang` nos dois sistemas.

## Types-8: kernel

**Regras**

- **`core` e `mem`:** as partes da biblioteca que funcionam sem sistema operacional e sem coletor, com texto, listas e mapas sobre um alocador.
- `throws never`: o compilador prova que nenhuma checagem falha, ou recusa. O `checked`, do Types-1, transforma o defeito em erro declarado.
- Perfil `kernel`, com alocador explícito, `Mmio<T>`, `uses sleep`, `uses interrupt`, `Mutex<T, nível>` e pilha limitada: recursão não compila sem profundidade máxima.

**Aceito:** `if (b === 0) { return 0; } return a / b;`, com `u32`, em uma função `throws never`. **Recusado:** a mesma divisão sem o teste; `[]` gerenciado no perfil `kernel`; alocação que espera em uma função com `uses interrupt`.

**Pronto quando** um kernel mínimo inicia no QEMU, com memória, interrupções, temporizador e um driver de disco virtio, e continua funcionando com uma falha injetada em cada alocação e em cada leitura do disco.

## Types-9: provas e versão 1.0

**Regras:** `requires`, `ensures`, `invariant`, `decreases` e `types prove`; vetorização; o programa tipado em formato binário, para troca entre ferramentas, que quem recebe verifica de novo; pacotes com efeitos declarados e versões por hash; API pública estável. A partir da 1.0 as versões seguem a data, então cada uma diz, em `compatibleSince`, qual é a mais antiga cujos programas ainda aceita com o mesmo resultado. O manifesto `types.json` de um pacote usa o mesmo campo, e o gerenciador recusa a combinação incompatível; computação em GPU por uma interface de sistema já existente. A NPU só entra se houver uma interface pública estável.

**Aceito:** `max`, na especificação. **Recusado por `types prove`:** o mesmo contrato com `return a;`, com um exemplo de entrada que o quebra.

**Pronto quando** todos os [testes da versão 1.0](especificacao.md#testes-da-versão-10) passam, e um pacote mantido fora deste repositório, com dependência de outro, é publicado, instalado e atualizado sem mudar o compilador.

## Depois da versão 1.0

Com a 1.0 publicada, começa a fase de **frameworks nativos**, feitos em paralelo para ampliar o ecossistema. Eles são pacotes comuns, fora do compilador e sem acesso especial. Por isso a 1.0 precisa ter pacotes, versões e uma API estável. Quais frameworks e em que ordem fica para essa fase.

## Custo do teste de agentes

Nada até o fim do Types-3 depende deste gasto, exceto o próprio piloto. A decisão de gastar é do dono do projeto. As contas e as chaves também são criadas por ele.

Os preços são os publicados em 24 de dezembro de 2026, em dólares por milhão de tokens, para o modelo que seria escolhido hoje:

| Fabricante | Modelo | Entrada gravada em cache | Entrada lida do cache | Saída |
| --- | --- | --- | --- | --- |
| [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) | Claude Fable 5.2 | 10,00 | 0,20 | 40,00 |
| [OpenAI](https://developers.openai.com/api/docs/pricing) | GPT-6.3 Astra | 10,00 | 0,40 | 40,00 |
| [Google](https://aistudio.google.com/docs/pricing) | Gemini 4 Carbon | 5,00 | 0,20 | 20,00 |

O valor de gravação do Google já é o anunciado para 12 de janeiro de 2027; hoje é 4,00. A OpenAI não diz por escrito qual é o modelo mais capaz; o GPT-6.3 Astra é o primeiro e o mais caro da lista principal.

O que mais pesa é quanto cada agente trabalha, e isso ainda não foi medido. Por isso há três cenários, supostos por nós:

| Cenário | Por tentativa | Piloto, 240 tentativas | Teste completo, 3.600 tentativas |
| --- | --- | --- | --- |
| Baixo | 15 comandos, 10 mil tokens gerados | US$ 150 | US$ 2.200 |
| Médio | 30 comandos, 30 mil tokens gerados | US$ 430 | US$ 6.400 |
| Alto | 60 comandos, 150 mil tokens gerados, os limites do teste | US$ 2.100 | US$ 32.000 |

O cálculo relê toda a conversa do cache a cada comando e inclui os 8 mil tokens do guia de Types. Cada comando devolve 700, 1.000 ou 1.500 tokens, conforme o cenário. Não inclui impostos, câmbio nem tentativas repetidas por falha da API. O segundo piloto, de concorrência e rede, tem 120 tentativas e custa metade do primeiro: US$ 75, 215 ou 1.050. Cada piloto extra exigido pela regra de dificuldade custa o mesmo que o que ele repete. O teste roda em máquina própria ou da sessão, sem outro custo previsto.

Depois do piloto, o custo medido substitui estes cenários, antes de qualquer decisão sobre o teste completo.
