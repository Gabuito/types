# Types-2: dados e abstração

Types-2 acrescenta ao [Types-1](types-1.md) o que falta para modelar dados e reaproveitar código: uniões, funções como valores, genéricos, `Map`, `Set` e erros com campos. Este documento é normativo e só diz o que muda. O que ele não menciona continua como em Types-1 e [Types-0](types-0.md).

- Todo programa Types-1 válido é um programa Types-2 válido, com o mesmo resultado, com duas exceções, que passam a ser recusadas e nunca mudam de sentido em silêncio: [comparações que parecem uma chamada genérica](#comparações-que-parecem-uma-chamada-genérica) e o uso, dentro de um `case` de um `catch (e)`, de [uma variável de fora com o nome `e`](#10-erros-com-campos). Nenhuma palavra nova é reservada.
- O que não está em nenhum dos três documentos é recusado, nunca aceito com outro significado.

> **A partir da 0.3.0,** algumas formas deste documento saem da linguagem, como `number`, `forEach`, `slice(0)` e `readText` sem `import`. A lista e a forma que fica estão em [Types-3](types-3.md#formas-que-saem), que prevalece.

## 1. Exemplo

```ts
type Expr =
  | { readonly kind: "number"; readonly value: i64 }
  | { readonly kind: "name"; readonly name: string }
  | { readonly kind: "binary"; readonly op: Op; readonly left: Expr; readonly right: Expr };

type Op = "add" | "divide";

class UnknownName extends Error {
  readonly name: string;
}

function evaluate(expr: Expr, names: Map<string, i64>): i64
  throws UnknownName | Overflow | DivisionByZero {
  switch (expr.kind) {
    case "number":
      return expr.value;
    case "name": {
      const value = names.get(expr.name);
      if (value === null) throw new UnknownName({ name: expr.name });
      return value;
    }
    case "binary": {
      const left = try evaluate(expr.left, names);
      const right = try evaluate(expr.right, names);
      switch (expr.op) {
        case "add":
          return try checked(left + right);
        case "divide":
          return try checked(left / right);
      }
    }
  }
}

function show(expr: Expr, names: Map<string, i64>): string {
  try {
    return `${try evaluate(expr, names)}`;
  } catch (e) {
    switch (e.kind) {
      case "UnknownName":
        return `sem valor: ${e.name}`;
      case "Overflow":
      case "DivisionByZero":
        return e.kind;
    }
  }
}

export function main(): void uses io.out {
  const names = new Map<string, i64>();
  names.set("x", 40);
  const two: Expr = { kind: "number", value: 2 };
  const x: Expr = { kind: "name", name: "x" };
  const all: Expr[] = [
    { kind: "binary", op: "add", left: x, right: two },
    { kind: "binary", op: "divide", left: x, right: { kind: "number", value: 0 } },
    { kind: "name", name: "y" },
  ];
  for (const line of all.map((expr) => show(expr, names))) {
    print(line);
  }
}
```

A saída é:

```
42
DivisionByZero
sem valor: y
```

## 2. Gramática

Substitui ou acrescenta estas regras. As não listadas são as de Types-1.

```ebnf
program      = { errorDecl | constDecl | interface | typeDecl | function | rawFunction } ;
errorDecl    = "class" IDENT "extends" "Error" "{" { "readonly" IDENT ":" type ";" } "}" ;
interface    = [ "export" ] "interface" IDENT [ typeParams ] members ;
members      = "{" [ member { ";" member } [ ";" ] ] "}" ;
member       = [ "readonly" ] IDENT [ "?" ] ":" ( type | STRING ) ;
typeDecl     = [ "export" ] "type" IDENT [ typeParams ] "=" ( type | literals | union ) ";" ;
literals     = [ "|" ] STRING { "|" STRING } ;
union        = [ "|" ] case "|" case { "|" case } ;
case         = IDENT [ typeArgs ] | members ;

typeParams   = "<" typeParam { "," typeParam } ">" ;
typeParam    = IDENT [ "extends" ( IDENT | members ) ] ;      (* IDENT é um limite predefinido *)
typeArgs     = "<" type { "," type } ">" ;
function     = [ "export" ] "function" IDENT [ typeParams ] "(" [ params ] ")" ":" returnType
               [ throws ] [ uses ] block ;

value        = [ "readonly" ] base { "[" "]" } ;
base         = scalar | "string" | IDENT [ typeArgs ] | functionType | "(" value [ "|" "null" ] ")" ;
functionType = "(" [ params ] ")" "=>" ( "void" | type ) [ throws ] [ uses ] ;

statement    = (* as de Types-1 *) | throwNew | "throw" IDENT ";" ;
localDecl    = ( "const" | "let" ) ( IDENT [ ":" type ] | "{" bind { "," bind } [ "," ] "}" ) "=" expr ;
bind         = IDENT [ ":" IDENT ] ;
if           = "if" "(" expr ")" body [ "else" body ] ;
body         = statement ;                       (* não pode ser uma declaração *)
forOf        = "for" "(" "const" ( IDENT | "[" IDENT "," IDENT "]" ) "of" expr ")" block ;
switch       = "switch" "(" expr ")" "{" { caseGroup } [ "default" ":" { statement } ] "}" ;

expr         = lambda | short [ "?" expr ":" expr ] ;
lambda       = ( IDENT | "(" [ lambdaParam { "," lambdaParam } ] ")" [ ":" ( "void" | type ) ] ) "=>" ( expr | block ) ;
lambdaParam  = [ "ref" ] IDENT [ ":" type ] ;
postfix      = primary { "[" expr "]" | "." IDENT | "(" [ args ] ")" | typeArgs "(" [ args ] ")" | "!"
             | "?." ( IDENT | "[" expr "]" ) } ;
callExpr     = postfix ;                         (* o último sufixo é uma chamada *)
array        = "[" [ item { "," item } [ "," ] ] "]" ;
item         = [ "..." ] expr ;
object       = "{" [ [ "..." expr "," ] field { "," field } [ "," ] | "..." expr [ "," ] ] "}" ;
primary      = (* as de Types-1 *) | newCollection ;
newCollection = "new" ( "Map" | "Set" ) [ typeArgs ] "(" [ expr ] ")" ;
throwNew     = "throw" "new" IDENT "(" [ object ] ")" ";" ;
```

- Em um tipo, `>>` conta como dois `>`.
- `f<A, B>(...)` é uma chamada genérica sempre que o texto entre `<` e `>` forma uma lista de tipos e um `(` vem logo depois, como no TypeScript.
- `?.` seguido de um dígito é `?` e um número, como no TypeScript.
- Um tipo de função dentro de `| null`, de um vetor ou de outra função fica entre parênteses: `((x: i32) => i32) | null`.
- `throws` e `uses` depois de um tipo de função pertencem a ele. Para dar erros à função que o devolve, use parênteses no tipo.
- `type`, `Map`, `Set` e `compare` não são reservadas. Se o programa declara um desses nomes, vale o dele. `type` só abre uma declaração no nível do arquivo, antes de um nome.
- Sem chaves, o corpo de um `if` ou `else` é uma única instrução. Uma declaração ali é `T0102`. Um `else` pertence ao `if` mais próximo. Laços continuam exigindo chaves.
- Em `c ? (a) : b => d`, o `:` é o do `?`, e `b => d` é o literal. `(a) : b => d` só é um literal com retorno escrito, depois de um `?`, se vier outro `:` em seguida, como no TypeScript.

### Comparações que parecem uma chamada genérica

Em Types-1, `both(a < b, c > (d))` passa duas comparações. Em Types-2, o texto é a chamada genérica `a<b, c>(d)`, como no TypeScript. O mesmo vale para `[a < b, c > (d)]` e `both(a < b, c < d >> (e))`.

- O programa é sempre recusado. Para a comparação ser válida em Types-1, o que vem antes do primeiro `<` é um número ou texto, e só uma função genérica pode ser chamada com argumentos de tipo. Nenhum valor é uma função genérica.
- O erro é `T0302`, na expressão antes do primeiro `<`, e a mensagem diz que ela não é uma função genérica e mostra a comparação entre parênteses. O `fix` põe os parênteses: `both((a < b), c > (d))`.
- Esse erro vem antes de qualquer outro na mesma expressão, como o de um nome de tipo que não existe.

## 3. `type`

O que vem depois de `=` decide o que a declaração faz:

| Forma | Efeito |
| --- | --- |
| Um tipo, como `u32` ou `(x: T) => U` | Outro nome para o mesmo tipo |
| Textos: `"red" \| "blue"` | Um tipo novo, de [literais](#4-literais-como-tipo) |
| Dois ou mais objetos | Um tipo novo, de [união](#5-uniões) |

- Os dois tipos novos são identificados pelo nome, como as interfaces.
- Outro nome não pode se referir a si mesmo, nem por meio de outros: `T0318`. Uma união ou interface pode.
- Tipos dividem o espaço de nomes de Types-1.

## 4. Literais como tipo

`type Color = "red" | "blue"` é um tipo com esses valores e nenhum outro.

- Um texto literal assume o tipo pelo contexto. Um que não é da lista é `T0302`. Um valor repetido na lista é `T0313`.
- Um `Color` pode ser usado onde se espera `string`, e vale o texto. É a única conversão nova, e não alcança elementos: `Color[]` não serve como `string[]`. Também é aceito em `print`, `write` e `` `${}` ``.
- `parse<Color>(s)` devolve `Color | null`. É a forma de ir de um `string` a um `Color`.
- Tem `===` e `!==` com outro `Color` ou com um literal da lista. Comparar com um `string` que não é literal é `T0302`. Não tem `<`.
- É guardado como um número pequeno, não como texto.

## 5. Uniões

Uma união reúne objetos distinguidos por um campo, chamado **marca**. Cada caso é uma interface ou um objeto descrito ali mesmo.

- Uma interface pode ser caso de várias uniões.
- A marca é um campo `readonly` cujo tipo é um texto literal, como `readonly kind: "circle"`. Precisa haver exatamente um campo assim, com o mesmo nome em todos os casos e texto diferente em cada um. Senão, `T0314`.
- Um campo com texto literal como tipo só é aceito com `readonly`; senão, `T0314`. Seu único valor é aquele texto.
- Um caso não pode ser `null`, um escalar, um `string` nem outra união: `T0314`. Um tipo `Shape | null` é escrito onde a união é usada.
- Um valor de uma interface que é caso de `Shape` pode ser usado onde se espera `Shape`. É o mesmo objeto, sem cópia. Não alcança elementos: um `Circle[]` não serve como `Shape[]`.
- Um objeto literal onde se espera uma união escolhe o caso pela marca, que precisa ser um texto literal. Sem ela, `T0312`. Depois valem as regras de objetos de Types-1 para aquele caso.
- `===` compara se são o mesmo objeto.

### Casos possíveis

O compilador acompanha quais casos uma variável ainda pode ter. Isso amplia os **fatos** de `null` do Types-1: um fato passa a ser o conjunto de casos possíveis de uma variável local ou parâmetro, e `null` é um deles.

1. `x.kind === "a"` verdadeiro deixa só o caso `a`; falso, retira o caso `a`. `!==` é o contrário. Em um tipo de literais, `x === "a"` faz o mesmo com os valores.
2. As regras 2, 3 e 6 de Types-1 valem sem mudança. Em lugar da 4: declarar `x` com um valor inicial, ou atribuir a `x`, deixa só os casos possíveis daquele valor. Um objeto ou texto literal tem um só caso; uma variável, os que ela tem naquele ponto; um valor de uma interface, o dela; qualquer outra expressão, todos os do seu tipo.
3. Onde caminhos se juntam, somam-se os casos possíveis de cada um. Isso inclui os dois caminhos de `A && B` falso e de `A || B` verdadeiro.
4. Em `switch (x.kind)` ou `switch (x)`, cada grupo deixa só os casos dele.
5. Restando um só caso, `x` tem o tipo daquele caso, e pode ser usado como a interface dele.

Como a marca nunca muda, o fato sobre `x` vale até `x` ser atribuída, mesmo que o objeto seja alterado. Campos e elementos continuam sem fatos: `switch (node.left.kind)` é aceito, mas não permite ler `node.left.value`. Guarde o valor em uma `const`.

- `x.campo` é aceito se **todos** os casos possíveis têm o campo com o mesmo tipo. Escrever nele exige que não seja `readonly` em nenhum. Se só alguns casos o têm, ou se os tipos diferem, `T0320`; se nenhum tem, `T0311`.
- O tipo de `x.kind` é o dos textos ainda possíveis. Ele serve como `string`, em `switch` e em comparações. Guardá-lo em uma variável não cria ligação com `x`.
- Comparar a marca com um caso que já não é possível é `T0315`. Com um texto que não é de nenhum caso, `T0302`.

### `switch` exaustivo

Quando o valor é uma marca ou um tipo de literais:

- Cada caso possível aparece uma vez. Se falta um, `T0316`; se um já não é possível, `T0315`; repetido, `T0313`.
- O último grupo precisa ter instruções; senão, `T0506`. Para não fazer nada, escreva `break;`.
- `default` é `T0509`. Assim, um caso novo na união faz o compilador apontar cada lugar que precisa tratá-lo.
- Se todos os grupos saem da função ou do laço, o `switch` conta como caminho que não continua.

O `switch` sobre inteiros e `string` continua como em Types-1, com `default`.

## 6. Funções como valores

### Tipo

`(path: string) => string throws ReadFailed uses fs.read` é o tipo de uma função. Os nomes dos parâmetros são obrigatórios e não fazem parte do tipo; `ref` faz.

- Sem `throws`, o tipo diz que a função não lança. Sem `uses`, que não tem efeitos. No tipo nada é deduzido: ele é o contrato.
- Uma função com **menos** erros ou efeitos serve onde se espera uma com mais. O resto do tipo precisa ser igual.
- Parâmetros e retorno não podem ser `own T[]`, `ref T[]` nem `ref readonly T[]`: `T0302`. `ref nome: T`, de objetos gerenciados, pode.
- Funções não têm `===`. Um `F | null` pode ser comparado com `null`.

### De onde vêm

| Origem | Regra |
| --- | --- |
| Função do programa: `paths.map(load)` | Aceita, exceto as genéricas, as `raw` e as que têm `own T[]`, `ref T[]` ou `ref readonly T[]` |
| Função predefinida: `paths.map(readText)` | Só `readText`, `readAll`, `readLine` e `args` |
| Literal: `(x) => x + 1` | Aceito em qualquer expressão |

Uma função do programa usada como valor tem no tipo os erros e efeitos que declara ou, se não declara, os deduzidos do corpo. Eles nunca somem: `paths.map(readFirst)` exige `try` se `readFirst` lança.

Outros nomes, como `print`, `parse`, `u32` e os métodos, não são valores: `T0302`. Escreva `(x) => print(x)`.

Uma função do programa, predefinida ou literal pode ter **menos parâmetros** do que o contexto espera; os que sobram são ignorados. Um valor guardado em variável precisa ter o número exato; senão, é `T0302`, com um `fix` que troca `trim` por `(x) => trim(x)`.

### Literais de função

- O tipo de um parâmetro vem do contexto ou é escrito. Se faltar, `T0304`. Escrito, precisa ser igual ao do contexto.
- O retorno é o escrito, o do contexto ou o deduzido do corpo, nesta ordem. Com bloco e sem nenhum dos dois primeiros, todos os `return` têm o mesmo tipo do primeiro. `(x) => { }` é `void`. Para devolver um objeto, use parênteses: `() => ({ x: 1 })`.
- Se o contexto espera `void`, um corpo de expressão precisa ser uma chamada, e o resultado dela é ignorado.
- Erros e efeitos são sempre deduzidos do corpo. Eles contam quando a função é **chamada**, não quando é criada. Por isso um `try` dentro do literal sobe para quem o chama, não para o bloco `try` em volta.
- As contas dentro de um literal não são de um `checked` em volta dele, porque o literal pode ser chamado depois. Para ninguém supor o contrário, uma conta que pode falhar em um literal escrito dentro de `checked` precisa do seu próprio `checked` no literal; senão, `T0510`. Quem quer o defeito comum cria o literal antes, em uma `const`.
- `return` sai do literal. `break` e `continue` não saem dele: `T0308`.
- O nome de uma `const` não existe no próprio valor inicial, então um literal não pode chamar a si mesmo. Use uma `function`.

### Variáveis de fora

Um literal usa as variáveis em volta, não cópias. Uma alteração feita de um lado é vista do outro, mesmo depois de a função que as declarou terminar.

- Em `for (const x of ...)`, cada volta tem a sua variável. Em `for (let i ...; ...; ...)`, também: antes da atualização, o valor passa para uma variável nova, como no JavaScript.
- Uma variável ou parâmetro `own T[]`, `ref T[]` ou `ref readonly T[]` não pode ser usado em um literal que está dentro da função dele: `T0419`. O literal pode ser chamado depois do `free`, então nem ler é permitido. Um literal pode declarar os seus.
- Um parâmetro só de leitura continua só de leitura dentro do literal. Um parâmetro `ref nome: T` pode ser alterado por ele, inclusive depois que a chamada terminou, se o literal foi guardado.
- **Fatos:** se uma variável é usada em um literal e atribuída em qualquer ponto depois da declaração, ela não tem fatos, nem dentro nem fora do literal. Nas demais, os fatos do ponto em que o literal foi criado valem dentro dele.

### O que um literal altera

A marca `ref` mostra o que uma chamada altera pelos argumentos, mas não o que uma função altera em variáveis que capturou. `signatures` mostra isso. Cada literal que altera variáveis de fora ganha uma linha, com o tipo completo, a função em que está e as variáveis em ordem alfabética:

```
report.ty:12:17: (line: string) => void // in main, alters: lines, total
```

- Uma variável entra na lista se o literal a atribui, ou se faz com ela o que, em um parâmetro, exigiria `ref`: escrever em um campo ou elemento, chamar um método que altera, ou passá-la com `ref`.
- Um literal dentro de outro conta também para o de fora, se a variável é de fora dos dois.
- Chamar uma função guardada em uma variável não conta. O que ela altera aparece na linha do literal que a criou.
- Com `--json`, a linha tem `"function"` com o nome da função em que o literal está, `"literal": true` e `"alters"`, a lista de nomes. As linhas seguem a ordem do arquivo.

O tipo da função não mostra essas alterações. Seria possível, com um efeito em `uses` que `F extends Effect` repassaria. Dois motivos pesam contra:

- Quem recebe a função não conhece os nomes capturados. O tipo só poderia dizer "altera algo", sem dizer o quê.
- A marca apareceria em muito código comum, como todo `forEach` que soma em uma variável, e perderia o valor de aviso.

Onde não basta avisar, o compilador recusa: no Types-5, `spawn` e `region` só aceitam um literal escrito ali ou uma função do programa, porque assim ele vê tudo o que é capturado.

### Chamada

- `f(x)` e `o.f(x)`, com `f` um campo, seguem as regras de qualquer chamada: `try` se o tipo lança, e `ref` onde o tipo pede.
- Um literal que não usa variáveis de fora não aloca memória.

## 7. Genéricos

```ts
interface Pair<A, B> {
  readonly first: A;
  readonly second: B;
}

type Result<T> = { readonly kind: "ok"; readonly value: T } | { readonly kind: "failed"; readonly reason: string };

function largest<T extends Ordered>(list: readonly T[]): T | null {
  let best: T | null = null;
  for (const item of list) {
    if (best === null || item > best) best = item;
  }
  return best;
}
```

- Funções, interfaces e `type` podem ter parâmetros de tipo. `main`, funções `raw`, erros e literais de função, não.
- Um argumento de tipo é um escalar, `string`, tipo de literais, interface, união, vetor, `Map`, `Set` ou tipo de função, ou um deles com `| null`, se o parâmetro [aceitar](#null-como-argumento-de-tipo). `own`, `ref` e `void` são `T0302`.
- Em um tipo, todos os argumentos são escritos: `Pair<string, u32>`. O número errado é `T0305`.
- `Pair<A, B>` e `Pair<C, D>` só são o mesmo tipo se os argumentos são iguais.
- O compilador gera código próprio para cada combinação de argumentos. Não há custo de chamada indireta nem de conversão, e o preço é um binário maior.
- O corpo é verificado uma vez, só com o que os limites garantem. Uma função genérica aceita não falha ao ser usada com argumentos que cumprem os limites, com uma exceção: a do item seguinte.
- Se as combinações levam a um tipo com mais de 64 níveis, como em `f<T>` que chama `f<T[]>`, `T0318`.

### Limites

Um `T` sem limite só pode ser atribuído, passado, guardado e devolvido. `T extends L` permite mais:

| Limite | Aceita | Permite |
| --- | --- | --- |
| `Equal` | Números, `boolean`, `string`, literais, objetos, uniões, vetores, `Map` e `Set` | `===`, `!==`, `indexOf`, `includes` |
| `Key` | Números, `boolean`, `string` e literais | O mesmo de `Equal`, e ser chave de `Map` e `Set` |
| `Ordered` | Números e `string` | O mesmo de `Key`, `<`, `<=`, `>`, `>=`, `compare` e `sort()` |
| `Numeric` | Números | O mesmo de `Ordered`, `+`, `-`, `*`, `/`, `${}`, literais de 0 a 127 sem ponto, a conversão de `T` para qualquer tipo numérico, como `i64(x)`, e a de qualquer número para `T`, como `T(n)` |
| `Nullable` | Qualquer argumento, com ou sem `\| null` | O mesmo que sem limite |
| Campos escritos ali: `T extends { id: u32 }` | Interfaces, casos e uniões com **pelo menos** aqueles campos, dos mesmos tipos | Ler esses campos, e escrever nos que não são `readonly` no limite |

- Um argumento que não cumpre o limite é `T0319`. Com `| null`, só `Nullable` é cumprido.
- Um campo que não é `readonly` no limite também não pode ser no argumento.
- `ref x: T` só é aceito se o limite são campos escritos ali, porque só então todo argumento é um objeto. Senão, `T0302` na declaração. `ref list: T[]` é sempre aceito.
- Usar uma operação que o limite não permite é `T0302`; um campo, `T0311`.
- Com `Numeric`, uma conta segue o tipo real: inteiros têm defeitos, `f64` não. Dentro de `checked`, os erros são os que algum tipo numérico causaria: as contas lançam `Overflow`, a divisão também `DivisionByZero`, e uma conversão de `T` para inteiro ou de um número para `T`, `OutOfRange`. É preciso tratá-los mesmo que, com `f64`, as contas nunca falhem. `-` unário e `%` não são permitidos.
- Depois de `extends`, em um parâmetro de tipo, `Equal`, `Key`, `Ordered`, `Numeric`, `Nullable`, `Error` e `Effect` são sempre os predefinidos, mesmo que o programa tenha um tipo com o mesmo nome. Fora dali, os nomes são do programa. Qualquer outro nome depois de `extends` é `T0302`.
- Uma interface não serve como limite: `T extends Meters` aceitaria `Seconds`, com os mesmos campos, embora tipos sejam identificados pelo nome. Escreva os campos.

### `null` como argumento de tipo

Um parâmetro de tipo não aceita um argumento que admite `null`, como `u32 | null`: é `T0319`. Se aceitasse, em uma função que devolve `T | null`, o `null` de "não há" e o `null` guardado seriam o mesmo, e `list.pop()!` poderia causar `D0006` com a lista cheia.

- Quem só guarda e devolve valores pode aceitar, com `T extends Nullable`, como em `interface Pair<A extends Nullable, B extends Nullable>`.
- Com esse limite, `T | null`, `x?: T` e os métodos que devolvem `T | null`, como `pop`, `shift` e `find`, são `T0302` no corpo. Assim os dois `null` nunca se misturam.
- Quem precisa distinguir ausência de `null` usa uma união.
- O valor de um `Map` também não admite `null`: `Map<string, u32 | null>` é `T0319`. Vetores continuam como em Types-1, onde `(u32 | null)[]` é aceito e quem o escreve vê o `null`.
- O tipo que `map` cria e o que `reduce` acumula podem admitir `null`.

### Erros e efeitos repassados

Uma função que recebe outra pode repassar o que ela lança e usa:

```ts
function twice<E extends Error, F extends Effect>(action: () => void throws E uses F): void throws E uses F {
  try action();
  try action();
}
```

- `E extends Error` representa uma lista de erros, talvez vazia, e só pode aparecer em `throws`. `F extends Effect` representa uma lista de efeitos e só pode aparecer em `uses`. Fora daí, `T0302`.
- São sempre deduzidos das funções recebidas, nunca escritos na chamada. Cada um é a soma das listas de todos os argumentos cujo tipo o cita, sem repetir. Em `throws E | NotFound`, `NotFound` não entra em `E`. Se nenhum argumento traz uma lista, ela é vazia.
- Dentro da função, uma chamada com `throws E` exige `try`. Ela não pode estar em um bloco `try`, porque o `catch` não teria como listar os erros: `T0504`. Por isso ainda não dá para escrever, como genéricas, uma função que tenta de novo ou que troca qualquer erro por `null`. É um limite conhecido, e aceitar isso depois não quebra nenhum programa.
- Para quem chama, a lista é a real: `twice(() => print("oi"))` não lança, e pôr `try` antes dela é `T0503`.

### Dedução na chamada

Em `f(...)` sem os argumentos de tipo, eles são deduzidos nesta ordem:

1. Dos argumentos cujo tipo não depende de contexto, da esquerda para a direita. O primeiro que determina um parâmetro de tipo o fixa.
2. Do tipo esperado do resultado, para os que faltam. Se o retorno é um parâmetro de tipo sozinho, sem o `| null` do contexto.
3. Dos demais argumentos (literais numéricos, `null`, `[]`, objetos e literais de função), da esquerda para a direita, cada um com o contexto já conhecido. O corpo de um literal de função dá o tipo do retorno.

Quando o parâmetro é uma união genérica, como `Maybe<T>` em `type Maybe<T> = Full<T> | Empty`:

- Um argumento do tipo da união determina todos os parâmetros dela.
- Um argumento do tipo de um caso determina só os parâmetros que esse caso cita. `Full<u32>` fixa `T` em `u32`. `Empty` não fixa nenhum, e os que faltam vêm dos outros argumentos e dos passos seguintes.
- Um caso escrito dentro da própria união, como `{ readonly kind: "none" }` em `type Result<T> = Ok<T> | { readonly kind: "none" }`, só existe nela, então determina todos.
- Uma variável onde só um caso é possível [tem o tipo desse caso](#casos-possíveis), também aqui. O tipo com que ela foi declarada só entra depois do passo 2, para os parâmetros que nada disse. Com `const m: Maybe<u32> = empty`, `f(m)` fixa `T` em `u32`, e `const r: Maybe<i32> = g(m)`, em `i32`. Se ela foi declarada com outra união, valem os casos que as duas têm: `Option<u32>`, onde só `Full<u32>` é possível, serve para `Maybe<T>`. A partir da 0.3.1, se dois desses casos dizem tipos diferentes para um parâmetro, nenhum deles conta: a ordem dos casos na declaração nunca muda a resposta.
- Só contam a chamada e os tipos do que aparece nela. Um tipo escrito em outro lugar do programa nunca muda a resposta.

Assim, `f(empty)`, com `empty: Empty` e nada mais que diga o `T`, é `T0317`. A saída é `f<u32>(empty)`. E em `const r: Shape[] = h(empty, circle)`, com `h<T>(m: Maybe<T>, d: T): T[]` e `circle: Circle`, o passo 1 fixa `T` em `Circle` antes de olhar o tipo esperado. Como `Circle[]` não serve onde se pede `Shape[]`, é `T0302`, e a saída é `h<Shape>(empty, circle)`.

**Limites da dedução.** Estas chamadas são recusadas, e escrever o tipo resolve as cinco primeiras:

- `[full, empty]` para um parâmetro `readonly Maybe<T>[]`: o primeiro elemento dá o tipo do vetor;
- um literal de função que devolve casos diferentes, para um parâmetro `() => Maybe<T>`;
- um objeto escrito na chamada, sozinho ou em um vetor, para um parâmetro `T` ou `T[]`: ele não tem tipo próprio, então `first([{ value: 1 }])` pede `first<Box>(...)`;
- uma variável com só um caso possível, dentro de um objeto ou de um `? :`, como em `k({ m: m })` e `f(c ? m : m)`: o tipo com que ela foi declarada só entra se ela é o argumento inteiro;
- um parâmetro citado só no limite de outro, como `U` em `T extends { readonly value: U }`;
- `const x: u32 | null = id(null)`, com `id<T>(x: T): T`: `T` é `u32`, que não aceita `null`.

Depois disso, cada argumento é verificado normalmente. Se faltar algum parâmetro de tipo, `T0317`. Ou todos são escritos na chamada, ou nenhum, sem contar os de erro e efeito.

Uma função genérica não pode ser usada como valor: `T0317`. Escreva `(x) => first(x)`.

## 8. `Map` e `Set`

- `new Map<K, V>()` e `new Set<K>()` criam uma coleção vazia. `new Set<K>(list)` começa com os elementos de um `readonly K[]`. Os argumentos de tipo podem ser omitidos quando o contexto os dá; em `new Set(list)`, também a lista.
- `K` precisa cumprir `Key`; senão, `T0319`.
- Duas chaves são iguais se `===` diz que são, exceto `NaN`, que aqui é igual a si mesmo. `-0` é guardado como `0`.
- `===` entre coleções compara se são a mesma.
- `readonly Map<K, V>` e `readonly Set<K>` são a mesma coleção, vista por quem só pode ler, com as regras de `readonly T[]`.

| `Map` | Resultado | Significado |
| --- | --- | --- |
| `size` | `usize` | Quantas chaves há. Só para ler |
| `get(k)` | `V \| null` | O valor, ou `null` se a chave não existe |
| `has(k)` | `boolean` | Se a chave existe |
| `set(k, v)` | `Map<K, V>` | Cria ou troca o valor. Devolve a mesma coleção |
| `delete(k)` | `boolean` | Retira a chave e diz se ela existia |
| `clear()` | `void` | Retira tudo |
| `keys()`, `values()` | `K[]`, `V[]` | Vetores novos, na ordem da coleção |

| `Set` | Resultado | Significado |
| --- | --- | --- |
| `size`, `has(k)`, `delete(k)`, `clear()` | | Como em `Map` |
| `add(k)` | `Set<K>` | Acrescenta, se ainda não existe. Devolve a mesma coleção |
| `values()` | `K[]` | Vetor novo, na ordem da coleção |

- **Ordem:** a de inserção. Trocar o valor de uma chave não muda o lugar dela. Retirar e pôr de novo a leva para o fim.
- **Percorrer:** `for (const [k, v] of map)` e `for (const k of set)`. Se a coleção muda no meio, uma chave acrescentada ainda é visitada, e uma retirada antes da vez não é, como no JavaScript. `[k, v]` só existe nesse `for`, e só com `Map`; senão, `T0302`.
- **Alteram a coleção:** `set`, `add`, `delete` e `clear`. Em uma coleção só de leitura, são `T0203`.
- **Chaves escolhidas por um atacante:** a posição de uma chave depende de um segredo sorteado quando o processo começa. Assim, dados de fora não conseguem fazer todas caírem no mesmo lugar e travar o programa. O segredo não muda nenhum resultado, então não exige efeito.

## 9. Vetores

`T` é o tipo do elemento. `i` é o índice, `usize`, e pode ser omitido na função.

| Método | Resultado | Significado |
| --- | --- | --- |
| `map(f)`, com `f: (x: T, i: usize) => U` | `U[]` | O resultado de `f` para cada elemento |
| `filter(f)`, com `f: (x: T, i: usize) => boolean` | `T[]` | Os elementos em que `f` é verdadeiro |
| `find(f)`, `findIndex(f)` | `T \| null`, `usize \| null` | O primeiro em que `f` é verdadeiro |
| `some(f)`, `every(f)` | `boolean` | Se `f` é verdadeiro para algum, ou para todos. Param assim que sabem |
| `forEach(f)`, com `f: (x: T, i: usize) => void` | `void` | Chama `f` para cada elemento |
| `reduce(f, start)`, com `f: (total: A, x: T, i: usize) => A` | `A` | Acumula a partir de `start`, que é obrigatório |
| `sort(f)`, com `f: (a: T, b: T) => N` | `T[]` | Ordena no lugar. `N` é um inteiro com sinal ou `f64`: negativo põe `a` antes, e zero ou `NaN` mantém a ordem. Se nada define `N`, é `i32`, como em `a.age < b.age ? -1 : 1` |
| `shift()` | `T \| null` | Retira e devolve o primeiro, com as regras de `pop` |
| `splice(i, n)` | `T[]` | Retira até `n` elementos a partir de `i` e os devolve. Limites grandes demais são cortados, como em `slice` |

- `indexOf` e `includes` passam a aceitar qualquer elemento que cumpra `Equal`.
- `sort()`, `shift` e `splice` alteram o vetor e seguem as regras de `push`. As duas formas de `sort` são estáveis.
- O método lança o que `f` lança e tem os efeitos dela. `try` vai antes do método: `try paths.map(readText)`.
- Se `f` altera o vetor percorrido, valem as regras de `for...of`: o índice é comparado com o tamanho atual antes de cada chamada.
- `sort(f)` ordena uma cópia e, no fim, troca todo o conteúdo do vetor por ela. Se `f` lança, o vetor não muda. Se `f` se contradiz, o resultado tem os mesmos elementos em alguma ordem, sem defeito.
- Em `reduce`, `total` é um parâmetro só de leitura, então não serve para acumular em um `Map` ou vetor. Para agrupar, use um `for`:

```ts
const byCity = new Map<string, Person[]>();
for (const person of people) {
  const group = byCity.get(person.city);
  if (group === null) byCity.set(person.city, [person]);
  else group.push(person);
}
```

- `compare(a, b)` é uma função predefinida, para dois valores do mesmo tipo `Ordered`. Devolve `-1`, `0` ou `1`, como `i32`, na ordem de `sort()`. Em inteiros sem sinal, `a - b` causaria `D0002`: use `people.sort((a, b) => compare(a.age, b.age))`.

### Texto

`s.startsWith(t, i)` diz se `t` aparece exatamente na posição `i`, sem criar outro texto. `i` é opcional e vale 0. Se `t` não cabe a partir de `i`, é `false`. Serve para comparar um trecho sem usar `slice`.

## 10. Erros com campos

- `class NotFound extends Error { readonly path: string; }` declara um erro com campos, todos `readonly`. Ele é lançado com `throw new NotFound({ path })`, pelas regras de um objeto literal. Um erro sem campos continua `new Nome()`.
- Um campo não pode se chamar `kind`: `T0202`. Os erros predefinidos não têm campos, e declarar um deles com campos também é `T0202`.
- No `catch`, `e` se comporta como uma união dos erros possíveis, com a marca `kind`. Dentro de um `case`, `e.path` segue as regras de campos das uniões.
- O `switch` do `catch` mantém os códigos de Types-0: um erro que falta é `T0504`, não `T0316`.
- `throw e;`, dentro de um `case`, lança de novo o mesmo erro, com os casos possíveis ali. Fora de um `catch`, ou com outro nome, é `T0302`.
- `e` não pode ser usada de outra forma: `T0302`.
- Dentro do `catch`, `e` esconde uma variável de fora com o mesmo nome, que em Types-1 continuava visível. Usá-la ali é `T0302`. Se ela tem um campo `kind`, `e.kind` dentro de um `case` é `T0202`, no `e`, com a declaração de fora em `related`: em Types-1, o valor seria o da outra variável. A saída é outro nome no `catch`. O `switch (e.kind)` do próprio `catch` não muda, e o `e` de um `catch` de fora não conta como essa variável.

## 11. Conveniências

### `?.`

`a?.b`, `a?.[i]` e `a?.f(x)` valem `null` se `a` é `null`. Nesse caso, o resto da cadeia, inclusive argumentos, não é avaliado: `a?.b.c` é `null` por inteiro. Senão, o resultado é o normal, com o tipo `T | null`.

- `a` precisa admitir `null`; senão, `T0302`. Atribuir a `a?.b` é `T0102`. `?.` não cria fatos.
- Se a cadeia termina em `void`, ela só pode ser uma instrução.

### Espalhar

- `[...a, x, ...b]` cria um vetor com os elementos de `a`, `x` e os de `b`. Depois de `...` vem um `T[]` ou `readonly T[]`.
- `{ ...p, age: 3 }` cria um objeto com os campos de `p`, trocando os escritos depois. Só há um `...`, no começo, e `p` tem o mesmo tipo do objeto criado. Sem contexto, vale o tipo de `p`. Em uma união, `p` precisa ter um só caso possível, e a marca não pode ser trocada: `T0203`. Um campo `readonly` pode, porque o objeto é novo.
- As cópias não alcançam o que está dentro dos campos e elementos.

### Desestruturar

`const { name, age: years } = person;` declara uma variável por campo, com o tipo dele. `person` é avaliado uma vez. Vale também com `let`. Não há valores padrão, níveis internos nem `...`.

### Campos opcionais

`note?: T` é um campo do tipo `T | null` que pode faltar em um objeto literal; nesse caso, vale `null`. O tipo escrito não pode já admitir `null`: `T0302`. Uma marca não pode ser opcional.

## 12. Só de leitura

As regras de Types-1 sobre quem pode alterar um parâmetro alcançam o que é novo:

- O parâmetro de um literal de função é só de leitura, a não ser que tenha `ref` no literal e no tipo.
- Uma variável capturada tem os mesmos níveis dentro e fora do literal, contando o que ela recebe nos dois lugares.
- Os [níveis](types-1.md#quem-pode-alterar-um-parâmetro) dos valores novos são:

| Valor | Níveis |
| --- | --- |
| `x.get(k)`, `x.find(f)`, `x.shift()`, `x?.campo`, `x?.[i]`, uma variável de `const { campo } = x`, e `k` e `v` de `for (const [k, v] of x)` | Um a menos que `x`, e no mínimo 0 |
| `x.filter(f)`, `x.splice(i, n)`, `x.values()`, `[...x]` e `{ ...x }` | Os de `x`, e no mínimo 1. Com outros valores no literal, o menor entre isso e um a mais que cada um deles |
| `x.sort(f)`, `x.set(k, v)` e `x.add(k)` | Os de `x` |
| `x.map(f)`, `x.reduce(f, start)` e a chamada de um valor de função | Sem limite, como o resultado de uma função do programa |
| `e` de um `catch` | O menor entre os objetos lançados com `throw` no bloco `try` desse `catch`, fora de literais de função e de blocos `try` internos. O que vem de uma chamada não tem limite, como o resultado de uma função do programa |

- `x.set(k, v)` guarda `v` em `x`, como `push`.
- `new Bad({ list })` tem os níveis de um objeto literal, e `throw e;` tem os de `e`. Um `throw` dentro de um `catch` interno conta para o `try` de fora.
- Ao calcular os tipos que se alcançam a partir de um parâmetro, uma união alcança todos os seus casos, e uma coleção alcança os seus valores. Um caso **não** alcança as uniões que o contêm. Em vez disso, alterar um valor de tipo união, com ou sem `| null`, conta como alterar um objeto de qualquer um dos casos ainda possíveis ali: é `T0203` se algum deles se alcança. Assim, declarar uma união em outro lugar nunca muda o resultado.
- Por isso `map.get("ana")` de um parâmetro só de leitura não pode ser alterado, e `people.filter(isAdult)` pode crescer, mas as pessoas dentro dele, não.

## 13. Códigos

| Código | Nome | Quando |
| --- | --- | --- |
| `T0314` | `invalid_union` | União sem uma marca única, ou com um caso não aceito |
| `T0315` | `impossible_case` | Caso que já não é possível naquele ponto |
| `T0316` | `missing_case` | `switch` exaustivo sem um dos casos |
| `T0317` | `cannot_infer` | Argumento de tipo que não pode ser deduzido |
| `T0318` | `infinite_type` | Tipo que contém a si mesmo sem fim |
| `T0319` | `limit_not_met` | Argumento de tipo que não cumpre o limite |
| `T0320` | `field_not_in_all_cases` | Campo que falta ou difere em algum caso possível |
| `T0419` | `invalid_capture` | `own` ou empréstimo usado em um literal de função |
| `T0509` | `unneeded_default` | `default` em um `switch` exaustivo |
| `T0510` | `unchecked_in_literal` | Conta que pode falhar em um literal de função dentro de `checked`, sem `checked` próprio |

- As posições são: em `T0314`, o caso ou campo que quebra a regra, ou o nome da união, se falta a marca; em `T0315`, o texto literal; em `T0316`, o `switch`; em `T0317`, o nome da função; em `T0318`, o nome do tipo ou da função; em `T0319`, o argumento de tipo, ou o nome da função, se foi deduzido; em `T0320`, o campo; em `T0419`, a variável; em `T0509`, o `default`; em `T0510`, a mesma que a conta tem em um defeito.
- As mensagens informam: em `T0315`, os casos ainda possíveis; em `T0316`, os que faltam; em `T0319`, o tipo, o limite e o que falta; em `T0320`, os casos sem o campo.
- `signatures` mostra as funções genéricas uma vez, com os parâmetros de tipo. Dos literais de função, mostra os que [alteram variáveis de fora](#o-que-um-literal-altera).

## 14. Exemplos recusados

`Token` é `{ readonly kind: "number"; value: f64 } | { readonly kind: "plus" }`, e `Color` é `"red" | "blue"`.

| Trecho | Código |
| --- | --- |
| `print(token.value);`, sem testar `kind` | `T0320` |
| `switch (token.kind) { case "plus": return; }` | `T0316` |
| `switch (token.kind) { case "plus": return; default: return; }` | `T0509` |
| `if (token.kind === "minus") { ... }` | `T0302` |
| `if (token.kind === "plus") { if (token.kind === "number") { ... } }` | `T0315` |
| `const t: Token = { value: 1 };` | `T0312` |
| `const t: Token = { kind: "plus" }; switch (t.kind) { case "plus": return; case "number": return; }` | `T0315` |
| `type Bad = Circle \| u32;` | `T0314` |
| `const c: Color = "green";` | `T0302` |
| `const c: Color = readName();`, com `readName(): string` | `T0302` |
| `const f = (x) => x;` | `T0304` |
| `const f = (n: u32): u32 => f(n);` | `T0201` |
| `names.forEach(print);` | `T0302` |
| `const texts = paths.map(readText);` | `T0501` |
| `const f: () => void = () => { try writeText("a", "b"); };` | `T0302` |
| `const b = try alloc<u8>(1); const f = () => b.length;` | `T0419` |
| `function first(b: ref readonly u8[]): () => u8 { return () => b[0]; }` | `T0419` |
| `const f: (b: ref readonly u8[]) => u8 = (b) => b[0];` | `T0302` |
| `both(a < b, c > (d))`, com números | `T0302` |
| `function set<T>(ref x: T): void { }` | `T0302` |
| `let x: Person \| null = ana; const f = () => { x = null; }; if (x !== null) { print(x.name); }` | `T0310` |
| `function same<T>(a: T, b: T): boolean { return a === b; }` | `T0302` |
| `largest([ana, bia])` | `T0319` |
| `largest([1, null])`, com contexto `u32 \| null` | `T0302` |
| `largest(list)`, com `list: (u32 \| null)[]` | `T0319` |
| `new Map<string, u32 \| null>()` | `T0319` |
| `function last<T extends Nullable>(list: T[]): T \| null { ... }` | `T0302` |
| `function show<T extends Person>(x: T): void { }` | `T0302` |
| `function f(m: Map<string, Person>): void { const p = m.get("ana"); if (p !== null) p.age = 0; }` | `T0203` |
| `function f(people: Person[]): void { people.filter((p) => p.age > 9)[0].age = 0; }` | `T0203` |
| `new Map<Person, u32>()` | `T0319` |
| `const m = new Map();` | `T0317` |
| `function deep<T>(x: T): void { deep([x]); }`, se usada | `T0318` |
| `print(map.get("a") + 1);` | `T0310` |
| `function f(m: Map<string, u32>): void { m.set("a", 1); }` | `T0203` |
| `ages.sort((a, b) => a - b);`, com `ages: u8[]` | `T0302` |
| `throw new NotFound();`, com o campo `path` | `T0312` |
| `const q: Person = { age: 3, ...p };` | `T0102` |
| `person?.name`, com `person: Person` | `T0302` |
| `try checked(s.map((x) => x + 1))`, com `s: u8[]` | `T0510` |
| `try checked(s.map((x) => try checked(x + 1)))` | `T0508` |

## 15. Fora de Types-2

Módulos, classes, métodos em interfaces, `unknown`, uniões sem marca, literais numéricos como tipo, tuplas, valores padrão de parâmetros, `function` dentro de função, `Map` com objetos como chave, `struct` e `async`. A etapa de cada um, quando há, está no [plano](plano.md).

## 16. Pronto quando

Estas metas foram fixadas antes da implementação e, a partir daí, só podem ficar mais exigentes.

Tudo no Linux e no Windows (Wine), com a validação do repositório:

1. **Compatibilidade:** todos os testes de Types-0 e Types-1 passam sem alteração, e o compilador continua compilando a si mesmo com bytes idênticos. A exceção são doze recusas antigas. Cinco passam a ser aceitas, porque o Types-2 aceita o recurso: `if` sem chaves, campo opcional, `[...a]`, `?.` e `indexOf` em vetor de vetores. Sete mantêm código e posição e mudam só o texto da mensagem: `readonly` sem vetor, `switch` de `f64`, `switch` de `boolean`, as duas de instrução solta no arquivo e as duas de `for...of` sobre `string` e sobre `own`. Cada uma das cinco ganha um teste que confere o resultado ao rodar.
2. **Cobertura:** cada linha das tabelas de métodos, limites e códigos, e cada linha da seção 14, tem ao menos um teste que a aceita ou recusa, com a posição. Todos os exemplos deste documento são compilados como testes, e o da seção 1 dá a saída escrita. `signatures` tem testes para cada forma de alterar uma variável capturada.
3. **Coletor:** todos os programas de teste dão a mesma saída com `TYPES_GC_STRESS=1`, inclusive com funções guardadas que alteram variáveis capturadas.
4. **Coleções:** um milhão de sequências sorteadas de operações em `Map` e `Set`, inclusive alterando durante o `for`, dão o mesmo resultado que no Node. A posição de toda chave vem de uma função de hash com segredo já conhecida e estudada, como a SipHash, que passa nos vetores de teste publicados por seus autores. Inserir um milhão de chaves `string` feitas para colidir em uma tabela sem segredo leva até 2 vezes o tempo de um milhão de chaves sorteadas do mesmo tamanho.
5. **Genéricos:** em 100 funções genéricas de teste, o número de instruções executadas, contado no Linux, é igual ao da versão escrita à mão para um tipo, com até 3% de diferença. Instruções não têm o ruído do tempo.
6. **Sorteio:** `fuzz.ts` passa a gerar uniões, funções, genéricos e coleções, com pelo menos mil programas por validação e nenhum resultado diferente do esperado.
7. **Uso real:** cinco programas novos em `tests/programs/`, com referências em C e TypeScript: compressão LZW com `Map`, solucionador SAT, coloração de grafos com `map`, `filter` e `reduce`, índice espacial genérico e um gerador de tabelas para analisadores sintáticos, com até 600 linhas de Types, conferido em 200 gramáticas. Nenhum deles é tarefa do [teste de agentes](teste-de-agentes.md).
8. **Desempenho:** nesses cinco, no Linux, a média geométrica do tempo não é maior que a do Node, com entradas em que o Node leva pelo menos 1 segundo. Assim, a partida dele não favorece Types. No Wine, o Node não é medido.
9. **O compilador usa o Types-2:** ele deixa de guardar o programa em um vetor `u64[]` com posições fixas e passa a usar interfaces, uniões e `Map`, com os mesmos resultados. O tempo para compilar a si mesmo não passa de 1,5 vez o anterior. É a última mudança da etapa, compilada pela versão que cumpre os itens 1 a 8.

O item 9 fica em um PR próprio, porque precisa ser compilado por uma versão já registrada com os itens 1 a 8. A etapa só fecha quando ele entrar.

### Diferenças aceitas

- **Critério 6:** o sorteio dos recursos novos está em `fuzz-managed.ts`, e não em `fuzz.ts`, como no Types-1. São 1.500 programas por validação. Mais 1.500, em `fuzz-passing.ts`, são de erros e efeitos que passam de uma função para outra.
- **Critério 5:** nas funções que usam `Map` ou `Set`, compara-se a média de 24 execuções, porque o segredo sorteado muda o número de buscas de um processo para outro. O limite de 3% vale também para essa média, e a maior diferença encontrada foi 1,9%. Nas outras, basta uma execução, e a diferença é zero.

### Desempenho medido

No Linux, a média geométrica dos cinco programas do item 7 é 0,60 vez o tempo do Node: 0,48 na coloração de grafos, 0,56 no índice espacial, 0,60 no gerador de tabelas, 0,61 no LZW e 0,75 no solucionador SAT. As chaves feitas para colidir levam 1,01 vez o tempo das sorteadas, e 1,07 no Wine.
