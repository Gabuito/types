# Types-3: projetos e ferramentas

Types-3 acrescenta ao [Types-2](types-2.md) o que falta para escrever um programa de verdade: vários arquivos, testes, JSON, arquivos, processos, rede e um servidor HTTP de uma thread. Acrescenta também as ferramentas com que um agente lê e altera um projeto. Este documento é normativo e só diz o que muda. O que ele não menciona continua como em Types-2, [Types-1](types-1.md) e [Types-0](types-0.md).

- Um programa Types-2 válido é um programa Types-3 válido, com o mesmo resultado, a não ser que use uma das [formas que saem](#formas-que-saem). Nesse caso, é recusado, e a mensagem mostra a forma que ficou. As mudanças que os testes antigos percebem estão em [Compatibilidade](#16-compatibilidade). Nenhuma palavra nova é reservada.
- O que não está em nenhum dos quatro documentos é recusado, nunca aceito com outro significado.
- Types-3 é o que a versão 0.3 do compilador aceita. O que chega depois está marcado no texto, com "A partir da 0.3.1" ou "A partir da 0.4.0". Os exemplos são compilados a cada validação, menos os marcados com uma versão que ainda não saiu.

## 1. Exemplo

`types.json`:

```json
{ "name": "orders", "version": "0.1.0", "main": "src/main.ty", "effects": ["io.err", "net.listen"] }
```

`src/orders.ty`:

```ts
import { parseJson } from "std/json";
import { assertEqual } from "std/test";

export interface Item {
  readonly name: string;
  readonly price: u32;
  readonly amount: u32;
}

export interface Order {
  readonly customer: string;
  readonly items: Item[];
}

export class EmptyOrder extends Error {
  readonly customer: string;
}

export function totalOf(order: Order): u32 throws EmptyOrder | Overflow {
  if (order.items.length === 0) throw new EmptyOrder({ customer: order.customer });
  let sum: u32 = 0;
  for (const item of order.items) {
    sum = try checked(sum + item.price * item.amount);
  }
  return sum;
}

test("soma os itens", () => {
  const text = `{"customer":"Ana","items":[{"name":"pão","price":700,"amount":2}]}`;
  assertEqual(try totalOf(try parseJson<Order>(text)), 1400);
});
```

`src/main.ty`:

```ts
import { jsonResponse, Request, Response, serve, textResponse } from "std/http";
import { parseJson } from "std/json";
import { listen } from "std/net";
import { Order, totalOf } from "./orders.ty";

interface Receipt {
  readonly customer: string;
  readonly total: u32;
}

function answer(request: Request): Response {
  if (request.path !== "/orders") return textResponse(404, "caminho desconhecido");
  if (request.method !== "POST") return textResponse(405, "use POST");
  try {
    const order = try parseJson<Order>(request.body);
    const receipt: Receipt = { customer: order.customer, total: try totalOf(order) };
    return try jsonResponse(200, receipt);
  } catch (e) {
    switch (e.kind) {
      case "InvalidJson":
        return textResponse(400, `${e.path}: ${e.reason}`);
      case "EmptyOrder":
        return textResponse(422, `pedido vazio de ${e.customer}`);
      case "Overflow":
        return textResponse(422, "total grande demais");
      case "JsonFailed":
        return textResponse(500, "resposta que não cabe em JSON");
    }
  }
}

export function main(): 0 | 2 uses io.err, net.listen {
  try {
    try serve(try listen({ port: 8080 }), {}, answer);
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "NetFailed":
        return 2;
    }
  }
}
```

`types test` executa o teste, e `types run` inicia o servidor. Um `POST /orders` com o texto do teste recebe `{"customer":"Ana","total":1400}`.

## 2. Gramática

Substitui ou acrescenta estas regras. As não listadas são as de Types-2.

```ebnf
module       = { import } { reExport | declaration | testDecl } ;
import       = "import" "{" name { "," name } [ "," ] "}" "from" STRING ";" ;
reExport     = "export" "{" name { "," name } [ "," ] "}" "from" STRING ";" ;
name         = IDENT [ "as" IDENT ] ;
declaration  = errorDecl | constDecl | interface | typeDecl | function | rawFunction ;
for          = "for" "(" [ localDecl | simple ] ";" [ expr ] ";" simple ")" block ;   (* a atualização é obrigatória *)
errorDecl    = [ "export" ] "class" IDENT "extends" "Error" "{" { "readonly" IDENT ":" type ";" } "}" ;
constDecl    = [ "export" ] "const" IDENT ":" type "=" constValue ";" ;
constValue   = [ "-" ] literal | "[" [ constValue { "," constValue } [ "," ] ] "]" ;
testDecl     = "test" "(" STRING "," "(" ")" "=>" block ")" [ uses ] ";" ;

params       = param { "," param } [ "," ] ;                       (* também em literais de função *)
args         = arg { "," arg } [ "," ] ;
typeParams   = "<" typeParam { "," typeParam } [ "," ] ">" ;
typeArgs     = "<" type { "," type } [ "," ] ">" ;
type         = (* as de Types-2 *) | ( "own" | "ref" ) IDENT ;      (* IDENT é um recurso: seção 6 *)
```

- `import`, `from`, `as` e `test` não são reservadas. Só têm significado próprio no nível do arquivo, nas posições acima.
- `import` vem antes de qualquer declaração; senão, `T0102`.
- `import * as x`, `import x from`, `export default`, `export *`, `import()` e `require` não existem. São `T0102`, e a mensagem mostra a forma aceita.
- Um tipo ou erro com o nome de uma função predefinida, declarado ou importado, não a esconde: onde se espera um valor, o nome é o da função, e depois de `new`, o da classe.
- Uma vírgula final passa a ser aceita em parâmetros, argumentos e listas de tipos, como no TypeScript.

### `for…of` com o índice

```ts
for (const [i, name] of names.entries()) {
  print(`${i + 1}: ${name}`);
}
```

- `a.entries()` só existe logo depois de `of`, com `[i, x]`. Em outro lugar é `T0302`: não cria um valor nem um vetor de pares.
- `a` é `T[]` ou `readonly T[]`. `i` é `usize`, `x` é o elemento, e os dois são `const`. `x` tem um nível a menos que `a`, e no mínimo 0, como em `for (const x of a)`.
- `a` é avaliado uma vez, e o índice é comparado com o tamanho atual antes de cada volta, como em `for…of`. `break`, `continue` e `return` funcionam.
- Não aloca nada, e custa o mesmo que `for…of` com um contador escrito à mão.
- `for (const [i, x] of a)`, sobre um vetor, continua `T0302`, e a mensagem mostra `a.entries()`. No TypeScript, aquela forma abre cada elemento como um par, então a troca é uma sugestão.
- Um `Map` já é percorrido com `[k, v]`. `map.entries()` é `T0311`. Logo depois de `of`, o `fix` apaga `.entries()`. Em outro lugar, como `const pairs = ages.entries();`, não há correção: apagar o fim guardaria o próprio `Map`.

**Qual laço usar:** `for…of` para cada elemento; com `entries()`, se o índice faz falta; `for` com contador para pular, voltar, percorrer um `own` ou contar sem um vetor; `while` para o resto. `map`, `filter`, `reduce` e os outros métodos que devolvem um valor continuam.

### `wrap` com conta modular

`wrap<T>(x)` passa a fazer a conta de dentro sem parar por estouro, para hashes, geradores de números e formatos binários:

```ts
function fnv1a(data: readonly u8[]): u64 {
  let hash: u64 = 0xcbf29ce484222325;
  for (const byte of data) {
    hash = wrap<u64>((hash ^ u64(byte)) * 0x100000001b3);
  }
  return hash;
}
```

- **Por estas operações, o resultado é o dos bits baixos do valor exato dos operandos.** Uma conta é modular quando é `+`, `-`, `*` ou `-` unário de inteiros, em um tipo com pelo menos os bits de `T`, e o resultado dela chega ao `wrap` passando só por essas contas, por `&`, `|`, `^`, `~`, parênteses e pelo lado esquerdo de `<<`.
- **Tudo o mais continua conferido.** Atrás de `/`, `%`, `>>`, uma comparação, uma conversão, um índice ou uma chamada, os bits altos importam, e vale o que valeria fora do `wrap`: em `wrap<u8>((a + b) / 2)`, a soma ainda para com `D0002`, e em `wrap<u8>((a << 1) >> 1)`, o `<<` descarta bits como sempre. `?:` também fica de fora, para a regra ser curta: escreva um `wrap` em cada lado. A quantidade de um deslocamento também é conferida, com `D0005`, inclusive a conta que a calcula.
- **Um tipo com menos bits que `T`** continua conferido: em `wrap<u32>(x + y)`, com `u8`, a soma para com `D0002`. Converta antes: `wrap<u32>(u32(x) + u32(y))`.
- **Dentro de `checked`,** um `wrap` com uma conta modular é `T0508`, no `wrap`: ``this `wrap` drops the high bits, so `checked` cannot see it overflow: compute it outside``. Vale para tudo o que está escrito nos parênteses do `checked`, menos dentro de uma função literal, cujas contas não são dele. Ali o `wrap` modular é aceito e não pede um `checked` próprio (`T0510`), porque não pode falhar. Um `checked` dentro de `wrap` continua como é: confere as próprias contas.
- Fora de `wrap`, nada muda: um estouro é sempre um defeito.

### Código de saída com `?:`

Em `main`, `return ok ? 0 : 1;` passa a ser aceito. Cada lado é um dos literais que `main` declara, ou outro `?:` com a mesma regra, com ou sem parênteses. Senão, é `T0302`, no lado errado.

As mensagens mostram o que serve em cada caso. Fora de `main`, um resultado com dois códigos pede `boolean`, e um com três ou mais, uma união de textos, com a escolha do código em `main`. Em `main`, o exemplo usa dois dos códigos que ela declara: com `0 | 2`, `return ok ? 0 : 2;`.

### União de textos sem nome

`kind: "on" | "off"` continua `T0102`: uma união de textos precisa de um nome. No tipo de um campo, parâmetro ou variável, a correção é automática. Ela cria o tipo antes da declaração e dos comentários colados a ela, com o nome do campo, como `Kind`, ou com o do tipo na frente, como `LampKind`, se o primeiro já aparece no arquivo. Se o arquivo já tem um tipo com exatamente esses textos, usa esse; se tem mais de um, não há correção.

### Palavras que só valem no seu lugar

**A partir da 0.3.1.** `raw`, `own`, `ref`, `throws` e `uses` deixam de ser reservadas: podem ser o nome de uma variável, um parâmetro, um campo, uma função ou um valor importado com `as`. Agentes as escrevem assim, como em `const raw = readLine();`, e TypeScript aceita. Só não podem ser o nome de um tipo, de um erro nem de um parâmetro de tipo: `T0102`, no nome. Vale também para `import { Box as own }`, em que `Box` é um tipo. Assim, em posição de tipo, nunca há dúvida.

Cada uma tem sentido próprio só aqui, e fora daqui é um nome:

| Palavra | Tem sentido próprio | Exemplo | É um nome |
| --- | --- | --- | --- |
| `raw` | Antes de `x64`, em uma declaração. Quando existir o bloco `raw`, que `std` ganha no Types-4 e todo programa no [Types-6](plano.md#c-e-memória-bruta), também antes de `{`, no começo de uma instrução | `raw x64 function` | `raw = 1;`, `raw(x)`, `const y = raw;` |
| `own` | Em posição de tipo | `a: own u8[]` | `own: u32`, `own(x)`, `own[0]` |
| `ref` | Em posição de tipo. Em um parâmetro, antes de um nome. No começo de um argumento, antes de um nome ou de um lugar entre parênteses | `a: ref u8[]`, `(ref a: P)`, `f(ref a)`, `f(ref (a ?? b)[0])` | `(ref: u32)`, `(ref) => ref + 1`, `f(ref)`, `f(ref(a))`, `f(ref[0])`, `f(ref + 1)` |
| `throws` | Depois do tipo de retorno de uma função ou de um tipo de função, antes de um nome | `): u32 throws Bad` | `throws = 1;`, `throws(x)` |
| `uses` | Antes de um nome, depois do tipo de retorno, da lista de `throws`, do `)` de um [teste](#5-types-test) ou do registrador do resultado de uma função `raw x64` | `): void uses io.out`, `test("lê", () => { ... }) uses fs.read;`, `): u64 in rax uses cpu.sse42` | `uses = 1;`, `uses(x)` |

- **Na mesma linha, logo depois de um tipo,** `throws` e `uses` são sempre a palavra, também antes de algo que não é um nome: em `: void uses u8`, o erro aponta o `u8`.
- **Um `;` que falta não muda o sentido.** Em `let f: () => void` seguido, na linha de baixo, de `uses = 1;`, o que vem depois de `uses` é `=`, então é um nome, e o erro é o `;`. Em `const y = raw` seguido de `{ ... }`, também: `raw` não começa a instrução.
- **`raw {` no começo de uma instrução nunca é uma variável,** nem com a `{` na linha de baixo, porque uma variável sozinha não é uma instrução. Até existir o bloco, é `T0102`.
- **`f(ref (` é decidido por como o argumento termina.** Se, depois do `)`, o que vem termina em `[...]` ou `.nome`, é a marca, também com `!`, `?.` ou uma chamada no meio, como em `f(ref (a ?? b)[0])` e `f(ref (a ?? b)!.inner)`. Senão, é a chamada de uma função `ref`: `f(ref(a))`, `f(ref(a) + 1)`, `f(ref(a).trim())`. O espaço antes do `(` nunca conta.
- **Se há algo do programa chamado `ref` à vista,** a primeira forma tem duas leituras: `f(ref(a)[0])` marcaria `a[0]`, e em TypeScript altera o que `ref(a)` devolve. É sempre `T0102`, e a mensagem mostra as duas saídas: ``this can be read in two ways: write `let item = ref(a)[0];` before and pass `item`, or give your `ref` another name to mark `(a)[0]` ``.
- **`f(ref x)` é sempre a marca,** mesmo que exista uma variável `ref`. Se faltou uma vírgula, `x` é conferido como argumento com a marca. Vale também para um operador escrito com letras, como o `is` do Types-7: `f(ref is User)`, com uma variável `ref`, é `T0102`, e a mensagem pede outro nome para ela.
- **Um uso errado continua recusado,** e a mensagem diz o lugar da palavra, em vez de só dizer o que se esperava:

| Trecho | Mensagem (`T0102`) |
| --- | --- |
| `own a: u8[] = ...`, `function g(own a: u8[])` | `` `own` goes in the type: write `a: own u8[]` `` |
| `g(own a)` | ``an `own` value is passed without a mark: write `g(a)` `` |
| `g(ref 3)` | `` `ref` marks a variable that the function may change, and `3` is not one `` |
| `const b = ref a;` | `` `ref` only marks an argument or a parameter `` |
| `raw function g()`, `raw u8[]` | `` `raw` comes before `x64 function` `` |
| `function g() throws Bad: void` | `` `throws` goes after the return type: write `: void throws Bad` ``. O mesmo para `uses` |

### Nomes predefinidos

**A partir da 0.3.1,** há uma regra só: o nome do programa prevalece sobre o predefinido. Antes, `parse` e `Map` cediam, e `print`, `write`, `alloc`, `free`, `wrap`, `runProgram` e os outros de Types-0 eram `T0202`.

- Vale para uma função, uma constante global, uma variável, um parâmetro e um nome importado, no alcance de cada um. Dois nomes do programa iguais no mesmo bloco continuam `T0202`.
- **Erros e tipos predefinidos não cedem:** declarar `OutOfMemory` ou `u32` continua recusado. No `catch`, `case "OutOfMemory"` não diria qual dos dois é.
- **O que o compilador faz não muda.** Ele solta um `own` no fim do bloco, e `std` usa os predefinidos, tenha o programa um `free` ou um `print` próprio ou não. As regras de `wrap`, `checked`, `free` e `alloc` só valem para os predefinidos, reconhecidos pela declaração, e nunca pelo texto.
- **Dentro de `raw`,** no bloco do Types-6, chamar pelo nome `alloc` ou `free` algo que é do programa é `T0202`, com `related` na declaração. Ali, quem lê precisa ter certeza de qual memória é solta. Basta dar outro nome à função.
- **Embrulhar a predefinida com o mesmo nome é recusado.** `function print(x: string): void { print(x); }` chama a si mesma sem fim. Em uma função com o nome de uma predefinida, é `T0202`, na primeira chamada, se todo caminho chama a própria função antes de poder sair dela. Contam os caminhos como em [`own`](#consumir-dentro-de-try-e-de-laços): um `return`, um `throw` ou um `try` antes da chamada é uma saída, e as condições não são avaliadas. Uma chamada dentro de um literal de função não conta, porque pode nunca rodar.
  - A mensagem: `` `print` here is this function, not the predefined one: give the function another name ``.
  - A recursão comum, como `print(node.left)` dentro de um `if`, é aceita.
  - Embrulhar com `const` funciona: em `const compare = (a: u32, b: u32) => compare(b, a);`, o nome só passa a existir depois do valor, então o de dentro é o predefinido. Em TypeScript seria recursão.
  - `fail(x)` antes da chamada conta como uma chamada comum, não como uma saída.
  - Alguns enganos passam, e o programa para com `D0007`, que diz a função:
    - em `if (isDebug) { print(x); }`, a função ainda chama a si mesma, e o compilador não a distingue de uma nova tentativa correta;
    - quem acrescenta `function print(x: string): void { show(x); }` a um arquivo em que `show` já chamava `print` faz as duas se chamarem sem fim.
  - Na 0.3.1, vale só para os nomes que ela libera. Para `parse`, `checked`, `Map`, `Set` e `compare`, que já podiam ser cobertos, vale [a partir da 0.4.0](#compatibilidade-das-versões-seguintes), porque uma versão de correção não recusa um programa aceito.
- `types query` e `types signatures` mostram a declaração do programa. Uma mensagem que mandaria escrever um nome coberto diz também que ele está coberto, e onde, e a correção não é oferecida.

### Constantes globais

Uma constante global pode ser uma tabela: `const DAYS: readonly u8[] = [31, 28, 31];`.

- O tipo é um escalar, `string`, um tipo de literais ou um `readonly T[]` de um destes, em qualquer profundidade: `readonly (readonly u8[])[]`. Um vetor sem `readonly` é `T0302`, porque seria um estado global que muda.
- O conteúdo fica em memória que nunca muda, e o coletor não a percorre. Nada é executado para criá-la.

## 3. Módulos

Cada arquivo é um **módulo**, com nomes próprios. Só o que tem `export` pode ser importado.

| Caminho | Significado |
| --- | --- |
| `"./b.ty"`, `"../lib/c.ty"` | Um arquivo, a partir da pasta de quem importa. Sempre com `/` e com a extensão |
| `"std/json"` | Um módulo da biblioteca padrão, da mesma versão do compilador |
| Outro | `T0204`. Pacotes chegam no Types-6 |

- O caminho precisa ter as mesmas letras maiúsculas e minúsculas que o nome no disco, também no Windows; senão, `T0204`, com um `fix`. Assim, um projeto que compila em um sistema compila no outro.
- Dois caminhos que levam ao mesmo arquivo, inclusive por um atalho do sistema, são o mesmo módulo. Os atalhos são resolvidos antes, no arquivo e na pasta do projeto, e é o caminho resolvido que aparece nas mensagens e no binário.
- Em um projeto com `types.json`, um módulo não pode ficar fora da pasta dele: `T0204`.
- Um nome que o módulo não tem, ou que não tem `export`, é `T0205`. No segundo caso, `related` aponta a declaração. O `fix` acrescenta `export` no outro arquivo, se o nome foi declarado ali e não é `main`.
- Um nome importado conta como declarado no arquivo: repetido, é `T0202`. `as` dá outro nome. Igual a um [nome predefinido](#nomes-predefinidos), prevalece.
- `import` serve também para tipos e erros. `import type { P }`, `import { type P }` e `export type { P } from` são `T0102`, com um `fix` que apaga `type`. Não mudariam nada: um tipo importado não gera código. `import { type }` e `import { type as t }` importam algo chamado `type`, e valem.
- `import {} from`, `export {} from` e `a as a` são `T0102`: não fazem nada. No último, o `fix` apaga `as a`.
- `export { a } from "./b.ty"` exporta de novo e não cria o nome neste arquivo. Exportar dois nomes iguais é `T0202`. Uma volta de reexportações sem nenhuma declaração é `T0205`. `as main` é `T0307`, também em um `import`, e `export { main } from` é `T0205`.
- **Ciclos** são aceitos. Importar não executa nada, então não há ordem de execução nem valor ainda não criado.
- Um arquivo que não é o principal também pode ter `main`, com as regras de sempre, para rodar sozinho. Ela não pode ser importada: `T0205`.
- **Um `export` só pode citar o que quem importa consegue escrever.** Se um módulo é importado ou reexportado por outro, cada tipo ou erro citado em um `export` dele precisa ter `export` onde foi declarado. Senão, `T0205`, no nome citado, com `related` na declaração e o `fix` que acrescenta `export` nela. É um só erro, no lugar da falta, e não um em cada `import`.
  - Conta tudo o que o `export` escreve: parâmetros, resultado, `throws`, limites de genéricas, o tipo de uma `export const`, os campos e os casos, também dentro de um tipo de função.
  - Um `type` sem `export` que é outro nome para um tipo vale por esse tipo: `type Id = u32` pode ser citado, e um que leva a `Color` sem `export`, não. Uma união, também a de textos literais, é um tipo com nome próprio e precisa de `export`.
  - Um erro predefinido, como `Overflow`, pode ser citado mesmo que o arquivo o declare sem `export`.
  - Um arquivo que ninguém importa não é conferido, então nada muda para um programa de um arquivo só.
- Um arquivo importado é verificado por inteiro, mesmo que só um nome seja usado.

### Identidade

Um tipo ou erro é identificado pelo módulo em que foi declarado e pelo nome. Importar com `as`, ou por meio de um `export … from`, não cria outro. Duas interfaces `User` de arquivos diferentes são tipos diferentes, e a mensagem de um erro entre elas mostra os dois arquivos.

`e.kind` é o nome da declaração, não o de `as`. Por isso dois erros diferentes com o mesmo nome não podem chegar juntos ao mesmo lugar:

- Nenhuma lista de erros pode ter dois diferentes com o mesmo nome: a de uma função, de um bloco `try`, de um tipo de função ou a que chega por `E extends Error`, escrita ou deduzida. É `T0511`. `related` aponta a declaração do segundo erro, e `also`, um campo com a mesma forma que só existe aqui, a do primeiro. A saída é tratar um deles antes, em uma função que lança outro. O compilador nunca junta os dois em um só `case`.
- A posição é a do que traz o segundo: a chamada, o `throw`, o nome em `throws` ou o segundo ramo de `?:`. Em uma genérica que junta as listas de duas funções recebidas, é o argumento que traz a segunda.
- Em uma genérica com `throws E | Bad`, quem a usa com uma função que lança outro `Bad` recebe `T0511`. É uma segunda exceção, além de `T0318`, à regra do Types-2 de que uma genérica aceita não falha ao ser usada.
- Um erro sem campos com o nome de um predefinido de Types-1, como `Overflow`, continua sendo o mesmo erro em todos os módulos.

### O que atravessa um módulo

Nada se perde ao passar de um arquivo a outro. Um programa dividido em módulos tem os mesmos tipos, erros, efeitos, defeitos e recusas que teria em um arquivo só.

| | Regra |
| --- | --- |
| Erros | Uma função exportada declara os que lança, como já era exigido. Quem importa vê o que foi declarado, e o `try` é obrigatório do mesmo jeito. Os campos chegam ao `catch` sem que seja preciso importar a `class`. Para escrever o nome em `throws`, é preciso importá-la |
| Efeitos | A mesma regra, com `uses`. Um efeito é uma palavra do idioma e não é importado |
| Função como valor | Leva no tipo os erros e efeitos **declarados** pela função importada. Se um módulo exporta `F`, com `type F = () => void throws A`, `A` vale para quem importa `F` |
| Genéricos | O corpo é verificado no módulo de origem, com os nomes de lá. `E extends Error` e `F extends Effect` recebem as listas de quem chama, seja qual for o módulo |
| Só de leitura | A falta de `ref` em um parâmetro vale igual. A conta de [níveis](types-1.md#quem-pode-alterar-um-parâmetro) já era feita dentro de cada função, então não depende do arquivo. As três saídas conhecidas são as mesmas |
| `own` | Passar um `own` a uma função importada o consome, como a qualquer outra |
| Defeitos | A posição diz o arquivo: `src/orders.ty:23:40` |

`types signatures` mostra as funções de todos os módulos do programa, exceto os de `std`. Os arquivos vêm na ordem em que são importados pela primeira vez, a começar pelo principal. Um erro ou tipo que a função cita e o arquivo dela não importou vem explicado no fim da linha, como em `// NotFound from src/files.ty`, e em `"from": [{ "name": "NotFound", "file": "src/files.ty" }]` com `--json`. O campo não aparece quando não há o que explicar. Os itens vêm na ordem em que aparecem na assinatura, sem repetição, e, para um nome de `std`, `file` é `"std/fs"`, como no `import`. Se a função devolve outra e tem `throws` ou `uses` próprios, o resultado vem entre parênteses, como em `function pass(): (() => void) uses io.out`. Copiar a assinatura para o código continua não mudando o programa, depois de importar esses nomes, com `as` se o arquivo já tem outro igual.

### Caminhos nas mensagens

Em um projeto, os caminhos são os da pasta de `types.json`, com `/` nos dois sistemas. Sem projeto, o arquivo principal aparece como foi escrito no comando, e os outros, a partir da pasta dele. O caminho completo da máquina nunca entra no binário.

## 4. `types.json`

| Campo | Obrigatório | Significado |
| --- | --- | --- |
| `name` | Sim | Letras minúsculas, dígitos e `-`, até 64, começando por letra |
| `version` | Sim | `X.Y.Z`, como no SemVer |
| `main` | Sim | Arquivo principal, a partir da pasta de `types.json` e dentro dela |
| `effects` | Sim | Efeitos que o programa pode ter, sem repetir. `[]` é um programa sem nenhum |
| `compatibleSince` | Não | A versão mais antiga com que esta é compatível, também `X.Y.Z` e não maior que `version` |

- Campo desconhecido, repetido ou de outro tipo, efeito que não existe, valor fora das regras acima ou texto que não é JSON é `T0801`, na posição em `types.json`. Ele não aceita comentários.
- **Efeitos:** se `main` declara um efeito que não está em `effects`, é `T0602`, no nome do efeito em `uses`, com `related` em `types.json`. Como `main` precisa declarar tudo o que o programa alcança, nada escapa dessa conferência. Um efeito a mais em `effects` não é erro. Os testes não entram na conta, porque não fazem parte do programa.
- `check`, `build`, `run`, `signatures`, `test`, `query` e `edit` sem arquivo usam o `types.json` da pasta atual. Se não houver, é erro de uso.
- Com um arquivo no comando, `types.json` é ignorado, e tudo funciona como em Types-2.
- `types check` sem arquivo confere também todo `.ty` da pasta e das internas, mesmo o que ninguém importa. `types test` procura testes nos mesmos arquivos. Só o principal precisa de `main`. Pastas cujo nome começa com `.` e `node_modules` são ignoradas.

## 5. `types test`

```
types test [arquivo.ty ...] [--only TEXTO] [--seed N] [--jobs N] [--timeout MS] [--json]
```

`test("nome", () => { ... })` declara um teste, em qualquer módulo. Ele vê os nomes do arquivo, inclusive os que não são exportados.

- `check` confere os testes. `build` e `run` conferem e não os incluem no binário.
- Dois testes com o mesmo nome no mesmo arquivo são `T0202`.
- **Erros:** o corpo pode lançar qualquer erro, com o `try` de sempre. Um erro que sai dele é uma falha, e o relatório mostra o nome e os campos.
- **Efeitos:** o que o teste alcança precisa ser declarado depois do parêntese, como em `test("lê", () => { ... }) uses fs.read;`. Senão, `T0601`, com um `fix`. `io.out` e `io.err` não precisam, porque a saída é capturada e só aparece se o teste falhar.
- **Isolamento:** cada teste roda em outro processo, sem entrada, na pasta de `types.json` ou na atual. Uma falha não impede os demais. Eles rodam um de cada vez, ou até N ao mesmo tempo com `--jobs`. Para arquivos próprios, `testDirectory()` dá a cada teste uma pasta vazia, apagada no fim.
- **Ordem:** sorteada, com a semente impressa. `--seed` a repete. O relatório sai sempre na ordem dos arquivos.
- **Tempo:** cada teste tem 60 segundos, ou o de `--timeout`. Passar disso é falha.
- **Código de saída:** 0 se todos passam, 1 se algum falha, se há erro de compilação ou se nenhum teste foi encontrado, 2 em erro de uso e 3 como em `check`.

Com `--json`, há um objeto por teste e um no fim:

```json
{"test":"soma os itens","at":"src/orders.ty:28:1","result":"passed","ms":2}
{"passed":1,"failed":0,"seed":81273}
```

`result` é `passed`, `failed` ou `timed_out`. Uma falha traz `reason`, com o defeito ou o erro, `failedAt`, com a posição, e `output`.

`std/test` tem:

| Função | Significado |
| --- | --- |
| `assert(ok: boolean): void` | Se `ok` é falso, defeito `D0009` |
| `assertEqual<T extends Json>(actual: T \| null, expected: T \| null): void` | Compara o **conteúdo**, em qualquer profundidade, e não se são o mesmo objeto. Números como `===`, mas `NaN` é igual a `NaN`. A ordem de um `Map` não importa. Se diferem, ou se há mais de 1.000 níveis, `D0009`, com o caminho da primeira diferença e os dois valores |
| `fail(message: string): void` | Defeito `D0009`, com a mensagem. Para o compilador, é uma chamada comum: em uma função que devolve um valor, ainda é preciso um `return` depois |
| `testDirectory(): string` | `throws FileFailed uses fs.write`. A pasta própria do teste. Fora de um teste, `D0008` |

Para conferir um erro e os campos dele, o `catch` comum basta:

```ts
test("não sai da pasta", () => {
  try {
    try fileResponse("public", "../types.json");
    fail("devia recusar");
  } catch (e) {
    switch (e.kind) {
      case "FileFailed":
        assertEqual(e.reason, "outside");
        break;
    }
  }
}) uses fs.read;
```

As três primeiras podem ser usadas fora de testes. A posição do defeito é a da chamada.

## 6. Recursos

Um arquivo aberto ou uma conexão precisa ser fechado, e o coletor não tem hora para isso. Por isso esses valores são de **dono único**, com as regras de `own` que já existem: o compilador os fecha em todo caminho, e usar um deles depois de fechado não compila.

```ts
import { closeFile, createFile, FileFailed, FileWriter, openRead } from "std/fs";

function numberLines(from: string, to: string): u32 throws FileFailed uses fs.read, fs.write {
  const input = try openRead(from);
  const output = try createFile(to);
  let count: u32 = 0;
  while (true) {
    const line = try input.readLine();
    if (line === null) break;
    count++;
    try writeNumbered(ref output, count, line);
  }
  try closeFile(output);
  return count;
}

function writeNumbered(output: ref FileWriter, count: u32, line: string): void throws FileFailed uses fs.write {
  try output.write(`${count}: ${line}\n`);
}
```

| Recurso | Vem de | Métodos |
| --- | --- | --- |
| `FileReader` | `openRead` | `read(limit)`, `readLine()` |
| `FileWriter` | `createFile`, `createNew`, `openAppend` | `write(text)`, `flush()`, `sync()` |
| `Connection` | `connect`, `listener.accept()` | `read(limit)`, `write(text)`, `finish()`, `peer()` |
| `Listener` | `listen` | `accept()`, `port()` |

- Só existem os quatro tipos acima. Depois de `own` ou `ref`, o nome de outro tipo é `T0302`, e um nome que não existe é `T0201`, os dois na posição do nome, também quando `[]` vem depois. Um recurso sem `own` nem `ref` é `T0302`. `ref readonly` antes de um recurso também é `T0302`, porque ler muda a posição. Tipos escalares e `string` não entram aqui: `own u32`, `ref i32` e `own string` continuam `T0102`, como em Types-0, e `ref readonly` antes de outro nome, também.
- Valem todas as regras de `own` e `ref` de Types-0: só em `const` e parâmetros, consumido uma vez, sem `| null`, sem ser campo, elemento ou argumento de tipo, com a marca `ref` na chamada. Os códigos são os mesmos, de `T0411` a `T0419`. Um literal de função não pode capturá-lo: `T0419`.
- Os métodos são chamados em uma variável `own` ou em um parâmetro `ref`. O objeto alterado está escrito antes do ponto, então não há marca. A chamada o empresta como `ref`: usá-lo também nos argumentos, como em `w.write(closeAndName(w))`, é `T0415`.
- `free(x)` fecha na hora. Sem `free`, o compilador fecha no fim do bloco, também quando um erro sobe.
- **Escritas não descartadas em silêncio.** O que `write` recebe é acumulado, e a gravação pode falhar só no fim. Por isso, é `T0420` todo ponto em que o compilador fecharia sozinho um `own FileWriter`, com as duas exceções abaixo. O programa escolhe: `try closeFile(x)`, que entrega tudo ao sistema e lança se falhar, ou `free(x)`, que descarta o que ainda não foi entregue.
- Isso inclui o ramo que não o fecha quando outro ramo fecha. Em `if (ok) { try closeFile(w); }`, falta o `else`. A posição é a instrução que sai do bloco, o `}` do ramo que não fecha ou, se esse ramo não está escrito, o `if`, o `switch` ou o laço. Em `&&`, `||`, `??`, `?.` e `?:`, é o operador.
- **Exceção 1: o erro sai da função.** O arquivo é fechado sem gravar o resto, e quem chama recebe o erro, não um resultado.
- **Exceção 2: o erro chega a um `catch` da mesma função** e é `FileFailed`, ou todo caminho daquele `case` termina em um `throw` que sai da função. Um `throw` apanhado por outro `try` da mesma função não conta. Nos outros casos, em que um erro como `InvalidJson` pode chegar com o arquivo aberto e o `case` segue em frente, é `T0420`, no `case`, com `related` na declaração do arquivo. Sem isso, a função poderia devolver sucesso sem as linhas que `write` já tinha aceitado. A saída é escrever em outra função, que lança, e tratar o erro em quem a chama.
- Um `case "FileFailed"` conta como tratado mesmo que o erro seja de outro arquivo: `path` diz qual. Para que um erro no meio nunca estrague o arquivo que já existia, use `replaceText`, ou escreva em outro nome e chame `rename` depois de `closeFile`.
- Um defeito encerra o processo, e o sistema fecha tudo.

### Consumir dentro de `try` e de laços

Em Types-0, um `own` declarado fora de um `try` ou laço não pode ser consumido dentro dele. Uma função que recebe um `own FileWriter` não teria como tratar a falha de `closeFile`. Para todo `own`, essa proibição sai, e no lugar dela a **junção** que Types-0 já faz depois de um `if` passa a valer em todo ponto em que caminhos se encontram:

> Se um dos caminhos que **chegam** ao ponto já consumiu a variável, ela está consumida dali em diante, e o compilador a libera no fim de cada um dos outros que chegam. Se nenhum consumiu, nada muda.

São os fins de tudo o que tem uma parte que pode não rodar: `if`, `switch`, `?:`, `&&`, `||`, `??` e `?.`, também dentro da condição de um laço. E são a entrada do `catch`, o fim do `try`, o passo do `for` e a saída do laço. Falta um só caso, o do ponto a que se volta:

> O início da volta de um laço já foi compilado com a variável viva. Se um caminho volta a ele com ela consumida, por qualquer motivo, inclusive uma liberação que o compilador pôs em uma junção, é `T0414`, no consumo.

Não há outra regra. Usar uma variável consumida continua sendo `T0411`, `T0412` ou `T0413`, no uso. Para que os caminhos sejam os mesmos em todo compilador:

- **Condições não são avaliadas.** Um `if` pode seguir pelos dois lados, um `switch` por qualquer `case`, e um laço pode terminar ou repetir. Só `while (true)` e `for` sem condição não terminam sem `break`, como em Types-0.
- **À entrada do `catch`** chega um caminho de cada ponto do bloco que pode lançar, com o estado daquele ponto. Uma chamada que consome a variável e lança chega com ela consumida: a função chamada responde por ela ao começar, e, se outro argumento lança antes disso, o compilador a libera ali. Dentro de `checked`, cada conta que pode falhar é um desses pontos: em `checked((a / b) | eat(x))`, se a divisão falha, `x` ainda não foi consumida.
- **`return`, `throw`, `break` e `continue`** só chegam aonde levam. Por isso `return x` nunca conta para o `catch`, para depois do `try` ou para a volta seguinte.
- **À volta seguinte** chegam o fim do corpo e o `continue` daquele laço. Um `break` de um `switch` ou de um laço interno não sai do de fora. Um passo de `for` ou um `catch` a que nenhum caminho chega é conferido com o estado da entrada do laço ou do `try`, e não conta para o resto.
- **Depois de uma instrução de que nenhum caminho sai**, como um `return`, um `while (true)` sem `break` ou um `if` em que os dois lados lançam, o código nunca roda. Cada instrução dali até o fim do bloco é só conferida, com o estado que as variáveis tinham antes daquela instrução: usar o que já estava consumido é erro, e o que uma delas consome não conta para a seguinte. Um `break` escrito conta como saída do laço mesmo ali, porque é o que Types-0 olha: depois do laço, valem as variáveis como estavam na entrada dele, se nenhum outro caminho chega.
- **Fora do laço** é onde está também uma `const` do início do `for`, criada uma só vez. Um `for…of` é um laço como os outros; ele não percorre um `own`, como hoje.

O estado em cada ponto é sempre um só, conhecido ao compilar: o programa gerado não guarda marca nenhuma. Tudo o que Types-0 aceita continua aceito.

| Programa, com `a: own u8[]`, `take(a)`, que a consome e pode lançar, e `g()`, que pode lançar | Resultado |
| --- | --- |
| `try { try g(); free(a); } catch (e) { ... }`, sem `a` no `catch` | Aceito. Se `g` lança, `a` é liberada na entrada do `catch` |
| `while (true) { if (c) { free(a); break; } a[0] = 1; }` | Aceito |
| `while (true) { try { a[0] = 1; if (c) { free(a); break; } try g(); } catch (e) { ... return; } }` | Aceito. Nenhum caminho que consome chega ao fim do `try`, e `a` continua viva |
| `while (true) { a[0] = 1; while (d) { if (c) { free(a); return; } break; } }` | Aceito, pelo mesmo motivo |
| `try { if (c) { return a; } try g(); } catch (e) { ... }` e depois `a[0] = 1` | Aceito, como em Types-0 |
| `try { try g(); } catch (e) { ... }`, com `free(a); return;` em um `case` e `a.length` em outro | Aceito, como em Types-0 |
| `try { free(a); try g(); } catch (e) { ... a.length ... }` | `T0412`, no uso |
| `try { free(a); try g(); } catch (e) { ... free(a) ... }` | `T0413`, no segundo `free` |
| `try { try take(a); } catch (e) { ... a.length ... }` | `T0411`, no uso |
| `try { try { free(a); try g(); } catch ... try g(); } catch (e) { ... a.length ... }`, só no de fora | `T0412`, no uso |
| `try { free(a); try g(); } catch (e) { ... }` e depois `a.length` | `T0412`, no uso |
| `try { free(a); try g(); } catch (e) { ... }` e depois `free(a)` | `T0413`, no segundo `free` |
| `while (c) { free(a); }` | `T0414` |
| `while (c && eat(a)) { return; }`, com `eat(a)` que a consome, e depois `a[0]` | `T0411`, no uso |
| `while (c) { free(a); if (d) break; }` | `T0414` |
| `while (c) { if (d) { free(a); } }` | `T0414` |
| `while (c) { if (d) { free(a); continue; } break; }` | `T0414` |
| `while (c) { while (d) { free(a); break; } }` | `T0414`, pelo laço de fora |
| `while (true) { try { try take(a); break; } catch (e) { ... continue; } }` | `T0414`, no `take` |
| `for (...; ...; i += try take(a)) { }` | `T0414` |
| `while (c) { free(a); break; }` e depois `a[0]` | `T0412`, no uso |

```ts
function finish(output: own FileWriter): boolean uses fs.write {
  try {
    try closeFile(output);
    return true;
  } catch (e) {
    switch (e.kind) {
      case "FileFailed":
        return false;
    }
  }
}
```

## 7. Biblioteca padrão

`std` é escrita em Types, sobre funções internas do runtime que o programa não pode chamar. Um binário só leva o que usa.

Regras de toda função de `std`:

- **Erros e efeitos** são os escritos aqui. Um recurso novo da biblioteca nunca acrescenta um erro a uma função que já existe.
- **Só de leitura:** nenhuma altera um argumento sem `ref`, guarda um objeto recebido depois de voltar ou devolve parte dele. As exceções estão escritas na própria função. Assim, a saída "outra função" do Types-1 não passa por `std`.
- **Funções recebidas** são chamadas só durante a chamada, na mesma thread, e os erros e efeitos delas aparecem em `E` e `F`. Nenhum erro é apanhado e escondido.
- **Efeitos** sempre têm um ponto no nome, agora e nas próximas etapas. Sem ele, `uses io.out, random` poderia ser um efeito ou um tipo do programa, em uma lista de argumentos de tipo.
- **Uso errado pelo programador**, como um modelo de caminho inválido, é o defeito `D0008`. O que depende de dados de fora é sempre um erro declarado.
- Tempos são em milissegundos, `u32`. Zero não significa "sem limite": é `D0008`.

Efeitos novos: `time.read`, `time.sleep`, `random.read`, `os.env`, `net.connect` e `net.listen`.

### `std/fs`

```ts
export class FileFailed extends Error {
  readonly path: string;
  readonly reason: FileReason;
  readonly systemCode: u32;             // o número que o sistema deu, ou 0 se o erro não veio dele
}

export type FileReason = "notFound" | "denied" | "exists" | "notFile" | "notDirectory" | "notEmpty" | "full" | "invalidPath" | "outside" | "other";
```

| Função | Efeito | Significado |
| --- | --- | --- |
| `readText(path: string): string` | `fs.read` | O arquivo inteiro |
| `writeText(path: string, text: string): void` | `fs.write` | Cria ou substitui o arquivo, sem permissão de execução. Uma falha no meio pode deixá-lo pela metade; `replaceText`, não |
| `readFile(path: ref readonly u8[], into: ref u8[]): usize` | `fs.read` | A de [Types-0](types-0.md#argumentos-arquivos-e-processos): lê para um vetor que já existe, sem criar um `string` |
| `writeFile(path: ref readonly u8[], data: ref readonly u8[], executable: boolean): void` | `fs.write` | A de Types-0: grava bytes de um vetor, e pode dar permissão de execução |
| `openRead(path: string): own FileReader` | `fs.read` | Abre um arquivo comum |
| `createFile(path: string): own FileWriter` | `fs.write` | Cria, ou esvazia o que existe |
| `createNew(path: string): own FileWriter` | `fs.write` | Cria. Se já existe algo com o nome, `exists`, em uma só operação |
| `openAppend(path: string): own FileWriter` | `fs.write` | Cria, ou escreve depois do fim |
| `replaceText(path: string, text: string): void` | `fs.write` | Escreve em um arquivo temporário da mesma pasta, chama `sync` e o troca pelo antigo. Se falha, o antigo continua inteiro, e o temporário é apagado. Ele só fica se já tinha o texto inteiro, havia um arquivo antigo e, na hora da falha, não há mais nada com aquele nome. O nome dele começa com o do arquivo. Se `path` é um atalho, troca o arquivo a que ele leva. O novo tem as permissões do antigo, e o temporário nasce aberto só para o dono. No Linux, quem não pode dar ao novo o dono do antigo passa a ser o dono, e mantém o grupo se puder; se não, o novo não dá permissão nenhuma a grupo, para que ninguém a mais o leia |
| `closeFile(file: own FileWriter): void` | `fs.write` | Grava o que falta e fecha |
| `stat(path: string): FileInfo \| null` | `fs.read` | `null` se não existe. Segue atalhos. `FileInfo` tem `type`, que é `"file"`, `"directory"` ou `"other"`, `size: u64` e `modified: i64`, em milissegundos desde 1970 |
| `readDirectory(path: string): string[]` | `fs.read` | Só os nomes, sem `.` e `..`, em ordem de bytes, igual nos dois sistemas |
| `makeDirectory(path: string): void` | `fs.write` | Cria também as pastas acima. Se já é uma pasta, não faz nada |
| `remove(path: string): void` | `fs.write` | Um arquivo, um atalho ou uma pasta vazia. Nunca segue um atalho |
| `rename(from: string, to: string): void` | `fs.write` | Se `to` é um arquivo, ele é trocado de uma vez: quem lê vê o antigo ou o novo inteiro. Uma pasta nunca toma o lugar de outra, vazia ou não: `exists`. Sobre um arquivo, `notDirectory`; um arquivo sobre uma pasta, `notFile`. Em cada falha, nada muda. O que foi movido mantém as suas permissões, os seus atributos e a sua data de criação (no NTFS, um nome livre há menos de 15 segundos traz de volta a data antiga, e a certa só é regravada se as permissões do arquivo deixam) |

- Todas lançam `FileFailed`. As quatro primeiras eram predefinidas e lançavam `ReadFailed` ou `WriteFailed`, sem dizer o arquivo nem o motivo. Agora só existem em `std/fs`. `ReadFailed` fica para a entrada do programa (`readInput`, `readInputPart`, `readAll` e `readLine`), e `WriteFailed`, para a saída (`sendOutput`). Os dois continuam sem campos, de propósito. `readText` e `writeText` importadas podem ser usadas como valor, como em `paths.map(readText)`. `reader.read(limit)` devolve até `limit` bytes, e `""` só no fim; `limit` zero é `D0008`. `reader.readLine()` segue `readLine`. Se a leitura falha no meio de uma linha, a chamada seguinte continua do começo dela.
- `reader.read` e `reader.readLine` têm `uses fs.read`; `writer.write` e `writer.flush`, `uses fs.write`.
- `flush` e `closeFile` entregam tudo ao sistema: outro programa já lê o conteúdo, mas uma queda de energia ainda pode perdê-lo. `writer.sync()`, com `uses fs.write`, só volta quando o disco confirma. Em algo que não está em um disco, como um pipe, só entrega o que falta e não falha por isso.
- **Uma falha ao gravar é definitiva.** Depois que `write`, `flush` ou `sync` lança, toda outra chamada a eles naquele `FileWriter` lança o mesmo erro, sem tentar de novo. `closeFile` também o lança, e fecha o arquivo; `free` fecha sem erro. O sistema pode avisar da falha uma só vez e já ter descartado os dados: um segundo `sync` que desse certo seria mentira. Tentar de novo é escrever o arquivo desde o começo.
- Depois de uma queda de energia, `replaceText` pode ter voltado ao texto antigo, inteiro: ele confirma o arquivo, mas não a pasta que guarda o nome.
- No Windows, `replaceText` e `rename` trocam o arquivo mesmo aberto, e quem o abriu continua no antigo. Isso exige um disco NTFS, o Windows 10 ou mais novo, e que os outros programas o tenham aberto permitindo que seja apagado, como `std/fs` faz. Em outro volume, como exFAT ou uma pasta de rede, a troca é a comum do sistema, que recusa com `denied` um arquivo aberto. Em cada falha, nada muda.
- No Windows, a troca de um arquivo que outro programa abre ou troca naquele mesmo instante pode falhar com `denied`: em um teste com um computador real, 3 em 18.000 trocas. O antigo continua inteiro e nenhum temporário sobra. Quem chama deve contar com essa falha e pode tentar de novo.
- No Windows, `replaceText` dá ao novo também os atributos e a data de criação do antigo, mas não os fluxos alternativos (`arquivo:nome`) nem a compressão do NTFS. Um arquivo cifrado pelo sistema (EFS) só é trocado se o temporário também nasce cifrado, como em uma pasta cifrada. Isso é conferido antes de escrever o texto, que nunca fica no disco sem cifra. Senão, o motivo é `other`, e nada muda.
- Em um caminho do WSL visto do Windows, como `//wsl.localhost/...`, `replaceText` sobre um arquivo que já existe dá `other`, e nada muda. Ainda não foram testadas em Windows real a troca em exFAT, a troca em outras pastas de rede e a troca de um arquivo cifrado.
- Um arquivo só de leitura não é trocado no Windows: `denied`. No Linux, quem decide é a permissão da pasta.
- No Linux, onde o disco não sabe trocar o nome só se não houver nada com o novo, a conferência é feita antes. O pior caso é tomar o lugar de uma pasta vazia, criada naquele instante.
- Um caminho pode passar de 260 letras no Windows, sem configurar o sistema.
- Nos dois sistemas, `/` separa pastas. Um byte zero no caminho é `invalidPath`.
- Um motivo do sistema que não está na lista é `other`, e `systemCode` diz qual foi. O número é o que o sistema deu, mesmo que `reason` seja mais exato que ele, e 0 quando quem recusou foi `std`, como em um prazo que ela mediu. Ele muda de um sistema para o outro: serve para investigar, não para decidir.
- **As uniões de `std` são fechadas.** Até a 1.0, um caso novo em `FileReason`, `ProcessReason`, `NetReason` ou outra é uma quebra declarada. Depois dela, a lista não cresce, para que um `switch` exaustivo continue válido. O que o mundo aumenta por conta própria, como o método HTTP, é `string`.

#### Abrir só o que está dentro de uma pasta

**A partir da 0.4.0.** Quando o caminho vem de fora do programa, como de um pedido ou de um agente, `readText(joinPath(folder, path))` lê também o que está fora da pasta, por um `..` ou por um atalho. A forma certa é uma só, e `fileResponse` usa a mesma:

```ts
function openInside(folder: string, path: string): own FileReader throws FileFailed uses fs.read;
```

```ts
function readNote(folder: string, name: string, limit: usize): string throws FileFailed | TooLarge uses fs.read {
  const input = try openInside(folder, name);
  const parts: string[] = [];
  let left = limit + 1;
  while (left > 0) {
    const part = try input.read(left);
    if (part === "") {
      return parts.join("");
    }
    parts.push(part);
    left -= part.length;
  }
  throw new TooLarge({ name });
}
```

**O limite se confere lendo,** como acima. Medir antes com `stat` não basta: o arquivo pode crescer, e alguns dizem ter 0 bytes e entregam mais de 1 MiB, como `/proc/kallsyms`, no Linux.

**Nada toca o disco antes dela.** Um `stat(joinPath(folder, path))` antes de `openInside` já revela se algo existe fora da pasta. Um programa que recebe só nomes, e não caminhos, confere primeiro se o nome está em `readDirectory(folder)`.

**O que ela garante:** o arquivo devolvido é um arquivo comum que, no momento da conferência, estava dentro de `folder`. O que foi conferido é o que foi aberto, mesmo que alguém troque uma pasta por um atalho no meio. Nada que está fora da pasta, e nada que não é um arquivo comum, chega a ser aberto para leitura. Um pipe ou um dispositivo é `notFile`, sem esperar por ele. Onde o sistema só reabre um arquivo pelo nome, o tipo e o lugar são conferidos de novo no arquivo que será devolvido. É o caso do Wine: ali, com uma troca naquele instante, algo de fora ainda pode ser aberto, mas nunca é devolvido nem lido.

**Primeiro, só pelo texto,** sem tocar no disco e nesta ordem:

| `path` | Motivo |
| --- | --- |
| Tem um byte zero. O mesmo vale para `folder`, que também não pode ser `""` | `invalidPath` |
| Começa com `/`, como `/etc/x` e `//servidor/pasta` | `outside` |
| No Windows, tem `\` ou `:`, como `C:/x`, `C:x` e `a.txt:x` | `outside` |
| Sai da pasta depois de resolver `.` e `..`, como `../x` e `a/../../x` | `outside` |
| É a própria pasta, como `""`, `.` e `a/..`, ou termina em `/`, `/.` ou `/..` | `notFile` |
| No Windows, uma parte termina em ponto ou espaço, ou é um nome reservado: `CON`, `PRN`, `AUX`, `NUL`, `CONIN$`, `CONOUT$`, `COM` e `LPT` com um algarismo, também `¹`, `²` e `³`. Com extensão, contada do primeiro ponto, como `NUL.txt` e `NUL.a.txt`, com espaços antes dela e com outras maiúsculas, também | `invalidPath` |

- **`..` é resolvido no texto,** como em `normalizePath`, nos dois sistemas. Assim, o arquivo aberto é o mesmo que o programa vê ao examinar o texto: `link/../a.txt` é `a.txt`, e não o vizinho do lugar a que `link` leva, que é o que `openRead` abre no Linux.
- **No Linux, `\` e `:` são letras comuns de um nome,** e `10:30.md` é um arquivo como outro. No Windows, um separa pastas e o outro escolhe um disco ou um fluxo. Recusá-los nos dois sistemas esconderia arquivos que existem.
- **Os nomes recusados no Windows** são os que o sistema troca por outro: `nota.txt.` abriria `nota.txt`, e `CON`, o console. A lista é fixa e não depende da versão do Windows. `COM0` e `LPT0` entram nela para a regra ser uma só, embora o sistema não os reserve.

**Depois, no disco:**

- Se `folder` for trocada no meio, o resultado é um arquivo de dentro da que foi achada primeiro, ou um erro. Ela pode ser um atalho, porque quem a escolhe é o programa. Se ela não existe, é `notFound`; se não é uma pasta, `notDirectory`. Nesses casos, `path` do erro é o texto de `folder`. Em todos os outros, é o texto de `path`, como foi recebido.
- Atalhos e, no Windows, junções são seguidos. Se terminam dentro da pasta, são aceitos, mesmo que passem por fora; senão, são `outside`.
- Uma pasta é `notFile`. O que não existe é `notFound`, e o que o sistema não deixa abrir, `denied`. Atalhos em círculo são `other`.
- Dois casos dependem do sistema: um arquivo no meio do caminho, como em `a.txt/b`, é `notDirectory` no Linux e pode ser `notFound` no Windows; um nome comprido demais é `invalidPath` no Linux e pode ser `notFound` no Windows.
- "Dentro" compara o lugar que o sistema dá para os dois, já sem atalhos, e por pastas inteiras: `notas-2` não está dentro de `notas`. No Linux, isso é perguntado a `/proc`; sem ele, o motivo é sempre `other`. No Windows, também é `other` em um volume sem letra, que não tem esse lugar.

**O que ela não garante**

- **O nome não esconde nada.** O mesmo arquivo pode ter outros nomes: um atalho e, no Windows, outras maiúsculas ou o nome curto, como `SEGRED~1.TXT`. Um programa que recusa `segredo.txt` pelo texto ainda pode entregá-lo. O que é secreto fica fora da pasta.
- Um segundo nome do mesmo arquivo (`hard link`) e, no Linux, um disco montado dentro da pasta contam como dentro: o sistema não os distingue.
- O motivo pode revelar se existe algo do outro lado de um atalho, com `notFound` ou `outside`, mas nunca o conteúdo. Para quem está do outro lado da rede, responda sempre o mesmo, como 404.
- No Windows, seguir um atalho que leva a uma pasta de rede, a um pipe ou a um dispositivo já faz contato com ele, antes da conferência. Só quem pode criar atalhos dentro da pasta consegue isso, e não quem dá o caminho.

**Formas parecidas**

| Parecidas | Decisão | Motivo |
| --- | --- | --- |
| `openInside(folder, path)` e `openRead(joinPath(folder, path))` | Ficam as duas. `openRead` para um caminho escolhido pelo programa | Só a primeira confere atalhos. Uma opção em `openRead` seria fácil de esquecer |
| `openInside` e uma função que devolve o texto | Só a primeira | Quem lê o que veio de fora precisa limitar o tamanho, e do mesmo arquivo que foi conferido |
| O laço de `readNote` e uma função que lê com limite | Só o laço, por enquanto | Um limite como parâmetro obrigaria a escolher entre cortar e lançar. Se o laço se repetir em muitos programas, a decisão volta |
| `openInside` e uma função que só diz se está dentro | Só a primeira | A resposta pode estar velha na hora de abrir |

### `std/path`

Funções puras sobre texto, com `/`, iguais nos dois sistemas: `joinPath(a: string, b: string)`, `parentPath(p)`, `fileName(p)`, `extensionOf(p)` e `normalizePath(p)`, todas `string`. `joinPath` com `b` que começa com `/` devolve `b`. `normalizePath` resolve `.` e `..` só no texto e não conhece atalhos, então não serve para decidir se um caminho está dentro de uma pasta: para isso, [`openInside`](#abrir-só-o-que-está-dentro-de-uma-pasta).

Duas `/` no começo são mantidas, e três ou mais viram uma: no Windows, `//servidor/pasta` é a raiz de uma pasta de rede. Depois de `//`, `normalizePath` mantém os dois primeiros nomes como estão, e um `..` que tiraria um deles também fica escrito: `//s/p/../x` não muda, e `//s/p/a/../x` dá `//s/p/x`. Assim o texto leva ao mesmo lugar nos dois sistemas.

Um caminho que começa com uma letra e `:/`, como `C:/data`, também conta como completo, nos dois sistemas. `args()` e `environment()` devolvem o texto como o sistema o dá. `fromSystemPath(text: string): string` é a única função de caminho que depende do sistema: troca `\` por `/` no Windows e não muda nada no Linux.

### `std/time`, `std/random` e `std/env`

| Função | Efeito | Significado |
| --- | --- | --- |
| `now(): i64` | `time.read` | Milissegundos desde 1970, em UTC |
| `elapsed(): u64` | `time.read` | Nanossegundos de um relógio que nunca volta. Só a diferença tem significado |
| `sleep(ms: u32): void` | `time.sleep` | Espera pelo menos `ms`. Aqui, zero é aceito |
| `formatTime(ms: i64): string` | | `2026-12-24T09:30:00.000Z` |
| `parseTime(text: string): i64 \| null` | | O formato acima, com ou sem milissegundos, com `Z` ou deslocamento |
| `randomU64(): u64`, `randomBytes(n: usize): string` | `random.read` | Do gerador seguro do sistema. Servem para segredos |
| `randomBelow(limit: u64): u64` | `random.read` | De 0 até antes de `limit`, todos com a mesma chance. Zero é `D0008` |
| `seededRandom(seed: u64): () => u64` | | A sequência do SplitMix64, igual em todo sistema e versão. **Não serve para segredos** |
| `environment(name: string): string \| null` | `os.env` | Uma variável de ambiente |

### `std/process`

```ts
export function run(program: string, args: readonly string[], options: RunOptions): RunResult
  throws ProcessFailed uses process.run;

export class ProcessFailed extends Error {
  readonly program: string;
  readonly reason: ProcessReason;
  readonly systemCode: u32;
}

export type ProcessReason = "notFound" | "denied" | "invalidArgument" | "timedOut" | "outputTooLong" | "other";
```

- `RunOptions` tem campos opcionais: `input: string`, `directory: string`, `timeout: u32` (60.000) e `outputLimit: usize` (16 MiB, para cada saída).
- `RunResult` tem `code: u32 | null`, `output: string` e `errors: string`. `code` é `null` se o processo terminou por um sinal.
- Um `program` só com o nome é procurado nas pastas de `PATH`, nunca na atual. Com `/` ou, no Windows, `\`, é um caminho. O processo herda as variáveis de ambiente.
- Nenhum shell é usado: cada elemento de `args` chega ao programa como um argumento, sem ser interpretado. Um byte zero e, no Windows, um texto que não é UTF-8 são `invalidArgument`, porque o sistema não tem como passá-los. No Windows, os argumentos são escritos para `CommandLineToArgvW`, e arquivos `.bat` e `.cmd` são `denied`, porque o `cmd.exe` os interpretaria de outro modo.
- As duas saídas são lidas ao mesmo tempo que a entrada é enviada, então nenhuma trava a outra.
- `run` volta quando o processo termina, com o que as saídas tinham até ali, mesmo que um processo criado por ele ainda as segure aberto.
- Se o tempo acaba ou uma saída passa do limite, o processo e todos os que descendem dele são encerrados antes de o erro subir. No Linux, isso inclui os que saíram do grupo com `setsid`: `run` cria um processo intermediário, que os adota e os encerra. Assim, nada muda para os outros processos do programa.

## 8. `std/json`

```ts
export function parseJson<T extends Json>(text: string): T throws InvalidJson;
export function parseJsonExact<T extends Json>(text: string): T throws InvalidJson;
export function stringifyJson<T extends Json>(value: T): string throws JsonFailed;

export class InvalidJson extends Error {
  readonly path: string;     // "$.items[2].price"
  readonly offset: usize;    // byte do texto
  readonly reason: string;   // "expected a number, found a string"
}

export class JsonFailed extends Error {
  readonly path: string;
  readonly reason: string;
}
```

### O limite `Json`

`Json` é um limite predefinido, como `Key`. Um tipo o cumpre se tem uma forma em JSON:

| Tipo | Em JSON |
| --- | --- |
| Inteiros | Número só com `-` opcional e dígitos, que cabe no tipo. `1.0`, `1e3` e um valor grande demais são `InvalidJson`. Todos os 64 bits são preservados. `-0` vale 0, também sem sinal |
| `f64` | Número, arredondado como em `parse<f64>` |
| `boolean`, `string` | O mesmo |
| Tipo de literais | Texto da lista |
| Interface | Objeto, com os nomes dos campos |
| União | Objeto, com a marca em qualquer posição. O valor da marca escolhe o caso |
| `T[]`, `readonly T[]` | Vetor |
| `Map<string, V>`, `readonly Map<string, V>` | Objeto |
| `T \| null` | `T` ou `null` |

- Todos os campos, elementos e casos também precisam cumpri-lo. `Set`, funções, recursos e `Map` com outra chave não cumprem: `T0319`, e a mensagem diz o caminho do campo.
- Um argumento com `| null`, como em `parseJson<u32 | null>`, é `T0319`, como nos outros limites. Assim, uma função genérica com `T extends Json` pode devolver `T | null`. Um `null` no lugar do valor inteiro é lido com `JsonValue`.
- Um parâmetro de tipo só cumpre `Json` se é declarado com `extends Json`. No corpo da função, ele só permite chamar funções genéricas que o pedem, de `std` ou do programa.
- `parseJson` e `parseJsonExact` exigem o tipo escrito: sem `<T>`, `T0317`. Deduzido do destino, `const x: u32 | null = try parseJson(text)` leria um `u32` e recusaria `null` sem que isso se visse.
- Uma interface de outro módulo pode ser lida e escrita, exportada ou não.

### Leitura

- O texto inteiro precisa ser um valor JSON da RFC 8259, em UTF-8 válido e sem BOM. Um `\u` que forma metade de um par é recusado, porque não há como guardá-lo em UTF-8.
- **Campo ausente** é `InvalidJson`, exceto se for opcional (`note?: T`), que vira `null`. Um campo `T | null` sem `?` precisa estar no texto. Um campo opcional também aceita `null` no texto, em `parseJson` e `parseJsonExact`, e fica como se não estivesse lá. Quem precisa distinguir os dois lê como `Map<string, JsonValue>`.
- **Campo desconhecido** é ignorado por `parseJson` e recusado por `parseJsonExact`.
- **Campo repetido** em uma interface ou união é recusado, se o tipo o conhece. Em um `Map`, vale o último, como no JavaScript.
- Em um `f64`, um número que passa do maior finito é recusado.
- Mais de 1.000 níveis é recusado, sem usar pilha proporcional ao texto.
- O tempo é proporcional ao tamanho do texto, também com a marca de cada união no fim do objeto. Além do valor devolvido, a leitura usa memória de até 64 vezes o tamanho do texto, mais 1 KiB. Com `JsonValue`, o limite inclui o valor. Com um tipo do programa, não pode incluir: `{}` cria um objeto com todos os campos opcionais.
- O valor criado é novo: tem níveis "sem limite" e nada dele aponta para outro objeto do programa.
- `InvalidJson` traz o primeiro problema, na ordem do texto, com uma exceção: no objeto de uma união, o tipo dos campos só se conhece pela marca. Até achá-la, só a sintaxe é conferida, então um erro de sintaxe antes da marca, ou um erro na própria marca, inclusive a falta dela, é acusado antes de um campo de tipo errado que veio primeiro. Achada a marca, volta a valer a ordem do texto. Um campo ausente é acusado no `}` do objeto. `reason` diz o que era esperado e o tipo do que veio, nunca o valor. `path` traz nomes de campos e pode trazer chaves do texto. Os dois podem ser devolvidos a quem enviou o texto.
- `path` vai até o campo ou elemento que estava sendo lido ou escrito, inclusive quando falta a vírgula depois dele. Para um campo ausente ou uma marca ausente, é o caminho do objeto, com o nome em `reason`; para um campo repetido ou desconhecido, o caminho com ele. Uma chave que não é um nome simples aparece como está no texto, com escapes, em `["a b"]`. O corte em 200 bytes nunca parte um caractere, e `path` é sempre UTF-8 válido: em `JsonFailed`, cada byte inválido de uma chave de `Map` aparece como U+FFFD.

### Escrita

- Sem espaços, com os campos na ordem da declaração. Um campo opcional que vale `null` é omitido; um `T | null`, escrito como `null`. Um `Map` segue a ordem da coleção.
- Um `f64` é escrito como em `${}`. `NaN`, infinito, um `string` que não é UTF-8, mais de 1.000 níveis, o que inclui um ciclo, e um resultado com mais de 256 MiB são `JsonFailed`. O último caso não exige um valor enorme: trinta objetos em que cada um aponta duas vezes para o seguinte dariam mais de um bilhão de nós. O JavaScript escreveria `null` ou trocaria os bytes sem avisar.
- Para todo valor escrito, `parseJson` devolve um valor com o mesmo conteúdo. Só `-0` volta como `0`.

### JSON sem tipo conhecido

```ts
export type JsonValue =
  | { readonly kind: "null" }
  | { readonly kind: "boolean"; readonly value: boolean }
  | { readonly kind: "number"; readonly text: string }
  | { readonly kind: "string"; readonly value: string }
  | { readonly kind: "array"; readonly items: JsonValue[] }
  | { readonly kind: "object"; readonly fields: Map<string, JsonValue> };
```

`JsonValue` cumpre `Json` com uma forma própria: `parseJson<JsonValue>` aceita qualquer JSON, e `stringifyJson` o escreve de volta. Também pode ser o tipo de um campo. `text` guarda o número como foi escrito, de qualquer tamanho, sem perder dígitos: `parse<f64>(n.text)` ou `parse<u64>(n.text)` o convertem. Na escrita, um `text` que não é um número JSON é `JsonFailed`.

Cada caso de `JsonValue` tem a forma do próprio `JsonValue`, também onde só um é possível: `const v: JsonValue = { kind: "number", text: "1" }` é escrito `1`. Um caso com `| null` também é `T0319`.

`JsonValue | null` e um campo opcional desse tipo são `T0319`, porque `null` e `{ kind: "null" }` seriam escritos do mesmo modo. Para saber se um campo veio, leia o objeto como `Map<string, JsonValue>`.

## 9. `std/net`

```ts
export class NetFailed extends Error {
  readonly address: string;
  readonly reason: NetReason;
  readonly systemCode: u32;
}

export type NetReason = "nameNotFound" | "refused" | "unreachable" | "addressInUse" | "denied" | "timedOut" | "closed" | "other";
```

| Função ou método | Efeito | Significado |
| --- | --- | --- |
| `connect(options: ConnectOptions): own Connection` | `net.connect` | `ConnectOptions` tem `host: string`, `port: u16` e `timeout?: u32` (30.000), que vale para a conexão e depois para cada espera |
| `listen(options: ListenOptions): own Listener` | `net.listen` | `ListenOptions` tem `port: u16`, `host?: string` (`"127.0.0.1"`) e `timeout?: u32` (30.000), para as conexões aceitas. A porta 0 pede uma livre. Para atender outras máquinas, é preciso escrever `host: "0.0.0.0"` ou `"::"` |
| `listener.accept(): own Connection` | `net.listen` | Espera uma conexão, sem limite de tempo |
| `listener.port(): u16` | | A porta em uso |
| `connection.read(limit: usize): string` | | Espera chegar algo e devolve até `limit` bytes. `""` só quando o outro lado terminou de enviar |
| `connection.write(text: string): void` | | Só volta quando o sistema aceitou tudo |
| `connection.finish(): void` | | Avisa que não enviará mais nada. Ainda é possível ler |
| `connection.peer(): string` | | Endereço e porta do outro lado |

- Todas, exceto `port` e `peer`, lançam `NetFailed`. `read`, `write` e `finish` não têm efeito próprio: só quem tem uma conexão os chama, e obtê-la já exigiu um. Quem recebe uma `ref Connection` mostra isso no tipo.
- Um nome é procurado no arquivo de nomes do sistema e depois nos servidores DNS configurados nele. São tentados todos os endereços encontrados, dentro do mesmo prazo. Se todos falham, o erro é o do primeiro que falhou por um motivo que não `unreachable` ou, se não há um, `unreachable`.
- No Linux, a resposta de um servidor DNS não é um número do sistema, e `systemCode` é 0. No Windows, quem procura o nome é o sistema, que dá um, como 11001.
- Um nome cuja última parte é um número, como `1.2.3` ou `0x7f.1`, não é procurado: é `nameNotFound`. Alguns sistemas o leem como outro endereço, `1.2.0.3`, e uma conferência feita antes pelo programa não veria isso. Um endereço IPv4 tem quatro números decimais, sem zeros à esquerda.
- `host: "::"` atende também IPv4, nos dois sistemas, diga o que disser a configuração deles. Uma conexão IPv4 aceita assim aparece em `peer` como IPv4, `1.2.3.4:5`, e não como `[::ffff:1.2.3.4]:5`.
- O programa não termina por `SIGPIPE`: escrever em uma conexão fechada é `closed`.
- Não há TLS nesta etapa. Ele vem no Types-6.

## 10. `std/http`

### Tipos

```ts
export interface Header {
  readonly name: string;
  readonly value: string;
}

export interface Request {
  readonly method: string;              // como veio: "GET"
  readonly path: string;                // como veio, sem a consulta: "/users/a%20b"
  readonly query: string;               // sem o "?"
  readonly headers: readonly Header[];  // na ordem em que vieram, com o nome em minúsculas
  readonly body: string;
  readonly peer: string;
}

export interface Response {
  readonly status: u16;
  readonly headers: readonly Header[];
  readonly body: string;
}

export interface ServerControl {
  readonly stop: () => void;
}
```

`method` é `string` porque a lista de métodos cresce fora da linguagem: `QUERY` é de 2026, e um proxy precisa repassar até um que não conhece. O `switch` sobre ele exige `default`, que é o lugar do 405. Em troca, `"GTE"` escrito errado não é recusado ao compilar.

### A função de resposta

```ts
export function serve<F extends Effect>(
  listener: own Listener,
  options: ServeOptions,
  answer: (request: Request, server: ServerControl) => Response uses F
): void throws NetFailed uses io.err, net.listen, F;
```

- `answer` recebe a requisição inteira, já conferida, e devolve a resposta. Uma função só com `request` também serve, pela regra de menos parâmetros do Types-2.
- **Erros:** `answer` não lança. Cada erro precisa virar uma resposta, no `catch` do programa. Uma função que lança é `T0302`, e a mensagem diz quais erros faltam tratar. O único 500 que o servidor envia por conta própria é o de uma [resposta que não pode ser escrita](#envio-das-respostas).
- **Efeitos:** os de `answer` chegam a quem chama `serve`, por `F`, e portanto a `main` e a `types.json`. O de `io.err` é do próprio servidor, para avisar de uma resposta inválida.
- **`NetFailed`** só é lançado se o próprio `Listener` deixa de funcionar. Se faltam descritores ou uma conexão falha ao ser aceita, o servidor continua e tenta de novo quando outra fecha, ou em 100 milissegundos.
- **Só de leitura:** `request` não pode ser alterada. Ela nunca é reaproveitada pelo servidor, então o programa pode guardá-la. A resposta é copiada para o envio antes de outra chamada de `answer`, então o programa pode devolver o mesmo objeto várias vezes.
- **Defeitos** encerram o processo, como em todo programa. O Types-5 resolve isso, como diz o [plano](plano.md#types-5-concorrência-e-rede).
- `server.stop()` faz o servidor parar de aceitar conexões e terminar as respostas em andamento, por até `stopTimeout`. Depois, `serve` volta. Ctrl+C e o pedido de término do sistema fazem o mesmo enquanto `serve` roda; um segundo pedido encerra na hora.

O servidor cuida de muitas conexões ao mesmo tempo, mas chama uma `answer` por vez. Enquanto ela roda, nada mais anda: as outras conexões, os prazos e o primeiro Ctrl+C esperam. Esse tempo não conta nos prazos dos outros clientes.

**Registro:** antes de esperar por conexões, o servidor envia o que `print` acumulou. `answer` não pode capturar um `FileWriter`; o caminho comum é escrever na saída padrão, que quem inicia o programa grava onde quiser.

**Testes:** `answer` é uma função comum e pode ser chamada com um objeto `Request`. Para testar o protocolo sem rede, há `simulate`, que passa pelo mesmo código de `serve`:

```ts
export function simulate<F extends Effect>(
  input: string,
  options: ServeOptions,
  answer: (request: Request, server: ServerControl) => Response uses F
): string uses io.err, F;
```

`input` são os bytes que o cliente envia em uma conexão antes de encerrar o envio, e o resultado, os que o servidor responde. Uma requisição cortada no fim é tratada como em `serve` quando o cliente encerra no meio: não chega a `answer` e não tem resposta. Nenhum prazo passa. `peer` é `"127.0.0.1:0"`, e `Date` é sempre `Thu, 01 Jan 1970 00:00:00 GMT`, para o resultado não depender do relógio.

Um teste com cliente e servidor de verdade precisa de dois processos, até existirem threads.

### Preparada para o Types-5

A forma acima continua valendo no Types-5. Lá, `answer` também pode ser `async`: uma função comum serve onde se espera uma `async`, como a que não lança serve onde se espera uma que lança. Só entra uma função nova:

| Função | `answer` | Threads |
| --- | --- | --- |
| `serve` | A desta etapa. No Types-5, também `async`. Captura qualquer objeto, como um `Map` com o estado do servidor | Uma |
| `serveThreads`, no Types-5 | Comum ou `async`, que só captura o que atravessa threads | Várias, com a quantidade e os núcleos escolhidos |

`Request`, `Response`, `ServeOptions` e os outros parâmetros são os mesmos nas duas. Uma função de resposta já escrita serve em `serveThreads` sem ser alterada, se só captura o que atravessa threads. Três decisões desta etapa permitem isso:

- `request` traz o corpo completo e nunca é reaproveitada. Uma resposta que ainda espera não a vê mudar.
- A resposta é um valor devolvido, não um objeto em que se escreve. Não há resposta pela metade nem enviada duas vezes.
- Campos novos em `ServeOptions` e `Response` são sempre opcionais. É assim que o envio de uma resposta em partes pode chegar.

### Rotas

Não há uma tabela de rotas, por simplicidade: as rotas são código comum, sem um segundo jeito de escrever a mesma coisa. Uma tabela pode ser acrescentada depois sem mudar `serve`.

```ts
function answer(request: Request): Response uses fs.read {
  const user = matchPath("/users/:id", request.path);
  if (user !== null) {
    if (request.method !== "GET") return textResponse(405, "use GET");
    return showUser(user[0]);
  }
  const file = matchPath("/files/*", request.path);
  if (file !== null && request.method === "GET") return sendFile(file[0]);
  return textResponse(404, "caminho desconhecido");
}
```

| Função | Significado |
| --- | --- |
| `matchPath(pattern: string, path: string): string[] \| null` | `:nome` é um segmento não vazio, e `*`, só no fim, é o resto, talvez vazio. Devolve os valores na ordem, já decodificados. A separação por `/` vem antes da decodificação, então `%2F` nunca cria um segmento. Um modelo sem `/` no início ou com `*` no meio é `D0008` |
| `findHeader(headers: readonly Header[], name: string): string \| null` | O primeiro com aquele nome, sem diferenciar maiúsculas |
| `header(name: string, value: string): Header throws InvalidHeader` | Um cabeçalho conferido. Use-o quando o valor vem de fora, como em um `Location`: um `LF` nele vira um erro que o programa trata, e não um 500. Um nome que é do servidor, como `Content-Length`, também é recusado. `InvalidHeader` é um erro com `name: string` e `reason: string`, que nunca traz o valor |
| `queryValues(query: string, name: string): string[]` | Todos os valores, decodificados, com `+` como espaço |
| `textResponse(status: u16, text: string): Response` | `text/plain; charset=utf-8` |
| `jsonResponse<T extends Json>(status: u16, value: T): Response throws JsonFailed` | `application/json` |
| `fileResponse(root: string, path: string): Response throws FileFailed uses fs.read` | Um arquivo dentro de `root`, com o tipo dado pela extensão. Se o caminho, depois de resolver `..` e atalhos, sai de `root`, é `outside`. A conferência e a abertura são uma só operação, então um atalho trocado no meio não engana |

**Qual usar para responder:** `jsonResponse` quando o corpo é um valor do programa, `fileResponse` quando é um arquivo e `textResponse` quando é um texto para ser lido, como o motivo de um erro. O objeto `Response` escrito à mão é para o que nenhuma das três diz: outro tipo de conteúdo, como `text/html`, outro cabeçalho, como `Location`, ou uma resposta sem corpo, como a 204.

### Limites

`ServeOptions` só tem campos opcionais. Todo limite vem ligado, e zero é `D0008`:

| Campo | Padrão | Ao passar |
| --- | --- | --- |
| `targetLimit: usize` | 8 KiB | 414 |
| `headerLimit: usize` | 16 KiB, com até 100 campos | 431 |
| `bodyLimit: usize` | 1 MiB | 413 |
| `memoryLimit: usize` | 256 MiB, somando cabeçalhos, corpos e respostas ainda não enviadas de todas as conexões | Fecha conexões, como descrito abaixo |
| `connectionLimit: u32` | 10.000 | Novas conexões esperam |
| `headerTimeout: u32` | 10.000 a partir do primeiro byte da requisição, até o último cabeçalho | 408, e a conexão fecha |
| `bodyTimeout: u32` | 30.000 para o corpo inteiro, mais 1 segundo a cada 16 KiB | 408, e a conexão fecha |
| `idleTimeout: u32` | 30.000 sem nenhum byte de uma requisição, na conexão nova ou depois de uma resposta | A conexão fecha |
| `writeTimeout: u32` | 30.000 para a resposta inteira, mais 1 segundo a cada 16 KiB. Ler aos poucos não renova o prazo | A conexão fecha |
| `stopTimeout: u32` | 10.000 | As conexões que restam fecham |

Estas respostas são do servidor, com corpo fixo, e não passam por `answer`. Depois de qualquer uma delas, e também de 400 e 505, a conexão fecha: o que o cliente já enviou nunca é lido como outra requisição.

- Se os primeiros bytes da requisição seguinte chegam enquanto `answer` roda, o prazo dela começa quando o servidor volta a ler.
- Ao fechar depois de uma resposta, o servidor encerra o envio e descarta o que ainda chega por até 2 segundos. Fechar na hora faria o sistema do cliente jogar fora uma resposta que ele ainda não leu. Durante o descarte, a conexão ainda conta em `connectionLimit`, e o que chega nela não é guardado.

**Falta de memória:** o servidor nunca para de atender para esperar que um cliente leia ou envie. Quando uma requisição ou resposta não cabe em `memoryLimit`, ele fecha conexões na hora, até caber:

1. Soma o que cada endereço ocupa, incluindo o que está pedindo espaço, e escolhe o que mais ocupa. Em IPv6, os endereços com os mesmos 64 primeiros bits contam como um. Um cliente IPv4 conta pelo endereço IPv4 inteiro, também quando o servidor atende em `"::"`.
2. Dentro dele, fecha a conexão de maior produto entre os bytes que ainda segura e o tempo desde que começou a segurá-los, sem contar a que pede o espaço.
3. Se só resta a que pede, ela recebe 503.

Assim, quem enche a memória a partir de um só endereço corta a si mesmo, mesmo que renove as conexões. O custo existe, e só com a memória cheia:

- Muitos clientes honestos atrás de um mesmo endereço, como o de uma empresa, contam como um só, e os downloads grandes deles são os primeiros a cair. Quem recebe respostas pequenas quase não ocupa memória e raramente é escolhido.
- Atrás de um proxy, todos têm o endereço dele, e só vale o passo 2. O mesmo ocorre, na prática, com um ataque de muitos endereços. Nos dois casos, quem baixa uma resposta grande pode ser cortado, mesmo que leia depressa. Contra isso, o limite por cliente precisa estar no proxy, ou `memoryLimit` precisa ser maior.

### Leitura das requisições

HTTP/1.1 e HTTP/1.0, pelas RFCs 9110 e 9112. Onde elas deixam escolher, vale o mais estrito:

- Uma requisição malformada recebe 400, e a conexão fecha. Ela nunca chega a `answer`.
- São malformadas: `LF` sem `CR`, `CR` solto, `NUL`, linha dobrada, espaço antes de `:`, nome ou método com caractere inválido, `Host` ausente em HTTP/1.1 ou repetido, `%` sem dois dígitos hexadecimais e `%00` no alvo. Também o é uma linha vazia antes da requisição, que a RFC 9112 sugere ignorar: só clientes muito antigos a enviam.
- **Caracteres do alvo:** no caminho valem os da RFC 3986 e também `|`, `[` e `]`. Na consulta vale todo caractere ASCII visível, exceto `"`, `<`, `>` e `#`. As exceções existem porque os navegadores enviam esses caracteres sem codificar, e recusá-los quebraria endereços comuns. Os outros são 400, e entre eles `\`, que alguns programas tratam como `/`, e todo byte acima de 127.
- **Tamanho do corpo:** `Content-Length` com `Transfer-Encoding`, `Content-Length` repetido, mesmo igual, com sinal, com lista ou que não cabe em `u64`, `Transfer-Encoding` repetido e `Transfer-Encoding` que não seja exatamente `chunked` são malformados. Também o são em HTTP/1.0, no caso de `Transfer-Encoding`.
- O tamanho de um bloco tem de um a 16 dígitos hexadecimais. Extensões de bloco são ignoradas e contam em `headerLimit`. Campos depois do último bloco são lidos com as mesmas regras e descartados.
- Um método bem formado chega ao programa, conhecido ou não, com as letras como vieram. São 400 um método com mais de 32 bytes e `CONNECT`, com quaisquer maiúsculas e minúsculas: uma resposta 2xx a ele abre um túnel, e um proxy leria o corpo como outra coisa. Só `HEAD` e `OPTIONS` escritos exatamente assim têm tratamento próprio. Outra versão do protocolo é 505. O alvo pode ser um caminho, `*` em `OPTIONS` ou um endereço completo, que começa com `http://` e não tem usuário nem senha. Neste, ficam o caminho e a consulta, e o servidor precisa ser igual ao de `Host`, em que `:80` é o mesmo que nenhuma porta; senão, 400. A RFC mandaria ignorar `Host`, mas o programa poderia decidir por um nome que o proxy não usou.
- Requisições enviadas em sequência são respondidas na mesma ordem, uma por vez.
- `Expect: 100-continue` recebe o 100 só depois que os cabeçalhos passam em tudo; se o tamanho declarado excede o limite, recebe logo o 413. Em HTTP/1.0, `Expect` é ignorado.

### Envio das respostas

- O servidor acrescenta `Date`, `Content-Length` e `Connection`. O relógio usado em `Date` e nos prazos faz parte de `net.listen`.
- A uma requisição `HEAD`, o corpo não é enviado, mas `Content-Length` diz o tamanho dele. Também não há corpo em 204 e 304, que saem sem `Content-Length`. Com um corpo não vazio, eles são inválidos.
- Uma resposta que não pode ser escrita com segurança nunca é enviada: `status` fora de 200 a 599, nome ou valor de cabeçalho com caractere inválido, como um `LF` vindo de um dado de fora, um cabeçalho que é do servidor, ou um tamanho maior que `memoryLimit`. O cliente recebe 500, e a saída de erro, uma linha com o motivo e o caminho pedido, sem os valores. A conexão continua, porque a requisição foi lida inteira.
- **Cabeçalhos do servidor:** `Date`, `Content-Length`, `Connection`, `Transfer-Encoding`, `Keep-Alive`, `Upgrade`, `Trailer`, `TE` e `Proxy-Connection`. Eles descrevem a conexão ou o tamanho da mensagem, e um valor do programa poderia fazer o cliente e um proxy separarem as respostas em lugares diferentes. `header` também os recusa.

### Cliente

```ts
export function sendRequest(options: ClientOptions): Response throws NetFailed | InvalidResponse uses net.connect;
```

- `ClientOptions` tem `url: string` e, opcionais, `method: string` (`"GET"`), `headers: readonly Header[]`, `body: string`, `timeout: u32` (30.000, para a troca inteira), `headerLimit: usize` (64 KiB) e `bodyLimit: usize` (16 MiB).
- `InvalidResponse` tem `url` e `reason`: endereço inválido ou `https`, resposta malformada, acima do limite, cabeçalho recusado ou um método que o servidor recusaria, como `CONNECT` com quaisquer letras. Um `body` não vazio é enviado com qualquer método. Um tempo esgotado é `NetFailed`, com `timedOut`.
- Uma resposta 1xx é lida e ignorada. A `HEAD`, 204 e 304 não têm corpo, diga o que disser `Content-Length`. O tamanho segue as mesmas regras estritas das requisições; sem tamanho, o corpo vai até a conexão fechar.
- `Host` vem sempre de `url`. Um `Host` em `headers`, ou um dos cabeçalhos do servidor, é `InvalidResponse`: com dois nomes, quem está no caminho e quem responde poderiam escolher um cada.
- Usa uma conexão por chamada. Não segue redirecionamentos: a resposta 3xx é devolvida, e o programa decide.
- Não haverá uma segunda função para `async`, como `fetch`. No Types-5, [a mesma função](plano.md#uma-só-função-para-esperar) é chamada com `await`.

## 11. Estouro de pilha

O estouro de pilha passa a ser o defeito `D0007`, com código 101:

```
defect D0007 stack_overflow at tree.ty:14:10
```

- A posição é a do nome da função que não coube na pilha. Em uma recursão entre várias, pode ser qualquer uma delas.
- Dentro do coletor ou de `std`, a posição é a da função do programa que os chamou. O runtime reserva pilha para o aviso.
- Vale no Linux, no Windows, em `run` e em toda thread. Como em qualquer defeito, a saída acumulada é enviada.
- O runtime só reconhece o acesso à página de guarda da própria pilha. Outro acesso inválido seria um erro do compilador ou do runtime. Ele continua terminando por sinal, para não ser confundido com um defeito do programa.

## 12. Mensagens de erro

O compilador passa a relatar todos os erros **independentes**, até 100:

- Um erro não causa outro. Uma expressão com erro tem tipo desconhecido, e nada que dependa dela é acusado. Um programa com um só engano recebe um só erro.
- Depois de um erro de sintaxe, a leitura recomeça na próxima declaração do arquivo.
- A ordem é a dos arquivos, como em `signatures`, e depois a da posição. O erro que o Types-2 acusaria está sempre entre eles, com o mesmo código e a mesma posição. A exceção é o `T0201` de um nome declarado depois de um erro de sintaxe, que o Types-2 não chegava a ver.
- Se há mais de 100, a última linha diz quantos ficaram de fora. O código de saída não muda.

Uma única correção possível vem em `fix`, no formato de Types-0. O arquivo está em `at` e pode não ser o do erro. A regra é a mesma para todos: aplicá-la elimina aquele erro e não troca o significado de nada que já compilava. A que muda uma assinatura, como a de `T0203`, `T0502` e `T0601`, pode levar o compilador a pedir um ajuste em quem chama, que é outro erro, com a sua própria correção. Além dos que já existem:

| Código | Correção |
| --- | --- |
| `T0102` | O `;` que falta no fim de uma linha ou antes de uma `}`, com as [condições abaixo](#quando-a-correção-é-só-sugestão). Entre dois elementos da mesma linha não há correção, porque pode faltar outra coisa |
| `T0102` | Tirar a `}` que sobra no fim do arquivo, se é uma só, não há outro erro e a última declaração não tem `if`, `else`, `for`, `while`, `switch` nem bloco solto. Senão, o engano pode ser uma `{` que falta |
| `T0102` | `===` no lugar de `==`, e `!==` no lugar de `!=`, se os dois lados podem ser comparados. Senão, é uma sugestão |
| `T0102`, `T0201` | `let` no lugar de `var` (`const` fora de uma função), e `null` no lugar de `undefined`. São sugestões |
| `T0201`, `T0311`, `T0205` | O nome, se só um dos possíveis difere dele por uma letra ou pela ordem de duas |
| `T0201` | O `import`, se nenhum nome é parecido e um só módulo de `std` exporta aquele. É uma sugestão |
| `T0204` | A extensão, ou as maiúsculas |
| `T0204` | O `./` que falta, se o arquivo existe a partir da pasta de quem importa. É uma sugestão se o caminho pode indicar outro arquivo do projeto |
| `T0205` | O `export` que falta. É uma sugestão se falta em um nome importado, e automática se falta em um tipo ou erro citado por um `export` |
| `T0302` | A conversão entre inteiros, se todo valor cabe, como `u64(x)` com `x: u32`. A do resultado de uma conta, como `a + b`, é uma sugestão |
| `T0310` | Nenhuma. `!` só trocaria o erro por um defeito |
| `T0501`, `T0503` | Pôr ou tirar `try`. Em `T0501`, só onde o erro pode sair: dentro de um bloco `try` ou de uma função que não seja `main`, um teste ou um literal que não pode lançar |
| `T0502`, `T0601` | Acrescentar à declaração. Em `T0502`, só se o nome já está importado |
| `T0509` | Tirar o `default`, se ele está vazio |

#### Quando a correção é só sugestão

Uma **sugestão** traz `"review": true`: elimina o erro, mas pode não ser o que se queria, e `--fix` não a aplica. São sugestões:

- **A troca de um nome.** Em `function check(a: u32): u32 { return b; }`, trocar `b` por `a` compila e pode estar errado. Um nome com menos de quatro letras não recebe nem sugestão.
- **O `import` de `std`** e o **`export` de um nome importado**, porque o engano pode estar no `import`. Quando um `export` cita um tipo ou erro sem `export`, a correção é automática: ela só dá nome ao que o módulo já expõe, e o resultado do programa não muda.
- **O `;`**, em três casos:
  - A instrução sem `;` é uma declaração, uma atribuição, um `return` ou um `throw`, e a linha de baixo é uma chamada que pode ter valor, com ou sem `try`. Em `total = total` seguido de `next();`, com `next(): i32`, podia faltar um `+`. Uma chamada de método e uma conversão, como `u32(x);`, contam como tendo valor; a de uma função `void` pelo nome, como `print(a);`, não.
  - A linha de cima termina em uma expressão, e o nome que começa a de baixo é um método ou campo do tipo dela, porque podia faltar um `.`. Em `a.sort()` seguido de `reverse();`, com uma função `reverse` no arquivo, os dois programas compilam. Vale também para `make()` seguido de `x = 3;`, se o objeto tem um campo `x`. Onde o compilador não sabe o tipo, basta que algum tipo tenha um membro com o nome.
  - Depois do lugar do `;` vem um `//` na mesma linha, mesmo com um `/* */` entre os dois, e o comentário parece código: tem um `;`, ou não tem duas palavras separadas só por espaços. Quem vem de outra linguagem escreve `cents // 100;` para dividir, e com o `;` a divisão some. Com `// the first one`, a correção é automática.
- **O `./`**, se outro arquivo do projeto, em qualquer pasta dele, tem um caminho que termina do mesmo modo, como `lib/one.ty` para `"one.ty"`. A pasta do projeto é a de `types.json` ou, com um arquivo no comando, a desse arquivo, sem as pastas que `types check` ignora. Um caminho que começa com `/` ou `std/`, ou que não termina em `.ty`, não recebe esta correção.
- **A conversão de `T0302`:**
  - Quando a expressão está entre parênteses próprios, que não são os de uma chamada: em `const c: u64 = (a);`, podia faltar o nome de uma função antes deles.
  - Quando o valor convertido é o resultado de um operador, unário ou binário, ou quando entra em outra conta do mesmo tipo: em `return a + b;`, com `u8` e retorno `u32`, `u32(a + b)` e `u32(a) + u32(b)` diferem se a soma não cabe em `u8`.
  - Pelo mesmo motivo, o resultado de `?:`, de `checked`, de uma função de `Math` e de uma chamada genérica cujo tipo foi deduzido dos argumentos, porque ali também o tipo de dentro decide a conta.
  - O lado esquerdo de `<<` e `>>`, cujo tipo decide os bits que saem e a maior contagem aceita: `u64(a) << n` guarda bits que `u64(a << n)` perde. Converter só a contagem de um deslocamento continua sendo uma correção, a não ser que ela mesma venha de uma dessas contas.

Uma correção que apaga texto também é sugestão quando o que ela apaga pode ser o resto de outro engano. É o caso de tirar `try` antes de um `(`, porque em `try (f(1))` pode ter sumido o nome de uma função antes do parêntese, e de tirar os parênteses de `f((a))` para escrever `f(ref a)`.

O que existe em TypeScript e não em Types tem uma mensagem própria, que diz o que escrever no lugar: `var`, `==`, `!=`, `undefined`, `eval`, `arguments`, `prototype`, uma variável sem valor inicial e as conversões implícitas, como a de um número usado como condição ou somado a um texto. Um nome desses que o programa declara é um nome como os outros.

Quando a correção de `T0501` ou `T0502` faz o erro sair da função ou chegar a um `catch`, `fix` traz também `note`, que diz o que falta: ``"the error now leaves the function: each caller must handle it or pass it on, and `main` must handle it"``.

`types check --fix` aplica as correções, exceto as sugestões, até não haver mais. Uma correção, com as que ela pedir em seguida, só fica se:

- elimina o erro que a gerou;
- não traz nenhum erro de sintaxe;
- não traz nenhum outro erro que não estava lá. Só o `;` de `T0102` e o caminho de `T0204` podem mostrar erros que escondiam. Em qualquer outra correção, um erro que não estava lá a desfaz.

Senão, é desfeita, e as outras seguem. Os arquivos só são gravados depois que o resultado inteiro foi conferido, se todos podem ser gravados e se o número de erros caiu. Os erros que uma correção mostrou também contam: um `;` que mostra dois pode levar a não gravar nada. Quando havia erros e nada foi gravado, a saída de erro diz `types: --fix changed no file`. O código de saída é o de `check`, ou 2 se um arquivo não pode ser gravado.

## 13. `guide`, `format` e `pack`

- **`types guide`** imprime o manual da versão, com no máximo 8 mil tokens em `o200k_base`. `types guide std/fs` imprime as assinaturas daquele módulo, com uma linha sobre cada uma. Os dois são gerados dos arquivos do repositório, e todo exemplo deles é compilado e executado na validação.
- **`types format [arquivo.ty ...] [--check]`** reescreve no único estilo, sem opções: dois espaços por nível, `LF`, até 100 colunas, um elemento por linha quando a lista não cabe, com vírgula no fim, e no máximo uma linha em branco seguida. Só mudam espaços, quebras de linha e a vírgula final. `--check` não grava, e sai com 1 se algo mudaria. Um arquivo com erro de sintaxe não é tocado.
- **`types pack`** escreve na saída padrão a forma sem formatação. Comentários e linhas em branco são mantidos. Para todo arquivo válido, `format` do resultado de `pack` é igual a `format` do original, e as três formas geram binários iguais, a não ser pelas posições dos defeitos.

## 14. `types query` e `types edit`

> **Só na 0.3.** Os dois comandos não cumpriram a [meta de tokens](#como-a-etapa-fecha) com que foram aceitos. Continuam na 0.3.x, fora do `types guide`, e [saem na 0.4.0](#compatibilidade-das-versões-seguintes).

São os últimos itens da etapa. Servem para ler e alterar uma função sem abrir o arquivo inteiro.

```
types query NOME [arquivo.ty] [--json]
types edit  NOME --expect HASH [arquivo.ty] [--json] < texto
types edit  --batch [arquivo.ty] [--json] < mudanças
```

`NOME` é uma função, tipo, erro, constante ou teste, no projeto da pasta atual ou no programa do arquivo dado. Se há mais de um, a resposta lista `src/a.ty#load` e `src/b.ty#load`, com o código 2, e qualquer um deles serve como nome. `std` pode ser consultada, mas não alterada.

### `query`

```
src/orders.ty:19:1 9f2c61d04be8a7f3
export function totalOf(order: Order): u32 throws EmptyOrder | Overflow
called by: answer (src/main.ty:16:69), test "soma os itens" (src/orders.ty:30:19)
calls: none
---
export function totalOf(order: Order): u32 throws EmptyOrder | Overflow {
...
```

- A assinatura é a de `signatures`, com os erros e efeitos deduzidos. Um uso como valor aparece em `called by` como `(value)`, porque quem o recebe pode chamá-la.
- O texto vem como está no arquivo, com os comentários logo acima da declaração. O **hash** são os primeiros 16 dígitos hexadecimais do SHA-256 desses bytes.
- `calls` lista cada função uma vez, com o lugar da declaração dela, e não cita as que já vêm com a linguagem, como `print`: os efeitos as mostram. Um tipo, um erro ou uma constante não tem `called by` nem `calls`, e um teste não tem `called by`. Com `--json`, os campos `calledBy` e `calls` também faltam nesses casos.
- Os nomes do programa vêm antes dos de `std`. Uma declaração repetida no mesmo arquivo, que é um erro, é dita com a linha: `src/a.ty:12#load`.
- Um uso que um erro não deixou conferir aparece com `(unknown)`.
- Um projeto com erros também pode ser consultado. O que não pôde ser deduzido aparece como `unknown`, nunca é omitido. Se um arquivo não pôde ser lido por inteiro, a resposta diz `incomplete` e qual foi.

### `edit`

O texto novo vem da entrada padrão e substitui a declaração inteira, com os comentários acima dela, até a primeira linha em branco. As quebras de linha seguem as do arquivo. Ele pode ter mais de uma declaração, e linhas de `import` no início, que são juntadas às do arquivo. Um texto vazio apaga a declaração, com o fim da linha dela e, se ela está entre duas linhas vazias, a segunda. Um comentário no fim da última linha da declaração é parte dela.

1. Se o hash não é o atual, nada é gravado, e a resposta traz a versão atual, como em `query`.
2. O projeto inteiro é conferido com a mudança. Se aparece um erro que antes não existia, nada é gravado, e os erros são mostrados. Os que já existiam não impedem a mudança, a não ser que possam esconder um novo. É o caso se, com a mudança, o compilador deixa de contar mais um erro por causa de outro, ou se a declaração muda para os outros (some, ou muda a assinatura, os erros, os efeitos ou os campos dela) e é usada onde um erro impediu a conferência inteira. Aí nada é gravado, e a resposta diz que é preciso consertar antes, ou no mesmo `--batch`. Um erro é o mesmo de antes se tem o mesmo código e está na mesma declaração, com a mesma mensagem, sem comparar os números de linha que ela cita. As repetições contam: dois iguais onde havia um são um erro novo. Um erro que outro escondia conta como novo: a resposta o mostra, e `--batch` permite consertar os dois juntos. Se algum dos erros novos está fora das declarações mudadas, a resposta diz isso e cita `--batch`. Também nada é gravado se o texto novo alcança outra declaração, como em um comentário que não termina.
3. O arquivo é gravado de uma vez, com um temporário e `rename`. Fora da declaração e dos `import`, nenhum byte muda. O conteúdo é conferido de novo logo antes da troca. Resta um instante em que outro programa pode gravar sem ser visto, porque os sistemas não têm uma operação que confira e troque. No Windows, se o arquivo está aberto em outro programa, a troca pode falhar, e nada muda.
4. A resposta traz o hash novo e a assinatura de cada declaração do texto, e avisa se os erros ou efeitos mudaram.

Mudar uma assinatura costuma exigir mudar quem a chama. `--batch` recebe um objeto JSON por linha, com `name`, `expect` e `text`, e confere todas as mudanças juntas: se uma é recusada, nenhuma é gravada. Dois itens com o mesmo nome são recusados. Os arquivos são trocados um a um no fim. Se uma troca falha, os já trocados voltam à versão anterior. Se nem isso é possível, ou se o processo é encerrado nesse instante, parte deles pode ficar trocada. No primeiro caso, a resposta lista cada arquivo e o estado dele. O código de saída é 0 se gravou, 1 se recusou, 2 em erro de uso e 3 se o programa passa de um limite do compilador.

## 15. Códigos

| Código | Nome | Quando |
| --- | --- | --- |
| `T0204` | `module_not_found` | Caminho que não existe, sem extensão, com outras maiúsculas ou fora do projeto |
| `T0205` | `not_exported` | Nome que o módulo não tem ou não exporta, ou que cita outro não exportado |
| `T0420` | `unclosed_file` | Um `FileWriter` que seria fechado sem conferir a gravação, em um caminho ou ramo |
| `T0511` | `ambiguous_error` | Dois erros diferentes com o mesmo nome na mesma lista |
| `T0602` | `effect_not_allowed` | Efeito de `main` ausente de `types.json` |
| `T0801` | `invalid_manifest` | `types.json` inválido |

| Defeito | Nome |
| --- | --- |
| `D0007` | `stack_overflow` |
| `D0008` | `invalid_argument` |
| `D0009` | `assertion_failed` |

- As posições são: em `T0204`, o texto do caminho; em `T0205`, o nome dentro das chaves; em `T0420` e `T0511`, as das seções 6 e 3; em `T0602`, o efeito em `uses`. Em `D0008` e `D0009`, a chamada no código do programa, nunca uma linha de `std`.
- Um defeito dentro de uma função passada a `std` tem a posição de sempre, no código do programa.

### Exemplos recusados

| Trecho | Código |
| --- | --- |
| `import { a } from "./b";` | `T0204` |
| `import { a } from "left-pad";` | `T0204` |
| `import { hidden } from "./b.ty";`, sem `export` | `T0205` |
| `import { a } from "./b.ty"; import { a } from "./c.ty";` | `T0202` |
| `import * as b from "./b.ty";` | `T0102` |
| `const TABLE: u8[] = [1, 2];`, no nível do arquivo | `T0302` |
| `load();`, com `load` importada que lança | `T0501` |
| `paths.map(load);`, com a mesma `load` | `T0501` |
| Uma função exportada que chama `load` com `try` e não declara o erro | `T0502` |
| Um `try` com duas chamadas que lançam `NotFound` de módulos diferentes | `T0511` |
| `rename(ref user, "Eva")`, com `rename(user: User, name: string)` importada | `T0418` |
| `const f = try openRead("a"); const g = () => { print(try f.read(1)); };` | `T0419` |
| `const f = try openRead("a"); free(f); print(try f.read(1));` | `T0412` |
| `function g(): void throws FileFailed uses fs.write { const f = try createFile("a"); try f.write("x"); }` | `T0420` |
| `if (ok) { try closeFile(w); }`, sem `else` | `T0420`, no `if` |
| `try w.write(closeAndName(w));`, com `closeAndName(w: own FileWriter)` | `T0415` |
| `const list: FileReader[] = [];` | `T0302` |
| `try parseJson<Handler>(text)`, com uma função entre os campos | `T0319` |
| `try parseJson<Map<u32, string>>(text)` | `T0319` |
| `const x: u32 \| null = try parseJson(text);` | `T0317` |
| `export function load(): void throws Bad`, em um módulo importado, com `Bad` sem `export` | `T0205`, no `Bad` |
| `both(fa, fb);`, com `both` que lança `E1 \| E2` e dois `Bad` diferentes | `T0511`, no `fb` |
| `serve(listener, {}, answer)`, com `answer` que lança | `T0302` |
| `function answer(request: Request): Response { request.headers.push(h); ... }` | `T0203` |
| `test("a", () => { print(try readText("a")); });`, com `readText` importada | `T0601` |
| `const pairs = names.entries();` | `T0302` |
| `for (const x of names.entries()) { ... }` | `T0302` |
| `for (const [i, x] of names) { ... }`, com `names: string[]` | `T0302` |
| `for (const [k, v] of ages.entries()) { ... }`, com `ages` um `Map` | `T0311` |
| `names.forEach((x) => { print(x); });` | `T0311` |
| `const x: number = 1;` e `interface number { }` | `T0102`, em `number` |
| `for (;;) { ... }`, `for (; ok;) { ... }` e `for (let i = 0; i < n;) { ... }` | `T0102`, no `)` |
| `try readText("a")`, sem o `import` | `T0201` |
| `import type { P } from "./p.ty";` | `T0102`, em `type` |
| `import { a as a } from "./a.ty";` | `T0102`, no `as` |
| `writeOutput("done");` | `T0302` |
| `try checked(wrap<u32>(a + b))` | `T0508`, no `wrap` |
| `return ok ? 0 : 3;`, em `main(): 0 \| 1` | `T0302`, no `3` |

## 16. Compatibilidade

Estas são todas as mudanças que um programa ou teste de Types-2 percebe, com as [formas que saem](#formas-que-saem). Se a implementação achar outra, ela entra nesta lista, com o acordo do coordenador, **antes** de o teste ser mudado.

1. **Texto de mensagem:** cinco recusas mantêm código e posição. Nas duas de "instrução solta no arquivo", a lista do que é esperado passa a incluir `import` e `test`. Nas duas de `is not a limit`, a lista passa a incluir `Json`. Em "T0414 free em laço", a mensagem passa a dizer que o laço pode repetir com a variável já consumida.
2. **Estouro de pilha:** termina com 101 e uma linha na saída de erro. Antes, terminava por sinal, e o código não era definido.
3. **Mais de um erro:** `check`, `build` e `run` podem escrever mais linhas em um programa com mais de um erro. O que era acusado antes continua na lista, mas pode não ser o primeiro. `mutate.ts`, que lê a saída como um só objeto JSON, passa a ler um por linha.
4. **Correções novas:** `rejected.ts` exige que só quatro códigos tragam `fix`. Os casos dos códigos da seção 12 passam a trazê-lo, com código, posição e mensagem iguais. Cada um é conferido aplicando a correção: aquele erro some, e o programa compila. Uma correção nova que faz o compilador pedir outra em seguida é marcada no próprio caso, que diz qual é a segunda. São no máximo duas, e o programa final compila. As quatro que já existem continuam tendo de compilar sozinhas. Em quatro casos, listados pelo nome em `rejected.ts`, a correção leva o erro à `main`, onde ele precisa ser tratado e não há correção automática. O caso diz o código e a posição do único erro que resta, e um caso irmão, em que quem chama pode declarar o erro, chega a um programa que compila.
5. **Recusas que passam a ser aceitas:** o caso "T0414 free dentro de try", em que nada usa a variável depois, e a vírgula final onde ela era `T0102`. Cada um ganha um teste que confere o resultado ao rodar. No lugar da recusa que sai, entra um teste para cada linha da tabela da [seção 6](#consumir-dentro-de-try-e-de-laços).
6. **Linha de comando:** `build -o` recusa, com código 2, uma saída que termine em `.ty` ou se chame `types.json`, e a que seja um dos arquivos lidos, por qualquer caminho. Antes, só recusava o caminho escrito igual ao do programa.
7. **Código de duas recusas:** `own Nome` e `ref Nome`, com o nome de um tipo que não é escalar, `string` nem recurso, eram `T0102` e passam a `T0302`, ou a `T0201` se o nome não existe, na mesma posição.

**Uma quebra declarada:** o tipo de uma chamada genérica nunca mais vem de uma declaração em outro lugar do programa. A 0.2.0 fazia isso quando o argumento era um caso de união que não cita o parâmetro, e uma declaração sem uso podia mudar a resposta. O [texto de Types-2 na versão 0.2.0](https://github.com/Gabuito/types/blob/v0.2.0/docs/types-2.md#dedução-na-chamada) já pedia a recusa: onde só um caso é possível, a variável tem o tipo desse caso; o primeiro argumento que determina um parâmetro o fixa; e "se faltar algum parâmetro de tipo, `T0317`". Com `type Maybe<T> = Full<T> | Empty`, `f<T>(m: Maybe<T>)`, `g<T>(m: Maybe<T>): Maybe<T>` e `h<T>(m: Maybe<T>, d: T): T[]`:

| Aceito pela 0.2.0 | Agora |
| --- | --- |
| **Nada diz um parâmetro:** `f(empty)`, com `empty: Empty` | `T0317`. Escreva `f<u32>(empty)`. A 0.2.1 já o recusa quando o programa não tem nenhum `Maybe<…>` com um tipo escrito, porque o executável parava ao chegar à chamada |
| **Outro argumento diz o parâmetro, e o resultado não serve:** `const r: Shape[] = h(m, circle)`, com `m: Empty`, ou `m: Maybe<Shape>` onde só `Empty` é possível | `T0302`: o `T` vem de `circle`. Escreva `h<Shape>(m, circle)` |
| **O tipo declarado diz o parâmetro, e o resultado não serve:** `const r = g(m); const z: Maybe<i32> = r;`, com `const m: Maybe<u32> = empty` | `T0302`: `r` é `Maybe<u32>`. Escreva `g<i32>(m)` |

O programa afetado é sempre recusado, nunca muda de sentido. A quebra entra em `breaking`, no `version.json` da 0.3.0.

### Compatibilidade das versões seguintes

**A 0.3.1** só aceita mais programas: [cinco palavras](#palavras-que-só-valem-no-seu-lugar) e os [nomes predefinidos](#nomes-predefinidos) passam a servir de nome. Ela não tem `breaking`, e `compatibleSince` continua em `0.3.0`.

**A 0.4.0** deixa de ter [`types query` e `types edit`](#14-types-query-e-types-edit), que não cumpriram a [meta](#como-a-etapa-fecha). `types signatures` e `types check` continuam. Ela também passa a recusar dois tipos de programa. Tudo entra em `breaking`:

- a chamada genérica em que o parâmetro só vinha da ordem dos casos de uma união, como `Full<u32> | Some<i32> | Empty` com um valor que só pode ser `Empty`: `T0317`, e a saída é escrever o tipo;
- a função chamada `parse`, `checked`, `Map`, `Set` ou `compare` que chama a si mesma em todo caminho, e por isso nunca voltaria: `T0202`.

Ela também acrescenta [`openInside`](#abrir-só-o-que-está-dentro-de-uma-pasta), de `std/fs`. `fileResponse` tira as `/` do começo do caminho, por ele ser de uma URL, e chama `openInside`. As respostas dela mudam nestes casos, também em `breaking`:

| `fileResponse(root, path)` | Até a 0.3 | Na 0.4.0 |
| --- | --- | --- |
| `link/../a.txt` e `nada/../a.txt`, no Linux | O vizinho do lugar a que `link` leva; `notFound` | `a.txt`, como no Windows |
| `a.txt/` e `nada/` | `notDirectory` e `notFound`, no Linux | `notFile` |
| `nota.txt.` e `NUL`, no Windows | `nota.txt`; `notFile`, depois de abrir | `invalidPath` |
| `root` não existe ou não é uma pasta | O `path` do erro é o do pedido | O `path` do erro é `root` |

### Formas que saem

Cada uma repetia outra, contra o [caminho único](especificacao.md#um-caminho-único). O dono do projeto decidiu tirá-las na 0.3.0. O programa afetado é sempre recusado, nunca muda de sentido. A única mudança de resultado desta versão é a de [`wrap`](#wrap-com-conta-modular), e só em um programa que parava com um defeito.

| Sai | Fica | Código e mensagem | `--fix` |
| --- | --- | --- | --- |
| `a.forEach((x) => { ... })` | `for (const x of a) { ... }` | `T0311`: ``arrays have no `forEach`: write `for (const x of a)` ``, ou ``… `for (const [i, x] of a.entries())` `` se a função usa o índice | Troca, com as condições abaixo |
| `number` | `f64` | `T0102`: ``there is no type `number`: write `f64`, or `u32` or `usize` to count`` | Só sugestão, por `f64`, que é o mesmo tipo. Quem acabou de escrever `let count: number = 0` quase sempre quer `u32`, e o compilador não sabe qual. Vale também para a conversão `number(x)` |
| `for (;;)` | `while (true)` | `T0102`: ``this `for` has no update: write `while (true)` `` | Troca |
| `for (; c;)` | `while (c)` | A mesma, com a condição | Troca |
| `for (i = 0; c;)`, com ou sem a condição | `i = 0;` e `while (c)` | A mesma | Troca, a não ser que o `for` seja o corpo de um `if` ou `else` sem chaves: ali não cabem duas instruções, e o `while` ficaria fora dele |
| `for (let i = 0; c;)`, com ou sem a condição | `let i = 0;` e `while (c)` | A mesma | Só sugestão, porque o nome passa a valer depois do laço. Nenhuma se `i` aparece no corpo de uma função escrita dentro do laço, mesmo que seja outro `i`: no `for`, cada volta tem a sua variável, e com `while` todas veriam a mesma. Nenhuma também se o `for` é o corpo de um `if` ou `else` sem chaves. Se `i` já existe no mesmo bloco, não há sugestão, e a mensagem pede outro nome e, se uma função guarda a variável, também a cópia de cada volta |
| `writeOutput(text)`, com `text: string` | `write(text)` | `T0302`: ``write a `string` with `write` `` | Troca. `writeOutput` fica para os bytes de um vetor. É uma exceção à regra de Types-0 que aceita um texto onde se espera `ref readonly u8[]`; `writeError` e `sendOutput` continuam a segui-la |
| `a.slice(0)`, com `a` um vetor | `[...a]` | `T0305`: ``for a new array with the same elements, write `[...a]` `` | Troca. Só o `0` escrito, sem segundo argumento. Em `a?.slice(0)`, sem correção, e a mensagem mostra `a === null ? null : [...a]`. Em um `string`, `slice(0)` continua aceito. **Só sai se `[...a]` igualar o tempo e a memória dele**, com até 1,1 vez como margem de medida |
| `readText`, `writeText`, `readFile` e `writeFile` sem `import` | As mesmas, de `std/fs`, que lançam `FileFailed` | `T0201`: ``` `readText` is now in `std/fs`, and throws `FileFailed` ``` | Só sugestões, abaixo |

`number` deixa de ser reservada e pode ser o nome de uma variável, um parâmetro, um campo ou uma função: agentes a escreveram assim, como em `const number = 7;`. Como tipo, é sempre a recusa acima, inclusive em `type number = ...` e `interface number`. `number(x)` também é, se o programa não tem uma função com esse nome. `entries`, `readText`, `writeText`, `readFile` e `writeFile` são nomes livres, e uma função do programa com um deles continua valendo.

**`for` com a variável guardada por uma função.** Trocar só por `while` compila e muda o resultado, então a mensagem mostra a cópia de cada volta: ``this `for` has no update, and a function keeps its `i`: write `while (i < 2)`, start the body with `let now = i;`, use `now` there, and end each round with `i = now;` ``. Se o corpo tem um `continue`, ela diz ``end each round, and precede each `continue`, with``.

**Toda forma que uma mensagem manda escrever compila** no lugar do erro e dá o resultado do programa certo. Um teste confere isso para as formas desta seção.

**`forEach`.** A correção é automática se:

- a chamada é uma instrução inteira, com ou sem `try`. O corpo de `() => a.forEach(f)` e a atualização de um `for` não são. O `try` de fora some, porque cada chamada que lança já tem o seu dentro da função;
- a função está escrita ali, com um ou dois parâmetros, e `(x, i)` vira `[i, x]`, na ordem trocada. O tipo escrito em um parâmetro some;
- o corpo não tem um `return` da própria função. Com ele, é uma sugestão, em que `return;` vira `continue;`. Dentro de um laço interno, `continue` seria o do laço errado, e não há sugestão;
- o corpo é um bloco ou uma expressão que pode ser uma instrução.

Nos outros casos, como `a?.forEach(f)` e `a.forEach(show)`, só a mensagem. Na primeira, ela mostra `for (const x of a ?? [])`, porque `a` pode ser `null`. A regra de sempre também vale: a correção que traz um erro novo é desfeita.

**Erros de arquivo.** Trocar o erro muda o que o `catch` recebe, então nada é automático. O compilador sugere, em ordem:

1. Em `T0201`, o `import` da função e, se o arquivo cita `ReadFailed` ou `WriteFailed`, também o de `FileFailed`, só na primeira sugestão do arquivo.
2. Em `T0502`, `FileFailed` no `throws`.
3. Em `T0505`, no `case "ReadFailed"` ou `case "WriteFailed"` a que já nada chega, `case "FileFailed"`, se o `switch` ainda não o tem.

| Antes | Agora |
| --- | --- |
| `case "ReadFailed": print("cannot read"); break;` | `case "FileFailed": print(e.path); break;` |
| `case "ReadFailed":` para um arquivo e para a entrada | Os dois `case`, um para cada |
| `case "ReadFailed":` ao ler e `case "WriteFailed":` ao gravar, no mesmo `try` | Um só `case "FileFailed"`. `path` diz qual arquivo, e dois `try` separam os casos |

**Em `breaking`, no `version.json` da 0.3.0,** com `compatibleSince` igual a `0.3.0`, uma linha para cada:

- "`forEach` saiu: use `for (const x of a)` ou, com o índice, `for (const [i, x] of a.entries())`. `types check --fix` troca a maioria."
- "`number` saiu: use `f64`, que é o mesmo tipo, ou `u32` ou `usize` para contar. O compilador sugere `f64`, e `--fix` não o aplica."
- "`for` sem atualização saiu: use `while`. `types check --fix` troca, se o `for` não declara uma variável."
- "`writeOutput` só recebe bytes: use `write` para um `string`. `types check --fix` troca."
- "`wrap<T>(a * b)`, com `+`, `-`, `*` ou `-` unário, dá os bits baixos do resultado onde antes parava com `D0002`."
- "`wrap` com uma dessas contas é recusado dentro de `checked`, que antes lançava `Overflow`: faça a conta fora."
- "`a.slice(0)` saiu para vetores: use `[...a]`. `types check --fix` troca." Só se a condição da tabela for cumprida nesta versão.
- "`readText`, `writeText`, `readFile` e `writeFile` agora vêm de `std/fs` e lançam `FileFailed`, com `path` e `reason`, no lugar de `ReadFailed` e `WriteFailed`."

**Testes que mudam:** um teste que usa uma forma que sai e prova outra coisa passa à forma que ficou, com o mesmo resultado esperado. O original vai para os recusados, com o código novo. Nenhum é apagado. Dos programas aceitos pela 0.1.0 e pela 0.2.x, guardados como teste fixo, os que usam uma dessas formas ficam como estão, com o resultado trocado para a recusa, e ganham uma cópia convertida que dá a saída antiga. No [critério 7](#18-pronto-quando), o programa "f64 onde se espera u32" troca `number` por `f64`, e nada mais.

**Nunca lançado:** `import type`, `import { type P }`, `export type { P } from` e `types view` saíram antes de qualquer versão. Não entram em `breaking`.

### `class` à moda do TypeScript

Types não tem classes: uma ação é uma função, e `class X extends Error` só declara um erro. O código continua `T0102`, e a mensagem passa a mostrar a forma da linguagem, em vez de só pedir `extends`:

| Trecho | Mensagem |
| --- | --- |
| `class Account { balance: u64; }` | ``Types has no classes: write `interface Account { balance: u64; }` and functions like `function change(ref account: Account): void` `` |
| `class Stack<T> { ... }` | ``Types has no classes: write `interface Stack<T> { ... }` and functions like `function change<T>(ref stack: Stack<T>): void` `` |
| `class Car extends Vehicle { }` | ``Types has no inheritance: write an `interface`, or a union of the cases`` |

O nome e os primeiros campos vêm do programa, e o parâmetro é o nome do tipo com a primeira letra minúscula, ou `it` se isso é uma palavra reservada. Sem campos, a mensagem mostra só `interface Account { ... }`. `class A implements B` recebe a mesma mensagem. Não há `fix`.

### O que não muda

Fora isso, nenhum programa aceito passa a ser recusado. Em especial, `import`, `from`, `as`, `test`, `Json` e os nomes de `std` continuam livres como nomes do programa. Todo efeito novo tem um ponto, então um tipo do programa chamado `random` ou `thread` continua valendo. O teste fixo com os programas aceitos pela 0.1.0 continua valendo, e a versão que fechar o Types-2 entra nele.

## 17. Fora de Types-3

`struct`, `raw` com ponteiros, threads, `async`, TLS, HTTP/2, UDP, envio de resposta em partes, classes, métodos em interfaces, pacotes, consulta por linha de um editor, `finally` e `unknown`. `finally` faz pouca falta: o que precisa ser desfeito é um `own`, que o compilador fecha.

## 18. Pronto quando

Estas metas foram fixadas antes da implementação e, a partir daí, só podem ficar mais exigentes. Há uma exceção, escrita em [Meta trocada](#meta-trocada).

Tudo no Linux e no Windows (Wine), com a validação do repositório:

1. **Compatibilidade:** todos os testes anteriores passam, com as mudanças da seção 16 e nenhuma outra, e o compilador continua compilando a si mesmo com bytes idênticos.
2. **Cobertura:** cada linha das tabelas de funções, métodos, limites e códigos, e cada linha dos exemplos recusados, tem ao menos um teste que a aceita ou recusa, com a posição. Todos os exemplos deste documento são compilados como testes.
3. **Nada se perde entre funções e módulos:** duas verificações, a cada validação.
   - **Divisão sorteada:** programas com várias funções, dos testes e do sorteio, são divididos ao acaso em até oito módulos, também com ciclos, `as` e reexportação. Pelo menos mil divisões dão a mesma saída, as mesmas assinaturas e os mesmos defeitos que o arquivo único. Pelo menos mil programas errados dão os mesmos erros. Neles, antes da divisão, toda função já declara o que lança e usa, porque uma que passa a ser exportada precisa disso.
   - **Tabela completa:** cada forma de passar por uma função (chamada, função como valor, literal, campo com função, genérica com `E` e `F`, reexportação, método de vetor, cada função de `std` que recebe outra, teste e `serve`) é cruzada com um erro sem campos, um com campos, um efeito e um parâmetro só de leitura, no mesmo módulo e em outro. Cada combinação tem um teste aceito e um em que esquecer de tratar é recusado.
4. **Recursos:** em cada programa de teste com recursos, cada operação do sistema é forçada a falhar, uma por vez, e o processo termina sem nenhum arquivo ou conexão aberto a mais e sem falha de gravação perdida. Os casos das junções, do `try` e dos laços da seção 6 são cruzados entre si, até três níveis, com cada chamada falhando ou não. Em cada execução, todo `own` é liberado exatamente uma vez, e a memória liberada é marcada, para que um uso posterior apareça. Um modelo da regra, escrito à parte nos testes, sorteia pelo menos cem mil programas por validação e os executa por todos os caminhos curtos: nenhum aceito usa depois de liberar, libera duas vezes ou vaza, e o compilador aceita e recusa os mesmos que o modelo. Um programa que abre um milhão de arquivos, um por volta, sem `free`, nunca tem mais de um aberto.
5. **JSON:** `parseJson<JsonValue>` concorda com o Node em todos os arquivos `y_` e `n_` da [JSONTestSuite](https://github.com/nst/JSONTestSuite), e os `i_` seguem a seção 8. Em textos feitos para custar caro, como mil níveis com a marca no fim e milhões de objetos vazios, o tempo e a memória ficam nos limites da seção. Em um milhão de valores sorteados, escrever e ler devolve o mesmo conteúdo, e o Node lê o mesmo, exceto inteiros acima de 2^53, que ele arredonda. No Linux, ler e escrever três arquivos de 10 MB, com tipo conhecido, leva até 2 vezes o tempo do Node.
6. **HTTP:** o servidor passa em todos os [testes de segurança](marco-http.md#segurança) do marco, com a duração de uma hora no lugar de 24. Isso inclui os clientes que leem aos poucos, com a memória dentro de `memoryLimit`. Um conjunto de requisições dá as mesmas respostas em `serve` e em `simulate`, sem contar `Date` e o que depende de `peer`, inteiro, byte a byte e cortado em pontos sorteados. A velocidade é medida e publicada como intermediária.
7. **Correções:** em 100 programas com um engano cada, escritos em um commit antes da implementação das correções, há exatamente um erro. São pelo menos três de cada código da tabela da seção 12 e pelo menos 25 em que não há correção única, nos quais nenhuma pode aparecer. Aplicar a correção ou sugestão, e as que ela pedir em seguida, deixa o programa compilando e passando nos testes, em todos os casos. Há correção automática em pelo menos 45, e correção ou sugestão em pelo menos 60 ([meta trocada](#meta-trocada)). **Nenhuma correção automática muda o resultado de um programa,** nos 100 e no sorteio: a cada validação, em pelo menos mil programas certos, um elemento qualquer do texto é tirado, também um operador ou uma chave, e não só o que tem correção. Em parte deles, um operador é trocado por uma quebra de linha. Se o compilador recusa o que ficou e `check --fix` o faz compilar, a saída é a do original. Uma correção que falhe nisso passa a sugestão ou sai; o teste não muda.
8. **Estouro de pilha:** recursão direta, entre funções, com quadros grandes, dentro de um literal, do `sort` e durante uma coleta dá `D0007` em todos os casos, sem término por sinal.
9. **Sorteio:** módulos, recursos, constantes globais e JSON entram no gerador, com pelo menos mil programas por validação e nenhum resultado diferente do esperado.
10. **O compilador é um projeto:** com módulos e `types.json`, e `build.sh` não junta mais arquivos. O tempo para compilar a si mesmo não passa de 1,2 vez o anterior.
11. **Formatação:** `format` aplicado duas vezes dá o mesmo que uma, e as regras da seção 13 valem em todos os arquivos do repositório e do sorteio.
12. **Formas que saem:** cada linha da [tabela](#formas-que-saem) tem testes da mensagem, da posição, da correção e de cada caso em que ela não pode ser automática. Pelo menos mil programas sorteados com `forEach`, `number` e `for` sem atualização dão a mesma saída, os mesmos erros e os mesmos defeitos no compilador da 0.2.1 e, depois de `--fix` e das sugestões, no novo; só a posição de um defeito pode mudar. `for…of` com `entries()` leva até 1,1 vez o tempo de `for…of` com um contador à mão, e não aloca. Em cópias de 10 milhões de `u64`, `[...a]` leva até 1,1 vez o tempo e a memória que `slice(0)` levava na 0.2.1; senão, `slice(0)` fica, e o corte passa para a versão seguinte. Em pelo menos cem mil expressões sorteadas dentro de `wrap`, em todos os tipos, o resultado é o de uma conta com inteiros sem limite, feita à parte e que corta `<<` e `~` na largura do tipo deles, e tudo o que está atrás de uma operação que não preserva os bits baixos ainda para nos mesmos casos.
13. **`query` e `edit`:** em 20 mudanças em um projeto próprio, fora das tarefas do teste de agentes e escritas em um commit antes da medição, os tokens lidos para achar e alterar a função são no máximo metade dos que se leem com `grep` e a leitura só do trecho. A contagem usa `o200k_base` e inclui os comandos e as respostas dos dois lados. Do lado do `grep`, entram a busca pelo nome, as linhas da função e a busca de quem a chama. O número contra a leitura do arquivo inteiro também é publicado. Se a meta não for atingida, os dois comandos saem desta etapa e voltam para o Types-6. Em mil mudanças sorteadas, inclusive com o processo encerrado no meio, um arquivo nunca fica pela metade.
14. **Piloto:** o [piloto de agentes](teste-de-agentes.md#piloto) roda do começo ao fim, se o gasto tiver sido aprovado. Sem aprovação, a etapa termina sem ele, que fica pendente até antes do teste.

**Para a 0.3.1,** com as [palavras](#palavras-que-só-valem-no-seu-lugar) e os [nomes predefinidos](#nomes-predefinidos):

- Cada posição da primeira tabela tem dois casos que rodam, um com a palavra como nome e outro com o sentido próprio, e os vizinhos: `;` que falta antes de `uses = 1`, `raw` no fim de uma linha seguido de `{`, `f(ref(a))` e `f(ref a)` no mesmo programa com uma função `ref`. Com ela, `f(ref (a ?? b)[0])` e `f(ref(a)[0])` são recusados; sem ela, `f(ref (a ?? b)[0])` e `f(ref (a ?? b)!.inner)` são aceitos, como na 0.3.0.
- Cada linha da tabela de usos errados é recusada com a mensagem escrita ali.
- Para cada nome predefinido de Types-0 que é uma função, um programa que o declara e outro que o importa dão o resultado esperado, com `own` soltos no fim do bloco, com `std` chamada e com a memória conferida. Um caso acha `free`, `alloc` ou `wrap` tratados pelo texto, em um arquivo só e em dois módulos, e há um com `free` como parâmetro e outro com um `free` que recebe `ref`.
- Programas sorteados, com nomes trocados por essas palavras e por nomes predefinidos, dão o mesmo resultado que os originais.
- Os casos que esperavam a recusa desses nomes passam a aceitos, com o resultado conferido ao rodar. Nenhum é apagado.

**Para a 0.4.0,** com [`openInside`](#abrir-só-o-que-está-dentro-de-uma-pasta):

- Cada linha da tabela de textos tem um caso por exemplo, nos dois sistemas, com o motivo e o `path` do erro. Os que não são recusados no Linux abrem ali o arquivo com aquele nome.
- Atalho para arquivo e para pasta, relativo e completo, para dentro, para fora, que sai e volta, quebrado e em círculo; no Windows, também junção, nome curto e outras maiúsculas. O que o Wine não reproduz é testado em Windows.
- Um pipe sem ninguém do outro lado e um dispositivo dão `notFile` sem esperar. Um teste confere, pelas chamadas ao sistema no Linux, que nem eles nem o que está fora da pasta foram abertos para leitura.
- Um processo troca sem parar uma pasta por um atalho para fora, enquanto outro abre arquivos por ela um milhão de vezes. Outro troca o próprio arquivo. O conteúdo de fora nunca é lido, e nenhum arquivo fica aberto a mais.
- `fileResponse` dá as mesmas respostas da 0.3, menos nos casos da tabela da seção 16.

### Como a etapa fecha

Os itens que não estão na primeira tabela foram cumpridos, alguns com uma prova menor do que o texto pede, como diz a segunda. Nenhuma meta mudou para a etapa fechar, além da que está em [Meta trocada](#meta-trocada).

| Item | Estado | O que acontece |
| --- | --- | --- |
| 6, HTTP | A velocidade foi medida e publicada, como o item pede: 3,2 vezes a vazão do Express. **O marco não está cumprido:** ele pede 5 vezes e só conta com várias threads | As medidas estão em [`http/README.md`](../http/README.md). A decisão é no Types-5 |
| 13, `query` e `edit` | **Não cumprida.** Achar e alterar custou 13.571 tokens, contra 10.079 com `grep`: 1,35 vez, para uma meta de 0,5. Só achar e ler, 7.938 contra 8.946: 0,89 | Os dois saem, como o item manda: na 0.4.0, porque a medida só foi feita depois de a 0.3.0 ser publicada. Podem voltar no [Types-6](plano.md#types-6-conviver-com-o-que-existe) |
| 14, piloto | **Pendente.** Não houve gasto com API aprovado | O piloto fica para antes do teste de agentes |

**O que foi conferido com menos do que o texto pede.** O texto abre com "Tudo no Linux e no Windows (Wine)", e isto não foi:

| Item | O que foi feito |
| --- | --- |
| 3, divisão sorteada | Mil programas no Linux e cem no Wine, a cada validação |
| 4, recursos | As falhas forçadas do sistema, só no Linux. O programa que abre arquivos em um laço abre 20 mil no Wine, no lugar de um milhão. O sorteio de `own` tem 100 mil programas no Linux e 3 mil no Wine |
| 5, JSON | O milhão de valores rodou uma vez. Cada validação sorteia 100 mil |
| 6, HTTP | A hora de carga e os 100 milhões de entradas contra outros leitores, só no Linux |
| 9, sorteio | Não há um só gerador com tudo: módulos e constantes estão em `split.ts`, recursos em `own.ts` e JSON em `json.ts` |
| 10, tempo do compilador | 1,18 vez, medido só no Linux |
| 13, processo encerrado no meio | 2.000 mudanças, 859 delas interrompidas, e nenhum arquivo pela metade. Rodou uma vez, só no Linux |

A medida do item 13 usou o binário da 0.3.0 e 20 funções sorteadas do compilador, com as mudanças em um commit anterior a ela. `edit` perde porque pede a declaração inteira de volta, mesmo para mudar uma linha. A [issue 92](https://github.com/Gabuito/types/issues/92) acompanha a saída.

### Meta trocada

O item 7 dizia: "Há correção em pelo menos 60." **Essa meta não foi cumprida.** Quando a meta foi trocada, 43 dos 100 programas tinham correção automática, e outros 20, sugestão. Com as regras da [seção 12](#12-mensagens-de-erro), são 46 com correção automática e 19 com sugestão, 65 ao todo.

| | Antes | Agora |
| --- | --- | --- |
| Correção automática | 60 | 45 |
| Correção ou sugestão | Sem número | 60 |
| Correção automática que muda o resultado | Sem regra no item | Nenhuma, nos 100 programas e no sorteio |

- **Motivo:** chegar a 60 exigiria aplicar sozinho correções que podem mudar a intenção de quem escreveu, como trocar um nome por outro parecido ou converter o resultado de uma conta que pode não caber.
- **O erro foi da meta:** os 100 programas, escritos antes das correções, já esperavam 44 com correção automática, 19 com sugestão e 37 sem nenhuma. Com eles, 60 só era possível contando as sugestões, e o texto não dizia se elas contavam.
- **Resultados esperados que mudam:** dois programas marcados sem correção, "chave a mais no fim" e "falta o ponto do começo", passam a ter uma, com as condições da [seção 12](#12-mensagens-de-erro). O de `a + b` em `u16`, marcado com correção, passa a ter só sugestão. Nenhum programa é acrescentado, tirado ou reescrito, com uma exceção, abaixo.
- **Uma palavra trocada:** no programa "f64 onde se espera u32", `const x: number = 2.5;` passa a `const x: f64 = 2.5;`, porque `number` [saiu da linguagem](#formas-que-saem) depois que os programas foram escritos. Os dois nomes eram o mesmo tipo. O engano do programa, o erro esperado e a falta de correção automática não mudam, então nenhum dos números acima muda.

### Ordem

Cada parte é um PR que passa sozinho em toda a validação:

1. Módulos, `types.json`, constantes globais e a divisão sorteada, que confere tudo o que vem depois.
2. Todos os erros, correções e estouro de pilha.
3. Recursos, arquivos, caminhos, tempo, acaso, ambiente e processos.
4. JSON.
5. `types test` e `std/test`, que usam processos e JSON.
6. `guide`, `format` e `pack`. **A partir daqui, o piloto de agentes já pode rodar,** porque nenhuma das tarefas dele usa rede. O relatório diz que `query` e `edit` ainda não existiam.
7. O compilador como projeto, compilado por uma versão que tem os itens acima.
8. Rede e HTTP.
9. `query` e `edit`.
10. As [formas que saem](#formas-que-saem). Podem entrar antes, em qualquer ponto depois da parte 6. O índice no `for…of` e as funções de arquivo em `std/fs` vêm primeiro, enquanto as formas antigas ainda valem, para que uma versão da corrente compile a seguinte.
