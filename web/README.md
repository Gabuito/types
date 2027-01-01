# Types in the browser

A page that checks, tests, formats, runs and compiles a program in Types, or the project of a folder, without a server and without installing anything. It offers the same to an agent in the browser, as [WebMCP](https://developer.chrome.com/docs/ai/webmcp) tools.

The compiler is not another one: it is the `types` for Linux of a published version, without a change, on an emulator of x86-64. So the page follows the releases and not `main`, and it changes nothing in `compiler/`.

```
node web/build.ts                # makes out/web/, with the latest release. It checks the published sum
node web/test.ts                 # compares it with the same `types` on Linux: about a minute
node web/test.ts --seconds 60    # the same, and runs the slow programs to the end: some minutes
```

To open it, serve `out/web/` with any server of static files: the browser refuses it from a folder.

| File | Content |
| --- | --- |
| `emulator.c` | The processor: the instructions that the compiler, the runtime and the programs use |
| `system.ts` | Linux: the memory, the files, all of them in a `Map`, the processes that `types test` makes, and the limits |
| `folder.ts` | Reads the project of a folder: what it takes, what it skips, and what it says when it cannot |
| `worker.ts` | What each button does, in a thread that the page can stop |
| `page.ts`, `index.html`, `style.css` | The page |
| `agent.ts` | The WebMCP tools. All that depends on that proposal is here |
| `programs/` | Programs that only test the page |

## When a version is released

A new version can use an instruction or a system call that the emulator does not know. The program then stops with a message and never goes on with a wrong value, so build the page with the new version and run the test before publishing it.

`.github/workflows/page.yml` publishes the page at <https://gabuito.github.io/types/>. It runs when `web/` changes in `main`, and after a release by hand: "Run workflow", in the "Page" workflow of the Actions tab, or `gh workflow run page.yml`. It only builds and publishes: the test runs before, where the validation runs.

The site has 1.1 MB, and a first visit downloads about 1 MB. GitHub Pages allows 1 GB and 100 GB a month.

## Limits

- **Speed:** from 16 to 120 times slower than on Linux, in the programs of `tests/programs/`.
- **Running:** 10 seconds, 512 MB of heap, an empty input, no arguments, no environment, no network and no threads. A process that the program makes runs to its end before the program goes on, so the times that `types test` shows are not real. What a program writes to files is lost at its end.
- **Stack overflow:** the page says that the whole stack was used. The message of Types, with the calls, depends on a signal that the emulator does not have.
- **Folders:** the page reads `types.json` and the `.ty` files, up to 8 MB, when the person opens the folder, and it cannot write to them. So Format is only for the program of the page, and a test that reads another file of the project fails. Each command takes about a minute in a project of 2.5 MB, which are a hundred thousand lines.
- **Each test:** 10 seconds. All of them, with the compiler: 5 minutes.
