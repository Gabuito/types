// An unused declaration does not change the answer of the rest of the program. Adds unused unions, interfaces and
// other types, made with the types that the program already has, and demands the same error at the same
// position or the same bytes in the executable. If the bytes change, because the executable carries the texts
// of the literal types, it demands the same output. The programs are those of the other tests and random ones: the
// random ones store, separate by case and change what came from read-only parameters. The
// accepted ones also run, and no parameter can have changed.
// Usage: node compiler/test/unused.ts [--seed N] [--count N] [--wine] [--compiler FILE] [--work DIR]
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler as built, exe, root, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" },
    count: { type: "string", default: "1500" },
    wine: { type: "boolean", default: false },
    compiler: { type: "string", default: built },
    work: { type: "string" },
  },
});
const folder = workFolder("unused");
const file = join(folder, "case.ty");
const program = join(folder, `case${exe}`);
const launch = (...command: string[]) => run(wine ? [...wine.prefix, wine.loader, ...command] : command, "", { timeoutMs: 60_000, cwd: folder });

let state = Number(options.seed) * 7919 + 1;
function below(n: number): number {
  state = (state * 48271) % 2147483647;
  return Math.floor(state / 7) % n;
}
const pick = <T>(list: readonly T[]): T => list[below(list.length)]!;
const chance = (percent: number) => below(100) < percent;

let failures = 0;
function fail(name: string, detail: string, text: string): void {
  failures++;
  if (failures <= 5) console.log(`FALHOU ${name}\n${detail}\n${text}\n`);
}

// ------------------------------------------------------------------ unused declarations

// Interfaces written in a simple form, with a single field that tells them apart.
function tagged(text: string): { name: string; tag: string; value: string }[] {
  const found = [];
  for (const [, name, body] of text.matchAll(/^interface (\w+) \{([^{}]*)\}/gm)) {
    const tags = [...body!.matchAll(/(\w+): ("[^"]*")(?=\s*[;,}]|\s*$)/g)];
    if (tags.length === 1) found.push({ name: name!, tag: tags[0]![1]!, value: tags[0]![2]! });
  }
  return found;
}

function unused(text: string): string {
  const cases = tagged(text);
  const lines = ['interface Zq1 { readonly zk: "a"; n: u32; }', 'interface Zq2 { readonly zk: "b"; n: u32; }', "type Zq3 = Zq1 | Zq2;", "interface Zq4 { all: Zq3[]; }"];
  // A case of a generic union cannot gain the type of a use that is somewhere else.
  for (const [, name, list] of text.matchAll(/^(?:export )?type (\w+)<([\w, ]+)> =/gm)) {
    if (!list!.includes(" extends ")) lines.push(`interface Zq8${name} { it: ${name}<${list!.split(",").map(() => "u32").join(", ")}>; }`);
  }
  for (const tag of new Set(cases.map((item) => item.tag))) {
    const same = cases.filter((item) => item.tag === tag);
    const parts = [...new Map(same.map((item) => [item.value, item.name])).values()];
    if (same.length < 2) lines.push(`interface Zq5${tag} { readonly ${tag}: "zq"; n: u32; }`);
    if (parts.length < 2) parts.push(`{ readonly ${tag}: "zq2"; n: u32 }`);
    lines.push(`type Zq6${tag} = ${parts.join(" | ")};`, `interface Zq7${tag} { all: Zq6${tag}[]; one: Zq6${tag}; }`);
  }
  return lines.join("\n") + "\n";
}

type Answer = { ok: boolean; text: string };
function answer(text: string): Answer {
  writeFileSync(file, text);
  const result = launch(options.compiler, "build", file, "-o", program);
  if (result.exit === 0) return { ok: true, text: readFileSync(program).toString("latin1") };
  return { ok: false, text: `código ${result.exit ?? result.failure} ${result.stdout}${result.stderr}` };
}
function outcome(it: Answer): string {
  writeFileSync(program, Buffer.from(it.text, "latin1"));
  const { exit, failure, stdout, stderr } = launch(program);
  return JSON.stringify({ exit, failure, stdout, stderr });
}
const shown = (it: Answer) => (it.ok ? `aceito, com ${it.text.length} bytes` : it.text.trim());

let accepted = 0;
let refused = 0;
function compare(name: string, text: string): Answer {
  const whole = text.endsWith("\n") ? text : `${text}\n`;
  const before = answer(whole);
  // An error that only appears at the end of the file moves with any added text.
  const lines = whole.split("\n").length;
  const line = Number(/:(\d+):\d+: /.exec(before.text)?.[1] ?? 0);
  if (!before.ok && line >= lines) return before;
  if (before.ok) accepted++;
  else refused++;
  const more = whole + unused(whole);
  const after = answer(more);
  const same = before.ok === after.ok && (before.text === after.text || (before.ok && outcome(before) === outcome(after)));
  if (!same) fail(name, `  sem: ${shown(before)}\n  com: ${shown(after)}`, more);
  return before;
}

// ------------------------------------------------------------------ random programs

const kinds = ["Circle", "Square", "Dot", "Line"] as const;
type Kind = (typeof kinds)[number];
const unions: { [name: string]: readonly Kind[] } = { Shape: ["Circle", "Square"], Mark: ["Circle", "Dot", "Line"], Any: kinds };
const holders: { [name: string]: { [field: string]: string } } = {
  Box: { shape: "Shape", c: "Circle", all: "Mark[]" },
  Pair: { a: "Circle", b: "Square" },
  Deep: { box: "Box", list: "Square[]" },
};
const own = (kind: string) => kind[0]!.toLowerCase();
const types = [...kinds, ...Object.keys(unions), ...Object.keys(holders), "Shape[]", "Circle[]", "Any[]"];
const casesOf = (type: string): readonly string[] => unions[type] ?? ((kinds as readonly string[]).includes(type) ? [type] : []);
const fits = (from: string, to: string) => from === to || (casesOf(from).length === 1 && casesOf(to).includes(from));

const header = [
  ...kinds.map((kind) => `interface ${kind} { readonly kind: "${kind}"; x: u32; ${own(kind)}: u32; }`),
  ...Object.entries(unions).map(([name, cases]) => `type ${name} = ${cases.join(" | ")};`),
  ...Object.entries(holders).map(([name, fields]) => `interface ${name} { ${Object.entries(fields).map(([field, type]) => `${field}: ${type};`).join(" ")} }`),
];
const isUsed = (name: string, text: string) => new RegExp(`\\b${name}\\b`).test(text);

interface Name { name: string; type: string; param: boolean; changes: boolean; maybe?: boolean }

class Body {
  names: Name[];
  lines: string[] = [];
  count = 0;
  constructor(names: Name[]) {
    this.names = names;
  }

  // A path that starts at a name, with the type.
  paths(from: Name[] = this.names): { text: string; type: string; root: Name; whole: boolean }[] {
    const found: { text: string; type: string; root: Name; whole: boolean }[] = [];
    const visit = (text: string, type: string, at: Name, whole: boolean) => {
      found.push({ text, type, root: at, whole });
      if (type.endsWith("[]")) visit(`${text}[0]`, type.slice(0, -2), at, false);
      for (const [field, inner] of Object.entries(holders[type] ?? {})) visit(`${text}.${field}`, inner, at, false);
    };
    for (const name of from) visit(name.maybe ? `${name.name}!` : name.name, name.type, name, !name.maybe);
    return found;
  }

  // A value of the type. An object with others inside is never a second variable of the same local
  // object, which is one of the known exits: it comes from a parameter or is new.
  value(type: string, depth = 0): string {
    const flat = casesOf(type).length > 0;
    const known = this.paths().filter((path) => fits(path.type, type) && (flat || path.root.param));
    if (known.length > 0 && chance(depth === 0 ? 75 : 60)) return pick(known).text;
    if (flat) {
      const kind = pick(casesOf(type));
      return `{ kind: "${kind}", x: 1, ${own(kind)}: 1 }`;
    }
    if (type.endsWith("[]")) return `[${Array.from({ length: 1 + below(2) }, () => this.value(type.slice(0, -2), depth + 1)).join(", ")}]`;
    return `{ ${Object.entries(holders[type]!).map(([field, inner]) => `${field}: ${this.value(inner, depth + 1)}`).join(", ")} }`;
  }

  change(indent: string): void {
    const places = this.paths().filter((path) => casesOf(path.type).length > 0);
    const local = places.filter((path) => !path.root.param); // changing a parameter directly is the simplest refusal
    const place = pick(local.length > 0 && chance(97) ? local : places);
    const cases = casesOf(place.type);
    const by = 1 + below(9);
    const what = below(10);
    if (place.root.maybe && what < 6) {
      const { name, type } = place.root;
      const test = chance(50) ? ` && ${name}.kind === "${pick(cases)}"` : "";
      this.lines.push(chance(40) ? `${indent}maybe${type}(ref ${name});` : `${indent}if (${name} !== null${test}) ${name}.x += ${by};`);
    } else if (cases.length > 1 && place.whole && what < 5) {
      const kind = pick(cases);
      if (chance(30)) this.lines.push(`${indent}switch (${place.text}.kind) { case "${kind}": ${place.text}.${own(kind)} += ${by}; break; default: ${chance(50) ? `${place.text}.x += ${by}; ` : ""}break; }`);
      else if (chance(30)) this.lines.push(`${indent}if (${place.text}.kind !== "${kind}") ${place.text}.x += ${by};`);
      else this.lines.push(`${indent}if (${place.text}.kind === "${kind}") ${place.text}.${chance(50) ? own(kind) : "x"} += ${by};`);
    } else if (what < 8) {
      this.lines.push(`${indent}${place.text}.${cases.length === 1 && chance(50) ? own(place.type) : "x"} += ${by};`);
    } else {
      const wanted = pick(Object.keys(unions).filter((name) => name === place.type).concat(cases.length === 1 ? [place.type] : []));
      this.lines.push(place.root.maybe ? `${indent}maybe${wanted}(ref ${place.root.name});` : `${indent}grow${wanted}(ref ${place.text});`);
    }
  }

  step(indent: string, depth: number): void {
    const what = below(10);
    const local = this.names.filter((name) => !name.param);
    if (what < 4) {
      const type = pick(types);
      const name = `v${this.count++}`;
      if (casesOf(type).length > 0 && chance(25)) { // always with a value, because n is 2
        this.lines.push(`${indent}const ${name}: ${type} | null = n > 1 ? ${this.value(type)} : null;`);
        this.names.push({ name, type, param: false, changes: false, maybe: true });
        return;
      }
      const changes = casesOf(type).length > 0 && chance(40);
      this.lines.push(`${indent}${changes ? "let" : "const"} ${name}: ${type} = ${this.value(type)};`);
      this.names.push({ name, type, param: false, changes });
    } else if (what < 6 && local.length > 0) {
      const places = this.paths(local).filter((path) => casesOf(path.type).length > 0 && !path.root.maybe && (path.root.changes || !path.whole));
      if (places.length === 0) return;
      const place = pick(places);
      this.lines.push(`${indent}${place.text} = ${this.value(place.type)};`);
    } else if (what < 7 && depth < 2) {
      this.lines.push(`${indent}${chance(50) ? `for (let i${depth}: u32 = 0; i${depth} < 2; i${depth}++)` : `if (n > ${below(3)})`} {`);
      const seen = this.names.length;
      for (let i = 1 + below(3); i > 0; i--) this.step(`${indent}  `, depth + 1);
      this.names.length = seen;
      this.lines.push(`${indent}}`);
    } else if (this.paths(chance(5) ? this.names : local).some((path) => casesOf(path.type).length > 0)) {
      this.change(indent);
    }
  }
}

function fresh(type: string): string {
  const cases = casesOf(type);
  if (cases.length > 0) return cases.map((kind) => `{ kind: "${kind}", x: 1, ${own(kind)}: 1 }`)[below(cases.length)]!;
  if (type.endsWith("[]")) return `[${fresh(type.slice(0, -2))}]`;
  return `{ ${Object.entries(holders[type]!).map(([field, inner]) => `${field}: ${fresh(inner)}`).join(", ")} }`;
}

// What is seen of the value: the sum of each of its numbers, in order, with different weights.
function digests(): string[] {
  const lines = [];
  for (const [name, cases] of Object.entries(unions)) {
    lines.push(`function see${name}(v: ${name}): u64 { switch (v.kind) { ${cases.map((kind) => `case "${kind}": return see${kind}(v);`).join(" ")} } }`);
    lines.push(`function grow${name}(ref v: ${name}): void { v.x += 1; }`);
  }
  for (const kind of kinds) {
    lines.push(`function see${kind}(v: ${kind}): u64 { return u64(v.x) * 1000 + u64(v.${own(kind)}); }`);
    lines.push(`function grow${kind}(ref v: ${kind}): void { v.${own(kind)} += 1; }`);
  }
  for (const name of [...kinds, ...Object.keys(unions)]) lines.push(`function maybe${name}(ref v: ${name} | null): void { if (v !== null) v.x += 1; }`);
  for (const [name, fields] of Object.entries(holders)) {
    lines.push(`function see${name}(v: ${name}): u64 { return ${Object.entries(fields).map(([field, type]) => see(`v.${field}`, type)).join(" + ")}; }`);
  }
  return lines;
}
const see = (text: string, type: string) => (type.endsWith("[]") ? `see${type.slice(0, -2)}(${text}[0])` : `see${type}(${text})`);

function generate(): string {
  const params: Name[] = Array.from({ length: 1 + below(2) }, (_, i) => ({ name: `p${i}`, type: pick(types), param: true, changes: false }));
  const body = new Body([...params]);
  for (let i = 3 + below(6); i > 0; i--) body.step("  ", 0);
  const code = [
    `function f(${params.map((param) => `${param.name}: ${param.type}`).join(", ")}, n: u32): void {`,
    ...body.lines,
    "}",
    "export function main(): void uses io.out {",
    ...params.map((param) => `  const ${param.name}: ${param.type} = ${fresh(param.type)};`),
    `  print(${params.map((param) => see(param.name, param.type)).join(" + ")});`,
    `  f(${params.map((param) => param.name).join(", ")}, 2);`,
    `  print(${params.map((param) => see(param.name, param.type)).join(" + ")});`,
    "}",
  ];
  // Only the types and functions that the program uses. One union fewer is already another program.
  let text = code.join("\n");
  let left = [...header, ...digests()];
  for (let grows = true; grows;) {
    grows = false;
    for (const line of left) {
      if (!isUsed(/^(?:interface|type|function) (\w+)/.exec(line)![1]!, text)) continue;
      text = `${line}\n${text}`;
      left = left.filter((other) => other !== line);
      grows = true;
    }
  }
  return `${text}\n`;
}

// ------------------------------------------------------------------ comparison

let corpus = 0;
if (!wine) {
  for (const name of ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "rejected-4.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "programs-4.txt"]) {
    for (const text of readFileSync(join(import.meta.dirname, name), "utf8").replaceAll("\r\n", "\n").split(/^=== /m).slice(1)) {
      const end = text.indexOf("\n");
      let source = text.slice(end + 1).split(/^--- /m)[0]!.replace("§", "");
      if (source.startsWith("#nomain\n")) source = source.slice(8);
      else if (!source.includes("function main")) source += "\nexport function main(): void { }\n";
      compare(`${name}: ${text.slice(0, end)}`, source);
      corpus++;
    }
  }
  for (const name of readdirSync(join(root, "tests", "programs"))) {
    compare(name, readFileSync(join(root, "tests", "programs", name, "main.ty"), "utf8"));
    corpus++;
  }
}

const count = Number(options.count);
let safe = 0;
let readOnly = 0;
for (let i = 0; i < count; i++) {
  const text = generate();
  const result = compare(`sorteado ${i}`, text);
  if (!result.ok) {
    if (result.text.includes(" T0203 ")) readOnly++;
    else if (!/ T0(311|315|320|509) /.test(result.text)) fail(`sorteado ${i}`, `  recusa inesperada: ${result.text}`, text);
    continue;
  }
  writeFileSync(program, Buffer.from(result.text, "latin1"));
  const ran = launch(program);
  const [before, after, ...rest] = ran.stdout.split("\n");
  if (ran.exit !== 0 || before !== after || rest.length !== 1 || rest[0] !== "") fail(`sorteado ${i}`, `  um parâmetro só de leitura mudou: ${ran.exit} ${ran.stdout}${ran.stderr}`, text);
  safe++;
}
// Without both sides, the random draw would show nothing.
if (safe < count / 5 || readOnly < count / 5) fail("sorteio", `  ${safe} aceitos e ${readOnly} com T0203, de ${count}`, "");
if (!failures) rmSync(folder, { recursive: true, force: true });
console.log(`${corpus} programas dos testes e ${count} sorteados (${safe} aceitos, ${readOnly} com T0203), ${accepted} aceitos e ${refused} recusados ao todo: ${failures} falhas`);
process.exit(failures ? 1 : 0);
