# Plan of the complete language

This plan divides the [specification 0.2](especificacao.md) into small stages after [Types-0](types-0.md). The first three are already in version 0.3, and the next one is [Types-4](#types-4-performance). The order follows one question: what is missing for an agent to write a useful program? The final goal is the [test with agents](teste-de-agentes.md), whose rules are already closed. There is also an [HTTP server milestone](marco-http.md), with a criterion of its own.

## Stages

| Stage | Delivery | Ready when, in short |
| --- | --- | --- |
| [Types-1](types-1.md) | Text, arrays that grow, objects, `null` and collector | Ten common programs run, with an average time up to that of Node |
| [Types-2](types-2.md) | Unions, functions as values, generics, `Map`, `Set` and errors with fields | The compiler is rewritten with types in place of the array of numbers |
| [Types-3](types-3.md) | Modules, `types test`, `types guide`, errors with a correction, JSON and files | The compiler is a project with modules, an HTTP server of one thread passes the security tests, and the pilot with agents runs |
| [Types-4](#types-4-performance) | `struct`, `f32`, optimizer and live function replacement | Up to 1.2 times the time of `clang -O2` |
| [Types-5](#types-5-concurrency-and-network) | System threads managed by the code, `async` and HTTP server with several threads | Zero data races, and the [HTTP milestone](marco-http.md) measured |
| **[Test with agents](teste-de-agentes.md)** | Published result | Types wins, by the rules already fixed |
| [Types-6](#types-6-living-with-what-exists) | C, `raw` with pointers, `https`, packages, `private` and `own` in fields | SQLite is used, a program in C uses Types, and a package from outside is installed |
| [Types-7](#types-7-borders-with-typescript) | `unknown`, `any` in the runner, `simd`, import of TypeScript and renaming in the whole project | A real TS file is imported and a module runs in Node |
| [Types-8](#types-8-kernel) | `throws never` and `kernel` profile | A minimal kernel survives every injected failure |
| [Types-9](#types-9-proofs-and-version-10) | Proofs, up to 1.1 times `clang -O2` and stable API | The tests of version 1.0 |

The test with agents comes after Types-5 because its tasks use modules, threads and network. If Types draws or loses, the next stages wait, and the work goes back to what was missing.

## Rules for all the stages

1. **Text before the code.** Each stage has a normative document, at the level of detail of `types-0.md`, written before the implementation. Types-1, Types-2, Types-3 and Types-4 are like this. The sections below fix the content, the decisions and the criterion of the others.
2. **Nothing breaks.** A valid program in one stage is still valid and with the same result in the next ones. The exceptions are new reserved words and, until version 1.0, a form that starts to be read as in TypeScript or a program accepted by a defect of the compiler, within the limits below. Each one is listed in the document of the stage, and the affected program is always refused with a clear message, never changes its meaning in silence. Only what the compiler cannot see can be refused when the program runs instead: with a defect of its own, listed in the document of the stage and in `breaking`.
   - **Accepted by a defect of the compiler:** only if an explicit rule, written in the document of the stage in the commit of the tag of the version that accepted the program, already asked for the refusal. An omission is not enough. The case also enters `breaking`, in `version.json`, with the agreement of the coordinator, and only in a new 0.x version, never in a patch such as 0.2.1.
   - **A form that repeats another:** only by the [single way](especificacao.md#a-single-way), with the decision of the owner of the project, the replacement written in the document of the stage and the break in `breaking`. Only in a new 0.x version. The first ones are in [Types-3](types-3.md#forms-that-leave).
3. **No guarantee gets smaller.** Memory, types and errors never get weaker so that a stage passes.
4. **Without silent shortcuts.** What is not ready is refused with 3 or 104. The stage only ends without any of these answers for its features.
5. **Common criterion.** Besides its own criterion, these apply in every stage: all previous tests pass on Linux and on Wine; the compiler compiles itself with identical bytes; each new rule and each new error code have a test that accepts and one that refuses; and the generator of random programs covers the new features.
6. **Real Windows and WSL.** They are tested at the end of each stage.
7. **Similar forms.** The document of each stage has a table with each new feature, the forms that already exist and do something similar, and the decision: one leaves, or both stay, with a program that only one of them solves. The stage does not end without this table, and each line with a refusal has a test. The tables below already fix the decisions of Types-5 to Types-9. The document of the stage can add lines; changing a decision requires a written reason.
8. **Rebuilding from the seed.** Each version of the compiler only uses features that a previous version of the chain already compiles. The repository records each link of this chain, with the commit and the SHA-256 of the binary, and a command redoes it from the seed to the same bytes. This command is tested when closing each stage. Without it, the trust in the self-compilation would be lost at the first new feature used by the compiler.

## Types-2: data and abstraction

The exact rules, the examples and the criterion of ready are in [`types-2.md`](types-2.md).

## Types-3: projects and tools

The rules and the criterion are in [`types-3.md`](types-3.md): modules, `types.json`, `types test`, all the errors at once with corrections, resources with a single owner, the standard library, JSON, an HTTP server of one thread, `types guide` and `types format`. What was left pending is in [How the stage closes](types-3.md#how-the-stage-closes). The answer function of the server already has the [final form](types-3.md#ready-for-types-5).

The [order](types-3.md#order) puts first everything that the pilot with agents needs: modules, errors with a correction, files, JSON, tests and the guide. The pilot has not run yet, because no spending on an API was approved: it stays for before the test with agents. `types query` and `types edit` did not meet the goal of tokens and leave in 0.4.0.

**Reading of `f64`:** up to 0.2.x, it follows the code of Wuffs, under Apache 2.0, and who distributes a program that uses it must take a copy of the license along. From 0.3.0 on, it is code of our own, made from the published algorithm, and [no compiled program requires a notice](../THIRD-PARTY.md#nos-programas-que-você-compila). fast_float, the previous choice, says that it contains a part adapted from Wuffs, without saying which, so there was no way to separate what only has the Boost license.

## Types-4: performance

The rules, the similar forms and the criterion are in [`types-4.md`](types-4.md), with a [summary in Portuguese](resumo-types-4.md): `struct`, `f32`, `ref` in numbers, `copy`, the exchange of two places, `readonly` objects, the `catch` that only undoes, who called in a defect, the optimizer, `types audit` and the live function replacement.

The first part is [version 0.4.0](types-4.md#14-version-040), with almost everything that is no longer accepted. The rest is in [version 0.6.0](types-4.md#19-version-060), which also brings `exp`, `log`, `pow`, `sin`, `cos` and `PI` to `Math`. The other versions of the stage only accept more.

**Notes for who implements `copy`.** The old object keeps in its header the address of the new one, and the header is restored at the end. In the prototype, a separate table took from 1.4 to 1.8 times this time in small objects. Three cares:

- An object without references has today the same mark as a `string` in the header. The two must be told apart.
- What is outside of the managed area, such as the global constants, cannot be written. For it, a table.
- If it is necessary to collect in the middle, the headers are restored, the collection runs, and the copy starts again once. In the second attempt there is no collection: the area only grows, up to the limit of memory.

## Types-5: concurrency and network

**Before writing the document of this stage**

- **One thrown error per thread.** Today, the fields of an error on its way to the `catch` are in a single place for the whole process (`D_THROWN`, in the runtime). With two threads, one would receive the error of the other. This place becomes one of each thread. The test: two threads throw and catch, at the same time and one million times each, errors with different fields, with collections in the middle, and each `catch` receives exactly what its thread threw. Everything else that still belongs to the whole process, in the list of the [README of the compiler](../compiler/README.md), also needs a decision: one of each thread, a lock or an atomic operation.
- **Waiting.** A prototype checks the rule of [a single function to wait](#a-single-function-to-wait) in a server that queries another, before the text is written. It includes a function that waits stored in a value, two queries at the same time with a local `Map`, a package that receives a function that waits, such as that of a transaction, without exporting two versions, and a group of threads that lasts as long as the server, in which the error of one job does not bring down the others and the answer of `serve` can hand work to the group.
- **How much can be gained.** The [minimal server](marco-http.md#servidor-mínimo) of the HTTP milestone is measured.

**Rules**

- Those of the section [Concurrency](especificacao.md#concurrency) of the specification: `scope`, `region`, `Shared<T>`, `Mutex<T>`, `Atomic<T>`, `Channel<T>`, collector per thread, `async` and `await`. A `string` that crosses threads is copied.
- **`Shared<T>`** is only born from a `region` or from `new Shared(copy config)`, with the `copy` written there. This form copies the graph **and the texts** directly to the frozen area: a text created by the program belongs to the area of a thread, and the others cannot point to it. In the opposite direction, `copy` of what is in a `Shared` uses the separate table, because two threads cannot write in the same header. Freezing an object that already exists is not accepted: in `const b = a; new Shared(a); b.age = 31`, the compiler does not know that `b` is the same object. Each area keeps a list of the `Shared` that its objects use, checked at each collection. So a `Shared` stored in an object that died is also let go.
- **`Mutex<T>`** only takes a copied `string`, `struct`, `own` and `Shared`, and **`Channel<T>`**, also scalars. A `Mutex<Map<K, V>>` would store objects created in the areas of different threads, which rule 3 of the collector forbids. The document of the stage must say how a shared cache is written, for example with an area of its own for each `Mutex`, in which everything enters and leaves by copy.
- **Memory per request:** the lack of managed memory ends the process. A server must be able to limit the memory of each request and refuse only that one. The collector also returns to the system the memory left over after a peak.
- **System threads:** each common task of `scope` runs in a real thread of Linux or Windows. There is no single event loop and no virtual machine. `async` exists on top of this, to wait without occupying a thread. Without `threads`, each common task has its own. With `scope({ threads: 4 }, ...)`, at most four run at the same time, and the others wait for their turn.
- **`async` tasks:** `tasks.spawn(async () => { ... })` runs in the thread of who opened the `scope` and alternates with its siblings only at the `await`s. That is why it can capture common managed objects, such as a local `Map`, does not count in `threads` and does not require `thread.start`. What it read before an `await` can have changed after it.
- **Management by the code:** nothing is decided in hiding. `std/thread` offers:

| Control | How |
| --- | --- |
| Creation and quantity | `scope({ threads, stackSize, cores, priority }, (tasks) => { ... })`, all optional, and `tasks.spawn(f)`. `cpuCount()` says how many cores the process can use |
| Pinning to cores | `cores: [0, 1]`. A core that does not exist throws `InvalidCores` |
| Priority | `"low"`, `"normal"` or `"high"`. If the system refuses, it throws `PermissionDenied`, never ignores |
| Waiting | `task.join()` returns the result or throws the error of the task. `task.join({ timeout })` can throw `TimedOut` |
| Cancellation | `task.cancel()` asks for the end. Every wait of the task starts to throw `Cancelled`, and a long loop consults `isCancelled()`. No thread is killed by force |
| Ending | The end of the `scope` finishes what was already accepted. `tasks.cancel()` cancels the rest. In both cases, `scope` only returns when all the threads ended |
| Observation | `tasks.stats()` with threads, queue and finished tasks |

- Creating a thread requires the effect `thread.start` and can throw `ThreadFailed`: both belong to a `spawn` with a common function.
- **`Atomic.update(f)`** returns the old value. Without a lock, `f` can run more than once, so it has no effects and does not change any variable from outside.
- `spawn` and `region` only accept a function literal written there or a function of the program. A function value stored in a variable is refused, because its type does not say what it captured.
- A common function sent to another thread, or passed to `region`, only captures `Shared`, `Mutex`, `Atomic`, `Channel`, scalars, `string` and transferred `own`. An `own` with managed parts does not cross, neither by capture nor in a `Mutex` or `Channel`: the reference would point to the area of the first thread.
- **No change by another reference between threads.** In Types-1, the lack of the mark `ref` does not promise that an object stays the same, because it can be changed by another path. This cannot hold between threads: an object reachable by two of them is immutable as a whole or is only accessed with the protection of `Mutex`, `Atomic` or `Channel`, and the compiler refuses the rest. What is inside a `Mutex` cannot leave it by a stored reference.
- An error in a task cancels the siblings and goes up through the `scope`. The cancellation only happens at waiting points.
- **HTTP server with several threads:** `serveThreads`, with the parameters of [`serve`](types-3.md#the-answer-function) plus `threads` and `cores`. The answer is a function, common or `async`, that only captures what crosses threads. `serve` still has one thread and starts to also accept an `async` answer. Each thread accepts and serves its own connections, with its managed area, and the ending finishes the answers in progress.
- **A lock that a defect left behind.** When a defect ends only one answer, the `Mutex` that it held refuses use, because the data may be half done. The document of the stage needs a written way of taking it again, fixing the data and releasing it. If not, a bad request makes a database inside the process useless until it restarts. Locking again in the same thread is a defect, never an endless wait.
- **A defect does not go through `catch`,** also when it ends only one answer. A connection borrowed from a group is an `own` of the task, so it is closed, and does not go back to the group with an open transaction.
- **Undoing after `task.cancel()`:** every wait keeps throwing `Cancelled`, also in the `catch`, and there is no extra time. Who has something open on the other side of the network lets the connection go, and the other side undoes it.
- **Body in parts.** A large file, a proxy and the answer of a language model do not fit in a `string`. The document of the stage decides how `Request` and `Response` take a body that arrives or leaves little by little, and how an answer keeps the connection, for WebSocket. It has to be the same answer function: a second way of answering is refused.
- **A defect in an answer** today would bring down the whole server, because it ends the process. The document of Types-5 must solve this without leaving memory in an invalid state and without bringing down the other connections. Restarting the process does not serve, because it brings down all of them and goes against the 24 hours without a fall of the milestone. The proposal is to end only the answer: what it created stays for the collector, its `own` values are freed, and a lock that it held starts to refuse use, instead of releasing data half done.
- TLS uses a C library already audited and, for this reason, stays for Types-6.

### A single function to wait

`std` does not have an `async` version beside each function that waits. The same function serves in both places, and `await` marks the wait, as `try` marks the error:

```ts
function load(url: string): string throws NetFailed | InvalidResponse uses net.connect {
  return (try sendRequest({ url })).body;            // waits and occupies the thread
}

async function loadAsync(url: string): Promise<string> throws NetFailed | InvalidResponse uses net.connect {
  return (try await sendRequest({ url })).body;      // waits and leaves the thread free
}
```

- In an `async` function, a call that can wait requires `await`: it is there, and only there, that it stops and another task goes on. Outside of it, `await` is refused. This also goes for `scope`, which waits for the tasks: `try await scope(...)` in an `async` function, `try scope(...)` in a common one.
- **Being able to wait is a property of the function, deduced by the compiler.** Who calls something that can wait can wait. In `std`, each function says if it can, such as `sendRequest`, `connection.read`, `connection.write`, `listener.accept`, `sleep`, `run`, `readInput`, `task.join` and those of `Channel` and `Mutex`. A list of effects would not serve: `connection.read` has none, and it is the longest wait of a server. The reading of a file counts as short.
- **Nothing is hidden.** `types signatures` marks the functions that can wait, `types build --costs`, each call, and the type of a function stored in a value also says it. The prototype chooses how this is written in the type, and what applies to a value of previous stages, without this mark, called in an `async` function. No old program can be refused. The cost is not the same: the first form occupies a thread, and the second keeps the variables of the function while it waits.
- An `async` function does not call a common function of the program that can wait, because it would hold the thread without this being seen. The message says to make it `async`.
- `Promise<T>` only appears as the return of an `async` function. It is not a value that is stored, so there is no `then`, `Promise.all` or a forgotten wait. Two things at the same time are two tasks of a `scope`.
- Which one to write: a common function, unless many waits happen at the same time.

**Similar forms**

| Similar | Decision | Reason |
| --- | --- | --- |
| Common and `async` function in `std` | A single one, with `await` where the function is `async` | Two would repeat the whole library |
| `Promise.all`, `then` and `scope` | Only `scope` | It is the only one in which no task survives its owner |
| `ThreadPool` and `scope` | Only `scope`, with `threads` | Both limit threads, queue and wait for the end. `tasks` can be passed with `ref` to another function |
| Thread options in `spawn` and in `scope` | Only in `scope` | With reused threads, the option of a task would have nobody to apply to. Different cores are two `scope`s, one inside the other |
| `serve`, `serveAsync` and `serveThreads` | `serve` and `serveThreads` | The two that stay differ in what the answer can capture. `serveAsync` is `serve` with an `async` answer |
| `Mutex<u64>` and `Atomic<u64>` | A scalar only in `Atomic`, which gets `update(f)` for any calculation, with an `f` without effects. `Mutex` of a scalar is refused | Without a lock, no task waits for another |
| `Atomic`, `Mutex`, `Channel` and the result of the task | They stay. The result, with `join`, is the common one; `Channel`, for a sequence; `Mutex` and `Atomic`, for a state that several change | Each one solves a program that the others do not solve |
| `region` and `new Shared(copy b)` | Both stay | `region` creates without copying; the copy serves for what already exists |
| `seconds(5)` and `5000` | Only the number, in milliseconds | It is the rule of [`std`](types-3.md#7-standard-library) |

**Accepted:** `parallelSum`, in the specification, and:

```ts
try scope({ threads: 2, cores: [0, 1], priority: "normal" }, (tasks) => {
  const task = try tasks.spawn(() => countPrimes(1000000));
  print(try task.join({ timeout: 5000 }));
});
```

**Refused**

| Piece | Reason |
| --- | --- |
| `total.update((x) => { count++; return x + 1; })` | The function can run more than once |
| `echo(ref connection)` in an `async` function, with a common `echo` | `echo` calls `connection.read`, which can wait |
| `tasks.spawn(() => { list.push(1); })`, with a `list` from outside | A common managed object does not cross threads |
| `tasks.spawn(f)`, with `f` in a variable | Nobody knows what `f` captured |
| `new Shared(a)`, with `a` already used by another name | Only `region` or `new Shared(copy a)` create a `Shared` |
| `new Mutex<Map<string, u32>>(...)` | A managed object would have parts in different areas |
| Storing outside of the `Mutex` a reference to what it protects | The object would be changed without the lock |
| Changing an object after putting it in a `Shared` | Another thread can be reading |
| Using an `own` after sending it | The ownership changed thread |
| Storing a task outside of its `scope` | The task would survive its owner |
| `await` with a locked `Mutex` | It would block the other tasks |
| `new Mutex<u32>(0)` | A scalar goes in `Atomic` |
| `const p = loadAsync(url);`, without `await` | The task would have no owner. Use `scope` |
| `sendRequest(options)` without `await`, in an `async` function | It would hold the thread |
| `priority: "max"` | Outside of the accepted values |

**Ready when**

- Of 100 programs with a data race, translated from known defects in C, none compiles.
- The concurrency library, whose internal part is `raw`, goes through 24 hours of running with random changes of thread, without a defect.
- Each line of the management table has a test on Linux and on Windows that checks the effect in the system: number of threads, allowed cores, priority and no live thread after the ending.
- The [HTTP milestone](marco-http.md) is measured whole, and the result, published. If it is not met, the stage stays open until it is, or until the owner of the project decides something else.
- The parallel sum with 4 threads is at least 3 times faster than with one, on a machine with 4 free cores.

## Types-6: living with what exists

A useful program talks to an `https` API, uses a C library and reuses the code of another person. That is why this stage comes before the import of TypeScript.

### `private` in a field

```ts
// account.ty
export interface Account {
  readonly owner: string;
  private balance: u64;
}

export function openAccount(owner: string): Account {
  return { owner, balance: 0 };
}

export function deposit(ref account: Account, amount: u64): void {
  account.balance += amount;
}
```

- **In the module that declares the interface,** it is a common field, also in a generic function with `T extends { balance: u64 }`.
- **Outside of it,** everything that reads, writes or supposes the field is refused: `account.balance`, a literal of `Account`, `{ ...account }`, destructuring the field, meeting with it the limit of a generic, and `parseJson` or `stringifyJson` of a type that contains it. The message shows the exported functions of that module that receive or return `Account`.
- **`copy` is also refused outside,** if the type has or reaches a `private` field of another module: a coupon with `private used: boolean` could be used twice. Who wants to allow it exports a function that copies.
- **Still accepted outside:** passing, storing, `===` and `assertEqual`, whose message does not show the value of these fields.
- **A generic of another module** does not see the field, even called from inside `account.ty`: the limit is only met by it if the function also belongs to the module.
- **Refused where it does nothing or does not protect:** in an `interface` without `export`, and in a `struct`, which `=` copies anywhere.
- **What is a break in a package:** adding the first `private` field, because literals, `...`, `copy` and JSON stop compiling outside; and changing a field to `own`, because the whole type changes. Replacing or adding another `private` field is not one, unless it changes what the type allows: a function or a `Mutex` prevents `copy` and the passing between threads.
- `private` is not reserved: it only has this meaning before the name of a field, and `private: u32;` is a common field. In a union, the field that separates the cases cannot be `private`.

**There are no classes.** An action is always a function, and the methods only belong to the types of the language and of `std`. With classes, `total(order)` and `order.total()` would do the same, and no rule that we tried prevented both. Data with a rule are an `interface` with `private`; known forms of a service, a union; forms that come from other modules, an `interface` with functions in the fields. This last one has a price: `sink.write(x)` changes what the function captured without a mark in the call, and the value does not accept `copy`, JSON or another thread. That is why it is only the way when the cases are not known. `class X extends Error` is still how an error is declared. The decision is only opened again with a program that none of these forms solves, or if the agents fail by insisting on `class` in the rehearsals.

### `own` in a field

```ts
export interface Tensor {
  private data: own f32[];
  readonly shape: usize[];
}
```

This is the direction, not the norm. A model of the rules ran with one million random programs, without a failure, with managed parts, such as `shape`, and generics. They only become a norm after being reviewed, together with the rule for freeing the [values of C](#c-and-raw-memory).

- **The whole is `own`:** it only exists in an `own` variable or in an `own` or `ref` parameter, with the ownership rules that already exist. It does not contain itself, directly or indirectly.
- **Only one field is never consumed.** `free(t.data)` and `const d = t.data;` are refused. `const { data, shape } = t;` consumes `t` and gives an owner to each part; the one that was not named is freed there. If one part is a resource of C, all the `own` parts must be named, because freeing only one can leave another pointing to it. Each field appears once, and `{ ...t }` is refused.
- **Replacing a field** evaluates the new value, frees what is in the field at that moment and stores the new one. If the new value throws, the old one stays whole.
- **One rule for lending:** an operand that is a place, such as a variable, a field or an element, stays in use until the operation ends, and no other operand can free or replace what is in use. If not, it is `T0415`.
  - **Only for what has an owner:** it applies to a place that starts at an `own` variable or parameter, or lent from it. Managed objects and arrays do not enter, because the collector keeps them. No program accepted today becomes refused.
  - **What stays in use** is what contains the last part of the place: the array in `t.data[0]`, the object `o.inner` in `o.inner.count`, and the variable in `t.count`. What is passed by `ref`, or is the object of a method, stays in use itself.
  - It rests on a guarantee: **who receives a `ref` replaces what is inside the value, never the value itself.** That is why `t.count = next(ref t);` is accepted, and `t.data[0] = grow(ref t);` and `o.inner.count += grow(ref o);` are refused: `grow` can replace the array or the object that receives the write.
  - Only reading is never refused, as in `push(ref list, list.count)`: the value is copied before.
  - An index does not separate two places: `f(ref t.data[i], ref t.data[j])` is refused, and `f(ref t.a, ref t.b)`, accepted.
- **Managed parts** and scalars are copied as in every program. `const s = t.shape;` does not consume `t`.
- **Generics:** `interface Buffer<T extends Numeric> { data: own T[]; }` is accepted. A type argument still cannot be `own`.
- **Order:** the fields are freed in the opposite order of the declaration. A `private` field is only replaced or taken apart in the module of the `interface`. A field whose type came from `types bind` must be `private`: in a pair such as a model and the context that uses it, replacing only the model would leave the context pointing to freed memory. Inside the module, the care belongs to who writes it, and `types audit` lists it.
- **What must be closed,** such as a `FileWriter`, passes the requirement to the whole. Freeing it without closing is `T0420`, also in a replacement, with the same exceptions as today when an error leaves the function.
- **Exchanging two fields:** `[g.front, g.back] = [g.back, g.front];`, the form of [Types-4](types-4.md#5-exchanging-two-places), also through `ref`. Here the two places are `own` fields of the same type, and neither contains the other. Nothing is freed. A whole `own` variable or parameter cannot be exchanged, because it would break the guarantee above. Exchanging only the C resource of a pair leaves each context with the model of the other: it is a care of the module, and `types audit` lists the exchange when the `interface` has more than one `own` part.
- **In a parameter:** `g: ref Grid`, `g: ref readonly Grid` or `g: own Grid`, as in the resources of today. `g: Grid` and `ref g: Grid` are `T0302`, with the right form in the message.
- **Consuming a field of a `ref`:** `t.data = shrink(t.data)`, with `shrink` consuming the array, is refused. The module that sees the field first exchanges it for an empty one:

```ts
const hold: own Hold = { data: try alloc<f32>(0) };
[hold.data, t.data] = [t.data, hold.data];
const { data } = hold;
t.data = try shrink(data);   // if it throws, t.data is an empty array, and valid
```

The compiler repeats the random draws of the model before the stage closes.

### Querying and changing a function

`types query` and `types edit` leave in 0.4.0, because they cost more tokens than `grep` with the reading of the piece ([measure](types-3.md#how-the-stage-closes)). They can come back in this stage, with a new form, and only if it meets the same goal, measured before the version is published: at most half of the tokens, in the 20 changes. The cause shows where to start: `edit` asked for the whole declaration back to change one line.

### C and raw memory

- `raw` with pointers, which `std` already uses since Types-4, becomes valid in any program. Inside it, `ptr<T>` has reading, writing and arithmetic. A function that contains `raw` declares the effect `memory.raw`, and who wraps it in a safe interface says why in a mandatory comment, listed by `types audit`.
- `export "C"`, `types bind` and dynamic library on both systems. Every `struct` already has the bytes of C since Types-4.
- **Who frees a value of C:** `types.json` says, for each opaque type, the function that frees it (`free`), those that hand over an owner (`returns`) and the parameters that consume it (`takes`). `types bind` then generates an `own` type. What is not in `returns` returns a `ptr<T>`, and a `NULL` becomes an error. Only the function that frees would not be enough: a library can become the owner of what it receives. A forgotten `takes` causes a double free and cannot be discovered, so `types audit` lists these declarations together with the `raw`. If it can fail, the type must be closed by hand, like a `FileWriter`. Without this line, the value is only a `ptr<T>`, inside `raw`.
- The optimizer treats every call to C, or to a function that it does not see, as one that can change any managed object.
- A C function is always `raw`. An error of Types does not cross C: it becomes a return code.
- **C that calls Types,** such as a window or a sound card, is a direction, without a prototype:
  - C keeps a number, never the address of an object, which the collector would not see. `std` exchanges the object for the number and gives it back. The number is an `own`: who frees it says that C will not call any more.
  - A freed number, or one used in a thread that is not that of the object, is a defect. A thread created by C gets a managed area of its own, and only reaches what already crosses threads.
  - C can call back while Types calls it, and Windows does this all the time. That is why the number leads to a common managed object, without `own` inside: two paths to it are safe, as in any program. Marking the object as in use would end right programs. An `own` that the call needs, such as what draws the window, stays in a `Mutex`.
  - A defect inside the call ends the process, also in a server that would end only one answer: skipping the C code would leave its locks and memory half done.
- **Freeing an `own` does not run code of the program,** not even when a package created it. Undoing something, such as a transaction, can fail and has effects, and nothing of this would appear at the `}`. The package receives the function that does the work and undoes it in the [`catch`](types-4.md#8-undoing-and-letting-the-error-go-on).

### TLS and packages

- **TLS:** `sendRequest` accepts `https`. The server chooses the certificate by the name that the client asks for, and a single certificate is the common case of the same form, not another option. It uses a C library already audited. The check of the certificate and of the name cannot be turned off by an option.
- **Packages, the minimum:** a folder or an address with the hash of the content, written in `types.json`. There is no registry server and no installation scripts. Each package declares its effects, and an update that requires a new one must be accepted by a person.

**Similar forms**

| Similar | Decision | Reason |
| --- | --- | --- |
| `class` and `interface` with `private` | Only the `interface` | The class would bring a second way of writing each action |
| `private` and a function stored in a field | Both stay | One hides a piece of data; the other lets another module add forms |
| Union and `interface` with functions in the fields | Union when all the cases are known | The `switch` checks all the cases, which an open `interface` cannot |
| `p.read()`, `p[0]` and `*p` | Only `read`, `write` and `add` | An access without a check never looks like that of an array, which is checked |
| `raw` block and `raw x64` function | Both stay | One uses pointers; the other, CPU instructions that the language does not have |
| `alloc` and `malloc` of C | `alloc` for the program. `malloc` only for what C will free | Each memory is freed by who created it |
| Declaration of C by hand and `types bind` | Only `types bind`, which generates the file | A declaration by hand can disagree with the `.h` without a warning |
| `export` and `export "C"` | Both stay | Only the second has the calling form of C, and refuses types that C does not have |
| `types.json` and a package file | Only `types.json` | The project and the package are the same folder |

**Accepted:** `Account`, above, and `raw { const first = p.read(); }`, with `p: ptr<u32>`.

**Refused**

| Piece | Reason |
| --- | --- |
| `account.balance = 999;` and `copy account`, in another module | The field is `private` |
| `interface Point { private x: f64; }`, without `export` | Nobody from outside would see it |
| `t.data[0] = try grow(ref t);`, with `t` a `Tensor` | `grow` can replace the array before the write |
| `const a: Account = { owner: "Ana", balance: 5 };`, in another module | The same: use `openAccount` |
| `o.inner.count += grow(ref o);`, with `inner` an `own` field | `grow` can replace `o.inner` before the write |
| `free(tensor.data);` | It would consume only one part |
| `interface Node { next: own Node; }` | Infinite size |
| `p.read()` outside of `raw` | Access without a check |
| A managed `ref` passed to C that stores it | The collector can free the object |
| `class Account { ... }` | Use an `interface` and functions |

**Ready when**

- SQLite is used by Types, through `types bind`, with the same output as the C version in a thousand queries.
- A library written in Types is called by a program in C, on Linux and on Windows.
- The layout of a thousand random `struct`s is identical to that of `clang` on both systems.
- `sendRequest` reads an `https` page on both systems and refuses a certificate that is expired, of another name or of an unknown authority.
- A package kept outside of this repository, with a dependency on another, is installed and updated without changing the compiler. A content different from the hash is refused.
- Each refused use of a `private` field has a test in two modules, and an accepted random program with `private` gives the same result without the word.

## Types-7: borders with TypeScript

**Rules**

- **`unknown`:** it only receives external data and must be checked with `is` in the same function. `x is T` checks the whole structure.
- **`as` for types** does not exist, and the message says what to write: `u32(x)` converts a number, and `x is T` checks a type.
- **`any`:** only in the runner, with a check at each use. `types build` refuses it.
- **Change by symbol in the whole project:** renaming and changing a signature with all its uses, in a single command. It does not depend on [`types query` and `types edit`](#querying-and-changing-a-function), which leave in 0.4.0: the base is the check of the whole project, which already knows where each name is used, the same as that of `types check --fix`. If they come back in Types-6, it is the same command.
- **`types import`, `types build --node` and `types lsp`,** as in the specification. `types import` converts a class without inheritance into an `interface` and functions, and explains the others.
- **`simd<T, N>`:** portable operations, with the same result on any CPU. It moves to Types-4 only if the collection of 20 programs needs it to reach 1.2 times C.

**Similar forms**

| Similar | Decision | Reason |
| --- | --- | --- |
| `as`, `is` and the conversion `u32(x)` | `is` and the conversion | Everything that a checked `as` does is written with `is`, and who reads sees what happens when it fails |
| `unknown` and `JsonValue` | `JsonValue` for JSON. `unknown` only for what arrives from JavaScript, in a module for Node | `parseJson<T>` already checks the structure and says where the error is |
| `any` and `unknown` | They stay | `any` only exists in the runner, for a draft |
| Changing a function and changing a symbol in the whole project | A single command, if both exist | Replacing a name in the whole project is an edit like the others |
| `simd`, `raw x64` and the common loop | The loop is the common one, `simd` says the elements together, and `raw x64` stays for the instruction that `simd` does not have | The loop vectorized by itself is a work of the optimizer, not another way of writing |

**Accepted:** `readAge`, in the specification.

**Refused**

| Piece | Reason |
| --- | --- |
| `function f(x: unknown): unknown { return x; }` | `unknown` leaves without a check |
| `types build` with an `any` in the program | `any` only exists in the runner |
| `value as u32` | Use `u32(value)` or `value is u32` |

**Ready when**

- Of 50 public TypeScript files without dependencies, chosen by a rule written before, `types import` converts at least 30 with the original tests passing, and explains each line of the others that it did not convert.
- An existing Node project replaces a module by the one of Types and passes its own tests.
- `types lsp` answers within 100 ms in a project of 100 thousand lines.

## Types-8: kernel

**Rules**

- **`core` and `mem`:** the parts of the library that work without an operating system and without a collector, with text, lists and maps over an allocator. The lists and maps are `own T[]` that grows and `own Map<K, V>`, with the same methods as the managed ones, and not new types.
- An `own T[]` that grows changes a rule of Types-6: `push(ref a, x)` replaces the block of the array itself, so `a[0] = push(ref a, x);` would write to the old one. For this type, giving `ref` to the array that contains the place in use is refused.
- `throws never`: the compiler proves that no check fails, or refuses. `checked`, of Types-1, turns the defect into a declared error.
- `kernel` profile, with an explicit allocator, `Mmio<T>`, the effects `time.sleep` and `cpu.interrupt`, `Mutex<T, level>` and a limited stack: recursion does not compile without a maximum depth.

**Accepted:** `if (b === 0) { return 0; } return a / b;`, with `u32`, in a `throws never` function. **Refused:** the same division without the test; managed `[]` in the `kernel` profile; an allocation that waits in a function with `uses cpu.interrupt`.

**Similar forms**

| Similar | Decision | Reason |
| --- | --- | --- |
| Managed `Map` and that of `mem` | The same type, with `own` when there is no collector | Who learned one can use the other, and the word `own` says who frees |
| `alloc` with and without an allocator | Without, in the `app` profile; with, in the `kernel` profile | In each profile only one compiles |
| `throws never` and a function without `throws` | Both stay | The second can still stop by a defect |
| `checked` and `throws never` | Both stay | `checked` turns the defect into an error; `throws never` proves that there is none |
| `Mmio<T>` and `ptr<T>` | Device only with `Mmio<T>`, memory with `ptr<T>` | The optimizer can join two reads of memory, never two of a device |
| `Mutex<T>` and `Mutex<T, level>` | The same type. The level is mandatory in the `kernel` profile and refused in `app` | In each profile only one compiles |

**GPU prototype:** after `throws never`, because a GPU has no way of stopping by a defect, a prototype generates SPIR-V from a function of Types. Nothing is promised before its result.

**Ready when** a minimal kernel starts in QEMU, with memory, interrupts, timer and a virtio disk driver, and keeps working with a failure injected in each allocation and in each read of the disk.

## Types-9: proofs and version 1.0

**Rules:** `requires`, `ensures`, `invariant`, `decreases` and `types prove`; vectorization; the typed program in a binary format, for exchange between tools, which who receives it checks again; publishing of packages, on top of the minimum of Types-6; stable public API. From 1.0 on the versions follow the date, so each one says, in `compatibleSince`, which is the oldest whose programs it still accepts with the same result. The manifest `types.json` of a package uses the same field, and the manager refuses the incompatible combination; computing on the GPU through a system interface that already exists, if the prototype of Types-8 shows that it fits. The NPU only enters if there is a stable public interface.

**Accepted:** `max`, in the specification. **Refused by `types prove`:** the same contract with `return a;`, with an example of an input that breaks it.

**Similar forms**

| Similar | Decision | Reason |
| --- | --- | --- |
| `requires`, `assert` and `throws` | `requires` for what the caller must guarantee, `throws` for what comes from outside, `assert` for what the function itself states, in a test or in the middle of the body | Each one has a different culprit: the caller, the world or the function itself |
| `ensures` and a test | Both stay | The proof holds for every input, and the test shows a case and can use files and network |
| `types pack` and the binary format | Both stay | The text is for a language model, and the binary, only between tools |
| `compatibleSince` and the comparison of signatures | Both stay | One is declared, and the other checks if the declaration is true |
| GPU with a language of its own and `struct` with functions of Types | Only the second, if the prototype confirms it | The same loop is tested on the CPU before going to the GPU |

**Ready when** all the [tests of version 1.0](especificacao.md#tests-of-version-10) pass, and a package kept outside of this repository, with a dependency on another, is published, installed and updated without changing the compiler.

## After version 1.0

With 1.0 published, the phase of **native frameworks** starts, made in parallel to widen the ecosystem. They are common packages, outside of the compiler and without special access. That is why 1.0 must have packages, versions and a stable API. Which frameworks and in what order is left for that phase.

## Cost of the test with agents

Nothing until the end of Types-3 depends on this spending, except the pilot itself. The decision to spend belongs to the owner of the project. The accounts and the keys are also created by them.

The prices are those published on December 24, 2026, in dollars per million tokens, for the model that would be chosen today:

| Maker | Model | Input written to cache | Input read from cache | Output |
| --- | --- | --- | --- | --- |
| [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) | Claude Fable 5.2 | 10.00 | 0.20 | 40.00 |
| [OpenAI](https://developers.openai.com/api/docs/pricing) | GPT-6.3 Astra | 10.00 | 0.40 | 40.00 |
| [Google](https://aistudio.google.com/docs/pricing) | Gemini 4 Carbon | 5.00 | 0.20 | 20.00 |

The writing price of Google is already the one announced for January 12, 2027; today it is 4.00. OpenAI does not say in writing which is its most capable model; GPT-6.3 Astra is the first and the most expensive of the main list.

What weighs the most is how much each agent works, and this has not been measured yet. That is why there are three scenarios, supposed by us:

| Scenario | Per attempt | Pilot, 240 attempts | Complete test, 3,600 attempts |
| --- | --- | --- | --- |
| Low | 15 commands, 10 thousand generated tokens | US$ 150 | US$ 2,200 |
| Medium | 30 commands, 30 thousand generated tokens | US$ 430 | US$ 6,400 |
| High | 60 commands, 150 thousand generated tokens, the limits of the test | US$ 2,100 | US$ 32,000 |

The calculation reads the whole conversation again from the cache at each command and includes the 8 thousand tokens of the guide of Types. Each command returns 700, 1,000 or 1,500 tokens, according to the scenario. It does not include taxes, exchange rates or attempts repeated because of a failure of the API. The second pilot, of concurrency and network, has 120 attempts and costs half of the first: US$ 75, 215 or 1,050. Each extra pilot required by the rule of difficulty costs the same as the one that it repeats. The test runs on a machine of our own or of the session, without another planned cost.

After the pilot, the measured cost replaces these scenarios, before any decision about the complete test.
