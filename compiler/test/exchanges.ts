// `[A, B] = [B, A]` drawn among variables, fields and elements, which can have two names, against the
// same line in JavaScript, where a `struct` is copied by hand when it is read. The model of the rule
// (Types-4 specification, section 5) says which swap is refused, and in which place: the compiler has to
// refuse the same ones, and the accepted ones have to leave everything as JavaScript does.
// Usage: node compiler/test/exchanges.ts [--seed N] [--count N] [--wine] [--rule NAME]
// --rule removes a part of the rule from the model (sem-caminho, sem-ref, sem-readonly, sem-uniao, sem-limite,
// sem-generico), to prove that the test finds the difference: then it has to fail.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "20000" }, wine: { type: "boolean" }, rule: { type: "string", default: "" }, work: { type: "string" } },
});
const folder = workFolder("exchanges");
const count = Number(options.count);

let state = Number(options.seed) >>> 0;
function random(below: number): number {
  state = (state + 0x6d2b79f5) >>> 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % below;
}
const pick = <T>(list: readonly T[]): T => list[random(list.length)]!;

// n number; V array of numbers; W array of V; P and Q interfaces, with fields of the same name; L array of P.
// rV, rW and rL are the same arrays seen as readonly; rP and rQ, the same interfaces; rM, a readonly array of rP. U is P | Q. X is a T extends { i } and Y is a
// T extends { next }. E is a T without a constraint, here a number, and G is T[], which can be the same array as a V.
// S is a struct { i: n; at: K }, K is [n; 3], Z is S[], D is a struct { s: S; m: S }, and F is ref n[].
const FIELDS: Record<string, Record<string, string>> = {
  P: { i: "n", next: "P", other: "P", items: "V", of: "Q", s: "S" },
  Q: { i: "n", next: "P", items: "V", grid: "W", s: "S" },
  S: { i: "n", at: "K" },
  D: { s: "S", m: "S" },
  U: { i: "n", next: "P", items: "V", s: "S" },
  X: { i: "n" },
  Y: { next: "P" },
  rP: { i: "n", next: "rP", other: "rP", items: "rV", of: "rQ", s: "S" },
  rQ: { i: "n", next: "rP", items: "rV", grid: "rW", s: "S" },
};
const ELEMENTS: Record<string, string> = { V: "n", W: "V", L: "P", G: "E", K: "n", Z: "S", F: "n", rV: "n", rW: "rV", rL: "P", rM: "rP" };
const VARIABLES: Record<string, string> = {
  i: "n", j: "n", a: "V", b: "V", g: "W", h: "W", p: "P", q: "P", r: "P", u: "Q", v: "Q", l: "L", m: "L", ra: "rV", rg: "rW", rl: "rL",
  w: "U", x: "X", y: "Y", e: "E", ea: "G", c: "S", c2: "S", z: "Z", z2: "Z", k: "K", d: "D", d2: "D", f: "F", rm: "rM", rp: "rP",
};
const without = (rule: string): boolean => options.rule === rule;
const INLINE = new Set(["S", "D", "K"]);
const isReadonly = (type: string): boolean => type.startsWith("r");

function field(type: string, name: string): string[] {
  if (type === "U") return without("sem-uniao") ? [`field U.${name}`] : [`field P.${name}`, `field Q.${name}`];
  if (type === "X" || type === "Y") return [without("sem-limite") ? `field ${type}.${name}` : `field *.${name}`];
  return [without("sem-readonly") ? `field ${type}.${name}` : `field ${type.replace(/^r/, "")}.${name}`];
}
function element(type: string): string[] {
  if (type === "F" && without("sem-ref")) return [];
  const of = ELEMENTS[type]!;
  if (of === "E") return [without("sem-generico") ? "element E" : "element *"];
  return [(without("sem-readonly") && isReadonly(type) ? "element readonly " : "element ") + of.replace(/^r/, "")];
}
function meets(x: string, y: string): boolean {
  if (x === y) return true;
  if (x.startsWith("field ") && y.startsWith("field ")) return x.split(".")[1] === y.split(".")[1] && (x.includes("*") || y.includes("*"));
  return x.startsWith("element ") && y.startsWith("element ") && (x.endsWith("*") || y.endsWith("*"));
}

// What is read to find the place, what writing to it changes and the forms it uses.
interface Place { text: string; reads: string[]; write: string[]; used: string[] }
function place(want: string, depth: number, write: boolean): Place {
  const all: (() => Place)[] = Object.keys(VARIABLES).filter((x) => VARIABLES[x] === want).map((x) => () => ({ text: x, reads: [], write: [`var ${x}`], used: [want] }));
  if (depth > 0) {
    // Passing through a place is reading it.
    const base = (type: string): Place => {
      const b = place(type, depth - 1, write && INLINE.has(type)); // what is inside by value changes with whoever holds it
      return { text: type === "P" || type === "rP" ? `${b.text}!` : b.text, reads: [...b.reads, ...(without("sem-caminho") && INLINE.has(type) ? [] : b.write)], write: [], used: [...b.used, type] };
    };
    for (const type in FIELDS) for (const name in FIELDS[type]) {
      if (FIELDS[type]![name] !== want || (write && isReadonly(type))) continue;
      const one = (): Place => { const b = base(type); return { text: `${b.text}.${name}`, reads: b.reads, write: field(type, name), used: b.used }; };
      for (let k = type === "rP" ? 10 : 1; k > 0; k--) all.push(one);
    }
    for (const type in ELEMENTS) {
      if (ELEMENTS[type] !== want || (write && isReadonly(type))) continue;
      const one = (): Place => { const b = base(type), at = index(depth - 1); return { text: `${b.text}[${at.text}]`, reads: [...b.reads, ...at.reads], write: element(type), used: [...b.used, ...at.used] }; };
      for (let k = type === "rM" ? 30 : isReadonly(type) ? 4 : 1; k > 0; k--) all.push(one);
    }
  }
  return all.length > 0 ? pick(all)() : place(want, 1, write);
}
function index(depth: number): Omit<Place, "write"> {
  const form = random(5);
  if (form === 0) return { text: String(random(3)), reads: [], used: [] };
  const b = place("n", depth, false);
  return { text: form === 1 ? `(${b.text} + 1) % 3` : form === 2 ? `usize(${b.text})` : b.text, reads: [...b.reads, ...b.write], used: b.used };
}

interface Exchange { a: Place; b: Place; type: string; seed: number; xs: "P" | "Q"; ys: "P" | "Q"; refused: 0 | 1 | 2 }
const depends = (x: Place, y: Place): boolean => x.reads.some((read) => y.write.some((write) => meets(read, write)));

const TYPES = `
struct S { i: usize; at: [usize; 3]; }
struct D { s: S; m: S; }
interface P { readonly kind: "p"; s: S; i: usize; next: P | null; other: P | null; items: usize[]; of: Q; }
interface Q { readonly kind: "q"; s: S; i: usize; next: P | null; items: usize[]; grid: usize[][]; }
type U = P | Q;
interface World { seed: u64; vs: usize[][]; ws: usize[][][]; ps: P[]; qs: Q[]; ls: (P | null)[][]; zs: S[][]; hash: u32; }
function roll(ref o: World, n: usize): usize { o.seed = (o.seed * 48271 + 11) % 2147483647; return usize(o.seed) % n; }
function newK(ref o: World): [usize; 3] { const a = roll(ref o, 3); const b = roll(ref o, 3); const c = roll(ref o, 3); return [a, b, c]; }
function newV(ref o: World): usize[] { const a = roll(ref o, 3); const b = roll(ref o, 3); const c = roll(ref o, 3); return [a, b, c]; }
function newS(ref o: World): S { const i = roll(ref o, 3); const at = newK(ref o); return { i, at }; }
function newD(ref o: World): D { const s = newS(ref o); const m = newS(ref o); return { s, m }; }
function pickV(ref o: World): usize[] { return o.vs[roll(ref o, 2)]; }
function pickW(ref o: World): usize[][] { return o.ws[roll(ref o, 2)]; }
function pickP(ref o: World): P | null { return o.ps[roll(ref o, 3)]; }
function pickQ(ref o: World): Q { return o.qs[roll(ref o, 2)]; }
function pickL(ref o: World): (P | null)[] { return o.ls[roll(ref o, 2)]; }
function pickZ(ref o: World): S[] { return o.zs[roll(ref o, 2)]; }
function newWorld(seed: u64): World {
  const o: World = { seed, vs: [], ws: [], ps: [], qs: [], ls: [], zs: [], hash: 0 };
  o.vs.push(newV(ref o)); o.vs.push(newV(ref o));
  for (let n: usize = 0; n < 2; n++) { const a = pickV(ref o); const b = pickV(ref o); const c = pickV(ref o); o.ws.push([a, b, c]); }
  for (let n: usize = 0; n < 2; n++) { const a = newS(ref o); const b = newS(ref o); const c = newS(ref o); o.zs.push([a, b, c]); }
  for (let n: usize = 0; n < 2; n++) { const s = newS(ref o); const i = roll(ref o, 3); const items = pickV(ref o); const grid = pickW(ref o); o.qs.push({ kind: "q", s, i, next: null, items, grid }); }
  for (let n: usize = 0; n < 3; n++) { const s = newS(ref o); const i = roll(ref o, 3); const items = pickV(ref o); const of = pickQ(ref o); o.ps.push({ kind: "p", s, i, next: null, other: null, items, of }); }
  for (const one of o.qs) { one.next = pickP(ref o); }
  for (const one of o.ps) { one.next = pickP(ref o); one.other = pickP(ref o); }
  for (let n: usize = 0; n < 2; n++) { const a = pickP(ref o); const b = pickP(ref o); const c = pickP(ref o); o.ls.push([a, b, c]); }
  return o;
}
function put(ref o: World, n: usize): void { o.hash = wrap<u32>(o.hash * 31 + u32(n) + 1); }
function putV(ref o: World, v: usize[]): void { for (const [n, one] of o.vs.entries()) { if (one === v) { put(ref o, n); return; } } put(ref o, 9); }
function putW(ref o: World, v: usize[][]): void { for (const [n, one] of o.ws.entries()) { if (one === v) { put(ref o, n); return; } } put(ref o, 9); }
function putP(ref o: World, v: P | null): void { for (const [n, one] of o.ps.entries()) { if (one === v) { put(ref o, n); return; } } put(ref o, 9); }
function putQ(ref o: World, v: Q): void { for (const [n, one] of o.qs.entries()) { if (one === v) { put(ref o, n); return; } } put(ref o, 9); }
function putK(ref o: World, k: [usize; 3]): void { put(ref o, k[0]); put(ref o, k[1]); put(ref o, k[2]); }
function putS(ref o: World, s: S): void { put(ref o, s.i); putK(ref o, s.at); }
function putAll(ref o: World): void {
  for (const v of o.vs) { for (const n of v) { put(ref o, n); } }
  for (const v of o.ws) { for (const n of v) { putV(ref o, n); } }
  for (const v of o.zs) { for (const n of v) { putS(ref o, n); } }
  for (const v of o.ls) { for (const n of v) { putP(ref o, n); } }
  for (const v of o.qs) { putS(ref o, v.s); put(ref o, v.i); putV(ref o, v.items); putW(ref o, v.grid); putP(ref o, v.next); }
  for (const v of o.ps) { putS(ref o, v.s); put(ref o, v.i); putV(ref o, v.items); putQ(ref o, v.of); putP(ref o, v.next); putP(ref o, v.other); }
}
`;

const LOCALS = `  let i = roll(ref o, 3); let j = roll(ref o, 3); let a = pickV(ref o); let b = pickV(ref o); let g = pickW(ref o); let h = pickW(ref o);
  let p = pickP(ref o); let q = pickP(ref o); let r = pickP(ref o); let u = pickQ(ref o); let v = pickQ(ref o); let l = pickL(ref o); let m = pickL(ref o);
  let ra: readonly usize[] = pickV(ref o); const v0 = pickV(ref o); const v1 = pickV(ref o); let rg: (readonly usize[])[] = [v0, v1, v0]; let rl: readonly (P | null)[] = pickL(ref o);
  let w: U = pickQ(ref o); if (roll(ref o, 2) === 0) { w = o.ps[roll(ref o, 3)]; }
  let c = newS(ref o); let c2 = newS(ref o); let z = pickZ(ref o); let z2 = pickZ(ref o); let k = newK(ref o); let d = newD(ref o); let d2 = newD(ref o); let e: E = e0;
  let rm: readonly (readonly P | null)[] = pickL(ref o); let rp: readonly P | null = pickP(ref o);`;
const LAST = `  eo[0] = e; put(ref o, i); put(ref o, j); putV(ref o, a); putV(ref o, b); putW(ref o, g); putW(ref o, h); putP(ref o, p); putP(ref o, q); putP(ref o, r); putQ(ref o, u); putQ(ref o, v);
  putS(ref o, c); putS(ref o, c2); putK(ref o, k); putS(ref o, d.s); putS(ref o, d.m); putS(ref o, d2.s); putS(ref o, d2.m); putAll(ref o);`;

const line = (one: Exchange): string => `[${one.a.text}, ${one.b.text}] = [${one.b.text}, ${one.a.text}];`;
function program(list: Exchange[]): { source: string; lines: number[] } {
  let source = TYPES;
  const lines: number[] = [];
  const calls: string[] = [];
  for (const [n, one] of list.entries()) {
    source += `function t${n}<X extends { i: usize }, Y extends { next: P | null }, E>(ref o: World, ref x: X, ref y: Y, e0: E, ref ea: E[], f: ref usize[], ref eo: E[]): void {\n${LOCALS}\n`;
    lines.push(source.split("\n").length);
    source += `${line(one)}\n${LAST}\n}\n`;
    calls.push(`  { const o = newWorld(${one.seed}); const x = o.${one.xs.toLowerCase()}s[roll(ref o, 2)]; const y = o.${one.ys.toLowerCase()}s[roll(ref o, 2)]; const e = roll(ref o, 3); const ea = pickV(ref o); const f: own usize[] = try alloc<usize>(3); f[0] = roll(ref o, 3); f[1] = roll(ref o, 3); f[2] = roll(ref o, 3); const eo: usize[] = [0]; t${n}(ref o, ref x, ref y, e, ref ea, ref f, ref eo); put(ref o, eo[0]); put(ref o, f[0]); put(ref o, f[1]); put(ref o, f[2]); free(f); print(o.hash); }\n`);
  }
  // A function that is too large does not help: 20 calls in each.
  for (let n = 0; n < calls.length; n += 20) source += `function go${n}(): void throws OutOfMemory uses io.out {\n${calls.slice(n, n + 20).join("")}}\n`;
  source += `export function main(): void uses io.out {\n  try {\n${calls.map((_, n) => (n % 20 === 0 ? `  try go${n}();\n` : "")).join("")}  } catch (e) { switch (e.kind) { case "OutOfMemory": print("memória"); break; } }\n}\n`;
  return { source, lines };
}

// The same world in JavaScript, with the random draws in the same order.
const WORLD = `
  let state = seed;
  const roll = (n) => (state = (state * 48271 + 11) % 2147483647) % n;
  const num = () => roll(3), newV = () => [num(), num(), num()], newS = () => ({ i: num(), at: newV() }), newD = () => ({ s: newS(), m: newS() });
  const vs = [newV(), newV()], ws = [], ps = [], qs = [], ls = [], zs = [];
  const pickV = () => vs[roll(2)], pickW = () => ws[roll(2)], pickP = () => ps[roll(3)], pickQ = () => qs[roll(2)], pickL = () => ls[roll(2)], pickZ = () => zs[roll(2)];
  const cp = (x) => Array.isArray(x) ? x.map(cp) : typeof x === "object" ? { i: x.i, at: cp(x.at) } : x;
  for (let n = 0; n < 2; n++) ws.push([pickV(), pickV(), pickV()]);
  for (let n = 0; n < 2; n++) zs.push([newS(), newS(), newS()]);
  for (let n = 0; n < 2; n++) qs.push({ s: newS(), i: num(), items: pickV(), grid: pickW(), next: null });
  for (let n = 0; n < 3; n++) ps.push({ s: newS(), i: num(), items: pickV(), of: pickQ(), next: null, other: null });
  for (const one of qs) one.next = pickP();
  for (const one of ps) { one.next = pickP(); one.other = pickP(); }
  for (let n = 0; n < 2; n++) ls.push([pickP(), pickP(), pickP()]);
  let x = (xs === "P" ? ps : qs)[roll(2)], y = (ys === "P" ? ps : qs)[roll(2)], e = num(), ea = pickV(), f = newV();
  let i = num(), j = num(), a = pickV(), b = pickV(), g = pickW(), h = pickW(), p = pickP(), q = pickP(), r = pickP(), u = pickQ(), v = pickQ(), l = pickL(), m = pickL();
  let ra = pickV(), v0 = pickV(), v1 = pickV(), rg = [v0, v1, v0], rl = pickL(), w = pickQ();
  if (roll(2) === 0) w = ps[roll(3)];
  let c = newS(), c2 = newS(), z = pickZ(), z2 = pickZ(), k = newV(), d = newD(), d2 = newD(), rm = pickL(), rp = pickP();
`;
const SHOW = `
  let hash = 0;
  const put = (n) => { hash = (Math.imul(hash, 31) + n + 1) >>> 0; };
  const id = (pool, one) => { const n = pool.indexOf(one); put(n < 0 ? 9 : n); };
  const putS = (s) => { put(s.i); s.at.forEach(put); };
  put(i); put(j); id(vs, a); id(vs, b); id(ws, g); id(ws, h); id(ps, p); id(ps, q); id(ps, r); id(qs, u); id(qs, v);
  putS(c); putS(c2); k.forEach(put); putS(d.s); putS(d.m); putS(d2.s); putS(d2.m);
  for (const one of vs) one.forEach(put);
  for (const one of ws) for (const n of one) id(vs, n);
  for (const one of zs) one.forEach(putS);
  for (const one of ls) for (const n of one) id(ps, n);
  for (const one of qs) { putS(one.s); put(one.i); id(vs, one.items); id(ws, one.grid); id(ps, one.next); }
  for (const one of ps) { putS(one.s); put(one.i); id(vs, one.items); id(qs, one.of); id(ps, one.next); id(ps, one.other); }
  put(e); f.forEach(put);
  return hash;
`;
function inJavaScript(one: Exchange): number {
  const text = (place: Place): string => place.text.replaceAll("!", "").replaceAll("usize(", "(");
  const read = (place: Place): string => (one.type === "S" || one.type === "K" ? `cp(${text(place)})` : text(place));
  const body = `[${text(one.a)}, ${text(one.b)}] = [${read(one.b)}, ${read(one.a)}];`;
  return new Function("seed", "xs", "ys", WORLD + body + SHOW)(one.seed, one.xs, one.ys) as number;
}

const accepted: Exchange[] = [];
const refused: Exchange[] = [];
const forms: Record<string, number> = {};
const FORMS: [string, string[]][] = [["vetor readonly", ["rV", "rW"]], ["vetor readonly de objetos", ["rL"]], ["vetor readonly de objetos readonly", ["rM"]], ["união", ["U"]], ["parâmetro com limite", ["X", "Y"]], ["parâmetro sem limite", ["G"]], ["struct", ["S", "D"]], ["[T; N]", ["K"]], ["ref T[]", ["F"]]];
for (let n = 0; n < count; n++) {
  const type = pick(["n", "n", "n", "V", "P", "P", "Q", "W", "E", "S", "S", "S", "K"]);
  const a = place(type, 3, true);
  const b = place(type, 3, true);
  const one: Exchange = { a, b, type, seed: random(1e9) + 1, xs: pick(["P", "Q"]), ys: pick(["P", "Q"]), refused: depends(a, b) ? 1 : depends(b, a) ? 2 : 0 };
  const used = new Set([...a.used, ...b.used]);
  for (const [name, list] of FORMS) if (list.some((one) => used.has(one))) forms[name] = (forms[name] ?? 0) + 1;
  (one.refused === 0 ? accepted : refused).push(one);
}

let failures = 0;
function fail(text: string): void {
  failures++;
  if (failures <= 10) console.log(text);
}
const command = (what: string, file: string) => run([...(wine ? [...wine.prefix, wine.loader] : []), compiler, what, file]);

function runAccepted(list: Exchange[], name: string): void {
  const file = join(folder, `${name}.ty`);
  writeFileSync(file, program(list).source);
  const result = command("run", file);
  const got = result.stdout.split(/\r?\n/);
  if (result.exit !== 0 || got.length !== list.length + 1 || got.at(-1) !== "") fail(`${file}: código ${result.exit ?? result.failure}, ${got.length - 1} linhas para ${list.length} trocas\n${result.stderr.slice(0, 1500)}`);
  for (const [n, one] of list.entries()) {
    const want = String(inJavaScript(one));
    if (result.exit === 0 && got[n] !== want) fail(`${file}: ${line(one)} deu ${got[n]}, e o JavaScript, ${want}`);
  }
}
function checkRefused(list: Exchange[], name: string): void {
  const file = join(folder, `${name}.ty`);
  const made = program(list);
  writeFileSync(file, made.source);
  const result = command("check", file);
  if (result.exit !== 1) fail(`${file}: check terminou com ${result.exit ?? result.failure}`);
  const got = [...result.stderr.matchAll(/ty:(\d+):(\d+): (T\d+)/g)].map((one) => one.slice(1).join(":"));
  const want = list.map((one, n) => `${made.lines[n]}:${one.refused === 1 ? 2 : 4 + one.a.text.length}:T0321`);
  for (const [n, one] of list.entries()) if (!got.includes(want[n]!)) fail(`${file}: ${line(one)} devia ser recusada em ${want[n]}`);
  for (const one of got) if (!want.includes(one)) fail(`${file}: recusa que o modelo não espera em ${one}`);
}

for (let n = 0; n < accepted.length; n += 100) runAccepted(accepted.slice(n, n + 100), `run${n}`);
// The compiler shows at most 100 errors.
for (let n = 0; n < refused.length; n += 100) checkRefused(refused.slice(n, n + 100), `check${n}`);
console.log(`semente ${options.seed}: ${accepted.length} trocas aceitas, ${refused.length} recusadas, ${failures} falhas; ${JSON.stringify(forms)}`);
process.exitCode = failures === 0 ? 0 : 1;
