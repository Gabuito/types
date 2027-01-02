// async, await and Promise. Random functions, common and async, call each other, std, and values of functions, with await
// where it has to be and, in half of the programs, also where it does not. A model of the rules says which lines are wrong,
// and with which code: the compiler has to say the same, no more and no less. The right ones run, and write what the same
// program writes without async, await and Promise. With each rule of the model broken on purpose, they stop agreeing.
// At the end, damaged programs, which the compiler has to answer without a defect.
// Usage: node compiler/test/async.ts [--count N] [--seed N] [--wine]
import { spawn } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { compiler, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({ options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "600" }, wine: { type: "boolean" } } });
const folder = workFolder("async");
const FUNCTIONS = 24;

type Rule = "await" | "no await" | "common" | "value" | "promise" | "reach" | "given";
type Made = { text: string; plain: string; wrong: Map<number, string> };
interface One { isAsync: boolean; waits: boolean; calls: number[]; lines: Line[] }
// kind: how the function is used, and bad: if the await is where it should not be, or is missing.
interface Line { kind: number; to: number; bad: boolean; late: boolean; short: boolean }

function program(seed: number, broken: Rule | null): Made {
  let state = seed | 0;
  const below = (n: number): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
  const isRight = seed % 2 === 0;
  const all: One[] = [];
  for (let i = 0; i < FUNCTIONS; i++) {
    const lines: Line[] = [];
    for (let k = below(4); k > 0; k--) lines.push({ kind: below(10), to: below(FUNCTIONS + 2), bad: !isRight && below(5) === 0, late: below(2) === 0, short: below(2) === 0 });
    all.push({ isAsync: below(2) === 0, waits: false, calls: [], lines });
  }
  // The last two are of std: lock, which waits, and abs, which does not.
  const isAsync = (to: number) => to < FUNCTIONS && all[to]!.isAsync;
  const waits = (to: number) => (to < FUNCTIONS ? all[to]!.waits : to === FUNCTIONS);
  const isOfStd = (to: number) => to >= FUNCTIONS;
  const isCalled = (kind: number) => kind <= 2;
  for (const one of all) one.waits = one.isAsync;
  const spread = () => {
    for (let changed = broken !== "reach"; changed; ) {
      changed = false;
      for (const one of all) {
        // later is async, so who calls it waits
        if (!one.waits && one.lines.some((line) => (isCalled(line.kind) && waits(line.to)) || (line.kind === 7 && waits(line.to) && broken !== "given") || line.kind === 5 || line.kind === 6 || line.kind >= 8)) { one.waits = true; changed = true; }
      }
    }
  };
  spread();
  // An error of types can hide others, so most of the programs do not have it.
  if (seed % 8 !== 1) for (const one of all) one.lines = one.lines.filter((line) => line.kind !== 4 || !isAsync(line.to));
  for (const one of all) one.waits = one.isAsync;
  spread();
  if (isRight) { // what no await can put right goes out, and what waits can only become less
    for (let changed = true; changed; ) {
      changed = false;
      for (const one of all) {
        const before = one.lines.length;
        one.lines = one.lines.filter((line) => wrongIn(one, line) === "");
        changed ||= one.lines.length !== before;
      }
      for (const one of all) one.waits = one.isAsync;
      spread();
    }
  }
  function wrongIn(one: One, line: Line): string {
    const { kind, to, bad } = line;
    const common = waits(to) && !isAsync(to) && !isOfStd(to); // of the program, and it can wait
    if (isCalled(kind)) {
      if (!one.isAsync) return bad && broken !== "no await" ? "T0513" : "";
      if (common) return broken === "common" ? "" : "T0514";
      if (waits(to)) return bad && broken !== "await" ? "T0512" : "";
      return bad && broken !== "no await" ? "T0513" : "";
    }
    if (kind === 7) return one.isAsync && waits(to) && broken !== "value" ? "T0514" : ""; // [n].map((x) => f(x)), which calls it at once
    if (kind === 3) return one.isAsync && waits(to) && broken !== "value" ? "T0514" : ""; // apply((x) => f(x))
    if (kind === 4) return isAsync(to) ? "T0302" : one.isAsync && waits(to) && broken !== "value" ? "T0514" : ""; // apply(f)
    const told: string[] = [];
    if (one.isAsync ? bad && broken !== "await" : bad && broken !== "no await") told.push(one.isAsync ? "T0512" : "T0513"); // of later
    if ((kind === 5 || kind === 8) && waits(to) && broken !== "promise") told.push("T0514"); // later((x) => f(x)), also in a choice
    // Of a written type without Promise, nothing says that it waits: only where it is made, as in 3.
    if (kind === 9 && one.isAsync && waits(to) && broken !== "value") told.push("T0514");
    if (kind === 6 && common && broken !== "common") told.push("T0514"); // later(async (x) => await f(x))
    return told.sort().join();
  }

  const wrong = new Map<number, string>();
  const make = (isPlain: boolean): string => {
    const word = (text: string) => (isPlain ? "" : text);
    const back = isPlain ? "u32" : "Promise<u32>";
    const text = [
      'import { Mutex } from "std/thread";',
      "function apply(f: (x: u32) => u32): u32 { return f(5) % 1000; }",
      seed % 4 < 2
        ? `${word("async ")}function later(f: (x: u32) => ${back}): ${back} { return (${word("await ")}f(6)) % 1000; }`
        : `${word("async ")}function later<E extends Error, F extends Effect>(f: (x: u32) => ${back} throws E uses F): ${back} throws E uses F { return (try ${word("await ")}f(6)) % 1000; }`,
    ];
    text.push(`${word("async ")}function one(x: u32): ${back} { return x; }`);
    const call = (to: number, x: string) => (to === FUNCTIONS ? `m.lock((ref v) => { v[0] += 1; return v[0] + ${x}; })` : isOfStd(to) ? `Math.min(u32(${x}), 900)` : `f${to}(m, ${x})`);
    for (const [i, one] of all.entries()) {
      text.push(`${one.isAsync ? word("async ") : ""}function f${i}(m: Mutex<u32[]>, start: u32): ${one.isAsync ? back : "u32"} {`, "  let n = start % 1000;");
      for (const line of one.lines) {
        const { kind, to, bad, late, short } = line;
        const needs = one.isAsync && (isCalled(kind) ? waits(to) : true);
        const awaits = word(needs !== bad ? "await " : "");
        const inner = word(waits(to) ? "await " : "");
        const name = isOfStd(to) ? null : `f${to}`;
        const body = (x: string, before: string) => (short ? `${before}${call(to, x)}` : `{ const y = ${before}${call(to, x)}; return y; }`);
        // A function with one parameter is what apply and later receive, so what goes by its name is of another family.
        const expression =
          kind === 0 ? `${awaits}${call(to, "n")}`
          : kind === 1 ? `(${awaits}${call(to, "n + 1")}) + 1`
          : kind === 2 ? `[1, n].length === 2 ? ${awaits}${call(to, "2")} : 0`
          : kind === 3 ? `apply((x) => ${body("x", "")})`
          : kind === 4 ? (name === null ? `apply((x) => ${body("x", "")})` : `applyTo(m, ${name})`)
          : kind === 7 ? `[n].map((x) => ${body("x", "")})[0]`
          : kind === 8 ? (late ? `${awaits}later(n > 400 ? one : n > 300 ? (x) => ${body("x", "")} : one)` : `${awaits}later(g)`)
          : kind === 9 ? `${awaits}later(${late ? "g" : "n > 500 ? g : one"})`
          : kind === 5 ? `${awaits}later((x) => ${body("x", "")})`
          : `${awaits}later(${word("async ")}(x) => ${body("x", inner)})`;
        const told = kind === 4 && name === null ? wrongIn(one, { ...line, kind: 3 }) : wrongIn(one, line);
        // Nobody calls forwards, so that it ends, but the compiler does not know.
        text.push(`  ${!isOfStd(to) && to >= i ? "if (n > 5000000) " : late ? "if (n > 3) " : ""}{ ${kind === 8 && !late ? `const g = n > 400 ? n > 600 ? (x: u32) => ${body("x", "")} : (x: u32) => x : one; ` : ""}${kind === 9 ? `const g: (x: u32) => u32 = (x) => ${body("x", "")}; ` : ""}n = (n + (${expression})) % 1000; }`);
        if (!isPlain && told !== "") wrong.set(text.length, told);
      }
      text.push("  return n;", "}");
    }
    text.push("function applyTo(m: Mutex<u32[]>, f: (m: Mutex<u32[]>, x: u32) => u32): u32 { return f(m, 5); }");
    text.push("export function main(): void uses io.out {", "  const m = new Mutex<u32[]>([0]);");
    for (let i = 0; i < FUNCTIONS; i++) text.push(`  write(\`\${f${i}(m, ${i})} \`);`);
    text.push("}");
    return text.join("\n") + "\n";
  };
  const text = make(false);
  return { text, plain: make(true), wrong };
}

const run = (given: string[]) => new Promise<{ exit: number | null; out: string; err: string }>((done) => {
  const [first, ...others] = [...(options.wine ? [...wine!.prefix, wine!.loader] : []), compiler, ...given];
  const child = spawn(first!, others, { timeout: 60_000, cwd: folder });
  let [out, err] = ["", ""];
  child.stdout.on("data", (text) => (out += text));
  child.stderr.on("data", (text) => (err += text));
  child.on("close", (exit) => done({ exit, out: out.replaceAll("\r", ""), err: err.replaceAll("\r", "") }));
});

let failures = 0;
const counts = { right: 0, wrong: 0, lines: 0, hidden: 0 };
async function one(seed: number, broken: Rule | null): Promise<boolean> {
  const name = `${broken === null ? "p" : "b"}${seed}`;
  const fail = (what: string): false => {
    if (broken !== null) return false;
    failures++;
    if (failures <= 5) console.log(`FAILED: seed ${seed}, ${join(folder, name)}.ty: ${what}`);
    return false;
  };
  const { text, plain, wrong } = program(seed, broken);
  writeFileSync(join(folder, `${name}.ty`), text);
  const ran = await run([wrong.size > 0 || broken !== null ? "check" : "run", `${name}.ty`]);
  const found = new Map<number, Set<string>>();
  for (const line of ran.err.split("\n").filter(Boolean)) {
    const [, at, code] = /\.ty:(\d+):\d+: (T\d{4}) /.exec(line) ?? [];
    if (code === undefined) return fail(line);
    if (!found.has(Number(at))) found.set(Number(at), new Set());
    found.get(Number(at))!.add(code);
  }
  // Where there is an error of types, others can be missing, but never one that the model does not have.
  if ([...wrong.values()].includes("T0302")) {
    for (const [at, codes] of wrong) {
      if (codes === "T0302") continue;
      const left = codes.split(",").filter((code) => found.get(at)?.has(code) === true);
      if (left.join() !== codes) counts.hidden++;
      if (left.length === 0) wrong.delete(at);
      else wrong.set(at, left.join());
    }
  }
  const say = (map: Map<number, string>) => [...map].sort(([a], [b]) => a - b).map(([at, codes]) => `${at} ${codes}`).join("; ");
  const told = say(new Map([...found].map(([at, codes]) => [at, [...codes].sort().join()])));
  const wanted = say(wrong);
  if (told !== wanted) return fail(`expected ${wanted || "nothing"}, and found ${told || "nothing"}`);
  if (wrong.size === 0 && broken === null) {
    writeFileSync(join(folder, `${name}-plain.ty`), plain);
    const same = await run(["run", `${name}-plain.ty`]);
    if (same.exit !== 0 || ran.exit !== 0 || same.out !== ran.out) return fail(`wrote ${ran.exit} ${ran.out}, and without async ${same.exit} ${same.out} ${same.err.slice(0, 300)}`);
    rmSync(join(folder, `${name}-plain.ty`));
  }
  if (broken === null) { counts[wrong.size > 0 ? "wrong" : "right"]++; counts.lines += wrong.size; }
  rmSync(join(folder, `${name}.ty`));
  return true;
}

const first = Math.round(Number(options.seed) * 1_000_000);
const seeds = Array.from({ length: Number(options.count) }, (_, i) => first + i);
await Promise.all([0, 1, 2, 3].map(async () => { for (let seed = seeds.shift(); seed !== undefined && failures < 5; seed = seeds.shift()) await one(seed, null); }));
for (const rule of ["await", "no await", "common", "value", "promise", "reach", "given"] as const) {
  let noticed = false;
  for (let i = 1; i < 60 && !noticed; i += 2) noticed = !(await one(first + i, rule));
  if (!noticed) { failures++; console.log(`FAILED: the programs do not notice the rule "${rule}" broken`); }
}

// Damaged at random, they are refused or accepted, and the compiler does not stop.
const sources = readFileSync(join(import.meta.dirname, "threads.txt"), "utf8").split(/^=== .*\n/m).filter((text) => /\basync\b/.test(text))
  .map((text) => { const [top, body = ""] = text.replaceAll("§", "").split(/^---$/m)[0]!.split("***\n"); return `${top}export function main(): void {\n${body}}\n`; });
const draw = ((state) => (n: number) => ((state = (Math.imul(state, 1103515245) + 12345) >>> 0) >>> 8) % n)(first);
const damaged = Array.from({ length: options.wine ? 200 : 2000 }, (_, i) => {
  const from = i % 4 === 0 ? program(first + i, null).text : sources[draw(sources.length)]!;
  const pieces = from.match(/\w+|=>|\s+|[^\w\s]/g)!;
  for (let k = draw(3); k >= 0; k--) {
    const at = draw(pieces.length);
    const words = ["async ", "await ", "Promise", "try ", "(", ")", "=>", "function ", "Promise<u32>", ";", "{", "}"];
    const what = draw(4);
    if (what === 0) pieces.splice(at, 1);
    else if (what === 1) pieces.splice(at, 0, words[draw(words.length)]!);
    else if (what === 2) pieces[at] = words[draw(words.length)]!;
    else [pieces[at], pieces[draw(pieces.length)]] = [pieces[draw(pieces.length)]!, pieces[at]!];
  }
  return pieces.join("");
});
const broken = damaged.length;
await Promise.all([0, 1, 2, 3].map(async () => {
  for (let text = damaged.pop(); text !== undefined && failures < 5; text = damaged.pop()) {
    const name = `d${damaged.length}.ty`;
    writeFileSync(join(folder, name), text);
    for (const given of [["check", name, "--fix"], ["format", name], ["signatures", name]]) {
      const ran = await run(given);
      if ((ran.exit === 0 || ran.exit === 1) && !/defect D|stack overflow/.test(ran.err)) continue;
      failures++;
      console.log(`FAILED: ${given.join(" ")} in ${folder}: ${ran.exit} ${ran.err.slice(0, 600)}`);
    }
    if (failures === 0) rmSync(join(folder, name));
  }
}));
if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${counts.right} programs run with and without async, ${counts.wrong} with ${counts.lines} wrong lines (and ${counts.hidden} hidden by an error of types), ${broken} damaged, ${failures} failures`);
process.exit(failures > 0 ? 1 : 0);
