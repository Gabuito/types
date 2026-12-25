# mcp-notes

A server for the [Model Context Protocol](https://modelcontextprotocol.io) that lets an agent read the notes of one folder. It has three tools: `list`, `read` and `search`. It needs Types 0.3.0 or later.

```
cd examples/mcp-notes
types test
types build -o mcp-notes
```

The result is one file, for Linux or, with `--target windows-x64`, for Windows, with nothing to install next to it. A client starts it with the folder as its only argument:

```json
{ "mcpServers": { "notes": { "command": "/path/to/mcp-notes", "args": ["/path/to/notes"] } } }
```

## What to look at

- **What the program can do is written in `types.json`.** `effects` has the input, the output, the arguments and `fs.read`. There is no `fs.write`, no `net.connect` and no `process.run`, and the compiler refuses a program that does something that is not there. A change that makes this server write a file does not compile until someone adds `fs.write` to the declarations and to that list, where a review sees it.
- **Every failure has a type.** `readNote` throws `NoteFailed`, and `callTool` turns it into a result with `isError`, which the model reads and can correct. `Refused` becomes an error of the protocol. The compiler asks for a `case` for each one.
- **A link cannot lead out of the folder.** `readText` would follow it, so `readNote` uses `fileResponse`, of `std/http`, which refuses it. It is an odd place for that function, but the only one that has it in 0.3.0.
- **Three files:** `main.ty` has the loop, `protocol.ty` has the messages, and `notes.ty` has the folder. Tests are next to what they test.

## Protocol

It answers the 2026-07-28 revision, where each request carries its version, and 2025-11-25 and 2025-06-18, which start with `initialize`. Only the standard input and output are used: there is no HTTP.

## Limits

- Only the files at the top of the folder are notes, not those in folders inside it.
- A note has up to 1 MiB and is UTF-8 text. `search` says which files it did not read, and shows up to 200 lines.
- `search` reads all the notes again each time, and requests are answered one by one, so one cannot be cancelled.
- A line of the input has no limit of size: this server trusts the client that started it not to exhaust the memory.
