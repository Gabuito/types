# mcp-notes

A server for the [Model Context Protocol](https://modelcontextprotocol.io) that lets an agent read the notes of one folder. It has three tools: `list`, `read` and `search`. It needs Types 0.3.0 or later.

```
cd examples/mcp-notes
types test
types build -o mcp-notes
```

The result is one file, for Linux or, with `--target windows-x64`, for Windows, with nothing to install next to it. On Windows, it was only tested with Wine, not on a real one. A client starts it with the folder as its only argument:

```json
{ "mcpServers": { "notes": { "command": "/path/to/mcp-notes", "args": ["/path/to/notes"] } } }
```

## What to look at

- **The compiler guarantees that it does not write, connect or run anything.** `effects`, in `types.json`, has the input, the output, the arguments and `fs.read`. There is no `fs.write`, no `net.connect` and no `process.run`, and the compiler refuses a program that does something that is not there. A change that makes this server write a file does not compile until someone adds `fs.write` to the declarations and to that list, where a review sees it.
- **Every failure has a type.** `readNote` throws `NoteFailed`, and `callTool` turns it into a result with `isError`, which the model reads and can correct. `Refused` becomes an error of the protocol. The compiler asks for a `case` for each one.
- **The compiler does not guarantee that it stays in the folder.** `fs.read` is the permission to read any file. What keeps this server in the folder is code, in `notes.ty`, and a copy of it has to keep both parts:
  - `readNote` only takes a name that `readDirectory` gives, before it does anything else with it. So `..\x`, `C:\x` and `CON` are just names that are not there.
  - A link can still be in the folder and lead out of it. `readText` would follow it, so `fileResponse`, of `std/http`, is used: it refuses the file if it is outside. It is an odd place for that function, but the only one that has it in 0.3.0.
- **Three files:** `main.ty` has the loop, `protocol.ty` has the messages, and `notes.ty` has the folder. Tests are next to what they test.

## Protocol

It answers the 2026-07-28 revision, where each request carries its version, and 2025-11-25 and 2025-06-18, which start with `initialize`. Only the standard input and output are used: there is no HTTP.

If the `id` of a request could not be read, the answer has no `id`. JSON-RPC 2.0 asks for `"id": null`, but the schema of MCP does not allow a null there, and lets the `id` be left out.

## Limits

- Only the files at the top of the folder are notes, not those in folders inside it.
- A note has up to 1 MiB and is UTF-8 text. A file that grows while it is read is refused only after all of it is in the memory, because 0.3.0 cannot read with a limit and stay in a folder at the same time.
- `list` gives names without opening the files, so `read` can refuse one of them: a link that leads out of the folder, for example. For such a link, the answer can say that the file is too large.
- `search` shows up to 100 lines, each cut to about 300 bytes around the match, and names up to 20 files that it could not read. A file whose name is not UTF-8 does not appear.
- `search` reads all the notes again each time, and requests are answered one by one, so one cannot be cancelled.
- A line of the input has no limit of size: this server trusts the client that started it not to exhaust the memory.
