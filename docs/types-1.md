# Types-1: text and data

Types-1 adds to [Types-0](types-0.md) what is missing to write common programs: managed memory, text, arrays that grow, objects and `null`. This document sets the rules and only says what changes. What it does not mention stays as in Types-0.

- Every valid Types-0 program is a valid Types-1 program, with the same result, unless it uses as a name one of the three words that become reserved: `interface`, `null` and `default`.
- What is in neither of the two documents is refused, never accepted with another meaning.

> **From 0.3.0 on,** some forms in this document leave the language, such as `number`, `forEach`, `slice(0)` and `readText` without `import`. The list, and the form that stays, are in [Types-3](types-3.md#forms-that-leave), which prevails.

A summary in Portuguese is in [resumo-types-1.md](resumo-types-1.md).

## 1. Example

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
    print(`${people.length} read, ${ignored} ignored`);
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "ReadFailed":
        return 2;
    }
  }
}
```

With the input `Ana, 31`, `Beto`, `Caio,999` and `Davi, 7`, one per line, the output is:

```
Ana: 31
Davi: 7
2 read, 2 ignored
```

## 2. Types

| Type | Description |
| --- | --- |
| `string` | Immutable sequence of bytes, normally UTF-8. Now also created at run time |
| `T[]` | Managed array, which grows. `T` is any type of this table or a scalar |
| `readonly T[]` | The same array, seen by who can only read |
| `Name` | Managed object, described by `interface Name` |
| `T \| null` | A `T` or nothing. `T` is a scalar or a type of this table |

- `T` and `T[]` can be used where, respectively, `T | null` and `readonly T[]` are expected, and `T[] | null`, where `readonly T[] | null` is expected. They are the only new implicit conversions. They do not reach the type of the elements: a `u8[]` does not serve as `(u8 | null)[]`, nor a `u8[][]` as `(readonly u8[])[]`.
- An `interface` is identified by its name. Two with the same fields are different types. This differs from TypeScript.
- `own T[]` and `ref T[]` still only have scalar elements. They cannot be a field or an element, nor have `| null`.
- A `T[]` cannot be passed to a `ref` or `ref readonly` parameter: another name of the same array could make it grow during the call. It is `T0302`. A `string` can be passed to `ref readonly u8[]`, because it never changes.

### Context

- A text literal with exactly one byte takes the type `u8` where `u8` is expected. So `c === "a"`, `c >= "0"` and `c - "0"` are valid with `c` of type `u8`.
- `null`, `[]` and `{ ... }` need a context that gives the type. Without it, `T0304`.
- A non-empty array literal without context has the type of the first element that is neither a numeric literal nor `null`. If there is none, `T0304`.
- The value of a `const`, of a `let` with a type, of an argument, of a field, of an element, of a `return` and of an assignment has the type of the destination as its context.

## 3. Grammar

It replaces or adds these rules. Those not listed are those of Types-0.

```ebnf
program      = { errorDecl | constDecl | interface | function | rawFunction } ;
interface    = [ "export" ] "interface" IDENT "{" { [ "readonly" ] IDENT ":" type ";" } "}" ;

type         = "own" scalar "[" "]" | "ref" [ "readonly" ] scalar "[" "]"
             | value [ "|" "null" ] ;
value        = [ "readonly" ] base { "[" "]" } ;   (* readonly requires at least one [ ] *)
base         = scalar | "string" | IDENT | "(" value [ "|" "null" ] ")" ;

statement    = (* those of Types-0 *) | forOf | switch ;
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
template     = "`" { text | "${" expr "}" } "`" ;
args         = arg { "," arg } ;
arg          = "ref" place | expr ;
param        = [ "ref" ] IDENT ":" type ;
```

- `??` does not mix with `||` or `&&` without parentheses, as in TypeScript.
- A statement that starts with `{` is a block, never an object.
- In a template, the escapes of Types-0 are valid, plus `` \` `` and `\$`. A line break in the template becomes `LF`.
- The last `readonly` is for the outer array: `readonly u8[][]` is a read-only array of `u8[]` arrays.
- `interface`, `null` and `default` become reserved. `of` only has a meaning in `for`, and `Array`, after `new`; both can be names. A field can have any identifier or word as its name.
- Interfaces, errors, functions and global constants share the same space of names. A repeated name is `T0202`, and a type that is not declared, `T0201`.

## 4. Managed memory

- `string`, `T[]` and objects are in managed memory. Assigning, passing or returning one of them copies the reference, not the content.
- A value exists while the program can reach it. When it no longer can, also in cycles, the memory will be reused. The moment is not defined and the program cannot observe it. There are no destructors.
- `free` and `own` do not apply to them: `free(x)` with a managed `x` is `T0302`.
- If managed memory runs out, the process ends with code 105, after trying to free everything it can. `OutOfMemory` is still only for `alloc`.
- Marking live values cannot use stack in proportion to the size of the structure.

### Ready for several threads

Types-1 has only one thread, but [Types-5](plano.md#types-5-concurrency-and-network) will have threads of the system, each with its own managed area. A collector made as if there were only one would have to be made again. So, from now on:

1. **The managed area is an object of the runtime, not the process.** All the state of the collector (blocks, free lists, limits, counters, marking stack) is in one record. The generated code reaches it through a reserved register or through the storage of the thread, never through a fixed global address. This means must also live with the C library in the same process. That is why it is the standard mechanism of each system: on Linux, a thread variable of the executable; on Windows, any position of `TlsAlloc`. The test of criterion 9 also runs with the C library.
2. **A collection only looks at its own area.** It starts from the stack and the registers of a single thread and never needs to stop another.
3. **A managed reference only points to its own area or to memory that never changes,** such as text literals. The collector recognizes an address outside of the area and neither follows nor marks it. In Types-5, this is how `Shared<T>` will be ignored by it.
4. **`alloc` and `free` do not belong to the managed area.** An `own` allocated by one thread can be freed by another.
5. **The rest of the runtime follows rule 1:** nothing that changes is at a global address, except what belongs to the whole process, such as the standard output and the counts of `--debug-alloc`. These points are listed in the `README.md` of the compiler, because they will need a lock or an atomic.
6. **A defect and code 105 end the whole process,** whatever thread they come from.

One area per thread, instead of one for all, needs no global pauses and no locks in each allocation. The cost is copying, or freezing in `Shared<T>`, what crosses threads.

## 5. Objects

- An object is created with `{ field: value }`, with all the fields of the `interface`, in any order. `{ name }` is the same as `{ name: name }`. The values are evaluated in the written order.
- A missing field is `T0312`; a field that does not exist, `T0311`; a repeated one, `T0202`.
- `o.field` reads and `o.field = v` writes. Writing to a `readonly` field is `T0203`. The field is fixed, but the object or array that it points to can change.
- Interfaces can refer to themselves and to others declared later.
- In Types-1 an interface has no methods and no inheritance. `extends` only exists in `class X extends Error {}`, with the meaning of Types-0.

### Who can change a parameter

An object or array passed to a function is the same one that the caller has, so a change to it appears outside. That is why it must be written in the declaration **and** in the call:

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

- `ref` before the **name** of the parameter is for managed objects and arrays, with or without `| null`. With another type it is `T0302`, also with `readonly T[]`, which can never be changed. It does not allow replacing the variable of the caller, only the content.
- In the call, the rules of Types-0 apply: `ref` before the argument, with `T0417` if it is missing and `T0418` if it is not needed. After the mark there can also be a field or an element, as in `birthday(ref people[0])`.
- Without `ref`, the parameter is **read-only** in the function: writing to a field or element of it, calling on it a method that changes, or passing it with `ref` is `T0203`. This reaches everything that is reached through it, such as `person.address.city`.
- `T0203` has a `fix`, which adds `ref` to the declaration, when the write starts with the name of a parameter. In a `readonly T[]` there is no `fix`, because there `ref` is an error too.

**Levels.** Storing a read-only value in another object does not erase the protection. The compiler counts how many **levels** the function can change starting from each value. With 0, nothing. With 1, the object or array itself, but nothing that is reached through it. Without limit, everything.

| Value | Levels |
| --- | --- |
| Parameter without `ref` | 0 |
| Parameter with `ref`, result of a function of the program, scalar, `string` and `null` | No limit |
| `x.field`, `x[i]`, `x.pop()` and the variable of `for (const v of x)` | One less than `x`, and at least 0 |
| `[a, b]`, `{ field: a }` and `new Array<T>(n).fill(a)` | One more than the smallest among the stored values |
| `x.slice(...)` | Those of `x`, and at least 1 |
| `x.reverse()`, `x.fill(v)` and `x.sort()` | Those of `x`, because they return the array itself |
| `x!`, `(x)`, `c ? a : b` and `a ?? b` | Those of `x`, or the smaller of `a` and `b` |

- One less or one more than "no limit" is still no limit.
- A variable, `const`, `let` or parameter, has the smallest among everything that it receives, at any point of the function. This includes what is stored starting from it: `x.push(v)`, `x.fill(v)`, `x[i] = v` and `x.field = v` count as the levels of `v` plus 1, and each field or index in the path adds 1 more, as in `x.items.push(v)`.
- Writing to `x.field` or `x[i]`, calling on `x` a method that changes, or passing `ref x` requires 1 level in `x`. Each field or index in the path requires 1 more: `x[0].age = 3` requires 2. If they are missing, it is `T0203`, and `related` points to where the read-only value came in.
- **The count is made once for each type of read-only parameter.** In the count for the type `R`, only the parameters of that type start with 0, and it is only `T0203` to change an object of a type that is reached from `R`: itself, the fields and the elements, at any depth. `T | null` reaches `T`, and `readonly T[]` and `T[]` count as the same type. An object of another type cannot be part of the parameter. So, in `const g: Group = { owner: person, items: [] }`, `g.items.push(x)` is accepted, if `Item[]` is not reached from `Person`, and `g.owner.age++` is `T0203`.
- In a recursive type, the count still refuses a correct case. With `interface Node { kids: Node[]; up: Node | null; }` and `parent` without `ref`, `const n: Node = { kids: [], up: parent }; n.kids.push(leaf);` is `T0203`, because `Node[]` is reached from `Node`. Fill `kids` before creating the object, or mark `parent` with `ref`.
- A read-only parameter can be returned and stored in another object or array.

```ts
function adults(people: Person[]): Person[] {
  const found: Person[] = [];
  for (const person of people) {
    if (person.age >= 18) { found.push(person); } // accepted: found can grow
  }
  found.reverse(); // accepted: only changes found
  found[0].age = 0; // T0203: found[0] came from people
  return found;
}
```

**What the mark guarantees.** Without it, the function does not change the argument by any path that starts at the parameter and goes only through variables, fields, elements, literals and predefined methods. Three ways out are left, which the compiler still accepts. They are a known limit, to be decided before [Types-4](plano.md#types-4-performance):

- **Another function.** The result of a call has no limit, so `const q = id(p); q.age++` changes `p`. The same goes for passing with `ref` an array that contains `p`: the other function can change the elements.
- **Two names of the same local object.** In `const items = box.items; items.push(p); box.items[0].age++`, the compiler does not know that `items` and `box.items` are the same array.
- **The same object through another argument,** marked with `ref`, or stored before in a place that the function can change.

A `readonly` in the type of the objects closes the first two. The third stays, and between threads it is `Shared` that protects, as the [plan](plano.md#types-5-concurrency-and-network) says.

**Methods.** Those that change are only `push`, `pop`, `reverse`, `fill` and `sort`. The changed object is written before the point, so the call has no mark. The argument of a `push` or `fill` is stored, not changed, and has none either. Interfaces do not yet have methods of their own.

`ref line: u8[]` and `line: ref u8[]` are different things. The first is a managed array, which can grow; the second, a loan of `own` memory, of fixed size. In the call, both are written `f(ref line)`.

## 6. Arrays

- `[a, b]` creates an array. `new Array<T>(n).fill(v)` creates one with `n` elements equal to `v`; `n` is `usize`. If `v` is a reference, all point to the same value.
- `a[i]` reads and writes, with the index rules of Types-0. `a[a.length] = v` is defect `D0001`; use `push`.
- In `a[i] = v`, the program evaluates `a`, `i` and `v`, in this order, and only then compares the index with the current size of the array. In `a[i] += v`, the element is read before `v` is evaluated, and the index is checked in the read and again in the write. In both, the array changed is the one that `a` was at the start.
- `a.length` can only be read.
- `for (const x of a)` evaluates `a` once and goes from index 0 on. Before each turn, it compares the index with the current size of the array. `a` can be `T[]` or `readonly T[]`; another type is `T0302`.

| Method | Result | For | Meaning |
| --- | --- | --- | --- |
| `push(x)` | `usize` | any `T[]` | Adds at the end and returns the new size |
| `pop()` | `T \| null` | any `T[]` | Removes and returns the last, or `null` if empty. If `T` already admits `null`, the result is `T` itself |
| `slice(i, j)` | `T[]` | any | Copy from `i` up to before `j`. `j` is optional |
| `reverse()` | `T[]` | any `T[]` | Reverses in place and returns the same array |
| `fill(x)` | `T[]` | any `T[]` | Replaces all the elements and returns the same array |
| `sort()` | `T[]` | numbers and `string` | Sorts in place, from the smallest to the largest, and returns the same array |
| `indexOf(x)` | `usize \| null` | numbers, `boolean` and `string` | First index where `===` is true |
| `includes(x)` | `boolean` | the same as `indexOf` | If `x` is in the array |
| `join(s)` | `string` | `string[]` | Joins the elements with `s` between them |

- In `slice`, a limit greater than the size counts as the size, and `i >= j` gives an empty array. There is never a defect.
- `sort()` compares numbers as numbers; TypeScript would compare them as text. In `f64`, `-0` comes before `0`, and `NaN` goes to the end.
- In a `readonly T[]`, the methods that change the array are `T0203`. `slice` returns a new `T[]`.

## 7. Text

- `s.length` is the number of **bytes**, and `s[i]` is a byte, of type `u8`. TypeScript counts UTF-16 units: `"ção".length` is 5 in Types and 3 in TypeScript.
- `a + b` joins two texts, and `s += t` is equivalent to `s = s + t`. Both sides are `string`.
- `===`, `!==`, `<`, `<=`, `>` and `>=` compare the content, byte by byte.
- In `` `${x}` ``, `x` is `string`, a number or `boolean`. A numeric literal directly in `${}` is `T0304`.

| Method | Result | Meaning |
| --- | --- | --- |
| `slice(i, j)` | `string` | Bytes from `i` up to before `j`, with the rules of `slice` in arrays. `j` is optional |
| `indexOf(t, i)` | `usize \| null` | First position of `t` from `i` on. `i` is optional and is 0. An empty `t` is found at `i`, if `i <= s.length` |
| `includes(t)`, `startsWith(t)`, `endsWith(t)` | `boolean` | If `s` contains, starts or ends with `t` |
| `split(t)` | `string[]` | Parts between the occurrences of `t`, including the empty ones. With an empty `t`, one part per byte |
| `trim()` | `string` | Without space, tab, `LF` and `CR` at the ends |
| `toUpperCase()`, `toLowerCase()` | `string` | Changes only the ASCII letters |
| `repeat(n)` | `string` | `s` repeated `n` times |
| `padStart(n, t)`, `padEnd(n, t)` | `string` | Completes up to `n` bytes with `t`, cut if needed. `t` is optional and is `" "`. With an empty `t`, returns `s` |
| `replaceAll(a, b)` | `string` | Replaces each occurrence of `a` by `b`, from left to right. With an empty `a`, returns `s` |

Sizes and positions are `usize`.

### Numbers as text

- An integer is written in decimal, and a `boolean`, as `true` or `false`.
- An `f64` is written as `String(x)` of JavaScript: the smallest number of digits that, read back, gives the same value, with the same choice between common and exponential notation. `NaN`, `Infinity` and `-Infinity` are written like this, and `-0` is `0`.
- `x.toFixed(n)`, with `x` `f64` and `n` `usize`, follows `toFixed` of JavaScript. `n` greater than 100 is defect `D0004`. The sign is not part of the number: `-1.5.toFixed(2)` is `-` applied to the text `1.50`, so it is `T0302`. Write `(-1.5).toFixed(2)`. In `x.toFixed(n)`, a literal in `x` takes the type `f64`, because the method only exists in that type.
- `print` and `write` now accept `f64`, in the format above.
- `parse<T>(s)` returns `T | null`, with a numeric `T`. The whole text must be a number: an optional `-` sign and digits and, in `f64`, also a fraction and an exponent, in the format `-12.5e-3`. The exponent can have `+` or `-`, but at the start of the number only `-` is valid. The point requires digits before and after: `.5` and `1.` give `null`. A space, `+` at the start, an empty text or a value that does not fit in `T` give `null`. An `f64` is rounded to the nearest, with ties to even; if it goes over the largest finite one, `null`.

### Calculations that can fail

A defect ends the program, so a calculation made with data from outside must be able to fail without bringing it down. `checked(expr)` turns into errors the defects of the calculations written inside it:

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

| Calculation inside `checked` | Defect without it | Error that it throws |
| --- | --- | --- |
| `+`, `-`, `*` and unary `-` on integers; `/` and `%` on signed integers; `Math.abs` on a signed integer | `D0002` | `Overflow` |
| `/` and `%` on integers | `D0003` | `DivisionByZero` |
| Conversion to an integer that may not fit, such as `u8(x)` with `x: u32`; `<<` and `>>` | `D0004`, `D0005` | `OutOfRange` |

- The errors are deduced from the operations written, by their type, without looking at values: `checked(a / b)` with `u32` only throws `DivisionByZero`; with `i32`, also `Overflow`. A conversion in which every value fits, such as `u64(x)` with `x: u32`, does not count.
- It is for everything that is written between the parentheses, also inside arguments of calls, but not for the body of the functions called.
- An index out of bounds, `x!` and `toFixed` are still defects. Compare before using.
- `checked` follows the rules of a call that throws: it requires `try`, and the errors must be handled or declared. An inner call that throws has its own `try`, as in `try checked(a + try read())`.
- A `checked` inside another takes care of its own calculations, and the outer one does not count them.
- It has the type of `expr` and passes the context on to it. `expr` cannot be an assignment, so `total += x` becomes `total = try checked(total + x)`.
- The evaluation follows the normal order and stops at the first calculation that fails. The destination of an assignment does not change.
- If no calculation in `expr` can fail, `T0508`.
- `Overflow`, `DivisionByZero` and `OutOfRange` are predefined errors. A program can declare an error with one of these names, and the two are the same.

## 8. `null`

- `T | null` has no operations other than `===`, `!==`, `??`, `!`, assigning, passing and returning. Using it as `T` is `T0310`.
- `a ?? b` is `a`, if it is not `null`, or else `b`, which is only evaluated in that case. `a` must be of type `T | null`; either `b` is `T`, and the result is `T`, or it is `T | null`, and the result is `T | null`.
- `x!` is the value of `x` as `T`. If it is `null`, defect `D0006`. Unlike in TypeScript, the check really exists.
- Comparing with `null` something that cannot be `null` is `T0302`.

### When the compiler knows that it is not `null`

A **fact** says that a local variable or a parameter `x`, declared `T | null`, is not `null`. While the fact holds, `x` has the type `T`.

1. `x !== null` true and `x === null` false create the fact for `x`.
2. `A && B` true gives the facts of `A` and of `B` true, and `B` is evaluated with those of `A` true. `A || B` false gives those of `A` and of `B` false, and `B` is evaluated with those of `A` false. `!A` exchanges true and false. `A && B` false and `A || B` true have two possible paths, because `B` is only evaluated after `A`: only the facts common to both hold.
3. The facts of the condition hold in the branches of `if` and `?:` and in the body of a loop. The update of a `for` receives the facts common to the end of the body and to each `continue`. After the loop hold those common to the false condition and to each `break`.
4. Assigning to `x`, or declaring it with an initial value, creates the fact if the value is of type `T`, and ends it if it is `T | null`.
5. Where paths join, only the facts common to all hold. A path that ended in `return`, `throw`, `break` or `continue` does not count.
6. On entering a loop, the facts of the variables assigned inside it are lost. On entering a `catch`, those of the ones assigned in the `try`.

Fields and elements never have facts, because another name of the same object can change them. Store the value in a `const`:

```ts
const next = node.next;
if (next !== null) {
  print(next.value);
}
```

## 9. Equality

| Types | `===` compares |
| --- | --- |
| Numbers, `boolean` | Value, as in Types-0 |
| `string` | Content |
| Managed objects and arrays of the same type | If they are the same object |
| `T \| null` with `null`, `T` or `T \| null` | `null` is only equal to `null`; the others, as above |

`readonly T[]` and `T[]` can be compared with each other. `own` and `ref` have no equality.

There is no coercion: both sides must be of the same type, with the exceptions of the table, and `1 === "1"` is `T0302`.

## 10. `switch`

- The value is an integer or a `string`. Each `case` has a literal that must fit in the type. Repeating a value is `T0313`.
- `default` is required and comes last. Without it, `T0507`.
- A `case` with statements must end in `return`, `throw`, `break` or `continue`; if not, `T0506`. The `default` can just end. A `case` right before `default` is not the last.
- `break` leaves the `switch`, and `continue` goes to the next turn of the loop around it.
- The `switch` inside `catch` stays as in Types-0, without `default`.

## 11. New predefined functions

| Function | Effect | Meaning |
| --- | --- | --- |
| `readAll(): string` | `io.in` | Everything that is left in the input. Throws `ReadFailed` |
| `readLine(): string \| null` | `io.in` | The next line, without `LF` or `CR LF`, or `null` at the end. Throws `ReadFailed` |
| `readText(path: string): string` | `fs.read` | The whole file. Throws `ReadFailed` |
| `writeText(path: string, text: string): void` | `fs.write` | Creates or replaces the file, without permission to run. Throws `WriteFailed` |
| `args(): string[]` | `os.args` | The arguments, without the name of the program |
| `textOf(b: ref readonly u8[]): string` | | Text with a copy of the bytes |
| `parse<T>(s: string): T \| null` | | See Numbers as text |
| `Math.sqrt(x)`, `Math.floor(x)`, `Math.ceil(x)`, `Math.trunc(x)` | | On `f64`, with the exact result of IEEE 754 |
| `Math.abs(x)` | | On any number. The smallest signed integer causes `D0002` |
| `Math.min(a, b)`, `Math.max(a, b)` | | Two numbers of the same type. In `f64`, as in JavaScript |

- `readInput`, `readInputPart`, `readLine` and `readAll` share the same position in the input.
- To read lines from a person or from another program, use `readLine`: it returns each line as soon as it arrives, whole, with no size limit other than memory. The others wait for the end of the input or for the array to be full.
- A program can declare a function, `const` or variable with one of these names, and its own prevails. `<` after the predefined `parse` always opens the type. The predefined names of Types-0 stay reserved. From 0.3.1 on, [the name of the program prevails](types-3.md#predefined-names).
- `Math` is not a value: it can only appear before one of the names above. `Math.PI` and the others are `T0311`. [Version 0.6.0](types-4.md#math) adds `exp`, `log`, `pow`, `sin`, `cos` and `PI`.

## 12. Command, codes and messages

From Types-1 on, the compiler is called `types`, with the commands and options of `types0`. `types0` becomes only the name of the seed.

| Exit code | Meaning |
| --- | --- |
| 105 | Managed memory exhausted. Writes `memory exhausted` to the error output |

| Defect | Name |
| --- | --- |
| `D0006` | `null_value` |

| Code | Name | When |
| --- | --- | --- |
| `T0310` | `possibly_null` | `T \| null` used as `T` |
| `T0311` | `unknown_member` | Field or method that does not exist in the type |
| `T0312` | `missing_field` | Object literal without a field of the interface |
| `T0313` | `duplicate_case` | Value repeated in a `switch` |
| `T0507` | `missing_default` | `switch` without `default` |
| `T0508` | `unneeded_checked` | `checked` without any calculation that can fail |

The positions are: in `T0310`, the start of the expression; in `T0311`, the name of the member; in `T0312`, the `{`; in `T0313`, the second value; in `T0507`, the `switch`; in `T0508`, the `checked`, or the `wrap` that [does not belong in it](types-3.md#wrap-with-modular-arithmetic); in `D0006`, the `!`. Besides these:

- `T0203`: the name of the field, if it is `readonly`; if not, the variable that only allows reading, such as the `p` of `(r ?? p).age = 1` with `ref r`; in another case, the start of the changed expression.
- `T0302` in `x!` and in `??`, if the value cannot be `null`.
- `T0304`: the first `null` of `null === null`, and the literal without a type, as in `print(1.5)`.
- `T0310` in `n += 1`, with an `n` that can be `null`: the `n`.
- `T0311` also for a method that does not exist for the type of the element, such as `join` on an array of objects.
- Error in the type of `try checked(...)`: the `try`.
- `T0417` on an argument that is not a variable, field or element, such as a literal, has no `fix`.

### Testing managed memory

With `--debug-alloc`, a program also obeys two environment variables:

- `TYPES_GC_STRESS=1`: makes a complete collection in each managed allocation. The output of the program must be the same.
- `TYPES_HEAP_LIMIT=N`: the managed memory in use does not go over `N` bytes; beyond that, code 105.

The `alloc` line still only counts `alloc`.

## 13. Refused examples

| Line | Code |
| --- | --- |
| `const a = [];` | `T0304` |
| `const n = s.indexOf("x"); print(s.slice(0, n));` | `T0310` |
| `if (node.next !== null) { print(node.next.value); }` | `T0310` |
| `const p: Person = { name: "Ana" };` | `T0312` |
| `const p: Person = { name: "Ana", age: 3, city: "Rio" };` | `T0311` |
| `person.name = "Eva";`, with `readonly` `name` | `T0203` |
| `function f(a: readonly u8[]): void { a.push(1); }` | `T0203` |
| `function f(p: Person): void { p.age++; }` | `T0203` |
| `function f(p: Person): void { const q = p; q.age++; }` | `T0203`, at the `q` |
| `birthday(ana)`, with `birthday(ref person: Person)` | `T0417` |
| `describe(ref ana)`, with `describe(person: Person)` | `T0418` |
| `function f(p: Person): void { const box: Person[] = [p]; box[0].age++; }` | `T0203` |
| `function f(people: Person[]): void { people.slice(0)[0].age++; }` | `T0203` |
| `function f(p: Person): void { const all: Person[] = []; all.push(p); all[0].age++; }` | `T0203` |
| `function f(ref list: readonly u8[]): void { ... }` | `T0302` |
| `function f(ref n: u32): void { ... }` | `T0302` |
| `const s: string = "a" + 1;` | `T0302` |
| `if (s.indexOf("x") === -1) { ... }` | `T0303` |
| `const c: u8 = "ab";` | `T0302` |
| `sum(numbers)`, with `sum(v: ref readonly f64[])` and `numbers: f64[]` | `T0302` |
| `let x: Person \| null = find(); while (x !== null) { x = x.next; print(x.name); }` | `T0310`, at the `x` of `print` |
| `switch (n) { case 1: return 1; }` | `T0507` |
| `const c = checked(a + b);` | `T0501` |
| `const c = try checked(a & b);` | `T0508` |
| `try checked(a / b)` in a `catch` without `case "DivisionByZero"` | `T0504` |

## 14. Not in Types-1

`ref` to scalars, functions as values, `sort` with a comparison of its own, generics, `Map`, `Set`, classes, methods in interfaces, unions other than `| null`, `?.`, spread (`...`), destructuring, optional fields, errors with fields, modules, `struct`, `async` and `unknown`. The stage of each one is in the [plan](plano.md).

## 15. Ready when

Everything on Linux and on Windows (Wine), with the validation of the repository:

1. **Compatibility:** all the tests of Types-0 pass, and the only change to them is the `ref` mark in the calls, and the compiler still compiles itself with identical bytes.
2. **Coverage:** each line of the tables of methods, functions and codes of this document, and each line of section 13, has at least one test that accepts or refuses it, with the position.
3. **Correct collector:** all the test programs give the same output with `TYPES_GC_STRESS=1`. This includes those of `tests/programs/`, with the small cases of each one.
4. **Effective collector:** a program that creates 10 GiB of objects in total, in cycles, with up to 1 MiB reachable, ends with a peak of up to 64 MiB of memory of the process. A linked list of 10 million objects is traversed and collected without a stack overflow.
5. **Numbers:** in 10 million `f64` drawn by their bits, plus the limit cases, the text is identical to that of Node, and `parse<f64>` returns the same bits.
6. **Random programs:** `fuzz.ts` starts to generate texts, arrays, objects and `null`, with at least a thousand programs per validation and no result different from the expected.
7. **Real use:** ten new programs in `tests/programs/`, with references in C and TypeScript: word count, CSV sum, JSON reader, expression calculator, binary search tree, breaking text into columns, simple `grep`, simulation of bodies (`f64`), merge sort and game of life.
8. **Performance:** in these ten, the geometric mean of the time is not greater than that of Node.
9. **Ready for threads:** a test of the runtime, in Assembly or C, creates four managed areas in four threads of the system, without any lock between them. Each one allocates, collects and checks its own data a million times, at the same time, on Linux and on Wine, without an error.

The compiler can answer "not implemented" (3 or 104) while the stage is in progress. The stage is not ready if some feature of this document still gives that answer.

### Accepted differences

- **Criterion 1:** besides the `ref` mark, three refusals of Types-0 changed, because what they refused became valid or got another error, and `mutate.ts` does not compare with the seed what uses syntax or a word of Types-1. The list is in [PR 17](https://github.com/Gabuito/types/pull/17).
- **Criterion 4:** the memory peak is only measured on Linux. On Wine and on Windows, the measure would include the memory of the system itself, so only the output is checked there.
- **Criterion 5:** each validation checks about 540 thousand numbers, 400 thousand of them drawn by their bits. The complete check ran in commit `aca7d8f`: 12 million `f64` drawn by their bits, in 20 draws, without any difference. The reading of `f64` of 0.3.0 passed the same 20 draws. The check must run again if the code that writes or reads `f64` changes: `node compiler/test/numbers.ts --seed N --count 500`, with `N` from 9001000 to 9020000, in steps of a thousand.
- **Criterion 6:** the random programs with texts, arrays, objects and `null` are in `fuzz-managed.ts`, and not in `fuzz.ts`.

### Measured performance

In commit `730b5fa`, on Linux, the geometric mean of the ten programs is 0.51 times the time of Node. The JSON reader is the only slower one, with 1.31 times. In it, about a third of the instructions belong to the collector, which traverses the whole tree again in each collection, although almost nothing of it has died. Another part is of short texts created only to be compared, as in `text.slice(a, b) === "true"`. These are the two points to handle in Types-4.
