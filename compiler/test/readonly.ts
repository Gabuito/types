// `readonly` objects (types-4.md, section 7). Each random program receives a `readonly Box` and reads, takes apart, builds,
// copies, converts and passes to generics what comes from it, and changes all that the types allow. The model, written from the
// table of the specification, says the type of each value. The compiler has to accept the same programs, and refuse, on the
// right line, those that at the end try what the model forbids. On running, the object of which only the `readonly` was given
// cannot have changed; then the owner changes it, and each value has to match JavaScript, where a `struct` is copied by hand.
// Usage: node compiler/test/readonly.ts [--seed N] [--count N] [--rule NAME] [--wine] [--work DIR]
// --rule breaks a rule of the model, to prove that the test notices: then it has to fail. With `todas`, it checks each one.
// --part is for each of the processes that share the work.
import { spawn } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, reportsOf, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" }, count: { type: "string", default: "20000" }, rule: { type: "string", default: "" },
    wine: { type: "boolean" }, work: { type: "string" }, part: { type: "boolean" },
  },
});
const RULES = ["raso", "nulo", "uniao", "generico", "vetor", "junta", "desmonta", "espalha", "limite", "guardado", "copia-rasa"];
const others = (seed: number, count: number, rule: string) => new Promise<{ code: number; text: string }>((done) => {
  let text = "";
  const child = spawn(process.execPath, [import.meta.filename, "--part", "--seed", String(seed), "--count", String(count), "--rule", rule, ...(wine ? ["--wine"] : [])], { stdio: ["ignore", "pipe", "inherit"] });
  child.stdout.on("data", (chunk) => { text += chunk; });
  child.on("close", (code) => done({ code: code ?? 1, text }));
});
const count = Number(options.count);
if (options.rule === "todas") {
  const all = [...RULES];
  const silent: string[] = [];
  await Promise.all(Array.from({ length: availableParallelism() }, async () => {
    for (let rule = all.pop(); rule !== undefined; rule = all.pop()) if ((await others(Number(options.seed), count, rule)).code === 0) silent.push(rule);
  }));
  console.log(`${RULES.length} regras estragadas, ${silent.length} sem ninguém notar${silent.map((rule) => ` ${rule}`).join("")}`);
  process.exit(silent.length === 0 ? 0 : 1);
}
type Total = { drawn: number; accepted: number; refused: number; attempts: number; failures: string[]; seen: Record<string, number>; altered: Record<string, number> };
if (!options.part) { // shares the work among the processors
  const parts = availableParallelism();
  const totals = (await Promise.all(Array.from({ length: parts }, (_, i) => others(Number(options.seed) * 1000 + i, Math.ceil(count / parts), options.rule)))).map(({ text }): Total | null => text.startsWith("{") ? JSON.parse(text) : null);
  const sum = (key: "drawn" | "accepted" | "refused" | "attempts") => totals.reduce((all, one) => all + (one?.[key] ?? 0), 0);
  const join = (key: "seen" | "altered") => { const all: Record<string, number> = {}; for (const one of totals) for (const [form, n] of Object.entries(one?.[key] ?? {})) all[form] = (all[form] ?? 0) + n; return JSON.stringify(all); };
  const failures = totals.flatMap((one, i) => one?.failures ?? [`a parte ${i} não terminou`]);
  for (const failure of failures.slice(0, 5)) console.log(`FALHOU ${failure}`);
  console.log(`semente ${options.seed}: ${sum("drawn")} programas, ${sum("accepted")} aceitos e ${sum("refused")} de ${sum("attempts")} recusados por tentar o que não podem, ${failures.length} falhas`);
  console.log(`aceitos com cada forma, em que o dono depois altera o objeto: ${join("seen")}`);
  console.log(`e em que o próprio valor que veio dela foi alterado: ${join("altered")}`);
  process.exit(failures.length === 0 ? 0 : 1);
}
const broken = (rule: string): boolean => options.rule === rule;

let state = Number(options.seed) >>> 0;
function random(below: number): number { // mulberry32
  state = (state + 0x6d2b79f5) >>> 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % below;
}
const pick = <T>(list: readonly T[]): T => list[random(list.length)]!;

// ---------------------------------------------------------------- types
// s: what is copied or never changes. o: interface, union or generic. a: array. m: Map<u32, T>. z: T | null.
type Type = { k: "s"; name: string } | { k: "o"; name: string; of?: Type; ro: boolean } | { k: "a"; t: Type; ro: boolean } | { k: "m"; t: Type; ro: boolean } | { k: "z"; t: Type };
const S = (name: string): Type => ({ k: "s", name });
const O = (name: string, of?: Type): Type => ({ k: "o", name, ro: false, ...(of ? { of } : {}) });
const A = (t: Type, ro = false): Type => ({ k: "a", t, ro });
const M = (t: Type): Type => ({ k: "m", t, ro: false });
const Z = (t: Type): Type => ({ k: "z", t });
const RO = (t: Type): Type => (t.k === "s" || t.k === "z" ? t : { ...t, ro: true });
const [N, TEXT, MODE, BODY, ITEM, BOX, SHAPE] = [S("u32"), S("string"), S("Mode"), S("Body"), O("Item"), O("Box"), O("Shape")];
const CASES: Record<string, string> = { dot: "Dot", bar: "Bar" };
const FIELDS: Record<string, (of: Type) => Record<string, Type>> = {
  Item: () => ({ count: N }),
  Dot: () => ({ item: ITEM, n: N }),
  Bar: () => ({ items: A(ITEM), spot: BODY }),
  Pair: (of) => ({ a: of, more: A(of) }),
  Box: () => ({
    size: N, name: TEXT, mode: MODE, inner: ITEM, items: A(ITEM), grid: A(A(N)), seen: A(ITEM, true), next: Z(BOX), by: M(ITEM), keep: RO(ITEM),
    bodies: A(BODY), spot: BODY, fix: BODY, shape: SHAPE, pair: O("Pair", ITEM), maybe: A(Z(ITEM)),
  }),
  Shelf: () => ({
    top: RO(BOX), all: A(RO(BOX)), free: A(BOX), one: ITEM, view: RO(SHAPE), last: Z(RO(O("Pair", ITEM))), held: O("Pair", RO(ITEM)), by: M(RO(ITEM)), place: BODY,
  }),
};
const RARE: Record<string, string[]> = { Box: ["by", "by", "by", "next", "next", "shape", "shape"] }; // drawn more often, or they would appear little
const FIXED: Record<string, string[]> = { Box: ["fix"] }; // readonly fields

const show = (t: Type): string => {
  if (t.k === "s") return t.name;
  if (t.k === "z") return `${show(t.t)} | null`;
  if (t.k === "o") return `${t.ro ? "readonly " : ""}${t.name}${t.of ? `<${show(t.of)}>` : ""}`;
  if (t.k === "m") return `${t.ro ? "readonly " : ""}Map<u32, ${show(t.t)}>`;
  return `${t.ro ? "readonly " : ""}${t.t.k === "z" || (t.t.k !== "s" && t.t.ro) ? `(${show(t.t)})` : show(t.t)}[]`;
};
const same = (a: Type, b: Type): boolean => show(a) === show(b);
const outer = (t: Type): Type => (t.k === "s" ? t : t.k === "z" ? Z(outer(t.t)) : { ...t, ro: false });
// The table of the specification: how what was declared with this type is read through a `readonly`.
function read(t: Type): Type {
  if (t.k === "s") return t;
  if (t.k === "z") return broken("nulo") ? t : Z(read(t.t));
  if (t.k === "o") return RO(t);
  return broken("raso") ? t : { ...t, t: read(t.t), ro: true };
}
// A value of type x serves where y is expected: it can only gain `readonly`, and inside an array only if that is `readonly`.
function protects(x: Type, y: Type): boolean {
  if (same(x, y)) return true;
  if (x.k === "s" || y.k === "s" || x.k !== y.k) return false;
  if (x.k === "z") return protects(x.t, (y as typeof x).t);
  if (x.k === "o") return same(outer(x), outer(y)) && (y as typeof x).ro;
  const to = y as typeof x;
  return to.ro ? protects(x.t, to.t) : !x.ro && (broken("vetor") ? protects(x.t, to.t) : same(x.t, to.t));
}
function fits(x: Type, y: Type): boolean {
  if (protects(x, y)) return true;
  if (y.k === "z") return x.k !== "z" && fits(x, y.t);
  return x.k === "o" && y.k === "o" && y.name === "Shape" && Object.values(CASES).includes(x.name) && (y.ro || !x.ro);
}
const fieldsOf = (t: Type & { k: "o" }): Record<string, Type> => {
  const all = FIELDS[t.name]!(t.of!);
  return !t.ro || (broken("generico") && t.name === "Pair") ? all : Object.fromEntries(Object.entries(all).map(([name, type]) => [name, read(type)]));
};

// ---------------------------------------------------------------- values
class Body { x = ++next; pos = [++next, ++next]; }
type Value = number | string | null | Body | Value[] | Map<number, Value> | { [field: string]: Value };
type Thing = { [field: string]: Value };
let next = 0;
function make(t: Type, depth: number): Value { // nothing of the original
  if (t.k === "s") return t.name === "u32" ? ++next % 1000 : t.name === "string" ? pick(["a", "bc", "def"]) : t.name === "Mode" ? pick(["on", "off"]) : new Body();
  if (t.k === "z") return depth <= 0 || random(3) === 0 ? null : make(t.t, depth);
  if (t.k === "a") return depth <= 0 ? [] : Array.from({ length: 1 + random(2) }, () => make(t.t, depth - 1));
  if (t.k === "m") return new Map(depth <= 0 ? [] : [[0, make(t.t, depth - 1)]]);
  const kind = t.name === "Shape" ? pick(Object.keys(CASES)) : Object.keys(CASES).find((one) => CASES[one] === t.name);
  const name = kind === undefined ? t.name : CASES[kind]!;
  return { ...(kind === undefined ? {} : { kind }), ...Object.fromEntries(Object.entries(FIELDS[name]!(t.of!)).map(([field, type]) => [field, make(type, depth - 1)])) };
}
const caseType = (v: Value, ro: boolean): Type => ({ k: "o", name: CASES[(v as Thing).kind as string]!, ro });
function literal(v: Value, t: Type): string {
  if (v === null) return "null";
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "number") return String(v);
  if (v instanceof Body) return `{ x: ${v.x}, pos: [${v.pos.join(", ")}] }`;
  if (t.k === "z") return literal(v, t.t);
  if (Array.isArray(v)) return `[${v.map((one) => literal(one, (t as Type & { k: "a" }).t)).join(", ")}]`;
  if (v instanceof Map) {
    const of = (t as Type & { k: "m" }).t;
    return v.size === 0 ? `new Map<u32, ${show(of)}>()` : `mapOf<${show(of)}>(${literal(v.get(0)!, of)})`;
  }
  const type = (t as { name: string }).name === "Shape" ? caseType(v, false) : t;
  const fields = FIELDS[(type as { name: string }).name]!((type as { of?: Type }).of!);
  return `{ ${Object.entries(v).map(([field, one]) => `${field}: ${literal(one, fields[field] ?? TEXT)}`).join(", ")} }`;
}
const take = (v: Value): Value => (v instanceof Body ? deep(v) : v);
function deep(v: Value, seen = new Map<Value, Value>()): Value {
  if (v === null || typeof v !== "object") return v;
  if (seen.has(v)) return seen.get(v)!;
  if (v instanceof Map) { const made = new Map<number, Value>(); seen.set(v, made); for (const [k, one] of v) made.set(k, deep(one, seen)); return made; }
  const made = (Array.isArray(v) ? [] : Object.create(Object.getPrototypeOf(v))) as Thing;
  seen.set(v, made);
  for (const k of Object.keys(v)) made[k] = deep((v as Thing)[k]!, seen);
  return made;
}
const shallow = (v: Value): Value => (Array.isArray(v) ? v.map(take) : v instanceof Map ? new Map(v) : Object.fromEntries(Object.entries(v as Thing).map(([k, one]) => [k, take(one)])));

// ---------------------------------------------------------------- the digest of a value, on both sides
const mix = (h: number, n: number): number => (h * 31 + n + 1) % 1000003;
function digest(h: number, v: Value, t: Type, d: number): number {
  if (t.k === "z") return v === null ? mix(h, 0) : digest(mix(h, 1), v, t.t, d);
  if (typeof v === "number") return mix(h, v);
  if (typeof v === "string") return mix(h, v.length);
  if (v instanceof Body) return mix(mix(mix(h, v.x), v.pos[0]!), v.pos[1]!);
  if (Array.isArray(v)) return v.reduce<number>((all, one) => digest(all, one, (t as Type & { k: "a" }).t, d), mix(h, v.length));
  if (v instanceof Map) return [...v.values()].reduce<number>((all, one) => digest(all, one, (t as Type & { k: "m" }).t, d), mix(h, v.size));
  if (d === 0) return mix(h, 7);
  const type = (t as { name: string }).name === "Shape" ? caseType(v!, false) : t;
  const fields = FIELDS[(type as { name: string }).name]!((type as { of?: Type }).of!);
  return Object.entries(fields).reduce((all, [field, one]) => digest(all, (v as Thing)[field]!, one, d - 1), h);
}
let digests = new Map<string, { name: string; text: string }>(); // by type already read through `readonly`
function digester(type: Type): string {
  const t = type.k === "s" ? type : type.k === "z" ? Z(properRead(type.t)) : properRead(type);
  const key = show(t);
  if (digests.has(key)) return digests.get(key)!.name;
  const name = `digest${digests.size}`;
  const one = { name, text: "" };
  digests.set(key, one);
  let body = "";
  if (t.k === "z") body = `return v === null ? mix(h, 0) : ${digester(t.t)}(mix(h, 1), v, d);`;
  else if (t.k === "s") body = t.name === "u32" ? "return mix(h, v);" : t.name === "string" ? "return mix(h, u32(v.length));" : t.name === "Mode" ? `return mix(h, v === "on" ? 2 : 3);` : "return mix(mix(mix(h, v.x), v.pos[0]), v.pos[1]);";
  else if (t.k === "a") body = `let all = mix(h, u32(v.length)); for (const one of v) { all = ${digester(t.t)}(all, one, d); } return all;`;
  else if (t.k === "m") body = `let all = mix(h, u32(v.size)); for (const one of v.values()) { all = ${digester(t.t)}(all, one, d); } return all;`;
  else if (t.name === "Shape") body = `if (d === 0) { return mix(h, 7); } switch (v.kind) { ${Object.entries(CASES).map(([kind, name]) => `case "${kind}": return ${digester({ k: "o", name, ro: true })}(h, v, d);`).join(" ")} }`;
  else body = `if (d === 0) { return mix(h, 7); } let all = h; ${Object.entries(FIELDS[t.name]!(t.of!)).map(([field, type]) => `all = ${digester(type)}(all, v.${field}, d - 1);`).join(" ")} return all;`;
  one.text = `function ${name}(h: u32, v: ${key}, d: u32): u32 { ${body} }`;
  return name;
}
// Always the right rule, also with a broken one.
function properRead(t: Type): Type {
  if (t.k === "s") return t;
  if (t.k === "z") return Z(properRead(t.t));
  return t.k === "o" ? RO(t) : { ...t, t: properRead(t.t), ro: true };
}

let limits = new Map<string, string>(); // the generics with a constraint, by field and type
function leaker(field: string, type: Type): string {
  const key = `${field}: ${show(type)}`;
  if (!limits.has(key)) limits.set(key, `leak${limits.size}`);
  return limits.get(key)!;
}

const HEAD = `type Mode = "on" | "off";
struct Body { x: u32; pos: [u32; 2]; }
interface Item { count: u32; }
interface Dot { readonly kind: "dot"; item: Item; n: u32; }
interface Bar { readonly kind: "bar"; items: Item[]; spot: Body; }
type Shape = Dot | Bar;
interface Pair<T> { a: T; more: T[]; }
interface Box { ${Object.entries(FIELDS.Box!(N)).map(([field, t]) => `${FIXED.Box!.includes(field) ? "readonly " : ""}${field}: ${show(t)};`).join(" ")} }
interface Shelf { ${Object.entries(FIELDS.Shelf!(N)).map(([field, t]) => `${field}: ${show(t)};`).join(" ")} }
function mapOf<T>(one: T): Map<u32, T> { const m = new Map<u32, T>(); m.set(0, one); return m; }
function id<T>(x: T): T { return x; }
function mix(h: u32, n: u32): u32 { return (h * 31 + n + 1) % 1000003; }
function poke(ref own: Box): void {
  own.size++; own.name = "changed"; own.mode = own.mode === "on" ? "off" : "on"; own.inner.count++; own.spot.x++; own.pair.a.count++;
  for (const one of own.items) { one.count++; } for (const one of own.seen) { one.count++; } for (const one of own.pair.more) { one.count++; }
  for (const one of own.by.values()) { one.count++; } for (const one of own.maybe) { if (one !== null) { one.count++; } }
  own.items.push({ count: 5 }); own.grid.push([6]); own.bodies.push({ x: 1, pos: [2, 3] });
  const next = own.next; if (next !== null) { next.inner.count++; next.size++; }
  const shape = own.shape; switch (shape.kind) { case "dot": shape.item.count++; shape.n++; break; case "bar": shape.spot.x++; shape.items.push({ count: 8 }); break; }
}
`.trimEnd();
function poke(own: Thing): void { // the same as the function above
  const up = (one: Value) => { (one as Thing).count = ((one as Thing).count as number) + 1; };
  own.size = (own.size as number) + 1; own.name = "changed"; own.mode = own.mode === "on" ? "off" : "on"; up(own.inner!); (own.spot as Body).x++; up((own.pair as Thing).a!);
  for (const list of [own.items, own.seen, (own.pair as Thing).more]) for (const one of list as Value[]) up(one);
  for (const one of (own.by as Map<number, Value>).values()) up(one);
  for (const one of own.maybe as Value[]) if (one !== null) up(one);
  (own.items as Value[]).push({ count: 5 }); (own.grid as Value[]).push([6]);
  const body = new Body(); body.x = 1; body.pos = [2, 3]; (own.bodies as Value[]).push(body);
  const next = own.next as Thing | null; if (next !== null) { up(next.inner!); next.size = (next.size as number) + 1; }
  const shape = own.shape as Thing;
  if (shape.kind === "dot") { up(shape.item!); shape.n = (shape.n as number) + 1; } else { (shape.spot as Body).x++; (shape.items as Value[]).push({ count: 8 }); }
}

// ---------------------------------------------------------------- programs
interface Variable { x: string; t: Type; v: Value; forms: Set<string>; own: boolean }
interface Program { lines: string[]; output: string; refused: boolean; forms: Set<string>; changed: Set<string> }
const LINE = (t: Type): string => (t.k === "s" ? "tabela: o mesmo" : t.k === "o" ? "tabela: Item" : t.k === "a" ? "tabela: T[]" : t.k === "m" ? "tabela: Map" : "tabela: T | null");

function draw(): Program {
  next = 0;
  const own = make(BOX, 3) as Thing;
  const shelf = make(O("Shelf"), 3) as Thing;
  const lines = [`const own: Box = ${literal(own, BOX)};`, `const first = ${digester(BOX)}(1, own, 5);`, "const r: readonly Box = own;", `const shelf: Shelf = ${literal(shelf, O("Shelf"))};`];
  const vars: Variable[] = [{ x: "r", t: RO(BOX), v: own, forms: new Set(), own: true }, { x: "shelf", t: O("Shelf"), v: shelf, forms: new Set(), own: false }];
  const changed = new Set<string>();
  const add = (t: Type, v: Value, text: string, form: string, from: Variable, typed = false): void => {
    const x = `v${vars.length}`;
    vars.push({ x, t, v: take(v), forms: from.own ? new Set([...from.forms, form]) : new Set(), own: from.own });
    lines.push(`const ${x}${typed ? `: ${show(t)}` : ""} = ${text};`);
  };
  const value = (t: Type): { x: string; v: Value } => {
    const able = vars.filter((one) => fits(one.t, t));
    if (able.length > 0 && random(4) > 0) return pick(able);
    const v = make(t, 1);
    return { x: literal(v, t), v };
  };
  const steps = 3 + random(9);
  for (let i = 0; i < steps; i++) {
    const w = random(3) ? vars[vars.length - 1 - random(Math.min(3, vars.length))]! : pick(vars);
    const t = w.t, way = random(10);
    if (t.k === "s") continue;
    if (t.k === "z") {
      if (w.v !== null) add(t.t, w.v, `${w.x}!`, "tabela: T | null", w);
    } else if (t.k === "o" && t.name === "Shape") {
      const kind = (w.v as Thing).kind as string;
      if (way < 7) {
        lines.push(`if (${w.x}.kind !== "${kind}") { return 0; }`);
        add(broken("uniao") ? caseType(w.v, false) : caseType(w.v, t.ro), w.v, w.x, "caso de uma união", w);
      } else add(t, w.v, `id<${show(t)}>(${w.x})`, "argumento de tipo", w);
    } else if (t.k === "o") {
      const all = FIELDS[t.name]!(t.of!), as = fieldsOf(t), f = pick([...Object.keys(all), ...(RARE[t.name] ?? [])]), v = w.v as Thing;
      if (way < 4) add(as[f]!, v[f]!, `${w.x}.${f}`, t.ro ? LINE(all[f]!) : "campo", w);
      else if (way === 4) {
        const at = vars.length;
        lines.push(`const { ${f}: v${at} } = ${w.x};`);
        vars.push({ x: `v${at}`, t: broken("desmonta") ? all[f]! : as[f]!, v: take(v[f]!), forms: w.own ? new Set([...w.forms, "desmontagem"]) : new Set(), own: w.own });
      } else if (way === 5) {
        const written = Object.keys(all).filter((name) => (t.ro && !same(all[name]!, as[name]!) ? random(8) > 0 : random(4) === 0));
        if (written.length === 0) written.push(f);
        const fresh = Object.fromEntries(written.map((name) => [name, value(all[name]!)]));
        const whole = Object.keys(all).every((name) => name in fresh || fits(as[name]!, all[name]!));
        const made = { ...(shallow(v) as Thing), ...Object.fromEntries(Object.entries(fresh).map(([name, one]) => [name, take(one.v)])) };
        add(broken("junta") || whole ? outer(t) : t, made, `{ ...${w.x}, ${Object.entries(fresh).map(([name, one]) => `${name}: ${one.x}`).join(", ")} }`, "{ ...r }", w);
      } else if (way === 6) add(outer(t), broken("copia-rasa") ? shallow(v) : deep(v), `copy ${w.x}`, "copy", w);
      else if (way === 7) {
        const limit = pick([all[f]!, as[f]!, read(all[f]!)]);
        if (broken("limite") || fits(as[f]!, limit)) add(limit, v[f]!, `${leaker(f, limit)}(${w.x})`, "genérica com limite", w);
      } else if (way === 8) {
        const to = pick([A(t), A(RO(t)), A(t, true), A(RO(t), true)]);
        add(to, [w.v], `[${w.x}]`, "vetor novo", w, true);
      } else add(t, w.v, `id<${show(t)}>(${w.x})`, "argumento de tipo", w);
    } else if (t.k === "a") {
      const v = w.v as Value[];
      const as = t.t;
      if (way < 4 && v.length > 0) { const at = random(v.length); add(as, v[at]!, `${w.x}[${at}]`, "elemento", w); }
      else if (way < 6) add(A(broken("espalha") ? outer(as) : as), v.map(take), `[...${w.x}]`, "[...a]", w);
      else if (way === 6) add(outer(t), deep(v), `copy ${w.x}`, "copy", w);
      else { const to = pick([read(t), A(t.t, true), A(read(t.t)), A(read(t.t), true)]); if (fits(t, to)) add(to, v, w.x, "conversão", w, true); }
    } else {
      const v = w.v as Map<number, Value>;
      if (way < 5 && v.has(0)) { if (t.t.k !== "z") add(t.t, v.get(0)!, `${w.x}.get(0)!`, "valor de Map", w); }
      else if (way === 5) add(outer(t), deep(v), `copy ${w.x}`, "copy", w);
      else add(read(t), v, w.x, "conversão", w, true);
    }
    change(random(2) ? vars.at(-1)! : pick(vars));
  }
  // Changes the value, if the type allows.
  function change(g: Variable): void {
    const t = g.t;
    if (t.k === "s" || t.k === "z" || (t.k === "o" && t.name === "Shape")) return;
    const spots = t.k === "o" ? Object.entries(FIELDS[t.name]!(t.of!)).filter(([name, one]) => show(one) === "Body" && !(FIXED[t.name] ?? []).includes(name)).map(([name]) => name)
      : t.k === "a" && show(t.t) === "Body" && (g.v as Value[]).length > 0 ? ["0"] : [];
    if (spots.length > 0 && random(3) && (!t.ro || broken("guardado"))) { // inside a struct stored there
      const at = pick(spots), n = ++next, one = (g.v as Thing)[at] as Body, path = `${g.x}${t.k === "o" ? `.${at}` : "[0]"}`;
      if (random(2)) { one.x = n; lines.push(`${path}.x = ${n};`); } else { one.pos.fill(n); lines.push(`${path}.pos.fill(${n});`); }
    } else if (t.ro) return;
    else if (t.k === "o") {
      const all = FIELDS[t.name]!(t.of!), f = pick(Object.keys(all).filter((name) => !(FIXED[t.name] ?? []).includes(name))), one = value(all[f]!);
      (g.v as Thing)[f] = take(one.v);
      lines.push(`${g.x}.${f} = ${one.x};`);
    } else if (t.k === "a") {
      const one = value(t.t);
      if (random(2) && (g.v as Value[]).length > 0) { (g.v as Value[])[0] = take(one.v); lines.push(`${g.x}[0] = ${one.x};`); }
      else { (g.v as Value[]).push(take(one.v)); lines.push(`${g.x}.push(${one.x});`); }
    } else { const one = value(t.t); (g.v as Map<number, Value>).set(0, one.v); lines.push(`${g.x}.set(0, ${one.x});`); }
    for (const form of g.forms) changed.add(form);
  }
  const forms = new Set(vars.flatMap((one) => [...one.forms]));
  const attempt = random(4) === 0 ? forbidden(vars) : null;
  if (attempt !== null) lines.push(attempt);
  lines.push(`if (${digester(BOX)}(1, own, 5) !== first) { print("changed"); }`);
  lines.push("poke(ref own);", "let total: u32 = 1;", ...vars.map((one) => `total = ${digester(one.t)}(total, ${one.x}, 3);`), "return total;");
  poke(own);
  return { lines, output: String(vars.reduce((all, one) => digest(all, one.v, one.t, 3), 1)), refused: attempt !== null, forms, changed };
}

// A line that the model forbids, or null if no variable serves.
function forbidden(vars: Variable[]): string | null {
  const able = vars.filter((one) => one.t.k !== "s" && one.t.k !== "z" && one.t.ro);
  if (able.length === 0) return null;
  const g = pick(able), t = g.t as Type & { ro: boolean };
  const ways: (() => string | null)[] = [() => `const bad: ${show(outer(t))} = ${g.x};`];
  if (t.k === "a") {
    ways.push(() => `${g.x}.push(${literal(make(t.t, 1), t.t)});`, () => `${g.x}[0] = ${literal(make(t.t, 1), t.t)};`);
    if (t.t.k === "o" && t.t.ro) ways.push(() => `const bad: ${show(A(outer(t.t)))} = [...${g.x}];`);
    if (t.t.k === "o" && t.t.ro && t.t.name === "Item") ways.push(() => `${g.x}[0].count++;`, () => `for (const one of ${g.x}) { one.count = 1; }`);
  } else if (t.k === "m") ways.push(() => `${g.x}.set(0, ${literal(make(t.t, 1), t.t)});`, () => `${g.x}.clear();`);
  else if (t.k === "o" && t.name !== "Shape") {
    const all = FIELDS[t.name]!(t.of!), f = pick(Object.keys(all)), deeper = Object.keys(all).filter((name) => !same(all[name]!, read(all[name]!)));
    ways.push(() => `${g.x}.${f} = ${literal(make(all[f]!, 1), all[f]!)};`);
    if (deeper.length > 0) {
      const inside = pick(deeper);
      ways.push(() => `const bad = ${leaker(inside, all[inside]!)}(${g.x});`, () => `const { ${inside} } = ${g.x}; const bad: ${show(all[inside]!)} = ${inside};`);
      if (deeper.length > 1) ways.push(() => `const bad: ${show(outer(t))} = { ...${g.x}, ${inside}: ${literal(make(all[inside]!, 1), all[inside]!)} };`);
    }
    if (t.name === "Box") ways.push(() => `${g.x}.inner.count++;`, () => `${g.x}.spot.x = 1;`, () => `${g.x}.fix.pos[0] = 1;`, () => `${g.x}.by.delete(0);`, () => `${g.x}.pair.a.count = 2;`, () => `${g.x}.items.push({ count: 1 });`);
  }
  return pick(ways)();
}

// ---------------------------------------------------------------- the compiler
const TOGETHER = 60;
const folder = workFolder("readonly");
const launch = (command: string[]) => run(wine ? [...wine.prefix, wine.loader, ...command] : command, "", { timeoutMs: 60_000 });
const failures: string[] = [];
const seen: Record<string, number> = {}, altered: Record<string, number> = {};
let [accepted, refused, attempts] = [0, 0, 0];

function source(programs: Program[]): string[] { // the rest of the program comes before, without changing the line of the functions
  const leaks = [...limits].map(([key, name]) => { const type = key.slice(key.indexOf(": ") + 2), field = key.slice(0, key.indexOf(": ")); return `function ${name}<T extends { readonly ${key} }>(x: T): ${type} { const list = [x.${field}]; list.push(x.${field}); return list[1]; }`; });
  return [HEAD, ...[...digests.values()].map((one) => one.text), ...leaks, ...programs.flatMap((one, i) => [`function run${i}(): u32 uses io.out {`, ...one.lines, "}"])];
}
function batch(at: number, programs: Program[]): void {
  const file = join(folder, `case-${at}.ty`), good = programs.filter((one) => !one.refused);
  const write = (list: Program[]): number[] => {
    const text = [...source(list), `export function main(): void uses io.out {`, ...list.map((_, i) => `print(run${i}());`), "}", ""].join("\n");
    writeFileSync(file, text);
    const rows = text.split("\n");
    return list.map((_, i) => rows.indexOf(`function run${i}(): u32 uses io.out {`) + 2); // the line of the first statement
  };
  const bad = programs.filter((one) => one.refused);
  if (bad.length > 0) {
    const starts = write(bad);
    const answer = launch([compiler, "check", file, "--json"]);
    if (answer.exit !== 1) failures.push(`${at}: check terminou com ${answer.exit ?? answer.failure}: ${answer.stderr.slice(0, 300)}`);
    const reports = reportsOf(answer.stdout);
    bad.forEach((one, i) => {
      const wanted = starts[i]! + one.lines.findLastIndex((line) => line.startsWith("if (digest")) - 1;
      const mine = reports.filter((report) => { const line = Number(report.at.split(":").at(-2)); return line >= starts[i]! && line < starts[i]! + one.lines.length; });
      if (mine.length > 0 && mine.every((report) => Number(report.at.split(":").at(-2)) === wanted && ["T0203", "T0302", "T0319"].includes(report.code))) refused++;
      else failures.push(`${at}: esperado um erro em «${one.lines[wanted - starts[i]!]}», e veio ${JSON.stringify(mine.map((report) => `${Number(report.at.split(":").at(-2)) - starts[i]!}: ${report.code} ${report.message}`))}\n  ${one.lines.join("\n  ")}`);
    });
  }
  if (good.length === 0) return;
  const starts = write(good);
  const program = join(folder, `case-${at}${exe}`);
  const built = launch([compiler, "build", file, "-o", program]);
  if (built.exit !== 0) {
    const [, line, said] = /:(\d+):\d+: ([^\n]*)/.exec(built.stderr) ?? [];
    const i = starts.findLastIndex((start) => start <= Number(line));
    failures.push(`${at}: o compilador recusa: ${said ?? built.stderr.slice(0, 300)}\n${i < 0 ? file : `  em «${good[i]!.lines[Number(line) - starts[i]!]}»\n  ${good[i]!.lines.join("\n  ")}`}`);
    return;
  }
  const result = launch([program]);
  const found = result.stdout.trimEnd().split(/\r?\n/);
  if (result.exit !== 0 || found.length !== good.length) failures.push(`${at}: saída ${result.exit}, ${found.length} linhas para ${good.length} programas${found.includes("changed") ? ", e o objeto mudou" : ""}, em ${file}`);
  else good.forEach((one, i) => {
    if (found[i] !== one.output) { failures.push(`${at}: esperado ${one.output}, e veio ${found[i]}\n  ${one.lines.join("\n  ")}`); return; }
    accepted++;
    for (const form of one.forms) seen[form] = (seen[form] ?? 0) + 1;
    for (const form of one.changed) altered[form] = (altered[form] ?? 0) + 1;
  });
  for (const name of [file, program]) rmSync(name, { force: true });
}

let drawn = 0;
while (drawn < count && failures.length < 5) {
  digests = new Map();
  limits = new Map();
  const programs = Array.from({ length: Math.min(TOGETHER, count - drawn) }, draw);
  attempts += programs.filter((one) => one.refused).length;
  batch(drawn, programs);
  drawn += programs.length;
}
if (failures.length === 0) rmSync(folder, { recursive: true, force: true });
console.log(JSON.stringify({ drawn, accepted, refused, attempts, failures, seen, altered } satisfies Total));
process.exit(failures.length === 0 ? 0 : 1);
