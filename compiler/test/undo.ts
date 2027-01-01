// The `catch` that undoes and lets the error go on (types-4.md, section 8): what stays in each variable, field and element
// after the `try` stopped midway and the `catch` put a part back. Random generic functions, with loops, branches, stored
// functions, other `try` inside and calls that fail at time N, against the same program in JavaScript, where a `struct` is
// copied by hand.
// Usage: node compiler/test/undo.ts [--seed N] [--count N] [--compiler FILE] [--wine] [--work DIR]
//      node compiler/test/undo.ts --broken, where the JavaScript does not put one of the places back: the test has to notice
import { rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler as built, exe, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "2000" }, compiler: { type: "string", default: built }, wine: { type: "boolean" }, broken: { type: "boolean" }, work: { type: "string" } },
});
const compiler = resolve(options.compiler);
const count = Number(options.count);
let state = Number(options.seed) >>> 0;
function random(below: number): number { // mulberry32
  state = (state + 0x6d2b79f5) >>> 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % below;
}
const pick = <T>(list: readonly T[]): T => list[random(list.length)]!;

// The same fragment in both languages.
type Both = readonly [types: string, js: string];
const alike = (text: string): Both => [text, text];
const both = (parts: readonly Both[], between: string): Both => [parts.map((one) => one[0]).join(between), parts.map((one) => one[1]).join(between)];

const used: Record<string, number> = {};
const note = (what: string): void => { used[what] = (used[what] ?? 0) + 1; };
let names = 0;
// Where the fragment is: how many levels still fit, and whether a loop around accepts `break`, it can throw and `return` fits.
interface Around { depth: number; loop: boolean; throws: boolean; returns: boolean }

const NUMBERS = ["n0", "n1", "n2", "g0", "p0.x", "p0.pos[1]", "a0[0]", "a0[1]", "w.n", "w.at.x", "w.at.pos[0]", "w.list[1]"];
const number = (depth = 2): string => {
  const form = depth === 0 ? random(2) : random(6);
  if (form === 0) return String(random(50));
  if (form < 4) return pick([...NUMBERS, "k"]);
  return `(${number(depth - 1)} ${pick(["+", "*"])} ${pick(NUMBERS)}) % 97`;
};
const test = (): string => `${pick([...NUMBERS, "k"])} % ${2 + random(3)} ${pick(["===", "<"])} ${random(3)}`;

// Places that the catch can put back: the name saved before, and how to save and give back.
const PLACES: [string, Both, string][] = [
  ...NUMBERS.map((one): [string, Both, string] => [one, alike(one), one]),
  ["f0", alike("f0"), "f0"], ["s0", alike("s0"), "s0"], ["m0", alike("m0"), "m0"], ["w.name", alike("w.name"), "w.name"],
  ["p0", ["p0", "copy(p0)"], "p0"], ["w.at", ["w.at", "copy(w.at)"], "w.at"], ["k0", ["k0", "copy(k0)"], "k0"],
  ["w.list", ["copy w.list", "[...w.list]"], "w.list"], ["a0", ["copy a0", "[...a0]"], "a0"],
];
// `w.at` and `p0` are a struct: saving is copying, and so is giving back.
const back = (place: string, kept: string): Both => (["p0", "w.at", "k0"].includes(place) ? [`${place} = ${kept};`, `${place} = copy(${kept});`] : alike(`${place} = ${kept};`));

function change(): Both {
  const form = random(12);
  if (form < 5) return alike(`${pick(NUMBERS)} = ${number()};`);
  if (form === 5) return alike(`f0 = f0 * 0.5 + ${1 + random(9)};`);
  if (form === 6) { const s = pick(["s0", "w.name"]); return alike(`${s} = ${s}.length > 9 ? "z" : ${s} + "${pick(["a", "bc"])}";`); }
  if (form === 7) return alike(random(2) ? `m0 = ${number()};` : "m0 = null;");
  if (form === 8) return pick<Both>([["p0 = w.at;", "p0 = copy(w.at);"], ["w.at = p0;", "w.at = copy(p0);"], ["k0 = p0.pos;", "k0 = copy(p0.pos);"], ["p0.pos = k0;", "p0.pos = copy(k0);"]]);
  if (form === 9) return alike(`${pick(["w.list", "a0"])}.push(${number()});`);
  if (form === 10) { note("função guardada"); return alike("bump();"); }
  return pick([alike("[n0, n1] = [n1, n0];"), alike("[a0[0], w.n] = [w.n, a0[0]];"), alike("p0.pos.fill(n2);"), alike("a0 = [n0, n1, n2];")]);
}
function fails(): Both {
  const call = `work(ref w, ${number(1)})`, js = (text: string) => text.replaceAll("try ", "").replaceAll("ref ", "");
  const form = random(8);
  const text = form < 3 ? `try ${call};` : form < 6 ? `${pick(["n0", "n1", "g0", "a0[0]", "w.n", "p0.x"])} = try ${call};` : form === 6 ? `n1 = (n1 + try ${call}) % 97;` : `f0 = f64(try ${call});`;
  return [text, js(text).replace(/f64\((.*)\);$/, "$1;")];
}
function kept(): { before: Both; after: Both } { // saves some places and, in the catch, puts them back
  const list = Array.from({ length: 1 + random(4) }, () => pick(PLACES)).map(([place, save]) => ({ place, save, name: `kept${names++}` }));
  return {
    before: both(list.map(({ save, name }): Both => [`const ${name} = ${save[0]};`, `const ${name} = ${save[1]};`]), " "),
    after: both(list.map(({ place, name }, i): Both => (options.broken && i === 0 ? [back(place, name)[0], ""] : back(place, name))), " "),
  };
}
const LOOK = "look(ref w, n0, n1, n2, g0, f0, s0, m0, p0, k0, a0);";
const look: Both = [LOOK, LOOK.replace("ref ", "")];

function block(size: number, at: Around): Both {
  return both(Array.from({ length: size }, () => statement(at)), "\n");
}
function undoing(at: Around): Both {
  const { before, after } = kept(), e = `caught${names++}`;
  const inside: Around = { ...at, depth: at.depth - 1, throws: true };
  const body = both([block(1 + random(3), inside), fails(), block(random(3), inside)], "\n");
  const extra = block(random(3), { depth: at.depth - 1, loop: false, throws: false, returns: false });
  const last = random(3) === 0 ? both([alike(`if (${test()}) { n2 = 4;`), look, alike(`throw ${e}; }`)], " ") : alike("");
  note(at.loop ? "catch que desfaz dentro de um laço" : "catch que desfaz");
  return both([before, alike("try {"), body, alike(`} catch (${e}) {`), extra, after, last, look, alike(`throw ${e}; }`)], "\n");
}
function statement(at: Around): Both {
  const form = at.depth <= 0 ? random(4) : random(12);
  if (form < 3) return change();
  if (form === 3) return at.throws ? fails() : change();
  if (form < 6 && at.throws) return undoing(at);
  if (form < 7 || (form === 7 && at.loop)) return both([alike(`if (${test()}) {`), block(1 + random(2), { ...at, depth: at.depth - 1 }), alike("} else {"), block(random(2), { ...at, depth: at.depth - 1 }), alike("}")], "\n");
  if (form === 8 || (form === 7 && !at.loop)) {
    const i = `at${names++}`, times = 2 + random(2);
    return both([[`for (let ${i}: u32 = 0; ${i} < ${times}; ${i}++) {`, `for (let ${i} = 0; ${i} < ${times}; ${i}++) {`], block(1 + random(3), { ...at, depth: at.depth - 1, loop: true }), alike("}")], "\n");
  }
  if ((form === 9 || form === 10) && at.loop) { note("break ou continue"); return alike(`if (${test()}) { ${pick(["break", "continue"])}; }`); }
  if (form === 10 && at.returns) { note("return no meio"); return alike(`if (${test()}) { return n0; }`); }
  if (form === 11) { // a known error, handled there
    note("try com switch");
    const x = `err${names++}`;
    return both([["try { try known(ref w, n0);", "try { known(w, n0);"], change(), alike(`} catch (${x}) { switch (${x}.kind) { case "C": n1 = ${x}.code; break; } }`)], " ");
  }
  return change();
}

const HEAD = `struct P { x: u32; pos: [u32; 2]; }
interface World { n: u32; list: u32[]; name: string; at: P; hash: u32; turn: u32; stop: u32; full: boolean; }
class A extends Error { }
class B extends Error { readonly code: u32; readonly text: string; }
class C extends Error { readonly code: u32; }
function mix(ref w: World, n: u32): void { w.hash = (w.hash * 31 + n + 1) % 1000003; }
function work(ref w: World, k: u32): u32 throws A | B {
  w.turn++;
  w.list[0] = (w.list[0] + k) % 97;
  const noise: string[] = [\`\${k}\`, "x"];
  if (w.turn === w.stop) { if (w.full) { throw new B({ code: k, text: noise.join("") }); } throw new A(); }
  return (k * 7 + w.turn) % 97;
}
function known(ref w: World, k: u32): void throws C { w.n = (w.n + 1) % 97; if (k % 3 === 0) { throw new C({ code: k }); } }
function look(ref w: World, n0: u32, n1: u32, n2: u32, g0: u32, f0: f64, s0: string, m0: u32 | null, p0: P, k0: [u32; 2], a0: u32[]): void {
  mix(ref w, n0); mix(ref w, n1); mix(ref w, n2); mix(ref w, g0); mix(ref w, u32(f0 * 4 + 0.5)); mix(ref w, u32(s0.length)); mix(ref w, m0 === null ? 98 : m0);
  mix(ref w, p0.x); mix(ref w, p0.pos[0]); mix(ref w, p0.pos[1]); mix(ref w, k0[0]); mix(ref w, k0[1]); for (const one of a0) { mix(ref w, one); }
  mix(ref w, w.n); mix(ref w, u32(w.name.length)); mix(ref w, w.at.x); mix(ref w, w.at.pos[0]); mix(ref w, w.at.pos[1]); for (const one of w.list) { mix(ref w, one); }
}`;
const LOCALS: Both = [
  `let n0: u32 = k; let n1: u32 = 3; let n2: u32 = 5; let g0: u32 = 2; let f0: f64 = 1; let s0 = "s"; let m0: u32 | null = 1; let p0: P = { x: 1, pos: [2, 3] }; let k0: [u32; 2] = [4, 5]; let a0: u32[] = [6, 7];
const bump = (): void => { g0 = (g0 * 3 + 1) % 97; };`,
  "let n0 = k, n1 = 3, n2 = 5, g0 = 2, f0 = 1, s0 = \"s\", m0 = 1, p0 = { x: 1, pos: [2, 3] }, k0 = [4, 5], a0 = [6, 7]; const bump = () => { g0 = (g0 * 3 + 1) % 97; };",
];
const STOPS = 7; // at which call it fails: 0 is none
const WORLD = `
  const copy = (v) => Array.isArray(v) ? [...v] : { x: v.x, pos: [...v.pos] };
  const mix = (w, n) => { w.hash = (w.hash * 31 + n + 1) % 1000003; };
  const work = (w, k) => { w.turn++; w.list[0] = (w.list[0] + k) % 97; if (w.turn === w.stop) throw w.full ? { kind: "B", code: k, text: k + "x" } : { kind: "A" }; return (k * 7 + w.turn) % 97; };
  const known = (w, k) => { w.n = (w.n + 1) % 97; if (k % 3 === 0) throw { kind: "C", code: k }; };
  const look = (w, n0, n1, n2, g0, f0, s0, m0, p0, k0, a0) => { for (const n of [n0, n1, n2, g0, Math.floor(f0 * 4 + 0.5), s0.length, m0 ?? 98, p0.x, ...p0.pos, ...k0, ...a0, w.n, w.name.length, w.at.x, ...w.at.pos, ...w.list]) mix(w, n); };
`;
function inJavaScript(js: string): string[] {
  const f = new Function("w", "k", `${WORLD}\n${LOCALS[1]}\n${js}\nlook(w, n0, n1, n2, g0, f0, s0, m0, p0, k0, a0); return n0;`);
  return Array.from({ length: STOPS * 2 }, (_, i) => {
    const w = { n: 1, list: [1, 2], name: "w", at: { x: 8, pos: [9, 10] }, hash: 7, turn: 0, stop: i >> 1, full: i % 2 === 1 };
    let said = "";
    try { said = `ok ${f(w, i)}`; } catch (e) {
      const error = e as { kind?: string; code: number; text: string };
      if (error.kind === undefined) throw e;
      note("chamadas em que o erro sai da função");
      said = error.kind === "B" ? `B ${error.code} ${error.text}` : error.kind;
    }
    return `${said} ${w.hash}`;
  });
}

const folder = workFolder("undo");
const TOGETHER = 50;
const launch = (command: string[]) => run(wine ? [...wine.prefix, wine.loader, ...command] : command, "", { timeoutMs: 60_000 });
const failures: string[] = [];
for (let at = 0; at < count && failures.length < 5; at += TOGETHER) {
  const programs = Array.from({ length: Math.min(TOGETHER, count - at) }, () => {
    names = 0;
    const around: Around = { depth: 3, loop: false, throws: true, returns: true };
    return both([block(1 + random(3), around), undoing(around), block(random(3), around)], "\n");
  });
  const file = join(folder, `case-${at}.ty`), program = join(folder, `case-${at}${exe}`);
  const functions = programs.map(([text], i) => `function run${i}of<E extends Error>(ref w: World, k: u32, work: (ref w: World, k: u32) => u32 throws E): u32 throws E {\n${LOCALS[0]}\n${text}\n${look[0]}\nreturn n0;\n}
function run${i}(): void uses io.out {
  for (let i: u32 = 0; i < ${STOPS * 2}; i++) {
    const w: World = { n: 1, list: [1, 2], name: "w", at: { x: 8, pos: [9, 10] }, hash: 7, turn: 0, stop: i / 2, full: i % 2 === 1 };
    try { print(\`ok \${try run${i}of(ref w, i, work)} \${w.hash}\`); } catch (e) { switch (e.kind) { case "A": print(\`A \${w.hash}\`); break; case "B": print(\`B \${e.code} \${e.text} \${w.hash}\`); break; } }
  }
}`);
  writeFileSync(file, `${HEAD}\n${functions.join("\n")}\nexport function main(): void uses io.out { ${programs.map((_, i) => `run${i}();`).join(" ")} }\n`);
  const made = launch([compiler, "build", file, "-o", program]);
  if (made.exit !== 0) { failures.push(`o compilador recusa ${file}: ${made.stderr.slice(0, 400)}`); break; }
  const result = launch([program]), lines = result.stdout.trimEnd().split(/\r?\n/);
  const wanted = programs.map(([, js]) => inJavaScript(js));
  if (result.exit !== 0 || lines.length !== programs.length * STOPS * 2) failures.push(`${file}: saída ${result.exit}, ${lines.length} linhas ${result.stderr.slice(0, 300)}`);
  for (const [i, want] of wanted.entries()) {
    const found = lines.slice(i * STOPS * 2, (i + 1) * STOPS * 2), wrong = want.findIndex((line, j) => line !== found[j]);
    if (wrong >= 0) failures.push(`run${i}of em ${file}, chamada ${wrong}: esperado «${want[wrong]}», e veio «${found[wrong]}»`);
  }
}
if (failures.length === 0) rmSync(folder, { recursive: true, force: true });
for (const failure of failures.slice(0, 5)) console.log(`FALHOU ${failure}`);
console.log(`semente ${options.seed}: ${count} programas, ${STOPS * 2} vezes cada um, ${failures.length} falhas; ${JSON.stringify(used)}`);
process.exit((failures.length === 0) === !options.broken ? 0 : 1);
