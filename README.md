# <img src="web/site/logo.svg" width="96" height="96" align="center" alt="The logo of Types"> Types

A language with the syntax of TypeScript that compiles to a native program, with no virtual machine and nothing to install next to it. It is made for AI agents and people to write the same code: before anything runs, the compiler says which errors each function can throw and what it uses from the system.

The current version is [0.7.0](docs/versoes/0.7.0.md), for Linux and Windows on x64. **It is still an early version:** until 1.0, a new version can break compatibility, and its notes say what to change.

**If you use an older version, update** and compile your programs again. The security advisories say when each one matters:

- From 0.5.0 to 0.5.2, on every system, a call to a generic function could lend by `ref` the element of an array that grows, and then write to memory of another value; and a function kept as one that takes more arguments lost what it changed through `ref` to a number ([notes of 0.5.3](docs/versoes/0.5.3.md)).
- From 0.3.0 to 0.4.1, on Linux, `run`, of `std/process`, and `types test` could wait forever after the time limit and leave processes alive ([advisory of 0.5.0](https://github.com/Gabuito/types/security/advisories/GHSA-jmmp-hchv-r8r2), [advisory of 0.4.1](https://github.com/Gabuito/types/security/advisories/GHSA-8jrv-45q7-65jm)).
- In 0.3.0, on Linux, `fileResponse` could return a file from outside of its folder ([advisory](https://github.com/Gabuito/types/security/advisories/GHSA-7fwg-9j6h-hcqh)).

The repository is in English first. Each stage also has a summary in Portuguese, such as [that of Types-4](docs/resumo-types-4.md), and the comments in the code are still in Portuguese.

`age.ty`:

```ts
class BadAge extends Error {
  readonly text: string;
}

function parseAge(text: string): u8 throws BadAge {
  const age = parse<u8>(text);
  if (age === null) throw new BadAge({ text });
  return age;
}

export function main(): 0 | 1 uses io.out {
  try {
    print(try parseAge("42"));
    print(try parseAge("300"));
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "BadAge":
        print(`not an age: ${e.text}`);
        return 1;
    }
  }
}
```

```console
$ types run age.ty
42
not an age: 300
```

Without the `try`, the `case` or the `uses io.out`, the program does not compile, and the message says what is missing.

## Install

The compiler is a single file. Download the one for your system from the [latest release](https://github.com/Gabuito/types/releases/latest), check it against `SHA256SUMS` and put it in a folder of your `PATH`, with the name `types`.

On Linux and WSL:

```sh
version=0.7.0   # the one on that page
curl -LO "https://github.com/Gabuito/types/releases/download/v$version/types-$version-linux-x64"
curl -LO "https://github.com/Gabuito/types/releases/download/v$version/SHA256SUMS"
sha256sum --ignore-missing -c SHA256SUMS
mkdir -p ~/.local/bin
install -m 755 "types-$version-linux-x64" ~/.local/bin/types
```

On Windows, the file ends in `-windows-x64.exe`. It has no digital signature, so the system can warn you when you open it. Before you use it, read [what is known about Windows](#windows).

The next step is [Getting started with Types](docs/getting-started.md), from the first program to a project with tests and an HTTP server.

## Commands

| Command | What it does |
| --- | --- |
| `types check program.ty` | Shows all errors at once. With `--fix`, applies the safe corrections |
| `types run program.ty` | Compiles and runs. With `--watch`, each time you save, it replaces the functions whose body changed, without stopping the program |
| `types build program.ty -o program` | Makes the executable. With `--target windows-x64` or `linux-x64`, also the one for the other system. With `--costs` in place of `-o`, it builds nothing and lists each allocation, copy, check and release that is left after the optimizer |
| `types test` | Runs the tests written next to the code, and shows what failed |
| `types format` | Puts the code in the only style |
| `types signatures program.ty` | Shows the errors and effects of each function |
| `types audit program.ty` | Lists each piece of `raw` code, of the program and of the library modules it uses, with the reason written above it |
| `types guide` | Prints the manual of the language. `types guide Numbers` shows one section, and `types guide std/fs`, one module of the library |

Without a file, `check`, `run`, `build`, `test` and the others use the project of the current folder, described in `types.json`.

## For an AI agent

`types guide` is the [manual](https://github.com/Gabuito/types/blob/v0.7.0/compiler/guide.md) that an agent reads before it writes a program: short, with every example tested. It comes inside the compiler, so it always matches the version that is installed. `types help` lists its sections, and `types guide` with the title of one, an error code or other words shows only that part, which takes fewer tokens than reading it whole. With `--json`, the answers of `check`, `build`, `test` and `signatures` come in a form for machines, and an error carries its correction when there is only one.

## What exists and what is missing

| Works in 0.7.0 | Still a [plan](docs/plano.md) |
| --- | --- |
| Strong types, with no automatic conversion and no `any` | `unknown` at the border of the program, and `any` only when it runs live |
| Errors and effects that are declared and checked | Proofs that the code follows a contract |
| Objects, arrays, `Map`, `Set`, unions, generics and functions as values | `simd` |
| Data stored by value (`struct`), full copies (`copy`), and `readonly` that protects everything an object reaches | Pointers in the `raw` of a program, and the use of C libraries |
| Garbage collection, with memory, files and connections of a single owner (`own`) where you want control | Threads, `async`, TLS and packages |
| Modules, tests, JSON, files, processes, network and HTTP. `openInside` opens a file from a path that came from outside, and never leaves the folder you give | The server with many threads, of the [HTTP milestone](docs/marco-http.md) |
| An HTTP/1.1 server with one thread | Kernels and drivers without an operating system, and GPU |
| Functions replaced in a running program (`types run --watch`) | |
| Linux and Windows on x64 | |

The known limits are in the notes of [0.7.0](docs/versoes/0.7.0.md#known-limits), [0.6.0](docs/versoes/0.6.0.md#known-limits) and [0.5.0](docs/versoes/0.5.0.md#known-limits), and what is open is in the [issues](https://github.com/Gabuito/types/issues).

## Performance

In 24 comparison programs, on Linux, 0.7.0 takes on average 0.36 times the time of Node 22 and 0.80 times that of C without optimization (`clang -O0`). **Against optimized C (`clang -O2`), it loses:** 1.5 times the time on average, and 3.2 times in the worst program. An empty program, which only measures how fast each one starts, is in the record but not in these numbers. The commit of the release generates the same bytes for them. These are geometric means, from the median of 30 rounds of each program on a cloud machine, in the [record of the last commit measured before it](https://github.com/Gabuito/types/blob/historico/commits/6d6c7a0ddc77744d8da5bde9f63be66326be491b/README.md). The measurements of each commit of `main` are in [Results and performance](../../tree/historico). Both records are in Portuguese.

## Windows

- **0.7.0 was not tested on a real computer with Windows.** It passed the 92 checks in Wine. The [page of the release](https://github.com/Gabuito/types/releases/tag/v0.7.0) *(in Portuguese)* says what ran in a virtual machine with Windows.
- **In Wine, a swap can deceive `openInside` and `fileResponse`.** If someone replaces a folder with a link and undoes it during the call, they can return a file from outside. In the tests on Linux and in the virtual machine with Windows, this did not happen in a million calls of `openInside`.
- **Blue screens with no proven cause.** A real computer, with a test version of Windows 11, had three of them while it ran `types run` about 190 times in a row, with 0.2.0 and development versions. [What is known](docs/versoes/0.5.0.md#what-is-not-known-yet).

## Documentation

| To | Read |
| --- | --- |
| Try it without installing | The [site](https://gabuito.github.io/types/): the documents with a search, a playground, and the compiler inside of the browser |
| Learn | [Getting started with Types](docs/getting-started.md) and the [manual](https://github.com/Gabuito/types/blob/v0.7.0/compiler/guide.md) |
| See a whole project | [An MCP server](examples/mcp-notes/README.md) that lets an agent read the notes of a folder |
| Move from one version to another | The notes of [0.7.0](docs/versoes/0.7.0.md), [0.6.0](docs/versoes/0.6.0.md), [0.5.3](docs/versoes/0.5.3.md), [0.5.2](docs/versoes/0.5.2.md), [0.5.1](docs/versoes/0.5.1.md), [0.5.0](docs/versoes/0.5.0.md), [0.4.1](docs/versoes/0.4.1.md), [0.4.0](docs/versoes/0.4.0.md), [0.3.1](docs/versoes/0.3.1.md), [0.3.0](docs/versoes/0.3.0.md), [0.2.1](docs/versoes/0.2.1.md), [0.2.0](docs/versoes/0.2.0.md) and [0.1.0](docs/versoes/0.1.0.md) |
| Check an exact rule | [Types-0](docs/types-0.md), [Types-1](docs/types-1.md), [Types-2](docs/types-2.md) and [Types-3](docs/types-3.md): each one adds to the one before. The four, with the parts of [Types-4](docs/types-4.md) and [Types-5](docs/types-5.md) that they list as being in the compiler, are the language of today |
| See where the language is going | The [specification](docs/especificacao.md) of the whole language and the [plan](docs/plano.md) in stages |
| Know how it will be judged | The [test with agents](docs/teste-de-agentes.md) against TypeScript, Rust and C, and the [milestone of the HTTP server](docs/marco-http.md), with the [measurements so far](http/README.md) |
| Work on the compiler | [How it is built and tested](compiler/README.md), and the [contract](docs/contrato.md) of folders, validation and versions |

The compiler is written in Types and compiles itself. To build it from the source, with the same bytes, see [how it is built](compiler/README.md#how-it-is-built).

## License and security

[Apache 2.0 with the LLVM exception](LICENSE) (`Apache-2.0 WITH LLVM-exception`). A program made with Types does not have to carry the license of Types. Copyright 2026 The Types Authors. Some parts come from third parties, with their [credits](THIRD-PARTY.md).

To report a security problem in private, see [SECURITY.md](SECURITY.md).
