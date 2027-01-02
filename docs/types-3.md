# Types-3: projects and tools

Types-3 adds to [Types-2](types-2.md) what is missing to write a real program: several files, tests, JSON, files, processes, network and an HTTP server with one thread. It also adds the tools with which an agent reads and changes a project. This document sets the rules and only says what changes. What it does not mention stays as in Types-2, [Types-1](types-1.md) and [Types-0](types-0.md).

- A valid Types-2 program is a valid Types-3 program, with the same result, unless it uses one of the [forms that leave](#forms-that-leave). In that case it is refused, and the message shows the form that stayed. The changes that the old tests notice are in [Compatibility](#16-compatibility). No new word is reserved.
- What is in none of the four documents is refused, never accepted with another meaning.
- Types-3 is what version 0.3 of the compiler accepts. What arrives later is marked in the text, with "From 0.3.1 on" or "from 0.4.0 on". The examples are compiled in each validation.

A summary in Portuguese is in [resumo-types-3.md](resumo-types-3.md).

## 1. Example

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

test("adds the items", () => {
  const text = `{"customer":"Ana","items":[{"name":"bread","price":700,"amount":2}]}`;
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
  if (request.path !== "/orders") return textResponse(404, "unknown path");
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
        return textResponse(422, `empty order of ${e.customer}`);
      case "Overflow":
        return textResponse(422, "total too large");
      case "JsonFailed":
        return textResponse(500, "response that does not fit in JSON");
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

`types test` runs the test, and `types run` starts the server. A `POST /orders` with the text of the test receives `{"customer":"Ana","total":1400}`.

## 2. Grammar

It replaces or adds these rules. Those not listed are those of Types-2.

```ebnf
module       = { import } { reExport | declaration | testDecl } ;
import       = "import" "{" name { "," name } [ "," ] "}" "from" STRING ";" ;
reExport     = "export" "{" name { "," name } [ "," ] "}" "from" STRING ";" ;
name         = IDENT [ "as" IDENT ] ;
declaration  = errorDecl | constDecl | interface | typeDecl | function | rawFunction ;
for          = "for" "(" [ localDecl | simple ] ";" [ expr ] ";" simple ")" block ;   (* the update is required *)
errorDecl    = [ "export" ] "class" IDENT "extends" "Error" "{" { "readonly" IDENT ":" type ";" } "}" ;
constDecl    = [ "export" ] "const" IDENT ":" type "=" constValue ";" ;
constValue   = [ "-" ] literal | "[" [ constValue { "," constValue } [ "," ] ] "]" ;
testDecl     = "test" "(" STRING "," "(" ")" "=>" block ")" [ uses ] ";" ;

params       = param { "," param } [ "," ] ;                       (* also in function literals *)
args         = arg { "," arg } [ "," ] ;
typeParams   = "<" typeParam { "," typeParam } [ "," ] ">" ;
typeArgs     = "<" type { "," type } [ "," ] ">" ;
type         = (* those of Types-2 *) | ( "own" | "ref" ) IDENT ;      (* IDENT is a resource: section 6 *)
```

- `import`, `from`, `as` and `test` are not reserved. They only have a meaning of their own at the level of the file, in the positions above.
- `import` comes before any declaration; if not, `T0102`.
- `import * as x`, `import x from`, `export default`, `export *`, `import()` and `require` do not exist. They are `T0102`, and the message shows the accepted form.
- A type or error with the name of a predefined function, declared or imported, does not hide it: where a value is expected, the name is that of the function, and after `new`, that of the class.
- A final comma is now accepted in parameters, arguments and lists of types, as in TypeScript.

### `for…of` with the index

```ts
for (const [i, name] of names.entries()) {
  print(`${i + 1}: ${name}`);
}
```

- `a.entries()` only exists right after `of`, with `[i, x]`. Elsewhere it is `T0302`: it creates neither a value nor an array of pairs.
- `a` is `T[]` or `readonly T[]`. `i` is `usize`, `x` is the element, and both are `const`. `x` has one level less than `a`, and at least 0, as in `for (const x of a)`.
- `a` is evaluated once, and the index is compared with the current size before each turn, as in `for…of`. `break`, `continue` and `return` work.
- It allocates nothing, and costs the same as `for…of` with a counter written by hand.
- `for (const [i, x] of a)`, on an array, is still `T0302`, and the message shows `a.entries()`. In TypeScript, that form opens each element as a pair, so the replacement is a suggestion.
- A `Map` is already traversed with `[k, v]`. `map.entries()` is `T0311`. Right after `of`, the `fix` deletes `.entries()`. Elsewhere, as in `const pairs = ages.entries();`, there is no correction: deleting the end would store the `Map` itself.

**Which loop to use:** `for…of` for each element; with `entries()`, if the index is needed; `for` with a counter to skip, go back, traverse an `own` or count without an array; `while` for the rest. `map`, `filter`, `reduce` and the other methods that return a value stay.

### `wrap` with modular arithmetic

`wrap<T>(x)` now does the calculation inside it without stopping on overflow, for hashes, number generators and binary formats:

```ts
function fnv1a(data: readonly u8[]): u64 {
  let hash: u64 = 0xcbf29ce484222325;
  for (const byte of data) {
    hash = wrap<u64>((hash ^ u64(byte)) * 0x100000001b3);
  }
  return hash;
}
```

- **For these operations, the result is that of the low bits of the exact value of the operands.** A calculation is modular when it is `+`, `-`, `*` or unary `-` on integers, in a type with at least the bits of `T`, and its result reaches the `wrap` going only through these calculations, through `&`, `|`, `^`, `~`, parentheses and the left side of `<<`.
- **Everything else is still checked.** Behind `/`, `%`, `>>`, a comparison, a conversion, an index or a call, the high bits matter, and what would count outside of the `wrap` counts: in `wrap<u8>((a + b) / 2)`, the sum still stops with `D0002`, and in `wrap<u8>((a << 1) >> 1)`, `<<` discards bits as always. `?:` is also left out, so that the rule is short: write a `wrap` on each side. The amount of a shift is also checked, with `D0005`, including the calculation that gives it.
- **A type with fewer bits than `T`** is still checked: in `wrap<u32>(x + y)`, with `u8`, the sum stops with `D0002`. Convert before: `wrap<u32>(u32(x) + u32(y))`.
- **Inside `checked`,** a `wrap` with a modular calculation is `T0508`, at the `wrap`: ``this `wrap` drops the high bits, so `checked` cannot see it overflow: compute it outside``. This goes for everything written in the parentheses of the `checked`, except inside a function literal, whose calculations do not belong to it. There the modular `wrap` is accepted and does not ask for a `checked` of its own (`T0510`), because it cannot fail. A `checked` inside `wrap` stays as it is: it checks its own calculations.
- Outside of `wrap`, nothing changes: an overflow is always a defect.

### Exit code with `?:`

In `main`, `return ok ? 0 : 1;` is now accepted. Each side is one of the literals that `main` declares, or another `?:` with the same rule, with or without parentheses. If not, it is `T0302`, at the wrong side.

The messages show what serves in each case. Outside of `main`, a result with two codes asks for `boolean`, and one with three or more, for a union of texts, with the choice of the code in `main`. In `main`, the example uses two of the codes that it declares: with `0 | 2`, `return ok ? 0 : 2;`.

### Union of texts without a name

`kind: "on" | "off"` is still `T0102`: a union of texts needs a name. In the type of a field, parameter or variable, the correction is automatic. It creates the type before the declaration and the comments attached to it, with the name of the field, such as `Kind`, or with that of the type in front, such as `LampKind`, if the first already appears in the file. If the file already has a type with exactly these texts, it uses that one; if it has more than one, there is no correction.

### Words that only count in their place

**From 0.3.1 on.** `raw`, `own`, `ref`, `throws` and `uses` are no longer reserved: they can be the name of a variable, a parameter, a field, a function or a value imported with `as`. Agents write them like this, as in `const raw = readLine();`, and TypeScript accepts it. They only cannot be the name of a type, of an error or of a type parameter: `T0102`, at the name. This also goes for `import { Box as own }`, where `Box` is a type. So, in the position of a type, there is never a doubt.

Each one has a meaning of its own only here, and outside of here is a name:

| Word | Has a meaning of its own | Example | Is a name |
| --- | --- | --- | --- |
| `raw` | Before `x64`, in a declaration. When the `raw` block exists, which `std` gets in Types-4 and every program in [Types-6](plano.md#c-and-raw-memory), also before `{`, at the start of a statement | `raw x64 function` | `raw = 1;`, `raw(x)`, `const y = raw;` |
| `own` | In the position of a type | `a: own u8[]` | `own: u32`, `own(x)`, `own[0]` |
| `ref` | In the position of a type. In a parameter, before a name. At the start of an argument, before a name or a place in parentheses | `a: ref u8[]`, `(ref a: P)`, `f(ref a)`, `f(ref (a ?? b)[0])` | `(ref: u32)`, `(ref) => ref + 1`, `f(ref)`, `f(ref(a))`, `f(ref[0])`, `f(ref + 1)` |
| `throws` | After the result type of a function or of a function type, before a name | `): u32 throws Bad` | `throws = 1;`, `throws(x)` |
| `uses` | Before a name, after the result type, the list of `throws`, the `)` of a [test](#5-types-test) or the register of the result of a `raw x64` function | `): void uses io.out`, `test("reads", () => { ... }) uses fs.read;`, `): u64 in rax uses cpu.sse42` | `uses = 1;`, `uses(x)` |

- **On the same line, right after a type,** `throws` and `uses` are always the word, also before something that is not a name: in `: void uses u8`, the error points to the `u8`.
- **A missing `;` does not change the meaning.** In `let f: () => void` followed, on the line below, by `uses = 1;`, what comes after `uses` is `=`, so it is a name, and the error is the `;`. In `const y = raw` followed by `{ ... }`, too: `raw` does not start the statement.
- **`raw {` at the start of a statement is never a variable,** not even with the `{` on the line below, because a variable alone is not a statement. Until the block exists, it is `T0102`.
- **`f(ref (` is decided by how the argument ends.** If, after the `)`, what comes ends in `[...]` or `.name`, it is the mark, also with `!`, `?.` or a call in the middle, as in `f(ref (a ?? b)[0])` and `f(ref (a ?? b)!.inner)`. If not, it is the call of a function `ref`: `f(ref(a))`, `f(ref(a) + 1)`, `f(ref(a).trim())`. The space before the `(` never counts.
- **If something of the program called `ref` is in sight,** the first form has two readings: `f(ref(a)[0])` would mark `a[0]`, and in TypeScript it changes what `ref(a)` returns. It is always `T0102`, and the message shows the two ways out: ``this can be read in two ways: write `let item = ref(a)[0];` before and pass `item`, or give your `ref` another name to mark `(a)[0]` ``.
- **`f(ref x)` is always the mark,** even if there is a variable `ref`. If a comma was missing, `x` is checked as an argument with the mark. This also goes for an operator written with letters, such as the `is` of Types-7: `f(ref is User)`, with a variable `ref`, is `T0102`, and the message asks for another name for it.
- **A wrong use is still refused,** and the message says the place of the word, instead of only saying what was expected:

| Line | Message (`T0102`) |
| --- | --- |
| `own a: u8[] = ...`, `function g(own a: u8[])` | `` `own` goes in the type: write `a: own u8[]` `` |
| `g(own a)` | ``an `own` value is passed without a mark: write `g(a)` `` |
| `g(ref 3)` | `` `ref` marks a variable that the function may change, and `3` is not one `` |
| `const b = ref a;` | `` `ref` only marks an argument or a parameter `` |
| `raw function g()`, `raw u8[]` | `` `raw` comes before `x64 function` `` |
| `function g() throws Bad: void` | `` `throws` goes after the return type: write `: void throws Bad` ``. The same for `uses` |

### Predefined names

**From 0.3.1 on,** there is a single rule: the name of the program prevails over the predefined one. Before, `parse` and `Map` gave way, and `print`, `write`, `alloc`, `free`, `wrap`, `runProgram` and the others of Types-0 were `T0202`.

- It goes for a function, a global constant, a variable, a parameter and an imported name, in the scope of each one. Two equal names of the program in the same block are still `T0202`.
- **Predefined errors and types do not give way:** declaring `OutOfMemory` or `u32` is still refused. In the `catch`, `case "OutOfMemory"` would not say which of the two it is.
- **What the compiler does does not change.** It frees an `own` at the end of the block, and `std` uses the predefined ones, whether the program has a `free` or a `print` of its own or not. The rules of `wrap`, `checked`, `free` and `alloc` only apply to the predefined ones, recognized by the declaration, and never by the text.
- **Inside `raw`,** in the block of Types-6, calling by the name `alloc` or `free` something that belongs to the program is `T0202`, with `related` at the declaration. There, who reads must be sure of which memory is freed. It is enough to give the function another name.
- **Wrapping the predefined one with the same name is refused.** `function print(x: string): void { print(x); }` calls itself without end. In a function with the name of a predefined one, it is `T0202`, at the first call, if every path calls the function itself before it can leave it. The paths count as in [`own`](#consuming-inside-try-and-loops): a `return`, a `throw` or a `try` before the call is a way out, and the conditions are not evaluated. A call inside a function literal does not count, because it may never run.
  - The message: `` `print` here is this function, not the predefined one: give the function another name ``.
  - Common recursion, such as `print(node.left)` inside an `if`, is accepted.
  - Wrapping with `const` works: in `const compare = (a: u32, b: u32) => compare(b, a);`, the name only starts to exist after the value, so the inner one is the predefined one. In TypeScript it would be recursion.
  - `fail(x)` before the call counts as a common call, not as a way out.
  - Some mistakes pass, and the program stops with `D0007`, which says the function:
    - in `if (isDebug) { print(x); }`, the function still calls itself, and the compiler does not tell it apart from a correct new attempt;
    - who adds `function print(x: string): void { show(x); }` to a file where `show` already called `print` makes the two call each other without end.
  - In 0.3.1, it only applies to the names that it frees. For `parse`, `checked`, `Map`, `Set` and `compare`, which could already be covered, it applies [from 0.4.0 on](#compatibility-of-the-next-versions), because a patch version does not refuse an accepted program.
- `types query` and `types signatures` show the declaration of the program. A message that would tell to write a covered name also says that it is covered, and where, and the correction is not offered.

### Global constants

A global constant can be a table: `const DAYS: readonly u8[] = [31, 28, 31];`.

- The type is a scalar, `string`, a type of literals or a `readonly T[]` of one of these, at any depth: `readonly (readonly u8[])[]`. An array without `readonly` is `T0302`, because it would be a global state that changes.
- The content is in memory that never changes, and the collector does not go through it. Nothing is executed to create it.

## 3. Modules

Each file is a **module**, with its own names. Only what has `export` can be imported.

| Path | Meaning |
| --- | --- |
| `"./b.ty"`, `"../lib/c.ty"` | A file, from the folder of who imports. Always with `/` and with the extension |
| `"std/json"` | A module of the standard library, of the same version as the compiler |
| Other | `T0204`. Packages arrive in Types-6 |

- The path must have the same capital and small letters as the name on the disk, also on Windows; if not, `T0204`, with a `fix`. So a project that compiles on one system compiles on the other.
- Two paths that lead to the same file, also through a link of the system, are the same module. The links are resolved before, in the file and in the folder of the project, and it is the resolved path that appears in the messages and in the binary.
- In a project with `types.json`, a module cannot be outside of its folder: `T0204`.
- A name that the module does not have, or that has no `export`, is `T0205`. In the second case, `related` points to the declaration. The `fix` adds `export` in the other file, if the name was declared there and is not `main`.
- An imported name counts as declared in the file: repeated, it is `T0202`. `as` gives another name. Equal to a [predefined name](#predefined-names), it prevails.
- `import` also serves for types and errors. `import type { P }`, `import { type P }` and `export type { P } from` are `T0102`, with a `fix` that deletes `type`. They would change nothing: an imported type generates no code. `import { type }` and `import { type as t }` import something called `type`, and are valid.
- `import {} from`, `export {} from` and `a as a` are `T0102`: they do nothing. In the last one, the `fix` deletes `as a`.
- `export { a } from "./b.ty"` exports again and does not create the name in this file. Exporting two equal names is `T0202`. A circle of re-exports without any declaration is `T0205`. `as main` is `T0307`, also in an `import`, and `export { main } from` is `T0205`.
- **Cycles** are accepted. Importing executes nothing, so there is no order of execution and no value not yet created.
- A file that is not the main one can also have `main`, with the usual rules, to run alone. It cannot be imported: `T0205`.
- **An `export` can only name what who imports is able to write.** If a module is imported or re-exported by another, each type or error named in one of its `export`s must have `export` where it was declared. If not, `T0205`, at the name, with `related` at the declaration and the `fix` that adds `export` to it. It is a single error, at the place of the omission, and not one in each `import`.
  - Everything that the `export` writes counts: parameters, result, `throws`, limits of generics, the type of an `export const`, the fields and the cases, also inside a function type.
  - A `type` without `export` that is another name for a type counts as that type: `type Id = u32` can be named, and one that leads to a `Color` without `export` cannot. A union, also one of text literals, is a type with its own name and needs `export`.
  - A predefined error, such as `Overflow`, can be named even if the file declares it without `export`.
  - A file that nobody imports is not checked for this, so nothing changes for a program of a single file.
- An imported file is checked as a whole, even if only one name is used.

### Identity

A type or error is identified by the module where it was declared and by its name. Importing with `as`, or through an `export … from`, does not create another. Two interfaces `User` of different files are different types, and the message of an error between them shows the two files.

`e.kind` is the name of the declaration, not that of `as`. That is why two different errors with the same name cannot arrive together at the same place:

- No list of errors can have two different ones with the same name: that of a function, of a `try` block, of a function type or the one that arrives through `E extends Error`, written or deduced. It is `T0511`. `related` points to the declaration of the second error, and `also`, a field with the same form that only exists here, to that of the first. The way out is to handle one of them before, in a function that throws another. The compiler never joins the two in a single `case`.
- The position is that of what brings the second: the call, the `throw`, the name in `throws` or the second branch of `?:`. In a generic function that joins the lists of two functions received, it is the argument that brings the second.
- In a generic function with `throws E | Bad`, who uses it with a function that throws another `Bad` receives `T0511`. It is a second exception, besides `T0318`, to the rule of Types-2 that an accepted generic function does not fail when used.
- An error without fields with the name of a predefined one of Types-1, such as `Overflow`, is still the same error in all modules.

### What crosses a module

Nothing is lost when going from one file to another. A program divided in modules has the same types, errors, effects, defects and refusals that it would have in a single file.

| | Rule |
| --- | --- |
| Errors | An exported function declares those that it throws, as was already required. Who imports sees what was declared, and `try` is required in the same way. The fields reach the `catch` without having to import the `class`. To write the name in `throws`, it must be imported |
| Effects | The same rule, with `uses`. An effect is a word of the language and is not imported |
| Function as a value | Has in its type the errors and effects **declared** by the imported function. If a module exports `F`, with `type F = () => void throws A`, `A` counts for who imports `F` |
| Generics | The body is checked in the module of origin, with the names from there. `E extends Error` and `F extends Effect` receive the lists of the caller, whatever the module |
| Read-only | The absence of `ref` in a parameter counts equally. The count of [levels](types-1.md#who-can-change-a-parameter) was already made inside each function, so it does not depend on the file. The three known ways out are the same |
| `own` | Passing an `own` to an imported function consumes it, as to any other |
| Defects | The position says the file: `src/orders.ty:23:40` |

`types signatures` shows the functions of all the modules of the program, except those of `std`. The files come in the order in which they are first imported, starting with the main one. An error or type that the function names and that its file did not import is explained at the end of the line, as in `// NotFound from src/files.ty`, and in `"from": [{ "name": "NotFound", "file": "src/files.ty" }]` with `--json`. The field does not appear when there is nothing to explain. The items come in the order in which they appear in the signature, without repetition, and, for a name of `std`, `file` is `"std/fs"`, as in the `import`. If the function returns another and has `throws` or `uses` of its own, the result comes in parentheses, as in `function pass(): (() => void) uses io.out`. Copying the signature to the code still does not change the program, after importing these names, with `as` if the file already has an equal one.

### Paths in messages

In a project, the paths are those from the folder of `types.json`, with `/` on both systems. Without a project, the main file appears as it was written in the command, and the others, from its folder. The complete path of the machine never enters the binary.

## 4. `types.json`

| Field | Required | Meaning |
| --- | --- | --- |
| `name` | Yes | Small letters, digits and `-`, up to 64, starting with a letter |
| `version` | Yes | `X.Y.Z`, as in SemVer |
| `main` | Yes | Main file, from the folder of `types.json` and inside it |
| `effects` | Yes | Effects that the program can have, without repetition. `[]` is a program without any |
| `compatibleSince` | No | The oldest version with which this one is compatible, also `X.Y.Z` and not greater than `version` |

- A BOM at the start is ignored, as in a [`.ty` file](types-0.md#1-text-of-the-program).
- A field that is unknown, repeated or of another type, an effect that does not exist, a value outside of the rules above or a text that is not JSON is `T0801`, at its position in `types.json`. It does not accept comments.
- **Effects:** if `main` declares an effect that is not in `effects`, it is `T0602`, at the name of the effect in `uses`, with `related` in `types.json`. As `main` must declare everything that the program reaches, nothing escapes this check. An extra effect in `effects` is not an error. Tests do not count, because they are not part of the program.
- `check`, `build`, `run`, `signatures`, `test`, `query` and `edit` without a file use the `types.json` of the current folder. If there is none, it is an error of use.
- With a file in the command, `types.json` is ignored, and everything works as in Types-2.
- `types check` without a file also checks every `.ty` of the folder and of those inside it, even what nobody imports. `types test` looks for tests in the same files. Only the main one needs `main`. Folders whose name starts with `.` and `node_modules` are ignored.

## 5. `types test`

```
types test [file.ty ...] [--only TEXT] [--seed N] [--jobs N] [--timeout MS] [--json]
```

`test("name", () => { ... })` declares a test, in any module. It sees the names of the file, including those not exported.

- `check` checks the tests. `build` and `run` check them and do not include them in the binary.
- Two tests with the same name in the same file are `T0202`.
- **Errors:** the body can throw any error, with the usual `try`. An error that leaves it is a failure, and the report shows its name and fields.
- **Effects:** what the test reaches must be declared after the parenthesis, as in `test("reads", () => { ... }) uses fs.read;`. If not, `T0601`, with a `fix`. `io.out` and `io.err` are not needed, because the output is captured and only appears if the test fails.
- **Isolation:** each test runs in another process, without input, in the folder of `types.json` or in the current one. A failure does not prevent the others. They run one at a time, or up to N at the same time with `--jobs`. For files of its own, `testDirectory()` gives each test an empty folder, deleted at the end.
- **Order:** random, with the seed printed. `--seed` repeats it. The report always comes in the order of the files.
- **Report:** only the tests that failed, each one with its reason, position, calls and output, and then a line with the total and the seed, as in `7 passed, 0 failed, seed 81273`. Until 0.6.0 there was also a line for each test that passed. Now only `--json` tells of them.
- **Time:** each test has 60 seconds, or that of `--timeout`. Going over it is a failure.
- **Exit code:** 0 if all pass, 1 if some fails, if there is a compile error or if no test was found, 2 on an error of use and 3 as in `check`.

With `--json`, there is one object per test and one at the end:

```json
{"test":"adds the items","at":"src/orders.ty:28:1","result":"passed","ms":2}
{"passed":1,"failed":0,"seed":81273}
```

`result` is `passed`, `failed` or `timed_out`. A failure has `reason`, with the defect or the error, `failedAt`, with the position, and `output`.

`std/test` has:

| Function | Meaning |
| --- | --- |
| `assert(ok: boolean): void` | If `ok` is false, defect `D0009` |
| `assertEqual<T extends Json>(actual: T \| null, expected: T \| null): void` | Compares the **content**, at any depth, and not if they are the same object. Numbers as `===`, but `NaN` is equal to `NaN`. The order of a `Map` does not matter. If they differ, or if there are more than 1,000 levels, `D0009`, with the path of the first difference and the two values |
| `fail(message: string): void` | Defect `D0009`, with the message. For the compiler, it is a common call: in a function that returns a value, a `return` is still needed after it |
| `testDirectory(): string` | `throws FileFailed uses fs.write`. The test's own folder. Outside of a test, `D0008` |

To check an error and its fields, the common `catch` is enough:

```ts
test("does not leave the folder", () => {
  try {
    try fileResponse("public", "../types.json");
    fail("should refuse");
  } catch (e) {
    switch (e.kind) {
      case "FileFailed":
        assertEqual(e.reason, "outside");
        break;
    }
  }
}) uses fs.read;
```

The first three can be used outside of tests. The position of the defect is that of the call.

## 6. Resources

An open file or a connection must be closed, and the collector has no set time for that. That is why these values have a **single owner**, with the rules of `own` that already exist: the compiler closes them in every path, and using one of them after it is closed does not compile.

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

| Resource | Comes from | Methods |
| --- | --- | --- |
| `FileReader` | `openRead` | `read(limit)`, `readLine()` |
| `FileWriter` | `createFile`, `createNew`, `openAppend` | `write(text)`, `flush()`, `sync()` |
| `Connection` | `connect`, `listener.accept()` | `read(limit)`, `write(text)`, `finish()`, `peer()` |
| `Listener` | `listen` | `accept()`, `port()` |

- Only the four types above exist. After `own` or `ref`, the name of another type is `T0302`, and a name that does not exist is `T0201`, both at the position of the name, also when `[]` comes after. A resource without `own` or `ref` is `T0302`. `ref readonly` before a resource is also `T0302`, because reading changes the position. Scalar types and `string` do not enter here: `own u32`, `ref i32` and `own string` are still `T0102`, as in Types-0, and so is `ref readonly` before another name.
- All the rules of `own` and `ref` of Types-0 apply: only in `const` and parameters, consumed once, without `| null`, without being a field, element or type argument, with the `ref` mark in the call. The codes are the same, from `T0411` to `T0419`. A function literal cannot capture it: `T0419`.
- The methods are called on an `own` variable or on a `ref` parameter. The changed object is written before the point, so there is no mark. The call lends it as `ref`: using it in the arguments too, as in `w.write(closeAndName(w))`, is `T0415`.
- `free(x)` closes at once. Without `free`, the compiler closes at the end of the block, also when an error goes up.
- **Writes are not discarded silently.** What `write` receives accumulates, and the writing can fail only at the end. That is why every point where the compiler would close an `own FileWriter` by itself is `T0420`, with the two exceptions below. The program chooses: `try closeFile(x)`, which gives everything to the system and throws if it fails, or `free(x)`, which discards what was not yet given.
- This includes the branch that does not close it when another branch does. In `if (ok) { try closeFile(w); }`, the `else` is missing. The position is the statement that leaves the block, the `}` of the branch that does not close or, if that branch is not written, the `if`, the `switch` or the loop. In `&&`, `||`, `??`, `?.` and `?:`, it is the operator.
- **Exception 1: the error leaves the function.** The file is closed without writing the rest, and the caller receives the error, not a result.
- **Exception 2: the error reaches a `catch` of the same function** and is `FileFailed`, or every path of that `case` ends in a `throw` that leaves the function. A `throw` caught by another `try` of the same function does not count. In the other cases, where an error such as `InvalidJson` can arrive with the file open and the `case` goes on, it is `T0420`, at the `case`, with `related` at the declaration of the file. Without this, the function could return success without the lines that `write` had already accepted. The way out is to write in another function, which throws, and handle the error in who calls it.
- A `case "FileFailed"` counts as handled even if the error is of another file: `path` says which. So that an error in the middle never spoils the file that already existed, use `replaceText`, or write to another name and call `rename` after `closeFile`.
- A defect ends the process, and the system closes everything.

### Consuming inside `try` and loops

In Types-0, an `own` declared outside of a `try` or loop cannot be consumed inside it. A function that receives an `own FileWriter` would have no way to handle the failure of `closeFile`. For every `own`, this prohibition goes, and in its place the **joining** that Types-0 already does after an `if` now applies at every point where paths meet:

> If one of the paths that **arrive** at the point has already consumed the variable, it is consumed from there on, and the compiler frees it at the end of each of the others that arrive. If none consumed it, nothing changes.

These are the ends of everything that has a part that may not run: `if`, `switch`, `?:`, `&&`, `||`, `??` and `?.`, also inside the condition of a loop. And they are the entry of the `catch`, the end of the `try`, the step of the `for` and the exit of the loop. A single case is missing, that of the point to which one returns:

> The start of the turn of a loop was already compiled with the variable alive. If a path returns to it with the variable consumed, for any reason, including a release that the compiler put at a joining, it is `T0414`, at the consumption.

There is no other rule. Using a consumed variable is still `T0411`, `T0412` or `T0413`, at the use. So that the paths are the same in every compiler:

- **Conditions are not evaluated.** An `if` can follow both sides, a `switch` any `case`, and a loop can end or repeat. Only `while (true)` and a `for` without a condition do not end without `break`, as in Types-0.
- **At the entry of the `catch`** arrives one path from each point of the block that can throw, with the state of that point. A call that consumes the variable and throws arrives with it consumed: the called function answers for it once it starts, and, if another argument throws before that, the compiler frees it there. Inside `checked`, each calculation that can fail is one of these points: in `checked((a / b) | eat(x))`, if the division fails, `x` was not yet consumed.
- **`return`, `throw`, `break` and `continue`** only arrive where they lead. That is why `return x` never counts for the `catch`, for after the `try` or for the next turn.
- **At the next turn** arrive the end of the body and the `continue` of that loop. A `break` of a `switch` or of an inner loop does not leave the outer one. A step of a `for` or a `catch` at which no path arrives is checked with the state of the entry of the loop or of the `try`, and does not count for the rest.
- **After a statement that no path leaves**, such as a `return`, a `while (true)` without `break` or an `if` in which both sides throw, the code never runs. Each statement from there to the end of the block is only checked, with the state that the variables had before that statement: using what was already consumed is an error, and what one of them consumes does not count for the next. A written `break` counts as an exit of the loop even there, because that is what Types-0 looks at: after the loop, the variables count as they were at its entry, if no other path arrives.
- **Outside of the loop** is also where a `const` of the start of the `for` is, created only once. A `for…of` is a loop like the others; it does not traverse an `own`, as today.

The state at each point is always a single one, known when compiling: the generated program stores no mark. Everything that Types-0 accepts is still accepted.

| Program, with `a: own u8[]`, `take(a)`, which consumes it and can throw, and `g()`, which can throw | Result |
| --- | --- |
| `try { try g(); free(a); } catch (e) { ... }`, without `a` in the `catch` | Accepted. If `g` throws, `a` is freed at the entry of the `catch` |
| `while (true) { if (c) { free(a); break; } a[0] = 1; }` | Accepted |
| `while (true) { try { a[0] = 1; if (c) { free(a); break; } try g(); } catch (e) { ... return; } }` | Accepted. No path that consumes arrives at the end of the `try`, and `a` is still alive |
| `while (true) { a[0] = 1; while (d) { if (c) { free(a); return; } break; } }` | Accepted, for the same reason |
| `try { if (c) { return a; } try g(); } catch (e) { ... }` and then `a[0] = 1` | Accepted, as in Types-0 |
| `try { try g(); } catch (e) { ... }`, with `free(a); return;` in one `case` and `a.length` in another | Accepted, as in Types-0 |
| `try { free(a); try g(); } catch (e) { ... a.length ... }` | `T0412`, at the use |
| `try { free(a); try g(); } catch (e) { ... free(a) ... }` | `T0413`, at the second `free` |
| `try { try take(a); } catch (e) { ... a.length ... }` | `T0411`, at the use |
| `try { try { free(a); try g(); } catch ... try g(); } catch (e) { ... a.length ... }`, only in the outer one | `T0412`, at the use |
| `try { free(a); try g(); } catch (e) { ... }` and then `a.length` | `T0412`, at the use |
| `try { free(a); try g(); } catch (e) { ... }` and then `free(a)` | `T0413`, at the second `free` |
| `while (c) { free(a); }` | `T0414` |
| `while (c && eat(a)) { return; }`, with an `eat(a)` that consumes it, and then `a[0]` | `T0411`, at the use |
| `while (c) { free(a); if (d) break; }` | `T0414` |
| `while (c) { if (d) { free(a); } }` | `T0414` |
| `while (c) { if (d) { free(a); continue; } break; }` | `T0414` |
| `while (c) { while (d) { free(a); break; } }` | `T0414`, because of the outer loop |
| `while (true) { try { try take(a); break; } catch (e) { ... continue; } }` | `T0414`, at the `take` |
| `for (...; ...; i += try take(a)) { }` | `T0414` |
| `while (c) { free(a); break; }` and then `a[0]` | `T0412`, at the use |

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

## 7. Standard library

`std` is written in Types, on internal functions of the runtime that the program cannot call. A binary only has what it uses.

Rules of every function of `std`:

- **Errors and effects** are those written here. A new feature of the library never adds an error to a function that already exists.
- **Read-only:** none changes an argument without `ref`, stores a received object after returning or returns part of it. The exceptions are written in the function itself. So the way out "another function" of Types-1 does not go through `std`.
- **Received functions** are called only during the call, in the same thread (except [two of Types-5](types-5.md#8-what-else-has-several-threads)), and their errors and effects appear in `E` and `F`. No error is caught and hidden.
- **Effects** always have a point in their name, now and in the next stages. Without it, `uses io.out, random` could be an effect or a type of the program, in a list of type arguments.
- **Wrong use by the programmer**, such as an invalid path pattern, is the defect `D0008`. What depends on data from outside is always a declared error.
- Times are in milliseconds, `u32`. Zero does not mean "no limit": it is `D0008`.

New effects: `time.read`, `time.sleep`, `random.read`, `os.env`, `net.connect` and `net.listen`.

### `std/fs`

```ts
export class FileFailed extends Error {
  readonly path: string;
  readonly reason: FileReason;
  readonly systemCode: u32;             // the number that the system gave, or 0 if the error did not come from it
}

export type FileReason = "notFound" | "denied" | "exists" | "notFile" | "notDirectory" | "notEmpty" | "full" | "invalidPath" | "outside" | "other";
```

| Function | Effect | Meaning |
| --- | --- | --- |
| `readText(path: string): string` | `fs.read` | The whole file |
| `writeText(path: string, text: string): void` | `fs.write` | Creates or replaces the file, without permission to run. A failure in the middle can leave it half written; `replaceText` cannot |
| `readFile(path: ref readonly u8[], into: ref u8[]): usize` | `fs.read` | That of [Types-0](types-0.md#arguments-files-and-processes): reads to an array that already exists, without creating a `string` |
| `writeFile(path: ref readonly u8[], data: ref readonly u8[], executable: boolean): void` | `fs.write` | That of Types-0: writes bytes of an array, and can give permission to run |
| `openRead(path: string): own FileReader` | `fs.read` | Opens a regular file |
| `createFile(path: string): own FileWriter` | `fs.write` | Creates, or empties what exists |
| `createNew(path: string): own FileWriter` | `fs.write` | Creates. If something with the name already exists, `exists`, in a single operation |
| `openAppend(path: string): own FileWriter` | `fs.write` | Creates, or writes after the end |
| `replaceText(path: string, text: string): void` | `fs.write` | Writes to a temporary file in the same folder, calls `sync` and exchanges it for the old one. If it fails, the old one stays whole, and the temporary one is deleted. It only stays if it already had the whole text, there was an old file and, at the time of the failure, there is nothing left with that name. Its name starts with that of the file. If `path` is a link, it replaces the file to which it leads. The new one has the permissions of the old one, and the temporary one is born open only to the owner. On Linux, who cannot give the new one the owner of the old one becomes the owner, and keeps the group if possible; if not, the new one gives no permission to a group, so that nobody else can read it |
| `closeFile(file: own FileWriter): void` | `fs.write` | Writes what is left and closes |
| `stat(path: string): FileInfo \| null` | `fs.read` | `null` if it does not exist. Follows links. `FileInfo` has `type`, which is `"file"`, `"directory"` or `"other"`, `size: u64` and `modified: i64`, in milliseconds since 1970 |
| `readDirectory(path: string): string[]` | `fs.read` | Only the names, without `.` and `..`, in the order of bytes, equal on both systems |
| `makeDirectory(path: string): void` | `fs.write` | Also creates the folders above. If it is already a folder, it does nothing |
| `remove(path: string): void` | `fs.write` | A file, a link or an empty folder. Never follows a link |
| `rename(from: string, to: string): void` | `fs.write` | If `to` is a file, it is replaced at once: who reads sees the old one or the new one whole. A folder never takes the place of another, empty or not: `exists`. Over a file, `notDirectory`; a file over a folder, `notFile`. In each failure, nothing changes. What was moved keeps its permissions, its attributes and its creation date (on NTFS, a name that was free for less than 15 seconds brings back the old date, and the right one is only written again if the permissions of the file allow it) |

- All throw `FileFailed`. The first four were predefined and threw `ReadFailed` or `WriteFailed`, without saying the file or the reason. Now they only exist in `std/fs`. `ReadFailed` stays for the input of the program (`readInput`, `readInputPart`, `readAll` and `readLine`), and `WriteFailed`, for the output (`sendOutput`). Both still have no fields, on purpose. `readText` and `writeText`, when imported, can be used as a value, as in `paths.map(readText)`. `reader.read(limit)` returns up to `limit` bytes, and `""` only at the end; a `limit` of zero is `D0008`. `reader.readLine()` follows `readLine`. If the reading fails in the middle of a line, the next call goes on from its start.
- `reader.read` and `reader.readLine` have `uses fs.read`; `writer.write` and `writer.flush`, `uses fs.write`.
- `flush` and `closeFile` give everything to the system: another program already reads the content, but a power failure can still lose it. `writer.sync()`, with `uses fs.write`, only returns when the disk confirms. In something that is not on a disk, such as a pipe, it only gives what is left and does not fail because of that.
- **A failure to write is final.** After `write`, `flush` or `sync` throws, every other call to them on that `FileWriter` throws the same error, without trying again. `closeFile` also throws it, and closes the file; `free` closes without an error. The system can report the failure only once and may already have discarded the data: a second `sync` that worked would be a lie. Trying again is writing the file from the start.
- After a power failure, `replaceText` can have gone back to the old text, whole: it confirms the file, but not the folder that holds the name.
- On Windows, `replaceText` and `rename` replace the file even when it is open, and who opened it stays with the old one. This requires an NTFS disk, Windows 10 or newer, and that the other programs have it open allowing it to be deleted, as `std/fs` does. On another volume, such as exFAT or a network folder, the exchange is the common one of the system, which refuses an open file with `denied`. In each failure, nothing changes.
- On Windows, replacing a file that another program opens or replaces at that same instant can fail with `denied`: in a test with a real computer, 3 in 18,000 exchanges. The old one stays whole and no temporary one is left. Who calls must expect this failure and can try again.
- On Windows, `replaceText` also gives the new one the attributes and the creation date of the old one, but not the alternate streams (`file:name`) nor the NTFS compression. A file encrypted by the system (EFS) is only replaced if the temporary one is also born encrypted, as in an encrypted folder. This is checked before writing the text, which is never on the disk without encryption. If not, the reason is `other`, and nothing changes.
- In a WSL path seen from Windows, such as `//wsl.localhost/...`, `replaceText` over a file that already exists gives `other`, and nothing changes. The exchange on exFAT, the exchange in other network folders and the exchange of an encrypted file have not yet been tested on a real Windows.
- A read-only file is not replaced on Windows: `denied`. On Linux, it is the permission of the folder that decides.
- On Linux, where the disk cannot change the name only if there is nothing with the new one, the check is made before. The worst case is taking the place of an empty folder, created at that instant.
- A path can go over 260 letters on Windows, without configuring the system.
- On both systems, `/` separates folders. A zero byte in the path is `invalidPath`.
- A reason of the system that is not in the list is `other`, and `systemCode` says which it was. The number is the one that the system gave, even if `reason` is more exact than it, and 0 when it was `std` that refused, as in a time limit that it measured. It changes from one system to the other: it serves to investigate, not to decide.
- **The unions of `std` are closed.** Until 1.0, a new case in `FileReason`, `ProcessReason`, `NetReason` or another is a declared break. After it, the list does not grow, so that an exhaustive `switch` stays valid. What the world increases by itself, such as the HTTP method, is `string`.

### `std/path`

Pure functions on text, with `/`, equal on both systems: `joinPath(a: string, b: string)`, `parentPath(p)`, `fileName(p)`, `extensionOf(p)` and `normalizePath(p)`, all `string`. `joinPath` with a `b` that starts with `/` returns `b`. `normalizePath` resolves `.` and `..` only in the text and does not know links, so it does not serve to decide if a path is inside a folder.

Two `/` at the start are kept, and three or more become one: on Windows, `//server/folder` is the root of a network folder. After `//`, `normalizePath` keeps the first two names as they are, and a `..` that would remove one of them also stays written: `//s/p/../x` does not change, and `//s/p/a/../x` gives `//s/p/x`. So the text leads to the same place on both systems.

A path that starts with a letter and `:/`, such as `C:/data`, also counts as complete, on both systems. `args()` and `environment()` return the text as the system gives it. `fromSystemPath(text: string): string` is the only path function that depends on the system: it replaces `\` by `/` on Windows and changes nothing on Linux.

### `std/time`, `std/random` and `std/env`

| Function | Effect | Meaning |
| --- | --- | --- |
| `now(): i64` | `time.read` | Milliseconds since 1970, in UTC |
| `elapsed(): u64` | `time.read` | Nanoseconds of a clock that never goes back. Only the difference has a meaning |
| `sleep(ms: u32): void` | `time.sleep` | Waits at least `ms`. Here, zero is accepted |
| `formatTime(ms: i64): string` | | `2026-12-24T09:30:00.000Z` |
| `parseTime(text: string): i64 \| null` | | The format above, with or without milliseconds, with `Z` or an offset |
| `randomU64(): u64`, `randomBytes(n: usize): string` | `random.read` | From the secure generator of the system. They serve for secrets |
| `randomBelow(limit: u64): u64` | `random.read` | From 0 up to before `limit`, all with the same chance. Zero is `D0008` |
| `seededRandom(seed: u64): () => u64` | | The sequence of SplitMix64, equal on every system and version. **Does not serve for secrets** |
| `environment(name: string): string \| null` | `os.env` | An environment variable |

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

- `RunOptions` has optional fields: `input: string`, `directory: string`, `timeout: u32` (60,000) and `outputLimit: usize` (16 MiB, for each output).
- `RunResult` has `code: u32 | null`, `output: string` and `errors: string`. `code` is `null` if the process ended by a signal.
- A `program` with only the name is looked for in the folders of `PATH`, never in the current one. With `/` or, on Windows, `\`, it is a path. The process inherits the environment variables.
- No shell is used: each element of `args` reaches the program as one argument, without being interpreted. A zero byte and, on Windows, a text that is not UTF-8 are `invalidArgument`, because the system has no way to pass them. On Windows, the arguments are written for `CommandLineToArgvW`, and `.bat` and `.cmd` files are `denied`, because `cmd.exe` would interpret them in another way.
- The two outputs are read at the same time that the input is sent, so neither blocks the other.
- `run` returns when the process ends, with what the outputs had until then, even if a process created by it still holds them open.
- If the time ends or an output goes over the limit, the process and all that descend from it are ended before the error goes up. On Linux, this includes those that left the group with `setsid`: `run` creates an intermediate process, which adopts them and ends them. So nothing changes for the other processes of the program. It takes at most 10 seconds to do this, and then the error goes up all the same. What can be left is what this program is not allowed to end, such as a process that became of another user, and, on a system without `/proc`, what the process created. This is a limit of time, and not isolation: a hostile program that runs as the same user can interfere with the one that called it. Run it as another user or in a container.

## 8. `std/json`

```ts
export function parseJson<T extends Json>(text: string): T throws InvalidJson;
export function parseJsonExact<T extends Json>(text: string): T throws InvalidJson;
export function stringifyJson<T extends Json>(value: T): string throws JsonFailed;

export class InvalidJson extends Error {
  readonly path: string;     // "$.items[2].price"
  readonly offset: usize;    // byte of the text
  readonly reason: string;   // "expected a number, found a string"
}

export class JsonFailed extends Error {
  readonly path: string;
  readonly reason: string;
}
```

### The limit `Json`

`Json` is a predefined limit, like `Key`. A type meets it if it has a form in JSON:

| Type | In JSON |
| --- | --- |
| Integers | Number with only an optional `-` and digits, which fits in the type. `1.0`, `1e3` and a value that is too large are `InvalidJson`. All 64 bits are preserved. `-0` is 0, also when unsigned |
| `f64` | Number, rounded as in `parse<f64>` |
| `boolean`, `string` | The same |
| Type of literals | Text of the list |
| Interface | Object, with the names of the fields |
| Union | Object, with the tag at any position. The value of the tag chooses the case |
| `T[]`, `readonly T[]` | Array |
| `Map<string, V>`, `readonly Map<string, V>` | Object |
| `T \| null` | `T` or `null` |

- All the fields, elements and cases must also meet it. `Set`, functions, resources and `Map` with another key do not: `T0319`, and the message says the path of the field.
- An argument with `| null`, as in `parseJson<u32 | null>`, is `T0319`, as in the other limits. So a generic function with `T extends Json` can return `T | null`. A `null` in place of the whole value is read with `JsonValue`.
- A type parameter only meets `Json` if it is declared with `extends Json`. In the body of the function, it only allows calling generic functions that ask for it, of `std` or of the program.
- `parseJson` and `parseJsonExact` require the type to be written: without `<T>`, `T0317`. If it were deduced from the destination, `const x: u32 | null = try parseJson(text)` would read a `u32` and refuse `null` without this being seen.
- An interface of another module can be read and written, exported or not.

### Reading

- The whole text must be a JSON value of RFC 8259, in valid UTF-8 and without BOM. A `\u` that forms half of a pair is refused, because there is no way to store it in UTF-8.
- **A missing field** is `InvalidJson`, unless it is optional (`note?: T`), which becomes `null`. A field `T | null` without `?` must be in the text. An optional field also accepts `null` in the text, in `parseJson` and `parseJsonExact`, and stays as if it were not there. Who needs to tell the two apart reads as `Map<string, JsonValue>`.
- **An unknown field** is ignored by `parseJson` and refused by `parseJsonExact`.
- **A repeated field** in an interface or union is refused, if the type knows it. In a `Map`, the last one counts, as in JavaScript.
- In an `f64`, a number that goes over the largest finite one is refused.
- More than 1,000 levels are refused, without using stack in proportion to the text.
- The time is proportional to the size of the text, also with the tag of each union at the end of the object. Besides the returned value, the reading uses memory of up to 64 times the size of the text, plus 1 KiB. With `JsonValue`, the limit includes the value. With a type of the program, it cannot include it: `{}` creates an object with all the optional fields.
- The created value is new: it has levels "no limit" and nothing of it points to another object of the program.
- `InvalidJson` has the first problem, in the order of the text, with one exception: in the object of a union, the type of the fields is only known by the tag. Until it is found, only the syntax is checked, so a syntax error before the tag, or an error in the tag itself, including its absence, is reported before a field of a wrong type that came first. Once the tag is found, the order of the text applies again. A missing field is reported at the `}` of the object. `reason` says what was expected and the type of what came, never the value. `path` has names of fields and can have keys of the text. Both can be returned to who sent the text.
- `path` goes to the field or element that was being read or written, also when the comma after it is missing. For a missing field or a missing tag, it is the path of the object, with the name in `reason`; for a repeated or unknown field, the path with it. A key that is not a simple name appears as it is in the text, with escapes, in `["a b"]`. The cut at 200 bytes never splits a character, and `path` is always valid UTF-8: in `JsonFailed`, each invalid byte of a key of `Map` appears as U+FFFD.

### Writing

- Without spaces, with the fields in the order of the declaration. An optional field that is `null` is left out; a `T | null`, written as `null`. A `Map` follows the order of the collection.
- An `f64` is written as in `${}`. `NaN`, an infinity, a `string` that is not UTF-8, more than 1,000 levels, which includes a cycle, and a result with more than 256 MiB are `JsonFailed`. The last case does not require an enormous value: thirty objects in which each one points twice to the next would give more than a billion nodes. JavaScript would write `null` or replace the bytes without warning.
- For every value written, `parseJson` returns a value with the same content. Only `-0` comes back as `0`.

### JSON without a known type

```ts
export type JsonValue =
  | { readonly kind: "null" }
  | { readonly kind: "boolean"; readonly value: boolean }
  | { readonly kind: "number"; readonly text: string }
  | { readonly kind: "string"; readonly value: string }
  | { readonly kind: "array"; readonly items: JsonValue[] }
  | { readonly kind: "object"; readonly fields: Map<string, JsonValue> };
```

`JsonValue` meets `Json` with a form of its own: `parseJson<JsonValue>` accepts any JSON, and `stringifyJson` writes it back. It can also be the type of a field. `text` keeps the number as it was written, of any size, without losing digits: `parse<f64>(n.text)` or `parse<u64>(n.text)` convert it. When writing, a `text` that is not a JSON number is `JsonFailed`.

Each case of `JsonValue` has the form of `JsonValue` itself, also where only one is possible: `const v: JsonValue = { kind: "number", text: "1" }` is written `1`. A case with `| null` is also `T0319`.

`JsonValue | null` and an optional field of this type are `T0319`, because `null` and `{ kind: "null" }` would be written in the same way. To know if a field came, read the object as `Map<string, JsonValue>`.

## 9. `std/net`

```ts
export class NetFailed extends Error {
  readonly address: string;
  readonly reason: NetReason;
  readonly systemCode: u32;
}

export type NetReason = "nameNotFound" | "refused" | "unreachable" | "addressInUse" | "denied" | "timedOut" | "closed" | "other";
```

| Function or method | Effect | Meaning |
| --- | --- | --- |
| `connect(options: ConnectOptions): own Connection` | `net.connect` | `ConnectOptions` has `host: string`, `port: u16` and `timeout?: u32` (30,000), which is for the connection and then for each wait |
| `listen(options: ListenOptions): own Listener` | `net.listen` | `ListenOptions` has `port: u16`, `host?: string` (`"127.0.0.1"`) and `timeout?: u32` (30,000), for the accepted connections. Port 0 asks for a free one. To serve other machines, `host: "0.0.0.0"` or `"::"` must be written |
| `listener.accept(): own Connection` | `net.listen` | Waits for a connection, without a time limit |
| `listener.port(): u16` | | The port in use |
| `connection.read(limit: usize): string` | | Waits for something to arrive and returns up to `limit` bytes. `""` only when the other side finished sending |
| `connection.write(text: string): void` | | Only returns when the system accepted everything |
| `connection.finish(): void` | | Tells that it will send nothing more. Reading is still possible |
| `connection.peer(): string` | | Address and port of the other side |

- All, except `port` and `peer`, throw `NetFailed`. `read`, `write` and `finish` have no effect of their own: only who has a connection calls them, and getting it already required one. Who receives a `ref Connection` shows this in the type.
- A name is looked for in the file of names of the system and then in the DNS servers configured in it. All the addresses found are tried, inside the same time limit. If all fail, the error is that of the first that failed for a reason other than `unreachable` or, if there is none, `unreachable`.
- On Linux, the answer of a DNS server is not a number of the system, and `systemCode` is 0. On Windows, it is the system that looks for the name, and it gives one, such as 11001.
- A name whose last part is a number, such as `1.2.3` or `0x7f.1`, is not looked for: it is `nameNotFound`. Some systems read it as another address, `1.2.0.3`, and a check made before by the program would not see this. An IPv4 address has four decimal numbers, without zeros on the left.
- `host: "::"` also serves IPv4, on both systems, whatever their configuration says. An IPv4 connection accepted like this appears in `peer` as IPv4, `1.2.3.4:5`, and not as `[::ffff:1.2.3.4]:5`.
- The program does not end by `SIGPIPE`: writing to a closed connection is `closed`.
- There is no TLS in this stage. It comes in Types-6.

## 10. `std/http`

### Types

```ts
export interface Header {
  readonly name: string;
  readonly value: string;
}

export interface Request {
  readonly method: string;              // as it came: "GET"
  readonly path: string;                // as it came, without the query: "/users/a%20b"
  readonly query: string;               // without the "?"
  readonly headers: readonly Header[];  // in the order in which they came, with the name in small letters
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

`method` is `string` because the list of methods grows outside of the language: `QUERY` is from 2026, and a proxy must pass on even one that it does not know. The `switch` on it requires `default`, which is the place of the 405. In exchange, a wrongly written `"GTE"` is not refused when compiling.

### The answer function

```ts
export function serve<F extends Effect>(
  listener: own Listener,
  options: ServeOptions,
  answer: (request: Request, server: ServerControl) => Promise<Response> uses F
): void throws NetFailed uses io.err, net.listen, F;
```

- `answer` receives the whole request, already checked, and returns the response. A function with only `request` also serves, by the rule of fewer parameters of Types-2.
- **`answer` is a common function, which returns a `Response`.** Since Types-5 it can also be [`async`](types-5.md#7-http-server), and the type above is that one: a common function serves in its place.
- **Errors:** `answer` does not throw. Each error must become a response, in the `catch` of the program. A function that throws is `T0302`, and the message says which errors are left to handle. The only 500 that the server sends by itself is that of a [response that cannot be written](#sending-the-responses).
- **Effects:** those of `answer` reach who calls `serve`, through `F`, and therefore `main` and `types.json`. That of `io.err` belongs to the server itself, to report an invalid response.
- **`NetFailed`** is only thrown if the `Listener` itself stops working. If descriptors run out or a connection fails to be accepted, the server goes on and tries again when another one closes, or in 100 milliseconds.
- **Read-only:** `request` cannot be changed. It is never reused by the server, so the program can store it. The response is copied for sending before another call of `answer`, so the program can return the same object several times.
- **Defects** end the process, as in every program, until 0.7.0. Since Types-5, [only the answer ends](types-5.md#a-defect-in-an-answer).
- `server.stop()` makes the server stop accepting connections and finish the responses in progress, for up to `stopTimeout`. Then `serve` returns. Ctrl+C and the request of the system to end do the same while `serve` runs; a second request ends at once.

The server takes care of many connections at the same time, but calls one common `answer` at a time. While it runs, nothing else moves: the other connections, the time limits and the first Ctrl+C wait. This time does not count in the time limits of the other clients.

**Log:** before waiting for connections, the server sends what `print` accumulated. `answer` cannot capture a `FileWriter`; the common way is to write to the standard output, which who starts the program stores where they want.

**Tests:** `answer` is a common function and can be called with a `Request` object. To test the protocol without a network, there is `simulate`, which goes through the same code as `serve`:

```ts
export function simulate<F extends Effect>(
  input: string,
  options: ServeOptions,
  answer: (request: Request, server: ServerControl) => Promise<Response> uses F
): string uses io.err, F;
```

`input` is the bytes that the client sends in a connection before it finishes sending, and the result, those that the server answers. A request cut at the end is treated as in `serve` when the client ends in the middle: it does not reach `answer` and has no response. No time passes. `peer` is `"127.0.0.1:0"`, and `Date` is always `Thu, 01 Jan 1970 00:00:00 GMT`, so that the result does not depend on the clock.

A test with a real client and a real server needs two processes, until there are threads.

### Ready for Types-5

A common `answer` is still valid in Types-5. There, it can also be `async`: a common function serves where an `async` one is expected, as one that does not throw serves where one that throws is expected. Only one new function enters:

| Function | `answer` | Threads |
| --- | --- | --- |
| `serve` | That of this stage. In Types-5, also `async`. Captures any object, such as a `Map` with the state of the server | One |
| `serveThreads`, in Types-5 | Common or `async`, that only captures what crosses threads | Several, with the chosen number and cores |

`Request`, `Response`, `ServeOptions` and the other parameters are the same in both. An answer function already written serves in `serveThreads` without being changed, if it only captures what crosses threads. Three decisions of this stage allow this:

- `request` has the complete body and is never reused. A response that still waits does not see it change.
- The response is a returned value, not an object to which one writes. There is no response half written nor sent twice.
- New fields in `ServeOptions` and `Response` are always optional. This is how sending a response in parts can arrive.

### Routes

There is no table of routes, for simplicity: the routes are common code, without a second way of writing the same thing. A table can be added later without changing `serve`.

```ts
function answer(request: Request): Response uses fs.read {
  const user = matchPath("/users/:id", request.path);
  if (user !== null) {
    if (request.method !== "GET") return textResponse(405, "use GET");
    return showUser(user[0]);
  }
  const file = matchPath("/files/*", request.path);
  if (file !== null && request.method === "GET") return sendFile(file[0]);
  return textResponse(404, "unknown path");
}
```

| Function | Meaning |
| --- | --- |
| `matchPath(pattern: string, path: string): string[] \| null` | `:name` is a non-empty segment, and `*`, only at the end, is the rest, perhaps empty. Returns the values in order, already decoded. The separation by `/` comes before the decoding, so `%2F` never creates a segment. A pattern without `/` at the start or with `*` in the middle is `D0008` |
| `findHeader(headers: readonly Header[], name: string): string \| null` | The first with that name, without telling capitals apart |
| `header(name: string, value: string): Header throws InvalidHeader` | A checked header. Use it when the value comes from outside, as in a `Location`: an `LF` in it becomes an error that the program handles, and not a 500. A name that belongs to the server, such as `Content-Length`, is also refused. `InvalidHeader` is an error with `name: string` and `reason: string`, which never has the value |
| `queryValues(query: string, name: string): string[]` | All the values, decoded, with `+` as a space |
| `textResponse(status: u16, text: string): Response` | `text/plain; charset=utf-8` |
| `jsonResponse<T extends Json>(status: u16, value: T): Response throws JsonFailed` | `application/json` |
| `fileResponse(root: string, path: string): Response throws FileFailed uses fs.read` | A file inside `root`, with the type given by the extension. If the path, after resolving `..` and links, leaves `root`, it is `outside`. The check and the opening are a single operation, so a link replaced in the middle does not deceive it |

**Which one to use to answer:** `jsonResponse` when the body is a value of the program, `fileResponse` when it is a file and `textResponse` when it is a text to be read, such as the reason of an error. The `Response` object written by hand is for what none of the three says: another type of content, such as `text/html`, another header, such as `Location`, or a response without a body, such as the 204.

### Limits

`ServeOptions` only has optional fields. Every limit comes on, and zero is `D0008`:

| Field | Default | When exceeded |
| --- | --- | --- |
| `targetLimit: usize` | 8 KiB | 414 |
| `headerLimit: usize` | 16 KiB, with up to 100 fields | 431 |
| `bodyLimit: usize` | 1 MiB | 413 |
| `memoryLimit: usize` | 256 MiB, adding headers, bodies and responses not yet sent of all the connections | Closes connections, as described below |
| `connectionLimit: u32` | 10,000 | New connections wait |
| `headerTimeout: u32` | 10,000 from the first byte of the request to the last header | 408, and the connection closes |
| `bodyTimeout: u32` | 30,000 for the whole body, plus 1 second for each 16 KiB | 408, and the connection closes |
| `idleTimeout: u32` | 30,000 without any byte of a request, in a new connection or after a response | The connection closes |
| `writeTimeout: u32` | 30,000 for the whole response, plus 1 second for each 16 KiB. Reading little by little does not renew the time limit | The connection closes |
| `stopTimeout: u32` | 10,000 | The connections that are left close |

These responses belong to the server, with a fixed body, and do not go through `answer`. After any of them, and also after 400 and 505, the connection closes: what the client already sent is never read as another request.

- If the first bytes of the next request arrive while `answer` runs, its time limit starts when the server reads again.
- When closing after a response, the server ends the sending and discards what still arrives for up to 2 seconds. Closing at once would make the system of the client throw away a response that it has not read yet. During the discarding, the connection still counts in `connectionLimit`, and what arrives in it is not stored.

**Lack of memory:** the server never stops serving to wait for a client to read or send. When a request or response does not fit in `memoryLimit`, it closes connections at once, until it fits:

1. It adds up what each address takes, including what is asking for space, and chooses the one that takes the most. In IPv6, addresses with the same first 64 bits count as one. An IPv4 client counts by the whole IPv4 address, also when the server serves on `"::"`.
2. Inside it, it closes the connection with the greatest product of the bytes that it still holds and the time since it started to hold them, not counting the one that asks for the space.
3. If only the one that asks is left, it receives 503.

So who fills the memory from a single address cuts itself, even if it renews the connections. The cost exists, and only with the memory full:

- Many honest clients behind the same address, such as that of a company, count as one, and their large downloads are the first to fall. Who receives small responses takes almost no memory and is rarely chosen.
- Behind a proxy, all have its address, and only step 2 applies. The same happens, in practice, with an attack from many addresses. In both cases, who downloads a large response can be cut, even if it reads fast. Against this, the limit per client must be in the proxy, or `memoryLimit` must be greater.

### Reading the requests

HTTP/1.1 and HTTP/1.0, by RFCs 9110 and 9112. Where they allow a choice, the strictest applies:

- A malformed request receives 400, and the connection closes. It never reaches `answer`.
- These are malformed: `LF` without `CR`, a loose `CR`, `NUL`, a folded line, a space before `:`, a name or method with an invalid character, `Host` missing in HTTP/1.1 or repeated, `%` without two hexadecimal digits and `%00` in the target. So is an empty line before the request, which RFC 9112 suggests ignoring: only very old clients send it.
- **Characters of the target:** in the path, those of RFC 3986 are valid and also `|`, `[` and `]`. In the query, every visible ASCII character is valid, except `"`, `<`, `>` and `#`. The exceptions exist because browsers send these characters without encoding, and refusing them would break common addresses. The others are 400, and among them `\`, which some programs treat as `/`, and every byte above 127.
- **Size of the body:** `Content-Length` with `Transfer-Encoding`, `Content-Length` repeated, even if equal, with a sign, with a list or that does not fit in `u64`, `Transfer-Encoding` repeated and a `Transfer-Encoding` that is not exactly `chunked` are malformed. In HTTP/1.0, so is any `Transfer-Encoding`.
- The size of a chunk has from one to 16 hexadecimal digits. Chunk extensions are ignored and count in `headerLimit`. Fields after the last chunk are read with the same rules and discarded.
- A well-formed method reaches the program, known or not, with the letters as they came. A method with more than 32 bytes is 400, and so is `CONNECT`, with any capital and small letters: a 2xx response to it opens a tunnel, and a proxy would read the body as something else. Only `HEAD` and `OPTIONS` written exactly like this have a treatment of their own. Another version of the protocol is 505. The target can be a path, `*` in `OPTIONS` or a complete address, which starts with `http://` and has no user or password. Of this one, the path and the query stay, and the server must be equal to that of `Host`, where `:80` is the same as no port; if not, 400. The RFC would have `Host` ignored, but the program could decide by a name that the proxy did not use.
- Requests sent in sequence are answered in the same order, one at a time.
- `Expect: 100-continue` receives the 100 only after the headers pass in everything; if the declared size exceeds the limit, it receives the 413 right away. In HTTP/1.0, `Expect` is ignored.

### Sending the responses

- The server adds `Date`, `Content-Length` and `Connection`. The clock used in `Date` and in the time limits is part of `net.listen`.
- To a `HEAD` request, the body is not sent, but `Content-Length` says its size. There is no body in 204 and 304 either, which go out without `Content-Length`. With a non-empty body, they are invalid.
- A response that cannot be written safely is never sent: `status` outside of 200 to 599, a name or value of a header with an invalid character, such as an `LF` that came from data from outside, a header that belongs to the server, or a size greater than `memoryLimit`. The client receives 500, and the error output, a line with the reason and the requested path, without the values. The connection goes on, because the request was read whole.
- **Headers of the server:** `Date`, `Content-Length`, `Connection`, `Transfer-Encoding`, `Keep-Alive`, `Upgrade`, `Trailer`, `TE` and `Proxy-Connection`. They describe the connection or the size of the message, and a value of the program could make the client and a proxy separate the responses in different places. `header` also refuses them.

### Client

```ts
export function sendRequest(options: ClientOptions): Response throws NetFailed | InvalidResponse uses net.connect;
```

- `ClientOptions` has `url: string` and, optional, `method: string` (`"GET"`), `headers: readonly Header[]`, `body: string`, `timeout: u32` (30,000, for the whole exchange), `headerLimit: usize` (64 KiB) and `bodyLimit: usize` (16 MiB).
- `InvalidResponse` has `url` and `reason`: an invalid address or `https`, a response that is malformed or above the limit, a refused header or a method that the server would refuse, such as `CONNECT` with any letters. A non-empty `body` is sent with any method. An expired time is `NetFailed`, with `timedOut`.
- A 1xx response is read and ignored. The response to `HEAD`, 204 and 304 have no body, whatever `Content-Length` says. The size follows the same strict rules of the requests; without a size, the body goes until the connection closes.
- `Host` always comes from `url`. A `Host` in `headers`, or one of the headers of the server, is `InvalidResponse`: with two names, who is on the way and who answers could each choose one.
- It uses one connection per call. It does not follow redirects: the 3xx response is returned, and the program decides.
- There will not be a second function for `async`, such as `fetch`. In Types-5, [the same function](types-5.md#5-waiting) is called with `await`.

## 11. Stack overflow

A stack overflow becomes the defect `D0007`, with code 101:

```
defect D0007 stack_overflow at tree.ty:14:10
```

- The position is that of the name of the function that did not fit in the stack. In a recursion among several, it can be any of them.
- Inside the collector or `std`, the position is that of the function of the program that called them. The runtime reserves stack for the message.
- It applies on Linux, on Windows, in `run` and in every thread. As in any defect, the accumulated output is sent.
- The runtime only recognizes the access to the guard page of its own stack. Another invalid access would be an error of the compiler or of the runtime. It still ends by a signal, so that it is not taken for a defect of the program.

## 12. Error messages

The compiler now reports all the **independent** errors, up to 100:

- An error does not cause another. An expression with an error has an unknown type, and nothing that depends on it is reported. A program with a single mistake receives a single error.
- After a syntax error, the reading starts again at the next declaration of the file.
- The order is that of the files, as in `signatures`, and then that of the position. The error that Types-2 would report is always among them, with the same code and the same position. The exception is the `T0201` of a name declared after a syntax error, which Types-2 never got to see.
- If there are more than 100, the last line says how many were left out. The exit code does not change.

A single possible correction comes in `fix`, in the format of Types-0. The file is in `at` and may not be that of the error. The rule is the same for all: applying it eliminates that error and does not change the meaning of anything that already compiled. One that changes a signature, such as that of `T0203`, `T0502` and `T0601`, can lead the compiler to ask for an adjustment in the callers, which is another error, with its own correction. Besides those that already exist:

| Code | Correction |
| --- | --- |
| `T0102` | The `;` missing at the end of a line or before a `}`, with the [conditions below](#when-the-correction-is-only-a-suggestion). Between two elements of the same line there is no correction, because something else may be missing |
| `T0102` | Removing the extra `}` at the end of the file, if there is only one, there is no other error and the last declaration has no `if`, `else`, `for`, `while`, `switch` or loose block. If not, the mistake may be a missing `{` |
| `T0102` | `===` in place of `==`, and `!==` in place of `!=`, if both sides can be compared. If not, it is a suggestion |
| `T0102` | ` \| ` in place of each `,` between the errors of a function, as in `throws A, B`. In the type of a function there is no correction, because what comes after the comma can be the next parameter |
| `T0102`, `T0201` | `let` in place of `var` (`const` outside of a function), and `null` in place of `undefined`. They are suggestions |
| `T0201`, `T0311`, `T0205` | The name, if only one of the possible ones differs from it by one letter or by the order of two |
| `T0201` | The `import`, if no name is similar and a single module of `std` exports that one. It is a suggestion |
| `T0204` | The extension, or the capitals |
| `T0204` | The missing `./`, if the file exists from the folder of who imports. It is a suggestion if the path can point to another file of the project |
| `T0205` | The missing `export`. It is a suggestion if it is missing in an imported name, and automatic if it is missing in a type or error named by an `export` |
| `T0102`, `T0201`, `T0311` | A form of TypeScript with only one equivalent, in the table [below](#forms-of-typescript) |
| `T0302` | The conversion between integers, if every value fits, such as `u64(x)` with `x: u32`. That of the result of a calculation, such as `a + b`, is a suggestion |
| `T0310` | None. `!` would only exchange the error for a defect |
| `T0501`, `T0503` | Adding or removing `try`. In `T0501`, only where the error can go out: inside a `try` block or a function that is not `main`, a test or a literal that cannot throw |
| `T0502`, `T0601` | Adding to the declaration. In `T0502`, only if the name is already imported |
| `T0509` | Removing the `default`, if it is empty |

#### When the correction is only a suggestion

A **suggestion** has `"review": true`: it eliminates the error, but may not be what was wanted, and `--fix` does not apply it. These are suggestions:

- **Replacing a name.** In `function check(a: u32): u32 { return b; }`, replacing `b` by `a` compiles and may be wrong. A name with fewer than four letters does not even receive a suggestion.
- **The `import` of `std`** and the **`export` of an imported name**, because the mistake may be in the `import`. When an `export` names a type or error without `export`, the correction is automatic: it only gives a name to what the module already exposes, and the result of the program does not change.
- **The `;`**, in three cases:
  - The statement without `;` is a declaration, an assignment, a `return` or a `throw`, and the line below is a call that can have a value, with or without `try`. In `total = total` followed by `next();`, with `next(): i32`, a `+` could be missing. A method call and a conversion, such as `u32(x);`, count as having a value; that of a `void` function by its name, such as `print(a);`, does not.
  - The line above ends in an expression, and the name that starts the one below is a method or field of its type, because a `.` could be missing. In `a.sort()` followed by `reverse();`, with a function `reverse` in the file, both programs compile. This also goes for `make()` followed by `x = 3;`, if the object has a field `x`. Where the compiler does not know the type, it is enough that some type has a member with the name.
  - After the place of the `;` comes a `//` on the same line, even with a `/* */` between the two, and the comment looks like code: it has a `;`, or does not have two words separated only by spaces. Who comes from another language writes `cents // 100;` to divide, and with the `;` the division disappears. With `// the first one`, the correction is automatic.
- **The `./`**, if another file of the project, in any of its folders, has a path that ends in the same way, such as `lib/one.ty` for `"one.ty"`. The folder of the project is that of `types.json` or, with a file in the command, that of this file, without the folders that `types check` ignores. A path that starts with `/` or `std/`, or that does not end in `.ty`, does not receive this correction.
- **The conversion of `T0302`:**
  - When the expression is in parentheses of its own, which are not those of a call: in `const c: u64 = (a);`, the name of a function could be missing before them.
  - When the converted value is the result of an operator, unary or binary, or when it enters another calculation of the same type: in `return a + b;`, with `u8` and result `u32`, `u32(a + b)` and `u32(a) + u32(b)` differ if the sum does not fit in `u8`.
  - For the same reason, the result of `?:`, of `checked`, of a function of `Math` and of a generic call whose type was deduced from the arguments, because there too the inner type decides the calculation.
  - The left side of `<<` and `>>`, whose type decides the bits that go out and the largest accepted amount: `u64(a) << n` keeps bits that `u64(a << n)` loses. Converting only the amount of a shift is still a correction, unless it comes from one of these calculations itself.

A correction that deletes text is also a suggestion when what it deletes may be the rest of another mistake. This is the case of removing `try` before a `(`, because in `try (f(1))` the name of a function may have disappeared before the parenthesis, and of removing the parentheses of `f((a))` to write `f(ref a)`.

#### Forms of TypeScript

What exists in TypeScript and not in Types has a message of its own, which says what to write in its place: `var`, `==`, `!=`, `undefined`, `eval`, `arguments`, `prototype`, a variable without an initial value and the implicit conversions, such as that of a number used as a condition or added to a text. One of these names that the program declares is a name like the others.

Since 0.5.2, so do the forms below. They are still refused, with the same code. Where only one form does the same, it comes in `fix`:

| In TypeScript | Correction |
| --- | --- |
| `console.log(x)`, with one value | `print(x)`, unless the program declares its own `print` |
| `x.toString()`, of a number or a `boolean` | `` `${x}` `` |
| `a ??= b`, `a \|\|= b`, `a &&= b`, if `a` is a name or a field of one | `a = a ?? b`, and so on, with parentheses around a `b` of more than one token |
| `type P = { ... };`, with one object | `interface P { ... }` |
| `area(): f64;` in an `interface` | `area: () => f64;` |
| `async` and `await` | Removing the word |
| `const NAME = "a";` and `const ON = true;` in the file | The type, `string` or `boolean` |
| A function without the type of its result, and without `return value` | `: void` |
| `interface B extends A { ... }`, with `A` in the same file | The fields of `A` in its place. It is a suggestion |

The others have only the message: other uses of `console`, `JSON`, `Object`, `Array.from`, `parseInt`, `parseFloat`, `Date` and `Promise`; the types `Record`, `Partial`, `Pick`, `Omit` and `unknown`; `charAt`, `charCodeAt`, `substring`, `replace`, `concat`, `at`, `unshift`, `flat`, `Math.pow`, `Math.round` and `Math.random`; `**`, `as`, `typeof`, `do`, `for...in`, `finally`, `enum`, `++` as a value, regular expressions, `throw new Error(...)`, `new Array<T>(n)` without `fill`, `const [a, b] = ...`, a function inside another, an arrow function that calls itself, a variable of the file, a constant of the file that is not a literal, and a parameter that is optional, has a default or starts with `...`.

When the correction of `T0501` or `T0502` makes the error leave the function or reach a `catch`, `fix` also has `note`, which says what is missing: ``"the error now leaves the function: each caller must handle it or pass it on, and `main` must handle it"``.

`types check --fix` applies the corrections, except the suggestions, until there are no more. A correction, with those that it asks for next, only stays if it:

- eliminates the error that generated it;
- brings no syntax error;
- brings no other error that was not there. Only the corrections of syntax, such as the `;` of `T0102`, and the path of `T0204` can show errors that they hid. In any other correction, an error that was not there undoes it.

If not, it is undone, and the others go on. The files are only written after the whole result was checked, if all can be written and if the number of errors fell. The errors that a correction showed also count: a `;` that shows two can lead to writing nothing. When there were errors and nothing was written, the error output says `types: --fix changed no file`. The exit code is that of `check`, or 2 if a file cannot be written.

## 13. `guide`, `format` and `pack`

- **`types guide`** prints the manual of the version, with at most 8 thousand tokens in `o200k_base`. `types guide std/fs` prints the signatures of that module, with a line about each one. Both are generated from the files of the repository, and every example in them is compiled and run in the validation.
  - `types guide Numbers` prints only the section with this title. The start of the manual and `types help` list the titles.
  - Other words, as in `types guide T0302` or `types guide sort compare`, print the paragraphs, items, rows and examples that have all of them, under the titles of their sections. After about 4 KiB, it only says how many are left.
  - The first words of a title are enough if only one section starts with them, as in `types guide Projects`. Quotes and punctuation around a word of the title do not matter. Until 0.7.0, the whole title was needed.
  - Capitals do not matter, and quotes are not needed. If nothing is found, the error output lists the titles, and the code is 2. Until 0.6.0, only the name of a module was accepted.
- **`types format [file.ty ...] [--check]`** rewrites in the only style, without options: two spaces per level, `LF`, up to 100 columns, one element per line when the list does not fit, with a comma at the end, and at most one empty line in a row. Only spaces, line breaks and the final comma change. `--check` does not write, and exits with 1 if something would change. A file with a syntax error is not touched. A BOM at the start goes away, also where `types check --fix` writes the file.
- **`types pack`** writes to the standard output the form without formatting. Comments and empty lines are kept. For every valid file, `format` of the result of `pack` is equal to `format` of the original, and the three forms generate equal binaries, except for the positions of the defects.

## 14. `types query` and `types edit`

> **Only in 0.3.** The two commands did not meet the [goal of tokens](#how-the-stage-closes) with which they were accepted. They stay in 0.3.x, outside of `types guide`, and [leave in 0.4.0](#compatibility-of-the-next-versions).

They are the last items of the stage. They serve to read and change a function without opening the whole file.

```
types query NAME [file.ty] [--json]
types edit  NAME --expect HASH [file.ty] [--json] < text
types edit  --batch [file.ty] [--json] < changes
```

`NAME` is a function, type, error, constant or test, in the project of the current folder or in the program of the given file. If there is more than one, the answer lists `src/a.ty#load` and `src/b.ty#load`, with code 2, and any of them serves as a name. `std` can be queried, but not changed.

### `query`

```
src/orders.ty:19:1 9f2c61d04be8a7f3
export function totalOf(order: Order): u32 throws EmptyOrder | Overflow
called by: answer (src/main.ty:16:69), test "adds the items" (src/orders.ty:30:19)
calls: none
---
export function totalOf(order: Order): u32 throws EmptyOrder | Overflow {
...
```

- The signature is that of `signatures`, with the deduced errors and effects. A use as a value appears in `called by` as `(value)`, because who receives it can call it.
- The text comes as it is in the file, with the comments right above the declaration. The **hash** is the first 16 hexadecimal digits of the SHA-256 of these bytes.
- `calls` lists each function once, with the place of its declaration, and does not name those that already come with the language, such as `print`: the effects show them. A type, an error or a constant has neither `called by` nor `calls`, and a test has no `called by`. With `--json`, the fields `calledBy` and `calls` are also missing in these cases.
- The names of the program come before those of `std`. A declaration repeated in the same file, which is an error, is told with its line: `src/a.ty:12#load`.
- A use that an error did not allow to check appears with `(unknown)`.
- A project with errors can also be queried. What could not be deduced appears as `unknown`, and is never left out. If a file could not be read whole, the answer says `incomplete` and which one it was.

### `edit`

The new text comes from the standard input and replaces the whole declaration, with the comments above it, up to the first empty line. The line breaks follow those of the file. It can have more than one declaration, and `import` lines at the start, which are joined to those of the file. An empty text deletes the declaration, with the end of its line and, if it is between two empty lines, the second one. A comment at the end of the last line of the declaration is part of it.

1. If the hash is not the current one, nothing is written, and the answer has the current version, as in `query`.
2. The whole project is checked with the change. If an error appears that did not exist before, nothing is written, and the errors are shown. Those that already existed do not prevent the change, unless they can hide a new one. This is the case if, with the change, the compiler no longer reports one more error because of another, or if the declaration changes for the others (it disappears, or its signature, errors, effects or fields change) and is used where an error prevented the complete check. Then nothing is written, and the answer says that it must be fixed before, or in the same `--batch`. An error is the same as before if it has the same code and is in the same declaration, with the same message, without comparing the line numbers that it names. Repetitions count: two equal ones where there was one are a new error. An error that another hid counts as new: the answer shows it, and `--batch` allows fixing both together. If some of the new errors are outside of the changed declarations, the answer says so and names `--batch`. Nothing is written either if the new text reaches another declaration, as in a comment that does not end.
3. The file is written at once, with a temporary one and `rename`. Outside of the declaration and of the `import`s, no byte changes. The content is checked again right before the exchange. An instant is left in which another program can write without being seen, because the systems have no operation that checks and exchanges. On Windows, if the file is open in another program, the exchange can fail, and nothing changes.
4. The answer has the new hash and the signature of each declaration of the text, and tells if the errors or effects changed.

Changing a signature usually requires changing the callers. `--batch` receives one JSON object per line, with `name`, `expect` and `text`, and checks all the changes together: if one is refused, none is written. Two items with the same name are refused. The files are exchanged one by one at the end. If an exchange fails, those already exchanged go back to the previous version. If not even that is possible, or if the process is ended at that instant, some of them can stay exchanged. In the first case, the answer lists each file and its state. The exit code is 0 if it wrote, 1 if it refused, 2 on an error of use and 3 if the program goes over a limit of the compiler.

## 15. Codes

| Code | Name | When |
| --- | --- | --- |
| `T0204` | `module_not_found` | Path that does not exist, without extension, with other capitals or outside of the project |
| `T0205` | `not_exported` | Name that the module does not have or does not export, or that names another not exported |
| `T0420` | `unclosed_file` | A `FileWriter` that would be closed without checking the writing, in a path or branch |
| `T0511` | `ambiguous_error` | Two different errors with the same name in the same list |
| `T0602` | `effect_not_allowed` | Effect of `main` missing from `types.json` |
| `T0801` | `invalid_manifest` | Invalid `types.json` |

| Defect | Name |
| --- | --- |
| `D0007` | `stack_overflow` |
| `D0008` | `invalid_argument` |
| `D0009` | `assertion_failed` |

- The positions are: in `T0204`, the text of the path; in `T0205`, the name inside the braces; in `T0420` and `T0511`, those of sections 6 and 3; in `T0602`, the effect in `uses`. In `D0008` and `D0009`, the call in the code of the program, never a line of `std`.
- A defect inside a function passed to `std` has the usual position, in the code of the program.

### Refused examples

| Line | Code |
| --- | --- |
| `import { a } from "./b";` | `T0204` |
| `import { a } from "left-pad";` | `T0204` |
| `import { hidden } from "./b.ty";`, without `export` | `T0205` |
| `import { a } from "./b.ty"; import { a } from "./c.ty";` | `T0202` |
| `import * as b from "./b.ty";` | `T0102` |
| `const TABLE: u8[] = [1, 2];`, at the level of the file | `T0302` |
| `load();`, with an imported `load` that throws | `T0501` |
| `paths.map(load);`, with the same `load` | `T0501` |
| An exported function that calls `load` with `try` and does not declare the error | `T0502` |
| A `try` with two calls that throw `NotFound` of different modules | `T0511` |
| `rename(ref user, "Eva")`, with an imported `rename(user: User, name: string)` | `T0418` |
| `const f = try openRead("a"); const g = () => { print(try f.read(1)); };` | `T0419` |
| `const f = try openRead("a"); free(f); print(try f.read(1));` | `T0412` |
| `function g(): void throws FileFailed uses fs.write { const f = try createFile("a"); try f.write("x"); }` | `T0420` |
| `if (ok) { try closeFile(w); }`, without `else` | `T0420`, at the `if` |
| `try w.write(closeAndName(w));`, with `closeAndName(w: own FileWriter)` | `T0415` |
| `const list: FileReader[] = [];` | `T0302` |
| `try parseJson<Handler>(text)`, with a function among the fields | `T0319` |
| `try parseJson<Map<u32, string>>(text)` | `T0319` |
| `const x: u32 \| null = try parseJson(text);` | `T0317` |
| `export function load(): void throws Bad`, in an imported module, with a `Bad` without `export` | `T0205`, at the `Bad` |
| `both(fa, fb);`, with a `both` that throws `E1 \| E2` and two different `Bad` | `T0511`, at the `fb` |
| `serve(listener, {}, answer)`, with an `answer` that throws | `T0302` |
| `function answer(request: Request): Response { request.headers.push(h); ... }` | `T0203` |
| `test("a", () => { print(try readText("a")); });`, with an imported `readText` | `T0601` |
| `const pairs = names.entries();` | `T0302` |
| `for (const x of names.entries()) { ... }` | `T0302` |
| `for (const [i, x] of names) { ... }`, with `names: string[]` | `T0302` |
| `for (const [k, v] of ages.entries()) { ... }`, with `ages` a `Map` | `T0311` |
| `names.forEach((x) => { print(x); });` | `T0311` |
| `const x: number = 1;` and `interface number { }` | `T0102`, at `number` |
| `for (;;) { ... }`, `for (; ok;) { ... }` and `for (let i = 0; i < n;) { ... }` | `T0102`, at the `)` |
| `try readText("a")`, without the `import` | `T0201` |
| `import type { P } from "./p.ty";` | `T0102`, at `type` |
| `import { a as a } from "./a.ty";` | `T0102`, at the `as` |
| `writeOutput("done");` | `T0302` |
| `try checked(wrap<u32>(a + b))` | `T0508`, at the `wrap` |
| `return ok ? 0 : 3;`, in `main(): 0 \| 1` | `T0302`, at the `3` |

## 16. Compatibility

These are all the changes that a program or test of Types-2 notices, with the [forms that leave](#forms-that-leave). If the implementation finds another, it enters this list, with the agreement of the coordinator, **before** the test is changed.

1. **Text of a message:** five refusals keep code and position. In the two of a "statement loose in the file", the list of what is expected now includes `import` and `test`. In the two of `is not a limit`, the list now includes `Json`. In "T0414 free em laço", the message now says that the loop can repeat with the variable already consumed.
2. **Stack overflow:** it ends with 101 and a line in the error output. Before, it ended by a signal, and the code was not defined.
3. **More than one error:** `check`, `build` and `run` can write more lines in a program with more than one error. What was reported before is still in the list, but may not be the first. `mutate.ts`, which reads the output as a single JSON object, now reads one per line.
4. **New corrections:** `rejected.ts` requires that only four codes have `fix`. The cases of the codes of section 12 now have it, with equal code, position and message. Each one is checked by applying the correction: that error disappears, and the program compiles. A new correction that makes the compiler ask for another next is marked in the case itself, which says which the second is. There are at most two, and the final program compiles. The four that already exist must still compile alone. In four cases, listed by name in `rejected.ts`, the correction takes the error to `main`, where it must be handled and there is no automatic correction. The case says the code and the position of the only error that is left, and a sibling case, in which the caller can declare the error, reaches a program that compiles.
5. **Refusals that become accepted:** the case "T0414 free dentro de try", in which nothing uses the variable afterwards, and the final comma where it was `T0102`. Each gets a test that checks the result when run. In place of the refusal that leaves, a test enters for each line of the table of [section 6](#consuming-inside-try-and-loops).
6. **Command line:** `build -o` refuses, with code 2, an output that ends in `.ty` or is called `types.json`, and one that is one of the files read, by any path. Before, it only refused the path written equal to that of the program.
7. **Code of two refusals:** `own Name` and `ref Name`, with the name of a type that is not a scalar, `string` or a resource, were `T0102` and become `T0302`, or `T0201` if the name does not exist, at the same position.

**A declared break:** the type of a generic call never again comes from a declaration elsewhere in the program. 0.2.0 did this when the argument was a case of a union that does not name the parameter, and an unused declaration could change the answer. The [text of Types-2 in version 0.2.0](https://github.com/Gabuito/types/blob/v0.2.0/docs/types-2.md#dedução-na-chamada) already asked for the refusal: where only one case is possible, the variable has the type of that case; the first argument that determines a parameter fixes it; and "if some type parameter is missing, `T0317`". With `type Maybe<T> = Full<T> | Empty`, `f<T>(m: Maybe<T>)`, `g<T>(m: Maybe<T>): Maybe<T>` and `h<T>(m: Maybe<T>, d: T): T[]`:

| Accepted by 0.2.0 | Now |
| --- | --- |
| **Nothing tells a parameter:** `f(empty)`, with `empty: Empty` | `T0317`. Write `f<u32>(empty)`. 0.2.1 already refuses it when the program has no `Maybe<…>` with a written type, because the executable stopped when it reached the call |
| **Another argument tells the parameter, and the result does not serve:** `const r: Shape[] = h(m, circle)`, with `m: Empty`, or an `m: Maybe<Shape>` where only `Empty` is possible | `T0302`: the `T` comes from `circle`. Write `h<Shape>(m, circle)` |
| **The declared type tells the parameter, and the result does not serve:** `const r = g(m); const z: Maybe<i32> = r;`, with `const m: Maybe<u32> = empty` | `T0302`: `r` is `Maybe<u32>`. Write `g<i32>(m)` |

The affected program is always refused, and never changes its meaning. The break enters `breaking`, in the `version.json` of 0.3.0.

### Compatibility of the next versions

**0.3.1** only accepts more programs: [five words](#words-that-only-count-in-their-place) and the [predefined names](#predefined-names) now serve as names. It has no `breaking`, and `compatibleSince` stays at `0.3.0`.

**0.4.0** no longer has [`types query` and `types edit`](#14-types-query-and-types-edit), which did not meet the [goal](#how-the-stage-closes). `types signatures` and `types check` stay. It also refuses two kinds of program. Everything enters `breaking`:

- the generic call in which the parameter only came from the order of the cases of a union, such as `Full<u32> | Some<i32> | Empty` with a value that can only be `Empty`: `T0317`, and the way out is to write the type;
- the function called `parse`, `checked`, `Map`, `Set` or `compare` that calls itself in every path, and so would never return: `T0202`.

### Forms that leave

Each one repeated another, against the [single way](especificacao.md#a-single-way). The owner of the project decided to remove them in 0.3.0. The affected program is always refused, and never changes its meaning. The only change of result in this version is that of [`wrap`](#wrap-with-modular-arithmetic), and only in a program that stopped with a defect.

| Leaves | Stays | Code and message | `--fix` |
| --- | --- | --- | --- |
| `a.forEach((x) => { ... })` | `for (const x of a) { ... }` | `T0311`: ``arrays have no `forEach`: write `for (const x of a)` ``, or ``… `for (const [i, x] of a.entries())` `` if the function uses the index | Replaces, with the conditions below |
| `number` | `f64` | `T0102`: ``there is no type `number`: write `f64`, or `u32` or `usize` to count`` | Only a suggestion, by `f64`, which is the same type. Who has just written `let count: number = 0` almost always wants `u32`, and the compiler does not know which. It also goes for the conversion `number(x)` |
| `for (;;)` | `while (true)` | `T0102`: ``this `for` has no update: write `while (true)` `` | Replaces |
| `for (; c;)` | `while (c)` | The same, with the condition | Replaces |
| `for (i = 0; c;)`, with or without the condition | `i = 0;` and `while (c)` | The same | Replaces, unless the `for` is the body of an `if` or `else` without braces: two statements do not fit there, and the `while` would be outside of it |
| `for (let i = 0; c;)`, with or without the condition | `let i = 0;` and `while (c)` | The same | Only a suggestion, because the name starts to exist after the loop. None if `i` appears in the body of a function written inside the loop, even if it is another `i`: in the `for`, each turn has its own variable, and with `while` all would see the same one. None either if the `for` is the body of an `if` or `else` without braces. If `i` already exists in the same block, there is no suggestion, and the message asks for another name and, if a function stores the variable, also for the copy of each turn |
| `writeOutput(text)`, with `text: string` | `write(text)` | `T0302`: ``write a `string` with `write` `` | Replaces. `writeOutput` stays for the bytes of an array. It is an exception to the rule of Types-0 that accepts a text where `ref readonly u8[]` is expected; `writeError` and `sendOutput` still follow it |
| `a.slice(0)`, with `a` an array | `[...a]` | `T0305`: ``for a new array with the same elements, write `[...a]` `` | Replaces. Only the written `0`, without a second argument. In `a?.slice(0)`, no correction, and the message shows `a === null ? null : [...a]`. In a `string`, `slice(0)` is still accepted. **It only leaves if `[...a]` equals its time and memory**, with up to 1.1 times as a margin of measure |
| `readText`, `writeText`, `readFile` and `writeFile` without `import` | The same, of `std/fs`, which throw `FileFailed` | `T0201`: ``` `readText` is now in `std/fs`, and throws `FileFailed` ``` | Only suggestions, below |

`number` is no longer reserved and can be the name of a variable, a parameter, a field or a function: agents wrote it like this, as in `const number = 7;`. As a type, it is always the refusal above, including in `type number = ...` and `interface number`. `number(x)` is too, if the program has no function with that name. `entries`, `readText`, `writeText`, `readFile` and `writeFile` are free names, and a function of the program with one of them is still valid.

**`for` with the variable stored by a function.** Replacing only by `while` compiles and changes the result, so the message shows the copy of each turn: ``this `for` has no update, and a function keeps its `i`: write `while (i < 2)`, start the body with `let now = i;`, use `now` there, and end each round with `i = now;` ``. If the body has a `continue`, it says ``end each round, and precede each `continue`, with``.

**Every form that a message tells to write compiles** in place of the error and gives the result of the right program. A test checks this for the forms of this section.

**`forEach`.** The correction is automatic if:

- the call is a whole statement, with or without `try`. The body of `() => a.forEach(f)` and the update of a `for` are not. The outer `try` disappears, because each call that throws already has its own inside the function;
- the function is written there, with one or two parameters, and `(x, i)` becomes `[i, x]`, in the exchanged order. The type written in a parameter disappears;
- the body has no `return` of the function itself. With one, it is a suggestion, in which `return;` becomes `continue;`. Inside an inner loop, `continue` would be that of the wrong loop, and there is no suggestion;
- the body is a block or an expression that can be a statement.

In the other cases, such as `a?.forEach(f)` and `a.forEach(show)`, only the message. In the first, it shows `for (const x of a ?? [])`, because `a` can be `null`. The usual rule also applies: a correction that brings a new error is undone.

**File errors.** Changing the error changes what the `catch` receives, so nothing is automatic. The compiler suggests, in order:

1. In `T0201`, the `import` of the function and, if the file names `ReadFailed` or `WriteFailed`, also that of `FileFailed`, only in the first suggestion of the file.
2. In `T0502`, `FileFailed` in the `throws`.
3. In `T0505`, at the `case "ReadFailed"` or `case "WriteFailed"` that nothing reaches any more, `case "FileFailed"`, if the `switch` does not have it yet.

| Before | Now |
| --- | --- |
| `case "ReadFailed": print("cannot read"); break;` | `case "FileFailed": print(e.path); break;` |
| `case "ReadFailed":` for a file and for the input | Both `case`s, one for each |
| `case "ReadFailed":` when reading and `case "WriteFailed":` when writing, in the same `try` | A single `case "FileFailed"`. `path` says which file, and two `try` separate the cases |

**In `breaking`, in the `version.json` of 0.3.0,** with `compatibleSince` equal to `0.3.0`, there is one line, in Portuguese, for each of these:

- `forEach` left: use `for (const x of a)` or, with the index, `for (const [i, x] of a.entries())`. `types check --fix` replaces most of them.
- `number` left: use `f64`, which is the same type, or `u32` or `usize` to count. The compiler suggests `f64`, and `--fix` does not apply it.
- `for` without an update left: use `while`. `types check --fix` replaces it, if the `for` does not declare a variable.
- `writeOutput` only receives bytes: use `write` for a `string`. `types check --fix` replaces it.
- `wrap<T>(a * b)`, with `+`, `-`, `*` or unary `-`, gives the low bits of the result where it stopped with `D0002` before.
- `wrap` with one of these calculations is refused inside `checked`, which threw `Overflow` before: do the calculation outside.
- `a.slice(0)` left for arrays: use `[...a]`. `types check --fix` replaces it. Only if the condition of the table is met in this version.
- `readText`, `writeText`, `readFile` and `writeFile` now come from `std/fs` and throw `FileFailed`, with `path` and `reason`, in place of `ReadFailed` and `WriteFailed`.

**Tests that change:** a test that uses a form that leaves and proves something else goes to the form that stayed, with the same expected result. The original goes to the refused ones, with the new code. None is deleted. Of the programs accepted by 0.1.0 and by 0.2.x, kept as a fixed test, those that use one of these forms stay as they are, with the result changed to the refusal, and get a converted copy that gives the old output. In [criterion 7](#18-ready-when), the program "f64 onde se espera u32" replaces `number` by `f64`, and nothing else.

**Never released:** `import type`, `import { type P }`, `export type { P } from` and `types view` left before any version. They do not enter `breaking`.

### `class` in the way of TypeScript

Types has no classes: an action is a function, and `class X extends Error` only declares an error. The code is still `T0102`, and the message now shows the form of the language, instead of only asking for `extends`:

| Line | Message |
| --- | --- |
| `class Account { balance: u64; }` | ``Types has no classes: write `interface Account { balance: u64; }` and functions like `function change(ref account: Account): void` `` |
| `class Stack<T> { ... }` | ``Types has no classes: write `interface Stack<T> { ... }` and functions like `function change<T>(ref stack: Stack<T>): void` `` |
| `class Car extends Vehicle { }` | ``Types has no inheritance: write an `interface`, or a union of the cases`` |

The name and the first fields come from the program, and the parameter is the name of the type with the first letter small, or `it` if that is a reserved word. Without fields, the message only shows `interface Account { ... }`. `class A implements B` receives the same message. There is no `fix`.

### What does not change

Other than this, no accepted program becomes refused. In particular, `import`, `from`, `as`, `test`, `Json` and the names of `std` are still free as names of the program. Every new effect has a point, so a type of the program called `random` or `thread` is still valid. The fixed test with the programs accepted by 0.1.0 still applies, and the version that closes Types-2 enters it.

## 17. Not in Types-3

`struct`, `raw` with pointers, threads, `async`, TLS, HTTP/2, UDP, sending a response in parts, classes, methods in interfaces, packages, query by line from an editor, `finally` and `unknown`. `finally` is little missed: what must be undone is an `own`, which the compiler closes.

## 18. Ready when

These goals were set before the implementation and, from then on, can only become stricter. There is one exception, written in [Changed goal](#changed-goal).

Everything on Linux and on Windows (Wine), with the validation of the repository:

1. **Compatibility:** all previous tests pass, with the changes of section 16 and no other, and the compiler still compiles itself with identical bytes.
2. **Coverage:** each line of the tables of functions, methods, limits and codes, and each line of the refused examples, has at least one test that accepts or refuses it, with the position. All the examples of this document are compiled as tests.
3. **Nothing is lost between functions and modules:** two checks, in each validation.
   - **Random division:** programs with several functions, from the tests and from the random ones, are divided by chance in up to eight modules, also with cycles, `as` and re-export. At least a thousand divisions give the same output, the same signatures and the same defects as the single file. At least a thousand wrong programs give the same errors. In them, before the division, every function already declares what it throws and uses, because one that becomes exported needs this.
   - **Complete table:** each way of going through a function (call, function as a value, literal, field with a function, generic with `E` and `F`, re-export, array method, each function of `std` that receives another, test and `serve`) is crossed with an error without fields, one with fields, an effect and a read-only parameter, in the same module and in another. Each combination has an accepted test and one in which forgetting to handle it is refused.
4. **Resources:** in each test program with resources, each operation of the system is forced to fail, one at a time, and the process ends without any extra open file or connection and without a lost failure to write. The cases of the joinings, of the `try` and of the loops of section 6 are crossed with each other, up to three levels, with each call failing or not. In each run, every `own` is freed exactly once, and the freed memory is marked, so that a later use appears. A model of the rule, written apart in the tests, draws at least a hundred thousand programs per validation and runs them by all the short paths: no accepted one uses after freeing, frees twice or leaks, and the compiler accepts and refuses the same ones as the model. A program that opens a million files, one per turn, without `free`, never has more than one open.
5. **JSON:** `parseJson<JsonValue>` agrees with Node on all the `y_` and `n_` files of the [JSONTestSuite](https://github.com/nst/JSONTestSuite), and the `i_` ones follow section 8. In texts made to be expensive, such as a thousand levels with the tag at the end and millions of empty objects, the time and the memory are within the limits of the section. In a million random values, writing and reading returns the same content, and Node reads the same, except integers above 2^53, which it rounds. On Linux, reading and writing three files of 10 MB, with a known type, takes up to 2 times the time of Node.
6. **HTTP:** the server passes all the [security tests](marco-http.md#safety) of the milestone, with the duration of one hour in place of 24. This includes the clients that read little by little, with the memory within `memoryLimit`. A set of requests gives the same responses in `serve` and in `simulate`, not counting `Date` and what depends on `peer`, whole, byte by byte and cut at random points. The speed is measured and published as intermediate.
7. **Corrections:** in 100 programs with one mistake each, written in a commit before the implementation of the corrections, there is exactly one error. There are at least three of each code of the table of section 12 and at least 25 in which there is no single correction, where none can appear. Applying the correction or suggestion, and those that it asks for next, leaves the program compiling and passing the tests, in all the cases. There is an automatic correction in at least 45, and a correction or suggestion in at least 60 ([changed goal](#changed-goal)). **No automatic correction changes the result of a program,** in the 100 and in the random ones: in each validation, in at least a thousand right programs, any element of the text is removed, also an operator or a brace, and not only what has a correction. In part of them, an operator is replaced by a line break. If the compiler refuses what was left and `check --fix` makes it compile, the output is that of the original. A correction that fails in this becomes a suggestion or leaves; the test does not change.
8. **Stack overflow:** direct recursion, between functions, with large frames, inside a literal, of `sort` and during a collection gives `D0007` in all the cases, without ending by a signal.
9. **Random programs:** modules, resources, global constants and JSON enter the generator, with at least a thousand programs per validation and no result different from the expected.
10. **The compiler is a project:** with modules and `types.json`, and `build.sh` no longer joins files. The time to compile itself does not go over 1.2 times the previous one.
11. **Formatting:** `format` applied twice gives the same as once, and the rules of section 13 hold in all the files of the repository and of the random ones.
12. **Forms that leave:** each line of the [table](#forms-that-leave) has tests of the message, of the position, of the correction and of each case in which it cannot be automatic. At least a thousand random programs with `forEach`, `number` and `for` without an update give the same output, the same errors and the same defects in the compiler of 0.2.1 and, after `--fix` and the suggestions, in the new one; only the position of a defect can change. `for…of` with `entries()` takes up to 1.1 times the time of `for…of` with a counter by hand, and does not allocate. In copies of 10 million `u64`, `[...a]` takes up to 1.1 times the time and the memory that `slice(0)` took in 0.2.1; if not, `slice(0)` stays, and the cut goes to the next version. In at least a hundred thousand random expressions inside `wrap`, in all the types, the result is that of a calculation with integers without a limit, done apart and that cuts `<<` and `~` to the width of their type, and everything that is behind an operation that does not preserve the low bits still stops in the same cases.
13. **`query` and `edit`:** in 20 changes in a project of our own, outside of the tasks of the test with agents and written in a commit before the measurement, the tokens read to find and change the function are at most half of those read with `grep` and the reading of only that part. The count uses `o200k_base` and includes the commands and the answers of both sides. On the side of `grep`, the search by name, the lines of the function and the search for who calls it enter. The number against reading the whole file is also published. If the goal is not reached, the two commands leave this stage and go back to Types-6. In a thousand random changes, also with the process ended in the middle, a file is never half written.
14. **Pilot:** the [pilot with agents](teste-de-agentes.md#pilot) runs from start to end, if the spending has been approved. Without approval, the stage ends without it, and it stays pending until before the test.

**For 0.3.1,** with the [words](#words-that-only-count-in-their-place) and the [predefined names](#predefined-names):

- Each position of the first table has two cases that run, one with the word as a name and another with the meaning of its own, and the neighbors: a `;` missing before `uses = 1`, `raw` at the end of a line followed by `{`, `f(ref(a))` and `f(ref a)` in the same program with a function `ref`. With it, `f(ref (a ?? b)[0])` and `f(ref(a)[0])` are refused; without it, `f(ref (a ?? b)[0])` and `f(ref (a ?? b)!.inner)` are accepted, as in 0.3.0.
- Each line of the table of wrong uses is refused with the message written there.
- For each predefined name of Types-0 that is a function, a program that declares it and another that imports it give the expected result, with `own` values freed at the end of the block, with `std` called and with the memory checked. One case finds `free`, `alloc` or `wrap` treated by the text, in a single file and in two modules, and there is one with `free` as a parameter and another with a `free` that receives `ref`.
- Random programs, with names replaced by these words and by predefined names, give the same result as the originals.
- The cases that expected the refusal of these names become accepted, with the result checked when run. None is deleted.

### How the stage closes

The items that are not in the first table were met, some with a smaller proof than the text asks for, as the second one says. No goal changed for the stage to close, other than the one in [Changed goal](#changed-goal).

| Item | State | What happens |
| --- | --- | --- |
| 6, HTTP | The speed was measured and published, as the item asks: 3.2 times the throughput of Express. **The milestone is not met:** it asks for 5 times and only counts with several threads | The measures are in [`http/README.md`](../http/README.md). The decision is in Types-5 |
| 13, `query` and `edit` | **Not met.** Finding and changing cost 13,571 tokens, against 10,079 with `grep`: 1.35 times, for a goal of 0.5. Only finding and reading, 7,938 against 8,946: 0.89 | Both leave, as the item says: in 0.4.0, because the measurement was only made after 0.3.0 was published. They can come back in [Types-6](plano.md#types-6-living-with-what-exists) |
| 14, pilot | **Pending.** No spending on an API was approved | The pilot stays for before the test with agents |

**What was checked with less than the text asks for.** The text opens with "Everything on Linux and on Windows (Wine)", and this was not:

| Item | What was done |
| --- | --- |
| 3, random division | A thousand programs on Linux and a hundred on Wine, in each validation |
| 4, resources | The forced failures of the system, only on Linux. The program that opens files in a loop opens 20 thousand on Wine, in place of a million. The random programs of `own` are 100 thousand on Linux and 3 thousand on Wine |
| 5, JSON | The million values ran once. Each validation draws 100 thousand |
| 6, HTTP | The hour of load and the 100 million inputs against other readers, only on Linux |
| 9, random programs | There is not a single generator with everything: modules and constants are in `split.ts`, resources in `own.ts` and JSON in `json.ts` |
| 10, time of the compiler | 1.18 times, measured only on Linux |
| 13, process ended in the middle | 2,000 changes, 859 of them interrupted, and no file half written. It ran once, only on Linux |

The measurement of item 13 used the binary of 0.3.0 and 20 random functions of the compiler, with the changes in a commit before it. `edit` loses because it asks for the whole declaration back, even to change one line. [Issue 92](https://github.com/Gabuito/types/issues/92) follows the departure.

### Changed goal

Item 7 said: "There is a correction in at least 60." **This goal was not met.** When the goal was changed, 43 of the 100 programs had an automatic correction, and another 20, a suggestion. With the rules of [section 12](#12-error-messages), they are 46 with an automatic correction and 19 with a suggestion, 65 in all.

| | Before | Now |
| --- | --- | --- |
| Automatic correction | 60 | 45 |
| Correction or suggestion | No number | 60 |
| Automatic correction that changes the result | No rule in the item | None, in the 100 programs and in the random ones |

- **Reason:** reaching 60 would require applying by itself corrections that can change the intention of who wrote, such as replacing a name by a similar one or converting the result of a calculation that may not fit.
- **The error was in the goal:** the 100 programs, written before the corrections, already expected 44 with an automatic correction, 19 with a suggestion and 37 without any. With them, 60 was only possible counting the suggestions, and the text did not say if they counted.
- **Expected results that change:** two programs marked without a correction, "chave a mais no fim" and "falta o ponto do começo", now have one, with the conditions of [section 12](#12-error-messages). That of `a + b` in `u16`, marked with a correction, now only has a suggestion. No program is added, removed or rewritten, with one exception, below.
- **One word replaced:** in the program "f64 onde se espera u32", `const x: number = 2.5;` becomes `const x: f64 = 2.5;`, because `number` [left the language](#forms-that-leave) after the programs were written. The two names were the same type. The mistake of the program, the expected error and the absence of an automatic correction do not change, so none of the numbers above changes.

### Order

Each part is a PR that passes the whole validation alone:

1. Modules, `types.json`, global constants and the random division, which checks everything that comes after.
2. All the errors, corrections and stack overflow.
3. Resources, files, paths, time, chance, environment and processes.
4. JSON.
5. `types test` and `std/test`, which use processes and JSON.
6. `guide`, `format` and `pack`. **From here on, the pilot with agents can already run,** because none of its tasks uses the network. The report says that `query` and `edit` did not exist yet.
7. The compiler as a project, compiled by a version that has the items above.
8. Network and HTTP.
9. `query` and `edit`.
10. The [forms that leave](#forms-that-leave). They can enter before, at any point after part 6. The index in `for…of` and the file functions in `std/fs` come first, while the old forms are still valid, so that one version of the chain compiles the next.
