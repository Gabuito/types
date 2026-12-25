// Compila os exemplos em ts de docs/types-2.md e docs/types-3.md, tirados do próprio documento, com o que
// cada um precisa em volta, e confere a saída. Um exemplo novo sem entrada aqui é uma falha.
// O projeto da seção 1 de types-3.md é montado em uma pasta, conferido, testado e executado sem rede. As
// declarações de std que ele mostra são comparadas com as que `types guide` tira do código de cada módulo.
// Uso: node compiler/test/docs.ts [--wine]
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, root, wine, workFolder } from "./system.ts";

const main = (body: string) => `export function main(): void uses io.out {\n${body}\n}\n`;
const text = readFileSync(join(root, "docs/types-2.md"), "utf8").replaceAll("\r\n", "\n");
const parts = text.split(/^```ts\n/m).slice(1).map((part) => part.slice(0, part.indexOf("\n```") + 1));
const written = text.match(/^A saída é:\n\n```\n([^]*?)^```$/m)![1]!; // a da seção 1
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

// Os exemplos de types-3.md que são um pedaço de programa
const later: Record<string, { around: (code: string) => string; output: string }> = {
  "for (const [i, name] of names.entries()) {": {
    around: (code) => main(`  const names = ["ana", "bia"];\n${code}`),
    output: "1: ana\n2: bia\n",
  },
  "function fnv1a(data: readonly u8[]): u64 {": {
    around: (code) => code + main(`  const none: u8[] = [];\n  const data: u8[] = [97];\n  print(\`\${fnv1a(none)} \${fnv1a(data)}\`);`),
    output: "14695981039346656037 12638187200555641996\n", // os valores publicados para "" e "a"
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
function showUser(id: string): Response { return textResponse(200, \`pessoa \${id}\`); }
function sendFile(path: string): Response { return textResponse(200, \`arquivo \${path}\`); }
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
    output: "200 pessoa 7\n405 use GET\n200 arquivo a/b.txt\n404 caminho desconhecido\n",
  },
};
// O que o documento já define e o compilador ainda não tem. Quando passar a ter, isto falha: a declaração
// ganha `export` no documento, e o exemplo, o seu lugar em `later`.
const NOT_YET = "function openInside(folder: string, path: string): own FileReader throws FileFailed uses fs.read;";
const USES_IT = "function readNote(folder: string, name: string, limit: usize): string throws FileFailed | TooLarge uses fs.read {";
later[USES_IT] = {
  around: (code) => `import { FileFailed, openRead, writeText } from "std/fs";
class TooLarge extends Error { readonly name: string; }
${code.replace("openInside(folder, name)", "openRead(`${folder}/${name}`)")}
export function main(): void uses io.out, fs.read, fs.write {
  const limits: usize[] = [2, 3];
  for (const limit of limits) {
    try {
      try writeText("docs-in.txt", "fim");
      print(try readNote(".", "docs-in.txt", limit));
    } catch (e) {
      switch (e.kind) {
        case "FileFailed": print(e.reason); break;
        case "TooLarge": print(\`\${e.name} grande\`); break;
      }
    }
  }
}\n`,
  output: "docs-in.txt grande\nfim\n",
};
const PROJECT = ['import { parseJson } from "std/json";', 'import { jsonResponse, Request, Response, serve, textResponse } from "std/http";'];
const IN_TEST = 'test("não sai da pasta", () => {';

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
await programs(code3.filter((code) => !isDeclaration(code) && code.trim() !== NOT_YET && !PROJECT.includes(code.split("\n")[0]!) && !code.startsWith(IN_TEST)), later);

// O projeto da seção 1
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

// O que `query` diz de totalOf na seção 14, menos o hash, que ali só mostra a forma
const asked = await types(["query", "totalOf"], project);
const shown = third.match(/^```\n(src\/orders\.ty:[^]*?)^\.\.\.$/m)?.[1] ?? "";
const plain = (text: string) => text.replace(/^(\S+) [0-9a-f]{16}$/m, "$1 HASH");
count++;
if (asked.exit !== 0 || shown === "" || !plain(asked.stdout).startsWith(plain(shown))) fail("query totalOf, seção 14", told(asked));

// O mesmo servidor, com os pedidos dados por simulate no lugar da rede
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
  || answers[1] !== "422 pedido vazio de Ana" || answers[2] !== "422 total grande demais" || !answers[3]!.startsWith("400 $.customer: ")
  || answers[4] !== "405 use POST" || answers[5] !== "404 caminho desconhecido"
) fail("projeto da seção 1, respostas", told(answered));

// O teste da seção 5, em um projeto com uma pasta `public` ao lado de types.json
const inTest = code3.filter((code) => code.startsWith(IN_TEST));
count++;
mkdirSync(join(project, "public"));
writeFileSync(join(project, "src/orders.ty"), `import { fileResponse } from "std/http";\nimport { assertEqual, fail } from "std/test";\n\n${inTest.join("")}`);
const refused = await types(["test", "src/orders.ty"], project);
if (inTest.length !== 1 || refused.exit !== 0 || !refused.stdout.includes("1 passed, 0 failed")) fail(IN_TEST, told(refused));

// As declarações de std
const bare = (text: string) => text.replace(/\/\/.*$/gm, "").replace(/^export /gm, "").replace(/\s+/g, " ").replace(/\( /g, "(").replace(/ \)/g, ")").trim();
let known = "";
for (const module of ["fs", "process", "json", "net", "http"]) {
  const guide = await types(["guide", `std/${module}`]);
  if (guide.exit !== 0) fail(`types guide std/${module}`, told(guide));
  known += `\n${bare(guide.stdout)}\n`;
}
count++;
if (!code3.some((code) => code.trim() === NOT_YET) || known.includes("openInside")) fail(NOT_YET, "saiu do documento, ou o compilador já a tem");
for (const code of code3.filter(isDeclaration)) {
  for (const one of code.split(/\n(?=export )/)) {
    count++;
    if (!known.includes(bare(one))) fail(one.split("\n")[0]!, "o módulo de std declara outra coisa");
  }
}
rmSync(folder, { recursive: true });
console.log(`${count} exemplos, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
