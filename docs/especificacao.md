# Types: especificação da linguagem, versão 0.2

> Estado: visão geral da linguagem completa. O que já existe está em [`types-0.md`](types-0.md), [`types-1.md`](types-1.md), [`types-2.md`](types-2.md) e [`types-3.md`](types-3.md), e a versão 0.3 do compilador o aceita. O [plano](plano.md) divide o resto em etapas, e a próxima é o [Types-4](plano.md#types-4-desempenho). Os documentos de cada etapa prevalecem sobre este.

Types é uma linguagem com a sintaxe do TypeScript, compilada para binário nativo e executável ao vivo, sem máquina virtual. Agentes de IA e pessoas escrevem a mesma linguagem; muda só a formatação.

## Decisões

| # | Tema | Proposta |
| --- | --- | --- |
| 1 | Núcleo | Seis palavras novas sobre o TypeScript: `own`, `ref`, `struct`, `throws`, `uses` e `raw` |
| 2 | `any` e `unknown` | `unknown` só na fronteira do programa. `any` só no runner; o binário final não compila enquanto houver um |
| 3 | Memória | Coletor de lixo por padrão. `free` manual só em memória de dono único (`own`), verificado pelo compilador |
| 4 | Kernel e drivers | Perfil `kernel`: sem coletor, sem sistema operacional e sem interrupção por defeito |
| 5 | Erros | O compilador deduz os erros; funções exportadas precisam declará-los |
| 6 | Concorrência | Nenhuma memória mutável é compartilhada sem trava ou atômico. Corrida de dados não compila |
| 7 | Provas | Opcionais, por função, com solucionador automático |
| 8 | IA em baixo nível | A mesma gramática sem formatação, funções `raw x64` com instruções da CPU e edição do programa por símbolo |
| 9 | Código existente | Chama e é chamado por C. Módulos Types podem substituir partes de um projeto Node |
| 10 | Primeiro compilador | Escrito em Assembly, para um subconjunto mínimo. O atual é escrito em Types |
| 11 | Extensão | `.ty` para todos os arquivos |

## Testes da versão 1.0

A versão 1.0 só é declarada pronta quando todos passarem.

| Tema | Teste |
| --- | --- |
| Kernel | Um kernel mínimo e um driver, com falha injetada em cada alocação: zero interrupções |
| Simplicidade | Alguém de fora escreve um segundo compilador do Types-0 só com a especificação, e ele passa em todos os testes |
| Compiladores | O analisador sintático do TypeScript, portado para Types, dá a mesma saída que o de Go em tempo igual ou menor |
| Provas | Um descompressor zlib com contrato provado, em Windows e Linux, no mínimo tão rápido quanto a libdeflate. O contrato diz, para toda entrada: a função termina, não para por defeito, devolve exatamente os bytes que as RFCs 1950 e 1951 definem se a entrada é válida e a recusa se não é. A definição das RFCs é escrita à parte, sem copiar o código provado |
| Adoção | Três produtos em produção feitos por equipes sem ligação com o projeto |
| Agentes | Vencer TypeScript, Rust e C no teste de agentes |
| Servidor HTTP | Superar Express, Axum e Actix Web em desempenho e segurança, no [marco HTTP](marco-http.md) |
| Inferência | Um motor roda um modelo aberto com os mesmos tokens do llama.cpp e pelo menos 90% da velocidade, tanto na leitura do texto quanto na geração, medidas em separado. Modelo, quantização, máquina, número de threads e versão do llama.cpp são fixados em um commit antes da primeira medição |

O [POC](#o-que-o-poc-mostrou) mostrou que a base funciona. Estes testes exigem a linguagem completa.

## O que “sem falhas” garante

Nenhum compilador garante que um programa faz o que o autor queria. Types elimina classes inteiras de falha e deixa visível o que sobra.

| Falha | Tratamento | Limite |
| --- | --- | --- |
| Usar memória já liberada, liberar duas vezes | Erro de compilação | Não vale dentro de `raw` |
| Memória esquecida | Coletor, ou liberação automática do `own` | Um objeto ainda referenciado, mas inútil, continua ocupando memória |
| Acesso fora do limite, estouro de inteiro, divisão por zero | O compilador prova que não ocorre ou insere uma checagem | A checagem interrompe o programa. Com `throws never`, ou no perfil `kernel`, o código não compila |
| Valor nulo ou não inicializado | Erro de compilação | `x!` é um pedido explícito de checagem: se `x` for `null`, o programa para com um defeito. Não vale dentro de `raw` |
| Erro não tratado | Erro de compilação | Uma saída de `print` ou `write` que não pode ser gravada encerra o programa com 106, sem passar pelo `catch`. Quem quer tratá-la usa `sendOutput` |
| Lógica errada | Contratos opcionais `requires` e `ensures`, checados em testes e no runner | Um contrato errado aprova um código errado |
| Falta de memória, estouro de pilha, laço infinito, defeito de hardware | Em alloc, falta de memória é um erro declarado. No coletor, encerra o programa | Os demais só podem ser testados |
| Defeito no próprio compilador ou no runtime | Testes comparativos, coleta forçada e recompilação de si mesmo com resultado idêntico | Reduz o risco, não o elimina. O coletor e o alocador são escritos em Assembly, e um erro neles pode corromper a memória |

Uma função `throws never` só compila se o compilador provar que nada nela pode falhar. No perfil `kernel`, uma checagem que não puder ser provada precisa virar um erro declarado, como em `try checked(a + b)`.

O comando `types audit` lista todos os trechos `raw`, que são os únicos pontos do programa onde as garantias de memória dependem de quem escreveu. Ele informa também quantas linhas de Assembly tem o runtime, em que é preciso confiar.

## Um caminho único

Para cada ação há uma forma de escrevê-la, e ela é a mais clara.

- **Um recurso novo que repete outro só entra se o antigo sair,** na mesma versão. O documento da etapa lista as formas que já fazem algo parecido e diz por que não bastam.
- **O que sai:** uma forma sai se todo programa que a usa pode usar outra, que fica, com o mesmo resultado, os mesmos efeitos e erros que dizem o mesmo ou mais, sem custar mais. Coincidir só em alguns tipos não basta.
- **O que fica mesmo assim:** uma forma mais curta ou mais restrita só fica por um de dois motivos, e a norma diz qual. Ela evita um erro que a geral permite, como `a.entries()`, em que não há índice a errar. Ou é um hábito tão comum do TypeScript que recusá-la custaria mais do que ajuda, como `i++`, `includes` e `map.has`.
- Se duas formas fazem ações diferentes, a norma diz quando usar cada uma.
- O compilador reconhece a forma que saiu e mostra a que ficou. `--fix` faz a troca quando ela não pode mudar o resultado.
- Uma forma já lançada só sai em uma versão que declara a quebra em `breaking`.

## Sintaxe

A referência é o TypeScript 7.1, [estável desde 18 de dezembro de 2026](https://alphasignal.ai/news/microsoft-s-typescript-7-1-cuts-type-checking-time-in-half-and-adds-framework). Funções, interfaces, genéricos, uniões, `const`, `let`, `for`, `switch` e módulos são escritos da mesma forma.

```ts
export function countPrimes(limit: u32): u32 throws OutOfMemory {
  const composite: own u8[] = try alloc<u8>(limit + 1);
  let count: u32 = 0;
  for (let n: u32 = 2; n <= limit; n++) {
    if (composite[n] === 0) {
      count++;
      for (let m: u64 = u64(n) * u64(n); m <= u64(limit); m += u64(n)) {
        composite[m] = 1;
      }
    }
  }
  free(composite);
  return count;
}
```

- **Funciona com pouca mudança:** código TS tipado que usa só funções, interfaces, uniões e controle de fluxo, sem bibliotecas do JavaScript.
- **Igual na escrita, diferente no significado:** o tamanho e os índices de um texto contam bytes UTF-8, não unidades UTF-16. Dois tipos com os mesmos campos são diferentes se têm nomes diferentes. `sort()` ordena números como números, `!` é checado em execução, e um inteiro que não cabe no tipo é defeito.
- **Não existe em Types:** `var`, `==`, `undefined`, `class`, `number`, `forEach`, `as` para tipos, `eval`, `prototype`, `arguments` e conversões implícitas. O compilador sugere a troca em cada caso.
- **Mutação visível:** uma chamada que pode alterar um argumento o marca, como em `readInput(ref line)`. Sem a marca, a função não o altera **diretamente**. Ainda pode alterá-lo por outro caminho, como o resultado de outra função, e estas são as [saídas conhecidas](types-1.md#quem-pode-alterar-um-parâmetro). Enquanto existirem, a falta da marca não é uma garantia, e o guia diz isso.
- **Sem coerção e sem herança comum:** `===` exige o mesmo tipo dos dois lados, e `class X extends Error` só declara um erro. Um campo `private` de uma `interface`, no Types-6, só é visto no módulo dela.
- **Novo em relação ao TS:** `own`, `ref`, `struct`, `throws`, `uses` e `raw`, além de `try` antes de uma chamada. Quem escreve provas usa também `requires`, `ensures`, `invariant` e `decreases`.

## Tipos

Todo valor tem um tipo conhecido na compilação, e o tipo é verdadeiro na execução. `as` não converte valores: `u32(x)` converte um número, e `x is T` confere um tipo.

- Os números são `i8` a `i64`, `u8` a `u64`, `usize`, `f32` e `f64`. `number`, do TypeScript, não existe: ele é o `f64`, e quase sempre é usado para contar, onde o certo é `u32` ou `usize`.
- `null` é a única ausência de valor, e só existe onde o tipo diz `T | null`.
- Variáveis locais podem ter o tipo deduzido. Parâmetros, retornos e exportações sempre o declaram.

### `any` e `unknown` como temporários

| Proposta | Como funciona | Problema |
| --- | --- | --- |
| **A. Quarentena (recomendada)** | `unknown` só recebe dados externos e precisa ser verificado antes de sair da função. `any` só roda no runner | Obriga a resolver os tipos antes de publicar |
| B. Prazo de validade | Cada `any` leva um motivo e a versão em que deixa de compilar | Permite publicar com a fraqueza, e o prazo tende a ser adiado |
| C. Proibição | `any` não existe, só `unknown` | Prejudica o rascunho rápido no runner |

Na proposta A, o runner registra os tipos que passaram por cada `any`, e `types check` sugere o tipo definitivo. Mesmo no runner, cada uso de um `any` é checado e uma falha aponta a linha.

```ts
class InvalidInput extends Error {
  readonly field: string;
}

function readAge(input: unknown): u8 throws InvalidInput {
  if (input is u8) {
    return input;
  }
  throw new InvalidInput({ field: "idade" });
}
```

## Memória

Há três modos, e o tipo de cada valor diz em qual ele está.

| Modo | Como se escreve | Quem libera | Garantia |
| --- | --- | --- | --- |
| Gerenciado (padrão) | `const u: User = { name }` | Coletor de lixo | Total |
| Dono único | `own T`, com `alloc` e `free` | O programador com `free`, ou o compilador no fim do escopo | Total, verificada na compilação |
| Bruto | `ptr<T>`, dentro de `raw` | O programador | Nenhuma |

`free` não é aceito em um objeto gerenciado, porque outra parte do programa ainda pode apontar para ele. Permitir isso traria de volta o uso de memória já liberada. Quem quer controle manual cria o valor como `own`.

- Um `own` tem um só dono. Passá-lo adiante transfere a posse, e usá-lo depois disso é erro de compilação.
- Um parâmetro `ref T` empresta o valor durante a chamada. Ele não pode ser guardado nem devolvido, o que dispensa as anotações de tempo de vida do Rust. `ref T` é exclusivo e permite escrever; `ref readonly T` só lê e pode ser compartilhado.
- `fill` e `set` cumprem o papel de `memset` e `memcpy`, com checagem de tamanho. Os nomes são os dos vetores de bytes do TypeScript. `copy` tem outro sentido, [abaixo](#compartilhar-montar-e-copiar).
- Na primeira versão, um bloco `own` não guarda referências gerenciadas, nem o contrário. Isso mantém o coletor simples. No Types-6, uma `interface` pode ter [campos `own`](plano.md#own-em-um-campo), e passa a ser `own` por inteiro.

### Compartilhar, montar e copiar

| O que você quer | Como se escreve |
| --- | --- |
| Outro nome para o mesmo objeto | `a = b` |
| Um objeto ou lista nova, em que você troca algo e o resto é o mesmo | `{ ...b, age: 3 }`, `[...a, x]` |
| Uma duplicata independente, com tudo o que ela alcança | `copy b`, a partir do Types-4 |

Números e `boolean` são copiados por `=`, textos nunca mudam, e objetos, vetores e `Map` são compartilhados, então `=` custa quase nada. A exceção é o `struct`, dado simples do Types-4: `=` o copia por inteiro, e um `struct` grande custa o seu tamanho. `const` fixa o nome, não o conteúdo, também com uma exceção: um `const` de `struct` não muda, porque a mudança ficaria só na cópia.

Monte o valor novo com `...` quando sabe o que muda. Use `copy` quando os objetos apontam uns para os outros ou a profundidade não é conhecida. As regras estão no [plano](plano.md#copiar-um-objeto).

## Erros e saídas

A assinatura de uma função diz tudo o que pode sair dela: o retorno, os erros e, no programa principal, os códigos de saída.

```ts
import { FileFailed, readText } from "std/fs";

export function loadConfig(path: string): Config
  throws FileFailed | InvalidFormat uses fs.read {
  const text = try readText(path);
  return try parseConfig(text);
}

// 0: sucesso, 2: configuração inválida
export function main(): 0 | 2 uses fs.read, io.out {
  try {
    const cfg = try loadConfig("app.json");
    print(cfg.name);
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "FileFailed":
      case "InvalidFormat":
        return 2;
    }
  }
}
```

- **Erros esperados** vão em `throws`. O compilador os deduz em funções internas e exige a declaração nas exportadas.
- **`try` antes da chamada** marca cada ponto de onde um erro pode subir. Sem ele, o código não compila.
- **O `catch` é exaustivo:** `e` tem o tipo exato dos erros possíveis, e esquecer um deles é erro de compilação.
- **Defeitos do programa**, como índice fora do limite, não entram em `throws`. O programa para com um código próprio e indica a linha. `throws never` e o perfil `kernel` proíbem até isso.
- **Memória `own`** é liberada pelo compilador quando um erro interrompe a função no meio.

## Concorrência

Duas tarefas nunca alteram a mesma memória sem sincronização, porque o compilador recusa o programa. A exceção são os trechos `raw`. Nenhum destes recursos cria palavras novas: `scope`, `region`, `Shared`, `Mutex` e os demais são funções e tipos da biblioteca.

```ts
export function parallelSum(values: Shared<u64[]>, workers: usize): u64
  throws ThreadFailed uses thread.start {
  const total = new Atomic<u64>(0);
  try scope((tasks) => {
    for (const part of values.split(workers)) {
      try tasks.spawn(() => {
        const partial = sum(part);
        total.update((current) => current + partial);
      });
    }
  });
  return total.read();
}
```

| O que atravessa threads | Regra |
| --- | --- |
| `own T` | A posse muda de thread; a origem perde o acesso |
| `Shared<T>` | Imutável por inteiro. Só nasce de uma `region` ou de uma cópia. Liberado quando a última thread o solta |
| `Atomic<T>` | Um escalar que várias threads alteram |
| `Mutex<T>` | Qualquer outro dado que várias threads alteram: `string` copiado, `struct`, `own` e `Shared` |
| `Channel<T>` | Uma fila de valores de uma thread para outra: escalares e o que um `Mutex` leva |
| Objeto gerenciado comum | Não atravessa; precisa ser copiado ou criado em uma `region` |

`region(() => parse(file))` cria os objetos em uma área própria e devolve um `Shared<T>`. A área inteira é congelada sem cópia, pode conter ciclos e é liberada de uma vez. É o que permite a várias threads lerem a mesma árvore de um compilador.

- **Threads do sistema, geridas pelo código:** quantidade, núcleos, prioridade, espera, cancelamento e encerramento são escolhidos pelo programa. Os detalhes estão no [plano](plano.md#types-5-concorrência-e-rede).
- **Coletor por thread:** cada thread tem sua própria área gerenciada. Uma coleta não pausa as demais.
- **`async` e `await`:** escritos como no TypeScript. Na mesma thread, a troca de tarefa só ocorre em um `await`. Uma chamada `async` sem `await` é recusada, e duas coisas ao mesmo tempo são sempre duas tarefas de um `scope`.
- **Tarefas com dono:** nenhuma sobrevive ao seu `scope`. Se uma falha, as outras são canceladas e o erro sobe.
- **Atômicos:** ordens `relaxed`, `acquire`, `release` e `seqCst`, com o mesmo significado do C++20. O padrão é `seqCst`.
- **Interrupções:** no perfil `kernel`, uma função com `uses cpu.interrupt` só acessa atômicos e travas próprias para interrupção. Ela não pode chamar nada que declare `uses time.sleep`, como uma alocação que espera memória.
- **Travamento mútuo:** `Mutex<T, nível>` obriga a adquirir travas em ordem, e é exigido no perfil `kernel`. Esperas circulares em canais continuam possíveis e só aparecem em teste.

## Provas opcionais

Quem precisa de mais do que as regras da linguagem pode pedir uma prova, função por função. O resto do programa não paga por isso.

| Nível | O que o compilador garante | Trabalho de quem escreve |
| --- | --- | --- |
| Padrão | Tipos, memória, corridas de dados e erros | Nenhum |
| `throws never` | A função também nunca para por defeito | Reescrever o que não puder ser provado |
| Contrato provado | `requires` e `ensures` valem para toda entrada | Contratos, invariantes de laço e medida de término |

Um contrato ainda não provado é checado nos testes e no runner. `types prove` tenta prová-lo, e o manifesto pode exigir que todos estejam provados.

```ts
function max(a: i32, b: i32): i32
  ensures (result >= a && result >= b && (result === a || result === b)) {
  return a > b ? a : b;
}
```

A proposta usa um solucionador automático, no estilo do Dafny, em vez de provas manuais. Em um estudo com modelos de linguagem, o acerto foi de [82% em Dafny, 44% em Verus e 27% em Lean](https://arxiv.org/pdf/2509.22908).

- **Contrato afrouxado:** `types audit` destaca toda mudança em contrato. Uma pessoa aprova a mudança, separada do código.
- **Trechos `raw`:** podem receber contrato, mas a prova deles exige uma lógica própria de ponteiros e fica para depois da 1.0.
- **Diferença para o Rattle:** a prova de Types cobre o programa, não as instruções geradas. O solucionador e o gerador de código continuam sendo partes em que é preciso confiar. O Rattle vai mais longe nesse ponto.

## Como a IA escreve em baixo nível

Há uma linguagem só, uma gramática só e uma porta para a máquina. O agente escreve sem formatação; a pessoa lê com formatação; as regras de tipo, memória e erro são as mesmas.

```mermaid
flowchart TD
  V[Verbosa: para pessoas lerem] <--> P[Programa tipado único: tipos, memória, erros e uso de hardware]
  S[Seca: para agentes escreverem] <--> P
  R[Função raw x64: instruções da CPU] --> P
  P --> G[Gerador de código x64]
  G --> L[Runner ao vivo]
  G --> E[Binário Linux, ELF]
  G --> W[Binário Windows, PE]
```

Verbosa · para pessoas lerem\
Seca · para agentes escreverem\
Função raw x64 · instruções da CPU\
Programa tipado único · verifica tipos, memória, erros e uso de hardware\
Gerador de código x64\
Runner ao vivo · gera na memória e executa\
Binário Linux · formato ELF\
Binário Windows · formato PE

As setas duplas são conversões sem perda: `types format` passa para a forma verbosa o que o agente escreveu na seca.

### Forma seca

É o próprio código Types sem espaços nem recuos. `types pack` gera a forma seca e `types format` a formata de volta, sem perda:

```ts
export function countPrimes(limit:u32):u32 throws OutOfMemory{
const composite:own u8[]=try alloc<u8>(limit+1);
let count:u32=0;
for(let n:u32=2;n<=limit;n++){
if(composite[n]===0){
count++;
for(let m:u64=u64(n)*u64(n);m<=u64(limit);m+=u64(n)){
composite[m]=1;
}
}
}
free(composite);
return count;
}
```

Total de 8 programas curtos, com os mesmos nomes em todas as formas e o tokenizador `o200k_base`:

| Forma | Tokens | Diferença |
| --- | --- | --- |
| Verbosa | 897 | base |
| Seca: mesma gramática, sem formatação | 703 | −21,6% |
| Dialeto próprio, com palavras abreviadas | 698 | −22,2% |

Um dialeto próprio economizaria só mais 5 tokens em 897, e teria um custo alto. Em linguagens raras no treinamento, os melhores modelos [não passam de 11,2% de acerto](https://arxiv.org/html/2603.09678), contra 100% em Python e JavaScript. Aquele teste usa linguagens exóticas de propósito, então o efeito em Types seria menor, mas a direção é clara: quanto mais parecido com TypeScript, melhor.

Entre programas, sem um modelo de linguagem no meio, a troca usa o programa tipado em formato binário. Quem recebe verifica tudo de novo.

### Funções `raw x64`

O corpo é escrito em instruções da CPU. A assinatura diz em que registradores entram e saem os valores, e o compilador confere quem a chama.

```ts
raw x64 function crc32cStep(crc: u32 in eax, byte: u8 in dl): u32 in eax
  uses cpu.sse42 {
  crc32 eax, dl
}
```

Entre os dois extremos ficam operações portáteis, como `simd<f32, 8>`, que o compilador traduz para cada CPU.

### Alternativas descartadas

- **Dialeto seco separado:** quase não economiza tokens além da remoção da formatação e obriga o modelo a aprender outra sintaxe.
- **Formato binário como linguagem do agente:** modelos de linguagem escrevem texto, e a pessoa perderia a visão direta do programa.

## Ferramentas para agentes

O ganho maior para um agente não está em escrever menos letras, e sim em ler menos código e errar menos vezes até compilar.

| Comando | O que faz |
| --- | --- |
| `types check --json` | Cada erro traz código fixo, local, causa e correção proposta como edição pronta |
| `types guide` | Manual da versão instalada, com no máximo 8 mil tokens, para caber no contexto do agente |
| `types test` | Testes reproduzíveis: relógio, acaso e rede só entram se declarados em `uses` |

`types query` e `types edit`, que leem e alteram uma função pelo nome, existem só na 0.3. Eles não cumpriram a [meta de tokens](types-3.md#como-a-etapa-fecha) e saem na 0.4.0. Uma forma nova pode voltar no Types-6, se a cumprir.

O editor de código usa o mesmo compilador, por meio de `types lsp`. A meta é responder em até 100 ms depois de cada tecla, em um projeto de 100 mil linhas.

Exemplo de erro em JSON:

```json
{"code":"T0412","at":"primes.ty:12:3","error":"use_after_free",
 "value":"composite","freedAt":"primes.ty:11:3",
 "fix":{"safe":true,"move":{"line":11,"after":12}}}
```

### Teste de agentes

São 100 tarefas com testes ocultos, resolvidas em Types, TypeScript, Rust e C por três modelos de fabricantes diferentes. Types precisa resolver mais que cada uma das três, com diferença acima da incerteza da medida, gastar no máximo os tokens de TypeScript, não ter defeito de memória ou concorrência fora de `raw` e rodar em até 1,2 vez o tempo de C.

Types começa em desvantagem, porque os modelos já foram treinados nas outras três. As regras completas foram [fixadas antes dos resultados](teste-de-agentes.md).

## Hardware, kernels e drivers

O projeto escolhe um perfil, e o perfil define o que a linguagem oferece.

|  | Perfil `app` | Perfil `kernel` |
| --- | --- | --- |
| Sistema operacional | Windows ou Linux | Nenhum |
| Coletor de lixo | Sim | Não; `new` gerenciado não compila |
| Memória | Os três modos | `own`, `ref` e `raw` |
| Defeitos do programa | Encerram o processo | Não compilam; precisam virar erro declarado |
| Portas, interrupções, registradores de controle | Não | Sim, com `uses` |

No perfil `kernel`, nada acontece escondido:

- **Alocação:** `alloc` recebe sempre um alocador, que diz se pode esperar por memória.
- **Registradores de dispositivo:** `Mmio<T>` garante que cada leitura e escrita aconteça, na ordem escrita.
- **Custos:** `types build --costs` mostra as alocações, checagens e liberações inseridas pelo compilador.
- **Módulos para o Linux:** entram pela interface C e usam os atômicos do próprio kernel, cujo modelo de memória é diferente do adotado por Types.

`uses` aparece na assinatura e sobe para quem chama, como `throws`. O manifesto do projeto lista o que é aceito, e o compilador recusa o resto. Em um kernel, basta liberar tudo no manifesto.

`uses` é uma verificação de compilação, não um isolamento. Em um sistema comum, quem limita o acesso em execução continua sendo o Windows ou o Linux.

**Ordem de suporte:** CPU x64 primeiro, depois kernel x64 em máquina virtual de teste, GPU e, por último, NPU. GPU e NPU dependem das interfaces de cada fabricante, muitas delas fechadas, e um sistema operacional próprio não poderia contar com os drivers existentes.

## C, biblioteca padrão e pacotes

Types precisa conviver com o código que já existe, e o C é a língua comum entre sistemas, drivers e bibliotecas.

- **Chamar C:** `types bind arquivo.h` gera as declarações. Uma função C é tratada como `raw` até alguém escrever uma camada segura sobre ela.
- **Ser chamado por C:** `export "C"` gera a função e o cabeçalho.
- **Layout:** todo `struct` tem os mesmos bytes que em C, no Linux e no Windows.

| Camada | Conteúdo | Exige |
| --- | --- | --- |
| `core` | Números, texto, fatias, resultados, atômicos | Nada; funciona em kernel |
| `mem` | Alocadores, `own`, listas e mapas | Um alocador |
| `std` | Arquivos, rede, processos, tempo, threads, JSON | Sistema operacional |

Criptografia não será escrita do zero: `std` usa bibliotecas em C já auditadas.

Um pacote declara no manifesto tudo o que usa. Não há scripts de instalação, as versões são fixadas por hash, e uma atualização que passa a exigir um novo `uses` precisa ser aceita por uma pessoa. O gerenciador compara as assinaturas, incluindo `throws` e `uses`, e recusa publicar uma quebra como atualização compatível.

### Migração a partir do TypeScript

- `types import` converte um arquivo TS e lista o que não tem equivalente, com o motivo e a linha.
- `types build --node` gera um módulo nativo para o Node e o arquivo `.d.ts`. Assim, um projeto existente troca um módulo por vez, sem reescrever o resto.

## Compilador e runner

O primeiro compilador, a semente, foi escrito em Assembly x64 e entende só o Types-0. Ele compila o compilador escrito em Types, que depois compila a si mesmo até gerar dois binários idênticos. Os dois geram direto os formatos ELF e PE, sem montador nem ligador externos.

A semente só roda no Linux e não recebe os recursos novos. A partir do Types-1, cada versão do compilador é compilada por uma anterior, que já conhece os recursos que ela usa. Essa corrente começa na semente e pode ser refeita do zero.

Entre os dois sistemas, muda só a camada que fala com o sistema: chamadas diretas ao kernel no Linux e `kernel32.dll` no Windows.

### Runner ao vivo

O runner usa o mesmo gerador de código do binário e executa o programa em outro processo, nunca dentro do compilador. Assim, um programa não alcança a memória de quem o executa.

Hoje, cada execução gera o programa inteiro. Quando a troca ao vivo existir, uma função alterada será a única gerada de novo.

Isso dá a experiência de uma linguagem interpretada, sem máquina virtual, e evita duas implementações com comportamentos diferentes. Um interpretador de verdade, passo a passo, pode vir depois para depuração e para conferir o gerador.

### Metas de desempenho

A comparação é a média geométrica do tempo em uma coleção fixa de programas, contra o mesmo programa em C com `clang -O2`.

| Etapa | Meta contra `clang -O2` | O que entra |
| --- | --- | --- |
| POC | Sem meta; igualar `clang -O0`, programa a programa | Tradução direta |
| [Types-4](plano.md#types-4-desempenho) | No máximo 1,2 vez o tempo | Alocação de registradores, expansão de funções, remoção de checagens provadas |
| Versão 1.0 | No máximo 1,1 vez o tempo | Vetorização e otimização de laços |

Types tem uma vantagem possível sobre o C: `own` e `ref` informam quando duas referências não apontam para a mesma memória. Em C, o compilador só sabe isso com certeza quando alguém escreve `restrict`, que ele não confere. Se essa vantagem aparece na prática, só a medição dirá.

Para o runner, a meta da versão 1.0 é executar uma função alterada em até 100 ms, em um projeto de 100 mil linhas.

No POC, o tempo ficou em cerca de 1,85 vez o do `clang -O2`, com cinco programas pequenos. Escrever um otimizador próprio até 1,1 vez é o maior risco técnico do projeto. Se a meta de 1,2 vez não for atingida, a alternativa é usar o LLVM só para gerar binários finais. O custo dela é alto: dois geradores que precisam dar o mesmo resultado, e uma dependência enorme que a reconstrução a partir da semente não cobre.

## O que o POC mostrou

O POC usou o Types-0 e terminou em 24 de dezembro de 2026. As 32 verificações passaram no Linux, no Wine, no Windows real e no WSL: o runner e o binário deram os mesmos resultados que C e TypeScript, os programas errados foram recusados, e cada falha de alocação virou um erro declarado, sem memória esquecida. Os números de cada commit estão na [branch `historico`](../../../tree/historico).

Média geométrica do tempo nos cinco programas de cálculo. Abaixo de 1, Types é mais rápida:

| Sistema | Contra `clang -O0` | Contra `clang -O2` | Contra Node |
| --- | --- | --- | --- |
| Linux, compilador em Types | 0,79 | 1,85 | 0,59 |
| WSL, com a semente | 0,56 | 1,67 | 0,45 |
| Windows, com a semente | 0,63 | 1,83 | 0,63 |

O que mudou na especificação por causa dele:

| O que se supunha | O que se viu | Consequência |
| --- | --- | --- |
| Tradução direta iguala o `clang -O0` em tudo | Fibonacci levou 1,12 vez no WSL e 1,35 no Windows; o CRC32C em Assembly, 1,04 no Linux | O custo de chamar funções entra no Types-4 |
| O runner executa as instruções na própria memória | Isso daria ao programa acesso à memória do compilador | O runner usa sempre outro processo |
| Types-0 basta para escrever o compilador | Foi preciso acrescentar argumentos, arquivos e processos | Entrada e saída entram já no Types-1 |
| Um subconjunto sem `struct` é cômodo | O compilador guarda tudo em um vetor `u64[]`, com posições nomeadas à mão | Objetos vêm antes de otimizações |
| O piloto de agentes caberia no POC | Types-0 não tem texto nem objetos; quase nenhuma tarefa comum cabe nele. O piloto não foi feito | O piloto passa para o fim do Types-3 |
| A troca de função ao vivo viria com o runner | Cada execução ainda gera o programa inteiro | A troca entra no Types-4 |

## Rattle e linguagens próximas

[Rattle](https://github.com/anthropics/rattle) é da Anthropic, foi [lançada em dezembro de 2026](https://thenewstack.io/anthropic-rattle-verified-language/) e resolve outro problema: provar matematicamente que o código cumpre um contrato. O site [rattle.page](https://rattle.page/) é documentação da comunidade.

|  | Rattle | Types (proposta) |
| --- | --- | --- |
| Sintaxe | Parecida com Rust | Parecida com TypeScript |
| Garantia principal | Prova formal até o executável | Regras do compilador, com prova opcional por função |
| Sistemas | Linux x64 | Windows e Linux x64 |
| Kernel, sem sistema operacional | Questão em aberto | Perfil previsto |
| Execução ao vivo | Não mencionada nas páginas consultadas | Runner, sem troca de função por enquanto |
| Situação | Prévia de pesquisa, sem manutenção e não recomendada para produção | Pré-1.0: até o Types-3 funciona, e o resto está em etapas |

Rattle oferece garantias mais fortes que as de Types, ao custo de escrever provas. Types toma dela duas ideias: contratos na assinatura e funções que comprovadamente não falham. Ela também mostra o limite do método: um agente pode afrouxar o contrato para o código passar, então contratos precisam de revisão.

Outras referências para agentes:

- [Zero](https://github.com/vercel-labs/zerolang), da Vercel Labs: experimental, permite ao agente consultar e alterar o programa como um grafo, com menos tokens.
- [ilo](https://docs.rs/crate/ilo/latest): sintaxe extremamente curta. Anuncia um terço dos tokens do Python, com base em um único exemplo.
- [A Language for Agents](https://lucumr.pocoo.org/2026/2/9/a-language-for-agents.md), de Armin Ronacher: recomenda sintaxe familiar, chaves em vez de indentação, efeitos explícitos e erros tipados. Types segue os quatro pontos.
