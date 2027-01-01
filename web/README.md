# Types in the browser

A page that checks, formats, runs and compiles a program in Types, without a server and without installing anything. It offers the same to an agent in the browser, as [WebMCP](https://developer.chrome.com/docs/ai/webmcp) tools.

The compiler is not another one: it is the `types` for Linux of a published version, without a change, on an emulator of x86-64. So the page follows the releases and not `main`, and it changes nothing in `compiler/`.

```
node web/build.ts                # makes out/web/, with the latest release. It checks the published sum
node web/test.ts                 # compares it with the same `types` on Linux: about 40 seconds
node web/test.ts --seconds 60    # the same, and runs the slow programs to the end: some minutes
```

To open it, serve `out/web/` with any server of static files: the browser refuses it from a folder.

| File | Content |
| --- | --- |
| `emulator.c` | The processor: the instructions that the compiler, the runtime and the programs use |
| `system.ts` | Linux: the memory, the files, all of them in a `Map`, and the limits |
| `worker.ts` | What each button does, in a thread that the page can stop |
| `page.ts`, `index.html`, `style.css` | The page |
| `agent.ts` | The WebMCP tools. All that depends on that proposal is here |
| `programs/` | Programs that only test the page |

## When a version is released

A new version can use an instruction or a system call that the emulator does not know. The program then stops with a message and never goes on with a wrong value, so build the page with the new version and run the test before publishing it.

## Limits

- **Speed:** from 16 to 120 times slower than on Linux, in the programs of `tests/programs/`.
- **Running:** 10 seconds, 512 MB of heap, an empty input, no arguments, no environment, no network, no other processes and no threads. What a program writes to files is lost at its end.
- **Stack overflow:** the page says that the whole stack was used. The message of Types, with the calls, depends on a signal that the emulator does not have.
- **One file:** the page has no projects with several files yet.
