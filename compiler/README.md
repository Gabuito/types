# The compiler of Types

A complete compiler of [Types-3](../docs/types-3.md), with the parts of [Types-4](../docs/types-4.md) that it lists as ready, written in Types itself: the language, the commands and the `std` library of the version in [`version.json`](../version.json). To use the language, without building anything, start with the [README](../README.md#install). It generates the ELF and PE files directly, without an assembler or a linker, and compiles itself.

```
bash compiler/build.sh      # needs NASM and the Git history; generates build/linux-x64/types and build/windows-x64/types.exe
build/linux-x64/types run program.ty
build/linux-x64/types check program.ty --fix   # applies the corrections that are not only suggestions
compiler/test.sh            # its own tests, a few minutes
```

## How it is built

1. NASM assembles the seed, a compiler of [Types-0](../docs/types-0.md) in Assembly that only runs on Linux.
2. `chain.sh` redoes, from the first to the last, the compilers recorded in `chain.txt`: the seed compiles the first, and each one compiles the next. The SHA-256 of each binary has to be equal to the recorded one.
3. The last of the chain compiles `src/`.
4. The result compiles itself twice. If the two binaries are not identical, the build stops.
5. The last one generates the Windows binary, and `version.asm` puts in it the name, the version of `version.json` and the manifest.

This way everything is redone from zero, without depending on a ready binary. The code of each link comes from its commit, so the repository needs to have the complete history (`git fetch --unshallow`). The links already redone stay in `build/chain/`; `compiler/chain.sh --again` ignores what is there.

`src/` can only use features that the last link already compiles. To use a new feature in the compiler itself:

1. The feature enters `main` without `src/` using it.
2. Another change adds a line to `chain.txt`, with the commit that is in `main` and the SHA-256 of its `build/linux-x64/types`. From then on, `src/` can use it.

The lines of `chain.txt` never change or leave.

The compiler needs things from the system that no program can ask for, such as the real path of a file. For that it uses internal functions of the runtime (`runtime/system.inc`, a part that only the compiler carries), whose names start with `#`. They only exist for the library and with the option `--internal` of `build`, which only `build.sh` uses and which is not part of the language.

The seed only compiles the first link and does not receive new features. It also serves as a second opinion in the tests. It checks less than the compiler in Types: it accepts the mark `ref` in the call without verifying whether it is missing or extra. It does not know Types-1. The runtime that it puts in the programs is its own, in `seed/runtime/`, and does not change with the other.

## Parts

The compiler is a project, with `types.json` and one module per file of `src/`. `build.sh` copies both to `build/stages/compiler/`, puts there the version of `version.json` and adds `src/made.ty`, with what accompanies the generated programs, in the form of a string: the runtime, what `frames.ty` takes from it, `lib/`, `std/` and the manual. To check the compiler without building everything again: `types check --internal`, in that folder.

| File in `src/` | Content |
| --- | --- |
| `defs.ty` | Constants: types, symbols, nodes of the tree, registers and limits |
| `shapes.ty` | The data of the compiler, in interfaces and unions |
| `memory.ty` | Memory of the compiler and record of the error found |
| `recover.ty` | The list of errors: what only comes from another error is left out, and the reading starts again after each one |
| `repair.ty` | The corrections and suggestions |
| `lexer.ty` | Symbols; exact conversion from decimal to `f64` |
| `modules.ty` | What each file declares, imports and exports, and the names of each one |
| `parser.ty` | Tree of the program |
| `types.ty` | Types written in the program, which can be used before the declaration |
| `cases.ty` | Unions and types of texts |
| `check.ty` | Names, types and deduction of `throws` and `uses` |
| `collections.ty` | `Map` and `Set` |
| `errors.ty` | Errors with fields and the name of the `catch` |
| `facts.ty` | What is known of a value that can be `null` at each point of the program |
| `generic.ty` | Generic functions and the deduction of their types |
| `itself.ty` | The function with the name of a predefined one that calls itself on every path |
| `leaving.ty` | The messages and corrections of the forms that left in 0.3.0, such as `forEach` and `number` |
| `foreign.ty` | The messages and corrections of what only exists in TypeScript, such as `console.log`, `async` and `enum` |
| `lambda.ty` | Functions as values and the variables from outside that they use |
| `members.ty` | Fields, methods, `switch`, calls and the mark `ref` |
| `same.ty` | Errors of the same name, declared in different files |
| `compound.ty` | Types with parts: arrays, interfaces and `T \| null` |
| `flow.ty` | Ownership of memory, loans, paths without `return`, `try` and `catch` |
| `encode.ty`, `generate.ty`, `managed.ty`, `raw.ty` | Generation of the instructions; `managed.ty` takes care of text, objects and arrays |
| `optimize.ty`, `graph.ty`, `build.ty`, `improve.ty`, `ahead.ty`, `allot.ty`, `emit.ty` | The optimizer, [below](#the-optimizer): the order of the steps, the graph, from the tree to it, what it simplifies, the checks made before the loop, the registers and the instructions |
| `struct.ty`, `copies.ty`, `whole.ty` | `struct` and `[T; N]`: size and place of the fields, who would change a copy without meaning to, and the instructions for the values that take more than one register |
| `answer.ty` | The function that receives a place with `ref` only to answer |
| `exchange.ty` | The exchange `[a, b] = [b, a]`: when one place depends on the other, by the types |
| `copy.ty` | `copy`: what can be copied, with the path to what cannot, and the limit `Copyable` |
| `write.ty` | `fill` and `set` of `own T[]`, `ref T[]` and `[T; N]` |
| `image.ty` | ELF and PE formats |
| `symbols.ty` | What the debuggers and Windows read: names, frames, addresses that change, name and version |
| `format.ty` | `types format` and `types pack`: the only style |
| `guide.ty` | `types guide`: `guide.md`, whole, by section or by words, and what each module of `std` exports, taken from its own text |
| `load.ty` | The files of the program, from the main one |
| `main.ty` | Command, files and error messages |
| `project.ty` | `types.json` |
| `costs.ty` | `types build --costs`: what the generator puts in the code beyond what the program says |
| `audit.ty` | `types audit`: each `raw`, with the comment above it |
| `watch.ty`, `quick.ty`, `live.ty`, `digest.ty`, `attach.ty` | `types run --watch`, [below](#the-replacement-of-functions): the command, the reading of only what changed, the place of the new code, the comparison of two texts and the conversation with the program |
| `system.ty` | Real paths and content of folders, on each system |

| Other folders | Content |
| --- | --- |
| `runtime/` | What accompanies each program, in Assembly: memory, input, output, defects and, only for those that use them, arguments, files and execution |
| `lib/` | The part of the text methods and of the writing and reading of numbers that is written in Types itself. The compiler carries it along, reads only the declarations that the program can use (`askTokens`, in `members.ty`) and compiles only those that it uses |
| `guide.md` | The manual that `types guide` prints, for those who write in Types. Every example in it is tested |
| `std/` | The modules that a program imports, such as `std/fs`. They are inside the compiler, with the comments, which `types guide std/fs` shows, and only what the program uses goes into it. Those of `std/internal/` only serve the others: `system-` and `launch-` have one file for each system, with the same functions |
| `seed/` | The seed, with the same parts as `src/`. `names.inc` describes the functions of the system |

A `FileReader` or `FileWriter` is a common object, declared in `std/fs.ty`, and the `own` variable keeps its address. `free` calls `close_resource`, in the runtime, which closes it: for that reason every interface of these starts with two references and then the number of the file (`RESOURCE_HANDLE`). `#inside` and `#owned` go from one to the other and only exist in `std`. The methods, such as `write`, are functions of `std/fs.ty` with reserved names (`#writerWrite`).

`std/json` reads and writes through functions that the compiler makes for each type. `#read` and `#write`, in `std/json.ty`, have a part for each form of a type, with marks such as `#each` and `#field` in the place of what depends on it. `json.ty` copies the right part, replaces the marks, and the result follows the path of any function: there is no table of types in the program. To find the mark of a union at the end of the object without reading anything more than once, the first search notes where each object and array that it goes through ends, and the searches inside use those notes.

`std/process`, on Linux, puts an intermediate process between the calling program and what is run. It adopts the descendants that lose their parent (`PR_SET_CHILD_SUBREAPER`) and, if the time ends, stops them and ends them. On Windows, a job object does the same.

`types test` compiles a program that starts at `#start`, of `std/internal/test.ty`, and not at `main`. The compiler joins to it a module with the options of the command and copies what is inside `#tests` once for each test, and that of `#errors`, once for each error (`test.ty`). The program starts itself for each test, with another name, which carries the number of the test and its folder. The last defect is the last line of the error output, before those that say who called, and the last thing that a test writes when it ends is a mark drawn by the command: without it, the process ended before the test, and that is a failure even with the code 0. It is in the name of the process: it protects against an unexpected end, not against a test that wants to pass itself off as approved. If the command is ended by force, the system also ends the tests and everything that they started, but the folder of each one stays in the temporary folder, and on Windows the compiled program, `typ*.tmp`, also stays. In `build` and `run`, the tests are checked, but neither they nor what only they reach enters the binary.

A program of several files is analyzed as a single text, in which no name repeats. Before the analysis, each name declared or imported in a file gets a number of its own, and the symbols of that file start using it. The position of a symbol carries the number of the file, the line and the column. A program of a single file does not go through this.

Everything that the compiler knows about the program is in one object, `m`, of the interface `Compiler`, with arrays of symbols, names and types, the tree and the functions. `m`, the text and the generated code go from function to function, and the mark `ref` shows who changes them.

What the optimizer does not know how to do, the generator translates from the tree directly, without an intermediate representation, with six cares that do not exist in the seed:

- The most used variables stay in registers, and the operations on them are done in the register itself.
- Conditions at the beginning of a function that only compare parameters and already return, such as the base case of a recursion, run before the function reserves stack.
- There is no frame register. The size of the frame is only known at the end, so each function that has one is generated twice.
- A short `raw` function is copied in the place of the call, and its arguments go directly to the registers.
- The first value of a calculation waits in a register, and not on the stack, when what comes next does not call anything (`plain.ty`).
- A choice between two values that do not read memory, do not stop the program and cost little is made without a branch, with `cmov`. It applies to `c ? a : b` and to `if`/`else` that only assign to the same variable.

The value of a `struct` stays in the frame of the function, inside the array or inside the object, with the layout of C, and `| null` puts after it a word that says whether there is a value. For the generator, the value of an expression of this type is the address of the bytes, in `rax`, and those bytes do not change until the end of the statement: they are in a variable or in a region of the frame. Therefore:

- Reading a place of an array or object copies right away, and passing a variable or a value already copied to a function passes only the address.
- The caller says, in `r11`, where it wants the result, and it is never a place that someone can read before the end of the function.
- A new value is made directly in its place only if nothing in it can throw, call or read the old one (`isSafe`). If not, it is made apart and copied.
- `for...of` uses the element itself, without a copy, when nothing in the loop can change or move an element (`isQuiet`, in `plain.ty`).

A `ref` parameter of a number, `boolean`, `struct` or `[T; N]` receives the address of the place. A number variable that is in a register goes to the frame before the call and returns after it (`lendPlace` and `takeBack`, in `whole.ty`). Inside the function, a `ref x: u32` is treated as `x[0]` of a `[u32; 1]`.

`readonly Box` is another type, with a record of its own in `m.types`: the fields of `Box` in the same places, all `readonly`, each one with the type with which it is read (`viewOf` and `readAs`, in `compound.ty`). The generator does not know that it exists, and what the rest of the compiler does not know is refused instead of accepted. In a generic one, a field that the limit gives has the type that the limit says, also in the function made for a type in which it is another (`readByLimit`, in `members.ty`).

`f32` uses the registers of `f64`, with the 32-bit instructions. What is above those bits, in the register and in the variable, has no meaning and nobody reads it. `f32 | null` has the 32 bits of the number in 64, and `null` has all the 64 on.

### The optimizer

Each function goes to a graph in which every value is made only once (`graph.ty`), with blocks, loops and a variable for each part of the memory, which says on which write a read depends. What the graph does not have, such as a text put together, stays in it as a single instruction, `I_CODE`, made by the usual generator. A function that it cannot put in the graph, or with more than 60 thousand instructions, is generated without it.

The program cannot notice the difference, not even in a defect: the first one that happens, the position and the list of who called are the same.

- **Small functions** become part of their callers (`becomesPart`, in `build.ty`). The larger the number of loops around, the larger the function accepted. What goes in the place of a call has a size limit (`MOST_INSIDE`), and a program whose code has already gone over 64 KB plus 16 bytes per word of the text, without counting commas or the library, does not receive any more: without that, twenty functions that call the previous one twice did not fit. The graph keeps from which function each instruction came, and the lines of who called come from there.
- **Equal values** are made once on each path (`joinEqual`, in `improve.ty`). A check only leaves if an equal one has already passed before or if the comparisons up to there prove that it never fails.
- **What repeats in a loop** leaves it (`leaveLoops`) if it cannot stop the program.
- **The checks of a loop that counts** are made once before it (`ahead.ty`). The function is read again, with two copies of the loop: the fast one, without them, only runs if all would pass. If not, the other runs, which is the written one, and the defect happens in the right iteration.
- **The registers** (`allot.ty`) go first to the most used values, counting the loops. A value has a single place for its whole life.
- **What the collector does not see** stays alive by another path. An address in the middle of an object says of which object it is (`owner`, in the graph), which lives while the address is used and, in a call, until it returns. In `std` and in `system.ty`, where an address can be only a number, the object of each variable also stays in the frame until the function ends (`shelter`, in `build.ty`).

With `--costs`, the generator notes each allocation, copy, check and release at the moment in which it writes the instruction (`noteCost`, in `costs.ty`), so the list is of the code that exists, and not of a forecast. What belongs to the library counts in the place where the program calls it. In the graph, each instruction says whether it belongs to the copy of the loop that makes all the checks (`isAside`), and the check that only exists there comes out as `before the loop`.

The lists of the graph serve all the functions, one after the other: making them again cost more than their work. `--internal-plain` turns the optimizer off and `--internal-did` writes what it did. Both are only for the tests.

The command `run` generates the same bytes that `build` would write and runs them as another process, which inherits the input, the outputs and the environment. The whole program is generated each time.

### The replacement of functions

With `run --watch`, the program is another: every call of a declared function goes through a jump of 32 bytes, which reads its address in a table, and no function of the program is expanded into another. The functions that a change replaces come out in a unit: the code, its constants, the list for `called by` and a whole new table. Replacing is writing a single address, that of the table, and for that reason all change together.

- **All the calls of a single text:** whoever has already started stays in the old code, which never leaves the memory. The jump reads the table at each call, so the next one is already of the new text.
- **The program is what loads**, in a thread that only does that (`runtime/live.inc`), and for that reason it can be waiting for the input or in a loop. The compiler sends the unit through a sealed memory file, on Linux, or through a file that only the user opens, on Windows. The thread checks that nobody else can write to it, puts each part already with its permission, and answers which of the replaced functions are running.
- **A unit stays after everything that already exists**, in the same place of the memory and of the code array of the compiler, so that the distances already written stay right. The space is 1 GB on Linux and 512 MB on Windows. When it ends, the message says to start again. `--internal-small` leaves only 1 MB (18 on Windows), so that the test reaches its end.

There are two paths, with the same answer:

- **The whole one** (`version`, in `watch.ty`) analyzes the project again and compares the digest of each function, type and constant with that of the program that is running (`digest.ty`). The digest has no positions, so that one more line does not change what comes after it. Numbers that the program keeps, such as those of the errors, stay the same (`keepNumbers`).
- **The fast one** (`goOn`, with `quick.ty`) only reads again the saved files. If the symbols that changed are all inside bodies of common functions, only those are analyzed, generated and put in `m`, which stays from one change to the next. That is equivalent to checking the whole program, because the rest only depends on the signature of a function, with the errors and effects that the compiler finds, and it is checked. When in doubt, with a generic one, a constant, an error or a different signature, the whole path counts, which is also the one that writes every error message. In a project of 100 thousand lines, on Linux, the fast one takes 32 ms in the median, with the wait of 20 ms, and the whole one, from 0.4 to 0.5 s.

`check.ty`, `lambda.ty` and `flow.ty` start at `m.changed` when it exists, instead of at the first function.

## The executable

The compiler writes the whole file, without a linker. In memory, in the order of the addresses:

| Part | In PE | Permission | Content |
| --- | --- | --- | --- |
| Constants of the runtime | `.idata` | read | Imports, texts and tables of the runtime, and what the program tells it, such as the address of `main` |
| Data | `.data` | read and write | 128 KB that start at zero and do not take up room in the file |
| Code | `.text` | read and execute | The parts of the runtime and the functions of the program |
| Constants of the program | `.rdata` | read | Text literals, global constants, functions used as a value, the numbers of the errors and the table of powers |
| Only on Windows | `.pdata`, `.xdata`, `.reloc` and `.rsrc` | read | How to go back through the stack, the addresses that change with that of the program and, in a project, the name and the version |

After that come, without going to memory, the names and the sizes of the functions and, on Linux, how to go back through the stack (`.symtab` and `.eh_frame`).

Nothing can be changed and executed. The code has no constants inside. The runtime reaches its data and constants by fixed distances, in `runtime/layout.inc`.

The runtime is divided into parts (`PART_...`), and a program only carries those that it uses. Each one always stays in the same place: the space of the missing ones in the middle is filled with `int3`, and the missing ones at the end take nothing. On Windows, the macro `SYSTEM` records each call to the system, and the compiler imports only the functions that the present parts call. A program that only writes imports six, three of them so that a stack overflow is reported. Whoever uses `runProgram`, such as the compiler, imports all of them, because it hands them to the program that it runs.

In the header of the PE, the sizes, the version of the linker, which is that of the compiler, and the checksum are true. The date stays at zero, which means "no date", so that the same source always generates the same bytes. In a project, the name and the version that Windows shows are those of `types.json`. `build.sh` replaces those of `types.exe` with more complete ones, with a manifest (`version.asm`).

Windows puts the program at a random address, of 64 bits. The code only uses distances. The only addresses kept are those that the constants have of each other: `putAddress` notes each one, and `.reloc` has the list of them.

**Symbols and frames** (`symbols.ty`). A debugger needs the name of each function and to know, at any of its instructions, where the return address is. The frame of a function of Types does not change after its beginning, so little data is enough: where the frame is taken, where the registers are saved and where it is given back. On Windows, a function with a frame of several pages looks at them one by one before taking the whole frame, because `.xdata` cannot describe an `rsp` that depends on how many pages are missing.

The routines of the runtime are in Assembly and use `push`. `frames.ty`, which `build.sh` runs, reads the nasm listing, follows each routine through all the branches and takes from there what is on the stack at each instruction. If two paths reach the same place with different stacks, or if a routine does not give back the one that it received, the build stops. Whoever writes in the runtime follows three rules:

- A routine that aligns `rsp` first saves, in `rbp` or `rbx`, where it was.
- One that ends the process starts with `ENDING`, which puts in `rbp` the place of the last call of the program, and ends with `call quit`.
- After a call that does not return, there is still an instruction of the same routine (`ud2` or `int3`): Windows looks for the function by the return address.

On Windows, each piece of the runtime with the stack in one shape is an entry of `.pdata` linked to a single one, without a frame. Without that link, the system would take a jump from one piece to another for the end of the function. The names of the routines start with `runtime.`, and what a debugger shows of the registers holds for the functions of the program: inside the runtime, what is guaranteed is the way back. The saved `xmm` are not described.

<a id="memória-gerenciada"></a>

## Managed memory

The collector is in `runtime/heap.inc`, and the rest of what only the programs with text, objects or arrays that grow use, in `runtime/text.inc`. The other programs do not carry this part. There are five more that also only go with those that use them: the collection that is asked for or before a long wait (`wait.inc`), the numbers of `memoryStats` (`stats.inc`), the copy of `copy` (`graph.inc`), the hash function (`hash.inc`), with `Map` and `Set`, and the table of powers of ten (`powers.inc`), with the writing and the reading of `f64`.

The tasks are in three places. `std/thread.ty` has the rules of who opens, waits and ends; `std/internal/thread-linux.ty` and `-windows.ty`, what is asked of the system (`futex`, `WaitOnAddress`, cores and priority); and `runtime/thread.inc`, another part that only goes with who uses it, what cannot be written in Types: to start a thread, its stack and its area, and what several areas have in common. A `Shared` or an `Atomic` is a small object in each area (`HP_SHARES`), which points to a block with a count. That of a frozen area keeps a whole area: when it collects, each thread marks which ones it still reaches (`share_mark`) and lets go of the others (`share_sweep`); the last one frees everything. Outside of this part, the runtime only looks at `D_THREADED`, which becomes 1 at the first thread: until then there is no lock and no atomic operation. A `Mutex` or a `Channel` is a handle of the same kind, which leads to a block with its words (`PACK_CONTROL`): the lock, and the area or the list of values, each in a block of its own. In `lock`, the thread changes to the area of the `Mutex` (`area_change`), and what goes in and out is copied with the lock still held. If what came in leads to a `Mutex` or a `Channel`, the area is collected before the lock is let go (`area_settle`), because it could lead to itself. Who lets the last handle go frees the area and the values, also those with an owner. The refusals (`T0323`, `T0324`, `T0325` and `T0515`) are in `src/thread.ty`, and who can wait (`T0514`, and `waits` in `types signatures`) in `src/waits.ty`: a function of `std` that waits says it with `#waits()`, and `test/waiting.ts` fails if one forgets it or if an operation is in no list of it. With `--debug-alloc`, each collection checks that no reference leaves its area, and what was let go is covered with `0xdd`. The words `async`, `await` and `Promise` are read in `src/async.ty`, and `src/waits.ty` also checks each `async` function (`T0512` to `T0514`), once all the calls are known. An `async` function is compiled as a common one.

**Cancellation has no error and no hidden result.** `#tryRun`, which runs each task and each body, leaves a mark in the stack, and `#end()` goes back to the last one, as `longjmp` does: nothing of the functions after the mark runs again, so no `catch` does. What has an owner in them is in a list of the thread (`TH_OWNS`): `alloc` and `#hold` put it there, `free` and `#release` take it out, and `#end()` frees what came after the mark. Without a mark, the list does not exist. A function of `std` that has something to undo, such as `scope`, `region` or `serve`, calls what it received with `#tryRun`, which then returns `ENDED`, undoes it, and calls `#end()` again, for what is around it. A task and the body of a `scope` have two words, if they were cancelled and which one is around them, and `TH_CONTEXT` leads to the last. This part of the runtime, with the memory of packs and what one thread at a time uses, is in `runtime/task.inc`: a server without threads has it, and not `thread.inc`. Who waits first says where (`#publish`), and then looks at those words; who cancels changes the word, and then looks at where the other one waits (`awaken`, in `std/thread.ty`), so one of the two always sees the other. What wakes it is the word that it waits for, or, in a wait of the system, a bell (`std/internal/stop-linux.ty` and `-windows.ty`): an `eventfd`, or a socket connected to itself. On Windows, the reading of the input ends by `CancelSynchronousIo`. A program without `std/thread` has nothing of this: `src/load.ty` gives it `std/internal/waits-alone.ty` in the place of `waits-task.ty`, and `#waits()` does nothing. A contained defect goes the same way, after its message: the context says that it contains (`std/internal/contains.ty`), and the exit code stays in `TH_FAILED` for who called `#tryRun`. Before it, `letHeldGo` marks the `Mutex` that the task holds as broken and lets it go.

**An `async` task is a stack of its own in the same thread.** `await f()` is the call `f()`: what waits inside it, in `std`, gives the turn to the next task (`std/internal/loop.ty`), so no function is cut into pieces and no promise exists. `runtime/async.inc` makes the stacks and changes between them, and goes only with who uses them. Each one has a state as that of a thread, and while it runs the register that leads to the state leads to its own, so the rest of the runtime does not know of it. The exceptions are the collector, which also looks at the stacks of those that do not run, and the check of the end of the stack. The stack of the body is that of the thread. One that waits is in up to two places: the list of the times, and that of the address of a number, as of a `Channel` or a `join`, which is of the whole process (the lot), because another thread can change it. For sockets and programs there is one wait for all (`std/internal/gate-linux.ty`, with `epoll`, and `gate-windows.ty`, with `WSAPoll`). When nobody can go on, the thread waits for the first of these. A call that can wait, without `await`, first looks if there is such a task in the thread, and then it is `D0011` (`refuseHeld`, in `src/generate.ty`): only programs with an `async` `scope` have this check.

**An `async` answer of `serve` is such a task.** `src/check.ty` changes `serve` and `simulate` for two other functions of `std/http.ty` when what they receive is `async` (`asyncTwin`). The server is the body, in the stack of the thread: it reads, starts one task for each request and writes what each one gave. To know what each answer keeps, `#measure()` is a collection that visits in another order (`runtime/keeps.inc`): first what the server reaches, by its part of the stack, and then the stacks of each answer, adding the size of each object that nobody had reached. `TH_ANSWER` says of which answer a stack is, and a task has that of who started it. With `answerMemoryLimit`, `HP_MEASURE` is the point of the allocation at which the runtime asks for this, where it already stops to take another block, so an allocation costs nothing more. Who decides is `std/http.ty` (`chooses`), called by `gc_relief`, in the middle of an allocation: nothing there asks for memory. The one that was chosen ends in the same call, with the turns only among its own tasks (`endFiber`, in `std/internal/loop.ty`). The marking itself is in `runtime/mark.inc`, included twice, so the common collection does not count anything.

The lines `called by`, after a defect or a `memory exhausted`, come from `runtime/calls.inc`. The compiler puts in each executable a list of the functions, with the address, the size of the frame, the position of the name, the name and the calls written in it (`placeFrames`). The frame of a function does not change in size after its beginning, so the way back is exact, without supposing anything about the content of the stack. Each call takes about four bytes: the distance from the return address to the previous one, that of the line and the column. `markCall` notes it right after generating the instruction, without putting any. Only what is written in the program enters: a call inside `std` does not enter, nor does a text joined with `+`, which also uses the runtime.

The stack overflow is in `runtime/overflow.inc`, and uses the same list. Inside the runtime or the system, the place of the last call counts, which each entry of the runtime saves with a single instruction: in `TH_CALLER`, in the state of the thread, and on Windows in `ArbitraryUserPointer`, which the system leaves to the program. On Linux, the signal is handled on a separate stack; on Windows, `SetThreadStackGuarantee` reserves 64 KiB for the warning, because without it the system ends the program without warning when less is left than it needs. Wine does not honor this reservation: there, a function with a large frame can end without the message, and `overflow.ts` counts those cases as not covered. They are checked on real Windows. With several threads, `D_CALLER` and the separate stack will have to belong to each one.

- **One area per thread.** All the state of the thread stays in a record: that of the collector (`HP_...`) and, before it, that of the error on its way to a `catch`, that of who called and that of `alloc` (`TH_...`). The thread finds it by the standard means of the system: on Linux, thread variables of the executable, right before where `fs` points; on Windows, a place of `TlsAlloc`. Both also serve with a C library in the same process. On Linux, `D_TLS` = 1 warns that `fs` belongs to it; without that, the runtime makes the block of the thread. A collection only looks at the stack, the registers and the area of the thread itself.
- **Mark and release, without moving.** Blocks of 64 KB have objects of a single size and a bitmap. The stack is read in a conservative way: a word equal to the address of an object keeps it alive. Inside the objects, the references are known.
- **Mark stack of fixed size.** If it fills up, the collector goes again through what it has already marked, until nothing is missing.
- **Addresses outside the area,** such as the text literals, are not followed or marked.
- **Texts of one byte** stay in a table outside the area (`D_BYTES`), and taking them from another text does not allocate anything.
- **`text += x`,** in a local variable that no literal uses, writes at the end of the text itself while there is room. The text that is growing keeps, in the header, how much fits in it, and only this variable has it. Every read that would give it another name becomes the node `E_KEPT` (in `settle`, `lambda.ty`), which erases this mark: from then on it does not change, and the next `+=` makes another one. A field and a captured variable always copy.

What changes and belongs to the whole process, and not to an area, will need a lock or an atomic operation when there are threads:

| In `runtime/layout.inc` | What it is |
| --- | --- |
| `D_OUTLEN`, `D_OUTBUF` | Accumulated output |
| `D_INBUF`, `D_INPOS`, `D_INEND` | Input read and not used yet |
| `D_HELD`, `D_MOST` | The memory asked from the system by all the areas and by `alloc`, already with atomic operations, and how much there can be |
| `D_LIVE`, `D_PEAK`, `D_COUNT`, `D_FAILAT` | Count of `--debug-alloc` |
| `D_SECRET` | Secret of the hash function, drawn at the first use |

`D_TLS`, `D_ENV` and `D_ARGS` are written once, before `main`.

<a id="limites"></a>

## Limits

A valid program that goes over one of these limits is refused with the code 3, or 104 in `run`, with a message that says which one it was. It is never compiled wrong because of that.

| Limit | Value |
| --- | --- |
| Size of the file | 4 MB |
| Distinct names in the program | about 32 thousand |
| Error types, with the two predefined ones | 63 |
| Type parameters for errors in a function, and also for effects | 32 |
| `own` variables per function, with the parameters | 64 |
| Distinct interfaces and array types | about 16 thousand |
| Text templates inside text templates | 64 |
| Significant digits in a number | 40 |
| Levels of nesting of blocks and expressions | 2,000 |
| Operations or members in sequence in the same expression, as in `a + b + c` or `a.b.c` | 6,000 |
| Size of a function and intermediate results of an expression | proportional to the tables of `defs.ty`: 65 thousand branches and 8 thousand values |

On Windows, `runProgram`, which `run` uses, writes the program to a temporary file, in the folder given by the variable `TMP`. The system loads it like any program, and the file is deleted when the program ends. The first run of a new file is slow on Windows, and `run` pays that time every time; `build` only pays it the first time.

Until 0.2.0, the program did not go through a file: another process received the image through shared memory, copied it and ran it. That path left, together with the use that it made of a field of `STARTUPINFO` that the documentation of Windows says to leave empty. On a computer with a test version of Windows 11, the system crashed three times while a process of Types was ending (`MEMORY_MANAGEMENT`, `0x3453`). The cause was not proven. The runtime no longer runs any code that did not come from a file.

If the process that called `runProgram` is ended by force, the program ends together. In that case, on Windows, the temporary file can stay in the folder.

## Tests

| File in `test/` | What it checks |
| --- | --- |
| `rejected.ts` | The code, the exact position and the message of each compile error, and the place that `related` points to. Of the seed, only the code and the position. Where there is a `fix`, it applies it and demands that the program passes; if it leads to another error in a caller, the case says which. `rejected.txt` has the cases of Types-0, `rejected-1.txt`, those of Types-1, `rejected-2.txt`, those of Types-2, `rejected-3.txt`, those of Types-3, and `rejected-4.txt`, those of Types-4 |
| `programs.ts` | Programs written for difficult cases, the limits above and the uses of the command. Those of Types-1 to Types-4, in `programs-1.txt` to `programs-4.txt`, also run with a collection at each allocation |
| `fuzz.ts` | Random programs: the output, the code, the position of the defect and the memory count have to be those that the test calculated on its own |
| `fuzz-managed.ts` | Random programs with texts, arrays, objects, `null`, unions, functions as values, generics, `Map`, `Set`, global constants with arrays and errors with fields: the output has to be the one that the test calculated, with and without a collection at each allocation |
| `structs.ts` | `struct`, `[T; N]`, `ref`, `fill`, `set` and `own` arrays of them: the place of each field of random types against clang, and random programs that copy, pass and return values while the arrays and objects that they came from change, against the same programs in JavaScript with each copy made by hand |
| `exchanges.ts` | Random exchanges between variables, fields and elements that can have two names, against the same line in JavaScript: those that the model of the rule refuses are refused, at the right position, and the others leave everything equal. `--rule` removes a part of the rule, to prove that the test finds it |
| `readonly.ts` | `readonly` objects: random programs that read, take apart, build, copy and pass on what came from a `readonly Box` and change everything that the types allow. The object never changes, each value is the same as in JavaScript, and the line that tries what is forbidden is refused. `--rule` breaks a rule of the model, and `--rule todas`, one at a time |
| `undo.ts` | The `catch` that undoes: the value of each variable, field and element after the error goes through it, in random generic functions, against the same program in JavaScript |
| `called.ts` | Who called, after a defect: random programs, with recursion, literals, stored functions, generic ones, `sort`, caught errors and stack overflow, in two modules. The test runs each one on its own, with its own stack, and the whole error output is that one. `--broken` breaks that stack, to prove that the test notices |
| `graphs.ts` | `copy` of random graphs, with links and cycles: the copy has the same shape, does not share anything with the original and does not change it. Also with a collection at each allocation, with little memory and with a list of millions of objects |
| `growth.ts` | The work of the compiler on programs of different sizes, counted in instructions: with four times the text, about four times the work, and not sixteen. Also with deeper and deeper parentheses |
| `floats.ts` | `f32` against the `float` of clang: operations, comparisons, conversions, writing and reading as text, on one million values drawn by the bits and close to the limits |
| `methods.ts` | Each method that the language offers, alone in a program, with `.` and with `?.`, also on a `null` value |
| `compatible.ts` | Redoes 0.1.0, 0.2.1, 0.3.0, 0.3.1, 0.4.0, 0.5.0, 0.5.1, 0.5.2, 0.5.3 and 0.6.0 and checks that everything that each one accepts is still accepted, with the same result, except the breaks declared in [`types-2.md`](../docs/types-2.md) and [`types-3.md`](../docs/types-3.md#16-compatibility). Before, `convert.ts` moves each program to the forms of 0.3.0, with the corrections of the compiler itself. The allowed refusals are in the file, one by one. If 0.1.0 or 0.2.1 stops with `D0002` in a calculation inside a `wrap`, which is no longer checked, that of today can go on and have no end (`past.ts`). Both run with up to 2 GiB |
| `wrap.ts` | `wrap<T>` with calculations inside, drawn at random and compared with a separate calculation, of integers without a limit. What is still checked inside it stops with the right defect |
| `format.ts` | `types format` and `types pack`, with the texts of the other tests, those of the compiler and those of the library, also with random spaces and comments: only the space and the final comma change, formatting again does not change anything, and the binary is the same |
| `optimized.ts` | What the generator makes faster against 0.3.0, which does not: choices without a branch, values that wait in registers, accesses that only the condition allows and texts that grow while other names keep what they were. The output, the defect and the position have to be equal. With `--plain`, it compares the compiler with itself without the optimizer, also the list of who called, and counts in how many programs each optimization happened |
| `loops.ts` | The checks made before the loop: random functions with loops that count, with indexes and calculations close to the limits, each one with up to 40 arguments. With and without the optimizer, the output, the defect and the list of who called have to be equal |
| `places.ts` | Each optimization in each place that changes: variables, fields of a `struct`, elements of `[T; N]` and of arrays, fields of objects, `ref`, variables that a function took and `own` memory, inside and outside loops, with calls and changes between one read and another. Three in ten programs only have calculations right at the limit of what a condition guarantees, each one in its own function. Compares like `loops.ts` |
| `bounds.ts` | The index and the size that a `D0001` shows: in each type of array and in `string`, with each type of index, when reading, writing, lending and exchanging, in loops and when the array changes size in the middle of the statement. The test calculates both numbers by itself, and the whole output is the same with and without the optimizer. It does not draw anything |
| `visit.ts` | What `map`, `filter`, `find`, `findIndex`, `some`, `every`, `reduce` and `sort` do when the function adds, removes or replaces elements of the array: 60 thousand random cases against the methods of JavaScript, with the defect `D0010` where the norm says to stop. `--count 1000000` and `--only sort` make the millions of criterion 9 of 0.6.0, and `--old` passes the same cases through an earlier compiler |
| `math.ts` | The bits of `Math.exp`, `log`, `sin`, `cos` and `pow`, in `f64` and `f32`, against `math-reference.ts`, which calculates with integers of the needed size and has nothing in common with `lib/math.ty`: the table of special values, the published hard cases, exact results and ties, with each step alone, 100 thousand random arguments of each type and the sum of a fixed list of one million, equal on all the systems. It also checks the tables of `lib/tables.ty` |
| `math-bounds.ts` | Measures the real error of each step of `Math` against the limit that the proofs of `compiler/math/` give it, in the hard cases and in random draws, with each step alone: publishes the largest ratio, counts how many arguments each step decided and shows that, without its limit, the first step gives wrong results. Runs by hand, when the code or the tables change |
| `math-speed.ts` | The time of each function of `Math` against that of the C library of the system. Only measures, by hand, with the machine free |
| `limits.ts` | What a comparison after a conversion guarantees: all the pairs of integer types, comparisons, limits of the two types and calculations, in the same type and in the other, with the values close to each limit, with and without the optimizer. It does not draw anything. Only on Linux |
| `unused.ts` | Adds unused declarations, such as a union of types that already exist, to the programs of the other tests and to random programs: the answer of the compiler has to be the same. The random ones try to change what came from a read-only parameter, through unions, objects and arrays. The accepted ones run, and the parameter has to come out equal |
| `fuzz-passing.ts` | Random programs with errors and effects that pass from one function to another, also inside interfaces, arrays and `Map`, and with functions handed later to a ready object: the program has to be accepted with exactly those that the test calculated and refused without one of them |
| `walk.ts` | Programs run one instruction at a time, in gdb (`walk.py`) and on Windows, with `RtlVirtualUnwind` (`walk.c`): at each place, also in the runtime, the way back has to be the one that the calls left, and the registers, those that the caller had. It checks the names, that the functions cover all the code and that no address was left out of `.reloc`. A frame wrong on purpose has to be noticed. With `--save`, it leaves the programs ready for another Windows |
| `images.ts` | Reads the executables of both systems, and `types.exe`: each field of the header, the permissions, the checksum, the version, the imported functions, which have to be exactly those that the code calls, and that the texts of the runtime and of the program are not in the code. A constant used in many places goes only once to the file |
| `mutate.ts` | Broken programs: the compiler has to answer, without crashing or hanging, also after each `fix` is applied. In those of Types-0, with the same position, the same code and the same error name of the seed, except where it refuses the syntax or the code uses a word that Types-1 reserved (the names that it already brings ready, such as `args`, are replaced before by one that nobody knows, and also the name of a function used without a call, which is a value since Types-2 and which `rejected-2.txt` checks in each position); the test shows how many there were, by reason. In those of Types-1 and Types-2, a program that is still accepted runs and has to end well |
| `numbers.ts` | The writing and the reading of more than 500 thousand `f64` numbers, compared with those of Node |
| `collector.ts` | The collector in programs of Types: more than 10 GiB of garbage in cycles, with a peak of up to 64 MiB, a list of 10 million objects and an array of 10 million `f64` |
| `heap.ts` | The collector alone: four areas in four threads of the system, with one million collections in each one, first without the C library and then together with it |
| `host.ts` | Arguments, files, error output and execution of another program |
| `modules.ts` | Programs of several files and `types.json`, from `modules.txt`: the output, or the code, the position, the message, the other positions and the correction. Also the links of the system, the same bytes in another folder and files broken at random |
| `split.ts` | A thousand programs, also those that use `std`, divided at random into up to eight modules: the same output, the same defects and the same signatures as the single file. A thousand wrong programs: the same error at the same place |
| `own.ts` | The model of the rule of `own` in branches, loops and `try`, and of `T0420`, written from the document: 100 thousand random programs, which the compiler accepts and refuses like the model. The model runs the accepted ones through all the short paths, and a part of them runs for real. `--broken` checks that it reports each rule broken on purpose |
| `std.ts` | `std/fs`, `std/time`, `std/random` and `std/env` against what Node sees on the disk. On Linux, with `strace`, each call to the system fails, one at a time: no file stays open, and no write failure is lost |
| `memory.ts` | `std/memory` and the memory that goes back to the system: a peak of 300 MiB followed by `collectMemory`, by each long wait and by a server without requests, with `processBytes` below 32 MiB. The limit of the container: on Linux, with fake groups of both versions and with a real one; on Windows, with a job, which Wine does not keep |
| `threads.ts` | The hundred races of `races.txt`, taken from known defects in C, and none compiles. The cases of `threads.txt`: each refusal of the tasks with its position, and what the accepted ones write, in the two generators. `--collect` collects at each allocation |
| `cancel.ts` | Each kind of wait, cancelled before and while it waits; programs that `run` started and that have to end; waits without the event that wakes them, with no more open files allowed; and random scopes of `cancel.ty`, also with defects that they contain, with common and with `async` tasks: no value is lost and no memory is left |
| `turns.ts` | `async` tasks: a model of the `lock` of two threads, one of them with up to three tasks, in all the orders, which always ends, and does not with each of six mistakes put in it; and random scopes, in which the order of the effects has to be that of a model that changes tasks only at the `await`s |
| `contain.ts` | Each kind of defect, overflow and missing memory, in tasks and in answers of `serve`, with a limit of memory, which Wine does not keep: who goes on, what it answers, the broken locks, `repair` with no memory left, and the server that ends after 10 seconds without one. Also `whole.ty`: each operation of an array, a `Map` or a `Set` happened or did not, wherever the stack or the memory ends; `answers.ty`: what each answer keeps, with `answerMemoryLimit` and with no memory left, when the one that keeps the most ends; `edges.ty`: the same for what `std/thread` does, whose own locks are never left held; `scarce.ty`: what a task returns or throws, a `region`, a `Mutex` and a failed `repair`, with no memory for their own steps; `ended.ty`: scopes that ended do not make the process grow; and `together.ty`: stacks that end at the same moment |
| `defects.ts` | Apart, because it takes minutes: a million answers that end by a defect, in four threads, and the memory after them |
| `areas.ts` | Random programs with tasks, `region`, `Shared`, `copy` and collections in the middle, against a model of the rules: the compiler accepts and refuses the same ones, and the debug version checks the areas at each collection. The norm asks for a million: `--count 1000000 --every 50`, about 2 hours |
| `scope.ts` | Each option of `scope`, asked of the system while the tasks run: how many threads, cores, priority and stack. `--speed` measures the sum with 1 and with 4 threads, and asks for 3 times |
| `inside.ts` | `openInside`: each line of the tables of the norm, links, pipes and devices. On Linux, with `strace`, nothing from outside is opened for reading. A copy of `std/internal` that stops at each point receives each swap for certain (`inside-stops.ty`). Then, two processes swap a folder and the file for links to the outside during one million calls: no content from outside is returned. Wine answers where a file is by the name, and not by the open file; there, the random swaps are only counted |
| `json.ts` | `std/json`: the 318 texts of JSONTestSuite against Node, limits, levels, where and why each text is refused, and random types and texts, also broken, against a checking reader written from the document. Texts made to be expensive, with the time and the memory. `json-speed.ts`, apart, measures the time against Node |
| `net.ts` | `std/net` against servers and clients of Node: round trip, time limits, each reason of failure and what is left open. On Linux, also the name lookup on a DNS server of its own, with false, cut and missing answers, and each call to the system that fails, with `strace` |
| `http.ts` | `std/http`: more than 300 requests written from the RFCs and other random ones, against a model written from the document (`http-model.ts`), in `simulate` and in `serve`, whole, byte by byte and cut. The time limits, the full memory, `stop`, Ctrl+C, the files and links of `fileResponse`, with `--async`, all of it with `async` answers; and the client against right and wrong responses |
| `mounts.ts` | `fileResponse` and `openInside` on Linux: they only return a file that is reached from the folder, through the folders that contain it. Mounts, also one that hides the file, another root, a closed folder, names that are not common, without `/proc`, and a file replaced by `rename` 200 thousand times during the calls |
| `process.ts` | `std/process`: arguments, input, limits, and the end of all the descendants, also of those that left the group and the session, of those that create the next one and end without stopping, and of a tree that grows up to the limit of processes. The same check with `strace` |
| `tests.ts` | `types test` and `std/test`: what is reported of each type of failure, also of a process that ends before the test, the end of everything if the command is ended by a signal, the order of each seed, the limit of `--jobs`, the folders of their own, the binary equal with and without tests, and `assertEqual` with 400 pairs of random values against a comparator written from the document |
| `costs.ts` | `types build --costs`: the exact list of the programs of `costs.txt`, for both systems. In those of `programs*.txt`, with and without the optimizer, where the program stops with a defect there is the check, and whoever uses memory with an owner has the allocation |
| `watch.ts` | `types run --watch`: each line of the table of the norm, with the program in a loop without calls or waiting for the input; a thousand random changes, in which each call checks that it ran a single text, from beginning to end, and the next one, the new one; the end of the space, of the code and of the functions, in which the program goes on with the code that it already had; and the views of the memory and the file of the code, in which the test tries to write (`watch.c`, which `--probe` receives already compiled on real Windows). With `--speed`, only on Linux, a hundred changes in a project of 100 thousand lines, with a median of up to 100 ms. On real Windows, also a hundred writes that replace the file with another, which the command cannot get in the way of |
| `audit.ts` | `types audit`, also of the whole `std`, in which each `raw { }` has to have the reason. What `std` cannot do is checked in copies of the compiler with its text changed. On Linux, `readText` of 100 MB uses up to 1.1 times the size |
| `outside.ts` | What the compiler does not choose: names of files and texts of the program that command the terminal or change the order of what it shows go out with an escape, in the messages, in `types audit` and in `types test`; a file above the limit is refused without being read; and types that each cite the one before twice do not double the time with each one |
| `alone.ts` | Each function of `std` called in a program that does nothing else: the runtime goes to the executable in parts, and here a missing one shows up |
| `errors.ts` | Programs broken at random, with common mistakes or any replacement, against the last published version: the answer is the same, with the same whole text, and only what `differences.ts` lists differs, with the part of the norm that says to change. The list goes back to zero when the reference moves to the next version. Two mistakes in different functions both appear. Each correction, alone, eliminates its error, and `check --fix` leaves fewer errors and no correction, or does not touch the file. The output counts each difference. Only on Linux |
| `mistakes.ts` | A hundred programs with one mistake each, in `mistakes.txt`, written before the corrections, those of `mistakes-std.txt`, with names of `std`, and those of `mistakes-ts.txt`, the 62 common forms of TypeScript measured in 0.5.1 and eight more, with the whole message: a single error, at the marked place, with the correction, the suggestion or none, as the case says. Once applied, the program writes what is expected |
| `fix.ts` | `check --fix` on files and projects, from `fix.txt`: how each file ends up, what is left and what cannot be touched |
| `lent.ts` | What a call lends with `ref`: the same call to a common function, to the same generic function with the type written and with it deduced, and to the common one kept as one that receives more arguments. The four are refused with the same error at the same place, or do the same. Only on Linux |
| `cut.ts` | Programs cut at any point or without a piece, as while someone writes them, and those of `mistakes-ts.txt` after each word or sign: `check`, also with `--fix`, answers without crashing. Only on Linux |
| `repairs.ts` | `check --fix` on right programs, broken with the mistakes that have a correction: what compiles at the end gives the same result as the original, or, if the mistake already made another calculation of it, as the last published version, nothing disappears, and no syntax error appears. Names of fields and of functions repeat, and a second error in the same statement cannot hide one that the correction brings. `--compiler FILE` checks that it reports an old version. Only on Linux |
| `forms.ts` | Where the correction, or the suggestion, puts `try` and the conversion between integers in 133 forms of expression, from `forms.txt`. Only on Linux |
| `words.ts` | Each word that the compiler knows, with arguments that are not its own, in 50 thousand forms: accepts or refuses, without crashing. And the number of each constant that is a word is its place in the list. Only on Linux |
| `overflow.ts` | The stack overflow: the message, the function and the position, in each way of calling |
| `passages.ts` | Each way of going through a function, crossed with errors, effects and read-only parameters, in one file and in two: what handles is accepted, and what forgets, refused |
| `docs.ts` | The examples of `docs/types-2.md` and `docs/types-3.md`, taken from the documents themselves: the programs are compiled and run, and the declarations of `std` are compared with those of `types guide` |
| `examples.ts` | The projects of `examples/`: the tests of each one, and a conversation with the finished program |
| `async.ts` | Random functions, common and `async`, which call each other, `std` and the values of functions, with `await` where it has to be and where it does not: a model of the rules says which lines are wrong, and the compiler has to say the same. The right ones write the same as without `async`, `await` and `Promise`. With each rule of the model broken on purpose, the test notices. Two thousand programs damaged at random are answered without a defect |
| `names.ts` | Programs with names replaced by `raw`, `own`, `ref`, `throws`, `uses`, `async`, `await`, `Promise` and by the predefined ones, such as `print`, in one file and in two: the same output and the same memory |
| `pages.ts` | The [README](../README.md) and [Getting started with Types](../docs/getting-started.md): each file that they show, in the style of `types format`, each command with the output that the page says, and the links |
| `guide.ts` | Each example of `guide.md`: what it writes, each refusal that it cites, the project of two files, the signatures that `types guide std/...` shows against what the module exports, and the size of the text in tokens |
| `collections.ts` | One million random sequences of operations on `Map` and `Set`, also during the `for`, with the same result as in Node |
| `library.ts` | Each function of `lib/` that the compiler calls on its own, alone in a program: if the compiler stops reading it, the compilation breaks. A new function without a case is a failure. Then, a program declares each name that the library uses, and nothing changes |
| `hash.ts` | The hash function with the 64 vectors published by the authors of SipHash, and the secret drawn once per process |
| `collisions.ts` | One million keys made to collide in a table without a secret: up to 2 times the time of one million random keys |
| `grammars.ts` | The table generator of `tests/programs/parser-tables` on 400 random grammars: states and conflicts compared with those of the canonical LR(1) table, and sentences, with the algorithm of Earley and with a precedence parser written by hand |
| `generics.ts` | 100 generic functions, in `generics.txt`: up to 3% of difference in the number of instructions of the version written by hand. Only on Linux |

All except `rejected.ts`, `mutate.ts`, `cut.ts`, `lent.ts`, `errors.ts`, `forms.ts`, `repairs.ts`, `words.ts`, `collector.ts`, `generics.ts`, `compatible.ts`, `loops.ts`, `places.ts`, `limits.ts`, `bounds.ts` and `optimized.ts` accept `--wine` to test the compiler and the binaries of Windows. With Node on real Windows, `programs.ts`, `fuzz.ts` and `host.ts` use `types.exe` without needing an option. In `host.ts`, a check that the disk does not allow fails, unless with `--partial`. `--work FOLDER` chooses where they write; without it, it is the temporary folder of the system. `programs.ts --seed` and `rejected.ts build/seed/types0` test the seed. `--collect`, in `std.ts`, `http.ts`, `net.ts`, `json.ts`, `structs.ts` and `collections.ts`, collects the garbage at each allocation of the test program. A count or seed that is not an integer is refused, because the test would pass without checking anything. A program killed by a signal or stopped by the time limit fails, even if both sides of a comparison end that way. The exception is the programs broken on purpose, which may not end: `mutate.ts` counts those that go over the time limit.
