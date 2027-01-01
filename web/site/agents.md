# For AI agents

An agent can learn Types and compile a project with only the address of this site, `https://gabuito.github.io/types/`. Nothing is installed, and the files of the project are not sent anywhere: the compiler runs inside of the page.

## Read the documentation

Every page of the documentation is also plain text, at the same address with `.md` in place of the last bar.

| What | Address |
| --- | --- |
| The list of pages | `https://gabuito.github.io/types/llms.txt` |
| The manual | `https://gabuito.github.io/types/docs/manual.md` |
| One module of the library | `https://gabuito.github.io/types/docs/std/json.md` |
| The manual and the library in one file | `https://gabuito.github.io/types/llms-full.txt` |

Read the manual before you write Types. The syntax is that of TypeScript, and the rules are not.

## Compile in a page

Every page of this site offers the same seven tools, in two ways.

**With WebMCP**, the browser shows the tools to its agent by itself. WebMCP is a proposal that Chrome is trying out, and there it is on for this site. Other browsers may not have it yet.

**With a script**, any agent that controls a browser can call them, in any browser:

```ts
await window.types.call("types_check", {
  files: {
    "types.json": '{ "name": "hello", "version": "0.1.0", "main": "src/main.ty", "effects": ["io.out"] }',
    "src/main.ty": 'export function main(): 0 uses io.out {\n  print("hello");\n  return 0;\n}\n',
  },
});
```

The answer is `{ ok, text }`, and `window.types.tools` has the name, the description and the parameters of each tool.

| Tool | What it does | Parameters |
| --- | --- | --- |
| `types_docs_search` | Looks for words in the documentation | `query` |
| `types_docs_read` | Gives a page, or one section of it | `page` |
| `types_check` | Lists the errors, with line and column | `source` or `files` |
| `types_test` | Runs the tests and lists the ones that failed | `source` or `files` |
| `types_format` | Gives a file back in the style of the language | `source` |
| `types_run` | Compiles and runs the program inside of the page | `source` or `files`, `input` |
| `types_build` | Makes the executable, and a link to download it | `source` or `files`, `target` |

- `source` is a program of a single file. `files` is a project: an object with the content of each file by its path, with the `types.json`.
- Without `source` and `files`, the tool uses what is open on the page: the folder in [Compile](https://gabuito.github.io/types/compile/), or the program in [Playground](https://gabuito.github.io/types/playground/).
- `target` is `linux-x64` or `windows-x64`. The answer has `download`, an address that only works inside of the same page, and the page shows the same link to the person.

## What does not work in the page

- A program that runs here is emulated, so its time says nothing about the real one. Build it to measure speed.
- It stops after 10 seconds, and it has no network, no threads and no access to files of the computer.
- The page does not install the compiler. In a terminal, [install it](https://gabuito.github.io/types/docs/getting-started/) and use `types check`, `types test` and `types build`.
