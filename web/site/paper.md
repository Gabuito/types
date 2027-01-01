# Types: a language that states what a program can do

*This paper describes version VERSION. It explains why Types exists, what it chose, what was measured and what is still missing.*

Types is a programming language with the syntax of TypeScript and a compiler that makes native programs for Linux and Windows. It starts from one idea: **what a function can do has to be in its signature, and the compiler has to check it**. This covers the types of the data, the errors that can leave the function, and everything that it touches outside of the program.

## The problem

A program is read many more times than it is written, and today it is also read and written by AI agents. Whoever changes a function, person or agent, needs to know three things that most languages do not say in the signature:

1. **What can go wrong.** In TypeScript, a function that throws looks the same as one that does not.
2. **What it touches.** Nothing says that a function of a library opens a file or a connection.
3. **Who owns the memory.** In C, this is in a comment, if it is anywhere.

The answer is then found by reading the body, and the body of everything that it calls. A mistake in this reading appears when the program runs, and not when it is written.

Types moves these answers to the signature, and keeps the syntax that so many people and models already know.

## The choices

### The syntax of TypeScript, with other rules

A program in Types looks like one in TypeScript, and an editor colors it as such. The rules are its own. There is no `any` and no `undefined`, nothing converts by itself, and integers have a size. TypeScript describes a program in JavaScript, and its types disappear when it runs. In Types, the types decide the memory and the instructions.

### One way for each action

The language avoids having two forms for the same thing. There is one kind of loop over an array, one way to compare, one style of formatting, and no class besides errors. A form that repeats another is not accepted, even if it is comfortable. There is less to learn and less to choose, and two programs that do the same look alike.

### Few new words

Besides the names of the types of numbers, the language adds six words to TypeScript: `throws`, `uses`, `own`, `ref`, `struct` and `raw`. The last one marks the code that the compiler cannot check, and `types audit` lists every place that has it, also in the library.

## Errors and effects

```ts
export function loadConfig(path: string): Config
  throws FileFailed | InvalidFormat
  uses fs.read {
```

- **Errors.** Every call that can throw has `try` in front of it. A `catch` has a `switch` with every error that can arrive, and the compiler refuses the one that is missing. When a function starts to throw another error, each place that has to handle it is pointed out.
- **Effects.** `uses` lists what the function touches: files, network, time, output, and others. A function without `uses` cannot touch anything, and neither can what it calls. The `types.json` of a project has the list for the whole program.
- **Defects.** An index outside of an array, or a sum that does not fit, is not an error to handle. It is a mistake in the program, which ends at once with a message and the functions that were being called.

Inside of a module, the compiler deduces the two lists. In what the module exports, they are written, because there they are the contract.

## Memory

| Mode | Who frees it | For what |
| --- | --- | --- |
| Managed | The collector | Text, arrays, objects and collections: the default |
| `own` | The compiler, at the end of the block | Large buffers of numbers, and open files |
| `raw` | Whoever wrote it | What the compiler cannot check, with the reason written next to it |

The collector marks what is in use and releases the rest, and does not move what is alive. A value with `own` has one owner: to use it after it was freed, or to free it twice, does not compile. `ref` lends a value, and in a `struct` the value is stored in place, without an allocation.

In a test that creates 10 GiB of garbage, the peak of memory stays within 64 MiB.

## A compiler that compiles itself

The compiler is written in Types. To not depend on another compiler, the chain starts in a small seed in Assembly:

1. The seed compiles the first compiler written in Types.
2. Each recorded link compiles the next one. There are four, and the repository has the commit and the sum of each.
3. The current compiler compiles itself, and then the result compiles it again. The two have to be identical, byte by byte.

Anyone can repeat this chain from the sources. The program goes from text to machine code without an assembler, a linker or a virtual machine: the output is an ELF or a PE file, ready to run. The [document of the compiler](../../compiler/README.md) describes its parts.

It compiles itself in 0.65 seconds.

### While a program runs

`types run --watch` watches the source. When a function changes, it compiles that function and replaces it in the program that is running, which keeps its state. In a program of a hundred thousand lines, the median time from the save to the new function is 32 ms.

## This site

The page that [compiles in the browser](https://gabuito.github.io/types/compile/) has no other compiler. It is the published `types` for Linux, without a change, on an emulator of x86-64 made for it in C and WebAssembly. In the 48 programs of its test, each command answers the same as on Linux, and each executable has the same bytes.

An agent needs only the address of the site: [it can read the documentation and compile a project](agents.md).

## Measurements

The 24 programs below exist in Types, in TypeScript and in C, with the same algorithm. Each one ran 30 rounds on the same Linux machine, and the table has the median, in milliseconds. The result of every run is compared with the expected one before its time counts.

| Against | Time of Types, geometric mean |
| --- | ---: |
| Node 22 | 0.36x |
| C, `clang -O0` | 0.80x |
| C, `clang -O2` | 1.54x |

| Program | Types | Node 22 | C, `-O0` | C, `-O2` | Against `-O2` |
| --- | ---: | ---: | ---: | ---: | ---: |
| binary-heap | 201.0 | 1,453.6 | 353.7 | 160.3 | 1.25x |
| bodies | 119.7 | 231.2 | 435.1 | 122.8 | 0.97x |
| bodies-struct | 129.8 | 261.2 | 546.0 | 119.3 | 1.09x |
| calculator | 118.9 | 304.4 | 117.7 | 96.2 | 1.24x |
| crc32c | 745.9 | 3,083.6 | 4,066.5 | 853.5 | 0.87x |
| crc32c-raw | 214.5 | 404.5 | 272.0 | 217.1 | 0.99x |
| csv-sum | 130.6 | 454.8 | 98.4 | 93.1 | 1.40x |
| fibonacci | 113.0 | 310.3 | 144.8 | 71.6 | 1.58x |
| graph-coloring | 310.1 | 1,055.3 | 213.0 | 117.8 | 2.63x |
| grep | 61.0 | 239.5 | 64.6 | 43.0 | 1.42x |
| json-reader | 417.7 | 458.7 | 295.0 | 220.8 | 1.89x |
| life | 182.6 | 440.2 | 253.6 | 130.4 | 1.40x |
| lzw | 642.8 | 1,463.1 | 299.7 | 205.6 | 3.13x |
| matmul | 25.4 | 131.4 | 80.0 | 22.5 | 1.13x |
| matmul-f32 | 560.5 | 3,080.4 | 2,165.4 | 252.6 | 2.22x |
| merge-sort | 224.3 | 528.0 | 225.7 | 121.8 | 1.84x |
| parser-tables | 393.7 | 1,026.6 | 170.6 | 122.2 | 3.22x |
| particles | 170.6 | 676.9 | 402.4 | 165.9 | 1.03x |
| primes | 142.6 | 251.6 | 219.0 | 143.8 | 0.99x |
| sat-solver | 1,072.4 | 1,814.5 | 832.5 | 552.3 | 1.94x |
| search-tree | 388.6 | 661.0 | 335.2 | 348.4 | 1.12x |
| spatial-index | 514.9 | 1,123.7 | 274.2 | 247.4 | 2.08x |
| text-columns | 40.5 | 156.7 | 27.5 | 18.7 | 2.17x |
| word-count | 186.8 | 684.0 | 133.9 | 81.8 | 2.28x |

The [whole record](https://github.com/Gabuito/types/blob/historico/commits/6d6c7a0ddc77744d8da5bde9f63be66326be491b/README.md) has the variation of each time and the version of each tool. It is in Portuguese.

In a test with eight programs, the dry form of the language, which `types pack` writes, has 21.6% fewer tokens than the normal one.

## Limits

Types is an early version, and until 1.0 a new one can break compatibility. This is what is missing or did not reach its goal.

### Goals not met yet

| What | Goal | Today |
| --- | ---: | ---: |
| Time against `clang -O2`, on average | 1.20x | 1.54x |
| The program furthest from it, `parser-tables` | | 3.22x |
| Time in which the compiler compiles itself, against 0.3.1 | 1.5x | 2.8x |
| Replacing a generic function or a global constant in a hundred thousand lines | 100 ms | 400 to 500 ms |

Two commands made for agents, `types query` and `types edit`, used more tokens than the goal and left the language in 0.4.0.

### What does not exist yet

- Threads, `async` and an HTTP server with many threads
- `https`, C libraries and packages
- Other processors besides x64, and macOS

These are in the [roadmap](../../docs/plano.md), and none has a date.

### What is not sure

- **`ref` has known holes.** There are four rare ways to change a value that was lent only for reading. They are in [issue 61](https://github.com/Gabuito/types/issues/61).
- **Windows.** The tests run on Wine and, before a version is published, on a virtual machine with Windows. Version 0.7.0 was not tested on a physical computer with Windows. The notes of the versions have the open reports.
- **The measurements** come from one Linux machine, and from programs written for this comparison. Measure your own program before you decide.
- **The seed** is where trust starts: it is Assembly, in the repository, for who wants to read it.

## Where to go from here

Write a program in the [playground](https://gabuito.github.io/types/playground/), or follow [Getting started](../../docs/getting-started.md). The exact rules are in the documents of each stage, from [Types-0](../../docs/types-0.md) on.
