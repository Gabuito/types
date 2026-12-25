# Types-1: texto e dados

Types-1 acrescenta ao [Types-0](types-0.md) o que falta para escrever programas comuns: memória gerenciada, texto, vetores que crescem, objetos e `null`. Este documento é normativo e só diz o que muda. O que ele não menciona continua como em Types-0.

- Todo programa Types-0 válido é um programa Types-1 válido, com o mesmo resultado, salvo se usar como nome uma das três palavras que passam a ser reservadas: `interface`, `null` e `default`.
- O que não está em nenhum dos dois documentos é recusado, nunca aceito com outro significado.

> **A partir da 0.3.0,** algumas formas deste documento saem da linguagem, como `number`, `forEach`, `slice(0)` e `readText` sem `import`. A lista e a forma que fica estão em [Types-3](types-3.md#formas-que-saem), que prevalece.

## 1. Exemplo

```ts
interface Person {
  readonly name: string;
  age: u8;
}

function parsePerson(line: string): Person | null {
  const parts = line.split(",");
  if (parts.length !== 2) {
    return null;
  }
  const age = parse<u8>(parts[1].trim());
  if (age === null) {
    return null;
  }
  return { name: parts[0].trim(), age };
}

export function main(): 0 | 2 uses io.in, io.out {
  try {
    const text = try readAll();
    const people: Person[] = [];
    let ignored: u32 = 0;
    for (const line of text.split("\n")) {
      if (line === "") {
        continue;
      }
      const person = parsePerson(line);
      if (person === null) {
        ignored++;
        continue;
      }
      people.push(person);
    }
    for (const person of people) {
      print(`${person.name}: ${person.age}`);
    }
    print(`${people.length} lidas, ${ignored} ignoradas`);
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "ReadFailed":
        return 2;
    }
  }
}
```

Com a entrada `Ana, 31`, `Beto`, `Caio,999` e `Davi, 7`, uma por linha, a saída é:

```
Ana: 31
Davi: 7
2 lidas, 2 ignoradas
```

## 2. Tipos

| Tipo | Descrição |
| --- | --- |
| `string` | Sequência imutável de bytes, normalmente UTF-8. Agora também é criada em execução |
| `T[]` | Vetor gerenciado, que cresce. `T` é qualquer tipo desta tabela ou um escalar |
| `readonly T[]` | O mesmo vetor, visto por quem só pode ler |
| `Nome` | Objeto gerenciado, descrito por `interface Nome` |
| `T \| null` | Um `T` ou nada. `T` é um escalar ou um tipo desta tabela |

- `T` e `T[]` podem ser usados onde se espera, respectivamente, `T | null` e `readonly T[]`, e `T[] | null`, onde se espera `readonly T[] | null`. São as únicas conversões implícitas novas. Elas não alcançam o tipo dos elementos: um `u8[]` não serve como `(u8 | null)[]`, nem um `u8[][]` como `(readonly u8[])[]`.
- Uma `interface` é identificada pelo nome. Duas com os mesmos campos são tipos diferentes. Isso difere do TypeScript.
- `own T[]` e `ref T[]` continuam só com elementos escalares. Não podem ser campo, elemento nem ter `| null`.
- Um `T[]` não pode ser passado a um parâmetro `ref` ou `ref readonly`: outro nome do mesmo vetor poderia fazê-lo crescer durante a chamada. É `T0302`. Uma `string` pode ser passada a `ref readonly u8[]`, porque nunca muda.

### Contexto

- Um literal de texto com exatamente um byte assume `u8` onde se espera `u8`. Assim, `c === "a"`, `c >= "0"` e `c - "0"` são válidos com `c` do tipo `u8`.
- `null`, `[]` e `{ ... }` precisam de um contexto que dê o tipo. Sem ele, `T0304`.
- Um vetor literal não vazio sem contexto tem o tipo do primeiro elemento que não seja um literal numérico nem `null`. Se não houver, `T0304`.
- O valor de uma `const`, de um `let` com tipo, de um argumento, de um campo, de um elemento, de um `return` e de uma atribuição tem como contexto o tipo do destino.

## 3. Gramática

Substitui ou acrescenta estas regras. As não listadas são as de Types-0.

```ebnf
program      = { errorDecl | constDecl | interface | function | rawFunction } ;
interface    = [ "export" ] "interface" IDENT "{" { [ "readonly" ] IDENT ":" type ";" } "}" ;

type         = "own" scalar "[" "]" | "ref" [ "readonly" ] scalar "[" "]"
             | value [ "|" "null" ] ;
value        = [ "readonly" ] base { "[" "]" } ;   (* readonly exige ao menos um [ ] *)
base         = scalar | "string" | IDENT | "(" value [ "|" "null" ] ")" ;

statement    = (* as de Types-0 *) | forOf | switch ;
forOf        = "for" "(" "const" IDENT "of" expr ")" block ;
switch       = "switch" "(" expr ")" "{" { caseGroup } "default" ":" { statement } "}" ;
caseGroup    = "case" constant ":" { "case" constant ":" } { statement } ;
constant     = [ "-" ] INT | STRING ;
simple       = place assignOp expr | place ( "++" | "--" ) | [ "try" ] callExpr ;
place        = IDENT | postfix "[" expr "]" | postfix "." IDENT ;
callExpr     = call | postfix "." IDENT "(" [ args ] ")" ;

expr         = short [ "?" expr ":" expr ] ;
short        = or | bitOr "??" bitOr { "??" bitOr } ;
postfix      = primary { "[" expr "]" | "." IDENT [ "(" [ args ] ")" ] | "!" } ;
primary      = literal | "null" | IDENT | call | "(" expr ")" | array | object | template | newArray ;
array        = "[" [ expr { "," expr } [ "," ] ] "]" ;
object       = "{" [ field { "," field } [ "," ] ] "}" ;
field        = IDENT [ ":" expr ] ;
newArray     = "new" "Array" "<" type ">" "(" expr ")" "." "fill" "(" expr ")" ;
template     = "`" { texto | "${" expr "}" } "`" ;
args         = arg { "," arg } ;
arg          = "ref" place | expr ;
param        = [ "ref" ] IDENT ":" type ;
```

- `??` não se mistura com `||` ou `&&` sem parênteses, como no TypeScript.
- Uma instrução que começa com `{` é um bloco, nunca um objeto.
- Em um modelo de texto valem os escapes de Types-0, mais `` \` `` e `\$`. Uma quebra de linha no modelo vira `LF`.
- O último `readonly` vale para o vetor de fora: `readonly u8[][]` é um vetor só de leitura de vetores `u8[]`.
- `interface`, `null` e `default` passam a ser reservadas. `of` só tem significado no `for`, e `Array`, depois de `new`; os dois podem ser nomes. Um campo pode ter como nome qualquer identificador ou palavra.
- Interfaces, erros, funções e constantes globais dividem o mesmo espaço de nomes. Um nome repetido é `T0202`, e um tipo não declarado, `T0201`.

## 4. Memória gerenciada

- `string`, `T[]` e objetos ficam na memória gerenciada. Atribuir, passar ou devolver um deles copia a referência, não o conteúdo.
- Um valor existe enquanto o programa puder alcançá-lo. Quando não puder mais, inclusive em ciclos, a memória será reutilizada. O momento não é definido e o programa não consegue observá-lo. Não há destrutores.
- `free` e `own` não se aplicam a eles: `free(x)` com `x` gerenciado é `T0302`.
- Se faltar memória gerenciada, o processo termina com o código 105, depois de tentar liberar tudo o que puder. `OutOfMemory` continua valendo só para `alloc`.
- Marcar valores vivos não pode usar pilha proporcional ao tamanho da estrutura.

### Preparado para várias threads

Types-1 tem uma thread só, mas o [Types-5](plano.md#types-5-concorrência-e-rede) terá threads do sistema, cada uma com a sua área gerenciada. Um coletor feito como se só houvesse uma teria de ser refeito. Por isso, desde já:

1. **A área gerenciada é um objeto do runtime, não o processo.** Todo o estado do coletor (blocos, listas livres, limites, contadores, pilha de marcação) fica em um registro. O código gerado chega a ele por um registrador reservado ou pelo armazenamento da thread, nunca por um endereço global fixo. Esse meio também precisa conviver com a biblioteca C no mesmo processo. Por isso é o mecanismo padrão de cada sistema: no Linux, uma variável de thread do executável; no Windows, qualquer posição de `TlsAlloc`. O teste do critério 9 roda também com a biblioteca C.
2. **Uma coleta só olha para a sua área.** Ela parte da pilha e dos registradores de uma única thread e nunca precisa parar outra.
3. **Uma referência gerenciada aponta só para a própria área ou para memória que nunca muda,** como os literais de texto. O coletor reconhece um endereço de fora da área e não o segue nem o marca. No Types-5, é assim que `Shared<T>` será ignorado por ele.
4. **`alloc` e `free` não pertencem à área gerenciada.** Um `own` alocado por uma thread poderá ser liberado por outra.
5. **O resto do runtime segue a regra 1:** nada que muda fica em endereço global, exceto o que é do processo inteiro, como a saída padrão e a contagem do `--debug-alloc`. Esses pontos são listados no `README.md` do compilador, porque precisarão de trava ou atômico.
6. **Um defeito e o código 105 encerram o processo inteiro,** venham de que thread vierem.

Uma área por thread, em vez de uma só para todas, dispensa pausas globais e travas em cada alocação. O custo é copiar, ou congelar em `Shared<T>`, o que atravessa threads.

## 5. Objetos

- Um objeto é criado com `{ campo: valor }`, com todos os campos da `interface`, em qualquer ordem. `{ name }` é o mesmo que `{ name: name }`. Os valores são avaliados na ordem escrita.
- Campo ausente é `T0312`; campo que não existe, `T0311`; repetido, `T0202`.
- `o.campo` lê e `o.campo = v` escreve. Escrever em um campo `readonly` é `T0203`. O campo é fixo, mas o objeto ou vetor para o qual ele aponta pode mudar.
- Interfaces podem se referir a si mesmas e a outras declaradas depois.
- Em Types-1 uma interface não tem métodos nem herança. `extends` só existe em `class X extends Error {}`, com o significado de Types-0.

### Quem pode alterar um parâmetro

Um objeto ou vetor passado a uma função é o mesmo de quem chamou, então uma alteração nele aparece fora. Por isso ela precisa estar escrita na declaração **e** na chamada:

```ts
function birthday(ref person: Person): void {
  person.age++;
}

function describe(person: Person): string {
  return `${person.name}: ${person.age}`;
}

birthday(ref ana);
print(describe(ana));
```

- `ref` antes do **nome** do parâmetro vale para objetos e vetores gerenciados, com ou sem `| null`. Em outro tipo é `T0302`, inclusive em `readonly T[]`, que nunca pode ser alterado. Ele não permite trocar a variável de quem chamou, só o conteúdo.
- Na chamada valem as regras de Types-0: `ref` antes do argumento, com `T0417` se faltar e `T0418` se sobrar. Depois da marca pode vir também um campo ou elemento, como em `birthday(ref people[0])`.
- Sem `ref`, o parâmetro é **só de leitura** na função: escrever em um campo ou elemento dele, chamar nele um método que altera, ou passá-lo com `ref` é `T0203`. Isso alcança tudo a que se chega por ele, como `person.address.city`.
- `T0203` traz um `fix`, que acrescenta `ref` à declaração, quando a escrita começa pelo nome de um parâmetro. Em um `readonly T[]` não há `fix`, porque ali `ref` também é erro.

**Níveis.** Guardar um valor só de leitura em outro objeto não apaga a proteção. O compilador conta quantos **níveis** a função pode alterar a partir de cada valor. Com 0, nada. Com 1, o próprio objeto ou vetor, mas nada do que se alcança por ele. Sem limite, tudo.

| Valor | Níveis |
| --- | --- |
| Parâmetro sem `ref` | 0 |
| Parâmetro com `ref`, resultado de uma função do programa, escalar, `string` e `null` | Sem limite |
| `x.campo`, `x[i]`, `x.pop()` e a variável de `for (const v of x)` | Um a menos que `x`, e no mínimo 0 |
| `[a, b]`, `{ campo: a }` e `new Array<T>(n).fill(a)` | Um a mais que o menor entre os valores guardados |
| `x.slice(...)` | Os de `x`, e no mínimo 1 |
| `x.reverse()`, `x.fill(v)` e `x.sort()` | Os de `x`, porque devolvem o próprio vetor |
| `x!`, `(x)`, `c ? a : b` e `a ?? b` | Os de `x`, ou o menor entre `a` e `b` |

- Um a menos ou a mais que "sem limite" continua sem limite.
- Uma variável, `const`, `let` ou parâmetro, tem o menor entre tudo o que recebe, em qualquer ponto da função. Isso inclui o que é guardado a partir dela: `x.push(v)`, `x.fill(v)`, `x[i] = v` e `x.campo = v` contam como os níveis de `v` mais 1, e cada campo ou índice no caminho soma mais 1, como em `x.items.push(v)`.
- Escrever em `x.campo` ou `x[i]`, chamar em `x` um método que altera, ou passar `ref x` exige 1 nível em `x`. Cada campo ou índice no caminho exige mais 1: `x[0].age = 3` exige 2. Se faltar, é `T0203`, e `related` aponta onde o valor só de leitura entrou.
- **A conta é feita uma vez para cada tipo de parâmetro só de leitura.** Na conta do tipo `R`, só os parâmetros desse tipo começam com 0, e só é `T0203` alterar um objeto de um tipo que se alcança a partir de `R`: ele mesmo, os campos e os elementos, em qualquer profundidade. `T | null` alcança `T`, e `readonly T[]` e `T[]` contam como o mesmo tipo. Um objeto de outro tipo não pode fazer parte do parâmetro. Assim, em `const g: Group = { owner: person, items: [] }`, `g.items.push(x)` é aceito, se de `Person` não se chega a `Item[]`, e `g.owner.age++` é `T0203`.
- Em um tipo recursivo, a conta ainda recusa um caso correto. Com `interface Node { kids: Node[]; up: Node | null; }` e `parent` sem `ref`, `const n: Node = { kids: [], up: parent }; n.kids.push(leaf);` é `T0203`, porque de `Node` se chega a `Node[]`. Encha `kids` antes de criar o objeto, ou marque `parent` com `ref`.
- Um parâmetro só de leitura pode ser devolvido e guardado em outro objeto ou vetor.

```ts
function adults(people: Person[]): Person[] {
  const found: Person[] = [];
  for (const person of people) {
    if (person.age >= 18) { found.push(person); } // aceito: found pode crescer
  }
  found.reverse(); // aceito: altera só found
  found[0].age = 0; // T0203: found[0] veio de people
  return found;
}
```

**O que a marca garante.** Sem ela, a função não altera o argumento por nenhum caminho que comece no parâmetro e passe só por variáveis, campos, elementos, literais e métodos predefinidos. Restam três saídas, que o compilador ainda aceita. Elas são um limite conhecido, a decidir antes do [Types-4](plano.md#types-4-desempenho):

- **Outra função.** O resultado de uma chamada não tem limite, então `const q = id(p); q.age++` altera `p`. O mesmo vale para passar com `ref` um vetor que contém `p`: a outra função pode alterar os elementos.
- **Dois nomes do mesmo objeto local.** Em `const items = box.items; items.push(p); box.items[0].age++`, o compilador não sabe que `items` e `box.items` são o mesmo vetor.
- **O mesmo objeto por outro argumento,** marcado com `ref`, ou guardado antes em um lugar que a função pode alterar.

Um `readonly` no tipo dos objetos fecha as duas primeiras. A terceira fica, e entre threads quem protege é o `Shared`, como diz o [plano](plano.md#types-5-concorrência-e-rede).

**Métodos.** Os que alteram são só `push`, `pop`, `reverse`, `fill` e `sort`. O objeto alterado está escrito antes do ponto, então a chamada não leva marca. O argumento de um `push` ou `fill` é guardado, não alterado, e também não leva. Interfaces ainda não têm métodos próprios.

`ref line: u8[]` e `line: ref u8[]` são coisas diferentes. O primeiro é um vetor gerenciado, que pode crescer; o segundo, um empréstimo de memória `own`, de tamanho fixo. Na chamada, os dois se escrevem `f(ref line)`.

## 6. Vetores

- `[a, b]` cria um vetor. `new Array<T>(n).fill(v)` cria um com `n` elementos iguais a `v`; `n` é `usize`. Se `v` for uma referência, todos apontam para o mesmo valor.
- `a[i]` lê e escreve, com as regras de índice de Types-0. `a[a.length] = v` é defeito `D0001`; use `push`.
- Em `a[i] = v`, o programa avalia `a`, `i` e `v`, nessa ordem, e só então compara o índice com o tamanho atual do vetor. Em `a[i] += v`, o elemento é lido antes de `v` ser avaliado, e o índice é conferido na leitura e de novo na escrita. Nos dois, o vetor alterado é o que `a` era no início.
- `a.length` só pode ser lido.
- `for (const x of a)` avalia `a` uma vez e percorre do índice 0 em diante. Antes de cada volta, compara o índice com o tamanho atual do vetor. `a` pode ser `T[]` ou `readonly T[]`; outro tipo é `T0302`.

| Método | Resultado | Vale para | Significado |
| --- | --- | --- | --- |
| `push(x)` | `usize` | qualquer `T[]` | Acrescenta no fim e devolve o novo tamanho |
| `pop()` | `T \| null` | qualquer `T[]` | Retira e devolve o último, ou `null` se vazio. Se `T` já admite `null`, o resultado é o próprio `T` |
| `slice(i, j)` | `T[]` | qualquer | Cópia de `i` até antes de `j`. `j` é opcional |
| `reverse()` | `T[]` | qualquer `T[]` | Inverte no lugar e devolve o mesmo vetor |
| `fill(x)` | `T[]` | qualquer `T[]` | Troca todos os elementos e devolve o mesmo vetor |
| `sort()` | `T[]` | números e `string` | Ordena no lugar, do menor para o maior, e devolve o mesmo vetor |
| `indexOf(x)` | `usize \| null` | números, `boolean` e `string` | Primeiro índice em que `===` é verdadeiro |
| `includes(x)` | `boolean` | os mesmos de `indexOf` | Se `x` está no vetor |
| `join(s)` | `string` | `string[]` | Une os elementos com `s` entre eles |

- Em `slice`, um limite maior que o tamanho vale o tamanho, e `i >= j` dá um vetor vazio. Nunca há defeito.
- `sort()` compara números como números; o TypeScript os compararia como texto. Em `f64`, `-0` vem antes de `0`, e `NaN` vai para o fim.
- Em um `readonly T[]`, os métodos que alteram o vetor são `T0203`. `slice` devolve um `T[]` novo.

## 7. Texto

- `s.length` é o número de **bytes**, e `s[i]` é um byte, do tipo `u8`. O TypeScript conta unidades UTF-16: `"ção".length` é 5 em Types e 3 em TypeScript.
- `a + b` une dois textos, e `s += t` equivale a `s = s + t`. Os dois lados são `string`.
- `===`, `!==`, `<`, `<=`, `>` e `>=` comparam o conteúdo, byte a byte.
- Em `` `${x}` ``, `x` é `string`, número ou `boolean`. Um literal numérico direto em `${}` é `T0304`.

| Método | Resultado | Significado |
| --- | --- | --- |
| `slice(i, j)` | `string` | Bytes de `i` até antes de `j`, com as regras de `slice` em vetores. `j` é opcional |
| `indexOf(t, i)` | `usize \| null` | Primeira posição de `t` a partir de `i`. `i` é opcional e vale 0. Um `t` vazio é achado em `i`, se `i <= s.length` |
| `includes(t)`, `startsWith(t)`, `endsWith(t)` | `boolean` | Se `s` contém, começa ou termina com `t` |
| `split(t)` | `string[]` | Partes entre as ocorrências de `t`, incluindo as vazias. Com `t` vazio, uma parte por byte |
| `trim()` | `string` | Sem espaço, tabulação, `LF` e `CR` nas pontas |
| `toUpperCase()`, `toLowerCase()` | `string` | Troca só as letras ASCII |
| `repeat(n)` | `string` | `s` repetido `n` vezes |
| `padStart(n, t)`, `padEnd(n, t)` | `string` | Completa até `n` bytes com `t`, cortado se preciso. `t` é opcional e vale `" "`. Com `t` vazio, devolve `s` |
| `replaceAll(a, b)` | `string` | Troca cada ocorrência de `a` por `b`, da esquerda para a direita. Com `a` vazio, devolve `s` |

Tamanhos e posições são `usize`.

### Números em texto

- Um inteiro é escrito em decimal, e um `boolean`, como `true` ou `false`.
- Um `f64` é escrito como o `String(x)` do JavaScript: a menor quantidade de dígitos que, lida de volta, dá o mesmo valor, com a mesma escolha entre notação comum e exponencial. `NaN`, `Infinity` e `-Infinity` são escritos assim, e `-0` é `0`.
- `x.toFixed(n)`, com `x` `f64` e `n` `usize`, segue o `toFixed` do JavaScript. `n` maior que 100 é defeito `D0004`. O sinal não faz parte do número: `-1.5.toFixed(2)` é o `-` aplicado ao texto `1.50`, então é `T0302`. Escreva `(-1.5).toFixed(2)`. Em `x.toFixed(n)`, um literal em `x` assume `f64`, porque o método só existe nesse tipo.
- `print` e `write` passam a aceitar `f64`, no formato acima.
- `parse<T>(s)` devolve `T | null`, com `T` numérico. O texto inteiro precisa ser um número: sinal `-` opcional e dígitos e, em `f64`, também fração e expoente, no formato `-12.5e-3`. O expoente pode ter `+` ou `-`, mas no início do número só vale `-`. O ponto exige dígitos antes e depois: `.5` e `1.` dão `null`. Espaço, `+` no início, texto vazio ou valor que não cabe em `T` dão `null`. Um `f64` é arredondado para o mais próximo, com empate para o par; se passar do maior finito, `null`.

### Contas que podem falhar

Um defeito encerra o programa, então uma conta feita com dados de fora precisa poder falhar sem derrubá-lo. `checked(expr)` transforma em erro os defeitos das contas escritas dentro dele:

```ts
function parseDigits(text: string): u32 throws Overflow | InvalidDigit {
  let total: u32 = 0;
  for (let i: usize = 0; i < text.length; i++) {
    if (text[i] < "0" || text[i] > "9") {
      throw new InvalidDigit();
    }
    total = try checked(total * 10 + u32(text[i] - "0"));
  }
  return total;
}
```

| Conta dentro de `checked` | Defeito sem ele | Erro que lança |
| --- | --- | --- |
| `+`, `-`, `*` e `-` unário em inteiros; `/` e `%` em inteiros com sinal; `Math.abs` em inteiro com sinal | `D0002` | `Overflow` |
| `/` e `%` em inteiros | `D0003` | `DivisionByZero` |
| Conversão para inteiro que pode não caber, como `u8(x)` com `x: u32`; `<<` e `>>` | `D0004`, `D0005` | `OutOfRange` |

- Os erros são deduzidos das operações escritas, pelo tipo delas, sem olhar valores: `checked(a / b)` com `u32` lança só `DivisionByZero`; com `i32`, também `Overflow`. Uma conversão em que todo valor cabe, como `u64(x)` com `x: u32`, não conta.
- Vale para tudo o que está escrito entre os parênteses, inclusive dentro de argumentos de chamadas, mas não para o corpo das funções chamadas.
- Índice fora do limite, `x!` e `toFixed` continuam sendo defeitos. Compare antes de usar.
- `checked` segue as regras de uma chamada que lança: exige `try`, e os erros precisam ser tratados ou declarados. Uma chamada interna que lança leva o próprio `try`, como em `try checked(a + try read())`.
- Um `checked` dentro de outro trata das próprias contas, e o de fora não as conta.
- Tem o tipo de `expr` e repassa o contexto a ela. `expr` não pode ser atribuição, então `total += x` vira `total = try checked(total + x)`.
- A avaliação segue a ordem normal e para na primeira conta que falha. O destino de uma atribuição não muda.
- Se nenhuma conta em `expr` pode falhar, `T0508`.
- `Overflow`, `DivisionByZero` e `OutOfRange` são erros predefinidos. Um programa pode declarar um erro com um desses nomes, e os dois são o mesmo.

## 8. `null`

- `T | null` não tem operações além de `===`, `!==`, `??`, `!`, atribuir, passar e devolver. Usá-lo como `T` é `T0310`.
- `a ?? b` vale `a`, se não for `null`, ou então `b`, que só é avaliado nesse caso. `a` precisa ser do tipo `T | null`; `b` é `T`, e o resultado é `T`, ou `T | null`, e o resultado é `T | null`.
- `x!` é o valor de `x` como `T`. Se for `null`, defeito `D0006`. Ao contrário do TypeScript, a checagem existe de verdade.
- Comparar com `null` algo que não pode ser `null` é `T0302`.

### Quando o compilador sabe que não é `null`

Um **fato** diz que uma variável local ou um parâmetro `x`, declarado `T | null`, não é `null`. Enquanto o fato vale, `x` tem o tipo `T`.

1. `x !== null` verdadeiro e `x === null` falso criam o fato para `x`.
2. `A && B` verdadeiro dá os fatos de `A` e de `B` verdadeiros, e `B` é avaliado com os de `A` verdadeiro. `A || B` falso dá os de `A` e de `B` falsos, e `B` é avaliado com os de `A` falso. `!A` troca verdadeiro por falso. `A && B` falso e `A || B` verdadeiro têm dois caminhos possíveis, porque `B` só é avaliado depois de `A`: valem só os fatos comuns aos dois.
3. Os fatos da condição valem nos ramos de `if` e `?:` e no corpo de um laço. A atualização de um `for` recebe os fatos comuns ao fim do corpo e a cada `continue`. Depois do laço valem os comuns à condição falsa e a cada `break`.
4. Atribuir a `x`, ou declará-lo com um valor inicial, cria o fato se o valor é do tipo `T`, e o encerra se é `T | null`.
5. Onde caminhos se juntam, valem só os fatos comuns a todos. Um caminho que terminou em `return`, `throw`, `break` ou `continue` não conta.
6. Ao entrar em um laço, perdem-se os fatos das variáveis atribuídas dentro dele. Ao entrar em um `catch`, os das atribuídas no `try`.

Campos e elementos nunca têm fatos, porque outro nome do mesmo objeto pode alterá-los. Guarde o valor em uma `const`:

```ts
const next = node.next;
if (next !== null) {
  print(next.value);
}
```

## 9. Igualdade

| Tipos | `===` compara |
| --- | --- |
| Números, `boolean` | Valor, como em Types-0 |
| `string` | Conteúdo |
| Objetos e vetores gerenciados do mesmo tipo | Se são o mesmo objeto |
| `T \| null` com `null`, `T` ou `T \| null` | `null` só é igual a `null`; os demais, como acima |

`readonly T[]` e `T[]` podem ser comparados entre si. `own` e `ref` não têm igualdade.

Não há coerção: os dois lados precisam ser do mesmo tipo, com as exceções da tabela, e `1 === "1"` é `T0302`.

## 10. `switch`

- O valor é um inteiro ou uma `string`. Cada `case` traz um literal que precisa caber no tipo. Repetir um valor é `T0313`.
- `default` é obrigatório e fica por último. Sem ele, `T0507`.
- Um `case` com instruções precisa terminar em `return`, `throw`, `break` ou `continue`; senão, `T0506`. O `default` pode apenas terminar.
- `break` sai do `switch`, e `continue` vai para a próxima volta do laço em volta.
- O `switch` dentro de `catch` segue como em Types-0, sem `default`.

## 11. Funções predefinidas novas

| Função | Efeito | Significado |
| --- | --- | --- |
| `readAll(): string` | `io.in` | Tudo o que resta na entrada. Lança `ReadFailed` |
| `readLine(): string \| null` | `io.in` | A próxima linha, sem `LF` nem `CR LF`, ou `null` no fim. Lança `ReadFailed` |
| `readText(path: string): string` | `fs.read` | O arquivo inteiro. Lança `ReadFailed` |
| `writeText(path: string, text: string): void` | `fs.write` | Cria ou substitui o arquivo, sem permissão de execução. Lança `WriteFailed` |
| `args(): string[]` | `os.args` | Os argumentos, sem o nome do programa |
| `textOf(b: ref readonly u8[]): string` | | Texto com uma cópia dos bytes |
| `parse<T>(s: string): T \| null` | | Ver Números em texto |
| `Math.sqrt(x)`, `Math.floor(x)`, `Math.ceil(x)`, `Math.trunc(x)` | | Sobre `f64`, com o resultado exato do IEEE 754 |
| `Math.abs(x)` | | Sobre qualquer número. O menor inteiro com sinal causa `D0002` |
| `Math.min(a, b)`, `Math.max(a, b)` | | Dois números do mesmo tipo. Em `f64`, como no JavaScript |

- `readInput`, `readInputPart`, `readLine` e `readAll` compartilham a mesma posição na entrada.
- Para ler linhas de uma pessoa ou de outro programa, use `readLine`: ela devolve cada linha assim que chega, inteira, sem limite de tamanho além da memória. As demais esperam o fim da entrada ou o vetor encher.
- Um programa pode declarar uma função, `const` ou variável com um destes nomes, e a dele prevalece. `<` depois do `parse` predefinido sempre abre o tipo. Os nomes predefinidos de Types-0 continuam reservados. A partir da 0.3.1, [o nome do programa prevalece](types-3.md#nomes-predefinidos).
- `Math` não é um valor: só pode aparecer antes de um dos nomes acima. `Math.PI` e os demais são `T0311`.

## 12. Comando, códigos e mensagens

O compilador de Types-1 em diante se chama `types`, com os comandos e as opções do `types0`. `types0` passa a ser só o nome da semente.

| Código de saída | Significado |
| --- | --- |
| 105 | Memória gerenciada esgotada. Escreve `memory exhausted` na saída de erro |

| Defeito | Nome |
| --- | --- |
| `D0006` | `null_value` |

| Código | Nome | Quando |
| --- | --- | --- |
| `T0310` | `possibly_null` | `T \| null` usado como `T` |
| `T0311` | `unknown_member` | Campo ou método que não existe no tipo |
| `T0312` | `missing_field` | Objeto literal sem um campo da interface |
| `T0313` | `duplicate_case` | Valor repetido em um `switch` |
| `T0507` | `missing_default` | `switch` sem `default` |
| `T0508` | `unneeded_checked` | `checked` sem nenhuma conta que possa falhar |

As posições são: em `T0310`, o início da expressão; em `T0311`, o nome do membro; em `T0312`, o `{`; em `T0313`, o segundo valor; em `T0507`, o `switch`; em `T0508`, o `checked`, ou o `wrap` que [não cabe nele](types-3.md#wrap-com-conta-modular); em `D0006`, o `!`. Além delas:

- `T0203`: o nome do campo, se ele é `readonly`; senão, a variável que só permite ler, como o `p` de `(r ?? p).age = 1` com `ref r`; em outro caso, o início da expressão alterada.
- `T0302` em `x!` e em `??`, se o valor não pode ser `null`.
- `T0304`: o primeiro `null` de `null === null`, e o literal sem tipo, como em `print(1.5)`.
- `T0310` em `n += 1`, com `n` que pode ser `null`: o `n`.
- `T0311` também para um método que não existe para o tipo do elemento, como `join` em um vetor de objetos.
- Erro no tipo de `try checked(...)`: o `try`.
- `T0417` em um argumento que não é variável, campo nem elemento, como um literal, não tem `fix`.

### Teste da memória gerenciada

Com `--debug-alloc`, um programa obedece também a duas variáveis de ambiente:

- `TYPES_GC_STRESS=1`: faz uma coleta completa em cada alocação gerenciada. A saída do programa precisa ser a mesma.
- `TYPES_HEAP_LIMIT=N`: a memória gerenciada em uso não passa de `N` bytes; além disso, código 105.

A linha `alloc` continua contando só `alloc`.

## 13. Exemplos recusados

| Trecho | Código |
| --- | --- |
| `const a = [];` | `T0304` |
| `const n = s.indexOf("x"); print(s.slice(0, n));` | `T0310` |
| `if (node.next !== null) { print(node.next.value); }` | `T0310` |
| `const p: Person = { name: "Ana" };` | `T0312` |
| `const p: Person = { name: "Ana", age: 3, city: "Rio" };` | `T0311` |
| `person.name = "Eva";`, com `name` `readonly` | `T0203` |
| `function f(a: readonly u8[]): void { a.push(1); }` | `T0203` |
| `function f(p: Person): void { p.age++; }` | `T0203` |
| `function f(p: Person): void { const q = p; q.age++; }` | `T0203`, no `q` |
| `birthday(ana)`, com `birthday(ref person: Person)` | `T0417` |
| `describe(ref ana)`, com `describe(person: Person)` | `T0418` |
| `function f(p: Person): void { const box: Person[] = [p]; box[0].age++; }` | `T0203` |
| `function f(people: Person[]): void { people.slice(0)[0].age++; }` | `T0203` |
| `function f(p: Person): void { const all: Person[] = []; all.push(p); all[0].age++; }` | `T0203` |
| `function f(ref list: readonly u8[]): void { ... }` | `T0302` |
| `function f(ref n: u32): void { ... }` | `T0302` |
| `const s: string = "a" + 1;` | `T0302` |
| `if (s.indexOf("x") === -1) { ... }` | `T0303` |
| `const c: u8 = "ab";` | `T0302` |
| `sum(numbers)`, com `sum(v: ref readonly f64[])` e `numbers: f64[]` | `T0302` |
| `let x: Person \| null = find(); while (x !== null) { x = x.next; print(x.name); }` | `T0310`, no `x` de `print` |
| `switch (n) { case 1: return 1; }` | `T0507` |
| `const c = checked(a + b);` | `T0501` |
| `const c = try checked(a & b);` | `T0508` |
| `try checked(a / b)` em um `catch` sem `case "DivisionByZero"` | `T0504` |

## 14. Fora de Types-1

`ref` a escalares, funções como valores, `sort` com comparação própria, genéricos, `Map`, `Set`, classes, métodos em interfaces, uniões além de `| null`, `?.`, espalhamento (`...`), desestruturação, campos opcionais, erros com campos, módulos, `struct`, `async` e `unknown`. A etapa de cada um está no [plano](plano.md).

## 15. Pronto quando

Tudo no Linux e no Windows (Wine), com a validação do repositório:

1. **Compatibilidade:** todos os testes de Types-0 passam, e a única alteração neles é a marca `ref` nas chamadas, e o compilador continua compilando a si mesmo com bytes idênticos.
2. **Cobertura:** cada linha das tabelas de métodos, funções e códigos deste documento, e cada linha da seção 13, tem ao menos um teste que a aceita ou recusa, com a posição.
3. **Coletor correto:** todos os programas de teste dão a mesma saída com `TYPES_GC_STRESS=1`. Isso inclui os de `tests/programs/`, com os casos pequenos de cada um.
4. **Coletor eficaz:** um programa que cria 10 GiB de objetos no total, em ciclos, com até 1 MiB alcançável, termina com pico de até 64 MiB de memória do processo. Uma lista ligada de 10 milhões de objetos é percorrida e coletada sem estouro de pilha.
5. **Números:** em 10 milhões de `f64` sorteados pelos bits, mais os casos limite, o texto é idêntico ao do Node, e `parse<f64>` devolve os mesmos bits.
6. **Sorteio:** `fuzz.ts` passa a gerar textos, vetores, objetos e `null`, com pelo menos mil programas por validação e nenhum resultado diferente do esperado.
7. **Uso real:** dez programas novos em `tests/programs/`, com referências em C e TypeScript: contagem de palavras, soma de CSV, leitor de JSON, calculadora de expressões, árvore binária de busca, quebra de texto em colunas, `grep` simples, simulação de corpos (`f64`), ordenação por intercalação e jogo da vida.
8. **Desempenho:** nesses dez, a média geométrica do tempo não é maior que a do Node.
9. **Pronto para threads:** um teste do runtime, em Assembly ou C, cria quatro áreas gerenciadas em quatro threads do sistema, sem nenhuma trava entre elas. Cada uma aloca, coleta e confere os próprios dados um milhão de vezes, ao mesmo tempo, no Linux e no Wine, sem erro.

O compilador pode responder "não implementado" (3 ou 104) enquanto a etapa estiver em andamento. A etapa não está pronta se algum recurso deste documento ainda der essa resposta.

### Diferenças aceitas

- **Critério 1:** além da marca `ref`, três recusas de Types-0 mudaram, porque o que elas recusavam passou a ser válido ou a ter outro erro, e `mutate.ts` não compara com a semente o que usa sintaxe ou palavra de Types-1. A lista está no [PR 17](https://github.com/Gabuito/types/pull/17).
- **Critério 4:** o pico de memória só é medido no Linux. No Wine e no Windows, a medida incluiria a memória do próprio sistema, então lá se confere só a saída.
- **Critério 5:** cada validação confere cerca de 540 mil números, 400 mil deles sorteados pelos bits. A conferência completa rodou no commit `aca7d8f`: 12 milhões de `f64` sorteados pelos bits, em 20 sorteios, sem nenhuma diferença. A leitura de `f64` da 0.3.0 passou pelos mesmos 20 sorteios. A conferência precisa rodar de novo se o código que escreve ou lê `f64` mudar: `node compiler/test/numbers.ts --seed N --count 500`, com `N` de 9001000 a 9020000, de mil em mil.
- **Critério 6:** o sorteio com textos, vetores, objetos e `null` está em `fuzz-managed.ts`, e não em `fuzz.ts`.

### Desempenho medido

No commit `730b5fa`, no Linux, a média geométrica dos dez programas é 0,51 vez o tempo do Node. O leitor de JSON é o único mais lento, com 1,31 vez. Nele, cerca de um terço das instruções é do coletor, que percorre de novo a árvore inteira a cada coleta, embora quase nada dela tenha morrido. Outra parte é de textos curtos criados só para serem comparados, como em `text.slice(a, b) === "true"`. São os dois pontos a tratar no Types-4.
