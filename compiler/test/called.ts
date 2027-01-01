// Who called, after a defect (types-4.md, section 9): random programs, with recursion, function literals, stored
// functions, generic ones and ones from another module, `std` functions that call those of the program, errors caught on
// the way and large frames. The test runs each on its own, with its own stack, and the program's error output has to match.
// Usage: node compiler/test/called.ts [--seed N] [--count N] [--compiler FILE] [--wine] [--work DIR]
//      node compiler/test/called.ts --save DIR, which only writes the programs, for another test
//      node compiler/test/called.ts --broken, where the test's stack forgets one case: it has to notice
import { rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler as built, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "1000" }, compiler: { type: "string", default: built }, wine: { type: "boolean" }, broken: { type: "boolean" }, save: { type: "string" }, work: { type: "string" } },
});
const compiler = resolve(options.compiler);
let state = Number(options.seed) >>> 0;
function random(below: number): number { // mulberry32
  state = (state + 0x6d2b79f5) >>> 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % below;
}
const pick = <T>(list: readonly T[]): T => list[random(list.length)]!;

const used: Record<string, number> = {};

// ---------------------------------------------------------------- what the program does
// A fragment is the text, with the marks of the places that can appear in the output, and what it does here.
interface Mark { file: string; line: number; column: number }
type Text = (string | Mark)[];
interface Piece<T> { text: Text; run: (around: Record<string, number>) => T }
type Value = Piece<number>;
type Action = Piece<void>;

class Defect extends Error {}
class Lost extends Error { x: number; constructor(x: number) { super(); this.x = x; } }
class TooLong extends Error {}
let left = 0; // how many times it still goes through a place that can fail
let steps = 0;
let first = ""; // the start of the first line, and its place
let place: Mark | null = null;
let endless = false; // fell into the recursion that does not end
let stack: { shown: string; at: Mark }[] = [];
let ticks = 0;
const met = new Set<string>(); // what the run came across

const mark = (): Mark => ({ file: "", line: 0, column: 0 });
// A call, written in the function `shown`.
function call<T>(shown: string, at: Mark, body: () => T): T {
  if (++steps > 20000) throw new TooLong();
  stack.push({ shown, at });
  const result = body();
  stack.pop();
  return result;
}

interface Place { shown: string; names: string[]; depth: number } // where it is written from: the function, the variables and how many levels still fit
interface Callee { form: "plain" | "pair" | "lost" | "deep" | "generic"; name: string; run: (x: number, n: number, f?: (x: number) => number) => number }
let functions: Callee[] = []; // from the last to the first, because each one only calls those that already exist
const space = (): string => (random(6) === 0 ? "\n    " : "");

const plain = (at: Place): Callee | undefined => {
  const some = functions.filter((one) => one.form === "plain");
  return some.length === 0 || at.depth <= 0 ? undefined : pick(some);
};

function value(at: Place): Value {
  const simple = (): Value => {
    if (random(3) === 0) { const n = random(50); return { text: [`u32(${n})`], run: () => n }; }
    const name = pick(at.names);
    return { text: [name], run: (around) => around[name]! };
  };
  if (at.depth <= 0 || functions.length === 0) return simple();
  const inner: Place = { ...at, depth: at.depth - 1 };
  const form = random(13);
  if (form === 0) return simple();
  if (form === 1) {
    const a = value(inner), b = value(inner);
    return { text: ["(", ...a.text, " + ", space(), ...b.text, ") % 97"], run: (around) => (a.run(around) + b.run(around)) % 97 };
  }
  if (form === 2) {
    const a = value(inner);
    return { text: ["u32(`<${", ...a.text, "}>`.length)"], run: (around) => String(a.run(around)).length + 2 };
  }
  if (form === 3) {
    const test = value(inner), a = value(inner), b = value(inner);
    return { text: ["(", ...test.text, " % 2 === 0 ? ", ...a.text, " : ", space(), ...b.text, ")"], run: (around) => (test.run(around) % 2 === 0 ? a.run(around) : b.run(around)) };
  }
  if (form === 4) return library(inner);
  const callee = pick(functions.filter((one) => one.form !== "lost"));
  if (callee === undefined) return simple();
  const x = value(inner), here = mark(), shown = at.shown;
  if (callee.form === "deep") {
    const n = random(4) === 0 ? 20 + random(40) : random(6);
    return { text: [here, callee.name, "(ref s, ", space(), ...x.text, `, ${n})`], run: (around) => { const given = x.run(around); return call(shown, here, () => callee.run(given, n)); } };
  }
  if (callee.form === "generic") {
    const f = step(inner);
    return { text: [here, callee.name, "(ref s, ", ...x.text, ", ", space(), ...f.text, ")"], run: (around) => { const given = x.run(around), go = f.run(around); return call(shown, here, () => callee.run(given, 0, go)); } };
  }
  return { text: [here, callee.name, "(ref s, ", space(), ...x.text, callee.form === "pair" ? ").a" : ")"], run: (around) => { const given = x.run(around); return call(shown, here, () => callee.run(given, 0)); } };
}

// A function as a value: one of the program's, or a literal. It holds the text and the function from here.
function step(at: Place): Piece<(x: number) => number> {
  const known = plain(at);
  if (known !== undefined && random(3) === 0) return { text: [known.name], run: () => (x) => known.run(x, 0) };
  const name = `y${at.depth + 1}`;
  const body = value({ ...at, shown: inside(at.shown), names: [...at.names, name] });
  return { text: ["(ref s, ", name, ") => ", space(), ...body.text], run: (around) => (x) => body.run({ ...around, [name]: x }) };
}
const inside = (shown: string): string => (shown.startsWith("a function in ") ? shown : `a function in ${shown}`);

// A std function that calls one of the program's.
const LIST = [4, 1, 3];
function library(at: Place): Value {
  const name = `z${at.depth}`, here = mark(), shown = at.shown;
  const body = value({ ...at, shown: inside(at.shown), names: [...at.names, name] });
  const on = (around: Record<string, number>, one: number): number => body.run({ ...around, [name]: one });
  const over = (method: string, start: string, end: string, run: (around: Record<string, number>) => number): Value =>
    ({ text: [method === "filter" ? "u32(s.list." : method === "map" ? "s.list." : "(s.list.", here, method, "(", start, " => ", space(), ...body.text, end], run: (around) => { met.add("std"); return call(shown, here, () => run(around)); } });
  switch (random(4)) {
    case 0: return over("map", `(${name})`, ")[1]", (around) => LIST.map((one) => on(around, one))[1]!);
    case 1: return over("filter", `(${name})`, " % 2 === 0).length)", (around) => LIST.filter((one) => on(around, one) % 2 === 0).length);
    case 2: return over("some", `(${name})`, " === 200) ? u32(1) : u32(0))", (around) => (LIST.some((one) => on(around, one) === 200) ? 1 : 0));
    default: return over("findIndex", `(${name})`, " === 200) === null ? u32(5) : u32(6))", (around) => (LIST.findIndex((one) => on(around, one) === 200) < 0 ? 5 : 6));
  }
}

// The place that can fail.
function tick(at: Place): Action {
  const where = mark();
  const form = random(40), misuse = form === 5 || form === 6;
  const [name, text]: [string, Text] = form === 0 ? ["D0002 integer_overflow", ["s.zero ", where, "-= 1;"]]
    : form === 1 ? ["D0003 division_by_zero", ["v = v ", where, "/ s.zero;"]]
    : form === 2 ? ["D0006 null_value", ["v = s.none", where, "!;"]]
    : form === 3 ? ["D0004 conversion_out_of_range", ["v = u32(", where, "u8(v + 300));"]]
    : form === 4 ? ["D0007 stack_overflow", ["v = ", where, "endless0(ref s, v);"]]
    : misuse ? ["D0009 assertion_failed", [where, "fail(\"no\");"]]
    : ["D0001 index_out_of_bounds", ["v = s.list", where, "[9];"]];
  return { text: ["if (s.left === 0) { ", ...text, " }\n  s.left -= 1;"], run: () => {
    ticks++;
    if (left > 0) { left--; return; }
    first = name;
    place = where;
    if (form === 4) { stack.push({ shown: at.shown, at: where }); endless = true; }
    if (misuse) stack.push({ shown: at.shown, at: where });
    met.add(name);
    throw new Defect();
  } };
}

function action(at: Place): Action {
  const form = random(12);
  const inner: Place = { ...at, depth: at.depth - 1 };
  const set = (one: Value): Action => ({ text: ["v = (v + ", ...one.text, ") % 97;"], run: (around) => { const before = around["v"]!; around["v"] = (before + one.run(around)) % 97; } });
  if (form < 2) return tick(at);
  if (form === 2 && at.depth > 0) {
    const test = value(inner), a = block(inner), b = block(inner);
    return { text: ["if (", ...test.text, " % 2 === 0) {\n  ", ...a.text, "\n  } else {\n  ", ...b.text, "\n  }"], run: (around) => { if (test.run(around) % 2 === 0) a.run(around); else b.run(around); } };
  }
  if (form === 3 && at.depth > 0) {
    const name = `i${at.depth}`, a = block({ ...inner, names: [...at.names, name] });
    return { text: [`for (let ${name}: u32 = 0; ${name} < 2; ${name}++) {\n  `, ...a.text, "\n  }"], run: (around) => { for (let i = 0; i < 2; i++) { around[name] = i; a.run(around); } delete around[name]; } };
  }
  if (form === 4) { // stored in a variable, in an object or in an array
    const f = step(inner), x = value(inner), here = mark(), shown = at.shown;
    const [start, target]: [Text, Text] = pick<[Text, Text]>([[["const k: Step = ", ...f.text, ";"], [here, "k"]], [["const k: Tool = { run: ", ...f.text, " };"], ["k.", here, "run"]], [["const k: Step[] = [", ...f.text, "];"], [here, "k[0]"]]]);
    return { text: ["{ ", ...start, "\n  v = ", ...target, "(ref s, ", ...x.text, "); }"], run: (around) => { const go = f.run(around), given = x.run(around); met.add("guardada"); around["v"] = call(shown, here, () => go(given)); } };
  }
  const lost = functions.filter((one) => one.form === "lost");
  if (form <= 6 && lost.length > 0) {
    const callee = pick(lost), x = value(inner), here = mark(), shown = at.shown;
    return { text: ["try { v = try ", here, callee.name, "(ref s, ", space(), ...x.text, "); } catch (e) { switch (e.kind) { case \"Lost\": v = e.x; break; } }"], run: (around) => {
      const given = x.run(around), depth = stack.length;
      try { around["v"] = call(shown, here, () => callee.run(given, 0)); } catch (e) {
        if (!(e instanceof Lost)) throw e;
        met.add("erro pego");
        if (!options.broken) stack.length = depth;
        around["v"] = e.x;
      }
    } };
  }
  if (form === 7) { // the order of the elements changes, but the first comparison always happens, and they all do the same
    const here = mark(), shown = at.shown;
    const body = value({ ...inner, shown: inside(at.shown), names: ["u32(1)"] });
    return { text: ["if (s.left < 4) { s.left = 0; const q = copy s.list; q.", here, "sort((o, p) => (", ...body.text, " === 200) || o < p ? -1 : 1); }"], run: (around) => {
      if (left >= 4) return;
      left = 0;
      met.add("sort");
      call(shown, here, () => body.run({ ...around, "u32(1)": 1 }));
    } };
  }
  if (form === 8) { // a frame of several pages
    const x = value(inner);
    return { text: ["{ let big: [u32; 3000] = new Array<u32>(3000).fill(1); big[7] = ", ...x.text, "; v = big[7]; }"], run: (around) => { around["v"] = x.run(around); } };
  }
  return set(value(at));
}
function block(at: Place): Action {
  const parts = Array.from({ length: 1 + random(3) }, () => action(at));
  return { text: parts.flatMap((one, i) => (i === 0 ? one.text : ["\n  ", ...one.text])), run: (around) => { for (const one of parts) one.run(around); } };
}

const NAMES = ["a", "go", "read_all", "$x", "_", "find", "walk", "map", "aVeryLongNameThatNobodyWouldWriteInAProgramButThatIsStillAccepted", "sort", "next", "main2", "test1", "b9", "visit"];
function declare(name: string): { callee: Callee; text: Text } {
  const form = pick(["plain", "plain", "plain", "pair", "lost", "deep", "generic"] as const);
  const at: Place = { shown: name, names: ["x", "v"], depth: 1 + random(3) };
  if (form === "generic") {
    const a = mark(), b = mark();
    const callee: Callee = { form, name, run: (x, _n, f) => { const inner = call(name, b, () => f!(x)); return call(name, a, () => f!(inner)); } };
    return { callee, text: [`function ${name}<T>(ref s: State, x: T, f: (ref s: State, x: T) => T): T {\n  return `, a, "f(ref s, ", space(), b, "f(ref s, x));\n}"] };
  }
  const body = block(at);
  const end = (around: Record<string, number>): number => around["v"]!;
  const start = "  let v: u32 = x;\n  ";
  if (form === "deep") {
    const here = mark(), after = random(2) === 0;
    const run = (x: number, n: number): number => {
      if (n === 0) return x;
      const around = { x, v: x };
      if (!after) body.run(around);
      const given = around.v, result = call(name, here, () => run(given, n - 1));
      if (after) { around.v = result; body.run(around); return around.v; }
      return (result + 1) % 97;
    };
    const again: Text = [here, name, "(ref s, ", space(), "v, n - 1)"];
    return { callee: { form, name, run }, text: [`function ${name}(ref s: State, x: u32, n: u32): u32 {\n  if (n === 0) { return x; }\n${start}`, ...(after ? ["v = ", ...again, ";\n  ", ...body.text, "\n  return v;"] : [...body.text, "\n  return (", ...again, " + 1) % 97;"]), "\n}"] };
  }
  const run = (x: number): number => {
    const around = { x, v: x };
    body.run(around);
    if (form === "lost" && around.v % 2 === 0) throw new Lost(around.v);
    return end(around);
  };
  const result = form === "pair" ? "Pair" : form === "lost" ? "u32 throws Lost" : "u32";
  return { callee: { form, name, run }, text: [`function ${name}(ref s: State, x: u32): ${result} {\n${start}`, ...body.text, form === "pair" ? "\n  return { b: x, a: v };\n}" : form === "lost" ? "\n  if (v % 2 === 0) { throw new Lost({ x: v }); }\n  return v;\n}" : "\n  return v;\n}"] };
}

const COMMON = `import { fail } from "std/test";
export interface State { left: u32; zero: u32; none: u32 | null; list: u32[]; }
export struct Pair { a: u32; b: u32; }
export class Lost extends Error { readonly x: u32; }
export type Step = (ref s: State, x: u32) => u32;
export interface Tool { run: Step; }
`;
// The recursion that does not end: each function calls the next one, with frames of different sizes.
// Wine ends without the message when the stack runs out in a frame of several pages: see compiler/README.md.
const loop = (count: number): { text: Text; names: Mark[]; calls: Mark[] } => {
  const names: Mark[] = [], calls: Mark[] = [], text: Text = [];
  for (let i = 0; i < count; i++) {
    const name = mark(), at = mark(), big = random(8) === 0 && wine === null;
    names.push(name); calls.push(at);
    text.push("export function ", name, `endless${i}(ref s: State, x: u32): u32 { `, big ? "let big: [u32; 2000] = new Array<u32>(2000).fill(1); big[1] = x; return big[1] + " : "return 1 + ", at, `endless${(i + 1) % count}(ref s, x); }\n`);
  }
  return { text, names, calls };
};
function lay(file: string, text: Text): string {
  let all = "", line = 1, start = 0;
  for (const part of text) {
    if (typeof part === "string") {
      for (let at = part.indexOf("\n"); at >= 0; at = part.indexOf("\n", at + 1)) { line++; start = all.length + at + 1; }
      all += part;
    } else { part.file = file; part.line = line; part.column = all.length - start + 1; }
  }
  return all;
}

const folder = options.save ?? workFolder("called");
const launch = (command: string[]) => run(wine ? [...wine.prefix, wine.loader, ...command] : command, "", { timeoutMs: 60_000 });
const failures: string[] = [];
const count = Number(options.count);
const text = (one: Mark): string => `${one.file}:${one.line}:${one.column}`;
let most = 0;
for (let at = 0; at < count && failures.length < 5; at++) {
  functions = [];
  const size = 2 + random(7), split = random(2) === 0 ? size : random(size); // the first ones stay in the other module
  const names = [...NAMES].sort(() => random(3) - 1).slice(0, size);
  const parts: Text[] = [];
  for (const name of names) {
    const one = declare(name);
    functions.push(one.callee);
    parts.push(one.text);
  }
  const body = block({ shown: "main", names: ["v"], depth: 3 });
  const rounds = loop(1 + random(4));
  const file = `case${options.save ? at : at % 8}.ty`, other = `other${options.save ? at : at % 8}.ty`;
  const otherText: Text = [COMMON, ...rounds.text, ...parts.slice(0, split).flatMap((one) => ["export ", ...one, "\n"])];
  const shared = "Lost, Pair, State, Step, Tool, endless0";
  const [otherSource, build] = [lay(other, otherText), (start: number): string => lay(file, [`import { ${[shared, ...names.slice(0, split)].join(", ")} } from "./${other}";\nimport { fail } from "std/test";\n`, ...parts.slice(split).flatMap((one) => [...one, "\n"]), `export function main(): void uses io.out {\n  const s: State = { left: ${start}, zero: 0, none: null, list: [${LIST.join(", ")}] };\n  let v: u32 = 1;\n  `, ...body.text, "\n  print(v);\n}\n"])];
  const attempt = (start: number): "defeito" | "fim" | "longo" => {
    left = start; steps = 0; ticks = 0; stack = []; endless = false; met.clear();
    try { body.run({ v: 1 }); return "fim"; } catch (e) {
      if (e instanceof TooLong) return "longo";
      if (e instanceof Defect) return "defeito";
      throw e;
    }
  };
  let start = 5 + random(40), ended = attempt(start);
  if (ended === "fim" && ticks > 0) { start = Math.max(random(ticks), random(ticks)); ended = attempt(start); }
  if (ended !== "defeito") { at--; continue; }
  const source = build(start);
  writeFileSync(join(folder, file), source);
  writeFileSync(join(folder, other), otherSource);
  if (options.save) continue;
  const made = launch([compiler, "run", join(folder, file)]);
  const found = made.stderr.replaceAll("\r\n", "\n").replaceAll(join(folder, "/"), "");
  let calls = stack.map((one) => `  called by ${one.shown} at ${text(one.at)}`).reverse();
  let line = `defect ${first} at ${text(place!)}${first.startsWith("D0009") ? ": no" : ""}`;
  if (endless) { // how far the stack goes, the program says: the count has to lead to the function of the first line
    const more = Number(/^  \.\.\. (\d+) more calls$/m.exec(found)?.[1] ?? 0), inLoop = more + 31 - calls.length, size = rounds.names.length;
    const lines = (from: number, length: number): string[] => Array.from({ length }, (_, i) => { const one = (((inLoop - 1 - from - i) % size) + size) % size; return `  called by endless${one} at ${text(rounds.calls[one]!)}`; });
    line = `defect ${first} at ${text(rounds.names[inLoop % size]!)}`;
    const tail = [...lines(inLoop - 7, 7), ...calls].slice(-7);
    calls = [...lines(0, 24), `  ... ${more} more calls`, ...tail];
    if (more < 100) failures.push(`${file}: só ${more} chamadas até o fim da pilha`);
  } else if (calls.length > 32) {
    met.add("mais de 32");
    calls = [...calls.slice(0, 24), `  ... ${calls.length - 31} more calls`, ...calls.slice(-7)];
  }
  most = Math.max(most, stack.length);
  for (const one of [...met, ...(stack.length === 0 ? ["sem chamada"] : []), ...(stack.some((one) => one.shown.startsWith("a function")) ? ["literal"] : [])]) used[one] = (used[one] ?? 0) + 1;
  const wanted = [line, ...(first.startsWith("D0001") ? ["  index 9, length 3"] : []), ...calls, ""].join("\n");
  if (found !== wanted || made.exit !== 101) {
    const kept = join(folder, `failed-${at}`);
    writeFileSync(`${kept}.ty`, source); writeFileSync(`${kept}.txt`, `${wanted}\n---\n${found}`);
    failures.push(`${kept}.ty: saída ${made.exit}\n--- esperado\n${wanted}--- veio\n${found}`);
  }
}
if (options.save) process.exit(0);
if (failures.length === 0) rmSync(folder, { recursive: true, force: true });
for (const failure of failures.slice(0, 3)) console.log(`FALHOU ${failure.slice(0, 3000)}`);
console.log(`semente ${options.seed}: ${count} programas com um defeito, até ${most} chamadas, ${failures.length} falhas; ${JSON.stringify(used)}`);
process.exit((failures.length === 0) === !options.broken ? 0 : 1);
