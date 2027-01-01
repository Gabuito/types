# Contract between the compiler and the tests

The language, the commands, the exit codes and the messages of the compiler are in [`types-0.md`](types-0.md), which is the norm. This document is about the folders, the comparator, the validation and the versions.

## Folders

| Path | Content |
| --- | --- |
| `compiler/build.sh` | Builds the compiler. It runs on Linux and must generate the same bytes every time |
| `compiler/src/` | The compiler, in Types itself, only with features that the last link of the chain already compiles |
| `compiler/chain.txt`, `compiler/chain.sh` | The chain of versions of the compiler, with the commit and the SHA-256 of each one, and the command that redoes it from the seed |
| `compiler/seed/` | The seed in Assembly, which compiles the first version of the chain from zero |
| `compiler/runtime/` | What accompanies each generated program |
| `compiler/test.sh` | Tests of the compiler itself. It receives the seed of the random draw and exits with 1 if something fails |
| `build/linux-x64/types`, `build/windows-x64/types.exe` | What `build.sh` generates. The validation tests and the release publishes these same files |
| `tests/programs/NAME/` | Program in Types (`main.ty`), references (`ref.c`, `ref.ts`) and expected result (`test.json`) |
| `tests/rejected/NAME/` | Program that the compiler must refuse (`bad.ty`) and its correct version (`good.ty`) |
| `examples/NAME/` | Example project, with its own tests. `compiler/test/examples.ts` runs them and talks to the finished program |
| `web/` | The site, with the published `types` inside of the browser, and its own test. [`web/README.md`](../web/README.md) explains it. It is not part of the validation |
| `tests/required.json` | What already passed on each system and cannot stop passing |
| `tools/` | Comparator, report and their tests |

## Running

Everything runs on the host of the session, which is Linux. The only tests on the infrastructure of GitHub are those of [Windows on GitHub](#windows-on-github), and they do not replace any of these.

```
tools/setup-host.sh                                      # once per host
bash compiler/build.sh
node tools/compare.ts --program fibonacci --no-benchmark # fast, during the work
node tools/compare.ts --wine --program fibonacci         # the Windows binary, on Wine
node tools/validate.ts                                   # everything, before merging a PR
```

The comparator writes `out/results.json` and `out/summary.md`, and exits with 1 if something blocks.

## What is checked

| Check | Passes if |
| --- | --- |
| `NAME/build` | The binary gives the expected output and code, byte by byte, in all the cases |
| `NAME/run` | `types run` gives the same result |
| `NAME/memory` | With `--debug-alloc`, it ends with `live=0` in every exit that is not a defect |
| `NAME/alloc-failure` | Each `alloc`, when it fails, leads to the code `outOfMemoryExit`, without interruption and with `live=0` |
| `NAME/gc-stress` | With `TYPES_GC_STRESS=1`, which makes a collection at each allocation, the output is the same. Only in the programs with `collects` in `test.json`: `all` for all the cases, or `small` without the first one, too large for this |
| `rejected/NAME` | `check` points only to the error marked with `//~`, on the same line; `build` refuses without writing a file; `run` exits with 103; `good.ty` is accepted |

The references in C (`-O0` and `-O2`) and in TypeScript go through the same cases. If one of them differs, the validation is rejected. On Wine only the C versions run, because Node would be the same as on Linux.

## Possible situations

- **Passed:** it ran and gave the right result.
- **Failed:** it ran and gave something else. It always blocks.
- **Did not run:** there is no compiler, or it answered "not implemented yet" (3 in `check` and `build`, 104 in `run`). It never counts as approved, nor as a correct refusal.

When a check passes for the first time, the comparator asks to include it in `tests/required.json` in the same PR. From then on, if it fails or does not run, the validation is rejected. The list `windows-x64` applies to Windows and to Wine, and `linux-x64` also applies to WSL.

## Validation

`node tools/validate.ts` requires that everything is in a commit and, in this order:

1. checks the types and the tests of the tools, and builds the compiler twice, requiring identical bytes;
2. runs `compiler/test.sh`, with programs drawn from the hash of the commit. In the damaged programs of Types-0, the answer must be equal to that of the seed, with three exceptions, explained in [`compiler/README.md`](../compiler/README.md) and counted in the output: syntax that it does not know, words reserved after it and names of functions used as a value, which are replaced by an unknown name before the comparison;
3. compares on Linux and then on Wine, with 30 rounds of measurement;
4. writes the result in `commits/COMMIT/` in the [`historico`](../../../tree/historico) branch, approved or not.

The result is **Rejected** (`Reprovado`), **Can merge, with Types pending** (`Pode juntar, com a Types pendente`), when nothing failed but some check did not run, counting the tests of the compiler on another computer, or **Approved** (`Aprovado`), when all passed.

A PR only enters `main` if its last commit is not rejected and the branch contains the current `main`. After merging, run the command again on `main`: as the files are the same, it reuses the result and updates the history and the charts.

## Real Windows and WSL

The host has neither of them, so they are tested on a real computer, with the binaries that the validation already tested in `build/`:

1. On the host, `node tools/kit.ts FOLDER` assembles a folder with the compiler, the tests, the references in C already compiled, the comparator in JavaScript and the tests of the compiler itself that work outside of the host. A check that the disk or the system there does not allow appears as "did not run", with the reason. On the host, it is mandatory.
2. There, with Node 20.11 or newer and nothing else, `node tools/compare.js --rounds 30`. Everything is written inside the folder. WSL is recognized by itself, and the result warns when the folder is on a Windows disk, which makes the start of the programs slower.
3. On the host, `node tools/record.ts results.json` adds the result to the record of the commit.

The record refuses a compiler different from the validated one and any path of the machine. "Windows", "WSL" and "Windows (Wine)" always appear separately.

## Who merges a PR

Each thread merges its own PR when the validation of the last commit is not rejected.

**A PR that only changes `web/` does not need the validation.** It needs these three, all of them passing on its last commit:

```
npx tsc --noEmit
node web/build.ts
node web/test.ts
```

Any file outside of `web/`, even a document, asks for the whole validation again.

These changes need the agreement of the coordinator of the project before:

- changing guarantees, scope or goals of the language;
- removing or loosening a test, an expected result, an item of `tests/required.json` or the comparator.

## Windows on GitHub

Linux and Wine are tested on the host of the session, never on GitHub. The exception is what that host cannot test: a real Windows. The workflow [`windows.yml`](../.github/workflows/windows.yml) runs there, on a virtual machine of GitHub, only when somebody asks for it, never on a push nor on a PR:

```
gh api -X POST repos/Gabuito/types/actions/workflows/windows.yml/dispatches -f ref=BRANCH -f 'inputs[sha256]=SHA256'
```

- **What is tested.** The SHA-256 is that of the `types.exe` that the host of the session generated and validated. The workflow builds the compiler of the same commit and stops if its sum is another one, so the tested file is the same, byte by byte. That first job runs on Linux, but it tests nothing there.
- **What runs.** The groups of [`tools/lib/windows.ts`](../tools/lib/windows.ts), each one on its own machine: the comparison without measures, the tests of the compiler that the kit runs, the ones that the kit leaves out, and the stack, walked one instruction at a time. A test that fails rejects the pass.
- **Name.** The results are of "Windows (virtual machine of GitHub)", never of a physical computer. Times from there are not a measure of performance.
- **The logs are public.** Of a failure, only the names of the test and of its cases appear. `inputs[details]=true` writes the rest, and is only for a failure that is known not to be exploitable in a published version.
- **Permissions.** The workflow only reads the repository and has no secret. The actions it uses are only those of GitHub, fixed by commit.

## Performance and limits of Wine

The performance regressions appear in the result and in the report, and do not reject. The limits are 3% in instructions, 10% in the size of the binary and 25% in the time relative to C `-O0`, which has more noise. An increase of time above the limit, but inside the dispersion of the measures, appears as "inconclusive by noise": the program is measured again once and, if the increase repeats, it becomes a regression. Times are only compared with those of the same processor and system, even if the last measure is of another one. If there is none, the report says "time not compared: processor without a previous measure", and never that there was no regression. Size and instructions are compared with any of them. Everything is also compared with the last released version, so that a slow worsening appears; the times, only if it was measured on the same processor.

`compile-100k` is the compiler itself: it builds a generated program of 100 modules and almost 100 thousand lines. Its time, memory and instructions are those of the compiler, and it has no reference in C, so only the instructions and the size are compared.

**Wine is not Windows.** It runs the same PE binary, but with another implementation of `kernel32.dll`. That is why the results appear as "Windows (Wine)".

## Versions

Until the stable 1.0.0, SemVer applies: `0.MINOR.PATCH`, with pre-releases such as `1.0.0-rc.1`. After it, the technical version is a CalVer in the format `YYYY.M.PATCH`, such as `2027.3.0`. The commercial name, such as "Types 2", only serves for publicity and points to a CalVer version.

CalVer does not say if there was a break of compatibility. That is why the version is in `version.json`, which also accompanies the files of each release, with the commit of origin:

| Field | Content |
| --- | --- |
| `version` | The technical version |
| `compatibleSince` | The oldest version whose programs this one still accepts and runs equally, without change |
| `breaking` | What broke in relation to the previous version and what to do in each case. Empty when nothing broke |
| `security` | Only in a patch that breaks compatibility: what the previous versions accepted and could damage memory |
| `name` | The commercial name, or `null` |

A program made for version X works in version Y when X is not later than Y nor earlier than the `compatibleSince` of Y.

A patch never breaks compatibility, with one exception: it can refuse a program that the norm of the version it corrects already refused, if accepting it could damage memory. Then `security` says, in `version.json`, what was accepted, `compatibleSince` is the patch itself, and `breaking` says what is refused now and what to write instead. That patch brings no other change of the language, and a security advisory is published together with it.

`tools/release.ts` refuses a `version.json` that does not follow these rules.

## Releasing a version

1. In a PR, change the file `version.json` and write the notes in `docs/versoes/VERSION.md`: what is new and the known limits. Validate and merge. The result of the validation is added at the end of the notes.
2. In the commit of the version, run `node tools/validate.ts` and `node tools/release.ts`. The files are left in `out/release/`. The same `types.exe` must also pass on [Windows on GitHub](#windows-on-github).
3. Publish with `node tools/release.ts --publish`, on a computer whose `gh` can create releases. The cloud sessions cannot. The alternative is to create the release on the page of GitHub, with the files and the text of `notes.md`.
4. Add the version to the site of `web/`, test it and publish it, as [`web/README.md`](../web/README.md) says.

A version only of corrections can come out of a line of its own, from the tag of the previous version, without taking what `main` already has of the next one. The corrections reach `main` by a PR of the same line. The commit of the version must be contained in `main`, have the complete validation approved in itself and descend from the previous version.

The command refuses a commit that does not fulfill this or a binary different from what was tested, and generates the SHA-256 sums. A final version requires everything approved on both systems; a pre-release, such as `0.1.0-rc.1`, lists what is missing.
