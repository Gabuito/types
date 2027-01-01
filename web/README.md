# The site of Types

<https://gabuito.github.io/types/>: the documentation, the paper, the roadmap and the timeline, and a compiler that checks, tests, runs and builds a program in Types without a server and without installing anything. It offers the same to an agent, as [WebMCP](https://developer.chrome.com/docs/ai/webmcp) tools and as text.

**The documents are not copies.** `build.ts` makes each page from the files of this repository, and the manual and the library from what the published `types guide` prints. It fails when a link between pages leads nowhere.

**The compiler is not another one.** It is the `types` for Linux of a published version, without a change, on an emulator of x86-64. So it follows the releases and not `main`, and it changes nothing in `compiler/`.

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
| `worker.ts` | What each command does, in a thread that the page can stop |
| `compiler.ts` | What the pages use of that thread |
| `folder.ts` | Reads the project of a folder: what it takes, what it skips, and what it says when it cannot |
| `compile.ts`, `playground.ts` | The pages Compile and Playground |
| `page.ts`, `docs.ts` | What every page has, and the search |
| `agent.ts` | The tools for an agent. All that depends on WebMCP is here |
| `site/site.ts`, `site/markdown.ts` | Make the pages: the list of documents is in `site.ts` |
| `site/history.ts` | The timeline, and where each stage of `docs/plano.md` is |
| `site/` | The home, the paper, the page for agents, the examples of the playground, the style, the fonts and the logo |
| `programs/` | Programs that only test the site |

## When a version is released

1. Add the version to `site/history.ts`. Without it, `build.ts` stops. Look also at the numbers of `site/home.html` and `site/paper.md`.
2. Build the site and run the test. A new version can use an instruction or a system call that the emulator does not know: the program then stops with a message, and never goes on with a wrong value.
3. Publish it: "Run workflow", in the "Page" workflow of the Actions tab, or `gh workflow run page.yml`.

`.github/workflows/page.yml` also publishes the site when `web/` or a document that it shows changes in `main`. It only builds and publishes: the test runs before, where the validation runs.

The site has 4 MB, and a first visit downloads about 0.2 MB, or 1 MB more where it compiles. GitHub Pages allows 1 GB and 100 GB a month.

The token in `site/site.ts` turns WebMCP on in Chrome, and ends on 25 May 2027. Until then, ask for another one in the [origin trial](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241), for `https://gabuito.github.io`, or take it out if the trial is over.

## Limits

- **Speed:** from 16 to 120 times slower than on Linux, in the programs of `tests/programs/`.
- **Running:** 10 seconds, 512 MB of heap, no arguments, no environment, no network and no threads. A process that the program makes runs to its end before the program goes on, so the times that `types test` shows are not real. What a program writes to files is lost at its end.
- **Stack overflow:** the page says that the whole stack was used. The message of Types, with the calls, depends on a signal that the emulator does not have.
- **Folders:** the page reads `types.json` and the `.ty` files, up to 8 MB, when the person opens the folder, and it cannot write to them. A test that reads another file of the project fails. Each command takes about a minute in a project of 2.5 MB, which are a hundred thousand lines.
- **Each test:** 10 seconds. All of them, with the compiler: 5 minutes.
