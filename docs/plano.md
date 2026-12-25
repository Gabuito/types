# Plano da linguagem completa

Este plano divide a [especificação 0.2](especificacao.md) em etapas pequenas depois do [Types-0](types-0.md). As três primeiras já estão na versão 0.3, e a próxima é o [Types-4](#types-4-desempenho). A ordem segue uma pergunta: o que falta para um agente escrever um programa útil? O objetivo final é o [teste de agentes](teste-de-agentes.md), cujas regras já estão fechadas. Há também um [marco do servidor HTTP](marco-http.md), com critério próprio.

## Etapas

| Etapa | Entrega | Pronto quando, em resumo |
| --- | --- | --- |
| [Types-1](types-1.md) | Texto, vetores que crescem, objetos, `null` e coletor | Dez programas comuns rodam, com tempo médio até o do Node |
| [Types-2](types-2.md) | Uniões, funções como valores, genéricos, `Map`, `Set` e erros com campos | O compilador é reescrito com tipos no lugar do vetor de números |
| [Types-3](types-3.md) | Módulos, `types test`, `types guide`, erros com correção, JSON e arquivos | O compilador é um projeto com módulos, um servidor HTTP de uma thread passa nos testes de segurança, e o piloto de agentes roda |
| [Types-4](#types-4-desempenho) | `struct`, `f32`, otimizador e troca de função ao vivo | Até 1,2 vez o tempo do `clang -O2` |
| [Types-5](#types-5-concorrência-e-rede) | Threads do sistema geridas pelo código, `async` e servidor HTTP com várias threads | Zero corrida de dados, e o [marco HTTP](marco-http.md) medido |
| **[Teste de agentes](teste-de-agentes.md)** | Resultado publicado | Types vence, pelas regras já fixadas |
| [Types-6](#types-6-conviver-com-o-que-existe) | C, `raw` com ponteiros, `https`, pacotes, `private` e `own` em campos | O SQLite é usado, um programa em C usa Types, e um pacote de fora é instalado |
| [Types-7](#types-7-fronteiras-com-o-typescript) | `unknown`, `any` no runner, `simd`, importação de TypeScript e troca de nome em todo o projeto | Um arquivo TS real é importado e um módulo roda no Node |
| [Types-8](#types-8-kernel) | `throws never` e perfil `kernel` | Um kernel mínimo sobrevive a toda falha injetada |
| [Types-9](#types-9-provas-e-versão-10) | Provas, até 1,1 vez o `clang -O2` e API estável | Os testes da versão 1.0 |

O teste de agentes vem depois do Types-5 porque suas tarefas usam módulos, threads e rede. Se Types empatar ou perder, as etapas seguintes esperam, e o trabalho volta para o que faltou.

## Regras para todas as etapas

1. **Texto antes do código.** Cada etapa tem um documento normativo, no nível de detalhe do `types-0.md`, escrito antes da implementação. O Types-1, o Types-2 e o Types-3 estão assim. As seções abaixo fixam o conteúdo, as decisões e o critério das demais.
2. **Nada quebra.** Um programa válido em uma etapa continua válido e com o mesmo resultado nas seguintes. As exceções são palavras novas reservadas e, até a versão 1.0, uma forma que passa a ser lida como no TypeScript ou um programa aceito por defeito do compilador, nos limites abaixo. Cada uma é listada no documento da etapa, e o programa afetado é sempre recusado com uma mensagem clara, nunca muda de sentido em silêncio.
   - **Aceito por defeito do compilador:** só se uma regra explícita, escrita no documento da etapa no commit da tag da versão que aceitou o programa, já pedia a recusa. Uma omissão não basta. O caso entra também em `breaking`, no `version.json`, com o acordo do coordenador, e só em uma versão 0.x nova, nunca em uma correção como a 0.2.1.
   - **Forma que repete outra:** só pelo [caminho único](especificacao.md#um-caminho-único), com a decisão do dono do projeto, a troca escrita no documento da etapa e a quebra em `breaking`. Só em uma versão 0.x nova. As primeiras estão no [Types-3](types-3.md#formas-que-saem).
3. **Nenhuma garantia diminui.** Memória, tipos e erros nunca ficam mais fracos para uma etapa passar.
4. **Sem atalhos silenciosos.** O que não está pronto é recusado com 3 ou 104. A etapa só termina sem nenhuma dessas respostas para recursos dela.
5. **Critério comum.** Além do critério próprio, valem em toda etapa: todos os testes anteriores passam no Linux e no Wine; o compilador compila a si mesmo com bytes idênticos; cada regra e cada código de erro novos têm teste de aceite e de recusa; e o gerador de programas sorteados cobre os recursos novos.
6. **Windows real e WSL.** São testados ao fim de cada etapa.
7. **Formas parecidas.** O documento de cada etapa traz uma tabela com cada recurso novo, as formas que já existem e fazem algo parecido, e a decisão: uma sai, ou as duas ficam, com um programa que só uma delas resolve. A etapa não termina sem essa tabela, e cada linha com uma recusa tem um teste. As tabelas abaixo já fixam as decisões do Types-4 ao Types-9. O documento da etapa pode acrescentar linhas; mudar uma decisão exige um motivo escrito.
8. **Reconstrução a partir da semente.** Cada versão do compilador só usa recursos que uma versão anterior da corrente já compila. O repositório registra cada elo dessa corrente, com o commit e o SHA-256 do binário, e um comando a refaz desde a semente até os mesmos bytes. Esse comando é testado ao fechar cada etapa. Sem isso, a confiança na autocompilação se perderia no primeiro recurso novo usado pelo compilador.

## Types-2: dados e abstração

As regras exatas, os exemplos e o critério de pronto estão em [`types-2.md`](types-2.md).

## Types-3: projetos e ferramentas

As regras e o critério estão em [`types-3.md`](types-3.md): módulos, `types.json`, `types test`, todos os erros de uma vez com correções, recursos de dono único, a biblioteca padrão, JSON, um servidor HTTP de uma thread, `types guide` e `types format`. O que ficou pendente está em [Como a etapa fecha](types-3.md#como-a-etapa-fecha). A função de resposta do servidor já tem a [forma final](types-3.md#preparada-para-o-types-5).

A [ordem](types-3.md#ordem) põe antes tudo de que o piloto de agentes precisa: módulos, erros com correção, arquivos, JSON, testes e o guia. O piloto ainda não rodou, porque não houve gasto com API aprovado: fica para antes do teste de agentes. `types query` e `types edit` não cumpriram a meta de tokens e saem na 0.4.0.

**Leitura de `f64`:** até a 0.2.x, ela segue o código do Wuffs, sob a Apache 2.0, e quem distribui um programa que a usa precisa levar uma cópia da licença. A partir da 0.3.0 ela é código próprio, feito a partir do algoritmo publicado, e [nenhum programa compilado exige aviso](../THIRD-PARTY.md#nos-programas-que-você-compila). O fast_float, a escolha anterior, diz conter uma parte adaptada do Wuffs, sem indicar qual, então não havia como separar o que só tem a licença Boost.

## Types-4: desempenho

**Antes de escrever o documento desta etapa:** o `readonly` no tipo dos objetos. O Types-1 deixa [três saídas](types-1.md#quem-pode-alterar-um-parâmetro) por onde uma função altera um argumento sem a marca. A direção:

- **`readonly Box` é escrito e vale até o fundo:** por aquele nome, nem o objeto nem o que ele alcança muda. O TypeScript só protege o primeiro nível, então a mensagem precisa dizer isso. Um `Box` serve onde se espera `readonly Box`, nunca o contrário.
- **Um parâmetro sem `ref` não vira `readonly` sozinho.** Senão, `adults(people: Person[]): Person[]`, que devolve elementos do que recebeu, deixaria de compilar. Escreva `readonly` quando a função devolve ou guarda o que recebeu e isso não pode mudar depois.
- **`readonly Person[]` continua como hoje:** o vetor não muda, e as pessoas podem mudar. Para protegê-las, `readonly (readonly Person)[]`. Mudar esse sentido quebraria programas que existem.
- **Fecha duas das três saídas:** a de outra função, porque `id<T>` devolve o mesmo `readonly Box` que recebeu, e a de dois nomes, porque um `Box[]` não aceita um `readonly Box`. **A terceira continua aberta:** em `sneak(ana, ref ana)`, o objeto muda pelo outro nome. Entre threads, quem protege é o `Shared`.
- **O compilador não deduz do corpo** que uma função devolve o próprio argumento. Mudar só o corpo passaria a quebrar outro arquivo, com a mesma assinatura. `function id(x: readonly Box): readonly Box` diz isso à vista.
- **Falta definir** como fica em um genérico, em uma união estreitada e no tipo de uma função. Em `struct` e `own`, é recusado. `copy` o tira.

**Regras**


- **`struct`:** objeto guardado por valor, dentro do vetor ou do objeto que o contém. Atribuir copia, e é o único caso em que `=` pode custar caro: `types build --costs` lista cada cópia acima de 64 bytes, e `ref` a evita. Só contém escalares, `f32`, vetores de tamanho fixo `[T; N]` e outros `struct`. Os campos ficam na ordem escrita, com o alinhamento de C.
- **Um `const` de `struct` não tem campo alterado:** `const body = bodies[i]; body.x += dx;` é `T0203`, porque mudaria só a cópia, e a mensagem mostra `bodies[i].x += dx`. Vale também para a variável de `for…of`, para o interior, como em `body.pos[0] = 1`, e para passá-lo com `ref`, como em `move(ref body)`. Com `let` é aceito, porque pede uma cópia de trabalho; ali, o engano ainda é possível.
- **`copy b`:** uma duplicata independente de um objeto, com as [regras abaixo](#copiar-um-objeto).
- **`own` e `ref`:** passam a aceitar `struct`, e `ref` aceita um escalar, como `ref u32`. O argumento pode ser uma variável local, um campo de `struct` local ou um elemento de `own T[]`, de `ref T[]` ou de `[T; N]`. Nunca um elemento de um `T[]` gerenciado: em `bump(ref a[0], ref a)`, um `push` mudaria o vetor de lugar, e o primeiro `ref` apontaria para memória antiga. Antes disso não faz falta: um cursor é um objeto de um campo, e dois resultados são um objeto. O que resta é o custo de alocar esse objeto em código crítico e o perfil `kernel`, que não tem objetos gerenciados. As regras de posse e empréstimo não mudam.
- **`fill` e `set` em `own T[]` e `[T; N]`:** o papel de `memset` e `memcpy`, com o tamanho conferido.
- **Otimizador:** alocação de registradores, expansão de funções, remoção de checagens provadas, movimento de código para fora de laços. Nunca muda um resultado, um defeito ou a posição dele.
- **`raw` com ponteiros, só para a biblioteca padrão:** as threads e a rede do Types-5 dependem dele. `ptr<T>` e o efeito `memory.raw` passam a existir, mas só nos arquivos de `std`; no programa, o compilador os recusa até o Types-6.
- **`types audit`:** lista cada trecho `raw`, com o motivo escrito ao lado, e o número de linhas de Assembly do runtime.
- **`types build --costs`:** mostra as alocações, checagens e liberações que o compilador inseriu.
- **Executável do Windows:** endereço sorteado a cada execução (ASLR, com as relocações) e a tabela `.pdata`, com que o sistema e os depuradores desenrolam a pilha. Um programa passa a poder declarar o próprio nome e a própria versão, que o Windows mostra; sem isso, não traz nenhum.
- **Um defeito mostra quem chamou,** e o executável tem símbolos nos dois sistemas. A primeira linha não muda. As seguintes trazem as chamadas, verdadeiras também para uma função que o otimizador expandiu, e com um limite de linhas para a recursão.
- **Leitura de arquivos:** `readText` deixa de ler para um vetor `own` e copiar tudo para a memória gerenciada.
- **Runner:** `types run --watch` verifica o arquivo inteiro a cada gravação e troca só as funções alteradas, todas de uma vez. Uma chamada em andamento termina com o código antigo. Se mudar uma assinatura, incluindo erros e efeitos, ou um tipo, nada é trocado e o comando avisa que é preciso reiniciar. O programa segue em outro processo, sem memória gravável e executável ao mesmo tempo.

### Desfazer e deixar o erro subir

Hoje uma genérica que chama uma função com `throws E` não pode estar em um `try` (`T0504`), porque o `catch` não teria como listar os erros. Um pacote não consegue escrever uma transação que se desfaz. Passa a ser aceito um `catch` que não olha o erro:

```ts
function transaction<T, E extends Error, F extends Effect>(ref db: Db, work: (ref db: Db) => T throws E uses F): T throws E uses F {
  const before = db.rows.length;
  try {
    return try work(ref db);
  } catch (e) {
    while (db.rows.length > before) { db.rows.pop(); }
    throw e;
  }
}
```

- Se um dos erros possíveis é um `E`, `e` só pode aparecer em `throw e;`, e todo caminho do `catch` termina nele. Assim nenhum erro desconhecido é engolido.
- O que o `catch` chama e pode lançar precisa do seu próprio `try`, com tratamento ali: só um erro sobe.
- Um defeito não passa por `catch`. No Types-5, em que ele pode encerrar só uma resposta, uma conexão emprestada de um grupo é um `own` da tarefa, então é fechada, e não volta ao grupo com uma transação aberta.
- Repetir a transação em um erro do próprio pacote, vindo por `E`, continua sem forma. Um `case` só com esse erro, e `throw e` no resto, pode ser aceito depois sem quebrar programa.
- O otimizador trata toda chamada a C, ou a uma função que ele não vê, como uma que pode alterar qualquer objeto gerenciado.

### Trocar dois lugares

`[a[i], a[j]] = [a[j], a[i]];` é como TypeScript troca dois elementos, e agentes a escrevem em quase toda ordenação. Hoje é `T0102`. Passa a ser aceita, só nesta forma:

- Dois lugares do mesmo tipo à esquerda, e os mesmos dois, cruzados, à direita. Qualquer outra desestruturação em uma atribuição continua recusada, com uma mensagem que mostra as duas atribuições.
- **Conta como duas atribuições,** uma a cada lugar, para tudo: `const`, `readonly`, parâmetro sem `ref`, os níveis de Types-1, laços, `try` e literais de função. O que se sabia dos dois sobre `null` e uniões é esquecido: depois de `[x, y] = [y, x]`, um `x` que tinha sido testado pode ser `null`.
- **Só a ordem é outra:** os dois lugares são achados uma só vez, e os índices conferidos, antes de gravar. Nada é alocado. Um índice fora do limite é um defeito com os dois lugares intactos.
- **Um lugar não pode depender do outro.** TypeScript acha o segundo depois de o primeiro mudar. Para o resultado ser sempre o mesmo, a troca é recusada se um dos lugares contém uma chamada, ou se, para achá-lo, se lê algo que a gravação do outro pode mudar. Isso se decide pelo tipo, porque dois nomes podem ser o mesmo objeto:
  - a mesma variável;
  - um campo de mesmo nome na mesma `interface` ou no mesmo `struct`. Em uma `interface` genérica, vale a declaração, e não o tipo já aplicado;
  - um elemento de um vetor, `T[]` ou `[T; N]`, com o mesmo tipo de elemento. Um tipo que é parâmetro de uma genérica conta como igual a qualquer outro;
  - gravar um `struct` conta como gravar tudo o que há dentro dele, e um parâmetro `ref` de escalar conta como qualquer lugar daquele tipo.

| Trecho | Resposta |
| --- | --- |
| `[a[i], a[j]]`, também com `i === j`; `[n.left, n.right]`; `[grid[y][i], grid[y][j]]`; `[h.items[0], h.items[h.count - 1]]` | Aceitos |
| `[i, a[i]]`, `[p.next, p.next.next]`, `[p.next, q.next.next]`, `[a[0], b[b[0]]]`, `[h.i, a[k.i]]` | Recusados |
| `[a[idx[i]], a[idx[j]]]`, com `a` e `idx` do mesmo tipo | Recusado, porque podem ser o mesmo vetor. A mensagem mostra `const x = idx[i];` antes |

- Se falta o `;` na linha de cima, `let x = y` seguido de `[a, b] = [b, a];` seria lido como `y[a, b]`. É recusado, e a mensagem sugere o `;`.
- Não há uma função `swap`: esta forma já diz tudo. Uma variável no meio continua possível.

### Ler ao lado de um `ref`

`fill(ref line, line.length)` é `T0415` desde Types-0, embora o valor seja copiado antes da chamada. Ao lado de um valor passado por `ref`, só continua recusado passar o mesmo valor à mesma chamada, consumi-lo, ou dar `ref` a ele em um operando avaliado depois. Assim, `resize(ref t, size(t))` também é aceito: a chamada de dentro só lê e termina antes. Um `string` nunca muda, e o que é gerenciado continua vivo.

**Um `struct` passado sem `ref` é um valor:** a função vê sempre uma cópia, feita na sua vez, mesmo em `f(ref p, p)`. O compilador só passa o endereço quando ninguém pode notar. Assim, a resposta não depende do tamanho do `struct`, e `use(o.inner.pos, grow(ref o))` não lê memória solta.

### Copiar um objeto

```ts
const a = b;                 // o mesmo objeto: mudar a.age muda b.age
const c = { ...b, age: 3 };  // objeto novo, mas c.tags e b.tags são o mesmo vetor
const d = copy b;            // nada em comum com b
```

- **Escrita:** `copy` só tem esse sentido antes de um nome, na mesma linha, como em `copy b`, `copy b.items` ou `copy load(x)`. Não é reservada. `copy(b)` chama uma função `copy` do programa e, se não há nenhuma, é erro. Hoje dois nomes seguidos são `T0102`, então nenhum programa aceito muda. No Types-7, `copy is u8`, com `is` seguido de um tipo, é a conferência de uma variável chamada `copy`; `copy is;` copia uma variável chamada `is`.
- **Precedência:** prende menos que `.`, `[i]`, `()` e `!`, e mais que os operadores de dois lados. `copy a!` copia `a!`, e `copy a ?? b` é `(copy a) ?? b`. `copy (a ?? b)` é uma chamada: a mensagem manda pôr `a ?? b` em uma `const` antes.
- **Tipo do resultado:** o de `b`, com `readonly T[]` virando `T[]`, porque ninguém mais tem a cópia. Só o nível de fora muda: `readonly (readonly u32[])[]` vira `(readonly u32[])[]`, e um campo mantém o tipo declarado. `T | null` é aceito, e `null` dá `null`.
- **Mantém os vínculos:** se dois campos levam ao mesmo objeto, na cópia levam ao mesmo objeto novo. Um ciclo vira um ciclo.
- **Uma cópia, um grafo:** isso só vale dentro de cada `copy`. Se `selected` é um dos `items`, `copy state` mantém o vínculo, e `{ items: copy state.items, selected: copy state.selected }` o perde, sem aviso. O vínculo com quem está fora também se perde: se `world.owner` está em outra lista, o dono na cópia é outro objeto, e `===` entre os dois é `false`.
- **Copia tudo, menos texto,** que nunca muda. Partes `readonly` também são copiadas, porque outro nome ainda pode alterá-las. `Map` e `Set` mantêm a ordem. O resultado tem níveis "sem limite", então pode ser alterado mesmo que `b` seja um parâmetro sem `ref`. Por isso, a mensagem de `T0203` só pode trazer `copy` como sugestão, nunca como correção automática: a alteração deixaria de chegar ao original.
- **Recusa ao compilar**, com o caminho do campo: funções, que levam variáveis capturadas, recursos e `own`. Um escalar, um `string` e um `struct` também são recusados, porque `=` já basta. No Types-5, um campo `Shared` continua o mesmo na cópia, porque nunca muda, e `Mutex`, `Atomic` e `Channel` são recusados.
- **Em uma genérica,** `T` precisa do limite predefinido `Copyable`, que aceita tudo o que se pode copiar e também escalares, `string` e `struct`. Como só há um limite por parâmetro, `T extends { id: u32 }` não permite `copy item`.
- **Não usa pilha** proporcional ao tamanho. Se falta memória, o código é 105, como em qualquer alocação.
- **Implementação:** o objeto antigo guarda no cabeçalho o endereço do novo, e o cabeçalho é restaurado no fim. No protótipo, uma tabela à parte levou de 1,4 a 1,8 vez esse tempo em objetos pequenos. Três cuidados:
  - Um objeto sem referências tem hoje a mesma marca de um `string` no cabeçalho. Os dois precisam ser distinguidos.
  - O que está fora da área gerenciada, como as constantes globais, não pode ser escrito. Para ele, uma tabela.
  - Se for preciso coletar no meio, os cabeçalhos são restaurados, a coleta roda, e a cópia recomeça uma vez. Na segunda tentativa não há coleta: a área só cresce, até o limite de memória.
- **Limites conhecidos:** se cada item aponta para o seu pedido, `copy order.items[0]` copia o pedido inteiro. O que é grande e nunca muda, como um catálogo, é duplicado a cada cópia. `types build --costs` lista os tipos que cada `copy` alcança. Em objetos pequenos sem vínculos, uma função à mão foi de 1,6 a 2,9 vezes mais rápida.

Se a etapa apertar, `copy` é o primeiro recurso a passar para o Types-5, sem mudar o desenho.

**Formas parecidas**

| Parecidas | Decisão | Motivo |
| --- | --- | --- |
| `copy b`, `{ ...b }` e uma função à mão | Ficam. `...` para trocar algo; `copy` para a duplicata | Em um jogo em que cada unidade aponta para o seu alvo, a função curta com `...` compila e deixa os alvos antigos. A certa precisa procurar cada alvo: com 40 mil unidades, levou 284 ms, contra 2,2 ms do protótipo de `copy` |
| `copy a` e `[...a]`, em uma lista de números | Ficam as duas, com o mesmo resultado nesse caso | `=` compartilha um vetor, então `copy` faz algo que `=` não faz, ao contrário do que ocorre com um número. Recusá-lo só quando os elementos são simples obrigaria a trocar a linha quando o tipo deles mudasse |
| `[a[i], a[j]] = [a[j], a[i]];` e uma variável no meio | Ficam as duas, e não há função `swap` | A primeira é a forma comum para trocar. Só ela troca dois campos `own`, no Types-6; a variável serve quando um lugar depende do outro |
| `struct` e `interface` | Ficam as duas. `interface` é o comum. `struct` é para dados só de números, em vetores grandes ou trocados com C | `=` compartilha uma `interface` e copia um `struct`. Um tipo com texto, vetor ou `null` só pode ser `interface`, e o compilador recusa o resto |
| `===` em `struct` | Não existe: `T0302`. Compare os campos | Em `interface`, `===` pergunta se é o mesmo objeto, e um `struct` não tem identidade |
| `struct` com e sem `layout c` | Só um `struct`, sempre com os bytes de C. `layout c` não existe | Duas ordens de campos seriam dois tipos com a mesma escrita. Quem quer menos espaço ordena os campos |
| `[T; N]`, `T[]` e `own T[]` | Ficam as três | Uma mora dentro de um `struct`, uma cresce, e uma é liberada à mão |
| `ref u32` e devolver um valor | Devolver é o comum. `ref` é para alterar o que já existe | `bump(ref counts[i])` altera um elemento no lugar. Se todo caminho escreve em um `ref` de escalar antes de o ler, a função é recusada: devolva |
| `types build --costs` e `types audit` | Ficam os dois | Um mostra o custo de um programa; o outro, os trechos em que é preciso confiar |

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
| `a === b`, com `a` e `b` de um `struct` | Um valor não tem identidade |
| `function zero(n: ref u32): void { n = 0; }` | Só escreve em `n`: devolva o valor |
| `const body = bodies[i]; body.x += dx;`, com `struct` | Mudaria só a cópia |
| `const body = bodies[i]; body.pos[0] = 1;`, com `pos: [f64; 3]` | O mesmo, no interior |
| `const body = bodies[i]; move(ref body);` | O mesmo, em outra função |
| `copy handler`, com uma função entre os campos | A cópia dividiria as variáveis capturadas |
| `struct A { name: string; }` | Referência gerenciada dentro de memória que pode ser `own` |
| Guardar um `ref Body` em um campo | O empréstimo termina com a chamada |
| `bump(ref a[0])`, com `a: u32[]` | O vetor gerenciado pode mudar de lugar |
| `ptr<T>` fora de `std` | Só no Types-6 |
| `copy (a ?? b)` | É uma chamada: ponha o valor em uma `const` antes |

**Pronto quando**

- Em uma coleção de 20 programas, fixada antes da otimização, a média geométrica do tempo é até 1,2 vez a do `clang -O2`, sem nenhum acima de 3 vezes. É o mesmo limite do teste de agentes, que vem logo depois do Types-5. Se a etapa terminar sem alcançar isso, a decisão sobre usar LLVM nos binários finais vai ao coordenador, com o custo: dois geradores e uma parte fora da reconstrução a partir da semente.
- Fibonacci fica igual ou melhor que o `clang -O0` no Windows real e no WSL.
- Alterar uma função em um projeto de 100 mil linhas a coloca em execução em até 100 ms.
- Um milhão de programas sorteados dão o mesmo resultado com e sem otimização.
- Em cem mil grafos sorteados, com ciclos, vínculos e coletas forçadas no meio, `copy` dá um grafo de mesma forma, sem nenhum objeto em comum com o antigo, que fica igual. A cópia de uma lista encadeada de 3 milhões de objetos não estoura a pilha.

## Types-5: concorrência e rede

**Antes de escrever o documento desta etapa**

- **Um erro lançado por thread.** Hoje, os campos de um erro a caminho do `catch` ficam em um lugar só para o processo inteiro (`D_THROWN`, no runtime). Com duas threads, uma receberia o erro da outra. Esse lugar passa a ser de cada thread. O teste: duas threads lançam e apanham, ao mesmo tempo e um milhão de vezes cada uma, erros com campos diferentes, com coletas no meio, e cada `catch` recebe exatamente o que a sua thread lançou. Tudo o mais que ainda é do processo inteiro, na lista do [README do compilador](../compiler/README.md), também precisa de uma decisão: de cada thread, trava ou operação atômica.
- **Esperar.** Um protótipo confere a regra de [uma só função para esperar](#uma-só-função-para-esperar) em um servidor que consulta outro, antes de o texto ser escrito. Ele inclui uma função que espera guardada em um valor, duas consultas ao mesmo tempo com um `Map` local, um pacote que recebe uma função que espera, como a de uma transação, sem exportar duas versões, e um grupo de threads que dura tanto quanto o servidor, em que o erro de um trabalho não derruba os outros e a resposta de `serve` consegue entregar trabalho ao grupo.
- **Quanto dá para ganhar.** O [servidor mínimo](marco-http.md#servidor-mínimo) do marco HTTP é medido.

**Regras**

- As da seção [Concorrência](especificacao.md#concorrência) da especificação: `scope`, `region`, `Shared<T>`, `Mutex<T>`, `Atomic<T>`, `Channel<T>`, coletor por thread, `async` e `await`. Um `string` que atravessa threads é copiado.
- **`Shared<T>`** só nasce de uma `region` ou de `new Shared(copy config)`, com o `copy` escrito ali. Essa forma copia o grafo **e os textos** direto para a área congelada: um texto criado pelo programa é da área de uma thread, e as outras não podem apontar para ele. No sentido contrário, `copy` do que está em um `Shared` usa a tabela à parte, porque duas threads não podem escrever no mesmo cabeçalho. Congelar um objeto que já existe não é aceito: em `const b = a; new Shared(a); b.age = 31`, o compilador não sabe que `b` é o mesmo objeto. Cada área mantém uma lista dos `Shared` que os seus objetos usam, conferida a cada coleta. Assim, um `Shared` guardado em um objeto que morreu também é solto.
- **`Mutex<T>`** só leva `string` copiado, `struct`, `own` e `Shared`, e **`Channel<T>`**, também escalares. Um `Mutex<Map<K, V>>` guardaria objetos criados nas áreas de threads diferentes, o que a regra 3 do coletor proíbe. O documento da etapa precisa dizer como se escreve um cache compartilhado, por exemplo com uma área própria para cada `Mutex`, em que tudo entra e sai por cópia.
- **Memória por pedido:** a falta de memória gerenciada encerra o processo. Um servidor precisa poder limitar a memória de cada pedido e recusar só ele. O coletor também devolve ao sistema a memória que sobrou depois de um pico.
- **Threads do sistema:** cada tarefa comum de `scope` roda em uma thread real do Linux ou do Windows. Não há laço de eventos único nem máquina virtual. `async` existe por cima disso, para esperar sem ocupar uma thread. Sem `threads`, cada tarefa comum tem a própria. Com `scope({ threads: 4 }, ...)`, no máximo quatro rodam ao mesmo tempo, e as outras esperam a vez.
- **Tarefas `async`:** `tasks.spawn(async () => { ... })` roda na thread de quem abriu o `scope` e alterna com as irmãs só nos `await`. Por isso pode capturar objetos gerenciados comuns, como um `Map` local, não conta em `threads` e não exige `thread.start`. O que ela leu antes de um `await` pode ter mudado depois dele.
- **Gestão pelo código:** nada é decidido às escondidas. `std/thread` oferece:

| Controle | Como |
| --- | --- |
| Criação e quantidade | `scope({ threads, stackSize, cores, priority }, (tasks) => { ... })`, todos opcionais, e `tasks.spawn(f)`. `cpuCount()` diz quantos núcleos o processo pode usar |
| Fixação em núcleos | `cores: [0, 1]`. Um núcleo que não existe lança `InvalidCores` |
| Prioridade | `"low"`, `"normal"` ou `"high"`. Se o sistema recusar, lança `PermissionDenied`, nunca ignora |
| Espera | `task.join()` devolve o resultado ou lança o erro da tarefa. `task.join({ timeout })` pode lançar `TimedOut` |
| Cancelamento | `task.cancel()` pede o fim. Toda espera da tarefa passa a lançar `Cancelled`, e um laço longo consulta `isCancelled()`. Nenhuma thread é morta à força |
| Encerramento | O fim do `scope` termina o que já foi aceito. `tasks.cancel()` cancela o resto. Nos dois casos, `scope` só volta quando todas as threads acabaram |
| Observação | `tasks.stats()` com threads, fila e tarefas concluídas |

- Criar uma thread exige o efeito `thread.start` e pode lançar `ThreadFailed`: os dois são de um `spawn` com função comum.
- **`Atomic.update(f)`** devolve o valor antigo. Sem trava, `f` pode rodar mais de uma vez, então não tem efeitos e não altera nenhuma variável de fora.
- `spawn` e `region` só aceitam um literal de função escrito ali ou uma função do programa. Um valor de função guardado em variável é recusado, porque o tipo dele não diz o que ele capturou.
- Uma função comum enviada a outra thread, ou passada a `region`, só captura `Shared`, `Mutex`, `Atomic`, `Channel`, escalares, `string` e `own` transferido. Um `own` com partes gerenciadas não atravessa, nem por captura nem em um `Mutex` ou `Channel`: a referência apontaria para a área da primeira thread.
- **Nenhuma alteração por outra referência entre threads.** No Types-1, a falta da marca `ref` não promete que um objeto fique igual, porque ele pode ser alterado por outro caminho. Isso não pode valer entre threads: um objeto alcançável por duas delas é imutável por inteiro ou só é acessado com a proteção de `Mutex`, `Atomic` ou `Channel`, e o compilador recusa o resto. O que está dentro de um `Mutex` não pode sair dele por uma referência guardada.
- Um erro em uma tarefa cancela as irmãs e sobe pelo `scope`. O cancelamento só acontece em pontos de espera.
- **Servidor HTTP com várias threads:** `serveThreads`, com os parâmetros de [`serve`](types-3.md#a-função-de-resposta) mais `threads` e `cores`. A resposta é uma função, comum ou `async`, que só captura o que atravessa threads. `serve` continua com uma thread e passa a aceitar também uma resposta `async`. Cada thread aceita e atende as próprias conexões, com a sua área gerenciada, e o encerramento termina as respostas em andamento.
- **Uma trava que um defeito deixou para trás.** Quando um defeito encerra só uma resposta, o `Mutex` que ela tinha recusa o uso, porque o dado pode estar pela metade. O documento da etapa precisa de um modo escrito de reassumi-lo, consertar o dado e liberá-lo. Senão, um pedido ruim inutiliza um banco dentro do processo até reiniciar. Travar de novo na mesma thread é um defeito, nunca uma espera sem fim.
- **Desfazer depois de `task.cancel()`:** toda espera continua lançando `Cancelled`, também no `catch`, e não há prazo extra. Quem tem algo aberto do outro lado da rede solta a conexão, e o outro lado desfaz.
- **Corpo em partes.** Um arquivo grande, um proxy e a resposta de um modelo de linguagem não cabem em um `string`. O documento da etapa decide como `Request` e `Response` levam um corpo que chega ou sai aos poucos, e como uma resposta fica com a conexão, para WebSocket. Tem de ser a mesma função de resposta: um segundo jeito de responder é recusado.
- **Um defeito em uma resposta** hoje derrubaria o servidor inteiro, porque encerra o processo. O documento do Types-5 precisa resolver isso sem deixar memória em estado inválido e sem derrubar as outras conexões. Reiniciar o processo não serve, porque derruba todas e contraria as 24 horas sem queda do marco. A proposta é encerrar só a resposta: o que ela criou fica para o coletor, os `own` dela são liberados, e uma trava que ela segurava passa a recusar o uso, em vez de liberar dados pela metade.
- TLS usa uma biblioteca C já auditada e, por isso, fica para o Types-6.

### Uma só função para esperar

`std` não tem uma versão `async` ao lado de cada função que espera. A mesma função serve nos dois lugares, e `await` marca a espera, como `try` marca o erro:

```ts
function load(url: string): string throws NetFailed | InvalidResponse uses net.connect {
  return (try sendRequest({ url })).body;            // espera e ocupa a thread
}

async function loadAsync(url: string): Promise<string> throws NetFailed | InvalidResponse uses net.connect {
  return (try await sendRequest({ url })).body;      // espera e deixa a thread livre
}
```

- Em uma função `async`, uma chamada que pode esperar exige `await`: é ali, e só ali, que ela para e outra tarefa anda. Fora dela, `await` é recusado. Vale também para `scope`, que espera pelas tarefas: `try await scope(...)` em uma função `async`, `try scope(...)` em uma comum.
- **Poder esperar é uma propriedade da função, deduzida pelo compilador.** Pode esperar quem chama algo que pode. Em `std`, cada função diz se pode, como `sendRequest`, `connection.read`, `connection.write`, `listener.accept`, `sleep`, `run`, `readInput`, `task.join` e as de `Channel` e `Mutex`. Uma lista de efeitos não serviria: `connection.read` não tem nenhum, e é a espera mais longa de um servidor. A leitura de um arquivo conta como curta.
- **Nada fica escondido.** `types signatures` marca as funções que podem esperar, `types build --costs`, cada chamada, e o tipo de uma função guardada em um valor também o diz. O protótipo escolhe como isso se escreve no tipo, e o que vale para um valor de etapas anteriores, sem essa marca, chamado em uma função `async`. Nenhum programa antigo pode ser recusado. O custo não é o mesmo: a primeira forma ocupa uma thread, e a segunda guarda as variáveis da função enquanto espera.
- Uma função `async` não chama uma função comum do programa que pode esperar, porque ela prenderia a thread sem que isso se visse. A mensagem diz para torná-la `async`.
- `Promise<T>` só aparece como retorno de uma função `async`. Não é um valor que se guarda, então não há `then`, `Promise.all` nem uma espera esquecida. Duas coisas ao mesmo tempo são duas tarefas de um `scope`.
- Qual escrever: uma função comum, a não ser que muitas esperas aconteçam ao mesmo tempo.

**Formas parecidas**

| Parecidas | Decisão | Motivo |
| --- | --- | --- |
| Função comum e `async` em `std` | Uma só, com `await` onde a função é `async` | Duas repetiriam a biblioteca inteira |
| `Promise.all`, `then` e `scope` | Só `scope` | É a única em que nenhuma tarefa sobrevive ao dono |
| `ThreadPool` e `scope` | Só `scope`, com `threads` | Os dois limitam threads, enfileiram e esperam o fim. `tasks` pode ser passado com `ref` a outra função |
| Opções de thread em `spawn` e em `scope` | Só em `scope` | Com threads reaproveitadas, a opção de uma tarefa não teria a quem se aplicar. Núcleos diferentes são dois `scope`, um dentro do outro |
| `serve`, `serveAsync` e `serveThreads` | `serve` e `serveThreads` | As duas que ficam diferem no que a resposta pode capturar. `serveAsync` é `serve` com uma resposta `async` |
| `Mutex<u64>` e `Atomic<u64>` | Um escalar só em `Atomic`, que ganha `update(f)` para qualquer conta, com `f` sem efeitos. `Mutex` de um escalar é recusado | Sem trava, nenhuma tarefa espera por outra |
| `Atomic`, `Mutex`, `Channel` e o resultado da tarefa | Ficam. O resultado, com `join`, é o comum; `Channel`, para uma sequência; `Mutex` e `Atomic`, para um estado que várias alteram | Cada um resolve um programa que os outros não resolvem |
| `region` e `new Shared(copy b)` | Ficam os dois | `region` cria sem copiar; a cópia serve para o que já existe |
| `seconds(5)` e `5000` | Só o número, em milissegundos | É a regra de [`std`](types-3.md#7-biblioteca-padrão) |

**Aceito:** `parallelSum`, na especificação, e:

```ts
try scope({ threads: 2, cores: [0, 1], priority: "normal" }, (tasks) => {
  const task = try tasks.spawn(() => countPrimes(1000000));
  print(try task.join({ timeout: 5000 }));
});
```

**Recusado**

| Trecho | Motivo |
| --- | --- |
| `total.update((x) => { count++; return x + 1; })` | A função pode rodar mais de uma vez |
| `echo(ref connection)` em uma função `async`, com `echo` comum | `echo` chama `connection.read`, que pode esperar |
| `tasks.spawn(() => { list.push(1); })`, com `list` de fora | Objeto gerenciado comum não atravessa threads |
| `tasks.spawn(f)`, com `f` em uma variável | Ninguém sabe o que `f` capturou |
| `new Shared(a)`, com `a` já usado por outro nome | Só `region` ou `new Shared(copy a)` criam um `Shared` |
| `new Mutex<Map<string, u32>>(...)` | Um objeto gerenciado teria partes em áreas diferentes |
| Guardar fora do `Mutex` uma referência ao que ele protege | O objeto seria alterado sem a trava |
| Alterar um objeto depois de colocá-lo em um `Shared` | Outra thread pode estar lendo |
| Usar um `own` depois de enviá-lo | A posse mudou de thread |
| Guardar uma tarefa fora do seu `scope` | A tarefa sobreviveria ao dono |
| `await` com um `Mutex` travado | Bloquearia as demais tarefas |
| `new Mutex<u32>(0)` | Um escalar vai em `Atomic` |
| `const p = loadAsync(url);`, sem `await` | A tarefa ficaria sem dono. Use `scope` |
| `sendRequest(options)` sem `await`, em uma função `async` | Prenderia a thread |
| `priority: "max"` | Fora dos valores aceitos |

**Pronto quando**

- Em 100 programas com corrida de dados, traduzidos de defeitos conhecidos em C, nenhum compila.
- A biblioteca de concorrência, cuja parte interna é `raw`, passa por 24 horas de execução com trocas de thread sorteadas, sem defeito.
- Cada linha da tabela de gestão tem teste no Linux e no Windows que confere o efeito no sistema: número de threads, núcleos permitidos, prioridade e nenhuma thread viva depois do encerramento.
- O [marco HTTP](marco-http.md) é medido por inteiro, e o resultado, publicado. Se ele não for cumprido, a etapa continua aberta até que seja, ou até o dono do projeto decidir outra coisa.
- A soma paralela com 4 threads é pelo menos 3 vezes mais rápida que com uma, em uma máquina com 4 núcleos livres.

## Types-6: conviver com o que existe

Um programa útil fala com uma API `https`, usa uma biblioteca C e reaproveita o código de outra pessoa. Esta etapa vem antes da importação de TypeScript por isso.

### `private` em um campo

```ts
// account.ty
export interface Account {
  readonly owner: string;
  private balance: u64;
}

export function openAccount(owner: string): Account {
  return { owner, balance: 0 };
}

export function deposit(ref account: Account, amount: u64): void {
  account.balance += amount;
}
```

- **No módulo que declara a interface,** é um campo comum, também em uma função genérica com `T extends { balance: u64 }`.
- **Fora dele,** é recusado tudo o que lê, escreve ou supõe o campo: `account.balance`, um literal de `Account`, `{ ...account }`, desestruturar o campo, cumprir com ele o limite de um genérico, e `parseJson` ou `stringifyJson` de um tipo que o contém. A mensagem mostra as funções exportadas daquele módulo que recebem ou devolvem `Account`.
- **`copy` também é recusado fora,** se o tipo tem ou alcança um campo `private` de outro módulo: um cupom com `private used: boolean` poderia ser usado duas vezes. Quem quer permitir exporta uma função que copia.
- **Continuam aceitos fora:** passar, guardar, `===` e `assertEqual`, cuja mensagem não mostra o valor desses campos.
- **Uma genérica de outro módulo** não vê o campo, mesmo chamada de dentro de `account.ty`: o limite só é cumprido por ele se a função também é do módulo.
- **Recusado onde não faz nada ou não protege:** em uma `interface` sem `export`, e em um `struct`, que `=` copia em qualquer lugar.
- **O que é quebra em um pacote:** acrescentar o primeiro campo `private`, porque literais, `...`, `copy` e JSON deixam de compilar fora; e passar um campo a `own`, porque o tipo inteiro muda. Trocar ou acrescentar outro campo `private` não é, a não ser que mude o que o tipo permite: uma função ou um `Mutex` impede `copy` e a passagem entre threads.
- `private` não é reservada: só tem esse sentido antes do nome de um campo, e `private: u32;` é um campo comum. Em uma união, o campo que separa os casos não pode ser `private`.

**Não há classes.** Uma ação é sempre uma função, e os métodos são só dos tipos da linguagem e de `std`. Com classes, `total(order)` e `order.total()` fariam o mesmo, e nenhuma regra que tentamos impedia os dois. Dados com regra são uma `interface` com `private`; formas conhecidas de um serviço, uma união; formas vindas de outros módulos, uma `interface` com funções nos campos. Esta última tem um preço: `sink.write(x)` altera o que a função capturou sem marca na chamada, e o valor não aceita `copy`, JSON nem outra thread. Por isso só é o caminho quando os casos não são conhecidos. `class X extends Error` continua sendo como se declara um erro. A decisão só é reaberta com um programa que nenhuma dessas formas resolva, ou se os agentes falharem por insistir em `class` nos ensaios.

### `own` em um campo

```ts
export interface Tensor {
  private data: own f32[];
  readonly shape: usize[];
}
```

Esta é a direção, não a norma. Um modelo das regras rodou com um milhão de programas sorteados, sem falha, com partes gerenciadas, como `shape`, e genéricos. Elas só viram norma depois de revisadas, junto com a regra de liberação dos [valores de C](#c-e-memória-bruta).

- **O todo é `own`:** só existe em uma variável `own` ou em um parâmetro `own` ou `ref`, com as regras de posse que já existem. Ele não contém a si mesmo, direta ou indiretamente.
- **Nunca se consome só um campo.** `free(t.data)` e `const d = t.data;` são recusados. `const { data, shape } = t;` consome `t` e dá um dono a cada parte; a que não foi citada é solta ali. Se uma parte é um recurso de C, todas as partes `own` precisam ser citadas, porque soltar só uma pode deixar outra apontando para ela. Cada campo aparece uma vez, e `{ ...t }` é recusado.
- **Trocar um campo** avalia o valor novo, solta o que está no campo naquele momento e guarda o novo. Se o valor novo lança, o antigo continua inteiro.
- **Uma regra para emprestar:** um operando que é um lugar, como uma variável, um campo ou um elemento, continua em uso até a operação terminar, e nenhum outro operando pode soltar nem trocar o que está em uso. Senão, é `T0415`.
  - **Só para o que tem dono:** vale para um lugar que começa em uma variável ou parâmetro `own`, ou emprestado dele. Objetos e vetores gerenciados não entram, porque o coletor os mantém. Nenhum programa aceito hoje passa a ser recusado.
  - **O que fica em uso** é o que contém a última parte do lugar: o vetor em `t.data[0]`, o objeto `o.inner` em `o.inner.count`, e a variável em `t.count`. O que é passado por `ref`, ou é o objeto de um método, fica em uso ele mesmo.
  - Ela se apoia em uma garantia: **quem recebe um `ref` troca o que está dentro do valor, nunca o próprio valor.** Por isso `t.count = next(ref t);` é aceito, e `t.data[0] = grow(ref t);` e `o.inner.count += grow(ref o);` são recusados: `grow` pode trocar o vetor ou o objeto que recebe a gravação.
  - Só ler nunca é recusado, como em `push(ref list, list.count)`: o valor é copiado antes.
  - Um índice não separa dois lugares: `f(ref t.data[i], ref t.data[j])` é recusado, e `f(ref t.a, ref t.b)`, aceito.
- **Partes gerenciadas** e escalares são copiados como em todo programa. `const s = t.shape;` não consome `t`.
- **Genéricos:** `interface Buffer<T extends Numeric> { data: own T[]; }` é aceito. Um argumento de tipo continua sem poder ser `own`.
- **Ordem:** os campos são soltos na ordem inversa da declaração. Um campo `private` só é trocado ou desmontado no módulo da `interface`. Um campo cujo tipo veio de `types bind` precisa ser `private`: em um par como um modelo e o contexto que o usa, trocar só o modelo deixaria o contexto apontando para memória solta. Dentro do módulo, o cuidado é de quem o escreve, e `types audit` o lista.
- **O que precisa ser fechado,** como um `FileWriter`, passa a exigência para o todo. Soltá-lo sem fechar é `T0420`, também em uma troca, com as mesmas exceções de hoje quando um erro sai da função.
- **Trocar dois campos entre si:** `[g.front, g.back] = [g.back, g.front];`, a forma do [Types-4](#trocar-dois-lugares), também por `ref`. Aqui os dois lugares são campos `own` do mesmo tipo, e nenhum contém o outro. Nada é solto. Uma variável ou um parâmetro `own` inteiro não pode ser trocado, porque quebraria a garantia acima. Trocar só o recurso de C de um par deixa cada contexto com o modelo do outro: é cuidado do módulo, e `types audit` lista a troca quando a `interface` tem mais de uma parte `own`.
- **Em um parâmetro:** `g: ref Grid`, `g: ref readonly Grid` ou `g: own Grid`, como nos recursos de hoje. `g: Grid` e `ref g: Grid` são `T0302`, com a forma certa na mensagem.
- **Consumir um campo de um `ref`:** `t.data = shrink(t.data)`, com `shrink` consumindo o vetor, é recusado. O módulo que vê o campo troca antes por um vazio:

```ts
const hold: own Hold = { data: try alloc<f32>(0) };
[hold.data, t.data] = [t.data, hold.data];
const { data } = hold;
t.data = try shrink(data);   // se lança, t.data é um vetor vazio, e válido
```

O compilador repete os sorteios do modelo antes de a etapa fechar.

### Consultar e alterar uma função

`types query` e `types edit` saem na 0.4.0, porque custaram mais tokens que `grep` com a leitura do trecho ([medida](types-3.md#como-a-etapa-fecha)). Podem voltar nesta etapa, com uma forma nova, e só se ela cumprir a mesma meta, medida antes de a versão ser publicada: no máximo metade dos tokens, nas 20 mudanças. A causa indica por onde começar: `edit` pedia a declaração inteira de volta para mudar uma linha.

### C e memória bruta

- `raw` com ponteiros, que `std` já usa desde o Types-4, passa a valer em qualquer programa. Dentro dele, `ptr<T>` tem leitura, escrita e aritmética. Uma função que contém `raw` declara o efeito `memory.raw`, e quem a envolve em uma interface segura diz por quê em um comentário obrigatório, listado por `types audit`.
- `export "C"`, `types bind` e biblioteca dinâmica nos dois sistemas. Todo `struct` já tem os bytes de C desde o Types-4.
- **Quem libera um valor de C:** o `types.json` diz, para cada tipo opaco, a função que o libera (`free`), as que entregam um dono (`returns`) e os parâmetros que o consomem (`takes`). `types bind` gera então um tipo `own`. O que não está em `returns` devolve um `ptr<T>`, e um `NULL` vira um erro. Só a função que libera não bastaria: uma biblioteca pode passar a ser dona do que recebe. Um `takes` esquecido causa soltura dupla e não pode ser descoberto, então `types audit` lista essas declarações junto com o `raw`. Se ela pode falhar, o tipo precisa ser fechado à mão, como um `FileWriter`. Sem essa linha, o valor é só um `ptr<T>`, dentro de `raw`.
- Uma função C sempre é `raw`. Um erro de Types não atravessa C: vira código de retorno.
- **C que chama Types,** como uma janela ou uma placa de som, é direção, sem protótipo:
  - C guarda um número, nunca o endereço de um objeto, que o coletor não veria. `std` troca o objeto pelo número e o devolve. O número é um `own`: quem o solta diz que C não chamará mais.
  - Um número solto, ou usado em uma thread que não é a do objeto, é um defeito. Uma thread criada por C ganha uma área gerenciada própria, e só alcança o que já atravessa threads.
  - C pode chamar de volta enquanto Types o chama, e o Windows faz isso todo o tempo. Por isso o número leva a um objeto gerenciado comum, sem `own` dentro: dois caminhos até ele são seguros, como em qualquer programa. Marcar o objeto como em uso encerraria programas corretos. Um `own` de que a chamada precisa, como o que desenha a janela, fica em um `Mutex`.
  - Um defeito dentro da chamada encerra o processo, também em um servidor que encerraria só uma resposta: pular o código de C deixaria travas e memória dele pela metade.
- **Soltar um `own` não roda código do programa,** nem quando um pacote o criou. Desfazer algo, como uma transação, pode falhar e tem efeitos, e nada disso apareceria no `}`. O pacote recebe a função que faz o trabalho e o desfaz no [`catch`](#desfazer-e-deixar-o-erro-subir).

### TLS e pacotes

- **TLS:** `sendRequest` aceita `https`. O servidor escolhe o certificado pelo nome que o cliente pede, e um só certificado é o caso comum da mesma forma, não outra opção. Usa uma biblioteca C já auditada. A verificação do certificado e do nome não pode ser desligada por uma opção.
- **Pacotes, o mínimo:** uma pasta ou um endereço com o hash do conteúdo, escritos em `types.json`. Não há servidor de registro nem scripts de instalação. Cada pacote declara os seus efeitos, e uma atualização que exige um novo precisa ser aceita por uma pessoa.

**Formas parecidas**

| Parecidas | Decisão | Motivo |
| --- | --- | --- |
| `class` e `interface` com `private` | Só a `interface` | A classe traria um segundo modo de escrever cada ação |
| `private` e uma função guardada em um campo | Ficam os dois | Um esconde um dado; a outra deixa outro módulo acrescentar formas |
| União e `interface` com funções nos campos | União quando todos os casos são conhecidos | O `switch` confere todos os casos, o que uma `interface` aberta não pode |
| `p.read()`, `p[0]` e `*p` | Só `read`, `write` e `add` | Um acesso sem checagem nunca se parece com o de um vetor, que é conferido |
| Bloco `raw` e função `raw x64` | Ficam os dois | Um usa ponteiros; o outro, instruções da CPU que a linguagem não tem |
| `alloc` e `malloc` de C | `alloc` para o programa. `malloc` só para o que C vai liberar | Cada memória é liberada por quem a criou |
| Declaração de C à mão e `types bind` | Só `types bind`, que gera o arquivo | Uma declaração à mão pode discordar do `.h` sem aviso |
| `export` e `export "C"` | Ficam os dois | Só o segundo tem a forma de chamada de C, e recusa tipos que C não tem |
| `types.json` e um arquivo de pacote | Só `types.json` | O projeto e o pacote são a mesma pasta |

**Aceito:** `Account`, acima, e `raw { const first = p.read(); }`, com `p: ptr<u32>`.

**Recusado**

| Trecho | Motivo |
| --- | --- |
| `account.balance = 999;` e `copy account`, em outro módulo | O campo é `private` |
| `interface Point { private x: f64; }`, sem `export` | Ninguém de fora o veria |
| `t.data[0] = try grow(ref t);`, com `t` um `Tensor` | `grow` pode trocar o vetor antes da gravação |
| `const a: Account = { owner: "Ana", balance: 5 };`, em outro módulo | O mesmo: use `openAccount` |
| `o.inner.count += grow(ref o);`, com `inner` um campo `own` | `grow` pode trocar `o.inner` antes da gravação |
| `free(tensor.data);` | Consumiria só uma parte |
| `interface Node { next: own Node; }` | Tamanho infinito |
| `p.read()` fora de `raw` | Acesso sem checagem |
| Um `ref` gerenciado passado a C que o guarde | O coletor pode liberar o objeto |
| `class Account { ... }` | Use uma `interface` e funções |

**Pronto quando**

- O SQLite é usado por Types, por meio de `types bind`, com a mesma saída da versão em C em mil consultas.
- Uma biblioteca escrita em Types é chamada por um programa em C, no Linux e no Windows.
- O layout de mil `struct` sorteados é idêntico ao do `clang` nos dois sistemas.
- `sendRequest` lê uma página `https` nos dois sistemas e recusa um certificado vencido, de outro nome ou de uma autoridade desconhecida.
- Um pacote mantido fora deste repositório, com dependência de outro, é instalado e atualizado sem mudar o compilador. Um conteúdo diferente do hash é recusado.
- Cada uso recusado de um campo `private` tem um teste em dois módulos, e um programa sorteado aceito com `private` dá o mesmo resultado sem a palavra.

## Types-7: fronteiras com o TypeScript

**Regras**

- **`unknown`:** só recebe dados externos e precisa ser verificado com `is` na mesma função. `x is T` confere a estrutura inteira.
- **`as` para tipos** não existe, e a mensagem diz o que escrever: `u32(x)` converte um número, e `x is T` confere um tipo.
- **`any`:** só no runner, com checagem em cada uso. `types build` o recusa.
- **Alteração por símbolo em todo o projeto:** renomear e mudar uma assinatura com todos os usos, em um só comando. Ela não depende de [`types query` e `types edit`](#consultar-e-alterar-uma-função), que saem na 0.4.0: a base é a conferência do projeto inteiro, que já sabe onde cada nome é usado, a mesma de `types check --fix`. Se eles voltarem no Types-6, é o mesmo comando.
- **`types import`, `types build --node` e `types lsp`,** como na especificação. `types import` converte uma classe sem herança em uma `interface` e funções, e explica as outras.
- **`simd<T, N>`:** operações portáteis, com o mesmo resultado em qualquer CPU. Passa para o Types-4 só se a coleção de 20 programas precisar dele para chegar a 1,2 vez o C.

**Formas parecidas**

| Parecidas | Decisão | Motivo |
| --- | --- | --- |
| `as`, `is` e a conversão `u32(x)` | `is` e a conversão | Tudo o que um `as` conferido faz se escreve com `is`, e quem lê vê o que acontece quando falha |
| `unknown` e `JsonValue` | `JsonValue` para JSON. `unknown` só para o que chega do JavaScript, em um módulo para o Node | `parseJson<T>` já confere a estrutura e diz onde está o erro |
| `any` e `unknown` | Ficam | `any` só existe no runner, para rascunho |
| Alterar uma função e alterar um símbolo em todo o projeto | Um só comando, se os dois existirem | Trocar um nome em todo o projeto é uma edição como as outras |
| `simd`, `raw x64` e o laço comum | O laço é o comum, `simd` diz os elementos juntos, e `raw x64` fica para a instrução que `simd` não tem | O laço vetorizado sozinho é um trabalho do otimizador, não outra escrita |

**Aceito:** `readAge`, na especificação.

**Recusado**

| Trecho | Motivo |
| --- | --- |
| `function f(x: unknown): unknown { return x; }` | `unknown` sai sem verificação |
| `types build` com um `any` no programa | `any` só existe no runner |
| `value as u32` | Use `u32(value)` ou `value is u32` |

**Pronto quando**

- De 50 arquivos TypeScript públicos sem dependências, escolhidos por regra escrita antes, `types import` converte pelo menos 30 com os testes originais passando, e explica cada linha dos demais que não converteu.
- Um projeto Node existente troca um módulo pelo de Types e passa nos próprios testes.
- `types lsp` responde em até 100 ms em um projeto de 100 mil linhas.

## Types-8: kernel

**Regras**

- **`core` e `mem`:** as partes da biblioteca que funcionam sem sistema operacional e sem coletor, com texto, listas e mapas sobre um alocador. As listas e os mapas são `own T[]` que cresce e `own Map<K, V>`, com os mesmos métodos dos gerenciados, e não tipos novos.
- Um `own T[]` que cresce muda uma regra do Types-6: `push(ref a, x)` troca o bloco do próprio vetor, então `a[0] = push(ref a, x);` gravaria no antigo. Para esse tipo, dar `ref` ao vetor que contém o lugar em uso é recusado.
- `throws never`: o compilador prova que nenhuma checagem falha, ou recusa. O `checked`, do Types-1, transforma o defeito em erro declarado.
- Perfil `kernel`, com alocador explícito, `Mmio<T>`, os efeitos `time.sleep` e `cpu.interrupt`, `Mutex<T, nível>` e pilha limitada: recursão não compila sem profundidade máxima.

**Aceito:** `if (b === 0) { return 0; } return a / b;`, com `u32`, em uma função `throws never`. **Recusado:** a mesma divisão sem o teste; `[]` gerenciado no perfil `kernel`; alocação que espera em uma função com `uses cpu.interrupt`.

**Formas parecidas**

| Parecidas | Decisão | Motivo |
| --- | --- | --- |
| `Map` gerenciado e o de `mem` | O mesmo tipo, com `own` quando não há coletor | Quem aprendeu um sabe usar o outro, e a palavra `own` diz quem libera |
| `alloc` com e sem alocador | Sem, no perfil `app`; com, no perfil `kernel` | Em cada perfil só uma compila |
| `throws never` e uma função sem `throws` | Ficam as duas | A segunda ainda pode parar por um defeito |
| `checked` e `throws never` | Ficam os dois | `checked` transforma o defeito em erro; `throws never` prova que não há nenhum |
| `Mmio<T>` e `ptr<T>` | Dispositivo só com `Mmio<T>`, memória com `ptr<T>` | O otimizador pode juntar duas leituras de memória, nunca duas de um dispositivo |
| `Mutex<T>` e `Mutex<T, nível>` | O mesmo tipo. O nível é obrigatório no perfil `kernel` e recusado no `app` | Em cada perfil só uma compila |

**Protótipo de GPU:** depois do `throws never`, porque uma GPU não tem como parar por um defeito, um protótipo gera SPIR-V a partir de uma função de Types. Nada é prometido antes do resultado dele.

**Pronto quando** um kernel mínimo inicia no QEMU, com memória, interrupções, temporizador e um driver de disco virtio, e continua funcionando com uma falha injetada em cada alocação e em cada leitura do disco.

## Types-9: provas e versão 1.0

**Regras:** `requires`, `ensures`, `invariant`, `decreases` e `types prove`; vetorização; o programa tipado em formato binário, para troca entre ferramentas, que quem recebe verifica de novo; publicação de pacotes, sobre o mínimo do Types-6; API pública estável. A partir da 1.0 as versões seguem a data, então cada uma diz, em `compatibleSince`, qual é a mais antiga cujos programas ainda aceita com o mesmo resultado. O manifesto `types.json` de um pacote usa o mesmo campo, e o gerenciador recusa a combinação incompatível; computação em GPU por uma interface de sistema já existente, se o protótipo do Types-8 mostrar que cabe. A NPU só entra se houver uma interface pública estável.

**Aceito:** `max`, na especificação. **Recusado por `types prove`:** o mesmo contrato com `return a;`, com um exemplo de entrada que o quebra.

**Formas parecidas**

| Parecidas | Decisão | Motivo |
| --- | --- | --- |
| `requires`, `assert` e `throws` | `requires` para o que quem chama deve garantir, `throws` para o que vem de fora, `assert` para o que a própria função afirma, em um teste ou no meio do corpo | Cada um tem um culpado diferente: quem chama, o mundo ou a própria função |
| `ensures` e um teste | Ficam os dois | A prova vale para toda entrada, e o teste mostra um caso e pode usar arquivos e rede |
| `types pack` e o formato binário | Ficam os dois | O texto é para um modelo de linguagem, e o binário, só entre ferramentas |
| `compatibleSince` e a comparação de assinaturas | Ficam os dois | Um é declarado, e a outra confere se a declaração é verdadeira |
| GPU com linguagem própria e `struct` com funções de Types | Só a segunda, se o protótipo a confirmar | O mesmo laço é testado na CPU antes de ir para a GPU |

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
