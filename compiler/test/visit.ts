// What map, filter, find, findIndex, some, every, reduce and sort do when the function changes the array. The program and
// this file draw the same cases: an array, a method and what each call does to the array. What is expected is what the
// JavaScript methods do here, with the rules of docs/types-4.md, section 19: defect D0010 if the visit reaches the
// starting length, or the sort ends, with the array larger; map without the holes; find and findIndex without the calls with
// an index that no longer exists. After a defect, the program starts again at the next case.
// With --old, the compiler given is one without the defect: the cases without a defect have to give the same, and in the
// others it visits an element that JavaScript does not visit, or loses what was added.
// Usage: node compiler/test/visit.ts [--wine] [--seed N] [--count N] [--only sort|visit] [--old FILE]
import { spawn, spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { compiler, exe, grew, wine, withoutCalls, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { wine: { type: "boolean" }, seed: { type: "string", default: "1" }, count: { type: "string", default: "60000" }, only: { type: "string" }, old: { type: "string" } },
});
const seed = Number(options.seed), count = Number(options.count);
const METHODS = options.only === "sort" ? ["sort"] : ["map", "filter", "reduce", "some", "every", "find", "findIndex", ...(options.only === "visit" ? [] : ["sort"])];
const SORT = METHODS.indexOf("sort");
const MOST_CALLS = 40; // after them, the function only answers: without the defect, a visit might not end
const folder = workFolder("visit");

// ------------------------------------------------------------------ the program

const part = (type: string, of: (x: string) => string, back: (x: string) => string) => `
function make_${type}(ref s: State, size: u32): ${type}[] {
  const list: ${type}[] = [];
  for (let i: u32 = 0; i < size; i++) { list.push(${of("draw(ref s, 50) + 1")}); }
  return list;
}
function act_${type}(ref s: State, ref list: ${type}[]): void {
  if (s.calls >= ${MOST_CALLS} || s.plan.length === 0 || (s.once && usize(s.calls) >= s.plan.length)) { s.calls++; return; }
  for (const step of s.plan[usize(s.calls) % s.plan.length]) {
    const v = step.value;
    switch (step.kind) {
      case 0: list.push(${of("v")}); break;
      case 1: list.pop(); break;
      case 2: list.shift(); break;
      case 3: if (list.length > 0) { list[usize(v) % list.length] = ${of("v")}; } break;
      default: list.splice(usize(v % 3), 1);
    }
  }
  s.calls++;
}
function visit_${type}(ref s: State, method: u32, size: u32): string {
  let list = make_${type}(ref s, size);
  let log: string = "";
  const f = (x: ${type}, i: usize): u32 => { log = \`\${log}\${${back("x")}}@\${i};\`; act_${type}(ref s, ref list); return ${back("x")}; };
  let out: string = "null";
  switch (method) {
    case 0: out = list.map((x, i) => f(x, i)).map((n) => \`\${n}\`).join(","); break;
    case 1: out = list.filter((x, i) => f(x, i) % 2 === 0).map((x) => \`\${${back("x")}}\`).join(","); break;
    case 2: out = \`\${list.reduce((t: u32, x, i) => (t * 31 + f(x, i)) % 1000003, 7)}\`; break;
    case 3: out = \`\${list.some((x, i) => f(x, i) % 7 === 0)}\`; break;
    case 4: out = \`\${list.every((x, i) => f(x, i) % 7 !== 0)}\`; break;
    case 5: { const x = list.find((x, i) => f(x, i) % 7 === 0); if (x !== null) { out = \`\${${back("x")}}\`; } break; }
    case 6: { const i = list.findIndex((x, i) => f(x, i) % 7 === 0); if (i !== null) { out = \`\${i}\`; } break; }
    default: list.sort((a, b) => { act_${type}(ref s, ref list); return i64(${back("a")}) - i64(${back("b")}); }); out = "";
  }
  return \`\${out}|\${list.map((x) => \`\${${back("x")}}\`).join(",")}|\${log}\`;
}
`;
const only = options.only === "sort" ? " + 7" : ""; // sort is the default
const program = `interface Step { kind: u32; value: u32; }
interface State { now: u32; calls: u32; once: boolean; plan: Step[][]; }
function draw(ref s: State, below: u32): u32 {
  let x = s.now;
  x = x ^ (x << 13); x = x ^ (x >> 17); x = x ^ (x << 5);
  s.now = x;
  return x % below;
}
${part("u32", (x) => x, (x) => x)}${part("string", (x) => `\`n\${${x}}\``, (x) => `parsed(${x})`)}
function parsed(x: string): u32 { return parse<u32>(x.slice(1)) ?? 0; }
function first(): u32 { try { return parse<u32>((try readLine()) ?? "") ?? 0; } catch (e) { switch (e.kind) { case "ReadFailed": return 0; } } }
export function main(): void uses io.in, io.out {
  for (let at = first(); at < ${seed + count}; at++) {
    let s: State = { now: wrap<u32>(at * 2654435761) ^ 0x9e3779b9, calls: 0, once: false, plan: [] };
    if (s.now === 0) { s.now = 1; }
    for (let i: u32 = 0; i < 4; i++) { draw(ref s, 2); }
    const method = draw(ref s, ${METHODS.length});
    const isText = draw(ref s, 2) === 1;
    const size = draw(ref s, 7);
    s.once = method === ${SORT < 0 ? 99 : SORT};
    const turns = s.once ? (size === 0 ? 0 : draw(ref s, size)) : 1 + draw(ref s, 4);
    for (let i: u32 = 0; i < turns; i++) {
      const steps: Step[] = [];
      for (let left = draw(ref s, 3); left > 0; left--) { const kind = draw(ref s, 5); steps.push({ kind, value: draw(ref s, 50) + 1 }); }
      s.plan.push(steps);
    }
    print(isText ? visit_string(ref s, method${only}, size) : visit_u32(ref s, method${only}, size));
  }
}
`.replace("wrap<u32>(at * 2654435761)", "u32(u64(at) * 2654435761 & 0xffffffff)");
const file = join(folder, "visit.ty");
writeFileSync(file, program);
const place = (isText: boolean, method: number): string => {
  const start = program.indexOf(`function visit_${isText ? "string" : "u32"}(`);
  const name = `list.${METHODS[method]}(`;
  const at = program.indexOf(name, program.indexOf(method === SORT ? "default: " : `case ${method}: `, start)) + 5;
  const before = program.slice(0, at);
  return `${before.split("\n").length}:${at - before.lastIndexOf("\n")}`;
};
const told = [0, 1].map((text) => METHODS.map((name, i) => `defect D0010 array_grew at ${file}:${place(text === 1, i)}: ${grew(name)}\n`));

// ------------------------------------------------------------------ what is expected

type Case = { method: number; isText: boolean; line: string; grew: boolean; visited: number };
function expected(at: number): Case {
  let now = (Math.imul(at, 2654435761) ^ 0x9e3779b9) >>> 0 || 1;
  const draw = (below: number) => { now ^= now << 13; now ^= now >>> 17; now ^= now << 5; now >>>= 0; return now % below; };
  for (let i = 0; i < 4; i++) draw(2);
  const method = draw(METHODS.length), isText = draw(2) === 1, size = draw(7), once = method === SORT;
  const turns = once ? (size === 0 ? 0 : draw(size)) : 1 + draw(4);
  const plan = Array.from({ length: turns }, () => Array.from({ length: draw(3) }, () => { const kind = draw(5); return [kind, draw(50) + 1] as const; }));
  const list = Array.from({ length: size }, () => draw(50) + 1);
  let calls = 0, log = "", stopped = false;
  const act = () => {
    if (calls < MOST_CALLS && plan.length > 0 && !(once && calls >= plan.length)) {
      for (const [kind, v] of plan[calls % plan.length]!) {
        if (kind === 0) list.push(v);
        else if (kind === 1) list.pop();
        else if (kind === 2) list.shift();
        else if (kind === 3) { if (list.length) list[v % list.length] = v; }
        else list.splice(v % 3, 1);
      }
    }
    calls++;
  };
  const f = (x: number, i: number) => { log += `${x}@${i};`; act(); return x; };
  const found = (x: number, i: number) => i < list.length && f(x, i) % 7 === 0 && (stopped = true);
  let out = "";
  if (once) list.sort((a, b) => { act(); return a - b; });
  else if (method === 0) out = list.map(f).filter(() => true).join(",");
  else if (method === 1) out = list.filter((x, i) => f(x, i) % 2 === 0).join(",");
  else if (method === 2) out = String(list.reduce((t, x, i) => (t * 31 + f(x, i)) % 1000003, 7));
  else if (method === 3) out = String(list.some(found));
  else if (method === 4) out = String(list.every((x, i) => !found(x, i)));
  else if (method === 5) out = String(list.find(found) ?? null);
  else { const i = list.findIndex(found); out = String(i < 0 ? null : i); }
  // The visit reaches the starting length if nothing stopped it before: neither the answer, nor an index that no longer exists.
  const visited = once ? 0 : log.split(";").length - 1;
  const grew = list.length > size && (once || (!stopped && visited === size));
  return { method, isText, line: `${out}|${list.join(",")}|${log}`, grew, visited };
}

// ------------------------------------------------------------------ the comparison

const binary = join(folder, `visit${exe}`);
const command = options.old ?? compiler;
const prefix = options.wine ? [...wine!.prefix, wine!.loader] : [];
const built = spawnSync(prefix[0] ?? command, [...prefix.slice(1), ...(prefix.length ? [command] : []), "build", file, "-o", binary], { encoding: "utf8" });
if (built.status !== 0) throw new Error(built.stderr);
const launch = (from: number) => new Promise<{ status: number | null; stdout: string; stderr: string }>((done) => {
  const [first, ...rest] = [...prefix, binary];
  const child = spawn(first!, rest);
  let stdout = "", stderr = "";
  child.stdout.on("data", (data) => (stdout += data));
  child.stderr.on("data", (data) => (stderr += data));
  child.on("close", (status) => done({ status, stdout, stderr: stderr.replaceAll("\r\n", "\n") }));
  child.stdin.on("error", () => {});
  child.stdin.end(`${from}\n`);
});

const failures: string[] = [];
const used = METHODS.map((name) => ({ name, cases: 0, defects: 0 }));
const last = seed + count;
// Each process goes to the end or to a defect, so each part covers a small range.
async function work(from: number, to: number): Promise<void> {
  for (let at = from; at < to && failures.length < 10;) {
    const result = await launch(at);
    const lines = result.stdout.split("\n");
    lines.pop();
    let isOver = false;
    for (const line of lines) {
      if (at >= to) { isOver = true; break; }
      const one = expected(at);
      const own = used[one.method]!;
      own.cases++;
      if (one.grew) own.defects++;
      if (one.grew ? options.old === undefined || line === one.line : line !== one.line) failures.push(`caso ${at}, ${METHODS[one.method]}: esperado ${one.grew ? "o defeito" : one.line}, veio ${line}`);
      at++;
    }
    if (isOver || at >= to) return;
    const one = expected(at);
    const own = used[one.method]!;
    own.cases++;
    own.defects++;
    const said = withoutCalls(result.stderr);
    if (options.old !== undefined || !one.grew || result.status !== 101 || said !== told[one.isText ? 1 : 0]![one.method]) failures.push(`caso ${at}, ${METHODS[one.method]}: esperado ${one.grew ? told[one.isText ? 1 : 0]![one.method] : one.line}, veio ${result.status} ${result.stderr.slice(0, 300)}`);
    at++;
  }
}
const step = options.old === undefined ? 500 : count;
let next = seed;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (next < last) {
    const from = next;
    next += step;
    await work(from, Math.min(from + step, last));
  }
}));
for (const one of used) if (count >= 20000 && one.defects < count / 400) failures.push(`só ${one.defects} casos com o defeito em ${one.name}`);
for (const one of failures.slice(0, 10)) console.log(`FALHOU ${one}`);
if (failures.length === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${count} casos a partir da semente ${seed}: ${failures.length} falhas; casos com o defeito: ${JSON.stringify(Object.fromEntries(used.map((one) => [one.name, `${one.defects} de ${one.cases}`])))}`);
process.exit(failures.length === 0 ? 0 : 1);
