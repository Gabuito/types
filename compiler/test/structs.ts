// `struct` and `[T; N]` against two references (types-4.md, section 18, item 6).
// 1. The layout of random types: size, alignment and place of each field equal to clang's.
// 2. Random programs that copy, swap, pass and return values while the arrays and objects that they
//    came from grow, shrink or are replaced in the middle of the statement. The reference is the same program in
//    JavaScript, with each copy made by hand on reading.
// Usage: node compiler/test/structs.ts [--seed N] [--count N] [--each N] [--plain] [--layouts N] [--moves N] [--compiler FILE] [--wine] [--work DIR]
import { spawn, spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { collect, countDid, compiler as built, exe, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" },
    count: { type: "string", default: "4000" },
    each: { type: "string", default: "40" }, // programs per file
    plain: { type: "boolean", default: false }, // also compares with the compiler without the optimizer
    layouts: { type: "string", default: "200" },
    moves: { type: "string", default: "400" },
    compiler: { type: "string", default: built },
    wine: { type: "boolean" },
    work: { type: "string" },
    collect: { type: "boolean" }, // ver system.ts
  },
});
const checked = collect ? ["--debug-alloc"] : [];
const EACH = Number(options.each);
const compiler = resolve(options.compiler);
const folder = workFolder("structs");

let state = 0;
function below(n: number): number { // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
}
const chance = (percent: number) => below(100) < percent;
const pick = <T>(list: readonly T[]): T => list[below(list.length)]!;

type Scalar = "i8" | "i16" | "i32" | "i64" | "u8" | "u16" | "u32" | "u64" | "usize" | "f64" | "f32" | "boolean";
const SCALARS: readonly Scalar[] = ["i8", "i16", "i32", "i64", "u8", "u16", "u32", "u64", "usize", "f64", "f32", "boolean"];
const isFloat = (type: unknown) => type === "f64" || type === "f32";
// A value that changes the first byte, relative to 0.
const lowest = (type: unknown) => (type === "f64" ? "2.0000000000000004" : "1.0000001");
// The result of an operation, in JavaScript, in the type.
const typed = (type: unknown, text: string) => (type === "u32" ? `((${text}) >>> 0)` : type === "f32" ? `Math.fround(${text})` : `(${text})`);
const operatorOf = (type: unknown) => (type === "f64" ? pick(["+", "-"]) : type === "f32" ? pick(["+", "-", "*", "/"]) : "^");
interface Struct { name: string; fields: Field[] }
interface Fixed { element: Type; size: number }
type Type = Scalar | Struct | Fixed;
interface Field { name: string; type: Type }
const isFixed = (type: Type): type is Fixed => typeof type !== "string" && "element" in type;
const nameOf = (type: Type): string => (typeof type === "string" ? type : isFixed(type) ? `[${nameOf(type.element)}; ${type.size}]` : type.name);
const fixed = new Map<string, Fixed>(); // a single object per type, as in the compiler
function fixedOf(element: Type, size: number): Fixed {
  const made: Fixed = { element, size };
  const name = nameOf(made);
  if (!fixed.has(name)) fixed.set(name, made);
  return fixed.get(name)!;
}

function structs(count: number, most: number): Struct[] {
  const made: Struct[] = [];
  fixed.clear();
  const one = (): Type => (made.length > 0 && chance(25) ? pick(made) : chance(30) ? pick(["f64", "f32"] as const) : pick(SCALARS));
  const array = (depth: number): Fixed => fixedOf(depth > 0 && chance(25) ? array(depth - 1) : one(), 1 + below(depth > 1 ? 3 : 5));
  for (let i = 0; i < count; i++) {
    const fields = Array.from({ length: 1 + below(most) }, (_, at): Field => ({
      name: `f${at}`,
      type: chance(20) ? array(1) : one(),
    }));
    const type = { name: `S${i}`, fields };
    if (leaves(type).length > 60) { // what is written of each type grows with the number of parts
      i--;
      continue;
    }
    made.push(type);
  }
  return made;
}
const declared = (type: Struct) =>
  `struct ${type.name} { ${type.fields.map((field) => `${field.name}: ${nameOf(field.type)};`).join(" ")} }\n`;

let failures = 0;
function failed(what: string, text: string): void {
  failures++;
  const kept = join(folder, `failure-${failures}.ty`);
  writeFileSync(kept, text);
  console.log(`FALHOU ${kept}: ${what}`);
}

// ---------------------------------------------------------------- layout

const C: Record<Scalar, string> = {
  i8: "signed char", i16: "short", i32: "int", i64: "long long", u8: "unsigned char", u16: "unsigned short", u32: "unsigned",
  u64: "unsigned long long", usize: "unsigned long long", f64: "double", f32: "float", boolean: "_Bool",
};
type Leaf = { path: string; type: Scalar };
// Each part of a value, with its path from the struct, without the first dot.
const parts = (type: Type, path = ""): { path: string; type: Type }[] =>
  typeof type === "string" ? [] : isFixed(type)
    ? Array.from({ length: type.size }, (_, i) => `${path}[${i}]`).flatMap((here) => [{ path: here, type: type.element }, ...parts(type.element, here)])
    : type.fields.flatMap((field) => {
      const here = path === "" ? field.name : `${path}.${field.name}`;
      return [{ path: here, type: field.type }, ...parts(field.type, here)];
    });
const leaves = (type: Type): Leaf[] => parts(type).filter((part): part is Leaf => typeof part.type === "string");
const zero = (type: Type): string =>
  typeof type === "string" ? (type === "boolean" ? "false" : "0") : isFixed(type) ? `[${Array.from({ length: type.size }, () => zero(type.element)).join(", ")}]`
    : `{ ${type.fields.map((field) => `${field.name}: ${zero(field.type)}`).join(", ")} }`;

function inC(type: Type, name: string): string {
  if (isFixed(type)) return inC(type.element, `${name}[${type.size}]`);
  return `${typeof type === "string" ? C[type] : `struct ${type.name}`} ${name}`;
}

// Enough to know how far to read: size and alignment.
function sizeOf(type: Type): [number, number] {
  if (isFixed(type)) {
    const [bytes, alignment] = sizeOf(type.element);
    return [bytes * type.size, alignment];
  }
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

// Each field changes alone, only in the first byte, and the program says which byte of an array of two changed. The alignment shows in the place of the type after a u8.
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
        const [on, off] = kind === "boolean" ? ["true", "false"] : isFloat(kind) ? [lowest(kind), "0"] : ["1", "0"];
                return `  before = words(start, ${size});\n  a[0].${path} = ${on};\n  line += \`\${found(before, start)} \`;\n  a[0].${path} = ${off};\n`;
      }),
      `  before = words(start, ${size});\n  a[1].${list[0]!.path} = ${list[0]!.type === "boolean" ? "true" : isFloat(list[0]!.type) ? lowest(list[0]!.type) : "1"};\n  line += \`\${found(before, start)} \`;\n`,
      `  const b: A${i}[] = [{ first: 0, then: ${zero(type)} }];\n  const other: u64 = #word(#place(b) + 16) + 16;\n  before = words(other, ${size});\n  b[0].then.${list[0]!.path} = ${list[0]!.type === "boolean" ? "true" : isFloat(list[0]!.type) ? lowest(list[0]!.type) : "1"};\n  print(\`\${line}\${found(before, other)}\`);\n}\n`,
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
    const c = `${types.map((type) => `struct ${type.name} { ${type.fields.map((field) => `${inC(field.type, field.name)};`).join(" ")} };\nstruct A${type.name} { unsigned char first; struct ${type.name} then; };\n`).join("")}
const int places[] = {
${small.map(({ type, list }) => {
  const of = (path: string, name = type.name) => `__builtin_offsetof(struct ${name}, ${path})`;
  return `${list.map(({ path }) => of(path)).join(", ")}, sizeof(struct ${type.name}) + ${of(list[0]!.path)}, ${of("then", `A${type.name}`)} + ${of(list[0]!.path)}`;
}).join(",\n")} };\n`;
    const source = join(folder, "layout.ty");
    const output = join(folder, `layout${exe}`);
    writeFileSync(source, text);
    writeFileSync(join(folder, "layout.c"), c);
    const build = launch(compiler, ["build", "--internal", source, "-o", output, ...checked]);
    const reference = spawnSync("clang", [join(folder, "layout.c"), "-o", join(folder, "layout-c")], { encoding: "utf8" });
    // clang only writes the table, without linking anything, and so says the layout of both systems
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
    const ours = linesOf(output, small.length, text);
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

// ---------------------------------------------------------------- programs
// Each piece is written in both languages at the same time: [Types, JavaScript].

type Both = readonly [string, string];
interface Variable { name: string; type: Struct; changes: boolean }
let types: Struct[] = [];
let scope: Variable[] = [];
let numbers: { name: string; type: Scalar }[] = []; // number variables. In JavaScript, each one is an array of one element
let owned = false; // there is an own array of each type, which the program receives with `ref`
let lent: string[] = []; // variables that a call not yet made has already received with `ref`
interface Work { name: string; first: Struct; second: Scalar }
let works: Work[] = []; // random functions that receive places
let names = 0;
const seen: Record<string, number> = {};
const count = (what: string) => void (seen[what] = (seen[what] ?? 0) + 1);

const join2 = (parts: readonly Both[], by: string): Both => [parts.map((part) => part[0]).join(by), parts.map((part) => part[1]).join(by)];

const inText = (type: unknown, value: string) => (type === "f32" ? `single(${value})` : value);

function literal(type: Scalar): string {
  if (type === "boolean") return pick(["true", "false"]);
  if (isFloat(type)) return `${below(100)}.${pick(type === "f32" ? ["1", "5", "3"] : ["0", "5", "25"])}`;
  if (type.startsWith("i") && chance(30)) return `-${1 + below(100)}`;
  if (type === "u32" && chance(20)) return String(2 ** 32 - 1 - below(100));
  return String(below(120));
}

// A place found by indices that the program computes: the root and each step are evaluated in order, and only then is the
// place found (types-4.md, "A place is found last"). In JavaScript: the root and the list of steps.
function steps(root: Both, path: string): { types: string; root: string; steps: string } {
  const list = path.match(/[A-Za-z_]\w*|\[\d+\]/g)!;
  let text = root[0];
  const inside = list.map((step) => {
    if (!step.startsWith("[")) {
      text += `.${step}`;
      return JSON.stringify(step);
    }
    const i = Number(step.slice(1, -1));
    const k = below(1000);
    const way = below(10);
    count(way < 3 ? "índice que muda o mundo, em [T; N]" : "índice calculado, em [T; N]");
    const [ours, js] = way < 3 ? [`position(ref w, ${k}) % ${i + 1}`, `position(w, ${k}) % ${i + 1}`]
      : way < 8 ? [`same<usize>(${i})`, `${i}`] : way === 8 ? [`${i}`, `${i}`]
      : chance(20) ? [`same<usize>(${i + 5})`, `${i + 5}`] : [`three - ${3 - Math.min(i, 3)}`, `${Math.min(i, 3)}`];
    text += `[${ours}]`;
    return js;
  });
  return { types: text, root: root[1], steps: `[${inside.join(", ")}]` };
}

// A part of this type, inside some place of the world or of a variable.
function deep(type: Type, changes: boolean): ReturnType<typeof steps> | null {
  const owners = types.flatMap((one) => parts(one).filter((part) => part.type === type && part.path.includes("[")).map((part) => ({ one, part })));
  if (owners.length === 0) return null;
  const { one, part } = pick(owners);
  const variables = scope.filter((other) => other.type === one && (other.changes || !changes));
  const way = below(3);
  if (way === 0 && variables.length > 0) {
    const { name } = pick(variables);
    return steps([name, name], part.path);
  }
  if (way === 1 || (way === 0 && changes)) return steps(["w", "w"], `o_${one.name}.${part.path}`);
  if (way === 0) {
    const k = below(1000);
    return steps([`make_${one.name}(${k})`, `make_${one.name}(${k})`], part.path);
  }
  const at = index();
  const found = steps([`w.a_${one.name}[${at[0]}]`, `w.a_${one.name}`], part.path);
  return { ...found, steps: `[${at[1]}, ${found.steps.slice(1)}` };
}

function deepValue(type: Type): Both | null {
  const found = deep(type, false);
  return found && [found.types, `copy(at(${found.root}, ${found.steps}))`];
}

function scalar(type: Scalar, depth: number): Both {
  if (depth > 0 && chance(15)) {
    const found = deepValue(type);
    if (found !== null) return found;
  }
  if (depth > 0 && chance(15)) {
    const found = poke(type, depth - 1);
    if (found !== null) return found;
  }
  const same = numbers.filter((one) => one.type === type);
  if (same.length > 0 && chance(30)) {
    const { name } = pick(same);
    return [name, `${name}[0]`];
  }
  const way = depth === 0 ? 0 : below(10);
  if (way < 2) {
    const text = literal(type);
    return [text, type === "f32" ? typed(type, text) : text];
  }
  if (way < 7) return field(type, depth) ?? scalar(type, 0);
  if (type === "f64" && way === 7) {
    const k = below(1000);
    count("chamada que muda, em um número");
    return [`number(ref w, ${k})`, `number(w, ${k})`];
  }
  const a = scalar(type, depth - 1);
  const b = scalar(type, depth - 1);
  if (type === "boolean") return a;
  const operator = operatorOf(type);
  return [`(${a[0]} ${operator} ${b[0]})`, typed(type, `${a[1]} ${operator} ${b[1]}`)];
}

// A field of this type, of some value that has it.
function field(type: Scalar, depth: number): Both | null {
  const owners = types.flatMap((one) => leaves(one).filter((leaf) => leaf.type === type).map((leaf) => ({ one, leaf })));
  if (owners.length === 0) return null;
  const { one, leaf } = pick(owners);
  const value = whole(one, depth - 1, true);
  return [`${value[0]}.${leaf.path}`, `${value[1]}.${leaf.path}`];
}

// An index: almost always inside the array, and sometimes from a function that changes the array.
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

// A place that has a whole value of this type: variable, element, field of an object or part of another struct.
function place(type: Struct | Fixed, changes: boolean): { read: Both; root: "variable" | "element" | "object"; base: Both; at: Both; path: string } | null {
  const holders: { of: Struct; path: string }[] = isFixed(type) ? [] : [{ of: type, path: "" }];
  for (const other of types) {
    for (const one of other.fields) if (one.type === type) holders.push({ of: other, path: `.${one.name}` });
  }
  if (holders.length === 0) return null;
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
  const own = owned && chance(40);
  if (own) count("elemento de own");
  const base: Both = own ? [`own_${of.name}`, `own_${of.name}`] : [`w.a_${of.name}`, `w.a_${of.name}`];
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

// A place for `ref`: a variable, or a part of one. In JavaScript, the container and its key.
function lend(type: Type): { given: Both; name: string } | null {
  const owners = scope.filter((one) => one.changes && !lent.includes(one.name));
  const inside = owners.flatMap((one) => parts(one.type).filter((part) => part.type === type).map((part) => ({ one, part })));
  const alone = numbers.filter((one) => one.type === type && !lent.includes(one.name));
  if (alone.length > 0 && (inside.length === 0 || chance(50))) {
    const { name } = pick(alone);
    return { given: [name, `[${name}, 0]`], name };
  }
  if (owned && chance(40)) {
    const held = types.filter((one) => !lent.includes(`own_${one.name}`))
      .flatMap((one) => [{ type: one as Type, path: "" }, ...parts(one)].filter((part) => part.type === type).map((part) => ({ one, part })));
    if (held.length > 0) {
      const { one, part } = pick(held);
      const name = `own_${one.name}`;
      count("ref de elemento de own");
      const at = index();
      if (part.path === "") return { given: [`${name}[${at[0]}]`, `reach(${name}, [${at[1]}])`], name };
      const found = steps([`${name}[${at[0]}]`, name], part.path);
      return { given: [found.types, `reach(${name}, [${at[1]}, ${found.steps.slice(1)})`], name };
    }
  }
  if (inside.length === 0) return null;
  const { one, part } = pick(inside);
  const found = steps([one.name, one.name], part.path);
  return { given: [found.types, `reach(${found.root}, ${found.steps})`], name: one.name };
}

// Calls a function that changes the place and returns the old value.
function poke(type: Type, depth: number): Both | null {
  const place = lend(type);
  if (place === null) return null;
  count(typeof type === "string" ? "ref de número, no meio de uma expressão" : "ref de struct ou [T; N], no meio de uma expressão");
  const outer = lent;
  lent = [...lent, place.name];
  const given = value(type, depth);
  lent = outer;
  const name = `poke_${types2.indexOf(type)}`;
  if (types2.indexOf(type) < 0) return null;
  const way = chance(25) ? "kept_" : "";
  return [`${way}${name}(ref ${place.given[0]}, ${given[0]})`, `${name}(${place.given[1]}, ${given[1]})`];
}
let types2: Type[] = []; // the types that have poke

const value = (type: Type, depth: number): Both => (typeof type === "string" ? scalar(type, Math.max(depth, 0)) : whole(type, depth, false));

function array(type: Fixed, depth: number, typed: boolean): Both {
  const found = place(type, false);
  if (found !== null && (typed || chance(40))) return [found.read[0], `copy(${found.read[1]})`];
  if (typed) return deepValue(type)!;
  if (chance(40)) {
    count("new Array de tamanho fixo");
    const one = value(type.element, depth - 1);
    return [`new Array<${nameOf(type.element)}>(${type.size}).fill(${one[0]})`, `filled(${type.size}, ${one[1]})`];
  }
  const text = join2(Array.from({ length: type.size }, () => value(type.element, depth - 1)), ", ");
  return [`[${text[0]}]`, `[${text[1]}]`];
}

// A value of this type. With typed, the type cannot come from the place where it is used.
function whole(type: Struct | Fixed, depth: number, typed: boolean): Both {
  if (chance(10)) {
    const found = deepValue(type);
    if (found !== null) return found;
  }
  if (depth > 0 && chance(25)) {
    const found = poke(type, depth - 1);
    if (found !== null) return found;
  }
  if (isFixed(type)) return array(type, depth, typed);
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
  if (way === 13 && chance(50)) { // the value read before cannot be what the next call left
    const own = scope.filter((one) => one.changes && one.type === type && !lent.includes(one.name));
    if (own.length > 0) {
      count("valor lido antes do ref");
      const { name: one } = pick(own);
      const outer = lent;
      lent = [...lent, one];
      const given = object(type, depth - 1);
      lent = outer;
      const k = below(100);
      const call = `poke_${types2.indexOf(type)}`;
      const f = chance(50) ? `w.c_${name}` : `choose_${name}`;
      return [`${f}(${one}, ${k}, ${call}(ref ${one}, ${given[0]}))`, `(() => { const a = copy(${one}); const box$ = [${one}]; const v = ${given[1]}; const b = ${call}([box$, 0], v); ${one} = box$[0]; return ${k} < 50 ? a : b; })()`];
    }
  }
  if (way === 13) {
    const a = whole(type, depth - 1, false);
    const number = scalar("f64", depth - 1);
    const b = whole(type, depth - 1, false);
    const f = chance(50) ? `w.c_${name}` : `choose_${name}`;
    return [`${f}(${a[0]}, ${number[0]}, ${b[0]})`, `choose_${name}(${a[1]}, ${number[1]}, ${b[1]})`];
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

// A literal that reads the old value of the very place where it will be stored. With stops, one of the fields can throw.
function fromItself(type: Struct, from: Both, stops: boolean): Both {
  const list = leaves(type);
  const last = type.fields.findLastIndex((one) => typeof one.type === "string");
  const fields = type.fields.map((one, i): Both => {
    const same = list.filter((leaf) => leaf.type === one.type);
    const value = typeof one.type !== "string" && isFixed(one.type) ? ([`${from[0]}.${one.name}`, `copy(${from[1]}.${one.name})`] as const)
      : typeof one.type !== "string" ? fromItself(one.type, [`${from[0]}.${one.name}`, `${from[1]}.${one.name}`], false)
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
  if (chance(25)) {
    const kind = pick(parts(type)).type;
    const found = deep(kind, true);
    if (found !== null) {
      count("grava em lugar achado por último, em [T; N]");
      const right = value(kind, depth);
      const compound = isFloat(kind) && chance(50);
      // A variable is a single place: if the value replaces it whole through a `ref`, the part written is that of the new value.
      return [
        `${found.types} ${compound ? "-" : ""}= ${right[0]};`,
        `{ const r = ${found.root}; const s = ${found.steps}; ${compound ? "const old = at(r, s); " : ""}const v = ${right[1]}; put(${found.root.startsWith("w.") ? "r" : found.root}, s, ${compound ? typed(kind, "old - v") : "v"}); }`,
      ];
    }
  }
  const found = place(type, true)!;
  let path = "";
  let kind: Scalar | Struct = type;
  if (chance(65)) {
    const leaf = pick(leaves(type));
    path = `.${leaf.path}`;
    kind = leaf.type;
  }
  const compound = typeof kind === "string" && kind !== "boolean" && chance(45);
  const right = value(kind, depth);
  const operator = !compound ? "" : operatorOf(kind);
  const types2 = `${found.read[0]}${path} ${operator}= ${right[0]};`;
  const again = found.root === "element" ? `element(a, i)${found.path}${path}` : `${found.base[1]}${found.path}${path}`;
  const start = found.root === "element" ? `const a = ${found.base[1]}; const i = ${found.at[1]}; ` : "";
  const result = !compound ? "v" : typed(kind, `old ${operator} v`);
  // replacing the whole element is writing to the array; the rest writes inside what is there now
  const store = found.root === "element" && found.path + path === "" ? `element(a, i); a[i] = v;` : `${again} = ${result};`;
  return [types2, `{ ${start}${compound ? `const old = ${again}; ` : ""}const v = ${right[1]}; ${store} }`];
}

const show = (type: Struct, value: Both): Both => [`print(show_${type.name}(${value[0]}));`, `print(show_${type.name}(${value[1]}));`];

function block(depth: number, size: number): Both {
  const outer = scope;
  const before = numbers;
  numbers = [...numbers];
  scope = [...scope];
  const inside = join2(Array.from({ length: size }, () => statement(depth)), "\n");
  scope = outer;
  numbers = before;
  return inside;
}

// A call only for what it changes, perhaps of a random function, which can throw at the end.
function changes(): Both | null {
  const ready = works.filter((one) => scope.some((other) => other.changes && other.type === one.first && !lent.includes(other.name)));
  const one = ready.length > 0 && chance(60) ? pick(ready) : null;
  if (one === null) {
    const variables = numbers.filter((other) => other.type !== "boolean");
    if (variables.length === 0 || chance(50)) return poke(pick(types2), 2)?.map((text) => `${text};`) as unknown as Both ?? null;
    count("número que muda");
    const { name, type } = pick(variables);
    const right = scalar(type, 2);
    const operator = operatorOf(type);
    return pick<Both>([
      [`${name} ${operator}= ${right[0]};`, `{ const old = ${name}[0]; const v = ${right[1]}; ${name}[0] = ${typed(type, `old ${operator} v`)}; }`],
      [`${name} = ${right[0]};`, `{ const v = ${right[1]}; ${name}[0] = v; }`],
    ]);
  }
  const a = scope.filter((other) => other.changes && other.type === one.first && !lent.includes(other.name));
  if (a.length === 0) return null;
  const { name } = pick(a);
  const outer = lent;
  lent = [...lent, name];
  const b = lend(one.second);
  lent = outer;
  if (b === null) return null;
  count("função sorteada com ref");
  const k = below(3);
  const call = `${one.name}(${name}$, ${b.given[1]}, w, ${k})`;
  // the whole variable also comes back when the function throws
  return [
    `try { try ${one.name}(ref ${name}, ref ${b.given[0]}, ref w, ${k}); } catch (e) { switch (e.kind) { case "Refused": print("refused"); break; } }`,
    `{ const box$ = [${name}]; try { ${call.replace(`${name}$`, "[box$, 0]")}; } catch (e) { if (e !== refused) throw e; ${name} = box$[0]; print("refused"); } ${name} = box$[0]; }`,
  ];
}

// `fill` and `set` of a [T; N] in any place. The place is found after the arguments, and its indices, before.
function writes(): Both | null {
  const outer = lent;
  const made = written();
  lent = outer;
  return made;
}

function written(): Both | null {
  const every = types2.filter((one) => typeof one !== "string" && isFixed(one)) as Fixed[];
  if (every.length === 0) return null;
  const type = pick(every);
  const place = deep(type, true) ?? plainPlace(type);
  if (place === null) return null;
  lent = [...lent, place.root];
  const start = `const r = ${place.root}; const s = ${place.steps};`;
  if (chance(40)) {
    count("fill de [T; N]");
    const given = value(type.element, 2);
    return [`${place.types}.fill(${given[0]});`, `{ ${start} const v = ${given[1]}; const a = at(r, s); for (let i = 0; i < a.length; i++) a[i] = copy(v); }`];
  }
  count("set de [T; N]");
  const same = every.filter((one) => one.element === type.element);
  const from = pick(same);
  const other = chance(70) ? deep(from, false) ?? plainPlace(from) : null;
  const list = other === null ? array(from, 2, false) : null;
  if (other === null && list![0].startsWith("new Array")) return null; // the type does not come from the place
  const size = other === null ? 0 : from.size;
  const numbers = chance(30) ? [] : [below(type.size + 1), below(size + 1), size].slice(0, 1 + below(3)).map((n) => (chance(3) ? n + 3 : n));
  if (numbers.length === 3) numbers[2] = Math.min(numbers[2]!, numbers[1]! + below(type.size + 1));
  const text = numbers.map((n) => `, ${chance(50) ? n : `same<usize>(${n})`}`).join("");
  return [
    `${place.types}.set(${other === null ? list![0] : other.types}${text});`,
    `{ ${start} ${other === null ? `const b = ${list![1]};` : `const q = ${other.root}; const t = ${other.steps}; const b = at(q, t);`} write(at(r, s), b${numbers.map((n) => `, ${n}`).join("")}); }`,
  ];
}

// A [T; N] that is a direct field, without indices.
function plainPlace(type: Fixed): ReturnType<typeof steps> | null {
  const owners = types.flatMap((one) => one.fields.filter((field) => field.type === type).map((field) => ({ one, field })));
  if (owners.length === 0) return null;
  const { one, field } = pick(owners);
  const variables = scope.filter((other) => other.type === one && other.changes);
  if (variables.length === 0 || chance(30)) return steps(["w", "w"], `o_${one.name}.${field.name}`);
  const { name } = pick(variables);
  return steps([name, name], field.name);
}

function statement(depth: number): Both {
  if (chance(12)) {
    const type = pick(SCALARS);
    const start = scalar(type, 2);
    const name = `n${names++}`;
    numbers.push({ name, type });
    return [`let ${name}: ${type} = ${start[0]};`, `let ${name} = [${start[1]}];`];
  }
  if (chance(8) && numbers.length > 0) {
    const { name, type } = pick(numbers);
    return [`print(\`\${${name}}\`);`, `print(\`\${${inText(type, `${name}[0]`)}}\`);`];
  }
  if (owned && chance(5)) {
    const { name } = pick(types);
    count("fill e set de own");
    if (chance(40)) {
      const outer = lent;
      lent = [...lent, `own_${name}`];
      const given = whole(types.find((one) => one.name === name)!, 2, false);
      lent = outer;
      return [`own_${name}.fill(${given[0]});`, `{ const v = ${given[1]}; for (let i = 0; i < 4; i++) own_${name}[i] = copy(v); }`];
    }
    const from = chance(50) ? `own_${name}` : `w.a_${name}`;
    const numbers = [below(5), below(3), 2 + below(2)].slice(0, 1 + below(3));
    const text = numbers.map((n) => `, ${n}`).join("");
    return [`own_${name}.set(${from}${text});`, `write(own_${name}, ${from}${text});`];
  }
  if (chance(6)) {
    const found = writes();
    if (found !== null) return found;
  }
  if (chance(20)) {
    const found = changes();
    if (found !== null) return found;
  }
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
  if (way === 16 && chance(30)) {
    const every = types.flatMap((one) => parts(one)).map((part) => part.type).filter((one) => typeof one !== "string").filter(isFixed);
    if (every.length > 0) {
      const over = pick(every);
      const { element } = over;
      const from = whole(over, 2, true);
      if (typeof element === "string") {
        count("for...of em [T; N]");
        const inside = block(depth - 1, 1 + below(2));
        return [`for (const x of ${from[0]}) { print(\`\${x}\`);\n${inside[0]}\n}`, `for (const x of ${from[1]}) { print(\`\${${inText(element, "x")}}\`);\n${inside[1]}\n}`];
      }
      if (!isFixed(element)) {
        count("for...of em [T; N]");
        const variable = `v${names++}`;
        const outer = scope;
        scope = [...scope, { name: variable, type: element, changes: false }];
        const inside = block(depth - 1, 1 + below(2));
        const shown = show(element, [variable, variable]);
        scope = outer;
        return [`for (const ${variable} of ${from[0]}) {\n${inside[0]}\n${shown[0]}\n}`, `for (const ${variable} of ${from[1]}) {\n${inside[1]}\n${shown[1]}\n}`];
      }
    }
  }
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

// The world has an array, an object and a value that may be missing of each type, and the functions that change all this.
function helpers(): Both {
  const one = (type: Type, k: string, i: number, js: boolean): string => {
    if (typeof type !== "string") return made(type, `(${k} + ${i + 1})`, js);
    const number = `(${k} * ${2 * i + 3} + ${i}) % 100`;
    return type === "boolean" ? `${number} > 50` : js ? number : `${type}(${number})`;
  };
  const made = (type: Struct | Fixed, k: string, js: boolean): string =>
    isFixed(type) ? `[${Array.from({ length: type.size }, (_, i) => one(type.element, k, i, js)).join(", ")}]`
      : `{ ${type.fields.map((field, i) => `${field.name}: ${one(field.type, k, i, js)}`).join(", ")} }`;
  const shown = (type: Struct, js = false) => `\`${leaves(type).map((leaf) => `\${${js ? inText(leaf.type, `p.${leaf.path}`) : `p.${leaf.path}`}}`).join(" ")}\``;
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
  types2 = [...SCALARS, ...types, ...new Set(types.flatMap((one) => parts(one)).map((part) => part.type).filter((one) => typeof one !== "string" && isFixed(one)))];
  // changes the whole value, then a part, and lends the place again
  const pokes = types2.map((type, i): Both => {
    const name = nameOf(type);
    const list = leaves(type);
    const part = typeof type === "string" ? null : pick(list);
    const again = part === null ? null : [`poke_${SCALARS.indexOf(part.type)}(ref p.${part.path}, x);`.replace(".[", "["), `poke_${SCALARS.indexOf(part.type)}(reach(r[0][r[1]], ${JSON.stringify(part.path.match(/[A-Za-z_]\w*|\d+/g)!.map((one) => (/^\d/.test(one) ? Number(one) : one)))}), x);`];
    const [set, setJs] = type === "boolean" ? ["p = !p === v;", "r[0][r[1]] = !old === v;"]
      : type === "f64" ? ["p -= v; p = p / 2 + 1;", "r[0][r[1]] = (old - v) / 2 + 1;"]
      : type === "f32" ? ["p -= v; p = p / 3 + 1;", "r[0][r[1]] = fround(fround(fround(old - v) / 3) + 1);"]
      : typeof type === "string" ? ["p ^= v; p ^= 1;", `r[0][r[1]] = old ^ v ^ 1${type === "u32" ? " >>> 0" : ""};`.replace(/= (.*) >>> 0/, "= ($1) >>> 0")]
      : [`const x = p${part!.path.startsWith("[") ? "" : "."}${part!.path}; p = v; ${again![0]}`, `const x = old${part!.path.startsWith("[") ? "" : "."}${part!.path}; r[0][r[1]] = copy(v); ${again![1]}`];
    return [
      `function poke_${i}(ref p: ${name}, v: ${name}): ${name} { const old = p; ${set} return old; }
function kept_poke_${i}(ref p: ${name}, v: ${name}): ${name} { const f = (ref q: ${name}, k: ${name}): ${name} => poke_${i}(ref q, k); return f(ref p, v); }
`,
      `function poke_${i}(r, v) { const old = copy(r[0][r[1]]); ${setJs} return old; }
`,
    ];
  });
  works = [];
  const made2: Work[] = [];
  const works2 = Array.from({ length: 3 }, (_, i): Both => {
    const work: Work = { name: `work_${i}`, first: pick(types), second: pick(SCALARS) };
    scope = [{ name: "pa", type: work.first, changes: true }];
    numbers = [{ name: "pb", type: work.second }];
    const inside = block(1, 2 + below(4));
    scope = [];
    numbers = [];
    made2.push(work);
    works = [...made2];
    return [
      `function work_${i}(ref pa: ${work.first.name}, ref pb: ${work.second}, ref w: World, k: u32): void throws Refused uses io.out {
const three: usize = same<usize>(3);
print(\`\${show_${work.first.name}(pa)} \${pb}\`);
${inside[0]}
if (k === 0) { throw new Refused(); }
}
`,
      `function work_${i}(ra, rb, w, k) {
let pa = ra[0][ra[1]]; const pb = [rb[0][rb[1]]];
try {
print(\`\${show_${work.first.name}(pa)} \${${inText(work.second, "pb[0]")}}\`);
${inside[1]}
if (k === 0) { throw refused; }
} finally { ra[0][ra[1]] = pa; rb[0][rb[1]] = pb[0]; }
}
`,
    ];
  });
  const text = `${each(declared)}
class Refused extends Error {}
interface World { ${each(({ name }) => `a_${name}: ${name}[]; o_${name}: ${name}; m_${name}: ${name} | null; f_${name}: (p: ${name}) => ${name}; c_${name}: (a: ${name}, x: f64, b: ${name}) => ${name}; `)}}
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
${pokes.map((one) => one[0]).join("")}${works2.map((one) => one[0]).join("")}
function change(ref w: World, k: usize): void {
  switch (k % ${steps.length}) {
${steps.map((step, i) => `    ${i === steps.length - 1 ? "default" : `case ${i}`}: ${step} break;\n`).join("")}  }
}
function world(): World {
  return { ${each((type) => `a_${type.name}: [make_${type.name}(1), make_${type.name}(2), make_${type.name}(3), make_${type.name}(4), make_${type.name}(5)], o_${type.name}: make_${type.name}(6), m_${type.name}: null, c_${type.name}: choose_${type.name}, f_${type.name}: (p) => ({ ...p, ${type.fields[0]!.name}: make_${type.name}(9).${type.fields[0]!.name} }), `)}};
}
`;
  const js = `const refused = { refused: true }; const defect = { defect: true };
function copy(x) { if (typeof x !== "object" || x === null) return x; if (Array.isArray(x)) return x.map(copy); const made = {}; for (const name in x) made[name] = copy(x[name]); return made; }
const fround = Math.fround;
// no meio exato de dois textos, o de algarismo par, como em String(x); toPrecision daria o maior
function tied(x, p) { const m = /^(-?[\\d.]*)5(0*)(e.*)?$/.exec(x.toPrecision(60).replace(/\\.?0+(e|$)/, "$1")); if (m === null || m[2] !== "" || !m[1].includes(".") || m[1].replace(/^-?0*\\.?0*/, "").replace(".", "").length !== p || !/[02468]\\.?$/.test(m[1])) return null; return m[1] + (m[3] ?? ""); }
function single(x) { for (let p = 1; p < 10; p++) { const y = Number(tied(x, p) ?? x.toPrecision(p)); if (fround(y) === x) return String(y); } return String(x); }
function element(a, i) { if (i >= a.length) throw defect; return a[i]; }
function same(x) { return x; }
function filled(n, x) { return Array.from({ length: n }, () => copy(x)); }
function at(r, s) { let x = r; for (const k of s) { if (typeof k === "number" && k >= x.length) throw defect; x = x[k]; } return x; }
function put(r, s, v) { const x = at(r, s.slice(0, -1)); const k = s.at(-1); at(x, [k]); x[k] = v; }
function reach(r, s) { at(r, s); return [at(r, s.slice(0, -1)), s.at(-1)]; }
function write(a, b, at = 0, start = 0, end = b.length) { if (end > b.length || start > end || at > a.length || end - start > a.length - at) throw defect; const from = b.slice(start, end).map(copy); from.forEach((x, i) => (a[at + i] = x)); }
function stop(x, k) { if (k === 0) throw refused; return x; }
function number(w, k) { change(w, k); return k; }
function position(w, k) { change(w, k); return k % 4; }
${each((type) => `function make_${type.name}(k) { return ${made(type, "k", true)}; }
function show_${type.name}(p) { return ${shown(type, true)}; }
function later_${type.name}(p, w, k) { change(w, k); return p; }
function before_${type.name}(w, k) { const p = copy(element(w.a_${type.name}, k % 4)); change(w, k); return p; }
function choose_${type.name}(a, x, b) { return x < 50 ? a : b; }
function refuse_${type.name}(p, k) { if (k === 0) throw refused; return p; }
`)}
${pokes.map((one) => one[1]).join("")}${works2.map((one) => one[1]).join("")}
function change(w, k) {
  switch (k % ${steps.length}) {
${steps.map((step, i) => `    case ${i}: ${step.replace(/(\w+\.a_\w+)\[(k % \S+\.length)\] = (.*);/, "if ($1.length === 0) throw defect; $1[$2] = $3;")} break;\n`).join("")}  }
}
function world() {
  return { ${each((type) => `a_${type.name}: [make_${type.name}(1), make_${type.name}(2), make_${type.name}(3), make_${type.name}(4), make_${type.name}(5)], o_${type.name}: make_${type.name}(6), m_${type.name}: null, c_${type.name}: choose_${type.name}, f_${type.name}: (p) => ({ ...p, ${type.fields[0]!.name}: make_${type.name}(9).${type.fields[0]!.name} }), `)}};
}
`;
  return [text, js];
}

function program(): Both {
  scope = [];
  numbers = [];
  owned = true;
  names = 0;
  const body = block(2, 6 + below(14));
  owned = false;
  const last = join2(types.flatMap((type) => [
    [`for (let i: usize = 0; i < own_${type.name}.length; i++) { print(show_${type.name}(own_${type.name}[i])); }`, `for (const x of own_${type.name}) print(show_${type.name}(x));`],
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
  const text = `${shared}${programs.map((one, i) => `function p${i}(): void uses io.out {
  try {
${types.map(({ name }) => `    const own_${name}: own ${name}[] = try alloc<${name}>(4);
    for (let i: usize = 0; i < 4; i++) { own_${name}[i] = make_${name}(i + 10); }
`).join("")}    q${i}(${types.map(({ name }) => `ref own_${name}`).join(", ")});
    print("done");
  } catch (e) { switch (e.kind) { case "OutOfMemory": break; } }
}
function q${i}(${types.map(({ name }) => `own_${name}: ref ${name}[]`).join(", ")}): void uses io.out {
const w = world();\nconst three: usize = w.a_${types[0]!.name}.length - 2;\n${one[0]}\n}\n`).join("")}export function main(): void uses io.out, os.args {
  switch (args()[0]) {
${programs.map((_, i) => `    case "${i}": p${i}(); break;\n`).join("")}    default: break;\n  }
}
`;
  const run = new Function("print", `${sharedJs}return { defect, run: [${programs.map((one) => `() => {\nconst w = world();\n${types.map(({ name }) => `const own_${name} = [10, 11, 12, 13].map(make_${name});\n`).join("")}${one[1]}\nprint("done");\n}`).join(",\n")}] };`);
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

// On Wine, both executables are Windows ones.
const command = (path: string, given: string[]) => (wine === null ? [path, ...given] : [...wine.prefix, wine.loader, path, ...given]);
function launch(path: string, given: string[]): { status: number | null; signal: string | null; stdout: string; stderr: string } {
  const [first, ...rest] = command(path, given);
  return spawnSync(first!, rest, { encoding: "utf8" });
}

// The lines of a program that has to end with 0 and write one for each case, and no more.
function linesOf(output: string, count: number, text: string): string[] {
  const { status, signal, stdout, stderr } = launch(output, []);
  const lines = stdout.replaceAll("\r", "").split("\n");
  const last = lines.pop();
  if (status !== 0 || lines.length !== count || last !== "") {
    failed(`semente ${options.seed}: saída ${signal ?? status} ${stderr.trim()}, ${lines.length} linhas para ${count} casos`, text);
  }
  return lines;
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

const did: Record<string, number> = {}; // in how many files the optimizer did each thing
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
      const build = await start(compiler, ["build", "--internal-did", source, "-o", output, ...checked]);
      countDid(did, build.stderr);
      if (build.status !== 0) {
        failed(`semente ${options.seed}, a partir do ${first}: ${build.stderr.slice(0, 600)}`, made.text);
        continue;
      }
      const other = join(folder, `plain${worker}${exe}`);
      if (options.plain) await start(compiler, ["build", "--internal-plain", source, "-o", other, ...checked]);
      for (let i = 0; i < made.expected.length; i++) {
        const { output: wanted, stops } = made.expected[i]!;
        const got = await start(output, [String(i)]);
        if (options.plain && JSON.stringify(got) !== JSON.stringify(await start(other, [String(i)]))) {
          failed(`semente ${options.seed}, a partir do ${first}, programa ${i}: outro resultado sem o otimizador`, made.text);
          break;
        }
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
  console.log(`${total} programas a partir da semente ${options.seed}: ${failures} falhas; ${JSON.stringify(seen)}; otimizados, em grupos de ${EACH}: ${JSON.stringify(did)}`);
}

// ---------------------------------------------------------------- fill and set
// own, fixed-size and managed arrays, of all the number types, with all the small sizes, against
// JavaScript arrays. The source and the destination are often the same array.
function movements(): void {
  const total = Number(options.moves);
  let made = 0;
  for (let first = 0; first < total && failures < 5; first += EACH) {
    state = Math.imul(Number(options.seed) + first, 0x27d4eb2d);
    const wanted: string[] = [];
    const tests = Array.from({ length: Math.min(EACH, total - first) }, (_, i) => {
      const type = pick(SCALARS);
      const sizes = [below(pick([4, 40, 5000])), below(pick([20, 300])), 1 + below(pick([4, 100])), below(60)];
      const at = (k: number) => (type === "boolean" ? k % 2 === 0 : k % 100);
      const lists = sizes.map((size, one) => Array.from({ length: size }, (_, k) => at(k * (one + 3) + one)));
      const cast = type === "boolean" ? "k % 2 === 0" : `${type}(k % 100)`;
      const lines: string[] = [];
      const shown: string[] = [];
      for (let k = 0; k < 12; k++) {
        const to = below(3);
        const from = chance(50) ? to : below(4);
        const a = lists[to]!;
        const b = lists[from]!;
        if (chance(25)) {
          const x = below(100);
          a.fill(at(x));
          lines.push(`a${to}.fill(${at(x)});`);
        } else {
          const start = below(b.length + 1);
          const end = start + below(Math.min(b.length - start, a.length) + 1);
          const place = below(a.length - (end - start) + 1);
          const part = b.slice(start, end);
          part.forEach((x, j) => (a[place + j] = x));
          lines.push(`a${to}.set(a${from}, ${place}, ${start}${end === b.length && chance(50) ? "" : `, ${end}`});`);
        }
        let sum = 7;
        a.forEach((x, j) => (sum = (sum * 31 + (x === true ? 1 : x === false ? 0 : Number(x)) + j) % 1000003));
        shown.push(`${sum}`);
        lines.push(`sum = 7; for (let j: usize = 0; j < a${to}.length; j++) { sum = (sum * 31 + ${type === "boolean" ? `(a${to}[j] ? 1 : 0)` : `u64(a${to}[j])`} + u64(j)) % 1000003; } line += \`\${sum} \`;`);
        made++;
      }
      wanted.push(shown.join(" "));
      const fill = (name: string, one: number) => `for (let j: usize = 0; j < ${name}.length; j++) { const k: usize = j * ${one + 3} + ${one}; ${name}[j] = ${cast}; }`;
      return `function m${i}(): void uses io.out {
  const guard: u64 = ${below(1000)};
  try {
    const a0: own ${type}[] = try alloc<${type}>(${sizes[0]});
    const a1: own ${type}[] = try alloc<${type}>(${sizes[1]});
    let a2: [${type}; ${sizes[2]}] = new Array<${type}>(${sizes[2]}).fill(${type === "boolean" ? "false" : "0"});
    const a3: ${type}[] = new Array<${type}>(${sizes[3]}).fill(${type === "boolean" ? "false" : "0"});
    let line = "";
    let sum: u64 = guard;
    ${[0, 1, 2, 3].map((one) => fill(`a${one}`, one)).join("\n    ")}
    ${lines.join("\n    ")}
    print(line.trim());
    if (guard > 1000) { print("lost"); }
    free(a0);
    free(a1);
  } catch (e) { switch (e.kind) { case "OutOfMemory": print("memory"); break; } }
}
`;
    });
    const source = join(folder, "moves.ty");
    const output = join(folder, `moves${exe}`);
    const text = `${tests.join("")}export function main(): void uses io.out {\n${tests.map((_, i) => `  m${i}();\n`).join("")}}\n`;
    writeFileSync(source, text);
    const build = launch(compiler, ["build", source, "-o", output, ...checked]);
    if (build.status !== 0) {
      failed(`${build.stderr || build.stdout}`.slice(0, 500), text);
      continue;
    }
    const ours = linesOf(output, wanted.length, text);
    const wrong = wanted.findIndex((line, i) => line !== ours[i]);
    if (wrong >= 0) failed(`semente ${options.seed}, fill e set, m${wrong}\n  Types:      ${ours[wrong]}\n  referência: ${wanted[wrong]}`, text);
  }
  console.log(`fill e set: ${made} chamadas iguais às de JavaScript`);
}

layouts();
movements();
await programs();
if (failures === 0) rmSync(folder, { recursive: true, force: true });
process.exit(failures === 0 ? 0 : 1);
