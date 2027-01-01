Types has the syntax of TypeScript and other semantics. It compiles to a native program, for Linux and Windows on x64, with no runtime to install. What is not in this guide does not exist: there is no JavaScript library, no `console`, no `Promise`, no `any`. In the examples, `// -> x` is what a line prints, and `// error T0310` marks a line that the compiler refuses.

Sections, each shown alone by `types guide NAME`: Commands; A program; Numbers; Text; Arrays, Map and Set; Objects, null and unions; Functions; Errors; Memory; Built-in functions; Library; Projects and tests; Defects and exit codes; Frequent refusals.

## Commands

```
types check [file.ty] [--fix] [--json]     all errors at once; --fix applies the safe corrections
types run [file.ty] [--watch]              compiles and runs; --watch replaces the functions changed by each save
types build [file.ty] -o out [--target linux-x64 | windows-x64]
types test [file.ty ...] [--only text]     runs the test(...) blocks and shows what failed, with the total
types signatures [file.ty]                 every function with the errors and effects it has
types build [file.ty] --costs              builds nothing: the allocations, copies, checks and frees left, by line
types audit [file.ty]                      each `raw`, in the program and in the std it uses, with its reason
types format [file.ty ...] [--check]       the only style
types guide [section | std/fs | words]     this guide, one section, the signatures of one module, or what has the words
types pack file.ty                         the same code in fewer tokens; format undoes it
```

Without a file, they use the project of the current folder (`types.json`). An error is `main.ty:12:3: T0302 type_mismatch: message`, and the message says what was found and what was expected.

## A program

```ts
interface Reading {
  readonly place: string;
  readonly degrees: f64;
}

class BadLine extends Error {
  readonly line: usize;
}

function parseReading(text: string, line: usize): Reading throws BadLine {
  const parts = text.split(" ");
  if (parts.length !== 2) throw new BadLine({ line });
  const degrees = parse<f64>(parts[1]); // f64 | null: text that is not a number gives null
  if (degrees === null) throw new BadLine({ line });
  return { place: parts[0], degrees };
}

export function main(): 0 | 1 uses io.in, io.out, io.err {
  const warmest = new Map<string, f64>();
  try {
    let line: usize = 0;
    while (true) {
      const text = try readLine(); // string | null: null is the end of the input
      if (text === null) break;
      line++;
      if (text.trim() === "") continue;
      const reading = try parseReading(text, line);
      const before = warmest.get(reading.place) ?? reading.degrees;
      warmest.set(reading.place, Math.max(before, reading.degrees));
    }
  } catch (e) {
    switch (e.kind) {
      case "BadLine":
        writeError(`line ${e.line} is not a reading\n`);
        return 1;
      case "ReadFailed":
        writeError("cannot read the input\n");
        return 1;
    }
  }
  for (const [place, degrees] of warmest) {
    print(`${place}: ${degrees.toFixed(1)}`);
  }
  return 0;
}
```

- `main` is exported, has no parameters (use `args()`), and returns `void` or a union of exit codes from 0 to 99, as in `return run() ? 0 : 1;`: no other function can return one. It cannot throw: catch everything.
- `;` is required. Loops need braces; `if` and `else` do not. A `for` counts, `for (let i: usize = 0; i < n; i++)`, or goes `of` an array; every other loop is a `while`.
- Reserved here, unlike in TypeScript: `own ref raw throws uses boolean string any readonly` and the types of numbers.
- Order does not matter among declarations. Only constants, types, errors and functions exist at the top of a file: no global variables, no statements. A global constant has its type written and is a literal, or a `readonly` array of them:

```ts
const LIMIT: u32 = 2;
const PRIMES: readonly u32[] = [2, 3, 0xb];

export function main(): void uses io.out {
  print(PRIMES[1] * LIMIT); // -> 6
}
```

- There is no `do`, `for...in`, label, `enum`, `var` or `let` without a value. `n++` and `n = 1` are statements, not values, and a `for` has one variable. The escapes of a text are `\n \r \t \0 \x41 \\ \"`.

## Numbers

`i8 i16 i32 i64 u8 u16 u32 u64 usize f32 f64`. There is no type `number`. **Nothing converts by itself**, and both sides of an operator have the same type. A literal takes the type that the place asks for.

```ts
const count: u32 = 7;
const total: u64 = u64(count) * 2; // convert with the name of the type
const half = f64(count) / 2;
print(total); // -> 14
print(half); // -> 3.5
print(count / 2); // -> 3
const wrong: u64 = count; // error T0302
const x = 5; // error T0304
let n: i32 = 5;
n += i32(count);
print(n); // -> 12
print((n & 1) === 0); // -> true
print(wrap<u8>(n * 100)); // -> 176
```

- A literal needs a type from its place: write `const x: u32 = 5;`, `let i: usize = 0;` and `print(u32(1))`. Lengths and indexes are `usize`.
- `wrap<T>(...)` keeps the low bits, and `+ - *` inside of it do not overflow: `wrap<u64>(hash * 31)`.
- Integer overflow, division by zero, a conversion that does not fit and an index out of range are **defects**: the process ends with code 101. No `catch` sees them. For numbers from outside, `checked` turns those of its own arithmetic into errors:

```ts
function area(width: u32, height: u32): u32 throws Overflow {
  return try checked(width * height);
}
```

- `checked` can throw `Overflow`, `DivisionByZero` and `OutOfRange` (conversions and shifts), only those that the operations in it can cause.
- `>>` keeps the sign of signed types. There is no `>>>`, `**`, `==` or `!=`. `%` does not exist for `f32` and `f64`.
- `a - b` with unsigned numbers is a defect if `b > a`. In a loop that counts down, use `for (let i: usize = n; i > 0; i--)` and `i - 1`.
- `Math` has only `PI`, `sqrt floor ceil trunc exp log sin cos pow(x, y)` (for `f32` and `f64`), `abs`, `min(a, b)` and `max(a, b)` (any one type). For a square root, write `sqrt`, not `pow(x, 0.5)`.

## Text

A `string` is bytes, normally UTF-8. `s.length` counts bytes and `s[i]` is a `u8`. A literal of one byte can be a `u8`.

```ts
const s = "pão, chá";
print(s.length); // -> 10
let digits: u32 = 0;
for (let i: usize = 0; i < s.length; i++) {
  const c = s[i];
  if (c >= "0" && c <= "9") digits++;
}
print(s.split(", ").join("|")); // -> pão|chá
print(s.slice(0, 4)); // -> pão
const at = s.indexOf(","); // usize | null, never -1
if (at !== null) print(at); // -> 4
print(`${digits} of ${s.length}`); // -> 0 of 10
const first: string = s[0]; // error T0302
```

- Methods: `slice(i, j?) indexOf(t, i?) includes startsWith(t, i?) endsWith split trim toUpperCase toLowerCase` (ASCII) `repeat padStart padEnd replaceAll`. There are no regular expressions, and no `for...of` on text.
- `===` and `<` compare content. `+` joins only two `string`: write `` `${n}` `` for the rest. `x.toFixed(2)` is for `f32` and `f64`.
- `parse<T>(s)` gives `T | null` and accepts no spaces: `parse<i64>("12")`. `T` is a type of number or a union of texts.
- To build a long text, `push` the pieces into a `string[]` and `join("")`, or `print` and `write` them.
- Bytes become text only from an `own u8[]`, with `textOf`, as under Memory.

## Arrays, Map and Set

```ts
const list: i32[] = [3, 1, 2];
list.push(5);
list.sort();
print(list.map((x) => `${x}`).join(" ")); // -> 1 2 3 5
print(list.pop() ?? 0); // -> 5
const grid: u8[][] = [];
for (let y: usize = 0; y < 3; y++) {
  grid.push(new Array<u8>(4).fill(0)); // one new row each time
}
grid[1][2] = 9;
const names = ["Rui", "Ana", "Bia"];
names.sort((a, b) => compare(b, a));
print(names[0]); // -> Rui
const sum: i32 = list.reduce((total, x) => total + x, 0);
print(sum); // -> 6
const seen = new Set<string>(names);
print(seen.has("Eva")); // -> false
const byLength = new Map<usize, string[]>();
for (const name of names) {
  const group = byLength.get(name.length);
  if (group === null) byLength.set(name.length, [name]);
  else group.push(name);
}
print(byLength.size); // -> 1
```

- `[]` needs a type: `const a: u32[] = [];`. `new Array<T>(n)` exists only with `.fill(x)`. `a[a.length] = x` is a defect; use `push`.
- Arrays: `push pop shift splice(i, n) slice reverse fill sort(f?) indexOf includes join` (of `string[]`) `map filter find findIndex some every reduce(f, start)`. To go through one, `for (const x of a)` or `for (const [i, x] of a.entries())`; `[...a]` is a copy. `sort()` puts numbers in order of value. `pop`, `shift`, `find` and `Map.get` give `T | null`; `indexOf` and `findIndex` give `usize | null`. A method that takes a function also visits what the function pushes to the array. There is no `concat`, `flat`, `unshift` or `lastIndexOf`: use `[...a, ...b]`.
- `[a[i], a[j]] = [a[j], a[i]];` exchanges two places of the same type. Neither can depend on the other or call a function: `const at = next[i];` comes before it.
- In `sort`, never subtract unsigned numbers: use `compare(a, b)`, which gives -1, 0 or 1.
- `Map`: `size get has set delete clear keys values`; `Set`: `size has add delete clear values`. The order is that of insertion. `keys()` and `values()` give arrays. A key is a number, a `boolean` or a `string`; for a pair, make a text or a number of it.
- The total of `reduce` cannot be changed inside, so fill a `Map` or an array with a `for`.

## Objects, null and unions

```ts
interface Lamp {
  readonly name: string;
  watts: u32;
  note?: string; // string | null, and null if it is left out
}

type Color = "red" | "green";

type Shape =
  | { readonly kind: "circle"; readonly radius: f64 }
  | { readonly kind: "box"; readonly width: f64; readonly height: f64 };

function areaOf(shape: Shape): f64 {
  switch (shape.kind) { // every case, and no default
    case "circle":
      return 3.14 * shape.radius * shape.radius;
    case "box":
      return shape.width * shape.height;
  }
}

function describe(lamp: Lamp): string {
  const note = lamp.note; // a field has to be kept in a const to be tested
  if (note === null) return lamp.name;
  return `${lamp.name} (${note})`;
}

export function main(): void uses io.out {
  const lamp: Lamp = { name: "desk", watts: 40 };
  const other: Lamp = { ...lamp, note: "old" };
  print(describe(other)); // -> desk (old)
  print(lamp === other); // -> false
  print(areaOf({ kind: "box", width: 2, height: 1.5 })); // -> 3
  const color = parse<Color>("red");
  if (color !== null) print(color); // -> red
}
```

- `null` is the only absence: there is no `undefined`. `T | null` allows only `===`, `!==`, `??`, `?.` and `!`, until a test shows that it is not null. `x!` is checked, and is a defect if `x` is null. `if (x)` needs a `boolean`.
- The only unions are `T | null`, unions of texts, and unions of objects that differ in one `readonly` field with a text, as above.
- `=` shares an object or array, `{ ...b, x: 3 }` makes a new object whose fields are still shared, and `copy b` duplicates everything it reaches: `const d = copy b;`. It keeps links and cycles inside the copy, and refuses functions, `own` and what `=` already copies.
- `readonly Item`, of an interface or union, protects everything that it reaches, and not only the first level. An `Item` can be given to it, never the opposite; `copy` makes one that can change: `const mine: Item = copy item;`. An array of them is `readonly (readonly Item)[]`.
- An interface is only its name: two with the same fields are different types. An object literal needs a type from its place, and all the fields. There are no methods, classes (other than errors), tuples or `extends` of interfaces: write functions.
- `const { name, watts } = lamp;` works for objects, not for arrays.
- A `struct` is declared as an interface but stored by value, without an allocation: `=` copies it. Its fields are numbers, `boolean`, other structs or arrays of fixed size, as `[f32; 3]`. Use it for many small values in an array:

```ts
struct Dot {
  x: f64;
  y: f64;
}

function moved(dot: Dot, by: f64): Dot {
  return { ...dot, x: dot.x + by };
}

export function main(): void uses io.out {
  const dots: Dot[] = [{ x: 1, y: 2 }];
  dots.push(moved(dots[0], 5));
  dots[0].x += 0.5; // change it where it is
  let last = dots[1]; // a copy
  last.y = 9;
  print(`${dots[0].x} ${dots[1].y} ${last.y}`); // -> 1.5 2 9
  const first = dots[0];
  first.x = 3; // error T0203
}
```

- `[f64; 3]` is also stored by value, has exactly three elements and is written `[1, 2, 3]` or `new Array<f64>(3).fill(0)`. It has `length`, `for...of`, `fill` and `set`, and nothing else: no `push`, `map` or `slice`.
- A `struct` has no `===`, and is not a key, a case of a union or JSON.
- A `switch` on a number or a `string` needs a `default`, the last. Every `case` with statements but the last ends in `break`, `return`, `throw` or `continue`.

## Functions

**A parameter can be changed only if it is marked with `ref`, in the declaration and in the call.** Without it, what the parameter reaches is only for reading. A call can still give a way around it: what `same(p)` or `[p].map((q) => q)` returns is not protected.

```ts
interface Counter {
  hits: u32;
}

function hit(ref counter: Counter, ref log: string[], name: string): void {
  counter.hits++;
  log.push(name);
}

function apply<A, B, E extends Error, F extends Effect>(
  list: readonly A[],
  f: (x: A) => B throws E uses F,
): B[] throws E uses F {
  const result: B[] = [];
  for (const x of list) {
    result.push(try f(x));
  }
  return result;
}

function largest<T extends Ordered>(list: readonly T[]): T | null {
  let best: T | null = null;
  for (const x of list) {
    if (best === null || x > best) best = x;
  }
  return best;
}

export function main(): void uses io.out {
  const counter: Counter = { hits: 0 };
  const log: string[] = [];
  hit(ref counter, ref log, "a");
  print(counter.hits + 1); // -> 2
  const lengths = apply(["one", "three"], (s) => s.length);
  print(largest(lengths) ?? 0); // -> 5
  const add = (n: u32): void => {
    counter.hits += n; // it uses the variable, not a copy
  };
  add(4);
  print(counter.hits); // -> 5
}
```

- Assigning to a parameter changes only the variable of the function, even with `ref`: `counter = other;` does nothing outside. Every function has the type of its result written; an arrow function can leave it out. There are no default or optional parameters, and no `function` inside another: use an arrow function in a `const`. An arrow function cannot call itself.
- A number, `boolean`, `struct` or `[T; N]` can be `ref`, and then assigning changes the variable of the caller. What is passed is a `let` variable, or a part of one or of an `own` array, and never of a `T[]`, which can move: write `a[0] = next(a[0]);`. A function that only gives an answer returns it. A `string` cannot be `ref`: return the new one.

```ts
function count(ref total: u32, ref worst: u32, sizes: readonly u32[]): void {
  for (const size of sizes) {
    total += size;
    if (size > worst) worst = size;
  }
}

export function main(): void uses io.out {
  let total: u32 = 0;
  let worst: u32 = 0;
  count(ref total, ref worst, [3, 9, 4]);
  print(`${total} ${worst}`); // -> 16 9
}
```

- The type of a function is `(x: u32) => string throws NotFound uses fs.read`. In a type nothing is deduced: without `throws` and `uses`, it does neither.
- Limits of a type parameter: none (only stored and passed on), `Equal`, `Key` (for `Map`), `Ordered` (`<`, `sort`, `compare`), `Numeric`, `Json`, `Copyable` (`copy item`), or fields: `T extends { id: u32 }`. What nothing tells is written in the call: `first<u32>([])`. `E extends Error` and `F extends Effect` pass on what a function received can throw and use. A `catch` of an `E` has no `switch`: it undoes what was done, and every path ends in `throw e;`.

## Errors

An error is a class with `readonly` fields. The compiler knows which ones each function can throw.

- **`try` goes before every call that can throw**, also inside a `try` block: `const text = try readText(path);`. Without a `catch` around it, the error goes up to the caller.
- An exported function declares its errors: `throws NotFound | ReadFailed`. In the others it can be left out, and is deduced. The same goes for effects: `uses fs.read, io.out`.
- `catch (e)` contains one `switch (e.kind)` with every error that the block can throw, and no `default`. There is no `finally`, `e.message` or `instanceof`. Inside a `case`, `e` has the fields of that error.
- To replace an error by another, catch the first in the function that calls and `throw new Other({ ... })` in the `case`.
- Effects: `io.in io.out io.err os.args os.env fs.read fs.write process.run time.read time.sleep random.read net.connect net.listen memory.collect memory.read`.

## Memory

Text, arrays, objects and collections are collected by the runtime. Two kinds of value have one owner instead, and the compiler closes or frees them at the end of the block: `own T[]`, a block of numbers of fixed size from `alloc`, and open files.

```ts
import { closeFile, createFile, FileWriter, openRead, writeText } from "std/fs";

function writeLine(output: ref FileWriter, line: string): void {
  try output.write(`${line}\n`);
}

function numberLines(from: string, to: string): u32 {
  const input = try openRead(from);
  const output = try createFile(to);
  let count: u32 = 0;
  while (true) {
    const line = try input.readLine();
    if (line === null) break;
    count++;
    try writeLine(ref output, `${count} ${line}`);
  }
  try closeFile(output); // required: it is what writes the end. After it, `output` cannot be used
  return count;
}

function barOf(filled: usize): string {
  const bar = try alloc<u8>(8); // can throw OutOfMemory; all zero
  for (let i: usize = 0; i < bar.length; i++) {
    bar[i] = i < filled ? "#" : ".";
  }
  return textOf(bar);
}

export function main(): void uses io.out, fs.read, fs.write {
  try {
    print(try barOf(3)); // -> ###.....
    try writeText("in.txt", "a\nb\n");
    print(try numberLines("in.txt", "out.txt")); // -> 2
  } catch (e) {
    switch (e.kind) {
      case "FileFailed":
        print(`${e.path}: ${e.reason}`);
        break;
      case "OutOfMemory":
        print(e.kind);
        break;
    }
  }
}
```

- An `own` value lives in a `const`. Passing it to an `own` parameter, returning it or `free(x)` consumes it. To lend it, the parameter is `ref u8[]` (called with `ref x`), `ref readonly u8[]` (called with `x`; a `string` also fits) or `ref FileWriter`. A `T[]` cannot be lent this way.
- Use `own` arrays only for large buffers of numbers or structs: `u8[]` is simpler and grows.
- `own T[]`, `ref T[]` and `[T; N]` have `a.fill(0)` and `a.set(source, at, start, end)`, which copies `source` to `a` from `at` on; the last three can be left out.

## Built-in functions

`print(x)` and `write(x)` take one number, `boolean` or `string`; `print` adds a line break. `writeError(text)` writes to the error output. `readAll()` gives the whole input, `readLine()` one line or null, `args()` the arguments without the name of the program. The two that read throw `ReadFailed`. Whole files are read and written by `readText(path)` and `writeText(path, text)` of `std/fs`, which throw `FileFailed`. Also `parse<T>(s)`, `compare(a, b)`, `textOf(bytes)`, `bitsOf(f64)`, `wrap<T>(n)`, `checked(...)`, `alloc<T>(n)`, `free(x)`.

The output is held in memory and sent at the end, before a defect too, so `print` in a loop is fast.

## Library

```ts
import { parseJson, stringifyJson } from "std/json";

interface Planet {
  readonly name: string;
  readonly moons: u32;
  readonly rings?: boolean;
}

export function main(): 0 | 1 uses io.out {
  try {
    const planets = try parseJson<Planet[]>(`[{"name":"Mars","moons":2}]`);
    print(planets[0].name); // -> Mars
    print(try stringifyJson<Planet>({ name: "Venus", moons: 0 })); // -> {"name":"Venus","moons":0}
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "InvalidJson":
        print(`${e.path}: ${e.reason}`);
        return 1;
      case "JsonFailed":
        return 1;
    }
  }
}
```

- `std/json`: `parseJson<T>` checks the text against the type; `parseJsonExact<T>` also refuses unknown fields; `JsonValue` is a union for JSON of any form.
- `std/fs`: `readText writeText readFile writeFile openRead createFile createNew openAppend closeFile replaceText stat readDirectory makeDirectory remove rename`. All throw `FileFailed`, with `path`, `reason` and `systemCode`, the number of the system or 0. After a `write`, `flush` or `sync` fails, all calls on that writer fail: write the file again from the start.
- `openInside(folder, path)`, in `std/fs`: opens to read, for a path that comes from outside of the program. It never leaves `folder`, by `..` or by a link: the reason is `outside`.
- `std/path`: `joinPath parentPath fileName extensionOf normalizePath fromSystemPath`.
- `std/process`: `run(program, args, options)`, with no shell.
- `std/time`: `now elapsed sleep formatTime parseTime`. `std/random`: `randomU64 randomBytes randomBelow seededRandom`. `std/env`: `environment`.
- `std/memory`: `collectMemory memoryStats`. Memory needs no calls: they are to measure, or for after a large file.
- `std/thread`: `scope region cpuCount coreGroups`, `Atomic`, `Shared`, `Mutex` and `Channel`, for threads. No two threads reach a value that one can change: the compiler refuses what a task captures or returns if it does not cross.

```ts
import { Atomic, scope, Shared, Task, ThreadFailed } from "std/thread";

function sumOf(all: u32[]): u64 throws ThreadFailed uses thread.start {
  const numbers = new Shared(copy all); // nobody changes it any more
  const done = new Atomic<u32>(0);
  return try scope({ threads: 4 }, (ref tasks) => {
    const started: Task<u64>[] = [];
    for (const part of numbers.split(4)) {
      started.push(try tasks.spawn(() => {
        let sum: u64 = 0;
        for (const n of part.read()) {
          sum += u64(n);
        }
        done.update((n) => n + 1);
        return sum; // an object is returned as copy x
      }));
    }
    return started.reduce((sum, task) => sum + task.join(), u64(0));
  }); // every task has ended; the first error is thrown
}
```

  Changing data: `new Mutex<Map<string, User>>(new Map())`, then `users.lock((ref all) => copy all.get(key))`. In `lock` nothing waits: no `sleep`, `join`, network or other `lock`. `new Channel<string>(8)` is a queue: `send`, `receive`, `close`. A task's error cancels the others (`isCancelled`): they end at the next wait, without `catch`. With `scope({ containDefects: true }, ...)`, a defect ends only its task, and a `Mutex` it held is `D0012` until a `repair`.

- `std/test`: `assert assertEqual fail testDirectory`.
- `std/net`: `connect listen`, for TCP. `listen` is for this machine only, unless `host` is `"0.0.0.0"` or `"::"`. They throw `NetFailed`, with `address`, `reason` and `systemCode`. There is no TLS.
- `std/http`: `serve simulate matchPath queryValues findHeader header textResponse jsonResponse fileResponse sendRequest`. A defect in an answer is a 500, and the server goes on.

```ts
import { fileResponse, matchPath, Request, Response, serve, simulate, textResponse } from "std/http";
import { listen, NetFailed } from "std/net";

function answer(request: Request): Response uses fs.read {
  const greeted = matchPath("/hello/:name", request.path);
  if (greeted !== null) {
    return request.method === "GET" ? textResponse(200, `hello, ${greeted[0]}`) : textResponse(405, "use GET");
  }
  const page = matchPath("/pages/*", request.path);
  if (page !== null) {
    try {
      return try fileResponse("pages", page[0]); // never leaves the folder
    } catch (e) {
      switch (e.kind) {
        case "FileFailed":
          return textResponse(e.reason === "notFound" ? 404 : 403, e.reason);
      }
    }
  }
  return textResponse(404, "nothing here");
}

function work(): void throws NetFailed uses net.listen, io.err, fs.read {
  try serve(try listen({ port: 8080 }), {}, answer); // until Ctrl+C or server.stop()
}

export function main(): void uses io.out, io.err, fs.read {
  const said = simulate("GET /hello/ana%20b HTTP/1.1\r\nHost: x\r\n\r\n", {}, answer); // no network, for tests
  print(said.split("\r\n")[0]); // -> HTTP/1.1 200 OK
}
```

`answer` cannot throw: each error becomes a response. It can take a second parameter, `server: ServerControl`. The options of `serve` are limits, all on by default. One request is answered at a time, and `Date`, `Content-Length` and `Connection` belong to the server. Use `header(name, value)` for a value that comes from outside.

`types guide std/fs` shows the signatures of one of them.

## Projects and tests

`types.json`, in the folder of the project, lists every effect that `main` can have:

```json
{ "name": "tides", "version": "0.1.0", "main": "src/main.ty", "effects": ["io.out"] }
```

`src/tides.ty`:

```ts
import { assertEqual } from "std/test";

export class NoTides extends Error {}

export function highest(levels: readonly f64[]): f64 throws NoTides {
  if (levels.length === 0) throw new NoTides();
  return levels.reduce((best, x) => Math.max(best, x), levels[0]);
}

test("the highest level", () => {
  assertEqual(try highest([1.5, 2.25, 0.5]), 2.25);
});
```

`src/main.ty`:

```ts
import { highest } from "./tides.ty";

export function main(): 0 | 1 uses io.out {
  try {
    print(try highest([0.5, 1.25])); // -> 1.25
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "NoTides":
        return 1;
    }
  }
}
```

- An import names a file with its extension, or a module of `std`. There is no `import *` or `export default`. What an exported function mentions has to be exported too.
- A test can throw: that is a failure. It declares the effects it has, other than output, after the parenthesis: `test("reads", () => { ... }) uses fs.read;`. `assertEqual` compares content, at any depth.

## Defects and exit codes

A defect is a mistake of the program: no `catch` gets it, and it prints its place: `defect D0001 index_out_of_bounds at main.ty:12:5`. `D0002` is integer overflow, `D0003` division by zero, `D0004` a conversion that does not fit, `D0005` a bad shift, `D0006` `x!` with null, `D0007` stack overflow, `D0008` wrong use of the library, `D0009` a failed `assert`, `D0010` an array that grew during a method such as `map` or `sort`: use `for...of`, or add after it.

After `D0001`, the line `  index 5, length 3` has the wrong index. The next ones say who called, the last call first, as in `  called by total at main.ty:30:9`: the function where the call is written, and its place. They also follow `memory exhausted`.

Exit codes: 0 to 99 from `main`; 101 defect; 103 `types run` with a program that does not compile; 105 out of memory; 106 the output could not be written.

## Frequent refusals

| Code | What to do |
| --- | --- |
| `T0302` type_mismatch | Convert with `u32(x)`, `usize(x)`... or change the type of the variable |
| `T0304` literal_without_type | Write the type: `let n: u32 = 0;` |
| `T0310` possibly_null | Test the variable, or use `??`. Keep a field or an element in a `const` first |
| `T0203` assign_to_const | Mark the parameter with `ref`, or the variable with `let` |
| `T0502`, `T0601` | Add the error to `throws`, or the effect to `uses` |
| `T0504` catch_not_exhaustive | Add the `case` that the message names |
| `T0316` missing_case | The same, in the `switch` on a union |
| `T0420` | Close the file with `try closeFile(x)` on every way out |
