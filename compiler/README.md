# Compilador da Types

Um compilador completo de [Types-3](../docs/types-3.md), com as partes do [Types-4](../docs/types-4.md) que ele lista como prontas, escrito na própria Types: a linguagem, os comandos e a biblioteca `std` da versão em [`version.json`](../version.json). Para usar a linguagem, sem construir nada, comece pelo [README](../README.md#install). Ele gera os arquivos ELF e PE direto, sem montador nem ligador, e compila a si mesmo.

```
bash compiler/build.sh      # precisa do NASM e do histórico do Git; gera build/linux-x64/types e build/windows-x64/types.exe
build/linux-x64/types run programa.ty
build/linux-x64/types check programa.ty --fix   # aplica as correções que não são só sugestões
compiler/test.sh            # testes próprios, alguns minutos
```

## Como é construído

1. O NASM monta a semente, um compilador de [Types-0](../docs/types-0.md) em Assembly que só roda no Linux.
2. `chain.sh` refaz, do primeiro ao último, os compiladores registrados em `chain.txt`: a semente compila o primeiro, e cada um compila o seguinte. O SHA-256 de cada binário precisa ser igual ao registrado.
3. O último da corrente compila `src/`.
4. O resultado compila a si mesmo duas vezes. Se os dois binários não forem idênticos, a construção para.
5. O último gera o binário de Windows, e `version.asm` põe nele o nome, a versão de `version.json` e o manifesto.

Assim tudo é refeito do zero, sem depender de um binário pronto. O código de cada elo sai do commit dele, então o repositório precisa ter o histórico completo (`git fetch --unshallow`). Os elos já refeitos ficam em `build/chain/`; `compiler/chain.sh --again` ignora o que está lá.

`src/` só pode usar recursos que o último elo já compila. Para usar um recurso novo no próprio compilador:

1. O recurso entra na `main` sem que `src/` o use.
2. Outra mudança acrescenta uma linha a `chain.txt`, com o commit que está na `main` e o SHA-256 do `build/linux-x64/types` dele. A partir daí, `src/` pode usá-lo.

As linhas de `chain.txt` nunca mudam nem saem.

O compilador precisa de coisas do sistema que nenhum programa pode pedir, como o caminho real de um arquivo. Para isso ele usa funções internas do runtime (`runtime/system.inc`, uma parte que só o compilador leva), cujos nomes começam com `#`. Elas só existem para a biblioteca e com a opção `--internal` de `build`, que só o `build.sh` usa e que não faz parte da linguagem.

A semente só compila o primeiro elo e não recebe recursos novos. Ela também serve de segunda opinião nos testes. Confere menos que o compilador em Types: aceita a marca `ref` na chamada sem verificar se ela falta ou sobra. Ela não conhece Types-1. O runtime que ela põe nos programas é dela, em `seed/runtime/`, e não muda com o outro.

## Partes

O compilador é um projeto, com `types.json` e um módulo por arquivo de `src/`. `build.sh` copia os dois para `build/stages/compiler/`, põe ali a versão de `version.json` e acrescenta `src/made.ty`, com o que acompanha os programas gerados, em forma de string: o runtime, o que `frames.ty` tira dele, `lib/`, `std/` e o manual. Para conferir o compilador sem construir tudo de novo: `types check --internal`, naquela pasta.

| Arquivo em `src/` | Conteúdo |
| --- | --- |
| `defs.ty` | Constantes: tipos, símbolos, nós da árvore, registros e limites |
| `shapes.ty` | Os dados do compilador, em interfaces e uniões |
| `memory.ty` | Memória do compilador e registro do erro encontrado |
| `recover.ty` | A lista de erros: o que só vem de outro erro fica de fora, e a leitura recomeça depois de cada um |
| `repair.ty` | As correções e sugestões |
| `lexer.ty` | Símbolos; conversão exata de decimal para `f64` |
| `modules.ty` | O que cada arquivo declara, importa e exporta, e os nomes de cada um |
| `parser.ty` | Árvore do programa |
| `types.ty` | Tipos escritos no programa, que podem ser usados antes da declaração |
| `cases.ty` | Uniões e tipos de textos |
| `check.ty` | Nomes, tipos e dedução de `throws` e `uses` |
| `collections.ty` | `Map` e `Set` |
| `errors.ty` | Erros com campos e o nome do `catch` |
| `facts.ty` | O que se sabe de um valor que pode ser `null` em cada ponto do programa |
| `generic.ty` | Funções genéricas e a dedução dos tipos delas |
| `itself.ty` | A função com o nome de uma predefinida que chama a si mesma em todo caminho |
| `leaving.ty` | As mensagens e correções das formas que saíram na 0.3.0, como `forEach` e `number` |
| `foreign.ty` | As mensagens e correções do que só existe em TypeScript, como `console.log`, `async` e `enum` |
| `lambda.ty` | Funções como valores e as variáveis de fora que elas usam |
| `members.ty` | Campos, métodos, `switch`, chamadas e a marca `ref` |
| `same.ty` | Erros de mesmo nome, declarados em arquivos diferentes |
| `compound.ty` | Tipos com partes: vetores, interfaces e `T \| null` |
| `flow.ty` | Posse de memória, empréstimos, caminhos sem `return`, `try` e `catch` |
| `encode.ty`, `generate.ty`, `managed.ty`, `raw.ty` | Geração das instruções; `managed.ty` cuida de texto, objetos e vetores |
| `optimize.ty`, `graph.ty`, `build.ty`, `improve.ty`, `ahead.ty`, `allot.ty`, `emit.ty` | O otimizador, [abaixo](#o-otimizador): a ordem dos passos, o grafo, da árvore para ele, o que ele simplifica, as conferências feitas antes do laço, os registradores e as instruções |
| `struct.ty`, `copies.ty`, `whole.ty` | `struct` e `[T; N]`: tamanho e lugar dos campos, quem mudaria uma cópia sem querer, e as instruções para os valores que ocupam mais que um registrador |
| `answer.ty` | A função que recebe um lugar com `ref` só para responder |
| `exchange.ty` | A troca `[a, b] = [b, a]`: quando um lugar depende do outro, pelos tipos |
| `copy.ty` | `copy`: o que pode ser copiado, com o caminho até o que não pode, e o limite `Copyable` |
| `write.ty` | `fill` e `set` de `own T[]`, `ref T[]` e `[T; N]` |
| `image.ty` | Formatos ELF e PE |
| `symbols.ty` | O que os depuradores e o Windows leem: nomes, quadros, endereços que mudam, nome e versão |
| `format.ty` | `types format` e `types pack`: o único estilo |
| `guide.ty` | `types guide`: `guide.md`, inteiro, por seção ou por palavras, e o que cada módulo de `std` exporta, tirado do próprio texto dele |
| `load.ty` | Os arquivos do programa, a partir do principal |
| `main.ty` | Comando, arquivos e mensagens de erro |
| `project.ty` | `types.json` |
| `costs.ty` | `types build --costs`: o que o gerador põe no código além do que o programa diz |
| `audit.ty` | `types audit`: cada `raw`, com o comentário de cima |
| `watch.ty`, `quick.ty`, `live.ty`, `digest.ty`, `attach.ty` | `types run --watch`, [abaixo](#a-troca-de-funções): o comando, a leitura só do que mudou, o lugar do código novo, a comparação de dois textos e a conversa com o programa |
| `system.ty` | Caminhos reais e conteúdo de pastas, em cada sistema |

| Outras pastas | Conteúdo |
| --- | --- |
| `runtime/` | O que acompanha cada programa, em Assembly: memória, entrada, saída, defeitos e, só para quem usa, argumentos, arquivos e execução |
| `lib/` | A parte dos métodos de texto e da escrita e leitura de números que é escrita na própria Types. O compilador a leva junto, lê só as declarações que o programa pode usar (`askTokens`, em `members.ty`) e compila só as que ele usa |
| `guide.md` | O manual que `types guide` imprime, para quem escreve em Types. Todo exemplo dele é testado |
| `std/` | Os módulos que um programa importa, como `std/fs`. Estão dentro do compilador, com os comentários, que `types guide std/fs` mostra, e só vai para o programa o que ele usa. Os de `std/internal/` só servem aos outros: `system-` e `launch-` têm um arquivo para cada sistema, com as mesmas funções |
| `seed/` | A semente, com as mesmas partes de `src/`. `names.inc` descreve as funções do sistema |

Um `FileReader` ou `FileWriter` é um objeto comum, declarado em `std/fs.ty`, e a variável `own` guarda o endereço dele. `free` chama `close_resource`, no runtime, que o fecha: por isso toda interface dessas começa com duas referências e depois o número do arquivo (`RESOURCE_HANDLE`). `#inside` e `#owned` passam de um para o outro e só existem em `std`. Os métodos, como `write`, são funções de `std/fs.ty` com nomes reservados (`#writerWrite`).

`std/json` lê e escreve por funções que o compilador faz para cada tipo. `#read` e `#write`, em `std/json.ty`, têm uma parte para cada forma de um tipo, com marcas como `#each` e `#field` no lugar do que depende dele. `json.ty` copia a parte certa, troca as marcas, e o resultado segue o caminho de qualquer função: não há tabela de tipos no programa. Para achar a marca de uma união no fim do objeto sem ler nada mais de uma vez, a primeira busca anota onde termina cada objeto e vetor por que passa, e as buscas de dentro usam essas notas.

`std/process`, no Linux, põe um processo intermediário entre o programa que chama e o que é executado. Ele adota os descendentes que perdem o pai (`PR_SET_CHILD_SUBREAPER`) e, se o tempo acaba, os para e os encerra. No Windows, um objeto de trabalho (job) faz o mesmo.

`types test` compila um programa que começa em `#start`, de `std/internal/test.ty`, e não em `main`. O compilador junta a ele um módulo com as opções do comando e copia o que está dentro de `#tests` uma vez para cada teste, e o de `#errors`, uma vez para cada erro (`test.ty`). O programa inicia a si mesmo para cada teste, com outro nome, que leva o número do teste e a pasta dele. O último defeito é a última linha da saída de erros, antes das que dizem quem chamou, e a última coisa que um teste escreve ao terminar é uma marca sorteada pelo comando: sem ela, o processo acabou antes do teste, e isso é uma falha mesmo com o código 0. Ela está no nome do processo: protege contra um fim inesperado, não contra um teste que queira se passar por aprovado. Se o comando é encerrado à força, o sistema encerra também os testes e tudo o que eles iniciaram, mas a pasta de cada um fica na pasta temporária, e no Windows fica ainda o programa compilado, `typ*.tmp`. Em `build` e `run`, os testes são conferidos, mas nem eles nem o que só eles alcançam entra no binário.

Um programa de vários arquivos é analisado como um texto só, em que nenhum nome se repete. Antes da análise, cada nome declarado ou importado em um arquivo ganha um número próprio, e os símbolos daquele arquivo passam a usá-lo. A posição de um símbolo leva o número do arquivo, a linha e a coluna. Um programa de um arquivo só não passa por isso.

Tudo o que o compilador sabe do programa está em um objeto, `m`, da interface `Compiler`, com vetores de símbolos, nomes e tipos, a árvore e as funções. `m`, o texto e o código gerado passam de função em função, e a marca `ref` mostra quem os altera.

O que o otimizador não sabe fazer, o gerador traduz da árvore direto, sem representação intermediária, com seis cuidados que não existem na semente:

- As variáveis mais usadas ficam em registradores, e as operações sobre elas são feitas no próprio registrador.
- Condições no início de uma função que só comparam parâmetros e já retornam, como o caso base de uma recursão, rodam antes de a função reservar pilha.
- Não há registrador de quadro. O tamanho do quadro só é conhecido no fim, então cada função que tem um é gerada duas vezes.
- Uma função `raw` curta é copiada no lugar da chamada, e seus argumentos vão direto para os registradores.
- O primeiro valor de uma conta espera em um registrador, e não na pilha, quando o que vem depois não chama nada (`plain.ty`).
- Uma escolha entre dois valores que não leem a memória, não param o programa e custam pouco é feita sem desvio, com `cmov`. Vale para `c ? a : b` e para `if`/`else` que só atribuem à mesma variável.

O valor de um `struct` fica no quadro da função, dentro do vetor ou dentro do objeto, com a disposição do C, e `| null` põe depois dele uma palavra que diz se há valor. Para o gerador, o valor de uma expressão desse tipo é o endereço dos bytes, em `rax`, e esses bytes não mudam até o fim do comando: estão em uma variável ou em uma região do quadro. Por isso:

- Ler um lugar de um vetor ou objeto copia na hora, e passar uma variável ou um valor já copiado a uma função passa só o endereço.
- Quem chama diz, em `r11`, onde quer o resultado, e nunca é um lugar que alguém possa ler antes do fim da função.
- Um valor novo é feito direto no lugar dele só se nada nele pode lançar, chamar ou ler o antigo (`isSafe`). Se não, é feito à parte e copiado.
- `for...of` usa o próprio elemento, sem cópia, quando nada no laço pode mudar ou mover um elemento (`isQuiet`, em `plain.ty`).

Um parâmetro `ref` de número, `boolean`, `struct` ou `[T; N]` recebe o endereço do lugar. Uma variável de número que está em um registrador vai para o quadro antes da chamada e volta depois dela (`lendPlace` e `takeBack`, em `whole.ty`). Dentro da função, um `ref x: u32` é tratado como `x[0]` de um `[u32; 1]`.

`readonly Box` é outro tipo, com um registro próprio em `m.types`: os campos de `Box` nos mesmos lugares, todos `readonly`, cada um com o tipo com que é lido (`viewOf` e `readAs`, em `compound.ty`). O gerador não sabe que ele existe, e o que o resto do compilador não conhece é recusado em vez de aceito. Em uma genérica, um campo que o limite dá tem o tipo que o limite diz, também na função feita para um tipo em que ele é outro (`readByLimit`, em `members.ty`).

`f32` usa os registradores de `f64`, com as instruções de 32 bits. O que está acima desses bits, no registrador e na variável, não tem sentido e ninguém lê. `f32 | null` tem os 32 bits do número em 64, e `null` tem todos os 64 ligados.

### O otimizador

Cada função passa a um grafo em que todo valor é feito uma vez só (`graph.ty`), com blocos, laços e uma variável para cada parte da memória, que diz de qual escrita uma leitura depende. O que o grafo não tem, como um texto montado, fica nele como uma instrução só, `I_CODE`, feita pelo gerador de sempre. Uma função que ele não consegue pôr no grafo, ou com mais de 60 mil instruções, é gerada sem ele.

O programa não pode notar a diferença, nem em um defeito: o primeiro que acontece, a posição e a lista de quem chamou são os mesmos.

- **Funções pequenas** viram parte de quem as chama (`becomesPart`, em `build.ty`). Quanto maior o número de laços em volta, maior a função aceita. O que vai para o lugar de uma chamada tem um limite de tamanho (`MOST_INSIDE`), e um programa cujo código já passou de 64 KB mais 16 bytes por palavra do texto, sem contar vírgulas nem a biblioteca, não recebe mais nenhuma: sem isso, vinte funções que chamam duas vezes a anterior não cabiam. O grafo guarda de qual função veio cada instrução, e as linhas de quem chamou saem daí.
- **Valores iguais** são feitos uma vez em cada caminho (`joinEqual`, em `improve.ty`). Uma conferência só sai se outra igual já passou antes ou se as comparações até ali provam que ela nunca falha.
- **O que se repete em um laço** sai dele (`leaveLoops`) se não pode parar o programa.
- **As conferências de um laço que conta** são feitas uma vez antes dele (`ahead.ty`). A função é lida de novo, com duas cópias do laço: a rápida, sem elas, só roda se todas passariam. Se não, roda a outra, que é a escrita, e o defeito acontece na volta certa.
- **Os registradores** (`allot.ty`) vão primeiro para os valores mais usados, contando os laços. Um valor tem um lugar só por toda a vida.
- **O que o coletor não vê** fica vivo por outro caminho. Um endereço no meio de um objeto diz de qual objeto é (`owner`, no grafo), que vive enquanto o endereço for usado e, em uma chamada, até ela voltar. Em `std` e em `system.ty`, em que um endereço pode ser só um número, o objeto de cada variável fica também no quadro até a função acabar (`shelter`, em `build.ty`).

Com `--costs`, o gerador anota cada alocação, cópia, conferência e liberação no momento em que escreve a instrução (`noteCost`, em `costs.ty`), então a lista é do código que existe, e não de uma previsão. O que é da biblioteca conta no lugar em que o programa a chama. No grafo, cada instrução diz se é da cópia do laço que faz todas as conferências (`isAside`), e a conferência que só existe ali sai como `before the loop`.

As listas do grafo servem a todas as funções, uma depois da outra: fazê-las de novo custava mais que o trabalho delas. `--internal-plain` desliga o otimizador e `--internal-did` escreve o que ele fez. Os dois são só para os testes.

O comando `run` gera os mesmos bytes que `build` gravaria e os executa como outro processo, que herda a entrada, as saídas e o ambiente. O programa inteiro é gerado a cada vez.

### A troca de funções

Com `run --watch`, o programa é outro: toda chamada de uma função declarada passa por um desvio de 32 bytes, que lê o endereço dela em uma tabela, e nenhuma função do programa é expandida em outra. As funções que uma mudança troca saem em uma unidade: o código, as constantes dele, a lista para `called by` e uma tabela inteira nova. Trocar é escrever um endereço só, o da tabela, e por isso todas mudam juntas.

- **Todas as chamadas de um texto só:** quem já começou fica no código antigo, que nunca sai da memória. O desvio lê a tabela a cada chamada, então a seguinte já é do texto novo.
- **Quem carrega é o programa**, em uma thread que só faz isso (`runtime/live.inc`), e por isso ele pode estar esperando a entrada ou em um laço. O compilador manda a unidade por um arquivo de memória selado, no Linux, ou por um arquivo que só o usuário abre, no Windows. A thread confere que ninguém mais pode escrever nele, põe cada parte já com a permissão dela, e responde quais das funções trocadas estão em execução.
- **Uma unidade fica depois de tudo que já existe**, no mesmo lugar da memória e do vetor de código do compilador, para que as distâncias já escritas continuem certas. O espaço é de 1 GB no Linux e de 512 MB no Windows. Quando acaba, a mensagem diz para começar de novo. `--internal-small` deixa só 1 MB (18 no Windows), para o teste chegar ao fim dele.

Há dois caminhos, com a mesma resposta:

- **O inteiro** (`version`, em `watch.ty`) analisa o projeto de novo e compara o resumo de cada função, tipo e constante com o do programa que está rodando (`digest.ty`). O resumo não tem posições, para que uma linha a mais não mude o que vem depois dela. Números que o programa guarda, como os dos erros, continuam os mesmos (`keepNumbers`).
- **O rápido** (`goOn`, com `quick.ty`) só lê de novo os arquivos salvos. Se os símbolos que mudaram estão todos dentro de corpos de funções comuns, só elas são analisadas, geradas e postas em `m`, que fica de uma mudança para outra. Isso equivale a conferir o programa inteiro, porque o resto só depende da assinatura de uma função, com os erros e efeitos que o compilador acha, e ela é conferida. Na dúvida, com uma genérica, uma constante, um erro ou uma assinatura diferente, vale o caminho inteiro, que é também quem escreve toda mensagem de erro. Em um projeto de 100 mil linhas, no Linux, o rápido leva 32 ms na mediana, com a espera de 20 ms, e o inteiro, de 0,4 a 0,5 s.

`check.ty`, `lambda.ty` e `flow.ty` começam em `m.changed` quando ele existe, em vez de na primeira função.

## O executável

O compilador escreve o arquivo inteiro, sem ligador. Na memória, na ordem dos endereços:

| Parte | No PE | Permissão | Conteúdo |
| --- | --- | --- | --- |
| Constantes do runtime | `.idata` | leitura | Importações, textos e tabelas do runtime, e o que o programa diz a ele, como o endereço de `main` |
| Dados | `.data` | leitura e escrita | 128 KB que começam em zero e não ocupam lugar no arquivo |
| Código | `.text` | leitura e execução | As partes do runtime e as funções do programa |
| Constantes do programa | `.rdata` | leitura | Literais de texto, constantes globais, funções usadas como valor, os números dos erros e a tabela de potências |
| Só no Windows | `.pdata`, `.xdata`, `.reloc` e `.rsrc` | leitura | Como voltar pela pilha, os endereços que mudam com o do programa e, em um projeto, o nome e a versão |

Depois disso vêm, sem ir para a memória, os nomes e os tamanhos das funções e, no Linux, como voltar pela pilha (`.symtab` e `.eh_frame`).

Nada pode ser alterado e executado. O código não tem constantes dentro. O runtime alcança os dados e as constantes dele por distâncias fixas, em `runtime/layout.inc`.

O runtime é dividido em partes (`PART_...`), e um programa só leva as que usa. Cada uma fica sempre no mesmo lugar: o espaço das que faltam no meio é preenchido com `int3`, e as que faltam no fim não ocupam nada. No Windows, a macro `SYSTEM` registra cada chamada ao sistema, e o compilador importa só as funções que as partes presentes chamam. Um programa que só escreve importa seis, três delas para que um estouro de pilha seja informado. Quem usa `runProgram`, como o compilador, importa todas, porque as entrega ao programa que executa.

No cabeçalho do PE, os tamanhos, a versão do ligador, que é a do compilador, e a soma de verificação são verdadeiros. A data fica em zero, que quer dizer "sem data", para que o mesmo fonte gere sempre os mesmos bytes. Em um projeto, o nome e a versão que o Windows mostra são os de `types.json`. `build.sh` troca os do `types.exe` por outros mais completos, com um manifesto (`version.asm`).

O Windows põe o programa em um endereço sorteado, de 64 bits. O código só usa distâncias. Os únicos endereços guardados são os que as constantes têm umas das outras: `putAddress` anota cada um, e `.reloc` tem a lista deles.

**Símbolos e quadros** (`symbols.ty`). Um depurador precisa do nome de cada função e de saber, em qualquer instrução dela, onde está o endereço de volta. O quadro de uma função da Types não muda depois do começo dela, então bastam poucos dados: onde o quadro é tomado, onde os registradores são guardados e onde ele é devolvido. No Windows, uma função com quadro de várias páginas olha uma por uma antes de tomar o quadro inteiro, porque `.xdata` não consegue descrever um `rsp` que depende de quantas páginas faltam.

As rotinas do runtime são em Assembly e usam `push`. `frames.ty`, que o `build.sh` executa, lê a listagem do nasm, segue cada rotina por todos os desvios e tira dali o que há na pilha em cada instrução. Se dois caminhos chegam ao mesmo lugar com pilhas diferentes, ou se uma rotina não devolve a que recebeu, a construção para. Quem escreve no runtime segue três regras:

- Uma rotina que alinha `rsp` guarda antes, em `rbp` ou `rbx`, onde ele estava.
- Uma que encerra o processo começa com `ENDING`, que põe em `rbp` o lugar da última chamada do programa, e termina com `call quit`.
- Depois de uma chamada que não volta, ainda há uma instrução da mesma rotina (`ud2` ou `int3`): o Windows procura a função pelo endereço de volta.

No Windows, cada pedaço do runtime com a pilha de um jeito é uma entrada de `.pdata` ligada a uma só, sem quadro. Sem essa ligação, o sistema tomaria um salto de um pedaço para outro pelo fim da função. Os nomes das rotinas começam com `runtime.`, e o que um depurador mostra dos registradores vale para as funções do programa: dentro do runtime, o que se garante é o caminho de volta. Os `xmm` guardados não são descritos.

## Memória gerenciada

O coletor está em `runtime/heap.inc`, e o resto do que só os programas com texto, objetos ou vetores que crescem usam, em `runtime/text.inc`. Os outros programas não levam essa parte. Há mais cinco que também só vão com quem usa: a coleta pedida ou antes de uma espera longa (`wait.inc`), os números de `memoryStats` (`stats.inc`), a cópia de `copy` (`graph.inc`), a função de hash (`hash.inc`), com `Map` e `Set`, e a tabela de potências de dez (`powers.inc`), com a escrita e a leitura de `f64`.

As tarefas estão em três lugares. `std/thread.ty` tem as regras de quem abre, espera e termina; `std/internal/thread-linux.ty` e `-windows.ty`, o que se pede ao sistema (`futex`, `WaitOnAddress`, núcleos e prioridade); e `runtime/thread.inc`, outra parte que só vai com quem usa, o que não pode ser escrito em Types: começar uma thread, a pilha e a área dela, e o que várias áreas têm em comum. Um `Shared` ou um `Atomic` é um objeto pequeno em cada área (`HP_SHARES`), que aponta para um bloco com uma contagem. O da área congelada guarda uma área inteira: ao coletar, cada thread marca quais ela ainda alcança (`share_mark`) e solta as outras (`share_sweep`); a última libera tudo. Fora dessa parte, o runtime só olha `D_THREADED`, que passa a 1 na primeira thread: até ali não há trava nem operação atômica. As recusas (`T0323`, `T0324` e `T0515`) estão em `src/thread.ty`. Com `--debug-alloc`, cada coleta confere que nenhuma referência sai da área dela, e o que foi solto é coberto com `0xdd`.

As linhas `called by`, depois de um defeito ou de `memory exhausted`, vêm de `runtime/calls.inc`. O compilador põe em cada executável uma lista das funções, com o endereço, o tamanho do quadro, a posição do nome, o nome e as chamadas escritas nela (`placeFrames`). O quadro de uma função não muda de tamanho depois do começo dela, então o caminho de volta é exato, sem supor nada sobre o conteúdo da pilha. Cada chamada ocupa uns quatro bytes: a distância do endereço de retorno para o da anterior, a da linha e a coluna. `markCall` a anota logo depois de gerar a instrução, sem pôr nenhuma. Só entra o que está escrito no programa: uma chamada dentro da `std` não entra, nem um texto juntado com `+`, que também usa o runtime.

O estouro de pilha está em `runtime/overflow.inc`, e usa a mesma lista. Dentro do runtime ou do sistema, vale o lugar da última chamada, que cada entrada do runtime guarda com uma só instrução: em `TH_CALLER`, no estado da thread, e no Windows em `ArbitraryUserPointer`, que o sistema deixa para o programa. No Linux, o sinal é tratado em uma pilha à parte; no Windows, `SetThreadStackGuarantee` reserva 64 KiB para o aviso, porque sem isso o sistema encerra o programa sem avisar quando sobra menos do que ele precisa. O Wine não cumpre essa reserva: lá, uma função com quadro grande pode terminar sem a mensagem, e `overflow.ts` conta esses casos como não cobertos. Eles são conferidos no Windows real. Com várias threads, `D_CALLER` e a pilha à parte terão de ser de cada uma.

- **Uma área por thread.** Todo o estado da thread fica em um registro: o do coletor (`HP_...`) e, antes dele, o do erro a caminho de um `catch`, o de quem chamou e o de `alloc` (`TH_...`). A thread o acha pelo meio padrão do sistema: no Linux, variáveis de thread do executável, logo antes de onde `fs` aponta; no Windows, um lugar de `TlsAlloc`. Os dois servem também com uma biblioteca C no mesmo processo. No Linux, `D_TLS` = 1 avisa que `fs` é dela; sem isso, o runtime faz o bloco da thread. Uma coleta só olha para a pilha, os registradores e a área da própria thread.
- **Marcar e liberar, sem mover.** Blocos de 64 KB têm objetos de um só tamanho e um mapa de bits. A pilha é lida de forma conservadora: uma palavra igual ao endereço de um objeto o mantém vivo. Dentro dos objetos, as referências são conhecidas.
- **Pilha de marcação de tamanho fixo.** Se ela encher, o coletor percorre de novo o que já marcou, até não faltar nada.
- **Endereços de fora da área,** como os literais de texto, não são seguidos nem marcados.
- **Textos de um byte** ficam em uma tabela fora da área (`D_BYTES`), e tirá-los de outro texto não aloca nada.
- **`text += x`,** em uma variável local que nenhum literal usa, escreve no fim do próprio texto enquanto há lugar. O texto que está crescendo guarda, no cabeçalho, quanto cabe nele, e só essa variável o tem. Toda leitura que lhe daria outro nome vira o nó `E_KEPT` (em `settle`, `lambda.ty`), que apaga essa marca: daí em diante ele não muda, e o próximo `+=` faz outro. Um campo e uma variável capturada copiam sempre.

O que muda e é do processo inteiro, e não de uma área, vai precisar de trava ou de operação atômica quando houver threads:

| Em `runtime/layout.inc` | O que é |
| --- | --- |
| `D_OUTLEN`, `D_OUTBUF` | Saída acumulada |
| `D_INBUF`, `D_INPOS`, `D_INEND` | Entrada lida e ainda não usada |
| `D_HELD`, `D_MOST` | A memória pedida ao sistema por todas as áreas e por `alloc`, já com operações atômicas, e quanto se pode ter |
| `D_LIVE`, `D_PEAK`, `D_COUNT`, `D_FAILAT` | Contagem do `--debug-alloc` |
| `D_SECRET` | Segredo da função de hash, sorteado no primeiro uso |

`D_TLS`, `D_ENV` e `D_ARGS` são escritos uma vez, antes de `main`.

## Limites

Um programa válido que passa de um destes limites é recusado com o código 3, ou 104 em `run`, com uma mensagem que diz qual foi. Ele nunca é compilado de forma errada por isso.

| Limite | Valor |
| --- | --- |
| Tamanho do arquivo | 4 MB |
| Nomes distintos no programa | cerca de 32 mil |
| Tipos de erro, com os dois predefinidos | 63 |
| Parâmetros de tipo para erros em uma função, e também para efeitos | 32 |
| Variáveis `own` por função, com os parâmetros | 64 |
| Interfaces e tipos de vetor distintos | cerca de 16 mil |
| Modelos de texto dentro de modelos de texto | 64 |
| Dígitos significativos em um número | 40 |
| Níveis de aninhamento de blocos e expressões | 2.000 |
| Operações ou membros em sequência na mesma expressão, como em `a + b + c` ou `a.b.c` | 6.000 |
| Tamanho de uma função e resultados intermediários de uma expressão | proporcional às tabelas de `defs.ty`: 65 mil desvios e 8 mil valores |

No Windows, `runProgram`, que `run` usa, grava o programa em um arquivo temporário, na pasta indicada pela variável `TMP`. O sistema o carrega como qualquer programa, e o arquivo é apagado quando o programa termina. A primeira execução de um arquivo novo é lenta no Windows, e `run` paga esse tempo toda vez; `build` só paga na primeira.

Até a 0.2.0, o programa não passava por um arquivo: outro processo recebia a imagem por memória compartilhada, a copiava e a executava. Esse caminho saiu, junto com o uso que ele fazia de um campo de `STARTUPINFO` que a documentação do Windows manda deixar vazio. Em um computador com uma versão de testes do Windows 11, o sistema caiu três vezes enquanto um processo da Types terminava (`MEMORY_MANAGEMENT`, `0x3453`). A causa não foi provada. O runtime não executa mais nenhum código que não tenha vindo de um arquivo.

Se o processo que chamou `runProgram` for encerrado à força, o programa termina junto. Nesse caso, no Windows, o arquivo temporário pode ficar na pasta.

## Testes

| Arquivo em `test/` | O que confere |
| --- | --- |
| `rejected.ts` | O código, a posição exata e a mensagem de cada erro de compilação, e o lugar que `related` aponta. Da semente, só o código e a posição. Onde há `fix`, aplica-o e exige que o programa passe; se ela leva a outro erro em quem chama, o caso diz qual. `rejected.txt` tem os casos de Types-0, `rejected-1.txt`, os de Types-1, `rejected-2.txt`, os de Types-2, `rejected-3.txt`, os de Types-3, e `rejected-4.txt`, os de Types-4 |
| `programs.ts` | Programas escritos para casos difíceis, os limites acima e os usos do comando. Os de Types-1 a Types-4, em `programs-1.txt` a `programs-4.txt`, rodam também com uma coleta em cada alocação |
| `fuzz.ts` | Programas aleatórios: a saída, o código, a posição do defeito e a contagem de memória precisam ser os que o teste calculou por conta própria |
| `fuzz-managed.ts` | Programas aleatórios com textos, vetores, objetos, `null`, uniões, funções como valores, genéricos, `Map`, `Set`, constantes globais com vetores e erros com campos: a saída precisa ser a que o teste calculou, com e sem uma coleta em cada alocação |
| `structs.ts` | `struct`, `[T; N]`, `ref`, `fill`, `set` e vetores `own` deles: o lugar de cada campo de tipos sorteados contra o clang, e programas sorteados que copiam, passam e devolvem valores enquanto os vetores e objetos de onde eles vieram mudam, contra os mesmos programas em JavaScript com cada cópia feita à mão |
| `exchanges.ts` | Trocas sorteadas entre variáveis, campos e elementos que podem ter dois nomes, contra a mesma linha em JavaScript: as que o modelo da regra recusa são recusadas, na posição certa, e as outras deixam tudo igual. `--rule` tira uma parte da regra, para provar que o teste a acha |
| `readonly.ts` | Objetos `readonly`: programas sorteados que leem, desmontam, montam, copiam e passam adiante o que veio de um `readonly Box` e alteram tudo o que os tipos deixam. O objeto nunca muda, cada valor é o mesmo que em JavaScript, e a linha que tenta o proibido é recusada. `--rule` estraga uma regra do modelo, e `--rule todas`, uma de cada vez |
| `undo.ts` | O `catch` que desfaz: o valor de cada variável, campo e elemento depois que o erro passa por ele, em funções genéricas sorteadas, contra o mesmo programa em JavaScript |
| `called.ts` | Quem chamou, depois de um defeito: programas sorteados, com recursão, literais, funções guardadas, genéricas, `sort`, erros pegos e estouro da pilha, em dois módulos. O teste executa cada um por conta própria, com a sua pilha, e a saída de erros inteira é a dela. `--broken` estraga essa pilha, para provar que o teste nota |
| `graphs.ts` | `copy` de grafos sorteados, com vínculos e ciclos: a cópia tem a mesma forma, não divide nada com o original e não o muda. Também com coleta em cada alocação, com pouca memória e com uma lista de milhões de objetos |
| `growth.ts` | O trabalho do compilador em programas de tamanhos diferentes, contado em instruções: com quatro vezes o texto, cerca de quatro vezes o trabalho, e não dezesseis. Também com parênteses cada vez mais fundos |
| `floats.ts` | `f32` contra o `float` do clang: operações, comparações, conversões, escrita e leitura como texto, em um milhão de valores sorteados pelos bits e perto dos limites |
| `methods.ts` | Cada método que a linguagem oferece, sozinho em um programa, com `.` e com `?.`, também em um valor `null` |
| `compatible.ts` | Refaz a 0.1.0, a 0.2.1, a 0.3.0, a 0.3.1, a 0.4.0, a 0.5.0, a 0.5.1, a 0.5.2, a 0.5.3 e a 0.6.0 e confere que tudo o que cada uma aceita continua aceito, com o mesmo resultado, exceto as quebras declaradas em [`types-2.md`](../docs/types-2.md) e [`types-3.md`](../docs/types-3.md#16-compatibility). Antes, `convert.ts` passa cada programa às formas da 0.3.0, com as correções do próprio compilador. As recusas permitidas estão no arquivo, uma a uma. Se a 0.1.0 ou a 0.2.1 para com `D0002` em uma conta dentro de um `wrap`, que deixou de ser conferida, a de hoje pode seguir e não ter fim (`past.ts`). As duas rodam com até 2 GiB |
| `wrap.ts` | `wrap<T>` com contas dentro, sorteadas e comparadas com uma conta à parte, de inteiros sem limite. O que continua conferido dentro dele para com o defeito certo |
| `format.ts` | `types format` e `types pack`, com os textos dos outros testes, os do compilador e os da biblioteca, também com espaços e comentários sorteados: só o espaço e a vírgula final mudam, formatar de novo não muda nada, e o binário é o mesmo |
| `optimized.ts` | O que o gerador faz mais rápido contra a 0.3.0, que não faz: escolhas sem desvio, valores que esperam em registradores, acessos que só a condição permite e textos que crescem enquanto outros nomes guardam o que eles eram. A saída, o defeito e a posição precisam ser iguais. Com `--plain`, compara o compilador com ele mesmo sem o otimizador, também a lista de quem chamou, e conta em quantos programas cada otimização aconteceu |
| `loops.ts` | As conferências feitas antes do laço: funções sorteadas com laços que contam, com índices e contas perto dos limites, cada uma com até 40 argumentos. Com e sem o otimizador, a saída, o defeito e a lista de quem chamou precisam ser iguais |
| `places.ts` | Cada otimização em cada lugar que muda: variáveis, campos de `struct`, elementos de `[T; N]` e de vetores, campos de objetos, `ref`, variáveis que uma função tomou e memória `own`, dentro e fora de laços, com chamadas e mudanças entre uma leitura e outra. Três em dez programas só têm contas bem no limite do que uma condição garante, cada uma na sua função. Compara como `loops.ts` |
| `bounds.ts` | O índice e o tamanho que um `D0001` mostra: em cada tipo de vetor e em `string`, com cada tipo de índice, ao ler, gravar, emprestar e trocar, em laços e quando o vetor muda de tamanho no meio do comando. O teste calcula os dois números sozinho, e a saída inteira é a mesma com e sem o otimizador. Não sorteia nada |
| `visit.ts` | O que `map`, `filter`, `find`, `findIndex`, `some`, `every`, `reduce` e `sort` fazem quando a função acrescenta, tira ou troca elementos do vetor: 60 mil casos sorteados contra os métodos do JavaScript, com o defeito `D0010` onde a norma manda parar. `--count 1000000` e `--only sort` fazem os milhões do critério 9 da 0.6.0, e `--old` passa os mesmos casos por um compilador anterior |
| `math.ts` | Os bits de `Math.exp`, `log`, `sin`, `cos` e `pow`, em `f64` e `f32`, contra `math-reference.ts`, que calcula com inteiros do tamanho preciso e não tem nada em comum com `lib/math.ty`: a tabela de valores especiais, os casos difíceis publicados, resultados exatos e empates, com cada passo sozinho, 100 mil argumentos sorteados de cada tipo e a soma de uma lista fixa de um milhão, igual em todos os sistemas. Confere também as tabelas de `lib/tables.ty` |
| `math-bounds.ts` | Mede o erro real de cada passo de `Math` contra o limite que as provas de `compiler/math/` lhe dão, nos casos difíceis e em sorteios, com cada passo sozinho: publica a maior razão, conta quantos argumentos cada passo decidiu e mostra que, sem o seu limite, o primeiro passo dá resultados errados. Roda à mão, quando o código ou as tabelas mudam |
| `math-speed.ts` | O tempo de cada função de `Math` contra a da biblioteca do C do sistema. Só mede, à mão, com a máquina livre |
| `limits.ts` | O que uma comparação depois de uma conversão garante: todos os pares de tipos inteiros, comparações, limites dos dois tipos e contas, no mesmo tipo e no outro, com os valores perto de cada limite, com e sem o otimizador. Não sorteia nada. Só no Linux |
| `unused.ts` | Acrescenta declarações sem uso, como uma união de tipos que já existem, aos programas dos outros testes e a programas sorteados: a resposta do compilador precisa ser a mesma. Os sorteados tentam alterar o que veio de um parâmetro só de leitura, por uniões, objetos e vetores. Os aceitos rodam, e o parâmetro precisa sair igual |
| `fuzz-passing.ts` | Programas aleatórios com erros e efeitos que passam de uma função para outra, também dentro de interfaces, vetores e `Map`, e com funções entregues depois a um objeto pronto: o programa precisa ser aceito com exatamente os que o teste calculou e recusado sem um deles |
| `walk.ts` | Programas executados uma instrução por vez, no gdb (`walk.py`) e no Windows, com `RtlVirtualUnwind` (`walk.c`): em cada lugar, também no runtime, o caminho de volta tem que ser o que as chamadas deixaram, e os registradores, os que quem chamou tinha. Confere os nomes, que as funções cobrem o código todo e que nenhum endereço ficou fora de `.reloc`. Um quadro errado de propósito precisa ser notado. Com `--save`, deixa os programas prontos para outro Windows |
| `images.ts` | Lê os executáveis dos dois sistemas, e o `types.exe`: cada campo do cabeçalho, as permissões, a soma, a versão, as funções importadas, que precisam ser exatamente as que o código chama, e que os textos do runtime e do programa não estão no código. Uma constante usada em muitos lugares vai uma vez só para o arquivo |
| `mutate.ts` | Programas estragados: o compilador precisa responder, sem cair nem travar, também depois de aplicado cada `fix`. Nos de Types-0, com a mesma posição, o mesmo código e o mesmo nome de erro da semente, menos onde ela recusa a sintaxe ou o código usa uma palavra que Types-1 reservou (os nomes que ele já traz prontos, como `args`, são trocados antes por um que ninguém conhece, e também o nome de uma função usado sem chamada, que é um valor desde Types-2 e que `rejected-2.txt` confere em cada posição); o teste mostra quantos foram, por motivo. Nos de Types-1 e Types-2, um programa que ainda é aceito roda e precisa terminar bem |
| `numbers.ts` | A escrita e a leitura de mais de 500 mil números `f64`, comparadas com as do Node |
| `collector.ts` | O coletor em programas da Types: mais de 10 GiB de lixo em ciclos, com pico de até 64 MiB, uma lista de 10 milhões de objetos e um vetor de 10 milhões de `f64` |
| `heap.ts` | O coletor sozinho: quatro áreas em quatro threads do sistema, com um milhão de coletas em cada uma, primeiro sem a biblioteca C e depois junto com ela |
| `host.ts` | Argumentos, arquivos, saída de erro e execução de outro programa |
| `modules.ts` | Programas de vários arquivos e `types.json`, de `modules.txt`: a saída, ou o código, a posição, a mensagem, as outras posições e a correção. Também os atalhos do sistema, os mesmos bytes em outra pasta e arquivos estragados ao acaso |
| `split.ts` | Mil programas, também os que usam `std`, divididos ao acaso em até oito módulos: a mesma saída, os mesmos defeitos e as mesmas assinaturas que o arquivo único. Mil programas errados: o mesmo erro no mesmo lugar |
| `own.ts` | O modelo da regra de `own` em desvios, laços e `try`, e de `T0420`, escrito a partir do documento: 100 mil programas sorteados, que o compilador aceita e recusa como o modelo. O modelo executa os aceitos por todos os caminhos curtos, e uma parte deles roda de verdade. `--broken` confere que ele acusa cada regra estragada de propósito |
| `std.ts` | `std/fs`, `std/time`, `std/random` e `std/env` contra o que o Node vê no disco. No Linux, com o `strace`, cada chamada ao sistema falha, uma por vez: nenhum arquivo fica aberto, e nenhuma falha de gravação se perde |
| `memory.ts` | `std/memory` e a memória que volta ao sistema: um pico de 300 MiB seguido de `collectMemory`, de cada espera longa e de um servidor sem pedidos, com `processBytes` abaixo de 32 MiB. O limite do contêiner: no Linux, com grupos de mentira das duas versões e com um de verdade; no Windows, com um job, que o Wine não guarda |
| `threads.ts` | As cem corridas de `races.txt`, tiradas de defeitos conhecidos em C, e nenhuma compila. Os casos de `threads.txt`: cada recusa das tarefas com a posição dela, e o que as aceitas escrevem, nos dois geradores. `--collect` coleta em cada alocação |
| `areas.ts` | Programas sorteados com tarefas, `region`, `Shared`, `copy` e coletas no meio, contra um modelo das regras: o compilador aceita e recusa os mesmos, e a versão de depuração confere as áreas a cada coleta. A norma pede um milhão: `--count 1000000 --every 100`, cerca de 100 minutos |
| `scope.ts` | Cada opção de `scope`, perguntada ao sistema enquanto as tarefas rodam: quantas threads, núcleos, prioridade e pilha. `--speed` mede a soma com 1 e com 4 threads, e pede 3 vezes |
| `inside.ts` | `openInside`: cada linha das tabelas da norma, atalhos, tubos e aparelhos. No Linux, com o `strace`, nada de fora é aberto para ler. Uma cópia de `std/internal` que para em cada ponto recebe cada troca com certeza (`inside-stops.ty`). Depois, dois processos trocam uma pasta e o arquivo por atalhos para fora durante um milhão de chamadas: nenhum conteúdo de fora é devolvido. O Wine responde onde um arquivo está pelo nome, e não pelo arquivo aberto; lá, as trocas ao acaso só são contadas |
| `json.ts` | `std/json`: os 318 textos da JSONTestSuite contra o Node, limites, níveis, onde e por que cada texto é recusado, e tipos e textos sorteados, também estragados, contra um leitor de conferência escrito a partir do documento. Textos feitos para custar caro, com o tempo e a memória. `json-speed.ts`, à parte, mede o tempo contra o Node |
| `net.ts` | `std/net` contra servidores e clientes do Node: ida e volta, prazos, cada motivo de falha e o que sobra aberto. No Linux, também a busca de nomes em um servidor de DNS próprio, com respostas falsas, cortadas e em falta, e cada chamada ao sistema que falha, com o `strace` |
| `http.ts` | `std/http`: mais de 300 requisições escritas a partir das RFCs e outras sorteadas, contra um modelo escrito a partir do documento (`http-model.ts`), em `simulate` e em `serve`, inteiras, byte a byte e cortadas. Os prazos, a memória cheia, `stop`, o Ctrl+C, os arquivos e atalhos de `fileResponse`, e o cliente contra respostas certas e erradas |
| `mounts.ts` | `fileResponse` e `openInside` no Linux: só devolvem um arquivo que se alcança a partir da pasta, pelas pastas que o contêm. Montagens, também uma que esconde o arquivo, outra raiz, uma pasta fechada, nomes que não são comuns, sem `/proc`, e um arquivo trocado por `rename` 200 mil vezes durante as chamadas |
| `process.ts` | `std/process`: argumentos, entrada, limites, e o fim de todos os descendentes, também dos que saíram do grupo e da sessão, dos que criam o próximo e terminam sem parar, e de uma árvore que cresce até o limite de processos. A mesma conferência com o `strace` |
| `tests.ts` | `types test` e `std/test`: o que é relatado de cada tipo de falha, também de um processo que termina antes do teste, o fim de tudo se o comando é encerrado por um sinal, a ordem de cada semente, o limite de `--jobs`, as pastas próprias, o binário igual com e sem testes, e `assertEqual` com 400 pares de valores sorteados contra um comparador escrito a partir do documento |
| `costs.ts` | `types build --costs`: a lista exata dos programas de `costs.txt`, para os dois sistemas. Nos de `programs*.txt`, com e sem o otimizador, onde o programa para com um defeito há a conferência, e quem usa memória com dono tem a alocação |
| `watch.ts` | `types run --watch`: cada linha da tabela da norma, com o programa em um laço sem chamadas ou esperando a entrada; mil mudanças sorteadas, em que cada chamada confere que correu um texto só, do começo ao fim, e a seguinte, o novo; o fim do espaço, do código e das funções, em que o programa segue com o código que já tinha; e as vistas da memória e o arquivo do código, em que o teste tenta escrever (`watch.c`, que `--probe` recebe já compilado no Windows real). Com `--speed`, só no Linux, cem mudanças em um projeto de 100 mil linhas, com mediana de até 100 ms. No Windows real, também cem gravações que trocam o arquivo por outro, que o comando não pode atrapalhar |
| `audit.ts` | `types audit`, também de toda a `std`, em que cada `raw { }` precisa ter o motivo. O que a `std` não pode é conferido em cópias do compilador com o texto dela trocado. No Linux, `readText` de 100 MB usa até 1,1 vez o tamanho |
| `alone.ts` | Cada função de `std` chamada em um programa que não faz mais nada: o runtime vai para o executável em partes, e aqui uma que falte aparece |
| `errors.ts` | Programas estragados ao acaso, com enganos comuns ou qualquer troca, contra a última versão publicada: a resposta é a mesma, com o mesmo texto inteiro, e só difere o que `differences.ts` lista, com a parte da norma que manda mudar. A lista volta a zero quando a referência passa para a versão seguinte. Dois enganos em funções diferentes aparecem os dois. Cada correção, sozinha, elimina o seu erro, e `check --fix` deixa menos erros e nenhuma correção, ou não toca no arquivo. A saída conta cada diferença. Só no Linux |
| `mistakes.ts` | Cem programas com um engano cada, em `mistakes.txt`, escritos antes das correções, os de `mistakes-std.txt`, com nomes de `std`, e os de `mistakes-ts.txt`, as 62 formas comuns de TypeScript medidas na 0.5.1 e mais oito, com a mensagem inteira: um só erro, no lugar marcado, com a correção, a sugestão ou nenhuma, como o caso diz. Aplicada, o programa escreve o esperado |
| `fix.ts` | `check --fix` em arquivos e projetos, de `fix.txt`: como fica cada arquivo, o que resta e o que não pode ser tocado |
| `lent.ts` | O que uma chamada empresta com `ref`: a mesma chamada a uma função comum, à mesma função genérica com o tipo escrito e com ele deduzido, e à comum guardada como uma que recebe mais argumentos. As quatro são recusadas com o mesmo erro no mesmo lugar, ou fazem o mesmo. Só no Linux |
| `cut.ts` | Programas cortados em qualquer ponto ou sem um pedaço, como enquanto alguém os escreve, e os de `mistakes-ts.txt` depois de cada palavra ou sinal: `check`, também com `--fix`, responde sem cair. Só no Linux |
| `repairs.ts` | `check --fix` em programas certos, estragados com os enganos que têm correção: o que compila no fim dá o mesmo resultado que o original, ou, se o engano já fez dele outra conta, que a última versão publicada, nada some, e nenhum erro de sintaxe aparece. Nomes de campos e de funções se repetem, e um segundo erro na mesma instrução não pode esconder um que a correção traz. `--compiler ARQUIVO` confere que ele acusa uma versão antiga. Só no Linux |
| `forms.ts` | Onde a correção, ou a sugestão, põe `try` e a conversão entre inteiros em 133 formas de expressão, de `forms.txt`. Só no Linux |
| `words.ts` | Cada palavra que o compilador conhece, com argumentos que não são os dela, em 50 mil formas: aceita ou recusa, sem cair. E o número de cada constante que é uma palavra é o lugar dela na lista. Só no Linux |
| `overflow.ts` | O estouro de pilha: a mensagem, a função e a posição, em cada forma de chamar |
| `passages.ts` | Cada forma de passar por uma função, cruzada com erros, efeitos e parâmetros só de leitura, em um arquivo e em dois: o que trata é aceito, e o que esquece, recusado |
| `docs.ts` | Os exemplos de `docs/types-2.md` e `docs/types-3.md`, tirados dos próprios documentos: os programas são compilados e executados, e as declarações de `std` são comparadas com as de `types guide` |
| `examples.ts` | Os projetos de `examples/`: os testes de cada um, e uma conversa com o programa pronto |
| `names.ts` | Programas com nomes trocados por `raw`, `own`, `ref`, `throws`, `uses` e pelos predefinidos, como `print`, em um arquivo e em dois: a mesma saída e a mesma memória |
| `pages.ts` | O [README](../README.md) e [Getting started with Types](../docs/getting-started.md): cada arquivo que mostram, no estilo de `types format`, cada comando com a saída que a página diz, e os links |
| `guide.ts` | Cada exemplo de `guide.md`: o que ele escreve, cada recusa que ele cita, o projeto de dois arquivos, as assinaturas que `types guide std/...` mostra contra o que o módulo exporta, e o tamanho do texto em tokens |
| `collections.ts` | Um milhão de sequências sorteadas de operações em `Map` e `Set`, também durante o `for`, com o mesmo resultado que no Node |
| `library.ts` | Cada função de `lib/` que o compilador chama por conta própria, sozinha em um programa: se o compilador deixar de lê-la, a compilação quebra. Uma função nova sem caso é uma falha. Depois, um programa declara cada nome que a biblioteca usa, e nada muda |
| `hash.ts` | A função de hash com os 64 vetores publicados pelos autores da SipHash, e o segredo sorteado uma vez por processo |
| `collisions.ts` | Um milhão de chaves feitas para colidir em uma tabela sem segredo: até 2 vezes o tempo de um milhão de chaves sorteadas |
| `grammars.ts` | O gerador de tabelas de `tests/programs/parser-tables` em 400 gramáticas sorteadas: estados e conflitos comparados com os da tabela LR(1) canônica, e frases, com o algoritmo de Earley e com um analisador de precedência escrito à mão |
| `generics.ts` | 100 funções genéricas, em `generics.txt`: até 3% de diferença no número de instruções da versão escrita à mão. Só no Linux |

Todos menos `rejected.ts`, `mutate.ts`, `cut.ts`, `lent.ts`, `errors.ts`, `forms.ts`, `repairs.ts`, `words.ts`, `collector.ts`, `generics.ts`, `compatible.ts`, `loops.ts`, `places.ts`, `limits.ts`, `bounds.ts` e `optimized.ts` aceitam `--wine` para testar o compilador e os binários de Windows. Com o Node em Windows real, `programs.ts`, `fuzz.ts` e `host.ts` usam `types.exe` sem precisar de opção. Em `host.ts`, uma verificação que o disco não permite fazer reprova, a não ser com `--partial`. `--work PASTA` escolhe onde gravam; sem ela, é a pasta temporária do sistema. `programs.ts --seed` e `rejected.ts build/seed/types0` testam a semente. `--collect`, em `std.ts`, `http.ts`, `net.ts`, `json.ts`, `structs.ts` e `collections.ts`, junta o lixo em cada alocação do programa de teste. Uma contagem ou semente que não é um número inteiro é recusada, porque o teste passaria sem conferir nada. Um programa morto por um sinal ou parado pelo prazo reprova, mesmo que os dois lados de uma comparação terminem assim. A exceção são os programas estragados de propósito, que podem não terminar: `mutate.ts` conta os que passam do prazo.
