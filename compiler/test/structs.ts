// `struct` contra duas referências (types-4.md, seção 18, item 6).
// 1. A disposição de tipos sorteados: tamanho, alinhamento e lugar de cada campo iguais aos do clang.
// 2. Programas sorteados que copiam, trocam, passam e devolvem valores enquanto os vetores e objetos de onde eles
//    vieram crescem, encolhem ou são trocados no meio do comando. A referência é o mesmo programa em JavaScript, com
//    cada cópia feita à mão na leitura.
// Uso: node compiler/test/structs.ts [--seed N] [--count N] [--layouts N] [--compiler ARQUIVO] [--wine] [--work PASTA]
import { spawn, spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { compiler as built, exe, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" },
    count: { type: "string", default: "4000" },
    layouts: { type: "string", default: "200" },
    compiler: { type: "string", default: built },
    wine: { type: "boolean" },
    work: { type: "string" },
  },
});
const compiler = resolve(options.compiler);
const folder = workFolder("structs");
const EACH = 40; // programas por arquivo

let state = 0;
function below(n: number): number { // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
}
const chance = (percent: number) => below(100) < percent;
const pick = <T>(list: readonly T[]): T => list[below(list.length)]!;

type Scalar = "i8" | "i16" | "i32" | "i64" | "u8" | "u16" | "u32" | "u64" | "usize" | "f64" | "boolean";
const SCALARS: readonly Scalar[] = ["i8", "i16", "i32", "i64", "u8", "u16", "u32", "u64", "usize", "f64", "boolean"];
interface Struct { name: string; fields: Field[] }
interface Field { name: string; type: Scalar | Struct }

function structs(count: number, most: number): Struct[] {
  const made: Struct[] = [];
  for (let i = 0; i < count; i++) {
    const fields = Array.from({ length: 1 + below(most) }, (_, at): Field => ({
      name: `f${at}`,
      type: made.length > 0 && chance(25) ? pick(made) : chance(30) ? "f64" : pick(SCALARS),
    }));
    made.push({ name: `S${i}`, fields });
  }
  return made;
}
const declared = (type: Struct) =>
  `struct ${type.name} { ${type.fields.map((field) => `${field.name}: ${typeof field.type === "string" ? field.type : field.type.name};`).join(" ")} }\n`;

let failures = 0;
function failed(what: string, text: string): void {
  failures++;
  const kept = join(folder, `failure-${failures}.ty`);
  writeFileSync(kept, text);
  console.log(`FALHOU ${kept}: ${what}`);
}

// ---------------------------------------------------------------- disposição

const C: Record<Scalar, string> = {
  i8: "signed char", i16: "short", i32: "int", i64: "long long", u8: "unsigned char", u16: "unsigned short", u32: "unsigned",
  u64: "unsigned long long", usize: "unsigned long long", f64: "double", boolean: "_Bool",
};
type Leaf = { path: string; type: Scalar };
const leaves = (type: Struct, path = ""): Leaf[] =>
  type.fields.flatMap((field) => (typeof field.type === "string" ? [{ path: path + field.name, type: field.type }] : leaves(field.type, `${path}${field.name}.`)));
const zero = (type: Struct): string =>
  `{ ${type.fields.map((field) => `${field.name}: ${typeof field.type === "string" ? (field.type === "boolean" ? "false" : "0") : zero(field.type)}`).join(", ")} }`;

// O bastante para saber até onde ler: tamanho e alinhamento.
function sizeOf(type: Scalar | Struct): [number, number] {
  if (typeof type === "string") {
    const size = type === "boolean" ? 1 : type === "usize" ? 8 : Number(type.slice(1)) / 8;
    return [size, size];
  }
  let size = 0;
  let most = 1;
  for (const field of type.fields) {
    const [bytes, alignment] = sizeOf(field.type);
    size = Math.ceil(size / alignment) * alignment + bytes;
    most = Math.max(most, alignment);
  }
  return [Math.ceil(size / most) * most, most];
}

// Cada campo muda sozinho, só no primeiro byte, e o programa diz qual byte de um vetor de dois mudou. O alinhamento aparece no lugar do tipo depois de um u8.
function layouts(): void {
  const total = Number(options.layouts);
  let places = 0;
  for (let first = 0; first < total && failures < 5; first += EACH) {
    state = Math.imul(Number(options.seed) + first, 0x5bd1e995);
    const types = structs(Math.min(EACH, total - first), pick([3, 6, 12]));
    const small = types.map((type) => ({ type, list: leaves(type) }));
    const tests = small.flatMap(({ type, list }, i) => { const size = 16 * Math.ceil(sizeOf(type)[0] / 8); return [
      `function t${i}(): void uses io.out {\n  const a: ${type.name}[] = [${zero(type)}, ${zero(type)}];\n  const start: u64 = #word(#place(a) + 16) + 16;\n  let line = "";\n  let before: u64[] = [];\n`,
      ...list.map(({ path, type: kind }) => {
        const [on, off] = kind === "boolean" ? ["true", "false"] : kind === "f64" ? ["fromBits", "0"] : ["1", "0"];
        const value = on === "fromBits" ? "2.0000000000000004" : on;
        return `  before = words(start, ${size});\n  a[0].${path} = ${value};\n  line += \`\${found(before, start)} \`;\n  a[0].${path} = ${off};\n`;
      }),
      `  before = words(start, ${size});\n  a[1].${list[0]!.path} = ${list[0]!.type === "boolean" ? "true" : list[0]!.type === "f64" ? "2.0000000000000004" : "1"};\n  line += \`\${found(before, start)} \`;\n`,
      `  const b: A${i}[] = [{ first: 0, then: ${zero(type)} }];\n  const other: u64 = #word(#place(b) + 16) + 16;\n  before = words(other, ${size});\n  b[0].then.${list[0]!.path} = ${list[0]!.type === "boolean" ? "true" : list[0]!.type === "f64" ? "2.0000000000000004" : "1"};\n  print(\`\${line}\${found(before, other)}\`);\n}\n`,
    ]; });
    const text = `${types.map(declared).join("")}${types.map((type, i) => `struct A${i} { first: u8; then: ${type.name}; }\n`).join("")}
function words(start: u64, size: u64): u64[] {
  const list: u64[] = [];
  for (let i: u64 = 0; i < size; i += 8) { list.push(#word(start + i)); }
  return list;
}
function found(before: u64[], start: u64): u64 {
  for (const [i, old] of before.entries()) {
    const word: u64 = #word(start + u64(i) * 8) ^ old;
    if (word !== 0) {
      let at: u64 = 0;
      while ((word >> at * 8 & 255) === 0) { at++; }
      return u64(i) * 8 + at;
    }
  }
  return 65536;
}
${tests.join("")}export function main(): void uses io.out {\n${types.map((_, i) => `  t${i}();\n`).join("")}}\n`;
    const c = `${types.map((type) => `struct ${type.name} { ${type.fields.map((field) => `${typeof field.type === "string" ? C[field.type] : `struct ${field.type.name}`} ${field.name};`).join(" ")} };\nstruct A${type.name} { unsigned char first; struct ${type.name} then; };\n`).join("")}
const int places[] = {
${small.map(({ type, list }) => {
  const of = (path: string, name = type.name) => `__builtin_offsetof(struct ${name}, ${path})`;
  return `${list.map(({ path }) => of(path)).join(", ")}, sizeof(struct ${type.name}) + ${of(list[0]!.path)}, ${of("then", `A${type.name}`)} + ${of(list[0]!.path)}`;
}).join(",\n")} };\n`;
    const source = join(folder, "layout.ty");
    const output = join(folder, `layout${exe}`);
    writeFileSync(source, text);
    writeFileSync(join(folder, "layout.c"), c);
    const build = launch(compiler, ["build", "--internal", source, "-o", output]);
    const reference = spawnSync("clang", [join(folder, "layout.c"), "-o", join(folder, "layout-c")], { encoding: "utf8" });
    // o clang só escreve a tabela, sem ligar nada, e assim diz a disposição dos dois sistemas
    const tables = ["x86_64-unknown-linux-gnu", "x86_64-pc-windows-msvc"].map((target) => {
      const result = spawnSync("clang", [`--target=${target}`, "-S", "-emit-llvm", "-o", "-", join(folder, "layout.c")], { encoding: "utf8" });
      const table = result.stdout.match(/@places = .*?\[\d+ x i32\] \[(.*?)\]/)?.[1];
      if (table === undefined) throw new Error(result.stderr);
      return [...table.matchAll(/i32 (\d+)/g)].map((one) => one[1]!);
    });
    if (build.status !== 0) {
      failed(`${build.stderr || build.stdout}`.slice(0, 500), text);
      continue;
    }
    const ours = launch(output, []).stdout.replaceAll("\r", "").trimEnd().split("\n");
    places += tables[0]!.length;
    let at = 0;
    small.forEach(({ type, list }, i) => {
      const [linux, other] = tables.map((table) => table.slice(at, at + list.length + 2).join(" "));
      at += list.length + 2;
      if (ours[i] !== linux || ours[i] !== other) failed(`${declared(type).trim()}\n  Types:           ${ours[i]}\n  clang, Linux:   ${linux}\n  clang, Windows: ${other}`, text);
    });
  }
  console.log(`disposição: ${total} tipos, ${places} lugares iguais aos do clang para Linux e para Windows`);
}

// ---------------------------------------------------------------- programas
// Cada pedaço é escrito nas duas linguagens ao mesmo tempo: [Types, JavaScript].

type Both = readonly [string, string];
interface Variable { name: string; type: Struct; changes: boolean }
let types: Struct[] = [];
let scope: Variable[] = [];
let names = 0;
const seen: Record<string, number> = {};
const count = (what: string) => void (seen[what] = (seen[what] ?? 0) + 1);

const join2 = (parts: readonly Both[], by: string): Both => [parts.map((part) => part[0]).join(by), parts.map((part) => part[1]).join(by)];

function literal(type: Scalar): string {
  if (type === "boolean") return pick(["true", "false"]);
  if (type === "f64") return `${below(100)}.${pick(["0", "5", "25"])}`;
  if (type.startsWith("i") && chance(30)) return `-${1 + below(100)}`;
  if (type === "u32" && chance(20)) return String(2 ** 32 - 1 - below(100));
  return String(below(120));
}

function scalar(type: Scalar, depth: number): Both {
  const way = depth === 0 ? 0 : below(10);
  if (way < 2) {
    const text = literal(type);
    return [text, text];
  }
  if (way < 7) return field(type, depth) ?? scalar(type, 0);
  if (type === "f64" && way === 7) {
    const k = below(1000);
    count("chamada que muda, em um número");
    return [`number(ref w, ${k})`, `number(w, ${k})`];
  }
  const a = scalar(type, depth - 1);
  const b = scalar(type, depth - 1);
  if (type === "f64") {
    const operator = pick(["+", "-"]);
    return [`(${a[0]} ${operator} ${b[0]})`, `(${a[1]} ${operator} ${b[1]})`];
  }
  if (type === "boolean") return a;
  return [`(${a[0]} ^ ${b[0]})`, type === "u32" ? `((${a[1]} ^ ${b[1]}) >>> 0)` : `(${a[1]} ^ ${b[1]})`];
}

// Um campo desse tipo, de algum valor que o tenha.
function field(type: Scalar, depth: number): Both | null {
  const owners = types.flatMap((one) => leaves(one).filter((leaf) => leaf.type === type).map((leaf) => ({ one, leaf })));
  if (owners.length === 0) return null;
  const { one, leaf } = pick(owners);
  const value = whole(one, depth - 1, true);
  return [`${value[0]}.${leaf.path}`, `${value[1]}.${leaf.path}`];
}

// Um índice: quase sempre dentro do vetor, e às vezes de uma função que muda o vetor.
function index(): Both {
  const way = below(10);
  if (way === 0) {
    const k = below(1000);
    count("chamada que muda, em um índice");
    return [`position(ref w, ${k})`, `position(w, ${k})`];
  }
  const i = chance(2) ? 4 + below(4) : below(4);
  return [String(i), String(i)];
}

// Um lugar que tem um valor deste tipo inteiro: variável, elemento, campo de objeto ou parte de outro struct.
function place(type: Struct, changes: boolean): { read: Both; root: "variable" | "element" | "object"; base: Both; at: Both; path: string } | null {
  const holders: { of: Struct; path: string }[] = [{ of: type, path: "" }];
  for (const other of types) {
    for (const one of other.fields) if (one.type === type) holders.push({ of: other, path: `.${one.name}` });
  }
  const { of, path } = pick(holders);
  const variables = scope.filter((one) => one.type === of && (one.changes || !changes));
  const way = below(3);
  const none: Both = ["", ""];
  if (way === 0 && variables.length > 0) {
    const { name } = pick(variables);
    return { read: [`${name}${path}`, `${name}${path}`], root: "variable", base: [name, name], at: none, path };
  }
  if (way === 1) {
    const base: Both = [`w.o_${of.name}`, `w.o_${of.name}`];
    return { read: [`${base[0]}${path}`, `${base[1]}${path}`], root: "object", base, at: none, path };
  }
  const base: Both = [`w.a_${of.name}`, `w.a_${of.name}`];
  const at = index();
  return { read: [`${base[0]}[${at[0]}]${path}`, `element(${base[1]}, ${at[1]})${path}`], root: "element", base, at, path };
}

function object(type: Struct, depth: number): Both {
  const fields = type.fields.map((one): Both => {
    const value = typeof one.type === "string" ? scalar(one.type, depth) : whole(one.type, depth - 1, false);
    return [`${one.name}: ${value[0]}`, `${one.name}: ${value[1]}`];
  });
  const text = join2(fields, ", ");
  return [`{ ${text[0]} }`, `{ ${text[1]} }`];
}

// Um valor deste tipo. Com typed, o tipo não pode vir do lugar onde ele é usado.
function whole(type: Struct, depth: number, typed: boolean): Both {
  const name = type.name;
  const way = depth <= 0 ? below(3) : below(17);
  const k = below(1000);
  if (way < 5) {
    const found = place(type, false)!;
    return [found.read[0], `copy(${found.read[1]})`];
  }
  if (way === 5) return [`make_${name}(${k})`, `make_${name}(${k})`];
  if (way < 8 && !typed) return object(type, depth);
  if (way === 8 && !typed) {
    count("...");
    const one = pick(type.fields);
    const from = whole(type, depth - 1, true);
    const value = typeof one.type === "string" ? scalar(one.type, depth - 1) : whole(one.type, depth - 1, false);
    return [`{ ...${from[0]}, ${one.name}: ${value[0]} }`, `{ ...${from[1]}, ${one.name}: ${value[1]} }`];
  }
  if (way === 9) {
    count("chamada que muda, depois do argumento");
    const value = whole(type, depth - 1, false);
    return [`later_${name}(${value[0]}, ref w, ${k})`, `later_${name}(${value[1]}, w, ${k})`];
  }
  if (way === 10) return [`before_${name}(ref w, ${k})`, `before_${name}(w, ${k})`];
  if (way === 11) {
    const a = whole(type, depth - 1, typed);
    const b = whole(type, depth - 1, false);
    const x = scalar("f64", depth - 1);
    const y = scalar("f64", depth - 1);
    return [`(same<f64>(${x[0]}) < ${y[0]} ? ${a[0]} : ${b[0]})`, `(${x[1]} < ${y[1]} ? ${a[1]} : ${b[1]})`];
  }
  if (way === 12) {
    const other = whole(type, depth - 1, false);
    return [`(w.m_${name} ?? ${other[0]})`, `(copy(w.m_${name}) ?? ${other[1]})`];
  }
  if (way === 13) {
    const a = whole(type, depth - 1, false);
    const number = scalar("f64", depth - 1);
    const b = whole(type, depth - 1, false);
    return [`choose_${name}(${a[0]}, ${number[0]}, ${b[0]})`, `choose_${name}(${a[1]}, ${number[1]}, ${b[1]})`];
  }
  if (way === 14) {
    const value = whole(type, depth - 1, true);
    return [`same(${value[0]})`, `same(${value[1]})`];
  }
  if (way === 15) {
    count("função guardada");
    const value = whole(type, depth - 1, false);
    return [`w.f_${name}(${value[0]})`, `w.f_${name}(${value[1]})`];
  }
  const other = whole(type, depth - 1, false);
  return [`(w.a_${name}.pop() ?? ${other[0]})`, `(w.a_${name}.pop() ?? ${other[1]})`];
}

// Um literal que lê o valor antigo do próprio lugar onde vai ser guardado. Com stops, um dos campos pode lançar.
function fromItself(type: Struct, from: Both, stops: boolean): Both {
  const list = leaves(type);
  const last = type.fields.findLastIndex((one) => typeof one.type === "string");
  const fields = type.fields.map((one, i): Both => {
    const same = list.filter((leaf) => leaf.type === one.type);
    const value = typeof one.type !== "string" ? fromItself(one.type, [`${from[0]}.${one.name}`, `${from[1]}.${one.name}`], false)
      : same.length > 0 && chance(80) ? join2([from, [`.${pick(same).path}`, ""]], "") : scalar(one.type, 1);
    const right: Both = value[1] === from[1] ? [value[0], `${from[1]}${value[0].slice(from[0].length)}`] : value;
    if (!stops || i !== last) return [`${one.name}: ${right[0]}`, `${one.name}: ${right[1]}`];
    const k = below(2);
    return [`${one.name}: try stop<${one.type as Scalar}>(${right[0]}, ${k})`, `${one.name}: stop(${right[1]}, ${k})`];
  });
  const text = join2(fields, ", ");
  return [`{ ${text[0]} }`, `{ ${text[1]} }`];
}

function assign(depth: number): Both {
  const own = scope.filter((one) => one.changes);
  if (own.length > 0 && chance(20)) {
    count("valor que lê o antigo");
    const { name, type } = pick(own);
    const value = fromItself(type, [name, name], false);
    return [`${name} = ${value[0]};`, `${name} = ${value[1]};`];
  }
  const type = pick(types);
  const found = place(type, true)!;
  let path = "";
  let kind: Scalar | Struct = type;
  if (chance(65)) {
    const leaf = pick(leaves(type));
    path = `.${leaf.path}`;
    kind = leaf.type;
  }
  const compound = typeof kind === "string" && kind !== "boolean" && chance(45);
  const value = typeof kind === "string" ? scalar(kind, depth) : whole(kind, depth, false);
  const operator = !compound ? "" : kind === "f64" ? pick(["+", "-"]) : "^";
  const types2 = `${found.read[0]}${path} ${operator}= ${value[0]};`;
  const again = found.root === "element" ? `element(a, i)${found.path}${path}` : `${found.base[1]}${found.path}${path}`;
  const start = found.root === "element" ? `const a = ${found.base[1]}; const i = ${found.at[1]}; ` : "";
  const result = !compound ? "v" : kind === "u32" ? "(old ^ v) >>> 0" : `old ${operator} v`;
  // trocar o elemento inteiro é gravar no vetor; o resto grava dentro do que está lá agora
  const store = found.root === "element" && found.path + path === "" ? `element(a, i); a[i] = v;` : `${again} = ${result};`;
  return [types2, `{ ${start}${compound ? `const old = ${again}; ` : ""}const v = ${value[1]}; ${store} }`];
}

const show = (type: Struct, value: Both): Both => [`print(show_${type.name}(${value[0]}));`, `print(show_${type.name}(${value[1]}));`];

function block(depth: number, size: number): Both {
  const outer = scope;
  scope = [...scope];
  const inside = join2(Array.from({ length: size }, () => statement(depth)), "\n");
  scope = outer;
  return inside;
}

function statement(depth: number): Both {
  const way = below(20);
  const type = pick(types);
  const name = type.name;
  if (way < 3) {
    const value = whole(type, 3, false);
    const variable = `v${names++}`;
    const changes = chance(60);
    const word = changes ? "let" : "const";
    scope.push({ name: variable, type, changes });
    return [`${word} ${variable}: ${name} = ${value[0]};`, `${word} ${variable} = ${value[1]};`];
  }
  if (way < 10) return assign(3);
  if (way < 13) return show(type, whole(type, 3, false));
  if (way === 13) {
    const value = whole(type, 3, false);
    return [`w.a_${name}.push(${value[0]});`, `{ const a = w.a_${name}; const v = ${value[1]}; a.push(v); }`];
  }
  if (way === 14) {
    const value = whole(type, 2, false);
    return pick<Both>([
      [`w.a_${name}.reverse();`, `w.a_${name}.reverse();`],
      [`w.a_${name}.fill(${value[0]});`, `{ const a = w.a_${name}; const v = ${value[1]}; for (let i = 0; i < a.length; i++) a[i] = copy(v); }`],
      [`w.a_${name} = [...w.a_${name}, ${value[0]}];`, `w.a_${name} = [...w.a_${name}.map(copy), ${value[1]}];`],
      [`w.a_${name} = w.a_${name}.slice(1).filter((x) => show_${name}(x).length > 0);`, `w.a_${name} = w.a_${name}.slice(1).map(copy);`],
      [`w.a_${name} = new Array<${name}>(5).fill(${value[0]});`, `{ const v = ${value[1]}; w.a_${name} = [1, 2, 3, 4, 5].map(() => copy(v)); }`],
    ]);
  }
  if (way === 15) {
    const value = whole(type, 2, false);
    return [`w.m_${name} = ${value[0]};`, `w.m_${name} = ${value[1]};`];
  }
  if (depth === 0) return show(type, whole(type, 2, false));
  if (way === 16) {
    count("for...of que muda o vetor");
    const variable = `v${names++}`;
    const outer = scope;
    scope = [...scope, { name: variable, type, changes: false }];
    const inside = block(depth - 1, 1 + below(3));
    const shown = show(type, [variable, variable]);
    scope = outer;
    return [
      `{ let turns: u32 = 0; for (const ${variable} of w.a_${name}) { turns++; if (turns > 5) { break; }\n${inside[0]}\n${shown[0]} } }`,
      `{ let turns = 0; const a = w.a_${name}; for (let i = 0; i < a.length; i++) { const ${variable} = copy(a[i]); turns++; if (turns > 5) { break; }\n${inside[1]}\n${shown[1]} } }`,
    ];
  }
  if (way === 17) {
    count("| null com teste");
    const variable = `v${names++}`;
    const leaf = pick(leaves(type));
    const value = scalar(leaf.type, 2);
    return [
      `{ let ${variable}: ${name} | null = maybe_${name}(w); if (${variable} !== null) { ${variable}.${leaf.path} = ${value[0]}; print(show_${name}(${variable})); } else { print("null"); } }`,
      `{ const ${variable} = copy(w.m_${name}); if (${variable} !== null) { ${variable}.${leaf.path} = ${value[1]}; print(show_${name}(${variable})); } else { print("null"); } }`,
    ];
  }
  if (way === 18) {
    count("try");
    const variables = scope.filter((one) => one.type === type && one.changes);
    const k = below(3);
    if (variables.length === 0) return show(type, whole(type, 2, false));
    const { name: variable } = pick(variables);
    if (chance(50) && type.fields.some((one) => typeof one.type === "string")) {
      const half = fromItself(type, [variable, variable], true);
      return [
        `try { ${variable} = ${half[0]}; } catch (e) { switch (e.kind) { case "Refused": print(show_${name}(${variable})); break; } }`,
        `try { ${variable} = ${half[1]}; } catch (e) { if (e !== refused) throw e; print(show_${name}(${variable})); }`,
      ];
    }
    const value = whole(type, 2, false);
    return [
      `try { ${variable} = try refuse_${name}(${value[0]}, ${k}); } catch (e) { switch (e.kind) { case "Refused": print(show_${name}(${variable})); break; } }`,
      `try { ${variable} = refuse_${name}(${value[1]}, ${k}); } catch (e) { if (e !== refused) throw e; print(show_${name}(${variable})); }`,
    ];
  }
  const a = scalar("f64", 2);
  const b = scalar("f64", 2);
  const yes = block(depth - 1, 1 + below(3));
  const no = block(depth - 1, 1 + below(2));
  return [`if (same<f64>(${a[0]}) < ${b[0]}) {\n${yes[0]}\n} else {\n${no[0]}\n}`, `if (${a[1]} < ${b[1]}) {\n${yes[1]}\n} else {\n${no[1]}\n}`];
}

// O mundo tem um vetor, um objeto e um valor que pode faltar de cada tipo, e as funções que mudam tudo isso.
function helpers(): Both {
  const made = (type: Struct, k: string, js: boolean): string => {
    const text = type.fields.map((one, i) => {
      if (typeof one.type !== "string") return `${one.name}: ${made(one.type, `(${k} + ${i + 1})`, js)}`;
      const number = `(${k} * ${2 * i + 3} + ${i}) % 100`;
      if (one.type === "boolean") return `${one.name}: ${number} > 50`;
      return `${one.name}: ${js ? number : `${one.type}(${number})`}`;
    });
    return `{ ${text.join(", ")} }`;
  };
  const shown = (type: Struct) => `\`${leaves(type).map((leaf) => `\${p.${leaf.path}}`).join(" ")}\``;
  const each = (text: (type: Struct) => string) => types.map(text).join("");
  const steps = types.flatMap(({ name }) => [
    `w.a_${name}.push(make_${name}(k));`,
    `w.a_${name}[k % w.a_${name}.length] = make_${name}(k);`,
    `if (w.a_${name}.length > 4) { w.a_${name}.pop(); }`,
    `w.a_${name} = [make_${name}(k), make_${name}(k + 1), make_${name}(k + 2), make_${name}(k + 3)];`,
    `w.o_${name} = make_${name}(k);`,
    `w.m_${name} = k % 2 === 0 ? null : make_${name}(k);`,
    `w.o_${name}.${leaves(types.find((one) => one.name === name)!)[0]!.path} = make_${name}(k + 5).${leaves(types.find((one) => one.name === name)!)[0]!.path};`,
  ]);
  const text = `${each(declared)}
class Refused extends Error {}
interface World { ${each(({ name }) => `a_${name}: ${name}[]; o_${name}: ${name}; m_${name}: ${name} | null; f_${name}: (p: ${name}) => ${name}; `)}}
function same<T>(x: T): T { return x; }
function stop<T>(x: T, k: u32): T throws Refused { if (k === 0) { throw new Refused(); } return x; }
function number(ref w: World, k: usize): f64 { change(ref w, k); return f64(k); }
function position(ref w: World, k: usize): usize { change(ref w, k); return k % 4; }
${each((type) => `function make_${type.name}(k: usize): ${type.name} { return ${made(type, "k", false)}; }
function show_${type.name}(p: ${type.name}): string { return ${shown(type)}; }
function later_${type.name}(p: ${type.name}, ref w: World, k: usize): ${type.name} { change(ref w, k); return p; }
function before_${type.name}(ref w: World, k: usize): ${type.name} { const p = w.a_${type.name}[k % 4]; change(ref w, k); return p; }
function choose_${type.name}(a: ${type.name}, x: f64, b: ${type.name}): ${type.name} { return x < 50 ? a : b; }
function maybe_${type.name}(w: World): ${type.name} | null { return w.m_${type.name}; }
function refuse_${type.name}(p: ${type.name}, k: u32): ${type.name} throws Refused { if (k === 0) { throw new Refused(); } return p; }
`)}
function change(ref w: World, k: usize): void {
  switch (k % ${steps.length}) {
${steps.map((step, i) => `    ${i === steps.length - 1 ? "default" : `case ${i}`}: ${step} break;\n`).join("")}  }
}
function world(): World {
  return { ${each((type) => `a_${type.name}: [make_${type.name}(1), make_${type.name}(2), make_${type.name}(3), make_${type.name}(4), make_${type.name}(5)], o_${type.name}: make_${type.name}(6), m_${type.name}: null, f_${type.name}: (p) => ({ ...p, ${type.fields[0]!.name}: make_${type.name}(9).${type.fields[0]!.name} }), `)}};
}
`;
  const js = `const refused = { refused: true }; const defect = { defect: true };
function copy(x) { if (typeof x !== "object" || x === null) return x; const made = {}; for (const name in x) made[name] = copy(x[name]); return made; }
function element(a, i) { if (i >= a.length) throw defect; return a[i]; }
function same(x) { return x; }
function stop(x, k) { if (k === 0) throw refused; return x; }
function number(w, k) { change(w, k); return k; }
function position(w, k) { change(w, k); return k % 4; }
${each((type) => `function make_${type.name}(k) { return ${made(type, "k", true)}; }
function show_${type.name}(p) { return ${shown(type)}; }
function later_${type.name}(p, w, k) { change(w, k); return p; }
function before_${type.name}(w, k) { const p = copy(element(w.a_${type.name}, k % 4)); change(w, k); return p; }
function choose_${type.name}(a, x, b) { return x < 50 ? a : b; }
function refuse_${type.name}(p, k) { if (k === 0) throw refused; return p; }
`)}
function change(w, k) {
  switch (k % ${steps.length}) {
${steps.map((step, i) => `    case ${i}: ${step.replace(/(\w+\.a_\w+)\[(k % \S+\.length)\] = (.*);/, "if ($1.length === 0) throw defect; $1[$2] = $3;")} break;\n`).join("")}  }
}
function world() {
  return { ${each((type) => `a_${type.name}: [make_${type.name}(1), make_${type.name}(2), make_${type.name}(3), make_${type.name}(4), make_${type.name}(5)], o_${type.name}: make_${type.name}(6), m_${type.name}: null, f_${type.name}: (p) => ({ ...p, ${type.fields[0]!.name}: make_${type.name}(9).${type.fields[0]!.name} }), `)}};
}
`;
  return [text, js];
}

function program(): Both {
  scope = [];
  names = 0;
  const body = block(2, 6 + below(14));
  const last = join2(types.flatMap((type) => [
    [`print(w.a_${type.name}.map((x) => show_${type.name}(x)).join(","));`, `print(w.a_${type.name}.map((x) => show_${type.name}(x)).join(","));`],
    [`print(show_${type.name}(w.o_${type.name}));`, `print(show_${type.name}(w.o_${type.name}));`],
  ]), "\n");
  return join2([body, last], "\n");
}

interface Batch { text: string; expected: { output: string; stops: boolean }[]; output: string }

function batch(first: number, size: number): Batch {
  state = Math.imul(Number(options.seed) + first, 0x9e3779b1);
  types = structs(2 + below(3), pick([2, 4, 4, 9]));
  const [shared, sharedJs] = helpers();
  const programs = Array.from({ length: size }, program);
  const text = `${shared}${programs.map((one, i) => `function p${i}(): void uses io.out {\nconst w = world();\n${one[0]}\n}\n`).join("")}export function main(): void uses io.out, os.args {
  switch (args()[0]) {
${programs.map((_, i) => `    case "${i}": p${i}(); break;\n`).join("")}    default: break;\n  }
}
`;
  const run = new Function("print", `${sharedJs}return { defect, run: [${programs.map((one) => `() => {\nconst w = world();\n${one[1]}\n}`).join(",\n")}] };`);
  let lines: string[] = [];
  const { defect, run: list } = run((line: string) => void lines.push(line)) as { defect: object; run: (() => void)[] };
  const expected = list.map((one) => {
    lines = [];
    let stops = false;
    try {
      one();
    } catch (error) {
      if (error !== defect) throw error;
      stops = true;
      count("defeito");
    }
    return { output: lines.map((line) => `${line}\n`).join(""), stops };
  });
  return { text, expected, output: "" };
}

// No Wine, os dois executáveis são do Windows.
const command = (path: string, given: string[]) => (wine === null ? [path, ...given] : [...wine.prefix, wine.loader, path, ...given]);
function launch(path: string, given: string[]): { status: number | null; stdout: string; stderr: string } {
  const [first, ...rest] = command(path, given);
  return spawnSync(first!, rest, { encoding: "utf8" });
}

function start(path: string, given: string[]): Promise<{ status: number | null; stdout: string; stderr: string }> {
  return new Promise((done) => {
    const [first, ...rest] = command(path, given);
    const child = spawn(first!, rest, { stdio: ["ignore", "pipe", "pipe"], timeout: 60_000 });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (data) => (stdout += data));
    child.stderr.on("data", (data) => (stderr += data));
    child.on("close", (status) => done({ status, stdout, stderr }));
  });
}

async function programs(): Promise<void> {
  const total = Number(options.count);
  let next = 0;
  await Promise.all(Array.from({ length: wine !== null ? 2 : availableParallelism() }, async (_, worker) => {
    while (next < total && failures < 5) {
      const first = next;
      next += EACH;
      const made = batch(first, Math.min(EACH, total - first));
      const source = join(folder, `program${worker}.ty`);
      const output = join(folder, `program${worker}${exe}`);
      writeFileSync(source, made.text);
      const build = await start(compiler, ["build", source, "-o", output]);
      if (build.status !== 0) {
        failed(`semente ${options.seed}, a partir do ${first}: ${build.stderr.slice(0, 600)}`, made.text);
        continue;
      }
      for (let i = 0; i < made.expected.length; i++) {
        const { output: wanted, stops } = made.expected[i]!;
        const got = await start(output, [String(i)]);
        const right = stops ? got.status === 101 && /D000[13]/.test(got.stderr) : got.status === 0;
        if (!right || got.stdout.replaceAll("\r", "") !== wanted) {
          const ours = got.stdout.split("\n");
          const at = wanted.split("\n").findIndex((line, j) => line !== ours[j]);
          failed(`semente ${options.seed}, a partir do ${first}, programa ${i}: saída ${got.status} ${got.stderr.trim()}, linha ${at + 1}\n  Types:      ${ours[at]}\n  referência: ${wanted.split("\n")[at]}${stops ? " (e para com um defeito)" : ""}`, made.text);
          break;
        }
      }
    }
  }));
  console.log(`${total} programas a partir da semente ${options.seed}: ${failures} falhas; ${JSON.stringify(seen)}`);
}

layouts();
await programs();
if (failures === 0) rmSync(folder, { recursive: true, force: true });
process.exit(failures === 0 ? 0 : 1);
