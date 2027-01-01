// Compiles the ts examples of docs/types-2.md and docs/types-3.md, taken from the document itself, with what
// each one needs around it, and checks the output. From docs/types-4.md, those of section 14, that of 0.4.0. From
// docs/types-5.md, those of what is already in the compiler. A new example without an entry here is a failure.
// The project of section 1 of types-3.md is set up in a directory, checked, tested and run without a network. The
// std declarations that it shows are compared with those that `types guide` takes from the code of each module.
// Usage: node compiler/test/docs.ts [--wine]
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, root, wine, workFolder } from "./system.ts";

const main = (body: string) => `export function main(): void uses io.out {\n${body}\n}\n`;
const text = readFileSync(join(root, "docs/types-2.md"), "utf8").replaceAll("\r\n", "\n");
const parts = text.split(/^```ts\n/m).slice(1).map((part) => part.slice(0, part.indexOf("\n```") + 1));
const written = text.match(/^The output is:\n\n```\n([^]*?)^```$/m)![1]!; // the one of section 1
const examples: Record<string, { around: (code: string) => string; output: string }> = {
  "type Expr =": { around: (code) => code, output: written },
  "interface Pair<A, B> {": {
    around: (code) => code + main(`  const ages: u32[] = [3, 9, 4];
  const pair: Pair<string, u32> = { first: "maior", second: largest(ages) ?? 0 };
  const result: Result<u32> = { kind: "ok", value: pair.second };
  print(\`\${pair.first} \${result.value} \${largest(["b", "a"]) ?? "-"}\`);`),
    output: "maior 9 b\n",
  },
  "function twice<E extends Error, F extends Effect>(action: () => void throws E uses F): void throws E uses F {": {
    around: (code) => code + main(`  twice(() => print("oi"));`),
    output: "oi\noi\n",
  },
  "const byCity = new Map<string, Person[]>();": {
    around: (code) => "interface Person { name: string; city: string; }\n" + main(`  const people: Person[] = [
    { name: "ana", city: "natal" }, { name: "bia", city: "belo" }, { name: "caio", city: "natal" },
  ];
${code}  for (const [city, group] of byCity) { print(\`\${city} \${group.map((person) => person.name).join(" ")}\`); }`),
    output: "natal ana caio\nbelo bia\n",
  },
};

const third = readFileSync(join(root, "docs/types-3.md"), "utf8").replaceAll("\r\n", "\n");
const blocks = (kind: string) => third.split(new RegExp(`^\`\`\`${kind}\n`, "m")).slice(1).map((part) => part.slice(0, part.indexOf("\n```") + 1));

// The examples of types-3.md that are a piece of a program
const later: Record<string, { around: (code: string) => string; output: string }> = {
  "for (const [i, name] of names.entries()) {": {
    around: (code) => main(`  const names = ["ana", "bia"];\n${code}`),
    output: "1: ana\n2: bia\n",
  },
  "function fnv1a(data: readonly u8[]): u64 {": {
    around: (code) => code + main(`  const none: u8[] = [];\n  const data: u8[] = [97];\n  print(\`\${fnv1a(none)} \${fnv1a(data)}\`);`),
    output: "14695981039346656037 12638187200555641996\n", // the values published for "" and "a"
  },
  'import { closeFile, createFile, FileFailed, FileWriter, openRead } from "std/fs";': {
    around: (code) => `import { readText, writeText } from "std/fs";\n${code}
export function main(): void uses io.out, fs.read, fs.write {
  try {
    try writeText("docs-in.txt", "um\\ndois\\n");
    print(try numberLines("docs-in.txt", "docs-out.txt"));
    print(try readText("docs-out.txt"));
  } catch (e) {
    switch (e.kind) { case "FileFailed": print(e.reason); break; }
  }
}\n`,
    output: "2\n1: um\n2: dois\n\n",
  },
  "function finish(output: own FileWriter): boolean uses fs.write {": {
    around: (code) => `import { closeFile, createFile, FileWriter, readText } from "std/fs";\n${code}
export function main(): void uses io.out, fs.read, fs.write {
  try {
    const output = try createFile("docs-out.txt");
    try output.write("fim");
    print(finish(output));
    print(try readText("docs-out.txt"));
  } catch (e) {
    switch (e.kind) { case "FileFailed": print(e.reason); break; }
  }
}\n`,
    output: "true\nfim\n",
  },
  "function answer(request: Request): Response uses fs.read {": {
    around: (code) => `import { matchPath, Request, Response, simulate, textResponse } from "std/http";
function showUser(id: string): Response { return textResponse(200, \`person \${id}\`); }
function sendFile(path: string): Response { return textResponse(200, \`file \${path}\`); }
${code}
function ask(method: string, path: string): void uses io.out, io.err, fs.read {
  const all = simulate(\`\${method} \${path} HTTP/1.1\\r\\nHost: a\\r\\n\\r\\n\`, {}, answer);
  const end = all.indexOf("\\r\\n\\r\\n") ?? 0;
  print(\`\${all.slice(9, 12)} \${all.slice(end + 4)}\`);
}
export function main(): void uses io.out, io.err, fs.read {
  ask("GET", "/users/7");
  ask("POST", "/users/7");
  ask("GET", "/files/a/b.txt");
  ask("GET", "/nada");
}\n`,
    output: "200 person 7\n405 use GET\n200 file a/b.txt\n404 unknown path\n",
  },
};
const PROJECT = ['import { parseJson } from "std/json";', 'import { jsonResponse, Request, Response, serve, textResponse } from "std/http";'];
const IN_TEST = 'test("does not leave the folder", () => {';

const folder = workFolder("docs");
const file = join(folder, "example.ty");
let failures = 0;
let count = 0;
const fail = (title: string, detail: string) => {
  failures++;
  console.log(`FALHOU ${title}\n  ${detail}`);
};
const types = (args: string[], cwd = folder) =>
  run([...(wine ? [...wine.prefix, wine.loader] : []), compiler, ...args], "", { cwd, timeoutMs: 60_000 });
const told = (result: Awaited<ReturnType<typeof types>>) =>
  `código ${result.exit ?? result.failure}, ${JSON.stringify(result.stdout)}\n  ${result.stderr}`;

const programs = async (parts: string[], expected: typeof examples) => {
  const found = new Set<string>();
  for (const code of parts) {
    const first = code.split("\n")[0]!;
    const example = expected[first];
    found.add(first);
    count++;
    if (example === undefined) {
      fail(first, "exemplo sem teste");
      continue;
    }
    writeFileSync(file, example.around(code));
    const result = await types(["run", file]);
    if (result.exit !== 0 || result.stdout !== example.output) fail(first, told(result));
  }
  for (const first of Object.keys(expected)) {
    if (!found.has(first)) fail(first, "exemplo que saiu do documento");
  }
};
await programs(parts, examples);

const code3 = blocks("ts");
const isDeclaration = (code: string) => code.startsWith("export ");
await programs(code3.filter((code) => !isDeclaration(code) && !PROJECT.includes(code.split("\n")[0]!) && !code.startsWith(IN_TEST)), later);

// Those of types-5.md: what is not in the compiler yet is in missing, and leaves it with the part that brings it
const fifth = readFileSync(join(root, "docs/types-5.md"), "utf8").replaceAll("\r\n", "\n").split(/^```ts\n/m).slice(1).map((part) => part.slice(0, part.indexOf("\n```") + 1));
const missing = ['import { fileResponse, matchPath, Request, Response, sendRequest, serveThreads, textResponse } from "std/http";', "const cache = new Mutex<Map<string, User>>(new Map());",
  "const limit: u64 = 10_000_000_000; // 10 seconds, more than the work can take", "stock.set(item, left - 1);", "for (const path of paths) {",
  "function load(url: string): string throws NetFailed | InvalidResponse uses net.connect {", "export function serveThreads<F extends Effect>(", "async function sendRows(request: Request): Promise<Response> uses fs.read {"];
for (const first of missing) if (!fifth.some((code) => code.startsWith(`${first}\n`))) fail(first, "exemplo que saiu do documento");
await programs(fifth.filter((code) => !missing.includes(code.split("\n")[0]!)), {
  "const config = region(() => parseConfig(text));       // built there, without a copy": {
    around: (code) => `import { region, Shared } from "std/thread";
interface Config { readonly port: u32; }
function parseConfig(text: string): Config { return { port: u32(text.length) }; }
` + main(`  const text = "abc";\n  const list: string[] = ["ana"];\n${code}  print(users.read()[0]);`),
    output: "3\nana\n",
  },
  "function countAll(files: readonly string[]): u64 throws FileFailed | ThreadFailed uses fs.read, thread.start {": {
    around: (code) => `import { FileFailed, readText, writeText } from "std/fs";
import { Atomic, scope, ThreadFailed } from "std/thread";
${code}
export function main(): void uses io.out, fs.read, fs.write, thread.start {
  try {
    try writeText("docs-in.txt", "um\\ndois\\n");
    print(try countAll(["docs-in.txt", "docs-in.txt"]));
    print(try countAll(["docs-in.txt", "nada"]));
  } catch (e) {
    switch (e.kind) { case "FileFailed": print(e.path); break; case "ThreadFailed": break; }
  }
}\n`,
    output: "16\nnada\n",
  },
  "if (cache.isBroken()) cache.repair((ref all) => { if (cache.isBroken()) all.clear(); });": {
    around: (code) => `import { Mutex } from "std/thread";\n` + main(`  const cache = new Mutex<Map<string, u32>>(new Map());
  cache.lock((ref all) => { all.set("a", 1); });
${code}  print(cache.repair((ref all) => { if (cache.isBroken()) all.clear(); return all.size; }));`),
    output: "1\n",
  },
  "try tasks.spawn(() => {": {
    around: (code) => `import { FileFailed, readText } from "std/fs";
import { Channel, ChannelClosed, scope, ThreadFailed } from "std/thread";
import { sleep } from "std/time";
function fill(rows: Channel<string>): void throws FileFailed uses fs.read, time.sleep {
  sleep(50);
  const text = try readText("nada");
  try { try rows.send(text); } catch (e) { switch (e.kind) { case "ChannelClosed": break; } }
}
function show(rows: Channel<string>): void throws FileFailed | ThreadFailed uses io.out, fs.read, time.sleep, thread.start {
  try scope((ref tasks) => {
    try tasks.spawn(() => { try { print(try rows.receive()); } catch (e) { switch (e.kind) { case "ChannelClosed": print("closed"); break; } } });
${code}  });
}
export function main(): void uses io.out, fs.read, time.sleep, thread.start {
  try { try show(new Channel<string>(1)); } catch (e) {
    switch (e.kind) { case "FileFailed": print(e.path); break; case "ThreadFailed": break; }
  }
}\n`,
    output: "closed\nnada\n",
  },
});

// The project of section 1
const project = join(folder, "project");
mkdirSync(join(project, "src"), { recursive: true });
const [settings = "", results = ""] = blocks("json");
const [orders = "", server = ""] = PROJECT.map((first) => code3.find((code) => code.startsWith(`${first}\n`)) ?? "");
writeFileSync(join(project, "types.json"), settings);
writeFileSync(join(project, "src/orders.ty"), orders);
writeFileSync(join(project, "src/main.ty"), server);
count += 3;
const checked = await types(["check"], project);
if (checked.exit !== 0 || checked.stdout + checked.stderr !== "") fail("projeto da seção 1, check", told(checked));
const tested = await types(["test", "--json"], project);
const still = (text: string) => text.replace(/"ms":\d+/g, '"ms":0').replace(/"seed":\d+/g, '"seed":0');
if (tested.exit !== 0 || still(tested.stdout) !== still(results)) fail("projeto da seção 1, test --json", told(tested));

// The same server, with the requests given by simulate in place of the network
const served = server.slice(0, server.indexOf("export function main()"))
  .replace(PROJECT[1]!, 'import { jsonResponse, Request, Response, simulate, textResponse } from "std/http";')
  .replace('import { listen } from "std/net";\n', "");
writeFileSync(join(project, "types.json"), settings.replace('"io.err"', '"io.err", "io.out"'));
writeFileSync(join(project, "src/main.ty"), `${served}
function ask(method: string, path: string, body: string): void uses io.out, io.err {
  const all = simulate(\`\${method} \${path} HTTP/1.1\\r\\nHost: a\\r\\nContent-Length: \${body.length}\\r\\n\\r\\n\${body}\`, {}, answer);
  const end = all.indexOf("\\r\\n\\r\\n") ?? 0;
  print(\`\${all.slice(9, 12)} \${all.slice(end + 4)}\`);
}
export function main(): void uses io.out, io.err {
  ask("POST", "/orders", "{\\"customer\\":\\"Ana\\",\\"items\\":[{\\"name\\":\\"a\\",\\"price\\":700,\\"amount\\":2}]}");
  ask("POST", "/orders", "{\\"customer\\":\\"Ana\\",\\"items\\":[]}");
  ask("POST", "/orders", "{\\"customer\\":\\"Ana\\",\\"items\\":[{\\"name\\":\\"a\\",\\"price\\":4000000000,\\"amount\\":2}]}");
  ask("POST", "/orders", "{\\"customer\\":7}");
  ask("GET", "/orders", "");
  ask("POST", "/outro", "");
}\n`);
const answered = await types(["run"], project);
const answers = answered.stdout.split("\n");
if (
  answered.exit !== 0 || answers.length !== 7 || answers[0] !== '200 {"customer":"Ana","total":1400}'
  || answers[1] !== "422 empty order of Ana" || answers[2] !== "422 total too large" || !answers[3]!.startsWith("400 $.customer: ")
  || answers[4] !== "405 use POST" || answers[5] !== "404 unknown path"
) fail("projeto da seção 1, respostas", told(answered));

// The test of section 5, in a project with a `public` directory beside types.json
const inTest = code3.filter((code) => code.startsWith(IN_TEST));
count++;
mkdirSync(join(project, "public"));
writeFileSync(join(project, "src/orders.ty"), `import { fileResponse } from "std/http";\nimport { assertEqual, fail } from "std/test";\n\n${inTest.join("")}`);
const refused = await types(["test", "src/orders.ty"], project);
if (inTest.length !== 1 || refused.exit !== 0 || !refused.stdout.includes("1 passed, 0 failed")) fail(IN_TEST, told(refused));

// The std declarations
const bare = (text: string) => text.replace(/\/\/.*$/gm, "").replace(/^export /gm, "").replace(/\s+/g, " ").replace(/\( /g, "(").replace(/ \)/g, ")").trim();
let known = "";
for (const module of ["fs", "process", "json", "net", "http"]) {
  const guide = await types(["guide", `std/${module}`]);
  if (guide.exit !== 0) fail(`types guide std/${module}`, told(guide));
  known += `\n${bare(guide.stdout)}\n`;
}
for (const code of code3.filter(isDeclaration)) {
  for (const one of code.split(/\n(?=export )/)) {
    count++;
    if (!known.includes(bare(one))) fail(one.split("\n")[0]!, "o módulo de std declara outra coisa");
  }
}

// Section 14 of types-4.md
const fourth = readFileSync(join(root, "docs/types-4.md"), "utf8").replaceAll("\r\n", "\n").split(/^## /m).find((part) => part.startsWith("14. "))!;
const [reset = "", signature = "", ...notes] = fourth.split(/^```ts\n/m).slice(1).map((part) => part.slice(0, part.indexOf("\n```") + 1));
count += 2;
writeFileSync(file, `${reset}export function main(): void {}\n`);
const wrong = await types(["check", file]);
const refusedAt = reset.split("\n").findIndex((line) => line.endsWith("// T0203")) + 1;
if (wrong.exit !== 1 || refusedAt === 0 || !new RegExp(`^[^\\n]*example\\.ty:${refusedAt}:3: T0203 [^\\n]*\\n$`).test(wrong.stderr)) fail("types-4.md, atribuir a um parâmetro ref", told(wrong));
if (!known.includes(bare(signature))) fail(signature, "std/fs declara outra coisa");
await programs(notes, {
  "function readNote(folder: string, name: string, limit: usize): string throws FileFailed | TooLarge uses fs.read {": {
    around: (code) => `import { FileFailed, makeDirectory, openInside, writeText } from "std/fs";
class TooLarge extends Error { readonly name: string; }
${code}
function show(name: string, limit: usize): void uses io.out, fs.read {
  try {
    print(try readNote("notes", name, limit));
  } catch (e) {
    switch (e.kind) { case "TooLarge": print(\`\${e.name} is too large\`); break; case "FileFailed": print(\`\${e.path}: \${e.reason}\`); break; }
  }
}
export function main(): void uses io.out, fs.read, fs.write {
  try {
    try makeDirectory("notes");
    try writeText("notes/a.txt", "three");
  } catch (e) {
    switch (e.kind) { case "FileFailed": print(e.reason); break; }
  }
  show("a.txt", 5);
  show("a.txt", 4);
  show("../docs.ty", 5);
}\n`,
    output: "three\na.txt is too large\n../docs.ty: outside\n",
  },
});
rmSync(folder, { recursive: true });
console.log(`${count} exemplos, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
