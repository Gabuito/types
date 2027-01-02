# Types-5: threads, waiting and network

Types-5 adds to [Types-4](types-4.md) system threads managed by the code, `async` and `await`, values shared between threads without a data race, control of the managed memory, and an HTTP server with several threads. This document sets the rules and only says what changes. What it does not mention stays as in Types-4, [Types-3](types-3.md), [Types-2](types-2.md), [Types-1](types-1.md) and [Types-0](types-0.md).

- A summary in Portuguese is in [resumo-types-5.md](resumo-types-5.md).
- **What is in the compiler:** [`std/memory`](#stdmemory), [giving memory back](#giving-memory-back) and [the limit of the process](#the-limit-of-the-process), and, of `std/thread`, [`Shared`](#sharedt) with `region`, [`Atomic`](#atomict), [`Mutex`](#mutext), [`Channel`](#channelt) and [tasks](#4-tasks) with a common function, with their [cancellation](#cancellation) and [contained defects](#a-defect-in-a-task), also [in `serve`](#a-defect-in-an-answer), with [the memory of an answer](#memory-of-an-answer) and `answerMemoryLimit`, and the language of [`async` and `await`](#5-waiting): `async` functions, `async` tasks, the `async` body of `scope`, with `D0011`, and the `async` answer of `serve` and `simulate`. Not yet: the server with several threads, the body in parts and `openRequest`. **Not fulfilled yet:** the result of a task is copied twice, once at its end and once in `join`, where [the text](#literals-that-run-elsewhere) promises one copy ([issue 154](https://github.com/Gabuito/types/issues/154)). On Windows, if a device refuses to cancel the reading of the input, `cancel()` only returns when something comes, and the other tasks of that `scope` cannot start nor end meanwhile. And if the system does not create the job that holds the program of `runProgram`, a [cancellation](#cancellation) ends that program, but not those that it started. On Windows, an `await` that reads the input from a console holds the other tasks of the thread from the first key until the end of the line. The text, the goals and the criteria come first. An example marked as accepted becomes a test when its part is implemented.
- What is in none of the six documents is refused, never accepted with another meaning.
- A valid Types-4 program is a valid Types-5 program with the same result, except for what [section 13](#13-compatibility) lists.

## 1. Example

```ts
import { fileResponse, matchPath, Request, Response, sendRequest, serveThreads, textResponse } from "std/http";
import { listen } from "std/net";
import { Atomic, Mutex } from "std/thread";

interface Page {
  readonly text: string;
  readonly seen: u32;
}

export function main(): 0 | 1 uses net.listen, net.connect, fs.read, thread.start, thread.read, io.err {
  const pages = new Mutex<Map<string, Page>>(new Map());
  const hits = new Atomic<u64>(0);
  try {
    const listener = try listen({ port: 8080 });
    try serveThreads(listener, { threads: 4 }, async (request) => {
      const path = request.path;
      hits.update((n) => n + 1);
      if (path === "/hits") return textResponse(200, `${hits.read()}`);

      const known = await pages.lock((ref all) => copy all.get(path));
      if (known !== null) return textResponse(200, known.text);
      try {
        const file = matchPath("/files/*", path);
        if (file !== null) return try fileResponse("public", file[0], request);
        const text = (try await sendRequest({ url: `http://127.0.0.1:9000${path}` })).body;
        await pages.lock((ref all) => { all.set(path, { text, seen: 1 }); });
        return textResponse(200, text);
      } catch (e) {
        switch (e.kind) {
          case "FileFailed": return textResponse(404, "not found");
          case "NetFailed": return textResponse(502, e.reason);
          case "InvalidResponse": return textResponse(502, e.reason);
        }
      }
    });
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "NetFailed": writeError(`${e.reason}\n`); return 1;
      case "ThreadFailed": writeError("no thread\n"); return 1;
    }
  }
}
```

Four threads answer. Each one goes on with other requests while an answer waits at an `await`. The compiler refuses this program if `pages` is a common `Map`, if the `copy` is missing or if one of the `await`s is.

## 2. Areas

Types-1 already keeps the managed memory of each thread in [an area of its own](types-1.md#ready-for-several-threads). Types-5 has three kinds of area:

| Area | Who changes it | Collected |
| --- | --- | --- |
| Of a thread | That thread | By that thread, without stopping the others |
| Of a `Mutex` | Who holds the lock | By who holds the lock, when that area grows |
| Frozen, of a `Shared` | Nobody | Never. It is freed whole when the last one lets it go |

**The rule from which the others come: a reference only points to its own area, to a frozen one or to memory that never changes.** So no object is ever reached by two threads that can change it.

What **crosses** from one area to another:

| Value | How |
| --- | --- |
| Scalar, `struct`, `[T; N]`, literal types | By value |
| `string` | The text is copied. A literal is not |
| `Shared<T>`, `Atomic<T>`, `Mutex<T>`, `Channel<T>` | The same value, now also known by the other side |
| `own T[]` and the [resources](types-3.md#6-resources) | The ownership moves. Who had it loses access. An `own FileWriter` only by being captured by `spawn`: [see below](#a-file-that-is-being-written) |
| A managed object, array, `Map` or `Set` | Only as `copy x`, where this document says so. Otherwise, `T0323` |
| An error | [Each of its fields crosses](#errors-that-leave), or `T0323` |
| A function value, a `ref`, a `Task`, a `Tasks` | Never: `T0323` |

### Literals that run elsewhere

`tasks.spawn`, `region`, `mutex.lock` and `mutex.repair` receive a function that runs in another thread or in another area, and `atomic.update`, one that can run more than once. The compiler has to see everything that it captures, so it is a literal written there or a function of the program. A function value in a variable, parameter or field is `T0323`. A function of the program has no place where a `copy` could be written, so its result has to cross without one: if not, `T0324`, and the way out is a literal that calls it.

| Literal given to | Captures | Gives back |
| --- | --- | --- |
| `spawn`, common | What crosses, never a `let` that is assigned after its declaration | What crosses, or `copy x` |
| `spawn`, `async` | Anything, as a common literal, and `own`, which moves | Anything, except an [`own FileWriter`](#a-file-that-is-being-written) |
| The body of `scope` | Anything, as a common literal, and `own`, which moves | Anything, except a `Task` (`T0515`) |
| `region` | What crosses, except `own`; an outer managed value only inside `copy` | Any value that `copy` accepts |
| `lock`, `repair` | What crosses, except `own`; an outer managed value only inside `copy` | What crosses, or `copy x` |
| `update` | Scalars | A scalar |
| The answer of `serveThreads` | What crosses, except `own` | `Response` |

- **What a literal inside another captures counts for both.** A `region` inside a `spawn` cannot `copy` an object from outside of the `spawn`: another thread would read it while its owner changes it.
- **An outer variable is only read.** In `lock`, `repair` and `region`, and in a common `spawn`, assigning it, or passing it with `ref`, is `T0323`, for every type, also from a literal inside them. If not, `name = all.get(key)!.name` would leave outside a text of the inner area. The result goes out by `return`, and the message shows this way: `const name = cache.lock((ref all) => all.get(key)!.name);`.
- **`copy` at the border.** `return copy x` in `lock` and `repair` makes the duplicate directly in the area of who called. In a common `spawn`, it stays in an area of the result, which nobody else reaches: `join` gives that area to the thread that calls it, without another copy, and it is freed at the end of the `scope` if nobody does. In `lock`, `repair` and `region`, `copy user`, with `user` from outside, makes it in the inner area. It is `T0324` if the `copy` is missing, with the fix that adds it. An object or array literal written there needs none, because nobody else has it: `return { total, user: copy found };`. Each of its parts follows the same rule. `...found` in it counts as each field of `found`, so it is `T0324` if one of them is managed, and `...copy found` is the way. So what is duplicated can always be seen in the text.
- **A captured `string` is copied** when the literal starts. Reading a field of an outer object is not accepted without `copy`, also when the field is a scalar: put it in a `const` before.
- **Functions called inside `lock` and `region`** allocate in the inner area. Nothing in them changes.
- **`own` captured by `spawn`, or by the body of a `scope`, is consumed at the call,** also when the call throws. These are the only exceptions to `T0419`. Inside the literal, it follows the rules of an `own` parameter.

### Errors that leave

An error that goes up out of a `lock`, a `repair`, a `region` or a common task leaves an area as a result does. **Each field of it has to cross without `copy`,** by its type: scalars, texts, which are copied, and shared values. An error with an object or an array in a field is `T0323`, at the `lock`, `repair`, `region` or `spawn`, with the path of the field. The way out is to handle it inside and to return what matters. If the function given to `region` throws or has a defect, its whole area is freed.

### A file that is being written

Types-3 promises that [a write is never discarded silently](types-3.md#6-resources): who has an `own FileWriter` closes it with `closeFile`, which can fail. A `Channel`, a `Mutex` and the result of a task would free it with nobody to see the failure, so there it is `T0323`. One task has the file, and the others send it texts by a `Channel`. Captured by a common `spawn`, it follows `T0420` inside the task. If `spawn` itself throws, the file closes without writing the rest, as when an error leaves a function.

### In a generic

The argument of a shared value can be, or contain, a type parameter only if its limit says that it always serves: `Copyable` for `Shared<T>` and for what is managed in a `Mutex`, such as `Mutex<Map<string, T>>`; `Key`, `Ordered` or `Numeric` for `Channel<T>`; and `Numeric` for `Atomic<T>`. With another one, `T0319`. `T0325` can depend on the argument, so it is also given where the generic is used. An error `E` of a generic is checked where it is used too.

`Copyable` also accepts numbers, so a generic can arrive at a `Shared<u32>` or a `Mutex<u32>`. There they are accepted, because refusing them would need another limit, and they work as the others. Written directly, a scalar is `T0302` in both.

The function given to `lock`, `repair`, `scope` and `tasks.spawn` can also return nothing, and then the call is `void`, or the task `Task<void>`. Only `std` has this: in the generics of the program, `void` is still [not a type argument](types-2.md).

### `own` as a result

The function given to `lock`, `repair`, `scope` and `tasks.spawn` can return an `own`, which moves to who called:

- from `scope`, any `own`, because its body runs in the same thread. If a task throws, or the caller is cancelled, after the body returned it, nobody gets it, and the `scope` frees it before it ends. An `own FileWriter` then closes without writing the rest, as when an error leaves a function;
- from `lock` and `repair`, an `own` that `f` created. That of a `Mutex<own T[]>` stays there, because `f` only has a `ref` to it: to take the content out, copy it to a new one. An `own FileWriter` is `T0323`;
- from `tasks.spawn`, any `own` except [`FileWriter`](#a-file-that-is-being-written), which `join` gives once. If no `join` got it, also because the task was cancelled after it ended, it is freed once, at the end of the `scope`.

As with nothing, only `std` has this.

## 3. Shared values

All are in `std/thread`. They are references: `=`, passing and capturing share the same value. They can be a field, an element or a type argument. They do not have `===` nor JSON.

### `Shared<T>`

```ts
const config = region(() => parseConfig(text));       // built there, without a copy
const users = new Shared(copy list);                  // from something that already exists
print(config.read().port);
```

- `read(): R`, with `R` what `T` [is read as](types-4.md#7-readonly-objects) through a `readonly`. Nothing in it can be changed, by any name. In a generic, `T` needs the limit `Key`, `Ordered` or `Numeric`, also inside another type, as in [`readonly Pair<T>`](types-4.md#7-readonly-objects); if not, `T0302` at `read`.
- `region<T, E, F>(build: () => T throws E uses F): Shared<T> throws E uses F`. The whole area is frozen, with its cycles. What `build` created and does not return also stays in it, until the last one lets it go: a `region` is for building, not for long calculations. What `build` only used from outside, as the version before, does not stay.
- `new Shared(copy x)` is the only form of `new Shared`. Another argument is `T0324`.
- What `read` returns can be stored in an object of the thread, in a field with that `readonly` type. While the area of the thread points to a frozen one, that one stays. Each area keeps the list of the `Shared` that it received, checked at each collection.
- `T` is what `copy` accepts, and also a `struct`. It can have fields `Shared`, `Atomic`, `Mutex` and `Channel`: `Shared<App>`, with `App { readonly pages: Mutex<...>; readonly hits: Atomic<u64>; }`, is how a program gives everything to its threads with one name.
- `shared.split(n): Shared<T[]>[]`, for a `Shared<T[]>`: up to `n` parts, in order, with lengths that differ by at most one, none empty. No element is copied: each part counts as another `Shared` of the same area. `n` of zero is `D0008`.
- `copy` of an object with a field `Shared` keeps the same `Shared`, as it does with text. With an `Atomic`, a `Mutex` or a `Channel`, `copy` is `T0322`: build with `region`.

### `Atomic<T>`

`T` is an integer, `f32`, `f64` or `boolean`. Another type is `T0302`.

| Method | Meaning |
| --- | --- |
| `read(): T`, `write(value: T): void` | |
| `update(f: (value: T) => T): T` | Changes and returns the **old** value |

- `f` can run more than once, so it throws nothing, has no effects, cannot wait, does not change any variable from outside and does not call a function value: `T0302`.
- `update((n) => n + 1)` becomes one instruction of the processor when it has it. A calculation that overflows is `D0002`, and the value stays as it was.
- The order is always the strongest, `seqCst`. The other orders of the [specification](especificacao.md#concurrency) enter with the `kernel` profile, in Types-8, or before if a measurement of a program shows the need.

### `Mutex<T>`

```ts
const cache = new Mutex<Map<string, User>>(new Map());
await cache.lock((ref all) => { all.set(key, copy user); });
const user = await cache.lock((ref all) => copy all.get(key));
```

| Method | Meaning |
| --- | --- |
| `new Mutex<T>(value)` | `value` is what crosses, `copy x`, `new Map()`, `new Set()`, or an object or array written there, such as `{ ... }` and `[]`. In these, each part follows this same rule, at any depth: a managed variable without `copy`, or the result of a call, is `T0324` |
| `lock<R extends Nullable, E, F>(f: (ref value: T) => R throws E uses F): R throws E uses F` | Waits for the lock, runs `f`, lets go. For a `T` that is `own`, the parameter is `value: ref T` |
| `isBroken(): boolean`, `repair(f)` | [A lock that a defect left](#a-broken-lock). `repair` has the type of `lock` |

- `T` is what `copy` accepts, a `string`, a type of literals, a `struct`, a `Shared` or an `own T[]`, which is freed with the `Mutex`. For a scalar, `T0302`: use `Atomic`. For a resource, `T0323`: [use a `Channel`](#waiting-with-a-lock-held).
- For a `string`, a type of literals, a `struct` and a `Shared`, `value` is the place itself, and `value = other` changes what the `Mutex` keeps. This is the only `ref` to a `string` or a `Shared`. A managed `T` keeps the rule of [assigning to a `ref`](types-4.md#assigning-to-a-ref-parameter): change it, or keep a `Mutex<Shared<T>>` and exchange the whole.
- **`f` is a common function,** never `async`: `T0302`. **It cannot wait:** [`T0514`](#waiting-with-a-lock-held).
- **An error goes up** through `lock`, which lets go. What `f` had already changed stays changed.
- **A lock that is let go is free for who runs first,** and is never kept for a task that is still stopped. If not, a common call of `lock` could occupy the thread in which that task would have to run.
- The area of the `Mutex` is collected only when it grows, by who holds it, while the others wait. A collection of a thread does not visit it. So a large cache here costs nothing to the requests that do not touch it, and a `lock` that adds to it can take long: the time is in `memoryStats` of who made it.
- **Each `Mutex` of a managed `T` costs an area:** about 16 KiB, and some 25 µs to make. On Linux, a process can have about 13,000 of them alive, because the system limits the pieces of memory of a process (`vm.max_map_count`). After that, it ends with `memory exhausted`. For a lock in each of many objects, use one `Mutex` for the `Map` that has them, or a few. A `Mutex` of a text, a `struct`, a `Shared` or an `own` has no area.
- **The area of each `Mutex` can have up to 32 GB, and up to 1 GB if it was made while 512 areas or more were alive,** because the addresses of a process are limited too. A `Mutex` whose data passes this ends the process with `memory exhausted`, also with memory free. So data of more than 1 GB goes in a `Mutex` made at the start. The area of a thread or of a `region` is never smaller because of this.
- **What `f` uses from outside does not stay in the area:** nothing that leads to a `Mutex` or a `Channel` is kept there after `f` returns, and a text or readonly data that `f` left in the value, of a `Shared` that leads to one, is duplicated. For this, a `lock` whose `f` uses a `Mutex`, a `Channel`, or a `Shared` that leads to one, such as `app.read()` in `app.read().users.lock(...)`, collects the area at the end. That takes from about 4 µs to the time of visiting all the data. To avoid it, read before: `const step = app.read().step;`, and use `step` in `f`.
- **Nor does a large `Shared`, even in a `Mutex` that nobody uses again.** What one `lock` after another uses from outside, with what it leads to, counts as if it was made in the area, and the area is also collected at the end when it is time. So what stays there is less than 4 MiB, or than the data of the `Mutex` if it has more, and less than 1 MiB if the `Mutex` has less than 64 KiB of data. Two exceptions, so that what is used all the time costs nothing: a `Mutex` with more data than that can keep the one that it used over and over until its next collection, and of what a `Shared` leads to, only 64 others are followed. A small `Mutex` that uses a `Shared` of some MB takes about 4 µs more in each `lock`.
- **A text or readonly data of a `Shared` that stays in the value keeps all of that `Shared`,** unless it leads to a `Mutex` or a `Channel`: then it is duplicated. So put what will be kept in a `Shared` of its own.
- The order in which the waiting threads enter is not defined, but none waits forever while the others let go.

#### Waiting with a lock held

In `f`, and in every function that it reaches, a call that [can wait](#5-waiting) is `T0514`, and so is making a value of a function that can wait, because the type of the value would not show it. The message has the path to the wait. This includes `lock` of another `Mutex`, or of the same.

- **Who has a lock never waits for anybody,** so there is no circle of locks, a cancellation never leaves data half done in a `Mutex`, and the others only wait for a calculation. No function value comes from outside into `f`, so nothing escapes the rule.
- **A connection that several tasks use** is in a `Channel<own Connection>`: `receive`, use, `send` back. With more than one in it, it is a group of connections. [What happens if the task ends in the middle](#a-defect-in-a-task) is below.
- **Two things that have to change together** are in one `Mutex`.
- **A function with a lock of its own,** of another module, is called after: `lock` returns what it needs. Such a lock is never hidden, because global constants only have values that never change: the object with it is written in `f`.
- **A library cannot do the `lock` for who gives it a function:** in `m.lock((ref db) => work(ref db))`, `work` is a value from outside, and is `T0323`. The library exports what works on the data, and the program opens the lock: `m.lock((ref db) => transaction(ref db, (ref db) => { ... }))`, with the `transaction` of [Types-4](types-4.md#8-undoing-and-letting-the-error-go-on), because this literal is made inside.
- **`waits` is part of what a module promises.** Making an exported function wait, or use a lock, refuses the programs that call it in `lock` or without `await` in an `async` function. `types signatures` shows it.
- **Changing and telling in one step is not possible:** `send` can wait. Two threads can change the data in one order and send in the other. If the order matters, a number that grows, taken in the same `lock`, goes in the message.
- **Doing something slow only once,** when several tasks ask for it: the first one marks it with the time, lets go, does it and stores it. The others look again. **The mark expires,** because a cancellation or a defect in the middle leaves it there, and no `catch` takes it out. If the limit is shorter than the work, two tasks do it, and nothing else goes wrong:

```ts
const limit: u64 = 10_000_000_000; // 10 seconds, more than the work can take
while (true) {
  const state = await pages.lock((ref all): Page | null => {
    const found = all.get(path);
    const now = elapsed();
    if (found !== null && (found.ready || now - found.since < limit)) return copy found;
    all.set(path, { text: "", ready: false, since: now }); // from here on, it is ours
    return null;
  });
  if (state === null) break;
  if (state.ready) return state.text;
  await sleep(5);
}
```

- **What the compiler does not see:** a loop that only ends when another thread changes an `Atomic`, if that thread needs the lock. And files and the output count as short, but a file that is a pipe, and an output that nobody reads, make who writes stop, with the lock held, where not even a cancellation arrives.

### `Channel<T>`

A queue between threads. `T` is a scalar, `string`, a type of literals, `struct`, `Shared`, `own T[]` or a resource other than `FileWriter`. `own` is accepted as this type argument, as that of `Mutex` and `Task`, and as [a result](#own-as-a-result), and in no other. A managed object goes in a `Shared`. While it is in the queue, a text belongs to the `Channel`: `send` copies it, and so does `receive`.

| Method | Meaning |
| --- | --- |
| `new Channel<T>(capacity: usize)` | Zero is `D0008` |
| `send(value: T): void throws ChannelClosed` | Waits while it is full. With an `own`, it is consumed also when it throws |
| `receive(): T throws ChannelClosed` | Waits for a value. Throws only when it is closed **and** empty |
| `close(): void` | Accepts nothing more. Closing twice does nothing |

- `receive({ timeout: 500 })` and `send(value, { timeout: 500 })` also throw `TimedOut`. Zero is `D0008`, there and in `join`, as in every `timeout` of `std`.
- Each value goes to one receiver. What one task sends, a receiver gets in that order.
- `own` values still in a channel that nobody reaches are freed.
- A circle in which each task waits for the next one through a `Channel` is not detected: the program stops there. `timeout` is the way of noticing it.

### No circles between shared values

The `T` of a `Mutex` or a `Channel` cannot reach, by its type, another `Mutex` or `Channel`: `T0325`. These values are freed when the last one lets them go, and one that contained itself never would be. What the type does not show cannot make one either: neither [`lock`](#mutext) nor `region` keeps something that leads to a `Mutex` or a `Channel` only because its function used it. Another `Shared` that `f` used in `lock` is let go in a later collection of the area, which only comes with another `lock`.

## 4. Tasks

```ts
function countAll(files: readonly string[]): u64 throws FileFailed | ThreadFailed uses fs.read, thread.start {
  const total = new Atomic<u64>(0);
  try scope({ threads: 4 }, (ref tasks) => {
    for (const file of files) {
      try tasks.spawn(() => {
        const size = (try readText(file)).length;
        total.update((n) => n + u64(size));
      });
    }
  });
  return total.read();
}
```

`scope<R extends Nullable>(options?, body): R` runs `body` and returns only when all its tasks ended. No task survives its `scope`. The result is that of `body`.

| Option | Default | Meaning |
| --- | --- | --- |
| `threads: u32` | One for each common task | At most this many run at the same time. The others wait for their turn, in the order of the `spawn`, also while the ones that run are waiting: with `threads: 1`, a task that waits for the next one never ends. Zero is `D0008` |
| `stackSize: usize` | 1 MiB, only reserved | Of each thread. Below 64 KiB is `D0008` |
| `cores: readonly u32[]` | Those of the process | The threads only run there. An empty one is `D0008`. Writing it adds `InvalidCores` |
| `priority: "low" \| "normal" \| "high"` | `"normal"`, that of who opens the `scope` | Writing it adds `PermissionDenied`, thrown if the system refuses, never ignored |
| `containDefects: boolean` | `false` | [A defect ends only the task](#a-defect-in-a-task) |

- **`tasks.spawn(f): Task<T>`** runs `f` in another thread of the system. Requires `thread.start` and throws `ThreadFailed`. A thread that ended a task can be used by another of the same `scope`.
- **An `own` from outside goes to the body of the `scope`, and from there to a task.** Each `own` that the body uses, even only to read it, is consumed by the call of `scope`. It is freed once: by the task that takes it, or by `scope` if that task never starts; at the end of the body if no task took it, however the body ends; or by `scope` if the body does not start, because an option was refused or the caller was cancelled. An `own FileWriter` follows `T0420` in the body. If `scope` itself frees it, it closes without writing the rest, as when an error leaves a function. To use an `own` after the `scope`, return it: `const file = try scope((ref tasks) => { ...; return input; });`. Only one can come back, because an `own` is not a field. With two, read the other one before the `scope`. A `ref` from outside is still `T0419`.
- **`tasks.spawn(async () => { ... })`** runs in the thread of the `scope`, and changes with its siblings only at an `await`. It throws nothing by itself, has no effect of its own and does not count in `threads`. It starts when the body, or the sibling that runs, first waits at an `await`, and the tasks that can go on do it in the order in which they became ready. The body of the `scope` has to be `async`; if not, `T0302`, because nothing in it would show where the task runs.
- **`task.join(): T`** waits and gives the result. `task.join({ timeout: 500 })` also throws `TimedOut`, and the task goes on. Joining again gives the same result; a result `own` is given only once, and the second `join` is `D0008`.
- **`task.cancel()`, `tasks.cancel()`**: [cancellation](#cancellation).
- **`tasks.stats(): TaskStats`**, with `threads`, `running`, `waiting` and `finished`, all `u32`.
- **`cpuCount(): u32`** is how many cores the process can use, also counting the limit of a container. **`coreGroups(): CoreGroup[] | null`** has the cores that share an L3 cache, with `cores: u32[]` and `cacheBytes: u64`, or `null` when the system does not say. Both have `uses thread.read`.
- `Tasks` can only be a parameter, always with `ref`: a `const` with it, an array of it or `big ? a : b` is `T0515`, because the `scope` of a task is that of the name before `.spawn`. `Task<T>` can also be in a `const` and in an array of the body of the `scope`. Returning, storing in an object, or capturing one of them is `T0515`. The exception is a literal written as an argument of `scope` or `serve`, inside the body: it can use a `Task`, but not an array of them.

### An error in a task

- The first error of a task cancels the siblings and the body. When all ended, `scope` throws it. The errors that come after the first are not thrown.
- `scope` throws what the body and the literals of its `spawn`s throw. A function that receives `tasks` says it in the type: `ref tasks: Tasks<NetFailed>`. `Tasks` alone is for tasks that throw nothing. Only a parameter of a function of the program has this form, with the errors written one by one.
- `join` does not throw the error of the task: the body has already been cancelled. **A task whose error must not bring down the others handles it inside its own literal,** and its result says what happened. The `join` of a task that threw does not return: the body ends there, and no `catch` of it runs. If that body is of a `scope` inside the one of the task, both end there, and the outer one throws the error. So a group that lasts as long as the server is a `scope` whose tasks throw nothing.

### Cancellation

`task.cancel()` only asks. The task ends at its next call that [can wait](#5-waiting), also if it would not have to, or at once if it is waiting, except [in the queue of a lock](#what-a-stopped-wait-leaves), and never in the middle of a calculation. If the system refused what wakes who waits, for example with no more open files allowed, it looks by itself every 100 ms, and in `runProgram` on Windows always, every 20 ms. One that still waits for its turn does not start. `tasks.cancel()` does this to each task already created, and the body goes on. The body of a `scope` that an error cancelled ends in the same way.

**`isCancelled(): boolean`**, of `std/thread`, without an effect, is `true` in a cancelled task, in a cancelled answer of `serveThreads` or `serve`, in a cancelled body, and in what they call. In any other place it is `false`. A long calculation consults it and returns. So does a loop over files, which [do not count as a wait](#5-waiting): without this, it goes through all of them before it ends:

```ts
for (const path of paths) {
  if (isCancelled()) return;
  const size = (try readText(path)).length;
  total.update((n) => n + u64(size));
}
```

**A cancelled task ends as if the wait never returned:** no `catch` runs, in none of its functions, the `own` values are freed on the way out, and the tasks of the `scope`s that it opened are cancelled and waited for. `scope` can wait, so a cancelled task does not open another one. An `own FileWriter` closes without writing the rest.

- So no function gets a new error: `sleep` throws nothing today and still does not. A `catch` could not wait anyway, and what is open on the other side of the network is undone by the other side when the connection closes.
- **It never happens with a lock held,** because there nothing waits.
- **The `catch` that [undoes](types-4.md#8-undoing-and-letting-the-error-go-on) does not run either.** So what a task changes in objects that others see is only whole if there is no wait in the middle of it. Do the waits first, and then change, or change in a `Mutex`.
- After `task.cancel()`, `task.join()` is `D0008`, even if the task had already ended.
- Leaving the body of a `scope` with an error cancels the tasks. Leaving it with `return` or at its end waits for them.

#### What a stopped wait leaves

No value of a `Channel`, a `Mutex` or a `join` is lost. What is outside of the program stays as it was at that moment:

| Call | If it is cancelled |
| --- | --- |
| `sleep`, `join`, `receive`, `send`, `accept` | It did nothing: `receive` took no value, and `send` put none. An `own` given to `send` is freed |
| `lock`, `repair` | Only looks at the cancellation before it enters the queue. Who is already in it gets the lock and runs `f`, which is always short, and ends at the next call that can wait |
| `scope` | Does not start, or cancels its tasks and waits for them |
| `connect`, `listen`, `sendRequest`, `openRequest` and the methods of `Exchange`, `read`, `write` and `finish` of a `Connection`, `startResponse`, `writer.write`, `readBody` | The connection closes. The other side can have received a part, or everything, and have done what was asked. What had arrived and was not given is lost |
| `run`, `runProgram` | The program is ended, as when its `timeout` passes. What it had done stays done |
| `readInput`, `readInputPart`, `readAll`, `readLine` | What was read and not given is lost, so another task that reads after it can start in the middle |
| `serve`, `serveThreads`, `simulate` | The answers in progress are cancelled, and it waits for them. Then the connections close, without a response and without `stopTimeout`. A common answer of `serve` is in the same task, so it ends at its own next call that can wait. To end a server in order, use `server.stop()` |

### A defect in a task

A defect, a stack overflow and `memory exhausted` end the process, whatever thread they come from, as in Types-1. There are two places where they end less:

- an answer of [`serve` and `serveThreads`](#a-defect-in-an-answer);
- a task of a `scope` with `containDefects: true`.

In these two, the message goes to the error output as always, with the position and the calls, and the task ends **as a cancelled one**: no `catch`, `own` values freed. The other tasks go on, **also one that waits for what the one that ended would do,** such as `close` of a `Channel`: nobody cancels it. In a `scope` with `containDefects: true`, these waits have a `timeout`. The same is true for a task ended by `task.cancel()`. Joining this task is the same defect in who joins. So if the body of this `scope` joins it, and nothing around contains the body, the process ends: give the results by a `Channel`, and not by `join`.

A common task next to a server is in neither of the two without the option: its defect, or `memory exhausted` in it, ends the process, and the server with it. So does one in the body of a `scope`. A defect in a `scope` opened inside it, in any thread, ends that `scope` and goes up to the same place.

The memory stays valid, because every defect stops before the operation that it refuses. The runtime checks that there is stack left before it starts to change an area or an object of its own, or takes a lock of its own, so an overflow never happens in the middle. Nor does `memory exhausted`: the memory is asked for before. What can be half done is the data of the program:

- **in a `Mutex`,** the next one finds [a broken lock](#a-broken-lock);
- **in an `Atomic`,** each operation is whole, but not a relation between two: a count of answers in progress, that goes up at the start and down at the end, stays one too high;
- **in a `Channel`,** what the task had received is gone. A connection of a group closes and does not go back, and with as many defects as connections, a `receive` without `timeout` would wait forever. A cancellation does the same. So a group uses `receive({ timeout })`, opens a new connection when it throws `TimedOut`, and gives connections back with `send(connection, { timeout })`. The time also passes when all of them are only busy, so there can be one too many for a while: the one that finds the group full closes, because `send` consumes it also when it throws;
- **outside of a `Mutex`,** in an object captured by the answer of `serve` or by an `async` sibling, **what was already done stays done, what comes after the defect is not, and nothing marks it or undoes it.** Each operation of the language is whole: one assignment, or one `set`, `push` or `sort`, happened or did not, and a `Map` or an array can always still be used. What can be broken is a relation between two of them, as here:

```ts
stock.set(item, left - 1);
sales.push(prices.get(item)!); // D0006 if there is no price: the stock already went down, and stays so
```

The next answers see the stock without the sale. Three ways out, in this order: calculate everything that can fail before the first change; keep the data that has to agree in one `Mutex`, which becomes broken and is refused until a `repair`; or `containDefects: false`, when it is better to stop than to go on. A file or another system changed by the answer is never undone either. A cancelled `async` answer can leave the same, but only at an `await`.

### A broken lock

If a task or an answer ends by a defect while it holds a `Mutex`, the lock is marked as broken and let go, in this order. It holds it from when it enters until it lets go, which includes copying what `f` uses, copying the result, and the collection at the end. Every `lock` after that is `D0012`, which does not keep the lock, until a `repair` ends normally.

`repair(f)` is `lock` that also enters a broken one, for `f` to check or replace the data. Inside `f`, `isBroken()` still says how the lock was found:

```ts
if (cache.isBroken()) cache.repair((ref all) => { if (cache.isBroken()) all.clear(); });
```

- **The second question is needed:** two tasks can see a broken lock at the same time. Without it, the second `repair` would throw away what was stored after the first.
- If the `f` of `repair` throws, the mark stays as it was. If it has a defect, the lock is broken. An error in the `f` of `lock` breaks nothing.
- **A `repair` that ends normally collects the area and gives back to the system what is left over,** and only then takes the mark out. After a defect there is no collection that could ask for memory, because there may be none. Until the `repair`, nobody reaches the data, but what `f` had used from outside [stays in the area](#mutext). So a large `Shared` can stay alive until then, and a broken `Mutex` that led to itself, and that nobody repairs, is never freed.
- **`memory exhausted` breaks a lock too:** a cache that grows up to the limit is refused until a `repair` like this one, which also frees its memory.
- **For this, 4 MiB below [the limit of the container](#the-limit-of-the-process) are kept for `repair`,** and only one runs at a time in the process: the others wait before they enter the queue of their lock. 2 MiB are for one growth of the area of the `Mutex` and one of that of the thread, with what `f` uses and returns. The other 2 MiB are for the collection, which needs a table if the area has many `Shared`, some 50,000. At the end, also if `f` throws or has a defect, `repair` gives back every free block that it took, so the next one finds the reserve whole, except for what the data now uses and, after a defect with some `Shared` in the area, for what `f` left there, until the next collection.
- If this is not enough, it is `memory exhausted` in the `repair`: the lock stays broken, and nothing else changes. So at the limit, `f` takes data out and creates little.
- **A `repair` can fail each time at the limit.** If the value was left with a text or something readonly of a `Shared` that leads to a `Mutex` or a `Channel`, `repair` duplicates the whole value at the end: `f` has to take that out. In a `Mutex<string>`, the copy comes before `f`: a text larger than the reserve may have no repair ([issue 189](https://github.com/Gabuito/types/issues/189)).
- To end a task or an answer after a defect, and to let go the lock, no memory is asked for: each thread has what this needs from its start. What a task takes or returns with an owner is freed also when there is no memory left: to free it asks for none.

## 5. Waiting

A call can **wait**: for the network, another process, the input, the clock, a lock, a queue or a task. There is one function for each action, and who calls it chooses:

```ts
function load(url: string): string throws NetFailed | InvalidResponse uses net.connect {
  return (try sendRequest({ url })).body;            // waits and occupies the thread
}

async function loadBoth(a: string, b: string): Promise<string[]> throws NetFailed | InvalidResponse uses net.connect {
  const found = new Map<string, string>();
  try await scope(async (ref tasks) => {
    for (const url of [a, b]) {
      tasks.spawn(async () => { found.set(url, (try await sendRequest({ url })).body); });
    }
  });
  return [found.get(a)!, found.get(b)!];
}
```

- **In an `async` function, a call that can wait has `await`:** without it, `T0512`. There, and only there, the function stops and another task of the thread goes on. What was read before an `await` can have changed after it, also if it did not have to wait: an `await` can let the others go on, so that a loop that always finds something ready does not hold them. In `simulate`, the order is the same each time that the program runs, when nothing comes from outside: the clock, the network and another thread can change it.
- **In a common function, `await` does not exist** (`T0513`), and the same call occupies the thread until it ends. **This is also true for `async` functions of the program:** `const text = try loadBoth(a, b);`, in a common function, waits and gives the value. So a package exports one function, `async`, and it serves both kinds of caller.
- `await` on a call that cannot wait is `T0513`. The order is `try await f()`.
- **Who can wait:** an `async` function; a function that calls one that can wait; one that gives a function that can wait to `std`, which calls it at once, as in `list.map((url) => load(url))`; and in `std`: `sleep`, `run`, `runProgram`, `connect`, `listen`, which can look for a name, `accept`, `read`, `write` and `finish` of a `Connection`, `sendRequest`, `openRequest` and the methods of `Exchange`, `serve`, `serveThreads`, `simulate`, `startResponse`, `readBody`, `writer.write`, `scope`, `task.join`, `lock`, `repair`, `send`, `receive`, `readInput`, `readInputPart`, `readAll` and `readLine`. Files and the output count as short. The compiler deduces it, and `types signatures` writes `waits` at the end of the line, with `"waits": true` in `--json`.
- **An `async` function does not call a common function of the program that can wait:** `T0514`, at the call, with the path to the wait. The fix makes that function `async`.
- **`Promise<T>`** is only the result type of an `async` function and of the type of a function, and `T` can be `void`. In another place it is `T0302`. There is no `then`, `Promise.all` nor a wait that is forgotten. Two things at the same time are two tasks.
- `main` is not `async`: `T0302`, with the fix that takes `async` and the `await`s out.
- A literal is `async (x) => ...`. `async` before `function` or a literal, and `await` in an `async` function, only have a meaning there. They are not reserved.

### In the type of a function

- `(url: string) => Promise<string> throws NetFailed uses net.connect` is a function that can wait. Calling the value follows the rules above. A function without `Promise` serves where one with it is expected, as one that does not throw serves where one that throws is. **But a common function or literal that can wait does not:** `T0514`, with the fix that makes it `async`, because the type would promise that the thread stays free. The answers of `serve`, `serveThreads` and `simulate` are the only exception, written directly in a common function: there, a common one that waits is [accepted on purpose](#7-http-server).
- A type without `Promise` does not say that its functions cannot wait, because programs of the previous stages store them there. So the refusal is where the value is made: **in an `async` function, a common function that can wait cannot become a value:** `T0514`. `list.map((url) => sendRequest(...))` is refused there. The way out is a loop with `await`, or tasks. **What is given directly to `spawn` of a task in another thread is not such a value:** `tasks.spawn(() => { ... })` and `tasks.spawn(work)`, with a common literal or function, are accepted in an `async` function, because there waiting occupies only the thread of that task. Through a variable, the function was already made a value, and it is `T0514`.
- **What a value does is only known where it is made.** Each function of a choice, as in `isFirst ? one : two`, is checked. But a common function that calls one that it received, or kept in a variable of a written type, does not count as one that can wait, and after `const f: () => void uses time.sleep = rest;` the value `f` is accepted where the type has `Promise`. Refusing it would refuse every common function kept in such a type.
- **What the compiler does not catch stops with a defect:** a value of a type without `Promise`, made in a common function, that waits, called in an `async` one, also by way of a common function or of a type with `Promise`. It would occupy the thread, perhaps forever, if what it waits for has to come from a sibling, and with it `server.stop()` and the time limits of the server. So a call that can wait, reached without `await` while a task `async`, the body of an `async` `scope` or an `async` answer runs in the thread, is `D0011`, at the first time and also if it would not have to wait. `lock` and `repair` are not: who has the lock never waits, so they only take as long as a calculation of another thread. In a thread that has none of these, waiting without `await` is normal. In an answer of `serve` or `serveThreads`, it is [a defect as any other](#a-defect-in-an-answer): the client receives 500 and the server goes on, or the process ends with `containDefects: false`. No program of the previous stages has one of these. `types build --costs` marks with `may hold the thread` each call of such a type in an `async` function, and each place where one goes to a type with `Promise`.

### What it costs

The task keeps its own stack while it waits, so `await` is allowed at any depth of an expression. Each `async` task has `stackSize` bytes of addresses, of which only the part that it touches uses memory, and the body of the `scope` stays in the stack of its thread: a task that waits in a small function takes less than 5 KiB with everything that is kept about it, and a deeper one keeps what it touched until it ends. [Criterion 8](#14-ready-when) limits the memory. Going beyond the stack is the same defect as in any thread. When the system has no room for one more stack, the process ends with `memory exhausted` and code 105. On Linux this comes at some 32,000 tasks that did not end, because each stack uses two of the 65,530 maps that the system allows to a process by default (`vm.max_map_count`): to have more work than this, use a few tasks that receive from a `Channel`. A common function that calls an `async` one has no cost beyond the call.

## 6. Memory

### `std/memory`

| Function | Effect | Meaning |
| --- | --- | --- |
| `collectMemory(): void` | `memory.collect` | Collects now, only the area of the thread that calls, and gives back to the system what is left over |
| `memoryStats(): MemoryStats` | `memory.read` | The numbers of the area of the thread that calls, and those of the process |

`MemoryStats` has, all `u64`: `liveBytes`, in objects after the last collection; `usedBytes`, with those created since; `areaBytes`, taken from the system; `collections`; `collectionTime` and `longestCollection`, in nanoseconds; `ownBytes`, of `alloc` in the whole process; and `processBytes`, the memory that the system counts for the process.

- Inside `lock` or `region`, "the area" is that of the `Mutex` or of the `region`.
- `collectMemory` is for a known moment, such as after loading a large file. No program needs it to be right, and there is no way of turning the collector off.
- These are the only ways in which a program observes the collector. Which objects were freed still cannot be known.

### Giving memory back

After a collection, the free blocks above the larger of 4 MiB and the bytes still alive go back to the system. A thread that waits for more than one second, with an area above 16 MiB, collects then, once in that wait, if one of these is true:

- since the last time that it did this, it received at least a quarter of what was alive at the last collection, and at least 1 MiB;
- the area is more than twice what was alive at the last collection plus 16 MiB, and since then it received at least 8 MiB.

An answer of `serve` that ends by a defect leaves all that it made. After it, the thread collects if less than 4 MiB were alive at the last collection and it received at least 2 MiB since then, half of what it takes without a defect.

So a server that had a peak and then has no requests also gives the memory back, even if a collection had found the peak alive. That is also why a wait right after `collectMemory` can collect once more: what it found alive may not be any more. A thread that received nothing since then does not collect again, however many times it waits. And a server with a large cache and few requests does not look at all of the cache in each wait: with 200 MiB alive, only after another 50 MiB. On Windows, waiting for the standard input does not count.

### The limit of the process

The managed memory and that of `alloc`, in all the threads, stay below the limit of the container: that of the cgroup on Linux and of the job on Windows. The first 4 MiB are never refused. **The last 4 MiB are a reserve for [`repair`](#a-broken-lock),** which nothing else can use. This size, and the 10 seconds of [a server that only closes connections](#memory-of-an-answer), were calculated and not measured: part 4 measures both. Near the limit, the collector runs before an area grows. Beyond it, `alloc` throws `OutOfMemory`, and the managed memory ends with 105, or [ends one answer](#memory-of-an-answer). Without a container, the limit is the memory of the system, as today.

**Without the limit of a container, nothing that this document says about lack of memory is certain:** the system can accept the request and end the process afterwards, without a message. Then there is no reserve, a `repair` can fail, and a server can end. A server that has to go on needs the limit of a container.

### Generations

The collector visits every live object of the area, each time. Dividing it by the age of the objects was measured and refused for now: it would gain at most 26% in one of the 24 programs, almost nothing on average, and is a risk for the memory. **It is opened again if, in the server of [criterion 11](#14-ready-when), the collector takes more than 20% of the time, or if because of it the goal of p99 is missed.** The numbers are published in both cases.

Measured in 0.7.0 on Linux, on a virtual machine with 4 cores, one run each: requests that create about 2 KiB of garbage, beside a `Map` of users with five objects each.

| Users in the `Map` | Longest pause | Part of the time in pauses above 1 ms |
| ---: | ---: | ---: |
| 0 | 4 ms | 1% |
| 100,000 | 14 ms | 31% |
| 1,000,000 | 93 ms | 32% |

A real request does more than create garbage, so its part is smaller. But this shows that a large `Map` in the area of the thread that answers is the case to avoid, and why a `Mutex` has its own area: there, these collections do not happen.

## 7. HTTP server

```ts
export function serveThreads<F extends Effect>(
  listener: own Listener,
  options: ServeThreadsOptions,
  answer: (request: Request, server: ServerControl) => Promise<Response> uses F
): void throws NetFailed | ThreadFailed uses io.err, net.listen, thread.start, thread.read, F;
```

- `ServeThreadsOptions` has the fields of `ServeOptions` and `threads?: u32`, which is `cpuCount()` if it is missing and `D0008` if it is zero, and `cores?: readonly u32[]`. Writing `cores` adds `InvalidCores`.
- **`serve` does not change,** except that its `answer` can also be `async`: its type is the one above. A common function still serves, and then one answer runs at a time in each thread. An `async` one lets others go on at each `await`.
- Each thread accepts connections and serves them until they close. A connection accepted by the system is never lost because a thread is busy or ends.
- `answer` captures what [crosses](#literals-that-run-elsewhere). In `serve`, anything.
- **`server.stop()`**, from any thread, stops all of them. The answers in progress have `stopTimeout` to end, and then are cancelled. In `serve` with a common answer, `server.stop()` cannot cancel the one in progress, as today: it waits for it. After `serve` ended, `server.stop()` does nothing.
- **An `async` answer keeps its place and its request until it ends.** Its connection counts for `connectionLimit`, and the request, with its body, for `memoryLimit`, also if the client left. **The requests of the answers in progress take at most half of `memoryLimit`:** above it, the answers that can go on have a turn to end first, and if there is still no room, the client receives 503 before its answer starts. So a request larger than that half never has an `async` answer: with larger bodies, raise `memoryLimit`. The other half is to read requests and for the responses. A response that is ready is only changed for 503 if it does not fit after closing every connection that can be closed, which those with an answer in progress never are. One address can still take the half of the requests, and then the others receive 503 until its answers end. The server does not limit this by address, because behind a proxy all have the same one: limit it in the proxy.
- **The time limits for clients only count the time of the server:** not that in which it could not run because `async` answers did. `stopTimeout` counts all of it.
- **The limits are those of the server, not of each thread.** `connectionLimit` counts all of them. Half of `memoryLimit` is divided in equal parts, one for each thread, that no other can use; the other half is for who needs it. So who fills this memory in one thread does not stop the others. It is not true for [what the answers create](#memory-of-an-answer). The largest response is one part and that half. Cutting connections, by the rules of [Types-3](types-3.md#limits), looks at those of the thread that needs the space.
- **To hand work to a group:** in `serve`, `answer` can call `tasks.spawn(async ...)` of a `scope` around it. In `serveThreads`, it sends to a `Channel` that a task of that `scope` receives.

### A defect in an answer

It ends [only the answer](#a-defect-in-a-task). The client receives 500, with a fixed body, or, if the response had started, the connection closes. The message goes to the error output, followed by a line with the method and the path, without the query.

`ServeOptions` has `containDefects?: boolean`, `true` if missing. With `false`, a defect ends the process, as until 0.7.0. In `simulate` it is `false` if missing: a false `assert` in an answer has to end the test.

### Memory of an answer

When the managed memory reaches the limit of the process inside an answer, a collection runs. If it is not enough, one answer ends as with a defect, and its client receives 503: **the one that keeps the most alive.** With one answer at a time, as in a common `serve`, it is always the one that asked for memory. With several in the thread, the collection visits first what the server and the captured objects reach, and then each answer. An object that two answers reach counts for the first one visited. If it falls, the object stays for the other, which can fall next. If no answer keeps anything, it is the one that asked. Another collection runs only if the answer that ended kept something. How much an answer has allocated since it started does not count: one that sent 10 GiB in parts keeps almost nothing.

- **What the `async` tasks of an answer keep is of that answer.** What is in the area of a `Mutex`, of a `region` or of another thread is not counted for any, because this collection does not look there.
- **The answer that was chosen ends before the one that asked goes on.** All of its `async` tasks end with it, and nothing else of the program runs meanwhile. If it waits for a common task, which runs in another thread, it only ends with that one, and until then another answer can be chosen too.
- Its lines in the error output are `memory exhausted` and the one with the method and the path. Only the answer that asked has lines with the calls.

**These rules need [the limit of a container](#the-limit-of-the-process).** Without it, the system can end the process before.

**When it is the data of the server that fills the memory,** ending answers does not help: each one that asks for memory receives 503, with its message in the error output, and the server goes on while some answer still runs. The answers that find room go on, so one of them can still free the data. It is slow: each refused request costs a whole collection, and with 1,000,000 users in the area of the thread, at [93 ms](#generations), this is some 10 requests per second in each thread. To end the process instead, for who watches it to start it again, use `containDefects: false`.

**Outside of an answer,** `serve` also asks for memory: to accept, to read a request and to write a response. If there is none after a collection, it closes waiting connections, by the rules of [Types-3](types-3.md#limits) for `memoryLimit`, and tries again. If there is still none, it closes the one that needed it, without a response, and goes on. To close asks for no memory. The error output has one line for each second in which this happened, with how many were closed.

**A server that only closes connections ends.** When this happens again 10 seconds or more after the first time, and no answer ended normally in between, the process ends with `memory exhausted` and 105, also with `containDefects: true`. Then nothing in the program could free the memory, because no answer runs, and who watches the process can start it again. An answer that ends normally starts the count again, and so does closing connections when that was enough. So who keeps sending bodies that never end can keep a server in this state, closing connections, for as long as they send: it does not end by itself. Who watches the process has to look at whether it answers, and not only at whether it runs. With `containDefects: false`, the process ends the first time, and so it does if the memory is missing when the server starts.

**An answer can fall because of others.** The choice is only between the answers of the thread that asks, and the memory is of the whole process. So many answers that keep a little less than a legitimate one, or another thread, can make it fall, each time that it tries. The defence is that everything fits below the limit of the process. Add:

1. The data of the server, also that in a `Mutex`; `memoryLimit`; and, for each answer that can run at the same time, twice the `answerMemoryLimit`. **Count this sum twice,** because each thread and each `Mutex` only collects its own garbage, and can have as much of it as what it keeps.
2. The stack of each `async` answer, which the collector does not manage: at most 1 MiB.
3. 4 MiB for each thread and each `Mutex`, what `alloc` has, and the 4 MiB of the reserve.

With common answers, one runs at a time in each thread. With `async` ones, up to `connectionLimit`. So its default of 10,000, with 4 MiB for each answer, needs more than 160 GiB, and **both numbers have to go down.** In 512 MiB, with one thread and 50 MiB of data, `connectionLimit: 100`, `answerMemoryLimit: 262144` and `memoryLimit: 33554432` need 2 × (50 + 32 + 50) + 100 + 8 = 372 MiB. The buffers of the network are of the system, and a container also counts them: they are not in this sum. So small a limit [has a price](#memory-of-an-answer): with those 50 MiB in some 1,000,000 objects, an answer that allocates 64 MiB would cause 256 collections, which stop the thread from 1 to 3 s in all.

Measured on Linux, on a virtual machine with 4 cores, one run each, with these limits and 1,000,000 small objects of the server: an answer that allocates 64 MiB takes 1.0 s, and 0.1 s with an `answerMemoryLimit` of 4 MiB; with 100 answers at a time, each one keeping some 220 KiB, the process had at most 62 MiB. An `async` answer that waits in a small function takes 5.2 KiB, with its stack.

`answerMemoryLimit?: usize`, without a value by default, is a smaller limit for what one answer keeps alive, measured in the same way. An answer above it ends as when the memory is missing: its client receives 503, or the process ends with 105 if `containDefects` is `false`. Zero is `D0008`. **An answer is measured each time that it has allocated this much since the last time,** so it can pass the limit by as much again before it ends, and answers that allocate little cause no collection. A large object, above 32,000 bytes, counts before the answer receives it, with what it keeps, so, but for the next two cases, none above the limit is ever created. During a `copy`, or while a value goes to or comes from a task, nothing is measured: it is before it and at the next request after it. **Inside a `lock` or a `repair`, the limit only counts at the end,** once the lock is free, so this never breaks a `Mutex`. The lack of memory in the process does not wait, and [breaks it](#a-broken-lock). While a text or a list grows, the old one and the new one count, and a list grows to twice its size: choose a limit of at least three times the largest. The body of the request is of the answer, and counts from its first measurement. A value that the answer does not use any more can still count while its place in the stack was not written again. Each measurement visits all the area of the thread, which takes from 4 to 11 ms with 1,000,000 live objects, and from 90 to 200 ms with 10,000,000. So, with a limit of 4 MiB, an answer that allocates 64 MiB causes 16 of them: with much live data, choose a limit that few answers reach. What an answer stores in an object captured by `serve` belongs to the server, and only the limit of the process counts it. `alloc` is not counted in `answerMemoryLimit`: it already throws `OutOfMemory`, at the limit of the process.

### Body in parts

It is the same answer function. Three functions receive the `request`:

| Function | Meaning |
| --- | --- |
| `startResponse(request: Request, start: ResponseStart): ResponseWriter throws NetFailed \| InvalidHeader` | Sends the status and the headers. `ResponseStart` has `status: u16`, `headers: readonly Header[]`, `length?: u64` and `upgrade?: string`. Without `length`, the body goes in chunks, or until the connection closes in HTTP/1.0 |
| `writer.write(text: string): void throws NetFailed` | Waits until there is room |
| `writer.finish(): Response` | Ends the body. It does not wait: the server sends what is left. `answer` returns what it gives |
| `readBody(request: Request, limit: usize): string throws BodyFailed` | The next bytes of the body, up to `limit`. `""` only at the end |

```ts
async function sendRows(request: Request): Promise<Response> uses fs.read {
  try {
    const rows = try openRead("rows.csv");
    const out = try await startResponse(request, { status: 200, headers: [] });
    while (true) {
      const part = try rows.read(65536);
      if (part === "") return out.finish();
      try await out.write(part);
    }
  } catch (e) {
    switch (e.kind) {
      case "FileFailed": return textResponse(500, "cannot read");
      case "InvalidHeader": return textResponse(500, "wrong header");
      case "NetFailed": return textResponse(500, "client left");
    }
  }
}
```

- **After `startResponse`, only what `finish` gives is a whole response.** If `answer` returns another one, or ends by a defect, the connection closes without the end of the body, so the client knows that it is incomplete. In the example, this is what happens to the cases of the `catch` after the first part. A different `length` also closes it. A second `startResponse` for the same request is `D0008`.
- **The body of a request comes whole in `request.body`,** as today, unless `ServeOptions` has `bodies: "parts"`. Then `body` is `""`, `answer` starts after the headers, and `bodyLimit` still counts the whole. What `answer` did not read is discarded, up to 64 KiB, and beyond that the connection closes. With `bodies: "whole"`, `readBody` gives the same body, in parts.
- **When the body fails:** `BodyFailed` has `reason`, which is `"tooLarge"`, `"timedOut"`, `"malformed"` or `"closed"`. As in [Types-3](types-3.md#reading-the-requests), the answer to the first three belongs to the server: 413, 408 or 400. It goes out when `answer` ends, in place of what it returns, and the connection closes. If the response had started, it only closes. So the `catch` is for the program to undo its own work. A malformed body can only be known in the middle, so with `bodies: "parts"` the start of one does reach `answer`.
- **When the client leaves,** `answer` is not told: it goes on until the next `write` or `readBody`, which throws. An order that is being stored must not stop because of it.
- **What cannot be sent:** a header that `header` would refuse is `InvalidHeader`, because it can come from outside, and nothing is sent. A `status` outside of 200 to 599, except 101 with `upgrade`, is `D0008`. For `HEAD`, `write` discards the text without waiting. With 204 and 304, which have no body, `write` of a text that is not empty is `D0008`.
- **`{ ...request, path: "/new" }` and `copy request` are the same request:** they stay linked to the connection, and `readBody` and `startResponse` work with them. After `answer` ended, or in another thread, they are `D0008`. Only a literal with all the fields written, without `...`, is a request made by the program.
- **Without a network:** with a `Request` made by the program, `readBody` reads its `body`, and `finish` returns a `Response` with everything that was written. So a test calls the answer function as it is. `simulate` also accepts these answers.
- **Time:** `writeTimeout` is still that of the whole response, with 1 second more for each 16 KiB sent, but only the time in which the server waits for the client counts. So an answer can take hours to think, and a client that reads little by little is still cut, as in [Types-3](types-3.md#limits). `bodyTimeout` counts in the same way, for the time in which `readBody` waits.
- **Files:** `fileResponse(root, path, request)`, with the request, sends the file as the client receives it, and `body` is `""`. If the file shrinks, the connection closes. Without the `request`, it reads the whole file, as today.
- **WebSocket and other protocols:** `startResponse` with `status: 101` and `upgrade: "websocket"`, only together, and only if the request asked for it with `Upgrade`; if not, `D0008`. From there on, `write` sends the bytes as they are, `readBody` gives what arrives, and `idleTimeout` counts between two arrivals. `std` does not know the frames of WebSocket: this is for a package.

**Client.** `openRequest(options: ClientOptions): own Exchange throws NetFailed | InvalidResponse uses net.connect` sends the headers and, if there is one, `body`. `Exchange` is a fifth resource:

| Method | Meaning |
| --- | --- |
| `write(text)` | Sends a part of the body. Only with `bodyInParts: true` in `ClientOptions`, and before `response` |
| `response(): Response` | Ends the body, and waits for the status and the headers. `body` is `""` |
| `read(limit): string` | The next bytes of the body. `""` only at the end |

All throw `NetFailed` and `InvalidResponse`. `timeout` counts for each wait, not for the whole, and `bodyLimit` does not apply. `sendRequest` does not change.

## 8. What else has several threads

| What | Rule |
| --- | --- |
| `print`, `writeError`, `sendOutput` | What one call writes comes out together. The order between threads is not defined |
| `readLine` and the others of the input | One call at a time. A line is never divided |
| `alloc` and `free` | Any thread can free what another allocated |
| `--debug-alloc` | The counts are of the process |
| Functions received by `std` | Those given to `spawn` and `serveThreads` run in other threads, the exception to [Types-3](types-3.md#7-standard-library). All of them still only run during the call, that of `scope` in the case of `spawn` |
| Exit | `main` only returns when its `scope`s ended, so no thread is left |
| `types run --watch` | A change enters at once for the calls that start after it, in every thread |
| `types test` | The tests still run one at a time. A test can open threads |
| `run` | Can be called by several threads. A process started by one does not inherit the files of another |

**State of the runtime** ([issue 66](https://github.com/Gabuito/types/issues/66)):

| In `layout.inc` | Decision |
| --- | --- |
| `D_THROWN`, `D_FAILURE`, `D_CALLER`, `D_FAULTED`, `D_SITE`, `D_DETAIL`, `D_RETURN`, `D_FRAMES`, and the stack where an overflow is reported | One of each thread |
| `D_OUTLEN`, `D_OUTBUF` | One lock for the output |
| `D_INBUF`, `D_INPOS`, `D_INEND`, `D_AHEAD` | One lock for the input |
| `D_CHUNK`, `D_CHUNKEND`, `D_FREE` | Lists of each thread. What another thread freed goes to a common list, without a lock in the common case |
| `D_LIVE`, `D_PEAK`, `D_COUNT`, `D_FAILAT` | Atomic |
| `D_SECRET` | Of the process, drawn before the first thread starts |
| `D_ACTIVE`, `D_STOPS` | Atomic |
| `D_UNIT` | Of the process. Exchanged in a single write |
| `D_ARGS`, `D_ENV`, `D_TLS`, `D_PIPE`, `D_EAGER`, `D_BELL`, `D_BYTES` | Written before the first thread, then only read |

A program that never opens a thread pays for none of this: the locks and the atomic operations are only used after the first `spawn` of a common function.

## 9. Similar forms

The decisions of the [plan](plano.md#types-5-concurrency-and-network) hold, with the reasons there. New lines, and those that change:

| Similar | Decision | Reason |
| --- | --- | --- |
| Calling an `async` function from a common one, and a second version without `async` | Only the call, without `await` | It is the rule that `std` already had. With two versions, each package would repeat its functions |
| `Mutex<Map<K, V>>`, refused in the plan, and an owner task with a `Channel` | **Changed:** the `Mutex` accepts it, with an area of its own | The plan asked for a way of writing a shared cache. With an owner task, each reading would be two messages and a thread that waits |
| `Mutex<T>` and `Mutex<Shared<T>>` | Both stay | In the first, each reading waits for its turn, and changing is cheap. In the second, the readers only take the `Shared`, and changing remakes the whole |
| The error `Cancelled`, in the plan, and ending without `catch` | **Changed:** only ending | The error would have to enter functions of `std` that throw nothing today, which [Types-3](types-3.md#7-standard-library) forbids |
| `join` that throws the error of the task, in the plan, and `scope` that throws it | **Changed:** only `scope` | With both, which one threw would depend on who was faster |
| `region` and `new Shared(copy x)` | Both stay | One creates without a copy. The other is for what already exists |
| `Mutex<own Connection>` and `Channel<own Connection>` | Only the second | The first would need to wait with the lock held |
| Waiting inside `lock`, and refusing it | Refused | A cancellation is common in a server, and would leave broken a lock that others use. Accepting it later refuses no program, and the opposite would |
| `Channel` and an array in a `Mutex` | Both stay | Only the first waits for something to arrive |
| `textResponse` and `startResponse` | Both stay | The whole response is the common one. In parts, for what does not fit in the memory or is not ready |
| `sendRequest` and `openRequest` | Both stay, for the same reason | |
| `fileResponse` with and without `request` | Both stay in 0.x. The guide only shows the first | Taking out the second refuses programs. It is a candidate to leave before 1.0 |
| `collectMemory` and `free` | Both stay | `free` is of one `own`. The other does not say which object goes |

## 10. Errors and effects

New errors of `std/thread`, all without fields except the second: `ThreadFailed`, `InvalidCores` (`core: u32`), `PermissionDenied`, `TimedOut` and `ChannelClosed`. Of `std/http`: `BodyFailed`. An option that can fail adds its error only to the calls in which it is written. The object with the options is then written in the call; in a variable, it is `T0302`.

New effects: `thread.start`, `thread.read`, `memory.read` and `memory.collect`.

## 11. Codes

| Code | Name | When |
| --- | --- | --- |
| `T0323` | `cannot_cross` | A value that does not go to another thread or area, captured, sent, returned, in the field of an error or as the type of a shared value; changing an outer variable from another area; and a function value where a literal is asked for |
| `T0324` | `missing_copy` | A managed value that crosses and needs `copy` |
| `T0325` | `nested_shared` | A `Mutex` or `Channel` that can reach another one |
| `T0512` | `missing_await` | In an `async` function, a call that can wait, without `await` |
| `T0513` | `unneeded_await` | `await` in a common function, or on a call that cannot wait |
| `T0514` | `forbidden_wait` | In an `async` function, calling a common function that can wait, or making it a value. Where a type with `Promise` is expected, a common function that can wait. In `lock` and `repair`, every call that can wait, and making a value of a function that can, also in the functions that they reach |
| `T0515` | `task_escapes` | A `Task` or `Tasks` that could outlive its `scope` |

| Defect | Name | When |
| --- | --- | --- |
| `D0011` | `held_thread` | A wait without `await`, other than `lock` and `repair`, that would stop the `async` tasks of the thread |
| `D0012` | `broken_lock` | `lock` of a `Mutex` that a defect left half done |

The position is that of the captured name in `T0323`, of the value in `T0324`, of the type in `T0325`, of the name called in `T0512` and `T0514`, of the `await` in `T0513`, and of the use in `T0515`. `T0324`, `T0512` and `T0513` have a fix. `T0514` has one when the function called is in the same module.

### Refused examples

| Line | Code |
| --- | --- |
| `tasks.spawn(() => { list.push(1); })`, common, with a `list` from outside | `T0323` |
| `tasks.spawn(f)`, with `f` in a variable | `T0323` |
| `tasks.spawn(() => { print(count); })`, common, with a `let count` that changes later | `T0323` |
| `new Channel<User>(8)`, with an `interface User` | `T0323` |
| `try tasks.spawn(() => { free(a); }); print(a.length);`, with `a: own u8[]` | `T0411` |
| `try scope((ref tasks) => { ... a.length ... }); print(a.length);`, with `a: own u8[]` from outside | `T0411` |
| `new Shared(a)` | `T0324` |
| `cache.lock((ref all) => all.get(key))`, with a `Map<string, User>` | `T0324` |
| `cache.lock((ref all) => { all.set(key, user); })`, with a `user` from outside | `T0324` |
| `cache.lock((ref all) => { name = all.get(key)!.name; })`, with a `let name` from outside | `T0323` |
| `try cache.lock((ref all) => { throw new Bad({ user: all.get(key)! }); })`, with a field `user: User` | `T0323` |
| `new Channel<own FileWriter>(1)` | `T0323` |
| `new Mutex<own Connection>(connection)` | `T0323` |
| `m.lock((ref db) => work(ref db))`, with `work` a parameter | `T0323` |
| `scope((ref tasks) => { print(data.length); });` and then `data[0]`, with `data: own u8[]` | `T0411`, at the use |
| `cache.lock((ref all) => ({ ...all.get(key)! }))`, if `User` has a `string[]` | `T0324` |
| `cache.lock(find)`, with `function find(ref all: Map<string, User>): User` | `T0324` |
| `new Mutex<Shared<App>>(app)`, with an `App` that has a `Mutex` | `T0325` |
| `new Mutex<u32>(0)` | `T0302` |
| `total.update((x) => { count++; return x + 1; })` | `T0302` |
| `config.read().port = 1;` | `T0203` |
| `m.lock(async (ref v) => { ... })` | `T0302` |
| `const p = loadAsync(url);`, in an `async` function | `T0512` |
| `await sleep(5);`, in a common function | `T0513` |
| `await size(list);`, with a `size` that cannot wait | `T0513` |
| `load(url)`, common, in an `async` function | `T0514` |
| `urls.map((url) => fetchOr(url))`, in an `async` function, with a `fetchOr` that can wait | `T0514` |
| `m.lock((ref c) => { sleep(5); })` | `T0514` |
| `a.lock((ref x) => { b.lock((ref y) => { ... }); })` | `T0514` |
| `m.lock((ref c) => { const next = maker(queue); })`, with a `maker` that returns `() => take(queue)`, which can wait | `T0514` |
| `let kept: Task<u32> \| null = null;` | `T0302` |
| `scope((ref tasks) => tasks)` | `T0515` |
| `const p: Promise<u32> = f();` | `T0302` |
| `const f: (url: string) => Promise<string> throws NetFailed \| InvalidResponse uses net.connect = load;`, in a common function | `T0514` |
| `priority: "max"` | `T0302` |

## 12. Not in Types-5

TLS, `https` and HTTP/2; lending parts of one `own` array to several tasks; a `Tasks` that crosses threads; a lock for several readers; weaker orders of atomics; `Mutex<T, level>`; the detection of a circle through a `Channel`; a collector by generations; waiting with a lock held, also for a second lock; a `send` that never waits; a limit of memory chosen in the code or in `types.json` ([issue 134](https://github.com/Gabuito/types/issues/134) keeps that part); handing the open port to another process.

## 13. Compatibility

No program is refused. Four answers change:

1. **A defect inside an answer of `serve`** no longer ends the process: the client receives 500, and the server goes on, with [the data that the answer had already changed](#a-defect-in-a-task). `containDefects: false` brings back the old answer. **The notes of the version that brings it say this first,** with that example and the option, because a program that relied on being restarted now goes on.
2. **`memory exhausted` inside an answer of `serve`** ends that answer, by the same option. In `serve`, outside of an answer, it [closes connections](#memory-of-an-answer) before it ends the process.

   `simulate` does not change: it contains defects and lack of memory only with `containDefects: true` written, because a test whose answer has a false `assert` must not pass.
3. **In a container with a limit of memory,** a program that goes over it, minus [the reserve](#the-limit-of-the-process), ends with 105 and its message. Before, the system killed it.
4. **`types signatures`** writes `waits` in the lines of the functions that can wait.

`async`, `await` and `Promise` still serve as names. A type `Promise` of the program is still that type, except as the result of an `async function`, which did not exist.

## 14. Ready when

These goals were set before the implementation, and from then on can only become stricter. Everything on Linux and on Windows (Wine), with the validation of the repository. What only one of them can do says so.

1. **Compatibility:** all previous tests pass, with the changes of section 13 and no other, and the compiler compiles itself with identical bytes. A program without threads is at most 2% slower than in 0.7.0, on the mean of the 24 programs, and its executable at most 2% larger.
2. **Coverage:** each rule, each line of the tables and each refused example has a test that accepts or refuses it, with the position. The examples of this document are compiled in each validation.
3. **Data races:** of 100 programs with a race, translated from known defects in C, none compiles. They are chosen, with their sources, before the first rule is implemented.
4. **Areas:** in one million random programs with threads, `lock`, `region`, `copy` and collections forced in the middle, no accepted one has a reference that leaves its area, changes a frozen object, or uses an area after it was freed. The debug build checks it at each collection. The model of the rules and the compiler accept the same programs, and each rule broken on purpose is noticed.
5. **Errors by thread:** two threads throw and catch, at the same time and one million times each, errors with different fields, with collections in the middle, and each `catch` receives exactly what its thread threw.
6. **Library:** the internal part of `std/thread` goes through 24 hours of running with random changes of thread, on Linux, without a defect. Each lock and queue is also checked against a model that tries all the orders of up to three threads and four operations.
7. **Management:** each option of `scope` has a test, on both systems, that asks the system for the effect: number of threads, allowed cores, priority, and no live thread after the end.
8. **Waiting:** 10,000 tasks that wait at an `await`, in a function with less than 1 KiB of variables, take at most 8 KiB each. In 100,000 random programs with `async` tasks, the order of the effects is one that changes tasks only at the `await`s, and each wait that would occupy the thread, other than for a lock, is `D0011`. In all the orders of two threads and up to three tasks, a common `lock` between `async` tasks always ends. In 100,000 random functions given to `lock`, no accepted one waits.
9. **Ending:** in 100,000 random programs, a cancellation or a contained defect at each possible point frees each `own` exactly once, runs no `catch`, leaves no lock held, marks as broken exactly the locks that a defect left, and always ends. No cancellation finds a lock held. After a defect at each possible point of the operations of `Map`, `Set` and arrays, the collection has the content of before or of after that operation. One million answers with a defect, among them stack overflows, in a server with four threads: zero falls, and the memory after them is at most 10% above that after the first 10,000.
10. **Speed of threads:** the parallel sum with 4 threads is at least 3 times faster than with one, on a machine with 4 free cores.
11. **Collector in the server:** `serveThreads` with 4 threads and 1,000,000 users in memory, in a `Mutex<Map<u32, User>>` and in a `Shared`, and `serve` with the same `Map` captured. For each, the part of the time in the collector, the longest pause and the p99 are published, with 1% of the requests changing the data, and also with an `answerMemoryLimit` of 4 MiB. The goal is a p99 below 100 ms, that of the [safety tests](marco-http.md#safety). This is the test of [generations](#generations).
12. **Memory given back:** after a peak of 300 MiB with less than 1 MiB still alive, `processBytes` is below 32 MiB after `collectMemory()`, and also two seconds after a server becomes idle.
13. **HTTP:** the tests of `http/safety.ts` and `http/differ.ts` pass with `serveThreads` and with `async` answers, including 24 hours of load. A request for a file larger than `memoryLimit` raises the memory by at most 1 MiB. An answer in parts passes through a proxy written with `openRequest`, with 10 GiB and less than 16 MiB of memory.
14. **[HTTP milestone](marco-http.md):** measured whole and published, on a machine where the load generator stays below 90% of its cores. If it is not met, the stage stays open until it is, or until the owner of the project decides something else. The comparison with Axum and Actix Web waits for the stable version, by his decision.
15. **Tokens:** in five programs written before the implementation (a parallel sum, a server with a cache, two requests at the same time, a queue with workers and a proxy), the mean is at most 1.1 times that of TypeScript in the `o200k_base` tokenizer.

### Before the text

The [plan](plano.md#types-5-concurrency-and-network) asked for three things before this document:

- **State by thread:** decided in [section 8](#8-what-else-has-several-threads).
- **Waiting:** the rules went through a model, and not through a compiler. It has the programs that the plan lists, except the group that lasts as long as the server, which is only written here. In random programs, no accepted one occupies the thread of an `async` function, except where [`D0011`](#in-the-type-of-a-function) stops it, and no accepted function waits in `lock`. A small one tries all the orders of a common `lock` between `async` tasks: it always ends if the lock is not kept for a stopped task, and does not if it is. The rules of the areas, with errors and assignments that leave, and the way in which a task ends went through two others. In the three, each rule broken on purpose is noticed. The models do not prove the compiler, and do not cover the body in parts, which answer ends when the memory does, the texts in a `Channel`, nor the inside of the operations of `Map` and arrays.
- **The examples:** the parts of them that 0.7.0 already has were compiled with it, with the new forms replaced by the old ones.
- **The minimal server:** measured with short rounds. With two threads it was not faster than with one in eight of the ten combinations, because the load generator, on the same machine, used all of its two cores. **So a machine with four cores does not measure a server with several threads,** and criterion 14 needs a larger one.

### Order

Each part is a pull request that passes the whole validation alone:

1. The state of the runtime by thread, and the giving back of memory, with `std/memory` and the limit of the container. It is useful without threads.
2. `scope` with common tasks, `Atomic`, `Shared` and `region`.
3. `Mutex` and `Channel`, with the areas.
4. Cancellation and contained defects, also in `serve`, with the 503 of one answer at a time, and the `own` from outside of a `scope`.
5. `async` and `await`, with the `async` answer of `serve`, the choice between several answers and `answerMemoryLimit`. What it costs to know how much each answer keeps is measured before this code is written.
6. `serveThreads`.
7. The body in parts, `fileResponse` with `request`, and `openRequest`.
8. The measures of criteria 11 and 14.
