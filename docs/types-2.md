# Types-2: data and abstraction

Types-2 adds to [Types-1](types-1.md) what is missing to model data and reuse code: unions, functions as values, generics, `Map`, `Set` and errors with fields. This document sets the rules and only says what changes. What it does not mention stays as in Types-1 and [Types-0](types-0.md).

- Every valid Types-1 program is a valid Types-2 program, with the same result, with two exceptions, which are now refused and never change their meaning silently: [comparisons that look like a generic call](#comparisons-that-look-like-a-generic-call) and the use, inside a `case` of a `catch (e)`, of [an outer variable with the name `e`](#10-errors-with-fields). No new word is reserved.
- What is in none of the three documents is refused, never accepted with another meaning.

> **From 0.3.0 on,** some forms in this document leave the language, such as `number`, `forEach`, `slice(0)` and `readText` without `import`. The list, and the form that stays, are in [Types-3](types-3.md#forms-that-leave), which prevails.

A summary in Portuguese is in [resumo-types-2.md](resumo-types-2.md).

## 1. Example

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
        return `no value: ${e.name}`;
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

The output is:

```
42
DivisionByZero
no value: y
```

## 2. Grammar

It replaces or adds these rules. Those not listed are those of Types-1.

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
typeParam    = IDENT [ "extends" ( IDENT | members ) ] ;      (* IDENT is a predefined limit *)
typeArgs     = "<" type { "," type } ">" ;
function     = [ "export" ] "function" IDENT [ typeParams ] "(" [ params ] ")" ":" returnType
               [ throws ] [ uses ] block ;

value        = [ "readonly" ] base { "[" "]" } ;
base         = scalar | "string" | IDENT [ typeArgs ] | functionType | "(" value [ "|" "null" ] ")" ;
functionType = "(" [ params ] ")" "=>" ( "void" | type ) [ throws ] [ uses ] ;

statement    = (* those of Types-1 *) | throwNew | "throw" IDENT ";" ;
localDecl    = ( "const" | "let" ) ( IDENT [ ":" type ] | "{" bind { "," bind } [ "," ] "}" ) "=" expr ;
bind         = IDENT [ ":" IDENT ] ;
if           = "if" "(" expr ")" body [ "else" body ] ;
body         = statement ;                       (* cannot be a declaration *)
forOf        = "for" "(" "const" ( IDENT | "[" IDENT "," IDENT "]" ) "of" expr ")" block ;
switch       = "switch" "(" expr ")" "{" { caseGroup } [ "default" ":" { statement } ] "}" ;

expr         = lambda | short [ "?" expr ":" expr ] ;
lambda       = ( IDENT | "(" [ lambdaParam { "," lambdaParam } ] ")" [ ":" ( "void" | type ) ] ) "=>" ( expr | block ) ;
lambdaParam  = [ "ref" ] IDENT [ ":" type ] ;
postfix      = primary { "[" expr "]" | "." IDENT | "(" [ args ] ")" | typeArgs "(" [ args ] ")" | "!"
             | "?." ( IDENT | "[" expr "]" ) } ;
callExpr     = postfix ;                         (* the last suffix is a call *)
array        = "[" [ item { "," item } [ "," ] ] "]" ;
item         = [ "..." ] expr ;
object       = "{" [ [ "..." expr "," ] field { "," field } [ "," ] | "..." expr [ "," ] ] "}" ;
primary      = (* those of Types-1 *) | newCollection ;
newCollection = "new" ( "Map" | "Set" ) [ typeArgs ] "(" [ expr ] ")" ;
throwNew     = "throw" "new" IDENT "(" [ object ] ")" ";" ;
```

- In a type, `>>` counts as two `>`.
- `f<A, B>(...)` is a generic call whenever the text between `<` and `>` forms a list of types and a `(` comes right after, as in TypeScript.
- `?.` followed by a digit is `?` and a number, as in TypeScript.
- A function type inside `| null`, an array or another function goes in parentheses: `((x: i32) => i32) | null`.
- `throws` and `uses` after a function type belong to it. To give errors to the function that returns it, use parentheses in the type.
- `type`, `Map`, `Set` and `compare` are not reserved. If the program declares one of these names, its own prevails. `type` only opens a declaration at the level of the file, before a name.
- Without braces, the body of an `if` or `else` is a single statement. A declaration there is `T0102`. An `else` belongs to the nearest `if`. Loops still require braces.
- In `c ? (a) : b => d`, the `:` is that of the `?`, and `b => d` is the literal. `(a) : b => d` is only a literal with a written result, after a `?`, if another `:` comes next, as in TypeScript.

### Comparisons that look like a generic call

In Types-1, `both(a < b, c > (d))` passes two comparisons. In Types-2, the text is the generic call `a<b, c>(d)`, as in TypeScript. The same goes for `[a < b, c > (d)]` and `both(a < b, c < d >> (e))`.

- The program is always refused. For the comparison to be valid in Types-1, what comes before the first `<` is a number or a text, and only a generic function can be called with type arguments. No value is a generic function.
- The error is `T0302`, at the expression before the first `<`, and the message says that it is not a generic function and shows the comparison in parentheses. The `fix` adds the parentheses: `both((a < b), c > (d))`.
- This error comes before any other in the same expression, such as that of a type name that does not exist.

## 3. `type`

What comes after `=` decides what the declaration does:

| Form | Effect |
| --- | --- |
| A type, such as `u32` or `(x: T) => U` | Another name for the same type |
| Texts: `"red" \| "blue"` | A new type, of [literals](#4-literals-as-a-type) |
| Two or more objects | A new type, a [union](#5-unions) |

- The two new types are identified by their name, like interfaces.
- Another name cannot refer to itself, nor through others: `T0318`. A union or interface can.
- Types share the space of names of Types-1.

## 4. Literals as a type

`type Color = "red" | "blue"` is a type with these values and no other.

- A text literal takes the type from its context. One that is not in the list is `T0302`. A value repeated in the list is `T0313`.
- A `Color` can be used where `string` is expected, and is its text. It is the only new conversion, and does not reach elements: `Color[]` does not serve as `string[]`. It is also accepted in `print`, `write` and `` `${}` ``.
- `parse<Color>(s)` returns `Color | null`. It is the way to go from a `string` to a `Color`.
- It has `===` and `!==` with another `Color` or with a literal of the list. Comparing with a `string` that is not a literal is `T0302`. It has no `<`.
- It is stored as a small number, not as text.

## 5. Unions

A union gathers objects told apart by a field, called the **tag**. Each case is an interface or an object described right there.

- An interface can be a case of several unions.
- The tag is a `readonly` field whose type is a text literal, such as `readonly kind: "circle"`. There must be exactly one such field, with the same name in all the cases and a different text in each. If not, `T0314`.
- A field with a text literal as its type is only accepted with `readonly`; if not, `T0314`. Its only value is that text.
- A case cannot be `null`, a scalar, a `string` or another union: `T0314`. A type `Shape | null` is written where the union is used.
- A value of an interface that is a case of `Shape` can be used where `Shape` is expected. It is the same object, without a copy. It does not reach elements: a `Circle[]` does not serve as `Shape[]`.
- An object literal where a union is expected chooses the case by the tag, which must be a text literal. Without it, `T0312`. After that, the rules of objects of Types-1 apply for that case.
- `===` compares if they are the same object.

### Possible cases

The compiler follows which cases a variable can still have. This extends the **facts** about `null` of Types-1: a fact becomes the set of possible cases of a local variable or parameter, and `null` is one of them.

1. `x.kind === "a"` true leaves only the case `a`; false, removes the case `a`. `!==` is the opposite. In a type of literals, `x === "a"` does the same with the values.
2. Rules 2, 3 and 6 of Types-1 apply without change. Instead of 4: declaring `x` with an initial value, or assigning to `x`, leaves only the possible cases of that value. An object or text literal has a single case; a variable, those that it has at that point; a value of an interface, its own; any other expression, all those of its type.
3. Where paths join, the possible cases of each one are added together. This includes the two paths of `A && B` false and of `A || B` true.
4. In `switch (x.kind)` or `switch (x)`, each group leaves only its own cases.
5. When a single case is left, `x` has the type of that case, and can be used as its interface.

As the tag never changes, the fact about `x` holds until `x` is assigned, even if the object is changed. Fields and elements still have no facts: `switch (node.left.kind)` is accepted, but does not allow reading `node.left.value`. Store the value in a `const`.

- `x.field` is accepted if **all** the possible cases have the field with the same type. Writing to it requires that it is not `readonly` in any. If only some cases have it, or if the types differ, `T0320`; if none has it, `T0311`.
- The type of `x.kind` is that of the texts still possible. It serves as a `string`, in `switch` and in comparisons. Storing it in a variable does not create a link with `x`.
- Comparing the tag with a case that is no longer possible is `T0315`. With a text that is not of any case, `T0302`.

### Exhaustive `switch`

When the value is a tag or a type of literals:

- Each possible case appears once. If one is missing, `T0316`; if one is no longer possible, `T0315`; repeated, `T0313`.
- The last group must have statements; if not, `T0506`. To do nothing, write `break;`. Since 0.5.2, those statements can just end, without `break`: no group comes after them. That end leaves the `switch` as `break` does.
- `default` is `T0509`. So a new case in the union makes the compiler point to each place that must handle it.
- If all the groups leave the function or the loop, the `switch` counts as a path that does not go on.

The `switch` on integers and `string` stays as in Types-1, with `default`.

## 6. Functions as values

### Type

`(path: string) => string throws ReadFailed uses fs.read` is the type of a function. The names of the parameters are required and are not part of the type; `ref` is.

- Without `throws`, the type says that the function does not throw. Without `uses`, that it has no effects. In the type nothing is deduced: it is the contract.
- A function with **fewer** errors or effects serves where one with more is expected. The rest of the type must be equal.
- Parameters and result cannot be `own T[]`, `ref T[]` or `ref readonly T[]`: `T0302`. `ref name: T`, of managed objects, can.
- Functions have no `===`. An `F | null` can be compared with `null`.

### Where they come from

| Origin | Rule |
| --- | --- |
| Function of the program: `paths.map(load)` | Accepted, except the generic ones, the `raw` ones and those that have `own T[]`, `ref T[]` or `ref readonly T[]` |
| Predefined function: `paths.map(readText)` | Only `readText`, `readAll`, `readLine` and `args` |
| Literal: `(x) => x + 1` | Accepted in any expression |

A function of the program used as a value has in its type the errors and effects that it declares or, if it does not declare them, those deduced from the body. They never disappear: `paths.map(readFirst)` requires `try` if `readFirst` throws.

Other names, such as `print`, `parse`, `u32` and the methods, are not values: `T0302`. Write `(x) => print(x)`.

A function of the program, predefined or literal can have **fewer parameters** than the context expects; those left over are ignored. A value stored in a variable must have the exact number; if not, it is `T0302`, with a `fix` that replaces `trim` by `(x) => trim(x)`.

### Function literals

- The type of a parameter comes from the context or is written. If it is missing, `T0304`. If written, it must be equal to that of the context.
- The result is the written one, that of the context or the one deduced from the body, in this order. With a block and neither of the first two, all the `return`s have the same type as the first. `(x) => { }` is `void`. To return an object, use parentheses: `() => ({ x: 1 })`.
- If the context expects `void`, an expression body must be a call, and its result is ignored.
- Errors and effects are always deduced from the body. They count when the function is **called**, not when it is created. That is why a `try` inside the literal goes up to who calls it, not to the `try` block around it.
- The calculations inside a literal do not belong to a `checked` around it, because the literal can be called later. So that nobody assumes the opposite, a calculation that can fail in a literal written inside `checked` needs its own `checked` in the literal; if not, `T0510`. Who wants the common defect creates the literal before, in a `const`.
- `return` leaves the literal. `break` and `continue` do not leave it: `T0308`.
- The name of a `const` does not exist in its own initial value, so a literal cannot call itself. Use a `function`.

### Outer variables

A literal uses the variables around it, not copies. A change made on one side is seen on the other, even after the function that declared them ended.

- In `for (const x of ...)`, each turn has its own variable. In `for (let i ...; ...; ...)`, too: before the update, the value goes to a new variable, as in JavaScript.
- A variable or parameter `own T[]`, `ref T[]` or `ref readonly T[]` cannot be used in a literal that is inside its function: `T0419`. The literal can be called after the `free`, so not even reading is allowed. A literal can declare its own.
- A read-only parameter stays read-only inside the literal. A parameter `ref name: T` can be changed by it, also after the call ended, if the literal was stored.
- **Facts:** if a variable is used in a literal and assigned at any point after its declaration, it has no facts, neither inside nor outside the literal. For the others, the facts at the point where the literal was created hold inside it.

### What a literal changes

The `ref` mark shows what a call changes through its arguments, but not what a function changes in variables that it captured. `signatures` shows that. Each literal that changes outer variables gets a line, with the complete type, the function where it is and the variables in alphabetical order:

```
report.ty:12:17: (line: string) => void // in main, alters: lines, total
```

- A variable enters the list if the literal assigns it, or if it does with it what, in a parameter, would require `ref`: writing to a field or element, calling a method that changes, or passing it with `ref`.
- A literal inside another also counts for the outer one, if the variable is outside of both.
- Calling a function stored in a variable does not count. What it changes appears in the line of the literal that created it.
- With `--json`, the line has `"function"` with the name of the function where the literal is, `"literal": true` and `"alters"`, the list of names. The lines follow the order of the file.

The type of the function does not show these changes. It would be possible, with an effect in `uses` that `F extends Effect` would pass on. Two reasons weigh against it:

- Who receives the function does not know the captured names. The type could only say "changes something", without saying what.
- The mark would appear in much common code, such as every `forEach` that adds to a variable, and would lose its value as a warning.

Where warning is not enough, the compiler refuses: in Types-5, `spawn` and `region` only accept a literal written there or a function of the program, because then it sees everything that is captured.

### Call

- `f(x)` and `o.f(x)`, with `f` a field, follow the rules of any call: `try` if the type throws, and `ref` where the type asks for it.
- A literal that does not use outer variables does not allocate memory.

## 7. Generics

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

- Functions, interfaces and `type` can have type parameters. `main`, `raw` functions, errors and function literals cannot.
- A type argument is a scalar, `string`, type of literals, interface, union, array, `Map`, `Set` or function type, or one of them with `| null`, if the parameter [accepts it](#null-as-a-type-argument). `own`, `ref` and `void` are `T0302`.
- In a type, all the arguments are written: `Pair<string, u32>`. The wrong number is `T0305`.
- `Pair<A, B>` and `Pair<C, D>` are only the same type if the arguments are equal.
- The compiler generates its own code for each combination of arguments. There is no cost of an indirect call or of a conversion, and the price is a larger binary.
- The body is checked once, only with what the limits guarantee. An accepted generic function does not fail when used with arguments that meet the limits, with one exception: that of the next item.
- If the combinations lead to a type with more than 64 levels, as in an `f<T>` that calls `f<T[]>`, `T0318`.

### Limits

A `T` without a limit can only be assigned, passed, stored and returned. `T extends L` allows more:

| Limit | Accepts | Allows |
| --- | --- | --- |
| `Equal` | Numbers, `boolean`, `string`, literals, objects, unions, arrays, `Map` and `Set` | `===`, `!==`, `indexOf`, `includes` |
| `Key` | Numbers, `boolean`, `string` and literals | The same as `Equal`, and being a key of `Map` and `Set` |
| `Ordered` | Numbers and `string` | The same as `Key`, `<`, `<=`, `>`, `>=`, `compare` and `sort()` |
| `Numeric` | Numbers | The same as `Ordered`, `+`, `-`, `*`, `/`, `${}`, literals from 0 to 127 without a point, the conversion of `T` to any numeric type, such as `i64(x)`, and that of any number to `T`, such as `T(n)` |
| `Nullable` | Any argument, with or without `\| null` | The same as without a limit |
| Fields written there: `T extends { id: u32 }` | Interfaces, cases and unions with **at least** those fields, of the same types | Reading these fields, and writing to those that are not `readonly` in the limit |

- An argument that does not meet the limit is `T0319`. With `| null`, only `Nullable` is met.
- A field that is not `readonly` in the limit cannot be so in the argument either.
- `ref x: T` is only accepted if the limit is fields written there, because only then every argument is an object. If not, `T0302` in the declaration. `ref list: T[]` is always accepted.
- Using an operation that the limit does not allow is `T0302`; a field, `T0311`.
- With `Numeric`, a calculation follows the real type: integers have defects, `f64` does not. Inside `checked`, the errors are those that some numeric type would cause: the calculations throw `Overflow`, division also `DivisionByZero`, and a conversion of `T` to an integer or of a number to `T`, `OutOfRange`. They must be handled even if, with `f64`, the calculations never fail. Unary `-` and `%` are not allowed.
- After `extends`, in a type parameter, `Equal`, `Key`, `Ordered`, `Numeric`, `Nullable`, `Error` and `Effect` are always the predefined ones, even if the program has a type with the same name. Outside of there, the names belong to the program. Any other name after `extends` is `T0302`.
- An interface does not serve as a limit: `T extends Meters` would accept `Seconds`, with the same fields, although types are identified by their name. Write the fields.

### `null` as a type argument

A type parameter does not accept an argument that admits `null`, such as `u32 | null`: it is `T0319`. If it did, in a function that returns `T | null`, the `null` of "there is none" and the stored `null` would be the same, and `list.pop()!` could cause `D0006` with the list full.

- Who only stores and returns values can accept it, with `T extends Nullable`, as in `interface Pair<A extends Nullable, B extends Nullable>`.
- With this limit, `T | null`, `x?: T` and the methods that return `T | null`, such as `pop`, `shift` and `find`, are `T0302` in the body. So the two `null`s never mix.
- Who needs to tell absence from `null` uses a union.
- The value of a `Map` does not admit `null` either: `Map<string, u32 | null>` is `T0319`. Arrays stay as in Types-1, where `(u32 | null)[]` is accepted and who writes it sees the `null`.
- The type that `map` creates and the one that `reduce` accumulates can admit `null`.

### Errors and effects passed on

A function that receives another can pass on what it throws and uses:

```ts
function twice<E extends Error, F extends Effect>(action: () => void throws E uses F): void throws E uses F {
  try action();
  try action();
}
```

- `E extends Error` stands for a list of errors, perhaps empty, and can only appear in `throws`. `F extends Effect` stands for a list of effects and can only appear in `uses`. Elsewhere, `T0302`.
- They are always deduced from the functions received, never written in the call. Each one is the sum of the lists of all the arguments whose type names it, without repetition. In `throws E | NotFound`, `NotFound` does not enter `E`. If no argument brings a list, it is empty.
- Inside the function, a call with `throws E` requires `try`. It cannot be in a `try` block, because the `catch` would have no way to list the errors: `T0504`. That is why it is not yet possible to write, as generic, a function that tries again or that replaces any error by `null`. It is a known limit, and accepting this later breaks no program.
- For the caller, the list is the real one: `twice(() => print("hi"))` does not throw, and putting `try` before it is `T0503`.

### Deduction in the call

In `f(...)` without the type arguments, they are deduced in this order:

1. From the arguments whose type does not depend on the context, from left to right. The first that determines a type parameter fixes it.
2. From the expected type of the result, for those missing. If the result is a type parameter alone, without the `| null` of the context.
3. From the other arguments (numeric literals, `null`, `[]`, objects and function literals), from left to right, each with the context already known. The body of a function literal gives the type of the result.

When the parameter is a generic union, such as `Maybe<T>` in `type Maybe<T> = Full<T> | Empty`:

- An argument of the type of the union determines all its parameters.
- An argument of the type of a case determines only the parameters that this case names. `Full<u32>` fixes `T` as `u32`. `Empty` fixes none, and those missing come from the other arguments and from the next steps.
- A case written inside the union itself, such as `{ readonly kind: "none" }` in `type Result<T> = Ok<T> | { readonly kind: "none" }`, only exists in it, so it determines all of them.
- A variable where only one case is possible [has the type of that case](#possible-cases), here too. The type with which it was declared only enters after step 2, for the parameters that nothing told. With `const m: Maybe<u32> = empty`, `f(m)` fixes `T` as `u32`, and `const r: Maybe<i32> = g(m)`, as `i32`. If it was declared with another union, the cases that both have count: `Option<u32>`, where only `Full<u32>` is possible, serves for `Maybe<T>`. From 0.4.0 on, if two of these cases tell different types for a parameter, neither of them counts: the order of the cases in the declaration never changes the answer.
- Only the call and the types of what appears in it count. A type written elsewhere in the program never changes the answer.

So `f(empty)`, with `empty: Empty` and nothing else that tells `T`, is `T0317`. The way out is `f<u32>(empty)`. And in `const r: Shape[] = h(empty, circle)`, with `h<T>(m: Maybe<T>, d: T): T[]` and `circle: Circle`, step 1 fixes `T` as `Circle` before looking at the expected type. As `Circle[]` does not serve where `Shape[]` is asked for, it is `T0302`, and the way out is `h<Shape>(empty, circle)`.

**Limits of the deduction.** These calls are refused, and writing the type solves the first five:

- `[full, empty]` for a parameter `readonly Maybe<T>[]`: the first element gives the type of the array;
- a function literal that returns different cases, for a parameter `() => Maybe<T>`;
- an object written in the call, alone or in an array, for a parameter `T` or `T[]`: it has no type of its own, so `first([{ value: 1 }])` asks for `first<Box>(...)`;
- a variable with only one possible case, inside an object or a `? :`, as in `k({ m: m })` and `f(c ? m : m)`: the type with which it was declared only enters if it is the whole argument;
- a parameter named only in the limit of another, such as `U` in `T extends { readonly value: U }`;
- `const x: u32 | null = id(null)`, with `id<T>(x: T): T`: `T` is `u32`, which does not accept `null`.

After that, each argument is checked normally. If some type parameter is missing, `T0317`. Either all are written in the call, or none, not counting those of error and effect.

A generic function cannot be used as a value: `T0317`. Write `(x) => first(x)`.

## 8. `Map` and `Set`

- `new Map<K, V>()` and `new Set<K>()` create an empty collection. `new Set<K>(list)` starts with the elements of a `readonly K[]`. The type arguments can be left out when the context gives them; in `new Set(list)`, the list does too.
- `K` must meet `Key`; if not, `T0319`.
- Two keys are equal if `===` says that they are, except `NaN`, which here is equal to itself. `-0` is stored as `0`.
- `===` between collections compares if they are the same one.
- `readonly Map<K, V>` and `readonly Set<K>` are the same collection, seen by who can only read, with the rules of `readonly T[]`.

| `Map` | Result | Meaning |
| --- | --- | --- |
| `size` | `usize` | How many keys there are. Only for reading |
| `get(k)` | `V \| null` | The value, or `null` if the key does not exist |
| `has(k)` | `boolean` | If the key exists |
| `set(k, v)` | `Map<K, V>` | Creates or replaces the value. Returns the same collection |
| `delete(k)` | `boolean` | Removes the key and says if it existed |
| `clear()` | `void` | Removes everything |
| `keys()`, `values()` | `K[]`, `V[]` | New arrays, in the order of the collection |

| `Set` | Result | Meaning |
| --- | --- | --- |
| `size`, `has(k)`, `delete(k)`, `clear()` | | As in `Map` |
| `add(k)` | `Set<K>` | Adds, if it does not exist yet. Returns the same collection |
| `values()` | `K[]` | New array, in the order of the collection |

- **Order:** that of insertion. Replacing the value of a key does not change its place. Removing it and putting it back takes it to the end.
- **Going through:** `for (const [k, v] of map)` and `for (const k of set)`. If the collection changes in the middle, a key that was added is still visited, and one removed before its turn is not, as in JavaScript. `[k, v]` only exists in this `for`, and only with `Map`; if not, `T0302`.
- **They change the collection:** `set`, `add`, `delete` and `clear`. In a read-only collection, they are `T0203`.
- **Keys chosen by an attacker:** the position of a key depends on a secret drawn when the process starts. So data from outside cannot make all of them fall in the same place and hang the program. The secret changes no result, so it requires no effect.

## 9. Arrays

`T` is the type of the element. `i` is the index, `usize`, and can be left out in the function.

| Method | Result | Meaning |
| --- | --- | --- |
| `map(f)`, with `f: (x: T, i: usize) => U` | `U[]` | The result of `f` for each element |
| `filter(f)`, with `f: (x: T, i: usize) => boolean` | `T[]` | The elements where `f` is true |
| `find(f)`, `findIndex(f)` | `T \| null`, `usize \| null` | The first where `f` is true |
| `some(f)`, `every(f)` | `boolean` | If `f` is true for some, or for all. They stop as soon as they know |
| `forEach(f)`, with `f: (x: T, i: usize) => void` | `void` | Calls `f` for each element |
| `reduce(f, start)`, with `f: (total: A, x: T, i: usize) => A` | `A` | Accumulates from `start`, which is required |
| `sort(f)`, with `f: (a: T, b: T) => N` | `T[]` | Sorts in place. `N` is a signed integer or `f64`: negative puts `a` before, and zero or `NaN` keeps the order. If nothing defines `N`, it is `i32`, as in `a.age < b.age ? -1 : 1` |
| `shift()` | `T \| null` | Removes and returns the first, with the rules of `pop` |
| `splice(i, n)` | `T[]` | Removes up to `n` elements from `i` on and returns them. Limits that are too large are cut, as in `slice` |

- `indexOf` and `includes` now accept any element that meets `Equal`.
- `sort()`, `shift` and `splice` change the array and follow the rules of `push`. Both forms of `sort` are stable.
- The method throws what `f` throws and has its effects. `try` goes before the method: `try paths.map(readText)`.
- If `f` changes the array being traversed, the rules of `for...of` apply: the index is compared with the current size before each call. From 0.6.0 on, visiting an element that `f` added [stops with a defect](types-4.md#visiting-an-array-that-changes).
- `sort(f)` sorts a copy and, at the end, replaces all the content of the array by it. If `f` throws, the array does not change. If `f` contradicts itself, the result has the same elements in some order, without a defect. From 0.6.0 on, an array that `f` made longer [stops with a defect](types-4.md#visiting-an-array-that-changes), because what was added would be lost.
- In `reduce`, `total` is a read-only parameter, so it does not serve to accumulate in a `Map` or array. To group, use a `for`:

```ts
const byCity = new Map<string, Person[]>();
for (const person of people) {
  const group = byCity.get(person.city);
  if (group === null) byCity.set(person.city, [person]);
  else group.push(person);
}
```

- `compare(a, b)` is a predefined function, for two values of the same `Ordered` type. It returns `-1`, `0` or `1`, as `i32`, in the order of `sort()`. On unsigned integers, `a - b` would cause `D0002`: use `people.sort((a, b) => compare(a.age, b.age))`.

### Text

`s.startsWith(t, i)` says if `t` appears exactly at position `i`, without creating another text. `i` is optional and is 0. If `t` does not fit from `i` on, it is `false`. It serves to compare a part without using `slice`.

## 10. Errors with fields

- `class NotFound extends Error { readonly path: string; }` declares an error with fields, all `readonly`. It is thrown with `throw new NotFound({ path })`, by the rules of an object literal. An error without fields is still `new Name()`.
- A field cannot be called `kind`: `T0202`. The predefined errors have no fields, and declaring one of them with fields is also `T0202`.
- In the `catch`, `e` behaves as a union of the possible errors, with the tag `kind`. Inside a `case`, `e.path` follows the rules of fields of unions.
- The `switch` of the `catch` keeps the codes of Types-0: a missing error is `T0504`, not `T0316`.
- `throw e;`, inside a `case`, throws the same error again, with the cases possible there. Outside of a `catch`, or with another name, it is `T0302`.
- `e` cannot be used in another way: `T0302`.
- Inside the `catch`, `e` hides an outer variable with the same name, which in Types-1 was still visible. Using it there is `T0302`. If it has a field `kind`, `e.kind` inside a `case` is `T0202`, at the `e`, with the outer declaration in `related`: in Types-1, the value would be that of the other variable. The way out is another name in the `catch`. The `switch (e.kind)` of the `catch` itself does not change, and the `e` of an outer `catch` does not count as that variable.

## 11. Conveniences

### `?.`

`a?.b`, `a?.[i]` and `a?.f(x)` are `null` if `a` is `null`. In that case, the rest of the chain, including arguments, is not evaluated: `a?.b.c` is `null` as a whole. If not, the result is the normal one, with the type `T | null`.

- `a` must admit `null`; if not, `T0302`. Assigning to `a?.b` is `T0102`. `?.` creates no facts.
- If the chain ends in `void`, it can only be a statement.

### Spread

- `[...a, x, ...b]` creates an array with the elements of `a`, `x` and those of `b`. After `...` comes a `T[]` or `readonly T[]`.
- `{ ...p, age: 3 }` creates an object with the fields of `p`, replacing those written after. There is only one `...`, at the start, and `p` has the same type as the object created. Without context, the type is that of `p`. In a union, `p` must have a single possible case, and the tag cannot be replaced: `T0203`. A `readonly` field can, because the object is new.
- The copies do not reach what is inside the fields and elements.

### Destructuring

`const { name, age: years } = person;` declares one variable per field, with its type. `person` is evaluated once. It also works with `let`. There are no default values, inner levels or `...`.

### Optional fields

`note?: T` is a field of type `T | null` that can be missing in an object literal; in that case, it is `null`. The written type cannot already admit `null`: `T0302`. A tag cannot be optional.

## 12. Read-only

The rules of Types-1 on who can change a parameter reach what is new:

- The parameter of a function literal is read-only, unless it has `ref` in the literal and in the type.
- A captured variable has the same levels inside and outside of the literal, counting what it receives in both places.
- The [levels](types-1.md#who-can-change-a-parameter) of the new values are:

| Value | Levels |
| --- | --- |
| `x.get(k)`, `x.find(f)`, `x.shift()`, `x?.field`, `x?.[i]`, a variable of `const { field } = x`, and `k` and `v` of `for (const [k, v] of x)` | One less than `x`, and at least 0 |
| `x.filter(f)`, `x.splice(i, n)`, `x.values()`, `[...x]` and `{ ...x }` | Those of `x`, and at least 1. With other values in the literal, the smaller of that and one more than each of them |
| `x.sort(f)`, `x.set(k, v)` and `x.add(k)` | Those of `x` |
| `x.map(f)`, `x.reduce(f, start)` and the call of a function value | No limit, as the result of a function of the program |
| `e` of a `catch` | The smallest among the objects thrown with `throw` in the `try` block of that `catch`, outside of function literals and of inner `try` blocks. What comes from a call has no limit, as the result of a function of the program |

- `x.set(k, v)` stores `v` in `x`, as `push` does.
- `new Bad({ list })` has the levels of an object literal, and `throw e;` has those of `e`. A `throw` inside an inner `catch` counts for the outer `try`.
- When computing the types that are reached from a parameter, a union reaches all its cases, and a collection reaches its values. A case does **not** reach the unions that contain it. Instead, changing a value of a union type, with or without `| null`, counts as changing an object of any of the cases still possible there: it is `T0203` if any of them is reached. So declaring a union elsewhere never changes the result.
- That is why `map.get("ana")` of a read-only parameter cannot be changed, and `people.filter(isAdult)` can grow, but the people inside it cannot be changed.

## 13. Codes

| Code | Name | When |
| --- | --- | --- |
| `T0314` | `invalid_union` | Union without a single tag, or with a case that is not accepted |
| `T0315` | `impossible_case` | Case that is no longer possible at that point |
| `T0316` | `missing_case` | Exhaustive `switch` without one of the cases |
| `T0317` | `cannot_infer` | Type argument that cannot be deduced |
| `T0318` | `infinite_type` | Type that contains itself without end |
| `T0319` | `limit_not_met` | Type argument that does not meet the limit |
| `T0320` | `field_not_in_all_cases` | Field that is missing or differs in some possible case |
| `T0419` | `invalid_capture` | `own` or loan used in a function literal |
| `T0509` | `unneeded_default` | `default` in an exhaustive `switch` |
| `T0510` | `unchecked_in_literal` | Calculation that can fail in a function literal inside `checked`, without its own `checked` |

- The positions are: in `T0314`, the case or field that breaks the rule, or the name of the union, if the tag is missing; in `T0315`, the text literal; in `T0316`, the `switch`; in `T0317`, the name of the function; in `T0318`, the name of the type or of the function; in `T0319`, the type argument, or the name of the function, if it was deduced; in `T0320`, the field; in `T0419`, the variable; in `T0509`, the `default`; in `T0510`, the same that the calculation has in a defect.
- The messages tell: in `T0315`, the cases still possible; in `T0316`, those missing; in `T0319`, the type, the limit and what is missing; in `T0320`, the cases without the field.
- `signatures` shows generic functions once, with the type parameters. Of the function literals, it shows those that [change outer variables](#what-a-literal-changes).

## 14. Refused examples

`Token` is `{ readonly kind: "number"; value: f64 } | { readonly kind: "plus" }`, and `Color` is `"red" | "blue"`.

| Line | Code |
| --- | --- |
| `print(token.value);`, without testing `kind` | `T0320` |
| `switch (token.kind) { case "plus": return; }` | `T0316` |
| `switch (token.kind) { case "plus": return; default: return; }` | `T0509` |
| `if (token.kind === "minus") { ... }` | `T0302` |
| `if (token.kind === "plus") { if (token.kind === "number") { ... } }` | `T0315` |
| `const t: Token = { value: 1 };` | `T0312` |
| `const t: Token = { kind: "plus" }; switch (t.kind) { case "plus": return; case "number": return; }` | `T0315` |
| `type Bad = Circle \| u32;` | `T0314` |
| `const c: Color = "green";` | `T0302` |
| `const c: Color = readName();`, with `readName(): string` | `T0302` |
| `const f = (x) => x;` | `T0304` |
| `const f = (n: u32): u32 => f(n);` | `T0201` |
| `names.forEach(print);` | `T0302` |
| `const texts = paths.map(readText);` | `T0501` |
| `const f: () => void = () => { try writeText("a", "b"); };` | `T0302` |
| `const b = try alloc<u8>(1); const f = () => b.length;` | `T0419` |
| `function first(b: ref readonly u8[]): () => u8 { return () => b[0]; }` | `T0419` |
| `const f: (b: ref readonly u8[]) => u8 = (b) => b[0];` | `T0302` |
| `both(a < b, c > (d))`, with numbers | `T0302` |
| `function set<T>(ref x: T): void { }` | `T0302` |
| `let x: Person \| null = ana; const f = () => { x = null; }; if (x !== null) { print(x.name); }` | `T0310` |
| `function same<T>(a: T, b: T): boolean { return a === b; }` | `T0302` |
| `largest([ana, bia])` | `T0319` |
| `largest([1, null])`, with context `u32 \| null` | `T0302` |
| `largest(list)`, with `list: (u32 \| null)[]` | `T0319` |
| `new Map<string, u32 \| null>()` | `T0319` |
| `function last<T extends Nullable>(list: T[]): T \| null { ... }` | `T0302` |
| `function show<T extends Person>(x: T): void { }` | `T0302` |
| `function f(m: Map<string, Person>): void { const p = m.get("ana"); if (p !== null) p.age = 0; }` | `T0203` |
| `function f(people: Person[]): void { people.filter((p) => p.age > 9)[0].age = 0; }` | `T0203` |
| `new Map<Person, u32>()` | `T0319` |
| `const m = new Map();` | `T0317` |
| `function deep<T>(x: T): void { deep([x]); }`, if used | `T0318` |
| `print(map.get("a") + 1);` | `T0310` |
| `function f(m: Map<string, u32>): void { m.set("a", 1); }` | `T0203` |
| `ages.sort((a, b) => a - b);`, with `ages: u8[]` | `T0302` |
| `throw new NotFound();`, with the field `path` | `T0312` |
| `const q: Person = { age: 3, ...p };` | `T0102` |
| `person?.name`, with `person: Person` | `T0302` |
| `try checked(s.map((x) => x + 1))`, with `s: u8[]` | `T0510` |
| `try checked(s.map((x) => try checked(x + 1)))` | `T0508` |

## 15. Not in Types-2

Modules, classes, methods in interfaces, `unknown`, unions without a tag, numeric literals as a type, tuples, default values of parameters, `function` inside a function, `Map` with objects as keys, `struct` and `async`. The stage of each one, when there is one, is in the [plan](plano.md).

## 16. Ready when

These goals were set before the implementation and, from then on, can only become stricter.

Everything on Linux and on Windows (Wine), with the validation of the repository:

1. **Compatibility:** all the tests of Types-0 and Types-1 pass without change, and the compiler still compiles itself with identical bytes. The exception is twelve old refusals. Five become accepted, because Types-2 accepts the feature: `if` without braces, optional field, `[...a]`, `?.` and `indexOf` on an array of arrays. Seven keep code and position and only change the text of the message: `readonly` without an array, `switch` of `f64`, `switch` of `boolean`, the two of a statement loose in the file and the two of `for...of` on `string` and on `own`. Each of the five gets a test that checks the result when run.
2. **Coverage:** each line of the tables of methods, limits and codes, and each line of section 14, has at least one test that accepts or refuses it, with the position. All the examples of this document are compiled as tests, and that of section 1 gives the written output. `signatures` has tests for each way of changing a captured variable.
3. **Collector:** all the test programs give the same output with `TYPES_GC_STRESS=1`, also with stored functions that change captured variables.
4. **Collections:** a million random sequences of operations on `Map` and `Set`, also changing during the `for`, give the same result as in Node. The position of every key comes from a hash function with a secret that is already known and studied, such as SipHash, which passes the test vectors published by its authors. Inserting a million `string` keys made to collide in a table without a secret takes up to 2 times the time of a million random keys of the same size.
5. **Generics:** in 100 generic test functions, the number of instructions executed, counted on Linux, is equal to that of the version written by hand for one type, with up to 3% of difference. Instructions do not have the noise of time.
6. **Random programs:** `fuzz.ts` starts to generate unions, functions, generics and collections, with at least a thousand programs per validation and no result different from the expected.
7. **Real use:** five new programs in `tests/programs/`, with references in C and TypeScript: LZW compression with `Map`, SAT solver, graph coloring with `map`, `filter` and `reduce`, generic spatial index and a generator of tables for parsers, with up to 600 lines of Types, checked on 200 grammars. None of them is a task of the [test with agents](teste-de-agentes.md).
8. **Performance:** in these five, on Linux, the geometric mean of the time is not greater than that of Node, with inputs in which Node takes at least 1 second. So its start does not favor Types. On Wine, Node is not measured.
9. **The compiler uses Types-2:** it no longer stores the program in a `u64[]` array with fixed positions and starts to use interfaces, unions and `Map`, with the same results. The time to compile itself does not go over 1.5 times the previous one. It is the last change of the stage, compiled by the version that meets items 1 to 8.

Item 9 is in a PR of its own, because it must be compiled by a version already registered with items 1 to 8. The stage only closes when it enters.

### Accepted differences

- **Criterion 6:** the random programs of the new features are in `fuzz-managed.ts`, and not in `fuzz.ts`, as in Types-1. There are 1,500 programs per validation. Another 1,500, in `fuzz-passing.ts`, are of errors and effects that go from one function to another.
- **Criterion 5:** in the functions that use `Map` or `Set`, the mean of 24 runs is compared, because the secret that is drawn changes the number of searches from one process to another. The limit of 3% is also for this mean, and the largest difference found was 1.9%. In the others, one run is enough, and the difference is zero.

### Measured performance

On Linux, the geometric mean of the five programs of item 7 is 0.60 times the time of Node: 0.48 in graph coloring, 0.56 in the spatial index, 0.60 in the table generator, 0.61 in LZW and 0.75 in the SAT solver. The keys made to collide take 1.01 times the time of the random ones, and 1.07 on Wine.
