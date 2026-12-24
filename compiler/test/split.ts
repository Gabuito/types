// Divisão sorteada: um programa dividido ao acaso em até oito módulos, com ciclos, `as` e
// reexportação, dá a mesma saída, os mesmos defeitos e as mesmas assinaturas que o arquivo único, e
// um programa errado, o mesmo erro na mesma posição. Os programas são os dos outros testes e os dos
// sorteios. Antes da divisão, toda função passa a declarar o que lança e usa, porque a que vai para
// outro módulo é exportada. Um programa errado é um destes com uma palavra trocada, ou um dos casos
// de rejected*.txt.
// Uso: node compiler/test/split.ts [--seed N] [--count N] [--wine] [--work PASTA]
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { compiler, exe, root, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "1000" }, wine: { type: "boolean", default: false }, work: { type: "string" } },
});
const folder = workFolder("split");
const wanted = Number(options.count);

type Outcome = { exit: number | string; stdout: string; stderr: string };
function start(command: string[], cwd: string): Promise<Outcome> {
  const [file, ...args] = wine ? [...wine.prefix, wine.loader, ...command] : command;
  return new Promise((resolve) => {
    const child = spawn(file!, args, { cwd, timeout: 60_000, stdio: ["pipe", "pipe", "pipe"] });
    const parts: [Buffer[], Buffer[]] = [[], []];
    child.stdout.on("data", (part) => parts[0].push(part));
    child.stderr.on("data", (part) => parts[1].push(part));
    child.stdin.on("error", () => {}); // terminou sem ler
    child.stdin.end("um\ndois 3\n");
    child.on("close", (code, signal) => {
      const [stdout, stderr] = parts.map((list) => Buffer.concat(list).toString("latin1").replaceAll("\r\n", "\n"));
      resolve({ exit: code ?? signal ?? "?", stdout: stdout!, stderr: stderr! });
    });
  });
}

class Random {
  state: number;
  constructor(seed: number) {
    this.state = seed;
  }
  below(n: number): number { // mulberry32
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  }
  chance(percent: number): boolean {
    return this.below(100) < percent;
  }
  pick<T>(list: readonly T[]): T {
    return list[this.below(list.length)]!;
  }
}

// ------------------------------------------------------------------ leitura do programa
// Os textos são lidos byte a byte (latin1), porque as colunas contam bytes.

type Token = { text: string; at: number };
// Palavras, números e sinais, também os de dentro de `${}`. Textos e comentários ficam de fora.
function tokensOf(text: string): Token[] {
  const tokens: Token[] = [];
  const braces: boolean[] = []; // se a chave abriu um ${
  let at = 0;
  const template = () => { // depois de ` ou de }
    while (at < text.length && text[at] !== "`") {
      if (text[at] === "\\") at++;
      else if (text.startsWith("${", at)) {
        at += 2;
        braces.push(true);
        return;
      }
      at++;
    }
    at++;
  };
  while (at < text.length) {
    const rest = text.slice(at, at + 4096);
    const skip = rest.match(/^(?:\s+|\/\/[^\n]*)/);
    if (skip) at += skip[0].length;
    else if (rest.startsWith("/*")) at = text.includes("*/", at + 2) ? text.indexOf("*/", at + 2) + 2 : text.length;
    else if (rest[0] === '"') at += rest.match(/^"(?:\\[^]|[^"\\])*"?/)![0].length;
    else if (rest[0] === "`") {
      at++;
      template();
    } else {
      const word = rest.match(/^(?:[A-Za-z_]\w*|\d[\w.]*|=>|===|!==|<=|>=|&&|\|\||\?\?|\?\.|\.\.\.|\+\+|--|[-+*/%&|^]=|[^])/)![0];
      if (word === "{") braces.push(false);
      if (word === "}" && braces.pop()) {
        at++;
        template();
        continue;
      }
      tokens.push({ text: word, at });
      at += word.length;
    }
  }
  return tokens;
}

type Declaration = { name: string; kind: string; exported: boolean; text: string; line: number; column: number; tokens: Token[] };
function declarationsOf(text: string): Declaration[] | null {
  const tokens = tokensOf(text);
  const found: Declaration[] = [];
  let i = 0;
  while (i < tokens.length) {
    const first = i;
    while (["export", "raw"].includes(tokens[i]?.text ?? "")) i++;
    const kind = tokens[i]?.text ?? "";
    if (!["function", "class", "interface", "type", "const"].includes(kind)) return null;
    const name = tokens[i + 1]?.text ?? "";
    if (!/^[A-Za-z_]/.test(name)) return null;
    let depth = 0;
    const closes = kind === "type" || kind === "const" ? ";" : "}";
    for (; i < tokens.length; i++) {
      const word = tokens[i]!.text;
      if ("([{".includes(word)) depth++;
      if (")]}".includes(word)) depth--;
      if (depth === 0 && word === closes) break;
    }
    if (i === tokens.length) return null;
    i++;
    const at = tokens[first]!.at;
    const start = text.lastIndexOf("\n", at - 1) + 1;
    found.push({
      name, kind, exported: tokens[first]!.text === "export", text: text.slice(at, tokens[i - 1]!.at + 1),
      line: text.slice(0, at).split("\n").length, column: at - start, tokens: tokens.slice(first, i).map((token) => ({ text: token.text, at: token.at - at })),
    });
  }
  return new Set(found.map((one) => one.name)).size === found.length ? found : null;
}

// ------------------------------------------------------------------ divisão

type Module = { path: string; text: string; lines: number[] }; // lines: a linha do arquivo único, ou 0
// declarations: as do arquivo único, na ordem em que o compilador as lê na divisão, porque de vários
// erros ele mostra o primeiro.
type Division = { modules: Module[]; aliases: Map<string, string>; declarations: Declaration[] };

// Um nome que só aparece onde é o da declaração pode ter outro no arquivo.
function canRename(declarations: Declaration[], name: string): boolean {
  return declarations.every(({ tokens }) => tokens.every(({ text }, i) => {
    const before = tokens[i - 1]?.text ?? "";
    const after = tokens[i + 1]?.text ?? "";
    return text !== name || !([".", "?.", "const", "let", "{"].includes(before) || [":", "?"].includes(after) || (before === "," && [",", "}"].includes(after)));
  }));
}

function divide(declarations: Declaration[], random: Random): Division {
  const count = Math.min(declarations.length, 2 + random.below(7));
  const paths = ["main.ty", ...Array.from({ length: count - 1 }, (_, i) => random.pick([`m${i}.ty`, `lib/m${i}.ty`, `lib/deep/m${i}.ty`]))];
  const home = new Map(declarations.map((one) => [one.name, one.name === "main" ? 0 : random.below(count)]));
  const all = new Set(declarations.map((one) => one.name));
  const taken = new Set(declarations.flatMap((one) => one.tokens.map((token) => token.text)));
  const aliases = new Map<string, string>();
  const exported: Map<string, number>[] = paths.map(() => new Map()); // reexportações: nome e de onde
  const imports: Map<string, { from: number; as: string }>[] = [];

  for (let here = 0; here < count; here++) {
    const mine = declarations.filter((one) => home.get(one.name) === here);
    const needs = new Set(mine.flatMap((one) => one.tokens.map((token) => token.text)).filter((word) => all.has(word) && home.get(word) !== here && word !== "main"));
    const list = new Map<string, { from: number; as: string }>();
    for (const name of needs) {
      let from = home.get(name)!;
      for (let step = 0; step < 3 && random.chance(20); step++) { // por outro módulo, que o exporta de novo
        const through = random.below(count);
        if (through === home.get(name) || through === from || exported[through]!.has(name)) break;
        exported[through]!.set(name, from);
        from = through;
      }
      let as = name;
      if (name.length > 2 && random.chance(25) && canRename(mine, name)) { // do mesmo tamanho, para as colunas não mudarem
        const other = `${"QZXWKJ"[random.below(6)]}${"qzxwkj"[random.below(6)]}${name.slice(2)}`;
        if (!taken.has(other)) {
          as = other;
          taken.add(other);
          aliases.set(other, name);
        }
      }
      list.set(name, { from, as });
    }
    imports.push(list);
  }

  // Quem é importado precisa ser alcançado a partir do principal; senão, não faz parte do programa.
  const links: number[][] = paths.map(() => []);
  const drafts = paths.map((path, here) => {
    const lines: [Declaration, number][] = []; // de cada linha: a declaração e a linha dela
    const text: string[] = [];
    const add = (part: string, one?: Declaration) => part.split("\n").forEach((piece, i) => {
      if (one) lines[text.length] = [one, i];
      text.push(piece);
    });
    const to = (other: number) => {
      links[here]!.push(other);
      const up = "../".repeat(path.split("/").length - 1);
      return JSON.stringify(`${up || "./"}${paths[other]}`);
    };
    for (const [name, { from, as }] of imports[here]!) add(`import { ${name}${as === name ? "" : ` as ${as}`} } from ${to(from)};`);
    if (here === 0) { // um módulo que ninguém nomeia é importado pelo principal
      const reached = new Set([0]);
      const reach = (from: number) => [...imports[from]!.values()].map((one) => one.from).concat([...exported[from]!.values()]).forEach((other) => {
        if (reached.has(other)) return;
        reached.add(other);
        reach(other);
      });
      reach(0);
      paths.forEach((_, other) => {
        const some = declarations.find((one) => home.get(one.name) === other && one.name !== "main");
        if (reached.has(other) || !some) return;
        add(`export { ${some.name} } from ${to(other)};`);
        reached.add(other);
        reach(other);
      });
    }
    for (const [name, from] of exported[here]!) add(`export { ${name} } from ${to(from)};`);
    for (const one of declarations) {
      if (home.get(one.name) !== here) continue;
      if (!one.exported) add("export", one);
      let part = one.text;
      for (const { text: word, at } of [...one.tokens].reverse()) {
        const as = imports[here]!.get(word)?.as;
        if (as !== undefined && as !== word) part = part.slice(0, at) + as + part.slice(at + word.length);
      }
      add(" ".repeat(one.column) + part, one);
    }
    return { path, text: `${text.join("\n")}\n`, lines };
  });
  const order = [0];
  for (const here of order) for (const other of links[here]!) if (!order.includes(other)) order.push(other);
  const places = new Map<Declaration, number>();
  let line = 1;
  const ordered = order.flatMap((here) => declarations.filter((one) => home.get(one.name) === here)).map((one) => {
    places.set(one, line);
    line += one.text.split("\n").length;
    return { ...one, line: places.get(one)! };
  });
  const modules = drafts.map(({ path, text, lines }): Module => ({ path, text, lines: Array.from(lines, (one) => (one ? places.get(one[0])! + one[1] : 0)) }));
  return { modules, aliases, declarations: ordered };
}

function write(at: string, modules: { path: string; text: string }[]): void {
  mkdirSync(join(at, "lib/deep"), { recursive: true });
  for (const { path, text } of modules) writeFileSync(join(at, path), text, "latin1");
}

// As posições do programa dividido, como as do arquivo único.
function whole(text: string, { modules, aliases }: Division): string {
  const lines = text.replace(/^((?:lib\/)?(?:deep\/)?\w+\.ty):.*$/gm, (all, here: string) => all.replace(/on line (\d+)(?: of ([\w/]+\.ty))?/g, (same, line: string, path?: string) => {
    const there = modules.find((one) => one.path === (path ?? here))?.lines[Number(line) - 1];
    return there ? `on line ${there}` : same;
  }));
  const places = lines.replace(/((?:lib\/)?(?:deep\/)?\w+\.ty):(\d+):(\d+)/g, (all, path: string, line: string, column: string) => {
    const there = modules.find((one) => one.path === path)?.lines[Number(line) - 1];
    return there ? `main.ty:${there}:${column}` : all;
  });
  return places.replace(/[A-Za-z_]\w*/g, (word) => aliases.get(word) ?? word);
}

// Uma por linha. A de uma função exportada na divisão começa na linha de cima.
function signatures(text: string, declarations: Declaration[]): string[] {
  const starts = new Map(declarations.map((one) => [`main.ty:${one.line}:1`, `main.ty:${one.line}:${one.column + 1}`]));
  return text.split("\n").filter(Boolean).map((line) => {
    const { from: _, ...one } = JSON.parse(line);
    one.signature = one.signature.replace(/^export /, "");
    one.at = one.literal ? one.at : starts.get(one.at) ?? one.at;
    return JSON.stringify(one);
  }).sort();
}

// ------------------------------------------------------------------ programas

const sources: { name: string; text: string }[] = [];
const wrongs: { name: string; text: string }[] = [];
const cases = (name: string) => readFileSync(join(import.meta.dirname, name), "latin1").split(/^=== /m).slice(1).map((text) => {
  const end = text.indexOf("\n");
  const clean = text.slice(end + 1).replace(/^--- [^]*/m, "").replace("\xc2\xa7", "");
  return { name: `${name}: ${text.slice(0, end)}`, text: clean.includes("function main") ? clean : `${clean}\nexport function main(): void { }\n` };
});
for (const name of readdirSync(join(root, "tests/programs"))) sources.push({ name, text: readFileSync(join(root, "tests/programs", name, "main.ty"), "latin1") });
for (const name of ["programs.txt", "programs-1.txt", "programs-2.txt"]) sources.push(...cases(name));
for (const name of ["rejected.txt", "rejected-1.txt", "rejected-2.txt"]) wrongs.push(...cases(name).filter((one) => !one.text.startsWith("#nomain")));
const each = String(Math.ceil(wanted / 5));
await Promise.all(["fuzz", "fuzz-managed", "fuzz-passing"].map(async (name) => {
  const at = join(folder, name);
  const drawn = await new Promise<number | null>((resolve) => spawn(process.execPath, [join(import.meta.dirname, `${name}.ts`), "--seed", String(Number(options.seed) * 10_000), "--count", each, "--keep", at], { stdio: "ignore" }).on("close", resolve));
  if (drawn !== 0) throw new Error(`${name}.ts falhou`);
  for (const file of readdirSync(at)) if (file.endsWith(".ty")) sources.push({ name: `${name} ${file}`, text: readFileSync(join(at, file), "latin1") });
}));

// ------------------------------------------------------------------ conferência

let failures = 0;
const counts = { divided: 0, wrong: 0, undeclared: 0, alone: 0, unwritten: 0, defects: 0, modules: 0, aliases: 0 };
function fail(name: string, detail: string, division: Division): void {
  failures++;
  if (failures > 5) return;
  const kept = workFolder("split-failure");
  write(kept, division.modules);
  console.log(`FALHOU ${name}: ${kept}\n${detail}`);
}
const inOrder = (text: string) => text.split("\n").sort().join("\n"); // a dos arquivos muda a dos erros
const same = (a: Outcome, b: Outcome, division: Division) => a.exit === b.exit && a.stdout === b.stdout && inOrder(a.stderr) === inOrder(whole(b.stderr, division));
const show = (one: Outcome, division?: Division) => `${one.exit} ${(division ? whole(one.stderr, division) : one.stderr).trim().slice(0, 400)} ${JSON.stringify(one.stdout.slice(0, 300))}`;

// O programa com o que cada função lança e usa escrito nela, se der para escrever.
async function declared(text: string, at: string): Promise<Declaration[] | null> {
  if (declarationsOf(text) === null) return null;
  write(at, [{ path: "main.ty", text }]);
  const result = await start([compiler, "signatures", "main.ty"], at);
  if (result.exit !== 0) return null;
  const lines = text.split("\n");
  for (const [, line, signature] of result.stdout.matchAll(/^main\.ty:(\d+):1: ((?!\().*)$/gm)) {
    const first = Number(line) - 1;
    let last = first;
    while (!lines[last]!.includes("{")) last++;
    const open = lines[last]!.indexOf("{");
    for (let i = first; i < last; i++) lines[i] = "";
    lines[last] = `${signature} ${lines[last]!.slice(open)}`;
  }
  // Um nome que o programa esconde, como o de um erro predefinido, não pode ser escrito ali.
  const found = declarationsOf(lines.join("\n"));
  if (found !== null) write(at, [{ path: "main.ty", text: joined(found) }]);
  if (found !== null && (await start([compiler, "check", "main.ty"], at)).exit === 0) return found;
  counts.unwritten++;
  return null;
}

// O arquivo único com as declarações nos mesmos lugares.
function joined(declarations: Declaration[]): string {
  let text = "";
  let line = 1;
  let column = 0;
  for (const one of declarations) {
    if (one.line > line) column = 0;
    text += "\n".repeat(one.line - line) + " ".repeat(one.column - column) + one.text;
    const parts = one.text.split("\n");
    line = one.line + parts.length - 1;
    column = parts.length === 1 ? one.column + one.text.length : parts.at(-1)!.length;
  }
  return `${text}\n`;
}

async function checkGood(name: string, declarations: Declaration[], random: Random, at: string): Promise<void> {
  const division = divide(declarations, random);
  declarations = division.declarations;
  write(join(at, "one"), [{ path: "main.ty", text: joined(declarations) }]);
  write(join(at, "many"), division.modules);
  const [one, many] = [join(at, "one"), join(at, "many")];
  const build = (where: string) => start([compiler, "build", "main.ty", "--debug-alloc", "-o", `main${exe}`], where);
  const list = (where: string) => start([compiler, "signatures", "main.ty", "--json"], where);
  const [a, b, c, d] = await Promise.all([build(one), build(many), list(one), list(many)]);
  if (a.exit !== 0) throw new Error(`${name}: ${a.stderr}`);
  counts.divided++;
  counts.modules += division.modules.length;
  counts.aliases += division.aliases.size;
  if (!same(a, b, division)) return fail(name, `  esperado: ${show(a)}\n  obtido:   ${show(b, division)}`, division);
  const [x, y] = [signatures(c.stdout, declarations), signatures(whole(d.stdout, division), declarations)];
  const other = x.findIndex((line, i) => line !== y[i]);
  if (other >= 0 || x.length !== y.length) return fail(name, `  assinatura: ${x[other]}\n  obtida:     ${y[other]}`, division);
  const [e, f] = await Promise.all([start([join(one, `main${exe}`)], one), start([join(many, `main${exe}`)], many)]);
  if (e.exit === 101) counts.defects++;
  if (!same(e, f, division)) fail(name, `  esperado: ${show(e)}\n  obtido:   ${show(f, division)}`, division);
}

// O erro fica no mesmo lugar, com o mesmo código, e, se nenhum nome mudou, a mesma mensagem.
async function checkWrong(name: string, declarations: Declaration[], random: Random, at: string, isDeclared: boolean): Promise<void> {
  const division = divide(declarations, random);
  write(join(at, "one"), [{ path: "main.ty", text: joined(division.declarations) }]);
  const a = await start([compiler, "check", "main.ty"], join(at, "one"));
  if (a.exit === 0) return;
  write(join(at, "many"), division.modules);
  const b = await start([compiler, "check", "main.ty"], join(at, "many"));
  // O nome de main e os que nenhum programa pode declarar também não podem ser importados.
  const alone = declarations.some((one) => one.name !== "main" && one.tokens.some((token) => token.text === "main")) || /is predefined, so it cannot be declared|expected a name/.test(a.stderr);
  if (same(a, b, division)) counts.wrong++;
  else if (alone) counts.alone++;
  else if (!isDeclared && /T0502|T0601/.test(b.stderr)) counts.undeclared++;
  else fail(name, `  esperado: ${show(a)}\n  obtido:   ${show(b, division)}`, division);
}

// Troca uma palavra do corpo de uma declaração por outra do programa.
function broken(declarations: Declaration[], random: Random): Declaration[] {
  const words = declarations.flatMap((one) => one.tokens.map((token) => token.text)).filter((word) => /^\w/.test(word));
  const which = random.below(declarations.length);
  const one = declarations[which]!;
  const isOpen = (text: string) => /^[()[\]{};,`]$/.test(text);
  const from = one.tokens.findIndex((token) => token.text === one.name) + 1;
  const places = one.tokens.map((_, i) => i).filter((i) => i >= from && !isOpen(one.tokens[i]!.text));
  if (!places.length) return declarations;
  const token = one.tokens[random.pick(places)]!;
  const other = /^\w/.test(token.text) ? (random.chance(25) ? "" : random.pick(words)) : random.pick(["+", "-", "===", "<", "&&", ".", ":", "="]);
  const text = one.text.slice(0, token.at) + other + one.text.slice(token.at + token.text.length);
  return declarations.map((each, i) => i === which ? { ...one, text, tokens: tokensOf(text) } : each);
}

const ready: { name: string; declarations: Declaration[] }[] = [];
async function worker(jobs: (() => Promise<void>)[]): Promise<void> {
  for (let job = jobs.pop(); job !== undefined && failures < 5; job = jobs.pop()) await job();
}
const spread = (jobs: (() => Promise<void>)[]) => Promise.all([1, 2, 3, 4].map(() => worker(jobs)));
let work = 0;
const place = () => {
  const at = join(folder, `case${work++}`);
  mkdirSync(at);
  return at;
};
const inPlace = async (action: (at: string) => Promise<void>) => {
  const at = place();
  await action(at);
  rmSync(at, { recursive: true });
};
await spread(sources.map((source) => () => inPlace(async (at) => {
  const declarations = await declared(source.text, at);
  if (declarations !== null && declarations.length > 1) ready.push({ name: source.name, declarations });
})));
ready.sort((a, b) => (a.name < b.name ? -1 : 1));
if (failures === 0) {
  const base = Number(options.seed) * 1_000_000;
  await spread(Array.from({ length: wanted }, (_, i) => () => inPlace((at) => {
    const { name, declarations } = ready[i % ready.length]!;
    return checkGood(`${name} (${i})`, declarations, new Random(base + i), at);
  })));
  const listed = wrongs.flatMap(({ name, text }, i) => {
    const declarations = declarationsOf(text);
    return declarations === null || declarations.length < 2 ? [] : [() => inPlace((at) => checkWrong(name, declarations, new Random(base + i), at, false))];
  });
  await spread(listed);
  for (let i = 0; counts.wrong < wanted && failures < 5; i += 100) {
    await spread(Array.from({ length: 100 }, (_, j) => () => inPlace((at) => {
      const random = new Random(-base - i - j);
      const { name, declarations } = random.pick(ready);
      return checkWrong(`${name} (errado ${i + j})`, broken(declarations, random), random, at, true);
    })));
  }
}
rmSync(folder, { recursive: true, force: true });
console.log(`${counts.divided} divisões de ${ready.length} programas (de ${counts.unwritten} outros, as assinaturas não puderam ser escritas), em média ${(counts.modules / counts.divided).toFixed(1)} módulos, ${counts.aliases} nomes com \`as\`, ${counts.defects} defeitos; ${counts.wrong} programas errados, e ${counts.undeclared} em que a função exportada precisava declarar mais, ou ${counts.alone} com um nome que não se importa; ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
