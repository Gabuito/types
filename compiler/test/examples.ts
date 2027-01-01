// Checks the projects of examples/: types, style, the tests of each one and what the built program answers.
// Usage: node compiler/test/examples.ts [--wine] [--work DIR]
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, reportsOf, root, wine, workFolder } from "./system.ts";

const folder = workFolder("exemplos");
const start = wine ? [...wine.prefix, "LC_ALL=C.UTF-8", wine.loader] : [];
let checks = 0;
let failures = 0;
function expect(name: string, actual: unknown, wanted: unknown) {
  checks++;
  const [a, b] = [JSON.stringify(actual), JSON.stringify(wanted)];
  if (a === b) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${b?.slice(0, 600)}\n  obtido:   ${a?.slice(0, 600)}`);
}

// In a copy, because the tests and the build write files.
cpSync(join(root, "examples"), join(folder, "examples"), { recursive: true });
const examples = readdirSync(join(folder, "examples"));
const types = (name: string, ...args: string[]) => run([...start, compiler, ...args], "", { cwd: join(folder, "examples", name), timeoutMs: 300_000 });
for (const name of examples) {
  const checked = types(name, "check");
  expect(`${name}: check`, [checked.exit, checked.stdout], [0, ""]);
  const styled = types(name, "format", "--check");
  expect(`${name}: format --check`, [styled.exit, styled.stdout], [0, ""]);
  const tested = types(name, "test");
  expect(`${name}: test`, [tested.exit, /^\d+ passed, 0 failed/m.test(tested.stdout)], [0, true]);
}

// ---------------------------------------------------------------- mcp-notes

const NOTES = "mcp-notes";
const project = join(folder, "examples", NOTES);
const change = (file: string, from: string, to: string) => {
  const path = join(project, file);
  const text = readFileSync(path, "utf8");
  if (!text.includes(from)) throw new Error(`${file} não tem ${from}`);
  writeFileSync(path, text.replace(from, to));
  const codes = reportsOf(types(NOTES, "check", "--json").stdout).map((report) => report.code);
  writeFileSync(path, text);
  return [...new Set(codes)];
};
// What the README says about the list of effects: writing a file does not go by without appearing in it.
expect("gravar sem dizer é recusado", change("src/notes.ty", "    return text;", '    try writeText("x", text);\n    return text;'), ["T0601"]);
expect("types.json diz todos os efeitos", change("types.json", ', "fs.read"', "").length > 0, true);

const program = join(folder, `notes${exe}`);
const built = types(NOTES, "build", "-o", program, "--debug-alloc");
expect("build", [built.exit, built.stderr], [0, ""]);

const notes = join(folder, "notas");
mkdirSync(join(notes, "pasta"), { recursive: true });
writeFileSync(join(folder, "segredo.txt"), "milk outside\n");
writeFileSync(join(folder, "grande.bin"), "x".repeat(1048577));
writeFileSync(join(notes, "a.txt"), "milk\nbread and milk\r\n");
writeFileSync(join(notes, "b.txt"), Buffer.from([0x6d, 0x69, 0x6c, 0x6b, 0xff]));
writeFileSync(join(notes, "pão.txt"), 'milk "é" \\ \t\n');
writeFileSync(join(notes, "z.txt"), "x".repeat(1048577));
// On Windows, creating a link asks for a permission that not every user has.
const links = process.platform !== "win32";
// Wine does not show a link that points to itself.
const loop = links && !wine;
writeFileSync(join(notes, "linha.txt"), `${"é".repeat(5000)}cheese${"é".repeat(5000)}`);
if (links) {
  symlinkSync("../segredo.txt", join(notes, "fora.txt"));
}
if (loop) symlinkSync("laço", join(notes, "laço"));

const VERSION = "io.modelcontextprotocol/protocolVersion";
const modern = { _meta: { [VERSION]: "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {} } };
const info = { "io.modelcontextprotocol/serverInfo": { name: "types-notes", version: "0.1.0" } };
const request = (id: unknown, method: string, params?: object) => JSON.stringify({ jsonrpc: "2.0", id, method, params });
const call = (id: number, name: string, args?: object) => request(id, "tools/call", { name, arguments: args, ...modern });
const said = (id: number, text: string, isError = false) =>
  ({ jsonrpc: "2.0", id, result: { resultType: "complete", content: [{ type: "text", text }], isError, _meta: info } });
const fault = (id: unknown, code: number) => ({ id, code });
const lost = (code: number) => ({ code }); // without an id, because the request had none that would do
const absent = "there is no such note";

const outside = "it is outside of the folder";
const skippedLinks = [
  ...(links ? [`(not searched) fora.txt: ${outside}`] : []), ...(loop ? ["(not searched) laço: it cannot be read: other"] : []),
];
const conversation: [string, unknown][] = [
  [request(1, "tools/list"), fault(1, -32602)],
  [request(2, "server/discover", modern), {
    jsonrpc: "2.0", id: 2,
    result: { resultType: "complete", supportedVersions: ["2026-07-28", "2025-11-25", "2025-06-18"], capabilities: { tools: {} }, ttlMs: 3600000, cacheScope: "public", _meta: info },
  }],
  [request(3, "server/discover", { _meta: { ...modern._meta, [VERSION]: "2030-01-01" } }), fault(3, -32022)],
  [request(4, "server/discover", { _meta: { [VERSION]: "2026-07-28" } }), fault(4, -32602)],
  [call(5, "list"), said(5, ["a.txt", "b.txt", ...(links ? ["fora.txt"] : []), ...(loop ? ["laço"] : []), "linha.txt", "pão.txt", "z.txt"].join("\n"))],
  [call(6, "read", { name: "a.txt" }), said(6, "milk\nbread and milk\r\n")],
  [call(7, "read", { name: "pão.txt" }), said(7, 'milk "é" \\ \t\n')],
  [call(8, "read", { name: "../segredo.txt" }), said(8, absent, true)],
  [call(9, "read", { name: ".." }), said(9, absent, true)],
  [call(10, "read", { name: "b.txt" }), said(10, "it is not UTF-8 text", true)],
  [call(11, "read", { name: "z.txt" }), said(11, "it has more than 1048576 bytes", true)],
  [call(12, "read", { name: "nada" }), said(12, "there is no such note", true)],
  [call(13, "read", { name: "pasta" }), said(13, "it is not a file", true)],
  [call(14, "read"), said(14, "`name` must be a string", true)],
  [call(15, "search", { text: "milk" }), said(15, [
    "a.txt:1: milk", "a.txt:2: bread and milk", 'pão.txt:1: milk "é" \\',
    "(not searched) b.txt: it is not UTF-8 text", ...skippedLinks,
    "(not searched) z.txt: it has more than 1048576 bytes",
  ].join("\n"))],
  [call(16, "drop"), fault(16, -32602)],
  [request("x", "nada", modern), fault("x", -32601)],
  ["{", lost(-32700)],
  ["[]", lost(-32600)],
  [request(null, "ping"), lost(-32600)],
  ["[".repeat(100_000), lost(-32700)],
  [request(1.5, "ping"), lost(-32600)],
  [request(17, "ping", modern), fault(17, -32601)],
  [request(18, "tools/call", { name: "list", arguments: "x", ...modern }), fault(18, -32602)],
  [request(19, "tools/list", [] as object), fault(19, -32602)],
  ['{"id":19,"method":"ping"}', fault(19, -32600)],
  ['{"jsonrpc":"2.0","id":1,"result":{}}', null],
  [request(20, "initialize", { protocolVersion: "2024-11-05" }), {
    jsonrpc: "2.0", id: 20, result: { protocolVersion: "2025-11-25", capabilities: { tools: {} }, serverInfo: { name: "types-notes", version: "0.1.0" } },
  }],
  [request(21, "ping"), { jsonrpc: "2.0", id: 21, result: {} }],
  [request(22, "tools/call", { name: "read", arguments: { name: "a.txt" } }), said(22, "milk\nbread and milk\r\n")],
];
if (links) conversation.push([call(23, "read", { name: "fora.txt" }), said(23, outside, true)]);
// A name from outside always gets the same answer, whether it exists or not, whatever its length.
for (const [i, name] of ["../grande.bin", "..\\grande.bin", "..\\nada", "..\\segredo.txt", join(folder, "grande.bin"), "a.txt:x", "CON", ""].entries()) {
  conversation.push([call(30 + i, "read", { name }), said(30 + i, absent, true)]);
}
conversation.push([call(40, "search", { text: "cheese" }), said(40, [
  `linha.txt:1: …${"é".repeat(50)}cheese${"é".repeat(97)}…`, "(not searched) b.txt: it is not UTF-8 text",
  ...skippedLinks,
  "(not searched) z.txt: it has more than 1048576 bytes",
].join("\n"))]);

function compare(name: string, output: string) {
  const lines = output.split("\n");
  const answered = conversation.filter(([, wanted]) => wanted !== null);
  expect(`${name}: uma resposta por pedido`, [lines.length, lines.at(-1)], [answered.length + 1, ""]);
  for (const [i, [sent, wanted]] of answered.entries()) {
    const line = lines[i] ?? "";
    let got = line === "" ? null : JSON.parse(line);
    if (got?.error !== undefined) got = { id: got.id, code: got.error.code };
    expect(`${name}: ${sent.slice(0, 120)}`, got, wanted);
  }
}
// Notifications have no answer, and a cancellation arrives mixed with the requests.
const input = conversation.map(([sent]) => `${sent}\n{"jsonrpc":"2.0","method":"notifications/cancelled","params":{"requestId":0}}\n`).join("");
for (const stress of wine ? ["0"] : ["0", "1"]) {
  const command = wine ? [...wine.prefix, "LC_ALL=C.UTF-8", wine.loader, program, notes] : [program, notes];
  // A collection at each allocation is too slow for the file at the limit and for the deepest text.
  const result = run(command, input, { env: stress === "1" ? { TYPES_GC_STRESS: "1" } : {}, timeoutMs: 600_000 });
  expect(`coleta ${stress}: fim`, [result.exit, result.failure, /alloc live=0 /.test(result.stderr)], [0, undefined, true]);
  compare(`coleta ${stress}`, result.stdout);
}
const alone = run([...start, program], "");
expect("sem a pasta", [alone.exit, alone.stderr.split("\n")[0]], [2, "usage: mcp-notes folder"]);
const missing = run([...start, program, join(folder, "nada")], `${call(1, "list")}\n`);
expect("a pasta não existe", [missing.exit, missing.stdout], [0, `${JSON.stringify(said(1, "the folder of the notes cannot be read: notFound", true))}\n`]);

// A file of /proc says that it has 0 bytes, like one that grows after being measured: the limit also holds when reading.
const symbols = "/proc/kallsyms";
if (!wine && existsSync(symbols) && readFileSync(symbols).length > 1048576) {
  const grown = run([program, "/proc"], `${call(1, "read", { name: "kallsyms" })}\n`);
  expect("um arquivo que cresce", [grown.exit, grown.stdout], [0, `${JSON.stringify(said(1, "it has more than 1048576 bytes", true))}\n`]);
} else if (!wine) {
  console.log("não rodou: um arquivo que cresce, porque /proc/kallsyms não serve neste sistema");
}

// The client waits for the answer before sending more, also when the start of the next request has already arrived.
const child = spawn([...start, program][0]!, [...start, program, notes].slice(1), { stdio: ["pipe", "pipe", "ignore"] });
const answers: string[] = [];
let pending = "";
let wake = () => {};
child.stdout.setEncoding("utf8").on("data", (part: string) => {
  const lines = (pending + part).split("\n");
  pending = lines.pop()!;
  answers.push(...lines);
  wake();
});
const next = (count: number) => new Promise<boolean>((done) => {
  const limit = setTimeout(() => done(false), 30_000);
  wake = () => {
    if (answers.length < count) return;
    clearTimeout(limit);
    done(true);
  };
  wake();
});
const second = `${call(2, "read", { name: "a.txt" })}\n`;
child.stdin.write(`${call(1, "read", { name: "a.txt" })}\n${second.slice(0, 20)}`);
expect("responde antes de o pedido seguinte estar inteiro", [await next(1), answers[0]], [true, JSON.stringify(said(1, "milk\nbread and milk\r\n"))]);
child.stdin.write(second.slice(20));
expect("e depois responde a ele", [await next(2), answers[1]], [true, JSON.stringify(said(2, "milk\nbread and milk\r\n"))]);
const ended = new Promise((done) => child.on("close", done));
child.stdin.end();
expect("termina com a entrada", await ended, 0);

rmSync(folder, { recursive: true, force: true });
console.log(`${checks - failures}/${checks} verificações de ${examples.length} exemplo${examples.length === 1 ? "" : "s"}`);
process.exitCode = failures === 0 ? 0 : 1;
