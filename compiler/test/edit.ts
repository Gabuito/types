// `types query` e `types edit`. Os casos escritos aqui dizem a resposta inteira. Depois, em cada
// programa de programs*.txt e rejected*.txt, um leitor próprio separa as declarações e confere o que
// query diz de cada uma (texto, hash, lugar e quem a chama), e edit a troca por ela mesma, por ela com
// um comentário e por um texto errado: só pode mudar o que foi pedido, ou nada.
// Uso: node compiler/test/edit.ts [--wine] [--seed N] [--count N]
import { createHash } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler, windows, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({ options: { wine: { type: "boolean" }, seed: { type: "string", default: "1" }, count: { type: "string", default: "400" } } });
const folder = workFolder("edit");
let failures = 0;
let checks = 0;
const show = (value: unknown) => (typeof value === "string" ? value : JSON.stringify(value, null, 1));
function expect(title: string, got: unknown, wanted: unknown): boolean {
  checks++;
  if (show(got) === show(wanted)) return true;
  failures++;
  if (failures <= 30) console.log(`FALHOU ${title}\n  veio ${show(got)}\n  esperado ${show(wanted)}`);
  return false;
}
type Result = { exit: number | null; out: string; err: string };
async function types(cwd: string, args: string[], stdin = ""): Promise<Result> {
  const got = await run([...(wine ? [...wine.prefix, wine.loader] : []), compiler, ...args], stdin, { cwd, timeoutMs: 60_000 });
  return { exit: got.exit, out: got.stdout.replaceAll("\r\n", "\n"), err: got.stderr.replaceAll("\r\n", "\n") };
}
const hashOf = (text: string) => createHash("sha256").update(text, "latin1").digest("hex").slice(0, 16);

// ---------------------------------------------------------------- casos

let made = 0;
type Files = Record<string, string>;
class Project {
  readonly at = join(folder, `caso-${made++}`);
  readonly files: Files;
  constructor(files: Files, effects = ["io.out", "io.err", "io.in", "random.read"]) {
    this.files = { "types.json": `{ "name": "a", "version": "1.0.0", "main": "src/main.ty", "effects": ${JSON.stringify(effects)} }\n`, ...files };
    for (const [name, text] of Object.entries(this.files)) {
      mkdirSync(dirname(join(this.at, name)), { recursive: true });
      writeFileSync(join(this.at, name), text, "latin1");
    }
  }
  read(name: string): string {
    return readFileSync(join(this.at, name), "latin1");
  }
  async hash(name: string): Promise<string> {
    return JSON.parse((await types(this.at, ["query", name, "--json"])).out).hash;
  }
  async edit(name: string, text: string, ...more: string[]): Promise<Result> {
    return await types(this.at, ["edit", name, "--expect", await this.hash(name), ...more], text);
  }
  // Só estes arquivos mudaram, para estes textos, e nenhum outro apareceu.
  same(title: string, changed: Files = {}): void {
    for (const [name, text] of Object.entries({ ...this.files, ...changed })) expect(`${title}: ${name}`, this.read(name), text);
    const names = readdirSync(this.at, { recursive: true, withFileTypes: true }).filter((one) => one.isFile()).length;
    expect(`${title}: arquivos`, names, Object.keys(this.files).length);
    Object.assign(this.files, changed);
  }
}

const orders = `// Aviso

export class Empty extends Error {}

// Adds.
// More.
export function totalOf(list: u32[]): u32 throws Empty {
  if (list.length === 0) { throw new Empty(); }
  return list.reduce((a, b) => a + b, 0);
}

export function load(path: string): u32 throws ReadFailed uses io.in {
  const text = path + (try readAll());
  return u32(text.length);
}
test("soma os itens", () => { check(try totalOf([1]) === 1); });
function check(ok: boolean): void { if (!ok) { print("no"); } }
`;
const main = `import { totalOf, load } from "./orders.ty";

/* o começo */
export function main(): void uses io.out, io.in {
  print(answer([1, 2]));
}

function answer(list: u32[]): u32 {
  const doubled = list.map(double);
  try {
    return try totalOf(doubled) + (try load("x"));
  } catch (e) {
    switch (e.kind) {
      case "Empty":
        return 0;
      case "ReadFailed":
        return 1;
    }
  }
}
function double(x: u32): u32 { return x * 2; } // twice
const LIMIT: u32 = 3; // of it

interface Point { x: u32; }
`.replace("ç", "c").replace("í", "i");

{
  const p = new Project({ "src/main.ty": main, "src/orders.ty": orders });
  const total = orders.slice(orders.indexOf("// Adds"), orders.indexOf("\n\nexport function load"));
  const got = await types(p.at, ["query", "totalOf"]);
  expect("query", got, { exit: 0, out: `src/orders.ty:7:1 ${hashOf(total)}\nexport function totalOf(list: u32[]): u32 throws Empty\ncalled by: answer (src/main.ty:11:16), test "soma os itens" (src/orders.ty:16:41)\ncalls: none\n---\n${total}\n`, err: "" });
  const asked = async (name: string) => JSON.parse((await types(p.at, ["query", name, "--json"])).out);
  expect("um valor", (await asked("double")).calledBy, [{ name: "answer", test: false, at: "src/main.ty:9:28", how: "value" }]);
  expect("com o arquivo", (await asked("src/main.ty#answer")).calls, [
    { name: "totalOf", test: false, at: "src/orders.ty:7:1", how: "call" },
    { name: "load", test: false, at: "src/orders.ty:12:1", how: "call" },
    { name: "double", test: false, at: "src/main.ty:21:1", how: "value" },
  ]);
  const parts = async (name: string) => {
    const one = await asked(name);
    return [one.kind, one.at, one.signature, one.throws, one.uses, one.text, one.hash === hashOf(one.text), one.incomplete];
  };
  expect("constante", await parts("LIMIT"), ["constant", "src/main.ty:22:1", "const LIMIT: u32", [], [], "const LIMIT: u32 = 3; // of it", true, []]);
  expect("tipo", await parts("Point"), ["type", "src/main.ty:24:1", "interface Point", [], [], "interface Point { x: u32; }", true, []]);
  expect("erro", await parts("Empty"), ["error", "src/orders.ty:3:1", "export class Empty extends Error", [], [], "export class Empty extends Error {}", true, []]);
  expect("teste", await parts("soma os itens"), ["test", "src/orders.ty:16:1", "test(\"soma os itens\") throws Empty", ["Empty"], [], "test(\"soma os itens\", () => { check(try totalOf([1]) === 1); });", true, []]);
  expect("efeitos deduzidos", (await parts("check")).slice(2, 5), ["function check(ok: boolean): void uses io.out", [], ["io.out"]]);
  const library = await asked("replaceText");
  expect("da biblioteca", [library.at.split(":")[0], library.throws, library.uses, library.hash === hashOf(library.text)], ["std/fs", ["FileFailed"], ["fs.write"], true]);
  expect("nenhum", await types(p.at, ["query", "nada"]), { exit: 2, out: "", err: "types: nothing in the program is called nada\n" });
  p.same("query não muda nada");

  // edit
  const doubled = "function double(x: u32): u32 { return x * 3; }";
  let next = main.replace("function double(x: u32): u32 { return x * 2; } // twice", doubled);
  expect("edit", await p.edit("double", `${doubled}\n`), { exit: 0, out: `src/main.ty:21:1 ${hashOf(doubled)}\nfunction double(x: u32): u32\n`, err: "" });
  p.same("edit", { "src/main.ty": next });
  expect("hash antigo", await types(p.at, ["edit", "double", "--expect", hashOf("x")], "nada"), { exit: 1, out: `src/main.ty:21:1 ${hashOf(doubled)}\nfunction double(x: u32): u32\ncalled by: answer (src/main.ty:9:28) (value)\ncalls: none\n---\n${doubled}\n`, err: "types: nothing changed: double: it is not the one expected. Now it is:\n" });
  p.same("hash antigo");
  expect("hash com #", (await types(p.at, ["edit", "double", "--expect", `#${hashOf(doubled)}`], "nada")).exit, 1);
  p.same("hash com #");
  const wrong = await p.edit("double", "function double(x: u32): u64 { return u64(x); }");
  expect("erro novo", [wrong.exit, wrong.out, wrong.err.split("\n").slice(0, 1), /T0302/.test(wrong.err)], [1, "", ["types: nothing changed: this error would appear, which is outside what changes. `--batch` changes several declarations together:"], true]);
  p.same("erro novo");
  const json = (await p.edit("double", "function double(x: u32): u64 { return u64(x); }", "--json")).out.trim().split("\n").map((line) => JSON.parse(line));
  expect("erro novo, em JSON", [json.length, json[0], json[1].code], [2, { done: false, name: null, refused: "this error would appear, which is outside what changes. `--batch` changes several declarations together:" }, "T0302"]);
  p.same("erro novo, em JSON");
  const inside = await p.edit("double", "function double(x: u32): u32 { return \"a\"; }");
  expect("erro novo no próprio texto", [inside.exit, inside.err.split("\n")[0]], [1, "types: nothing changed: this error would appear:"]);
  p.same("erro novo no próprio texto");
  const fields: string[][] = [];
  for (const name of ["double", "soma os itens", "Point", "Empty", "LIMIT"]) fields.push(Object.keys(await asked(name)).filter((field) => /^call/.test(field)));
  expect("quem chama, só onde existe", fields, [["calledBy", "calls"], ["calls"], [], [], []]);

  // imports, comentários e efeitos
  const thrower = `// new\nfunction check(ok: boolean): void {\n  if (!ok) {\n    const value: Value = { kind: "boolean", value: ok };\n    writeError(\`\${value.value}\`);\n  }\n}`;
  const changed = orders.replace("function check(ok: boolean): void { if (!ok) { print(\"no\"); } }", thrower)
    .replace("export class Empty", "import { JsonValue as Value } from \"std/json\";\n\nexport class Empty");
  const old = (await asked("check")).signature;
  const answer = await p.edit("check", `import { JsonValue as Value } from "std/json";\n${thrower}\n`);
  expect("import novo", [answer.exit, answer.out.split("\n")[2], answer.err], [0, `its errors or effects changed. Before: ${old}`, ""]);
  p.same("import novo", { "src/orders.ty": changed });
  next = p.read("src/main.ty");
  const checked = `import { Empty as None, load } from "./orders.ty";\nfunction double(x: u32): u32 {\n  try {\n    if (x > 9) { throw new None(); }\n    return x + (try load("y"));\n  } catch (e) {\n    switch (e.kind) {\n      case "Empty":\n      case "ReadFailed":\n        return 0;\n    }\n  }\n}`;
  const into = await p.edit("double", checked);
  expect("import junto", [into.exit, into.err], [0, ""]);
  p.same("import junto", { "src/main.ty": next.replace("totalOf, load }", "totalOf, load, Empty as None }").replace(doubled, checked.slice(checked.indexOf("\n") + 1)) });

  // apagar
  next = p.read("src/main.ty");
  expect("apagar", await p.edit("LIMIT", "\n"), { exit: 0, out: "LIMIT: removed\n", err: "" });
  p.same("apagar", { "src/main.ty": next.replace("const LIMIT: u32 = 3; // of it\n", "") });
  next = p.read("src/main.ty");
  expect("apagar com a linha vazia", (await p.edit("src/main.ty#Point", "")).exit, 0);
  p.same("apagar com a linha vazia", { "src/main.ty": next.replace("interface Point { x: u32; }\n", "") });
  expect("apagar o que é usado", (await p.edit("double", "")).exit, 1);
  p.same("apagar o que é usado");

  // um texto que leva outras declarações
  for (const [what, text] of [["comentário aberto", "function check(ok: boolean): void { } /*"], ["texto aberto", "function check(ok: boolean): void { print(`a); }"], ["chave a mais", "function check(ok: boolean): void { } }"], ["chave a menos", "function check(ok: boolean): void { "]]) {
    expect(what!, (await p.edit("check", text!)).exit, 1);
    p.same(what!);
  }

  // a biblioteca, os nomes e o comando errado
  const known = JSON.parse((await types(p.at, ["query", "replaceText", "--json"])).out).hash as string;
  const refused = await types(p.at, ["edit", "replaceText", "--expect", known], "");
  expect("a biblioteca não muda", [refused.exit, refused.out], [2, ""]);
  for (const args of [["query"], ["query", "a", "b", "c"], ["query", "a", "--batch"], ["query", "a", "--expect", "b"], ["edit", "a"], ["edit", "--expect", "b"], ["edit", "a", "--expect"], ["edit", "a", "b", "--batch"], ["edit", "--batch", "--expect", "b"], ["query", "a", "--fix"]]) {
    const got = await types(p.at, args);
    expect(args.join(" "), [got.exit, got.out, got.err.startsWith("types check ")], [2, "", true]);
  }
}

// Dois com o mesmo nome, em arquivos diferentes e no mesmo.
{
  const p = new Project({ "src/main.ty": "import { b } from \"./b.ty\";\nexport function main(): void { load(); b(); }\nfunction load(): void {}\n", "src/b.ty": "export function b(): void { load(); }\nfunction load(): void {}\n" });
  expect("ambíguo", await types(p.at, ["query", "load"]), { exit: 2, out: "src/main.ty#load\nsrc/b.ty#load\n", err: "types: there is more than one load:\n" });
  expect("ambíguo, em JSON", JSON.parse((await types(p.at, ["query", "load", "--json"])).out), { name: "load", several: ["src/main.ty#load", "src/b.ty#load"] });
  expect("cada um", JSON.parse((await types(p.at, ["query", "src/b.ty#load", "--json"])).out).calledBy.map((one: { at: string }) => one.at), ["src/b.ty:1:29"]);
  const two = new Project({ "src/main.ty": "export function main(): void { load(); }\nfunction load(): void {}\n// b\nfunction load(): void { }\n" });
  expect("no mesmo arquivo", (await types(two.at, ["query", "load"])).out, "src/main.ty:2#load\nsrc/main.ty:4#load\n");
  expect("no mesmo arquivo, com a linha", (await types(two.at, ["query", "src/main.ty:4#load"])).out.split("---\n")[1], "// b\nfunction load(): void { }\n");
  expect("apagar o repetido", (await types(two.at, ["edit", "src/main.ty:4#load", "--expect", hashOf("// b\nfunction load(): void { }")], "")).exit, 0);
  two.same("apagar o repetido", { "src/main.ty": "export function main(): void { load(); }\nfunction load(): void {}\n" });
}

// Um projeto com erros: o que não se sabe aparece como unknown, e só um erro novo impede a mudança.
{
  const text = "export function main(): void { a(); }\nfunction a(): void { missing(); b(); }\nfunction b(): void { c(); }\nfunction c(): void { const x: u32 = \"a\"; }\nfunction d(x: u32) void { b(); }\nfunction e(): void { print(\"1\"); }\n";
  const p = new Project({ "src/main.ty": text });
  const of = async (name: string) => JSON.parse((await types(p.at, ["query", name, "--json"])).out);
  const b = await of("b");
  expect("erro em quem ela chama", [b.signature, b.throws, b.uses, b.incomplete], ["function b(): void throws unknown uses unknown", ["unknown"], ["unknown"], ["src/main.ty"]]);
  expect("chamada que pode não ser", b.calledBy, [{ name: "a", test: false, at: "src/main.ty:2:33", how: "call" }, { name: "d", test: false, at: "src/main.ty:5:27", how: "unknown" }]);
  expect("sem erro", (await of("e")).signature, "function e(): void uses io.out");
  expect("que não pôde ser lida", (await of("d")).signature, "function d(x: u32) void throws unknown uses unknown");
  expect("os erros de antes não impedem", (await p.edit("e", "function e(): void { print(\"2\"); }")).exit, 0);
  p.same("os erros de antes não impedem", { "src/main.ty": text.replace("print(\"1\")", "print(\"2\")") });
  expect("dois iguais onde havia um", (await p.edit("c", "function c(): void { const x: u32 = \"a\"; const y: u32 = \"a\"; }")).exit, 1);
  expect("o mesmo erro em outra linha", (await p.edit("c", "function c(): void {\n\n  const x: u32 = \"a\";\n}")).exit, 0);
  expect("consertar", (await p.edit("d", "function d(x: u32): void { b(); }")).exit, 0);
  const cut = new Project({ "src/main.ty": "export function main(): void { }\nfunction a(): void { }\n/* b\nfunction c(): void { }\n" });
  expect("arquivo sem fim", (await types(cut.at, ["query", "a"])).out.includes("\nincomplete: src/main.ty\n"), true);
}

// Um import que falha esconde os erros de quem usa o nome. Consertar só ele não basta: os escondidos contam
// como novos, e `--batch` conserta tudo junto. Um import de um arquivo que não existe não se conserta aqui.
{
  const text = "import { twice } from \"./b.ty\";\nexport function main(): void uses io.out { first(); second(); }\nfunction first(): void { const x: string = twice(2); print(x); }\nfunction second(): void { const y: string = twice(3); print(y); }\n";
  const p = new Project({ "src/main.ty": text, "src/b.ty": "export function twic(x: u32): u32 { return x * 2; }\n" });
  const codes = (out: string) => out.trim().split("\n").map((line) => { const one = JSON.parse(line); return `${one.code} ${one.at}`; });
  expect("um só erro à vista", codes((await types(p.at, ["check", "--json"])).out), ["T0205 src/main.ty:1:10"]);
  const fixed = "export function twice(x: u32): u32 { return x * 2; }";
  const alone = await p.edit("twic", fixed, "--json");
  const [said, ...errors] = alone.out.trim().split("\n");
  expect("os escondidos", [alone.exit, JSON.parse(said!).refused, codes(errors.join("\n"))], [1, "these errors would appear, and not all are in what changes. `--batch` changes several declarations together:", ["T0302 src/main.ty:3:44", "T0302 src/main.ty:4:45"]]);
  p.same("os escondidos");
  const lines = [["twic", fixed], ["first", "function first(): void { const x = twice(2); print(x); }"], ["second", "function second(): void { const y = twice(3); print(y); }"]];
  const input: string[] = [];
  for (const [name, next] of lines) input.push(JSON.stringify({ name, expect: await p.hash(name!), text: next }));
  const all = await types(p.at, ["edit", "--batch"], input.join("\n"));
  expect("todos juntos", [all.exit, all.err], [0, ""]);
  p.same("todos juntos", { "src/b.ty": `${fixed}\n`, "src/main.ty": text.replaceAll(": string", "") });
  expect("sem erros", (await types(p.at, ["check"])).exit, 0);
}

// Um erro que já existia não pode esconder um novo: o que não se pode saber não é gravado.
{
  const hides = "an error that was already there hides a new one. `types check` shows it. Fix it before, or in the same `--batch`";
  const can = (name: string) => `${name}: it changes for others, and an error that was already there can hide a new one in them. \`types check\` shows it. Fix it before, or in the same \`--batch\``;
  const cases: { title: string; text: string; name: string; now: string; says: string | null; also?: [string, string] }[] = [
    { title: "o mesmo nome que não existe", text: "export function main(): void {}\nfunction a(): void { missing(); }\nfunction b(): void {}\n", name: "b", now: "function b(): void { missing(); }", says: hides },
    { title: "outra chamada na mesma instrução", text: "class Bad extends Error {}\nexport function main(): void {}\nfunction a(): void { const x: u32 = \"a\".repeat(b()); }\nfunction b(): usize { return 1; }\n", name: "b", now: "function b(): usize { throw new Bad(); }", says: can("b") },
    { title: "por outra função", text: "class Bad extends Error {}\nexport function main(): void {}\nfunction a(): void { const x: u32 = \"a\".repeat(c()); }\nfunction c(): usize { return b(); }\nfunction b(): usize { return 1; }\n", name: "b", now: "function b(): usize { throw new Bad(); }", says: null },
    { title: "por outra função, que diz que lança", text: "class Bad extends Error {}\nexport function main(): void {}\nfunction a(): void { const x: u32 = \"a\".repeat(c()); }\nfunction c(): usize { return try b(1); }\nfunction b(x: usize): usize { if (x > 1) { throw new Bad(); } return x; }\nclass Worse extends Error {}\n", name: "b", now: "function b(x: usize): usize { if (x > 1) { throw new Bad(); } if (x > 2) { throw new Worse(); } return x; }", says: can("b") },
    { title: "um campo que sai", text: "interface P { x: u32; y: u32; }\nexport function main(): void {}\nfunction a(p: P): void { const x: string = missing(p.y); }\n", name: "P", now: "interface P { x: u32; }", says: can("P") },
    { title: "uma função que sai", text: "export function main(): void {}\nfunction a(): void { const x: u32 = missing(b()); }\nfunction b(): u32 { return 1; }\n", name: "b", now: "", says: can("b") },
  ];
  for (const one of cases) {
    const p = new Project({ "src/main.ty": one.text });
    const got = await p.edit(one.name, one.now);
    expect(one.title, [got.exit, got.out, one.says === null ? "" : got.err], [1, "", one.says === null ? "" : `types: nothing changed: ${one.says}\n`]);
    p.same(one.title);
  }
  // O que não muda para os outros, ou não é usado onde há um erro, muda. E os erros se consertam um a um.
  const text = "interface P { x: u32; }\nexport function main(): void uses io.out { print(d(1)); }\nfunction a(): void { const x: u32 = \"a\".repeat(b()); }\nfunction b(): usize { const y: usize = true; return 1; }\nfunction c(): void { missing(); }\nfunction d(x: u32): u32 { return x; }\n";
  const p = new Project({ "src/main.ty": text });
  let now = text;
  for (const [name, from, to] of [
    ["d", "function d(x: u32): u32 { return x; }", "function d(x: u64): u64 { return x; }"],
    ["P", "interface P { x: u32; }", "interface P { x: u32; y: u32; }"],
    ["b", "function b(): usize { const y: usize = true; return 1; }", "function b(): usize { const y: usize = 1; return y; }"],
    ["c", "function c(): void { missing(); }", "function c(): void { b(); }"],
    ["a", "function a(): void { const x: u32 = \"a\".repeat(b()); }", "function a(): void { const x = \"a\".repeat(b()); }"],
  ] as const) {
    const got = await p.edit(name, to);
    expect(`um a um: ${name}`, [got.exit, got.err], [0, ""]);
    now = now.replace(from, to);
    p.same(`um a um: ${name}`, { "src/main.ty": now });
  }
}

// Os imports do texto novo: um arquivo que passa a vir antes de outro, um que exporta de outro sem importar
// nada, dois itens com o mesmo nome, e um import que a linguagem não tem.
{
  const lib = "export function one(): u32 { return 1; }\nexport function two(): u32 { return 2; }\n";
  const p = new Project({ "src/main.ty": "import { c } from \"./c.ty\";\nexport function main(): void uses io.out { print(c()); }\n", "src/a.ty": "export function a(): u32 { return 1; }\n", "src/b.ty": lib, "src/c.ty": "export function c(): u32 { return 1; }\n" });
  const first = await p.edit("c", "import { one } from \"./b.ty\";\nexport function c(): u32 { return one(); }");
  expect("outra ordem", [first.exit, first.err], [0, ""]);
  p.same("outra ordem", { "src/c.ty": "import { one } from \"./b.ty\";\n\nexport function c(): u32 { return one(); }\n" });

  const chance = await p.edit("main", "import { randomU64 } from \"std/random\";\nexport function main(): void uses io.out, random.read { print(randomU64()); print(c()); }");
  expect("outro módulo da biblioteca", [chance.exit, chance.err], [0, ""]);
  p.same("outro módulo da biblioteca", { "src/main.ty": "import { c } from \"./c.ty\";\nimport { randomU64 } from \"std/random\";\nexport function main(): void uses io.out, random.read { print(randomU64()); print(c()); }\n" });

  const again = new Project({ "src/main.ty": "// Header\n\n// what b has\nexport { one } from \"./b.ty\";\n\nexport function main(): void uses io.out {}\nfunction f(): u32 { return 1; }\n", "src/b.ty": lib });
  const lines = [["main", "import { two } from \"./b.ty\";\nexport function main(): void uses io.out { print(two()); }"], ["f", "import { two, one as uno } from \"./b.ty\";\nfunction f(): u32 { return two() + uno(); }"]];
  const input: string[] = [];
  for (const [name, next] of lines) input.push(JSON.stringify({ name, expect: await again.hash(name!), text: next }));
  const both = await types(again.at, ["edit", "--batch"], input.join("\n"));
  expect("import antes do export", [both.exit, both.err], [0, ""]);
  again.same("import antes do export", { "src/main.ty": "// Header\n\nimport { two, one as uno } from \"./b.ty\";\n\n// what b has\nexport { one } from \"./b.ty\";\n\nexport function main(): void uses io.out { print(two()); }\nfunction f(): u32 { return two() + uno(); }\n" });
  for (const line of ["import b from \"./b.ty\";", "import * as b from \"./b.ty\";", "import \"./b.ty\";"]) {
    const got = await again.edit("f", `${line}\nfunction f(): u32 { return 2; }`);
    expect(line, [got.exit, /T0102/.test(got.err)], [1, true]);
    again.same(line);
  }
}

// Uma resposta que não cabe em JSON é recusada antes de gravar.
{
  const p = new Project({ "src/main.ty": "export function main(): void {}\ntest(\"x\", () => {});\n" });
  const got = await types(p.at, ["edit", "x", "--expect", await p.hash("x"), "--json"], Buffer.from("test(\"\xe9\", () => {});", "latin1") as unknown as string);
  expect("texto fora de UTF-8", [got.exit, got.out, got.err], [1, "", "types: the program has text that is not UTF-8, which JSON cannot have\n"]);
  p.same("texto fora de UTF-8");
}

// Várias mudanças juntas, com CRLF e sem ele.
for (const ending of ["\n", "\r\n"]) {
  const lib = "// lib\nexport function twice(x: u32): u32 {\n  return x * 2;\n}\n\nexport const A: u32 = 1;\n".replaceAll("\n", ending);
  const user = "import {\n  twice,\n} from \"./lib.ty\";\n\nexport function main(): void {\n  print(twice(2));\n}\n".replaceAll("\n", ending);
  const p = new Project({ "src/main.ty": user, "src/lib.ty": lib });
  const batch = async (list: [string, string, string?][], ...more: string[]) => {
    const lines = [];
    for (const [name, text, hash] of list) lines.push(JSON.stringify({ name, expect: hash ?? await p.hash(name), text }));
    return await types(p.at, ["edit", "--batch", ...more], `${lines.join("\n")}\n`);
  };
  const title = (what: string) => `${what} (${ending === "\n" ? "LF" : "CRLF"})`;
  const [first, second]: [[string, string], [string, string]] = [["twice", "// lib\nexport function twice(x: u64): u64 {\n  return x * 2;\n}"], ["main", "import { A } from \"./lib.ty\";\nexport function main(): void {\n  print(twice(u64(A)));\n}"]];
  expect(title("uma só"), (await batch([first])).exit, 0);
  const wide = lib.replaceAll("u32 {", "u64 {").replace("x: u32", "x: u64");
  p.same(title("uma só"), { "src/lib.ty": wide });
  const back: [string, string] = ["twice", "// lib\nexport function twice(x: u32): u32 {\n  return x * 2;\n}"];
  const both = await batch([back, second], "--json");
  expect(title("juntas, com um erro"), both.exit, 1);
  p.same(title("juntas, com um erro"));
  const good = await batch([["twice", first[1].replace("x * 2", "x * 3")], second], "--json");
  expect(title("juntas"), good.exit, 0);
  const answers = good.out.trim().split("\n").map((line) => JSON.parse(line));
  expect(title("respostas"), answers.map((one) => [one.done, one.name, one.declarations[0].at, one.declarations[0].before]), [[true, "twice", "src/lib.ty:2:1", null], [true, "main", "src/main.ty:6:1", null]]);
  const now = user.replace(`  twice,${ending}`, `  twice,${ending}`).replace("  twice,", `  twice,${ending}  A,`).replace("twice(2)", "twice(u64(A))");
  p.same(title("juntas"), { "src/lib.ty": wide.replace("x * 2", "x * 3"), "src/main.ty": now });
  expect(title("a mesma duas vezes"), (await batch([["twice", ""], ["src/lib.ty#twice", ""]])).exit, 1);
  expect(title("um hash antigo"), (await batch([["twice", ""], ["main", "", "0"]])).exit, 1);
  for (const [what, text] of [["sem JSON", "nada\n"], ["sem mudanças", "\n"], ["campo a mais", "{\"name\":\"a\",\"expect\":\"b\",\"text\":\"\",\"x\":1}\n"], ["sem um campo", "{\"name\":\"a\",\"text\":\"\"}\n"]]) {
    expect(title(what!), (await types(p.at, ["edit", "--batch"], text!)).exit, 2);
  }
  p.same(title("nada muda"));
}

// Um dos arquivos não pode ser trocado: o que já mudou volta. O root pode tudo, então roda como outro.
if (!windows) {
  const p = new Project({ "src/main.ty": "import { a } from \"./x/a.ty\";\nexport function main(): void uses io.out { a(); }\n", "src/x/a.ty": "export function a(): void uses io.out { }\n" });
  const user = process.getuid?.() === 0 ? 65534 : undefined;
  chmodSync(folder, 0o755);
  chmodSync(join(p.at, "src"), 0o777);
  for (const name of ["src/main.ty", "src/x/a.ty"]) chmodSync(join(p.at, name), 0o666);
  chmodSync(join(p.at, "src/x"), 0o555); // aberto para escrever, mas sem lugar para o temporário
  const lines = [["main", p.files["src/main.ty"]!.split("\n")[1]!, "export function main(): void uses io.out { a(); a(); }"], ["a", "export function a(): void uses io.out { }", "export function a(): void uses io.out { print(\"1\"); }"]].map(([name, old, text]) => JSON.stringify({ name, expect: hashOf(old!), text }));
  const { spawnSync } = await import("node:child_process");
  const got = spawnSync(compiler, ["edit", "--batch"], { cwd: p.at, input: lines.join("\n"), encoding: "utf8", uid: user, gid: user });
  chmodSync(join(p.at, "src/x"), 0o755);
  expect("volta", [got.status, got.stdout, got.stderr.split("\n").slice(1).map((line) => line.replace(/^types: .*\/src\//, ""))], [1, "", ["main.ty: restored", "x/a.ty: unchanged", ""]]);
  p.same("volta");
}

// ---------------------------------------------------------------- os programas dos outros testes

let state = Number(options.seed) >>> 0;
const random = (n: number) => {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return Math.floor((state / 2 ** 32) * n);
};
const cases = ["programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt"].flatMap((name) =>
  readFileSync(join(import.meta.dirname, name), "latin1").replaceAll("\r\n", "\n").split(/^=== /m).slice(1).map((text) => {
    const [first, ...rest] = text.split(/^--- /m)[0]!.split("\n");
    return { name: `${name} ${first}`, text: rest.join("\n").replaceAll("\xc2\xa7", ""), wrong: name.startsWith("rejected") };
  }));

type Token = { text: string; at: number; end: number };
const SHAPE = /\/\/[^\n]*|\/\*[^]*?\*\/|"(?:\\.|[^"\\\n])*"|[A-Za-z_$][\w$]*|[^]/y;
function tokensOf(source: string): Token[] {
  const list: Token[] = [];
  const holes: number[] = [];
  let at = 0;
  while (at < source.length) {
    const start = at;
    if (source[at] === "`" || (source[at] === "}" && holes.at(-1) === 0)) {
      if (source[at] === "}") holes.pop();
      for (at++; at < source.length && source[at] !== "`" && !source.startsWith("${", at); at++) if (source[at] === "\\") at++;
      const opens = source[at] !== "`";
      at += opens ? 2 : 1;
      if (opens) holes.push(0);
      list.push({ text: "`", at: start, end: at });
      continue;
    }
    SHAPE.lastIndex = at;
    const text = SHAPE.exec(source)![0];
    at += text.length;
    if (holes.length > 0) holes[holes.length - 1]! += text === "{" ? 1 : text === "}" ? -1 : 0;
    if (!/^\s$/.test(text)) list.push({ text, at: start, end: at });
  }
  return list;
}
type Piece = { name: string; from: number; to: number; at: number; words: Token[] };
// As declarações de um programa certo: cada uma vai de uma palavra que a começa até a seguinte.
function piecesOf(source: string): Piece[] {
  const all = tokensOf(source);
  const pieces: Piece[] = [];
  let depth = 0;
  let before = ";";
  let current: Token[] = [];
  const isComment = (one: Token) => /^\/[/*]/.test(one.text);
  const close = () => {
    const words = current.filter((one) => !isComment(one));
    if (words.length === 0) return;
    const first = current.indexOf(words[0]!);
    let from = first;
    while (from > 0 && !/\n[ \t\r]*\n/.test(source.slice(current[from - 1]!.end, current[from]!.at))) from--;
    // O comentário do fim da linha é da declaração de antes, e já não está em current.
    const last = current.indexOf(words.at(-1)!);
    const line = source.indexOf("\n", words.at(-1)!.end);
    let to = last;
    if (current[last + 1] !== undefined && current.slice(last + 1).every(isComment)) while (current[to + 1] !== undefined && (line < 0 || current[to + 1]!.end <= line)) to++;
    const text = words.map((one) => one.text);
    const name = text[0] === "test" ? text[2]!.slice(1, -1) : text[text.findIndex((one) => ["function", "interface", "class", "const", "type"].includes(one)) + 1]!;
    pieces.push({ name, from: current[from]!.at, to: current[to]!.end, at: words[0]!.at, words });
    current = current.slice(to + 1);
  };
  for (const [i, one] of all.entries()) {
    if (!isComment(one)) {
      const starts = depth === 0 && (before === ";" || before === "}") && /^(export|function|interface|class|const|type|raw|test|import)$/.test(one.text);
      if (starts) {
        const above: Token[] = [];
        // Os comentários depois do fim da declaração de antes, em outra linha, são desta.
        const words = current.filter((other) => !isComment(other));
        const end = words.at(-1);
        if (end !== undefined) {
          const rest = current.slice(current.indexOf(end) + 1);
          const line = source.indexOf("\n", end.end);
          const own = rest.filter((other) => other.end <= line && source.slice(other.end, line).replace(/\/\*.*?\*\/|\/\/.*/g, "").trim() === "");
          above.push(...rest.slice(own.length));
          current = [...current.slice(0, current.indexOf(end) + 1), ...own];
          close();
          current = above;
        }
      }
      if ("{([".includes(one.text)) depth++;
      if ("})]".includes(one.text)) depth--;
      before = one.text;
    }
    current.push(all[i]!);
  }
  close();
  return pieces.filter((one) => one.words[0]!.text !== "import");
}

const lineOf = (source: string, at: number) => `${source.slice(0, at).split("\n").length}:${at - source.lastIndexOf("\n", at - 1)}`;
let asked = 0;
async function check({ name, text, wrong }: (typeof cases)[number], index: number): Promise<void> {
  const at = join(folder, `p${index}`);
  mkdirSync(at);
  const file = join(at, "x.ty");
  writeFileSync(file, text, "latin1");
  const before = await types(at, ["check", "x.ty", "--json"]);
  if (!expect(`${name}: sem passar de um limite do compilador`, before.exit === 3, false)) return;
  const syntax = /"code":"T01/.test(before.out);
  const pieces = syntax ? [] : piecesOf(text);
  if (syntax) {
    // Só não pode parar, nem gravar um erro novo.
    const names = [...new Set([...text.matchAll(/\b(?:function|const|interface|class|type) (\w+)/g)].map((one) => one[1]!))];
    const one = names[random(names.length)] ?? "main";
    const got = await types(at, ["query", one, "x.ty", "--json"]);
    if (got.exit !== 0 && got.exit !== 2) expect(`${name}: query ${one}`, got, "0 ou 2");
    if (got.exit === 0) {
      const found = JSON.parse(got.out) as { hash: string; text: string };
      expect(`${name}: o texto está no arquivo`, text.includes(found.text), true);
      expect(`${name}: por ela mesma`, (await types(at, ["edit", one, "--expect", found.hash, "x.ty"], found.text)).exit, 0);
      expect(`${name}: igual`, readFileSync(file, "latin1"), text);
    }
    return void rmSync(at, { recursive: true });
  }
  const plain = !pieces.some((one) => one.name.includes("\\")); // o nome de um teste pode ter escapes
  // `any` como nome é um engano de tipo, e não de sintaxe, mas a declaração também não vale.
  const some = pieces.filter((one) => plain && one.name !== "any" && pieces.filter((other) => other.name === one.name).length === 1);
  for (let i = 0; i < 3 && some.length > 0; i++) {
    const [one] = some.splice(random(some.length), 1) as [Piece];
    asked++;
    const title = `${name}: ${one.name}`;
    const got = await types(at, ["query", one.name, "x.ty", "--json"]);
    if (!expect(title, [got.exit, got.err], [0, ""])) continue;
    const found = JSON.parse(Buffer.from(got.out, "utf8").toString("latin1")) as { at: string; hash: string; text: string; signature: string; calledBy: { name: string; at: string; how: string }[] };
    const piece = text.slice(one.from, one.to);
    expect(`${title}: texto`, [found.at, found.text], [`x.ty:${lineOf(text, one.at)}`, piece]);
    if (!expect(`${title}: hash`, found.hash, hashOf(piece))) continue;
    if (!wrong && one.words.some((word) => word.text === "function")) {
      // Todo uso com ( é uma chamada, se nada mais no programa tem esse nome.
      const others = pieces.flatMap((other) => other.words.map((word, j) => ({ other, word, last: other.words[j - 1]?.text, next: other.words[j + 1]?.text }))).filter((use) => use.word.text === one.name && use.word.at !== one.words[one.words.findIndex((word) => word.text === "function") + 1]!.at);
      if (others.every((use) => use.last !== "." && use.next !== ":" && !["const", "let"].includes(use.last ?? ""))) {
        expect(`${title}: quem chama`, found.calledBy.map((use) => `${use.name} ${use.at}`), others.map((use) => `${use.other.name} x.ty:${lineOf(text, use.word.at)}`));
      }
    }
    const edit = (replaced: string) => types(at, ["edit", one.name, "--expect", found.hash, "x.ty"], Buffer.from(replaced, "latin1") as unknown as string);
    const [head, tail] = [text.slice(0, one.from), text.slice(one.to)];
    expect(`${title}: por ela mesma`, (await edit(piece)).exit, 0);
    expect(`${title}: igual`, readFileSync(file, "latin1"), text);
    // Depois de outra declaração na mesma linha, o comentário seria dela, e nada muda.
    const beside = /[^\s][ \t]*$/.test(head);
    const above = await edit(`// above\n${piece}\n`);
    expect(`${title}: com um comentário`, [above.exit, readFileSync(file, "latin1")], beside ? [1, text] : [0, `${head}// above\n${piece}${tail}`]);
    writeFileSync(file, text, "latin1");
    const cut = piece.slice(0, 1 + random(piece.length - 1));
    const result = await edit(cut);
    const now = readFileSync(file, "latin1");
    if (now !== text) {
      // Se gravou, só mudou o que devia, e nenhum erro apareceu.
      expect(`${title}: cortada`, [result.exit, now.startsWith(head), now.endsWith(tail.trimStart())], [0, true, true]);
      if (!wrong) expect(`${title}: cortada, sem erro novo`, (await types(at, ["check", "x.ty"])).exit, before.exit);
      writeFileSync(file, text, "latin1");
    } else if (cut.trim() !== piece) expect(`${title}: cortada e recusada`, result.exit, 1);
  }
  rmSync(at, { recursive: true });
}
const count = Math.min(Number(options.count), cases.length);
const chosen = new Set<number>();
while (chosen.size < count) chosen.add(random(cases.length));
const list = [...chosen];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let i = list.pop(); i !== undefined; i = list.pop()) await check(cases[i]!, i);
}));
if (!existsSync(folder)) throw new Error("a pasta de trabalho sumiu");
console.log(`${made} projetos, ${count} programas e ${asked} declarações deles, ${checks} conferências, ${failures} falhas`);
if (failures > 0) process.exit(1);
