# Types: language specification, version 0.2

> State: overview of the complete language. What already exists is in [`types-0.md`](types-0.md), [`types-1.md`](types-1.md), [`types-2.md`](types-2.md) and [`types-3.md`](types-3.md), and version 0.3 of the compiler accepts it. The [plan](plano.md) divides the rest into stages, and the next one is [Types-4](plano.md#types-4-performance). The documents of each stage prevail over this one.

Types is a language with the syntax of TypeScript, compiled to a native binary and runnable live, without a virtual machine. AI agents and people write the same language; only the formatting changes.

## Decisions

| # | Subject | Proposal |
| --- | --- | --- |
| 1 | Core | Six new words on top of TypeScript: `own`, `ref`, `struct`, `throws`, `uses` and `raw` |
| 2 | `any` and `unknown` | `unknown` only at the border of the program. `any` only in the runner; the final binary does not compile while there is one |
| 3 | Memory | Garbage collector by default. Manual `free` only in memory with a single owner (`own`), checked by the compiler |
| 4 | Kernel and drivers | `kernel` profile: without a collector, without an operating system and without stopping by a defect |
| 5 | Errors | The compiler deduces the errors; exported functions must declare them |
| 6 | Concurrency | No mutable memory is shared without a lock or an atomic. A data race does not compile |
| 7 | Proofs | Optional, per function, with an automatic solver |
| 8 | AI at low level | The same grammar without formatting, `raw x64` functions with CPU instructions and editing of the program by symbol |
| 9 | Existing code | Calls and is called by C. Types modules can replace parts of a Node project |
| 10 | First compiler | Written in Assembly, for a minimal subset. The current one is written in Types |
| 11 | Extension | `.ty` for all files |

## Tests of version 1.0

Version 1.0 is only declared ready when all of them pass.

| Subject | Test |
| --- | --- |
| Kernel | A minimal kernel and a driver, with a failure injected in each allocation: zero interruptions |
| Simplicity | Someone from outside writes a second compiler of Types-0 only with the specification, and it passes all the tests |
| Compilers | The parser of TypeScript, ported to Types, gives the same output as the Go one in equal or less time |
| Proofs | A zlib decompressor with a proved contract, on Windows and Linux, at least as fast as libdeflate. The contract says, for every input: the function ends, does not stop by a defect, returns exactly the bytes that RFCs 1950 and 1951 define if the input is valid and refuses it if it is not. The definition of the RFCs is written apart, without copying the proved code |
| Adoption | Three products in production made by teams without a connection to the project |
| Agents | Winning over TypeScript, Rust and C in the test with agents |
| HTTP server | Surpassing Express, Axum and Actix Web in performance and security, in the [HTTP milestone](marco-http.md) |
| Inference | An engine runs an open model with the same tokens as llama.cpp and at least 90% of the speed, both in reading the text and in generation, measured separately. Model, quantization, machine, number of threads and version of llama.cpp are fixed in a commit before the first measurement |

The [POC](#what-the-poc-showed) showed that the base works. These tests require the complete language.

## What “without failures” guarantees

No compiler guarantees that a program does what the author wanted. Types eliminates whole classes of failure and leaves visible what remains.

| Failure | Treatment | Limit |
| --- | --- | --- |
| Using memory already freed, freeing twice | Compile error | Does not apply inside `raw` |
| Forgotten memory | Collector, or automatic freeing of the `own` | An object still referenced, but useless, keeps taking memory |
| Access out of bounds, integer overflow, division by zero | The compiler proves that it does not happen or inserts a check | The check stops the program. With `throws never`, or in the `kernel` profile, the code does not compile |
| Null or uninitialized value | Compile error | `x!` is an explicit request for a check: if `x` is `null`, the program stops with a defect. Does not apply inside `raw` |
| Unhandled error | Compile error | An output of `print` or `write` that cannot be written ends the program with 106, without going through the `catch`. Who wants to handle it uses `sendOutput` |
| Wrong logic | Optional contracts `requires` and `ensures`, checked in tests and in the runner | A wrong contract approves wrong code |
| Lack of memory, stack overflow, infinite loop, hardware defect | In alloc, lack of memory is a declared error. In the collector, it ends the program | The others can only be tested |
| Defect in the compiler itself or in the runtime | Comparative tests, forced collection and recompilation of itself with an identical result | Reduces the risk, does not eliminate it. The collector and the allocator are written in Assembly, and an error in them can corrupt the memory |

A `throws never` function only compiles if the compiler proves that nothing in it can fail. In the `kernel` profile, a check that cannot be proved must become a declared error, as in `try checked(a + b)`.

The command `types audit` lists all the `raw` pieces, which are the only points of the program where the memory guarantees depend on who wrote it. It also tells how many lines of Assembly the runtime has, which must be trusted.

## A single way

For each action there is one form of writing it, and it is the clearest one.

- **A new feature that repeats another only enters if the old one leaves,** in the same version. The document of the stage lists the forms that already do something similar and says why they are not enough.
- **What leaves:** a form leaves if every program that uses it can use another, which stays, with the same result, the same effects and errors that say the same or more, without costing more. Coinciding only in some types is not enough.
- **What stays anyway:** a shorter or more restricted form only stays for one of two reasons, and the norm says which. It avoids an error that the general one allows, such as `a.entries()`, in which there is no index to get wrong. Or it is a habit so common in TypeScript that refusing it would cost more than it helps, such as `i++`, `includes` and `map.has`.
- If two forms do different actions, the norm says when to use each one.
- The compiler recognizes the form that left and shows the one that stayed. `--fix` makes the replacement when it cannot change the result.
- A form already released only leaves in a version that declares the break in `breaking`.

## Syntax

The reference is TypeScript 7.1, [stable since December 18, 2026](https://alphasignal.ai/news/microsoft-s-typescript-7-1-cuts-type-checking-time-in-half-and-adds-framework). Functions, interfaces, generics, unions, `const`, `let`, `for`, `switch` and modules are written in the same way.

```ts
export function countPrimes(limit: u32): u32 throws OutOfMemory {
  const composite: own u8[] = try alloc<u8>(limit + 1);
  let count: u32 = 0;
  for (let n: u32 = 2; n <= limit; n++) {
    if (composite[n] === 0) {
      count++;
      for (let m: u64 = u64(n) * u64(n); m <= u64(limit); m += u64(n)) {
        composite[m] = 1;
      }
    }
  }
  free(composite);
  return count;
}
```

- **Works with little change:** typed TS code that only uses functions, interfaces, unions and control flow, without JavaScript libraries.
- **Equal in writing, different in meaning:** the length and the indexes of a text count UTF-8 bytes, not UTF-16 units. Two types with the same fields are different if they have different names. `sort()` orders numbers as numbers, `!` is checked at run time, and an integer that does not fit in the type is a defect.
- **Does not exist in Types:** `var`, `==`, `undefined`, `class`, `number`, `forEach`, `as` for types, `eval`, `prototype`, `arguments` and implicit conversions. The compiler suggests the replacement in each case.
- **Visible mutation:** a call that can change an argument marks it, as in `readInput(ref line)`. Without the mark, the function does not change it **directly**. It can still change it by another path, such as the result of another function, and these are the [known ways out](types-1.md#who-can-change-a-parameter). While they exist, the lack of the mark is not a guarantee, and the guide says so.
- **Without coercion and without common inheritance:** `===` requires the same type on both sides, and `class X extends Error` only declares an error. A `private` field of an `interface`, in Types-6, is only seen in its module.
- **New in relation to TS:** `own`, `ref`, `struct`, `throws`, `uses` and `raw`, besides `try` before a call. Who writes proofs also uses `requires`, `ensures`, `invariant` and `decreases`.

## Types

Every value has a type known at compile time, and the type is true at run time. `as` does not convert values: `u32(x)` converts a number, and `x is T` checks a type.

- The numbers are `i8` to `i64`, `u8` to `u64`, `usize`, `f32` and `f64`. `number`, of TypeScript, does not exist: it is `f64`, and it is almost always used to count, where the right one is `u32` or `usize`.
- `null` is the only absence of a value, and only exists where the type says `T | null`.
- Local variables can have the type deduced. Parameters, returns and exports always declare it.

### `any` and `unknown` as temporary

| Proposal | How it works | Problem |
| --- | --- | --- |
| **A. Quarantine (recommended)** | `unknown` only receives external data and must be checked before leaving the function. `any` only runs in the runner | Forces the types to be solved before publishing |
| B. Expiry date | Each `any` has a reason and the version in which it stops compiling | Allows publishing with the weakness, and the date tends to be postponed |
| C. Prohibition | `any` does not exist, only `unknown` | Harms the quick draft in the runner |

In proposal A, the runner records the types that went through each `any`, and `types check` suggests the definitive type. Even in the runner, each use of an `any` is checked and a failure points to the line.

```ts
class InvalidInput extends Error {
  readonly field: string;
}

function readAge(input: unknown): u8 throws InvalidInput {
  if (input is u8) {
    return input;
  }
  throw new InvalidInput({ field: "age" });
}
```

## Memory

There are three modes, and the type of each value says in which one it is.

| Mode | How it is written | Who frees | Guarantee |
| --- | --- | --- | --- |
| Managed (default) | `const u: User = { name }` | Garbage collector | Total |
| Single owner | `own T`, with `alloc` and `free` | The programmer with `free`, or the compiler at the end of the scope | Total, checked at compile time |
| Raw | `ptr<T>`, inside `raw` | The programmer | None |

`free` is not accepted in a managed object, because another part of the program can still point to it. Allowing this would bring back the use of memory already freed. Who wants manual control creates the value as `own`.

- An `own` has a single owner. Passing it on transfers the ownership, and using it after that is a compile error.
- A parameter `ref T` lends the value during the call. It cannot be stored or returned, which removes the need for the lifetime annotations of Rust. `ref T` is exclusive and allows writing; `ref readonly T` only reads and can be shared.
- `fill` and `set` play the role of `memset` and `memcpy`, with a check of the size. The names are those of the byte arrays of TypeScript. `copy` has another meaning, [below](#sharing-assembling-and-copying).
- In the first version, an `own` block does not store managed references, nor the opposite. This keeps the collector simple. In Types-6, an `interface` can have [`own` fields](plano.md#own-in-a-field), and becomes `own` as a whole.

### Sharing, assembling and copying

| What you want | How it is written |
| --- | --- |
| Another name for the same object | `a = b` |
| A new object or list, in which you replace something and the rest is the same | `{ ...b, age: 3 }`, `[...a, x]` |
| An independent duplicate, with everything that it reaches | `copy b`, from Types-4 on |

Numbers and `boolean` are copied by `=`, texts never change, and objects, arrays and `Map` are shared, so `=` costs almost nothing. The exception is the `struct`, the simple data of Types-4: `=` copies it whole, and a large `struct` costs its size. `const` fixes the name, not the content, also with an exception: a `const` of `struct` does not change, because the change would stay only in the copy.

Assemble the new value with `...` when you know what changes. Use `copy` when the objects point to each other or the depth is not known. The rules are in [Types-4](types-4.md#6-copy).

## Errors and exits

The signature of a function says everything that can leave it: the return, the errors and, in the main program, the exit codes.

```ts
import { FileFailed, readText } from "std/fs";

export function loadConfig(path: string): Config
  throws FileFailed | InvalidFormat uses fs.read {
  const text = try readText(path);
  return try parseConfig(text);
}

// 0: success, 2: invalid configuration
export function main(): 0 | 2 uses fs.read, io.out {
  try {
    const cfg = try loadConfig("app.json");
    print(cfg.name);
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "FileFailed":
      case "InvalidFormat":
        return 2;
    }
  }
}
```

- **Expected errors** go in `throws`. The compiler deduces them in internal functions and requires the declaration in the exported ones.
- **`try` before the call** marks each point from which an error can go up. Without it, the code does not compile.
- **The `catch` is exhaustive:** `e` has the exact type of the possible errors, and forgetting one of them is a compile error.
- **Defects of the program**, such as an index out of bounds, do not enter `throws`. The program stops with a code of its own and points to the line. `throws never` and the `kernel` profile forbid even this.
- **`own` memory** is freed by the compiler when an error interrupts the function in the middle.

## Concurrency

Two tasks never change the same memory without synchronization, because the compiler refuses the program. The exception is the `raw` pieces. None of these features creates new words: `scope`, `region`, `Shared`, `Mutex` and the others are functions and types of the library.

```ts
export function parallelSum(values: Shared<u64[]>, workers: usize): u64
  throws ThreadFailed uses thread.start {
  const total = new Atomic<u64>(0);
  try scope((ref tasks) => {
    for (const part of values.split(workers)) {
      try tasks.spawn(() => {
        const partial = sum(part.read());
        total.update((current) => current + partial);
      });
    }
  });
  return total.read();
}
```

| What crosses threads | Rule |
| --- | --- |
| `own T` | The ownership changes thread; the origin loses access |
| `Shared<T>` | Immutable as a whole. It is only born from a `region` or from a copy. Freed when the last thread lets it go |
| `Atomic<T>` | A scalar that several threads change |
| `Mutex<T>` | Any other data that several threads change, also managed objects, which live in an area of its own |
| `Channel<T>` | A queue of values from one thread to another: scalars and what a `Mutex` takes |
| Common managed object | Does not cross; it must be copied, with `copy` written, or created in a `region` |

`region(() => parse(file))` creates the objects in an area of its own and returns a `Shared<T>`. The whole area is frozen without a copy, can contain cycles and is freed at once. It is what allows several threads to read the same tree of a compiler.

- **System threads, managed by the code:** quantity, cores, priority, waiting, cancellation and ending are chosen by the program. The rules are in [`types-5.md`](types-5.md).
- **Collector per thread:** each thread has its own managed area. A collection does not pause the others.
- **`async` and `await`:** written as in TypeScript. In the same thread, the change of task only happens at an `await`. An `async` call without `await` is refused, and two things at the same time are always two tasks of a `scope`.
- **Tasks with an owner:** none survives its `scope`. If one fails, the others are cancelled and the error goes up.
- **Atomics:** orders `relaxed`, `acquire`, `release` and `seqCst`, with the same meaning as in C++20. The default is `seqCst`, the only one in Types-5.
- **Interrupts:** in the `kernel` profile, a function with `uses cpu.interrupt` only accesses atomics and locks made for interrupts. It cannot call anything that declares `uses time.sleep`, such as an allocation that waits for memory.
- **Deadlock:** `Mutex<T, level>` forces locks to be taken in order, and is required in the `kernel` profile. Circular waits in channels are still possible and only appear in tests.

## Optional proofs

Who needs more than the rules of the language can ask for a proof, function by function. The rest of the program does not pay for it.

| Level | What the compiler guarantees | Work of who writes |
| --- | --- | --- |
| Default | Types, memory, data races and errors | None |
| `throws never` | The function also never stops by a defect | Rewriting what cannot be proved |
| Proved contract | `requires` and `ensures` hold for every input | Contracts, loop invariants and measure of termination |

A contract not yet proved is checked in the tests and in the runner. `types prove` tries to prove it, and the manifest can require that all are proved.

```ts
function max(a: i32, b: i32): i32
  ensures (result >= a && result >= b && (result === a || result === b)) {
  return a > b ? a : b;
}
```

The proposal uses an automatic solver, in the style of Dafny, instead of manual proofs. In a study with language models, the success was [82% in Dafny, 44% in Verus and 27% in Lean](https://arxiv.org/pdf/2509.22908).

- **Loosened contract:** `types audit` highlights every change in a contract. A person approves the change, separately from the code.
- **`raw` pieces:** they can receive a contract, but their proof requires a logic of pointers of its own and stays for after 1.0.
- **Difference from Rattle:** the proof of Types covers the program, not the generated instructions. The solver and the code generator are still parts that must be trusted. Rattle goes further on this point.

## How AI writes at low level

There is a single language, a single grammar and one door to the machine. The agent writes without formatting; the person reads with formatting; the rules of type, memory and error are the same.

```mermaid
flowchart TD
  V[Verbose: for people to read] <--> P[Single typed program: types, memory, errors and use of hardware]
  S[Dry: for agents to write] <--> P
  R[raw x64 function: CPU instructions] --> P
  P --> G[x64 code generator]
  G --> L[Live runner]
  G --> E[Linux binary, ELF]
  G --> W[Windows binary, PE]
```

Verbose · for people to read\
Dry · for agents to write\
raw x64 function · CPU instructions\
Single typed program · checks types, memory, errors and use of hardware\
x64 code generator\
Live runner · generates in memory and runs\
Linux binary · ELF format\
Windows binary · PE format

The double arrows are conversions without loss: `types format` turns into the verbose form what the agent wrote in the dry one.

### Dry form

It is the Types code itself without spaces or indentation. `types pack` generates the dry form and `types format` formats it back, without loss:

```ts
export function countPrimes(limit:u32):u32 throws OutOfMemory{
const composite:own u8[]=try alloc<u8>(limit+1);
let count:u32=0;
for(let n:u32=2;n<=limit;n++){
if(composite[n]===0){
count++;
for(let m:u64=u64(n)*u64(n);m<=u64(limit);m+=u64(n)){
composite[m]=1;
}
}
}
free(composite);
return count;
}
```

Total of 8 short programs, with the same names in all the forms and the tokenizer `o200k_base`:

| Form | Tokens | Difference |
| --- | --- | --- |
| Verbose | 897 | base |
| Dry: same grammar, without formatting | 703 | −21.6% |
| Dialect of its own, with shortened words | 698 | −22.2% |

A dialect of its own would save only 5 more tokens in 897, and would have a high cost. In languages rare in the training, the best models [do not go above 11.2% of success](https://arxiv.org/html/2603.09678), against 100% in Python and JavaScript. That test uses exotic languages on purpose, so the effect in Types would be smaller, but the direction is clear: the more similar to TypeScript, the better.

Between programs, without a language model in the middle, the exchange uses the typed program in a binary format. Who receives it checks everything again.

### `raw x64` functions

The body is written in CPU instructions. The signature says in which registers the values enter and leave, and the compiler checks who calls it.

```ts
raw x64 function crc32cStep(crc: u32 in eax, byte: u8 in dl): u32 in eax
  uses cpu.sse42 {
  crc32 eax, dl
}
```

Between the two extremes are portable operations, such as `simd<f32, 8>`, which the compiler translates for each CPU.

### Discarded alternatives

- **Separate dry dialect:** it saves almost no tokens beyond the removal of the formatting and forces the model to learn another syntax.
- **Binary format as the language of the agent:** language models write text, and the person would lose the direct view of the program.

## Tools for agents

The greatest gain for an agent is not in writing fewer letters, but in reading less code and failing fewer times until it compiles.

| Command | What it does |
| --- | --- |
| `types check --json` | Each error brings a fixed code, place, cause and proposed correction as a ready edit |
| `types guide` | Manual of the installed version, with at most 8 thousand tokens, to fit in the context of the agent |
| `types test` | Reproducible tests: clock, chance and network only enter if declared in `uses` |

`types query` and `types edit`, which read and change a function by its name, exist only in 0.3. They did not meet the [goal of tokens](types-3.md#how-the-stage-closes) and leave in 0.4.0. A new form can come back in Types-6, if it meets it.

The code editor uses the same compiler, through `types lsp`. The goal is to answer within 100 ms after each key, in a project of 100 thousand lines.

Example of an error in JSON:

```json
{"code":"T0412","at":"primes.ty:12:3","error":"use_after_free",
 "value":"composite","freedAt":"primes.ty:11:3",
 "fix":{"safe":true,"move":{"line":11,"after":12}}}
```

### Test with agents

There are 100 tasks with hidden tests, solved in Types, TypeScript, Rust and C by three models of different makers. Types must solve more than each of the three, with a difference above the uncertainty of the measure, spend at most the tokens of TypeScript, have no memory or concurrency defect outside of `raw` and run in up to 1.2 times the time of C.

Types starts at a disadvantage, because the models were already trained in the other three. The complete rules were [fixed before the results](teste-de-agentes.md).

## Hardware, kernels and drivers

The project chooses a profile, and the profile defines what the language offers.

|  | `app` profile | `kernel` profile |
| --- | --- | --- |
| Operating system | Windows or Linux | None |
| Garbage collector | Yes | No; managed `new` does not compile |
| Memory | The three modes | `own`, `ref` and `raw` |
| Defects of the program | End the process | Do not compile; they must become a declared error |
| Ports, interrupts, control registers | No | Yes, with `uses` |

In the `kernel` profile, nothing happens hidden:

- **Allocation:** `alloc` always receives an allocator, which says if it can wait for memory.
- **Device registers:** `Mmio<T>` guarantees that each read and write happens, in the written order.
- **Costs:** `types build --costs` shows the allocations, checks and freeings inserted by the compiler.
- **Modules for Linux:** they enter through the C interface and use the atomics of the kernel itself, whose memory model is different from the one adopted by Types.

`uses` appears in the signature and goes up to who calls, like `throws`. The manifest of the project lists what is accepted, and the compiler refuses the rest. In a kernel, it is enough to allow everything in the manifest.

`uses` is a check at compile time, not an isolation. In a common system, who limits the access at run time is still Windows or Linux.

**Order of support:** x64 CPU first, then ARM64 CPU, on Linux and later on macOS ([Types-6a](plano.md#types-6a-arm64)), x64 kernel in a test virtual machine, GPU and, last, NPU. GPU and NPU depend on the interfaces of each maker, many of them closed, and an operating system of our own could not count on the existing drivers.

## C, standard library and packages

Types must live with the code that already exists, and C is the common language between systems, drivers and libraries.

- **Calling C:** `types bind file.h` generates the declarations. A C function is treated as `raw` until someone writes a safe layer over it.
- **Being called by C:** `export "C"` generates the function and the header.
- **Layout:** every `struct` has the same bytes as in C, on Linux and on Windows.

| Layer | Content | Requires |
| --- | --- | --- |
| `core` | Numbers, text, slices, results, atomics | Nothing; works in a kernel |
| `mem` | Allocators, `own`, lists and maps | An allocator |
| `std` | Files, network, processes, time, threads, JSON | Operating system |

Cryptography will not be written from zero: `std` uses C libraries already audited.

A package declares in the manifest everything that it uses. There are no installation scripts, the versions are fixed by hash, and an update that starts to require a new `uses` must be accepted by a person. The manager compares the signatures, including `throws` and `uses`, and refuses to publish a break as a compatible update.

### Migration from TypeScript

- `types import` converts a TS file and lists what has no equivalent, with the reason and the line.
- `types build --node` generates a native module for Node and the `.d.ts` file. So an existing project replaces one module at a time, without rewriting the rest.

## Compiler and runner

The first compiler, the seed, was written in x64 Assembly and only understands Types-0. It compiles the compiler written in Types, which then compiles itself until it generates two identical binaries. Both generate the ELF and PE formats directly, without an external assembler or linker.

The seed only runs on Linux and does not receive the new features. From Types-1 on, each version of the compiler is compiled by a previous one, which already knows the features that it uses. This chain starts at the seed and can be redone from zero.

Between the two systems, only the layer that talks to the system changes: direct calls to the kernel on Linux and `kernel32.dll` on Windows.

### Live runner

The runner uses the same code generator as the binary and runs the program in another process, never inside the compiler. So a program does not reach the memory of who runs it.

Today, each run generates the whole program. When the live replacement exists, a changed function will be the only one generated again.

This gives the experience of an interpreted language, without a virtual machine, and avoids two implementations with different behaviors. A real interpreter, step by step, can come later for debugging and for checking the generator.

### Performance goals

The comparison is the geometric mean of the time in a fixed collection of programs, against the same program in C with `clang -O2`.

| Stage | Goal against `clang -O2` | What enters |
| --- | --- | --- |
| POC | No goal; equal to `clang -O0`, program by program | Direct translation |
| [Types-4](plano.md#types-4-performance) | At most 1.2 times the time | Register allocation, expansion of functions, removal of proved checks |
| Version 1.0 | At most 1.1 times the time | Vectorization and loop optimization |

Types has a possible advantage over C: `own` and `ref` tell when two references do not point to the same memory. In C, the compiler only knows this for sure when someone writes `restrict`, which it does not check. If this advantage appears in practice, only the measurement will tell.

For the runner, the goal of version 1.0 is to run a changed function within 100 ms, in a project of 100 thousand lines.

In the POC, the time was about 1.85 times that of `clang -O2`, with five small programs. Writing an optimizer of our own up to 1.1 times is the greatest technical risk of the project. If the goal of 1.2 times is not reached, the alternative is to use LLVM only to generate final binaries. Its cost is high: two generators that must give the same result, and an enormous dependency that the rebuilding from the seed does not cover.

## What the POC showed

The POC used Types-0 and ended on December 24, 2026. The 32 checks passed on Linux, on Wine, on real Windows and on WSL: the runner and the binary gave the same results as C and TypeScript, the wrong programs were refused, and each allocation failure became a declared error, without forgotten memory. The numbers of each commit are in the [`historico` branch](../../../tree/historico).

Geometric mean of the time in the five calculation programs. Below 1, Types is faster:

| System | Against `clang -O0` | Against `clang -O2` | Against Node |
| --- | --- | --- | --- |
| Linux, compiler in Types | 0.79 | 1.85 | 0.59 |
| WSL, with the seed | 0.56 | 1.67 | 0.45 |
| Windows, with the seed | 0.63 | 1.83 | 0.63 |

What changed in the specification because of it:

| What was supposed | What was seen | Consequence |
| --- | --- | --- |
| Direct translation equals `clang -O0` in everything | Fibonacci took 1.12 times on WSL and 1.35 on Windows; the CRC32C in Assembly, 1.04 on Linux | The cost of calling functions enters Types-4 |
| The runner runs the instructions in its own memory | This would give the program access to the memory of the compiler | The runner always uses another process |
| Types-0 is enough to write the compiler | It was necessary to add arguments, files and processes | Input and output enter already in Types-1 |
| A subset without `struct` is comfortable | The compiler keeps everything in a `u64[]` array, with positions named by hand | Objects come before optimizations |
| The pilot with agents would fit in the POC | Types-0 has no text or objects; almost no common task fits in it. The pilot was not done | The pilot goes to the end of Types-3 |
| The live function replacement would come with the runner | Each run still generates the whole program | The replacement enters Types-4 |

## Rattle and nearby languages

[Rattle](https://github.com/anthropics/rattle) is from Anthropic, was [released in December 2026](https://thenewstack.io/anthropic-rattle-verified-language/) and solves another problem: proving mathematically that the code fulfills a contract. The site [rattle.page](https://rattle.page/) is documentation of the community.

|  | Rattle | Types (proposal) |
| --- | --- | --- |
| Syntax | Similar to Rust | Similar to TypeScript |
| Main guarantee | Formal proof down to the executable | Rules of the compiler, with an optional proof per function |
| Systems | Linux x64 | Windows and Linux x64 |
| Kernel, without an operating system | Open question | Planned profile |
| Live run | Not mentioned in the pages consulted | Runner, without function replacement for now |
| Situation | Research preview, without maintenance and not recommended for production | Pre-1.0: up to Types-3 it works, and the rest is in stages |

Rattle offers stronger guarantees than those of Types, at the cost of writing proofs. Types takes two ideas from it: contracts in the signature and functions that provably do not fail. It also shows the limit of the method: an agent can loosen the contract so that the code passes, so contracts need review.

Other references for agents:

- [Zero](https://github.com/vercel-labs/zerolang), from Vercel Labs: experimental, allows the agent to query and change the program as a graph, with fewer tokens.
- [ilo](https://docs.rs/crate/ilo/latest): extremely short syntax. It announces a third of the tokens of Python, based on a single example.
- [A Language for Agents](https://lucumr.pocoo.org/2026/2/9/a-language-for-agents.md), by Armin Ronacher: recommends familiar syntax, braces instead of indentation, explicit effects and typed errors. Types follows the four points.
