# Getting started with Types

For someone who has used TypeScript, or something like it, and wants to write a first program. It is about version 0.5.2; to install it, see the [README](../README.md#install). Everything here was compiled and run, and what comes after `$` is the command.

## The first program

`hello.ty`:

```ts
export function main(): void uses io.out {
  const names = ["Ana", "Rui"];
  for (const name of names) {
    print(`hello, ${name}`);
  }
}
```

```console
$ types run hello.ty
hello, Ana
hello, Rui
```

`main` is where the program starts. `uses io.out` says that it writes to the output: an exported function declares everything that it does outside the program.

`types build` makes the executable, which needs nothing else to run:

```console
$ types build hello.ty -o hello
$ ./hello
hello, Ana
hello, Rui
```

On Windows, use `-o hello.exe`. With `--target windows-x64` or `--target linux-x64`, one system makes the program for the other.

## Numbers have a size

There is no `number`. There are `u8`, `u16`, `u32`, `u64` and `usize`, without a sign, `i8`, `i16`, `i32` and `i64`, with a sign, and `f32` and `f64`. Nothing is converted by itself.

`total.ty`:

```ts
export function main(): void uses io.out {
  const count: u32 = 7;
  const total: u64 = count;
  print(total * 2);
}
```

```console
$ types check total.ty
total.ty:3:22: T0302 type_mismatch: found `u32`, expected `u64`
$ types check total.ty --fix
$ types run total.ty
14
```

When `check` answers nothing, there are no errors. `--fix` changed `count` to `u64(count)`. It only applies a correction that does not change the result of the program; for the others, the compiler makes a suggestion and you decide.

An overflow, a division by zero or an index out of the array stops the program, with the position and exit code 101. This is a **defect**, a mistake of who wrote the program, and no `catch` hides it.

## `null` is the only absence

There is no `undefined`. A search that may find nothing gives `T | null`, and the compiler only lets you use the value after you deal with the `null`.

`count.ty`:

```ts
export function main(): void uses io.out {
  const counts = new Map<string, u32>();
  for (const word of "sun sea sun".split(" ")) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  for (const [word, count] of counts) {
    print(`${word}: ${count}`);
  }
}
```

```console
$ types run count.ty
sun: 2
sea: 1
```

## Errors are in the signature

An exported function says in `throws` what it can throw. Who calls it writes `try`, and the `catch` handles each error by its name.

`lines.ty`:

```ts
import { readText } from "std/fs";

function countLines(path: string): usize {
  const text = try readText(path);
  return text.trim().split("\n").length;
}

export function main(): 0 | 1 uses io.out, fs.read {
  try {
    print(try countLines("hello.ty"));
    print(try countLines("nothing.ty"));
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "FileFailed":
        print(`${e.path}: ${e.reason}`);
        return 1;
    }
  }
}
```

```console
$ types run lines.ty
6
nothing.ty: notFound
$ types signatures lines.ty
lines.ty:3:1: function countLines(path: string): usize throws FileFailed uses fs.read // FileFailed from std/fs
lines.ty:8:1: export function main(): 0 | 1 uses fs.read, io.out
```

`countLines` is not exported, so it can leave out its errors and effects, and the compiler deduces them. `types signatures` shows what it deduced.

If a `case` is missing, the program does not compile. So a new error in a function shows up in every place that has to handle it.

## Who changes what

A function only changes an argument marked with `ref`, in the declaration and in the call. Without the mark, the compiler refuses the change.

`account.ty`:

```ts
interface Account {
  readonly owner: string;
  balance: u32;
}

function deposit(ref account: Account, amount: u32): void {
  account.balance += amount;
}

export function main(): void uses io.out {
  const account: Account = { owner: "Ana", balance: 10 };
  deposit(ref account, 5);
  print(account.balance);
}
```

```console
$ types run account.ty
15
```

There are still [four rare ways](https://github.com/Gabuito/types/issues/61) to escape this check.

Texts, arrays and objects are collected by themselves when nothing uses them any more. Files, connections and blocks from `alloc` have a single owner (`own`): the compiler refuses to use them after they are closed, and closes what you only read or forgot. A file that you write needs `closeFile`, because the last write can fail. The [manual](https://github.com/Gabuito/types/blob/v0.5.2/compiler/guide.md#memory) shows how.

Without `ref`, an argument can still be read by every name that shares it. When nobody should change an object, write `readonly` before its type. It protects everything that the object reaches, and not only the first level, as in TypeScript. `=` shares an object, and `copy` duplicates it with all that it reaches, so the copy can change.

`team.ty`:

```ts
interface Player {
  readonly name: string;
  points: u32;
}

interface Team {
  readonly players: Player[];
}

function best(team: readonly Team): readonly Player {
  let found = team.players[0];
  for (const player of team.players) {
    if (player.points > found.points) found = player;
  }
  return found;
}

export function main(): void uses io.out {
  const team: Team = { players: [{ name: "Ana", points: 3 }, { name: "Rui", points: 5 }] };
  const winner = best(team);
  const next: Player = copy winner;
  next.points += 1;
  print(`${winner.name}: ${winner.points}, then ${next.points}`);
}
```

```console
$ types run team.ty
Rui: 5, then 6
```

Changing `winner.points` does not compile. `readonly` does not stop a change by another name that is not `readonly`, such as `team`.

## Many small values

A `struct` is declared like an `interface`, but it is a value, like a number: it is stored inside the array or the object, with no allocation, and `=` copies it. Its fields are numbers, `boolean`, other structs and arrays of a fixed size, such as `[f32; 3]`.

`bodies.ty`:

```ts
struct Body {
  x: f64;
  speed: f64;
}

function advance(ref bodies: Body[], time: f64): void {
  for (let i: usize = 0; i < bodies.length; i++) {
    bodies[i].x += bodies[i].speed * time;
  }
}

export function main(): void uses io.out {
  const bodies: Body[] = [{ x: 0, speed: 2 }, { x: 10, speed: -1 }];
  const start = copy bodies;
  advance(ref bodies, 3);
  for (const [i, body] of bodies.entries()) {
    print(`from ${start[i].x} to ${body.x}`);
  }
}
```

```console
$ types run bodies.ty
from 0 to 6
from 10 to 7
```

Use an `interface` for the rest: a `struct` does not go in JSON, in the key of a `Map`, in a union or in `===`. It saves the allocations, but the program is not as fast as in C yet: the [notes of 0.5.0](versoes/0.5.0.md#limites-conhecidos) *(in Portuguese)* give the numbers.

## Running another program

`run`, of `std/process`, starts a program and waits for it: `try run("git", ["status"], { timeout: 5000 })`. **Always pass a `timeout`,** in milliseconds, that fits the program: when it ends, `run` ends the program and throws `ProcessFailed`, with the reason `timedOut`. If you leave it out, `run` can hold your program for a minute.

The time limit is not isolation. A hostile program that runs as the same user can interfere with yours: run it as another user or in a container.

## A project with tests

A project is a folder with a `types.json`, which says where `main` is and lists the effects that the program can have. If the code starts to do something that is not on the list, such as opening a connection, it does not compile until someone adds it there.

`shop/types.json`:

```json
{ "name": "shop", "version": "0.1.0", "main": "src/main.ty", "effects": ["io.err", "net.listen"] }
```

`shop/src/orders.ty`:

```ts
import { assertEqual } from "std/test";

export interface Item {
  readonly name: string;
  readonly price: u32;
  readonly amount: u32;
}

export class EmptyOrder extends Error {}

export function totalOf(items: readonly Item[]): u32 throws EmptyOrder | Overflow {
  if (items.length === 0) throw new EmptyOrder();
  let total: u32 = 0;
  for (const item of items) {
    total = try checked(total + item.price * item.amount);
  }
  return total;
}

test("adds the items", () => {
  const items: Item[] = [
    { name: "bread", price: 700, amount: 2 },
    { name: "tea", price: 350, amount: 1 },
  ];
  assertEqual(try totalOf(items), 1750);
});
```

`checked` turns an overflow of the calculation into the error `Overflow`. Use it with numbers that come from outside, so that a strange order does not stop the program.

`shop/src/main.ty`:

```ts
import { jsonResponse, Request, Response, serve, simulate, textResponse } from "std/http";
import { parseJson } from "std/json";
import { listen } from "std/net";
import { assert } from "std/test";
import { Item, totalOf } from "./orders.ty";

interface Receipt {
  readonly total: u32;
}

function answer(request: Request): Response {
  if (request.path !== "/orders") return textResponse(404, "unknown path");
  if (request.method !== "POST") return textResponse(405, "use POST");
  try {
    const receipt: Receipt = { total: try totalOf(try parseJson<Item[]>(request.body)) };
    return try jsonResponse(200, receipt);
  } catch (e) {
    switch (e.kind) {
      case "InvalidJson":
        return textResponse(400, `${e.path}: ${e.reason}`);
      case "EmptyOrder":
        return textResponse(422, "empty order");
      case "Overflow":
        return textResponse(422, "total too large");
      case "JsonFailed":
        return textResponse(500, "the answer does not fit in JSON");
    }
  }
}

export function main(): 0 | 1 uses io.err, net.listen {
  try {
    try serve(try listen({ port: 8080 }), {}, answer);
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "NetFailed":
        writeError(`${e.address}: ${e.reason}\n`);
        return 1;
    }
  }
}

test("answers the total", () => {
  const body = `[{"name":"bread","price":700,"amount":2}]`;
  const said = simulate(
    `POST /orders HTTP/1.1\r\nHost: x\r\nContent-Length: ${body.length}\r\n\r\n${body}`,
    {},
    answer,
  );
  assert(said.endsWith(`{"total":1400}`));
});
```

`simulate` gives a request to `answer` without using the network, which is what a test needs. Inside the folder, `types test` runs both tests, each one in a process of its own and in a random order:

```console
$ cd shop
$ types test
passed src/main.ty:44:1 answers the total (3 ms)
passed src/orders.ty:20:1 adds the items (2 ms)
2 passed, 0 failed, seed 543268971
```

And `types run` starts the server, which only answers this computer, until you press Ctrl+C:

```sh
types run
curl -d '[{"name":"bread","price":700,"amount":2}]' http://127.0.0.1:8080/orders   # in another terminal
```

The answer is `{"total":1400}`. The server of 0.5.2 answers one request at a time, in a single thread, and has no TLS.

## What changes if you come from TypeScript

| In TypeScript | In Types |
| --- | --- |
| `number` | `u32`, `usize`, `i64`, `f64`... |
| `undefined`, `any`, `x as T` | They do not exist. An absence is `null` |
| `a.forEach(f)` | `for (const x of a)`, or `for (const [i, x] of a.entries())` |
| `a.indexOf(x) === -1` | `a.indexOf(x) === null` |
| `n.toString()` | `` `${n}` `` |
| `Number(text)` | `parse<f64>(text)`, which gives `null` if the text is not a number |
| `class` with methods | `interface` and functions. `class` only declares errors |
| `try { f(); } catch { }` | `try { try f(); } catch (e) { switch (e.kind) { ... } }` |
| `console.log(x)` | `print(x)` |
| `text.length` in units of UTF-16 | `text.length` in bytes of UTF-8: `"pão".length` is 4 |
| `structuredClone(x)` | `copy x` |
| `package.json` and npm | `types.json` and `std`. There are no packages yet |

## After this

- The [manual](https://github.com/Gabuito/types/blob/v0.5.2/compiler/guide.md) goes through the whole language in a single text. `types guide` prints it, and `types guide std/http` shows one module of the library.
- The notes of [0.5.2](versoes/0.5.2.md#limites-conhecidos) and [0.5.0](versoes/0.5.0.md#limites-conhecidos) *(in Portuguese)* say the limits of this version.
- The exact rules are in [Types-0](types-0.md), [Types-1](types-1.md), [Types-2](types-2.md) and [Types-3](types-3.md), with the parts of [Types-4](types-4.md) that it lists as being in the compiler.
