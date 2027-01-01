// Each optimization has to be right in each place that a program can change, inside and outside a loop. Draws functions
// in which the additions, the swaps and the choices are in variables, fields of `struct`, elements of `[T; N]`, elements of
// an array, fields of an object, `ref` parameters, variables that a function captured and `own` memory, and runs each with many
// arguments, with and without the optimizer. Demands the same output, the same defect and the same list of callers.
// Usage: node compiler/test/places.ts [--seed N] [--count N] [--runs N] [--compiler FILE] [--work DIR]
import { spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { compiler as built, countDid, exe, isEnding, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" },
    count: { type: "string", default: "600" },
    runs: { type: "string", default: "8" },
    compiler: { type: "string", default: built },
    work: { type: "string" },
  },
});
const compiler = resolve(options.compiler);
const folder = workFolder("places");
const RUNS = Number(options.runs); // of each program

let state = 0;
function below(n: number): number { // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
}
const chance = (percent: number) => below(100) < percent;
const pick = <T>(list: readonly T[]): T => list[below(list.length)]!;

const types = ["u8", "u16", "u32", "u32", "u64", "usize", "i8", "i32", "i64", "f64", "f32"] as const;
type Type = (typeof types)[number];
let type: Type = "u32"; // of the numbers of the program
let real = false;
let counters: string[] = []; // `usize`, of the loops around
let made = 0;
let left = 0; // how many steps still fit

// Where the element of something with this length is: almost always inside.
function at(length: number): string {
  if (counters.length === 0 || chance(35)) return String(below(length));
  const name = pick(counters);
  const roll = below(100);
  if (roll < 45) return `${name} % ${length}`;
  if (roll < 60) return `(${name} + ${1 + below(3)}) % ${length}`;
  if (roll < 70) return `(${name} * ${2 + below(3)} + k) % ${length}`;
  if (roll < 80) return `${name} & ${length > 3 ? 3 : 1}`;
  if (roll < 90) return pick([`line + ${name}`, `${name} + line`]);
  return name;
}

// Each place, with what it is. The arrays of the program start with 6 elements.
const absent = ["maybe!.n", "box.next!.n", "cb!.n", "boxes[k & 1]!.n"]; // sometimes `null`
const kinds: Record<string, () => string> = {
  local: () => pick(["v", "w"]),
  struct: () => pick(["s.x", "s.x", "s.y", "s.p.u", "s.p.v", "p.u", "p.v"]),
  fixed: () => pick([`f[${at(5)}]`, `f[${at(5)}]`, `s.a[${at(4)}]`, `ps[${at(3)}].u`, `ps[${at(3)}].v`]),
  element: () => pick([`list[${at(6)}]`, `list[${at(6)}]`, `ss[${at(3)}].x`, `ss[${at(3)}].p.v`, `ss[${at(3)}].a[${at(4)}]`]),
  field: () => pick(["box.n", "box.n", "box.s.x", "box.s.p.u", `box.a[${at(3)}]`, `box.list[${at(6)}]`, ...absent]),
  ref: () => pick(["rn", "rn", "rs.x", "rs.p.v", `rs.a[${at(4)}]`, `rf[${at(5)}]`, `rl[${at(6)}]`]),
  capture: () => pick(["c", "c", "cs.x", "cs.p.u", `cf[${at(3)}]`]),
  own: () => `o[${at(6)}]`,
};
// These are only read and changed number by number, so they can stay in registers.
const alone = () => pick(["q.u", "q.u", "q.v", "z.x", "z.p.v", "g[0]", "g[2]"]);
const names = [...Object.keys(kinds), "alone"];
kinds.alone = alone;
let near: string[] = []; // the program always comes back to the same few places, which is where there is something to optimize

let isShort = false; // the program only has arithmetic at the limit, each operation in its own function
function place(): string {
  if (isShort) return pick(["v", "v", "w", "q.u", "q.v", "g[0]", "f[k % 5]", "list[1]", "box.n", "rn"]);
  if (near.length > 0 && chance(70)) return pick(near);
  const one = kinds[pick(names)]!();
  if (!one.includes("i") || !counters.some((name) => one.includes(name))) near.push(one);
  if (near.length > 5) near.shift();
  return one;
}

// What can go with `ref`: what is not in an object, in an array or in a stored function.
function lent(): string {
  const known = near.filter((one) => /^(v|w|p\.|s\.|f\[|ps\[|rn|rs|rf)/.test(one));
  return known.length > 0 ? pick(known) : pick([kinds.local!, kinds.struct!, kinds.fixed!, () => "rn"])();
}

const small = () => (real ? `${below(9)}.${pick(["0", "5", "25"])}` : String(below(12)));
const counter = () => (counters.length === 0 ? small() : real ? `${type}(${pick(counters)})` : `wrap<${type}>(${pick(counters)})`);
const wrapped = (text: string) => (real ? `(${text})` : `wrap<${type}>(${text})`);

function value(depth = 2): string {
  const roll = below(100);
  if (depth === 0 || roll < 40) return chance(72) ? place() : chance(50) ? pick(["n", "m"]) : chance(50) ? small() : counter();
  if (roll < 62) return wrapped(`${value(depth - 1)} ${pick(["+", "+", "-", "*"])} ${value(depth - 1)}`);
  if (roll < 68) return `(${value(0)} ${pick(["+", "-", "*"])} ${value(0)})`; // can go past the limit
  if (roll < 74) return real ? `(${value(0)} / ${value(0)})` : `(${value(0)} ${pick(["/", "%"])} ${chance(60) ? 1 + below(7) : value(0)})`;
  if (roll < 80) return real ? value(0) : `(${value(0)} ${pick(["&", "|", "^"])} ${value(0)})`;
  if (roll < 84) return real ? value(0) : `(${value(0)} ${pick(["<<", ">>"])} ${chance(60) ? `(${value(0)} & 7)` : below(8)})`;
  if (roll < 88) return `(${condition()} ? ${value(0)} : ${value(0)})`;
  if (roll < 91) return `twice(${value(0)})`;
  if (roll < 94) return "peek()";
  if (roll < 97) return real ? `${type}(${value(0)})` : `${type}(${chance(70) ? `${value(0)} & 63` : `i64(${value(0)} & 63) - ${below(3)}`})`;
  return "sum(s)";
}

function condition(): string {
  if (chance(8)) return pick(["maybe !== null", "box.next === null", "maybe === box"]);
  return `${value(0)} ${pick(["<", ">", "<=", ">=", "===", "!=="])} ${value(0)}`;
}

// A condition that makes the next operation safe, which then needs no check, and sometimes does not.
function guarded(): string {
  const [a, b, to] = [place(), place(), place()];
  if (real) return `if (${a} > ${b}) { ${to} = (${a} - ${b}); }`;
  const spare = chance(25) ? `${b} = ${value(0)}; ` : ""; // the place can change between the condition and the operation
  return pick([
    () => `if (${a} < ${20 + below(60)}) { ${spare}${to} = (${a} + ${1 + below(40)}); }`,
    () => `if (${a} ${pick([">", ">="])} ${b}) { ${spare}${to} = (${a} - ${b}); }`,
    () => `if (${b} ${pick(["!== 0", "> 0"])}) { ${spare}${to} = (${a} ${pick(["/", "%"])} ${b}); }`,
    () => `${to} = ((${a} & 7) * (${b} & 7));`,
    () => `${to} = (${a} ${pick(["<<", ">>"])} (${b} & 7));`,
    () => `if (${b} ${pick(["<", "<="])} ${pick([5, 7, 8])} && ${b} >= 0) { ${spare}${to} = (${a} ${pick(["<<", ">>"])} ${b}); }`,
    () => `if (${b} <= 100 && ${b} >= 0) { ${spare}${to} = ${type}(u8(${b}) >> 1); }`,
    () => `${to} = ${type}(u8(${b} & 63));`,
    () => `if (m ${pick(["!== 0", "> 0"])}) { ${to} = ${wrapped(`${to} + n ${pick(["/", "%"])} m`)}; }`, // equal in all the rounds
    () => { const list = pick(["list", "o", "rl", "f", "box.list"]); return `if (${b} >= 0 && usize(${b}) < ${list}.length) { ${spare}${to} = ${list}[usize(${b})]; }`; },
  ])();
}

// Arithmetic right at the limit of what a condition guarantees: some always fit, and others go over by one.
function edge(): string {
  if (real) return step(0, false);
  if (chance(isShort ? 40 : 15)) return crossed();
  const bits = type === "usize" ? 64 : Number(type.slice(1));
  const most = (1n << BigInt(type.startsWith("i") ? bits - 1 : bits)) - 1n;
  const [a, b] = [chance(50) ? pick(["n", "m"]) : place(), chance(50) ? pick(["n", "m"]) : place()];
  const to = place();
  const less = pick(["<", "<", "<="]);
  const by = pick([0, 1, 1, 2]);
  const list = pick(["list", "o", "rl", "f", "box.list"]);
  const [narrow, size] = pick([["u8", 256], ["u16", 65536], ["u32", 4294967296], ["i8", 128], ["i32", 2147483648]] as const);
  return pick([
    () => `if (${a} ${less} ${b}) { ${to} = ${a} + ${by}; }`,
    () => `if (${a} ${less} ${b}) { ${to} = ${b} - ${a} - ${by}; }`,
    () => `if (${a} ${less} ${b}) { const few = ${narrow}(${a}); print(few + ${by}); }`, // what is known of one type does not hold for the other
    () => `if (${a} ${less} ${b}) { const few = ${narrow}(${b}); print(few - ${by}); }`,
    () => { const limit = most - BigInt(below(100)); return `if (${a} ${less} ${limit}) { ${to} = ${a} + ${most - limit + BigInt(by)}; }`; },
    () => `if (${a} ${less === "<" ? ">" : ">="} ${by}) { ${to} = ${a} - ${by + below(2)}; }`,
    () => `if (${a} >= 0 && usize(${a}) ${less} ${list}.length) { ${to} = ${list}[usize(${a})]; }`,
    () => `if (${a} > 0 && usize(${a}) ${less} ${list}.length) { ${to} = ${list}[usize(${a}) - ${pick([1, 1, 2])}]; }`,
    () => `${to} = ${wrapped(`${to} + wrap<${type}>(${list}[k % (${list}.length${pick(["", " + 1"])})])`)};`,
    () => `print(${narrow}(((wrap<u64>(${a}) & 1) + ${size - 2} + u64(k)) % ${size - 1 + by}));`,
    () => `${to} = (${a} & 15) * ${(most / 15n) + BigInt(below(2))};`,
    () => `${to} = ${a} ${pick(["<<", ">>"])} (${b} % ${bits - 1 + by}${chance(50) ? "" : " & 63"});`,
    () => `if (${b} >= ${below(2)}) { ${to} = ${a} ${pick(["/", "%"])} ${b}; }`,
    () => { const i = `i${made++}`; return `for (let ${i}: usize = 0; ${i} ${less} ${list}.length; ${i}++) { ${to} = ${wrapped(`${to} * 3 + ${list}[${i}]`)}; }`; },
    () => { const i = `i${made++}`; return `for (let ${i}: usize = ${list}.length; ${i} > 0; ${i}--) { ${to} = ${wrapped(`${to} * 3 + ${list}[${i}${pick([" - 1", " - 1", ""])}]`)}; }`; },
    () => { const i = `i${made++}`; return `for (let ${i}: ${type} = ${a}; ${i} ${less} ${b}; ${i}++) { turns++; if (turns > 400) { break; } ${to} = ${wrapped(`${to} + ${i}`)}; print(${i} + ${by}); }`; },
  ])();
}

// A comparison after a conversion, close to the limit of one of the two types, and an operation in the previous type: what it
// guarantees of one it does not guarantee of the other, above all between a signed type and an unsigned one.
const whole = ["u8", "u16", "u32", "u64", "usize", "i8", "i16", "i32", "i64"] as const;
const widthOf = (one: string) => (one === "usize" ? 64 : Number(one.slice(1)));
const mostOf = (one: string) => (1n << BigInt(widthOf(one) - (one.startsWith("i") ? 1 : 0))) - 1n;
function crossed(): string {
  const a = chance(70) ? pick(["n", "m"]) : place();
  const b = chance(60) ? pick(["n", "m"]) : place();
  const other = pick(whole.filter((one) => one !== type));
  const near = pick([mostOf(type), mostOf(type), mostOf(other), mostOf(pick(whole))]) + BigInt(below(3)) - 1n;
  const limit = near <= mostOf(other) && chance(75) ? String(near) : `${other}(${b})`;
  const operator = pick(["<", "<", "<=", ">", ">=", "===", "!=="]);
  const test = chance(75) ? `${other}(${a}) ${operator} ${limit}` : `${limit} ${operator} ${other}(${a})`;
  const by = chance(70) ? 1 : 2;
  const sum = () => pick([`${place()} = ${a} + ${by};`, `${place()} = ${a} + ${by};`, `${place()} = ${a} + ${by};`, `${place()} = ${a} - ${by};`, `${place()} = ${b} - ${a};`, `${place()} = ${a} * 2;`, `print(${other}(${a}) + ${by});`, `print(${other}(${a}) - ${by});`, `print(list[usize(${a}) % 6]);`]);
  return `if (${test}) { ${sum()} } else { ${sum()} }`;
}

// The same value that can be `null`, twice: the second check only remains if it may have changed.
function twicePresent(): string {
  const one = pick(absent);
  const object = one.slice(0, one.indexOf("!"));
  const change = pick(["", "", "box.next = maybe;", "drop();", "boxes[0] = maybe;", "mix(ref box);"]);
  return `if (${object} !== null) { ${one} = ${wrapped(`${one} + ${value(0)}`)}; ${change} ${place()} = ${one}; }`;
}

// The same operation twice, with a change in between: the second can only be the first if nothing that it reads changed.
function again(): string {
  const text = value(2);
  const change = pick([() => "", () => `${place()} += ${small()};`, () => `bump(${small()});`, () => `touch(ref ${lent()}, ${small()});`, () => "mix(ref box);", () => "far(ref s, 1);", () => `if (${condition()}) { ${place()} = ${value(0)}; }`])();
  return `${place()} = ${text}; ${change} ${place()} = ${wrapped(`${text} + ${place()}`)};`;
}

// A function that changes what it received by `ref` and sometimes ends with an error: the change stays in both cases.
function failing(): string {
  const to = lent();
  return `try { try risky(ref ${to}, ${value(0)}, k); } catch (e) { switch (e.kind) { case "Fail": ${place()} = ${wrapped(`${to} + ${small()}`)}; } }`;
}

// A stored function receives a `struct` and changes the place it came from: what it received does not change.
function held(): string {
  const from = pick(["cs", "kept[0]", "kept[k & 1]"]);
  const change = pick([`${from}.x = ${wrapped(`${from}.x + by`)};`, `${from} = kept[1];`, `cs = kept[0]; kept[k & 1].x = by;`]);
  return `{ const change = (one: S, by: ${type}): ${type} => { ${change} return ${wrapped("one.x * 3 + one.p.u")}; }; ${place()} = change(${pick([from, from, "cs", "kept[0]"])}, ${value(0)}); }`;
}

// Two elements that are sometimes the same, and an array that moves when it grows: reading again cannot give the old one.
function both(): string {
  const [list, length, part] = pick([["list", 6, ""], ["o", 6, ""], ["rl", 6, ""], ["box.list", 6, ""], ["f", 5, ""], ["rf", 5, ""], ["cf", 3, ""], ["ps", 3, ".u"], ["ss", 3, ".x"], ["s.a", 4, ""]] as const);
  const [one, other] = [at(length), at(length)].map((index) => `${list}[${index}]${part}`);
  const grows = part === "" && !["o", "f", "rf", "cf", "s.a"].includes(list) && chance(60);
  const change = grows ? `${list}.push(${value(0)}); ${chance(50) ? `${list}.push(${small()}); ${list}.push(${small()});` : ""}` : `${other} = ${value(0)};`;
  return `${one} = ${value(0)}; ${change} ${one} = ${wrapped(`${one} + ${small()}`)}; ${place()} = ${wrapped(`${one} * 3 + ${other}`)};`;
}

// A row of an array: its start does not change in the loop.
function row(): string {
  const list = pick(["list", "o", "rl", "box.list", "f", "rf"]);
  const index = pick([`line + ${counters.at(-1)}`, `${counters.at(-1)} + line`, counters.at(-1)!]);
  const text = pick([() => `${place()} = ${wrapped(`${place()} + ${list}[${index}]`)};`, () => `${list}[${index}] = ${value(1)};`, () => `${list}[${index}] = ${wrapped(`${list}[${index}] + ${place()}`)};`])();
  return chance(50) ? text : `if (${index} < ${list}.length) { ${text} }`;
}

function step(depth: number, inLoop: boolean): string {
  left--;
  if (chance(8)) return again();
  if (inLoop && chance(12)) return row();
  if (chance(12)) return both();
  if (chance(5)) return failing();
  if (chance(5)) return held();
  if (chance(14)) return guarded();
  if (chance(5)) return twicePresent();
  if (chance(12)) return edge();
  const roll = below(100);
  if (roll < 24) return `${place()} ${pick(["+=", "+=", "+=", "-=", "*="])} ${chance(60) ? small() : value(0)};`;
  if (roll < 44) { const to = place(); return `${to} = ${wrapped(`${to} ${pick(["+", "*", "-"])} ${value(1)}`)};`; }
  if (roll < 54) return `${place()} = ${value()};`;
  if (roll < 57) { // read, change and read again: the second read cannot be the first
    const to = place();
    const name = `t${made++}`;
    return `const ${name} = ${to}; ${to} = ${value(1)}; ${place()} = ${wrapped(`${name} * 3 + ${to}`)};`;
  }
  if (roll < 60) return `[${pick(["s.x, s.y", "v, w", "f[0], f[3]", "list[1], list[4]", "box.n, box.s.x"].map((pair) => `${pair}] = [${pair.split(", ").reverse().join(", ")}`))}];`;
  if (roll < 63) return pick([`s = ss[${at(3)}];`, `ss[${at(3)}] = s;`, "s.p = p;", "p = s.p;", `ps[${at(3)}] = p;`, "box.s = s;", "s = box.s;", "rs = s;", "s = rs;", `p = ps[${at(3)}];`, "cs = s;", "s = cs;", "f = rf;", "rf = f;", "box.a = cf;"]);
  if (roll < 67) return `touch(ref ${lent()}, ${value(0)});`;
  if (roll < 70) return pick([`far(ref s, k);`, `far(ref rs, k);`, `shake(ref f);`, `shake(ref rf);`, `mix(ref box);`, `${place()} = sum(ss[${at(3)}]);`]);
  if (roll < 74) return `bump(${value(0)});`;
  if (roll < 77) return pick([`list.push(${value(0)});`, `box.list.push(${value(0)});`, `rl.push(${value(0)});`]);
  if (roll < 79) return `print(${place()});`;
  if (roll < 81) return pick(["maybe = box.next;", "maybe = other(box, k);", "maybe = { n: 1" + (real ? ".0" : "") + ", s, a: cf, list: [], next: other(box, k) };", "box.next = maybe;"]);
  if (roll < 89) return `if (${condition()}) ${block(depth, inLoop, 2)}${chance(30) ? ` else ${block(depth, inLoop, 2)}` : ""}`;
  if (roll < 91 && inLoop) return `if (${condition()}) { ${pick(["break", "continue"])}; }`;
  return depth > 0 && left > 0 ? loop(depth - 1) : `${place()} += ${small()};`;
}

function block(depth: number, inLoop: boolean, most = 4): string {
  const text = Array.from({ length: 1 + below(most) }, () => step(depth, inLoop)).join("\n");
  return `{\n${text}\n}`;
}

function loop(depth: number): string {
  const name = `i${made++}`;
  const before = near;
  const roll = below(100);
  const bound = pick(["k", "k", "k + 1", "4", "3", "list.length", "f.length"]);
  const isFew = /^[k34]/.test(bound) && chance(70);
  const limit = "turns++; if (turns > 400) { print(\"voltas demais\"); return v; }";
  counters.push(name);
  near = [...near];
  const body = block(depth, true, pick([2, 4, 6])).slice(2, -2);
  counters.pop();
  near = before;
  if (roll < 70) return `for (let ${name}: usize = ${pick(["0", "0", "1"])}; ${name} < ${bound}; ${name}++) {\n${isFew ? "" : `${limit}\n`}${body}\n}`;
  if (roll < 80) return `for (let ${name}: usize = 0; ${condition()}; ${name}++) {\n${limit}\n${body}\n}`;
  if (roll < 90) return `for (let ${name}: usize = k; ${name} > 0; ${name}--) {\n${limit}\n${body}\n}`;
  const one = `e${made++}`;
  return `{ let ${name}: usize = 0; for (const ${one} of ${pick(["f", "rf", "cf", "box.a"])}) {\n${name}++;\n${limit}\n${place()} = ${wrapped(`${place()} + ${one}`)};\n${body}\n} }`;
}

const CASES = 12;

// Each operation at the limit in a function, and an argument chooses which one runs, so that a defect does not hide the others.
function short(): string {
  type = pick(types.filter((one) => !one.startsWith("f")));
  real = false;
  counters = [];
  near = [];
  made = 0;
  const cases = Array.from({ length: CASES }, (_, at) => `function edge${at}(ref rn: ${type}, ref rl: ${type}[], ref box: Box, o: ref ${type}[], n: ${type}, m: ${type}, k: usize): ${type} uses io.out {
  print(rn);
  let turns: u32 = 0;
  let v: ${type} = n;
  let w: ${type} = m;
  let q: P = { u: n, v: m };
  let g: [${type}; 3] = [m, n, 1];
  let f: [${type}; 5] = [n, 1, 2, m, 4];
  let list: ${type}[] = [n, m, 2, m, 4, 5];
  ${Array.from({ length: 1 + below(2) }, () => { const text = edge(); return chance(25) ? `for (let again: usize = 0; again < k; again++) { ${text} }` : text; }).join("\n  ")}
  print(turns); print(w); print(q.u); print(q.v); print(g[0]); print(f[k % 5]); print(list[1]); print(box.n);
  return v;
}`);
  return `struct P { u: ${type}; v: ${type}; }
interface Box { n: ${type}; list: ${type}[]; }
${cases.join("\n")}
export function main(): 0 | 9 uses io.out, os.args {
  const given = args();
  const n = parse<${type}>(given[0]);
  const m = parse<${type}>(given[1]);
  const k = parse<usize>(given[2]);
  const which = parse<usize>(given[3]);
  if (n === null || m === null || k === null || which === null) { return 9; }
  let rn: ${type} = m;
  let rl: ${type}[] = [n, m, 1, 2, 3, 4];
  let box: Box = { n, list: [n, m, n, m, n, m] };
  try {
    const o = try alloc<${type}>(6);
    o.fill(2);
${cases.map((_, at) => `    if (which === ${at}) { print(edge${at}(ref rn, ref rl, ref box, ref o, n, m, k)); }`).join("\n")}
    for (let i: usize = 0; i < o.length; i++) { print(o[i]); }
  } catch (e) { switch (e.kind) { case "OutOfMemory": return 9; } }
  print(rn);
  return 0;
}
`;
}

function program(): string {
  type = pick(types);
  real = type.startsWith("f");
  counters = [];
  near = [];
  made = 0;
  left = 6 + below(30);
  const zero = real ? "0.0" : "0";
  const n = (value: number) => (real ? `${value}.5` : String(value));
  const add = (a: string, b: string) => wrapped(`${a} + ${b}`);
  const body = Array.from({ length: 2 + below(4) }, () => (chance(45) ? loop(1 + below(2)) : step(2, false))).join("\n");
  return `class Fail extends Error {}
struct P { u: ${type}; v: ${type}; }
struct S { x: ${type}; p: P; y: ${type}; a: [${type}; 4]; }
interface Box { n: ${type}; s: S; a: [${type}; 3]; list: ${type}[]; next: Box | null; }
function other(box: Box, k: usize): Box | null { return k % 3 === 2 ? box.next : k === 6 ? null : box; }
function twice(n: ${type}): ${type} { return ${add("n", "n")}; }
function touch(ref n: ${type}, by: ${type}): void { n = ${wrapped("n * 3 + by")}; }
function risky(ref n: ${type}, by: ${type}, k: usize): void throws Fail {
  n = ${wrapped("n * 3 + by")};
  if (k % 2 === 1) { throw new Fail(); }
  n = ${add("n", n(1))};
}
function sum(s: S): ${type} { return ${add(add("s.x", "s.p.v"), "s.a[2]")}; }
function far(ref s: S, k: usize): void { // chama a si mesma, então continua uma chamada
  s.x = ${add("s.x", n(1))};
  s.a[k & 3] = ${add("s.a[k & 3]", "s.p.u")};
  if (k > 0) { far(ref s, k - 1); }
}
function shake(ref f: [${type}; 5]): void { for (let i: usize = 0; i < f.length; i++) { f[i] = ${add("f[i]", n(2))}; } }
function mix(ref box: Box): void { box.n = ${add("box.n", "box.s.x")}; box.s.p.u = ${add("box.s.p.u", n(1))}; }
function makeS(n: ${type}): S { return { x: n, p: { u: n, v: ${n(2)} }, y: ${n(3)}, a: [n, ${n(1)}, ${n(4)}, n] }; }
function work(ref rn: ${type}, ref rs: S, ref rf: [${type}; 5], ref rl: ${type}[], ref box: Box, o: ref ${type}[], n: ${type}, m: ${type}, k: usize): ${type} uses io.out {
  print(rn); print(rf[1]);
  let turns: u32 = 0;
  let v: ${type} = ${chance(50) ? "n" : n(6)};
  let w: ${type} = ${n(7)};
  let p: P = { u: ${chance(50) ? "m" : n(1)}, v: ${n(5)} };
  let s: S = ${chance(50) ? "makeS(m)" : `{ x: ${n(6)}, p, y: ${n(2)}, a: [n, m, ${n(1)}, ${n(2)}] }`};
  let f: [${type}; 5] = ${chance(50) ? `new Array<${type}>(5).fill(${n(3)})` : `[n, ${n(1)}, ${n(2)}, m, ${n(4)}]`};
  let q: P = { u: n, v: ${n(1)} };
  let z: S = { x: m, p: { u: ${n(2)}, v: k > 2 ? n : m }, y: ${n(1)}, a: [n, n, m, m] };
  let g: [${type}; 3] = [m, ${n(1)}, n];
  let ps: [P; 3] = [p, { u: n, v: m }, p];
  let list: ${type}[] = [n, ${n(1)}, ${n(2)}, m, ${n(4)}, ${n(5)}];
  let ss: S[] = [s, makeS(n), makeS(${n(2)})];
  let maybe: Box | null = other(box, k);
  let boxes: (Box | null)[] = [box, box.next];
  const line: usize = k >> 1;
  let c: ${type} = ${n(8)};
  let cb: Box | null = box;
  const drop = (): void => { cb = cb === null ? box : k > 4 ? null : cb; };
  let cs: S = makeS(${n(3)});
  let cf: [${type}; 3] = [m, ${n(2)}, n];
  const kept: S[] = [makeS(n), makeS(m)];
  const bump = (by: ${type}): void => { c = ${add("c", "by")}; cs.x = ${add("cs.x", "c")}; cf[1] = ${add("cf[1]", n(1))}; };
  const peek = (): ${type} => ${add("c", "cs.p.u")};
${body}
  print(q.u); print(q.v); print(z.x); print(z.p.v); print(g[0]); print(g[2]);
  print(turns); print(v); print(w); print(p.u); print(p.v); print(c); print(sum(cs)); print(sum(kept[0])); print(sum(kept[1])); print(s.y); print(s.p.u); print(s.a[k & 3]);
  let all = ${add("sum(s)", "peek()")};
  for (const one of f) { all = ${wrapped("all * 3 + one")}; }
  for (const one of ps) { all = ${wrapped("all * 3 + one.u - one.v")}; }
  for (const one of list) { all = ${wrapped("all * 3 + one")}; }
  for (const one of cf) { all = ${wrapped("all * 3 + one")}; }
  for (let i: usize = 0; i < ss.length; i++) { all = ${wrapped("all * 3 + sum(ss[i])")}; print(ss[i].a[i]); }
  return all;
}
export function main(): 0 | 9 uses io.out, os.args {
  const given = args();
  const n = parse<${type}>(given[0]);
  const m = parse<${type}>(given[1]);
  const k = parse<usize>(given[2]);
  if (n === null || m === null || k === null) { return 9; }
  let rn: ${type} = m;
  let rs = makeS(n);
  let rf: [${type}; 5] = [${n(1)}, n, ${n(3)}, m, ${zero}];
  let rl: ${type}[] = [n, m, ${n(1)}, ${n(2)}, ${n(3)}, ${n(4)}];
  let next: Box = { n: m, s: rs, a: [n, m, ${n(1)}], list: [${n(1)}, ${n(2)}, n, m, ${n(1)}, ${n(1)}], next: null };
  let box: Box = { n, s: makeS(m), a: [${n(1)}, ${n(2)}, ${n(3)}], list: [n, m, n, m, n, m], next };
  try {
    const o = try alloc<${type}>(6);
    o.fill(${n(2)});
    print(work(ref rn, ref rs, ref rf, ref rl, ref box, ref o, n, m, k));
    for (let i: usize = 0; i < o.length; i++) { print(o[i]); }
  } catch (e) { switch (e.kind) { case "OutOfMemory": return 9; } }
  print(rn); print(sum(rs)); print(rs.p.u); print(box.n); print(sum(box.s)); print(box.s.p.u); print(next.n); print(rl.length);
  for (const one of rf) { print(one); }
  for (const one of rl) { print(one); }
  for (const one of box.a) { print(one); }
  for (const one of box.list) { print(one); }
  return 0;
}
`;
}

function given(): string[] {
  const bits = type === "usize" ? 64 : Number(type.slice(1));
  const most = real ? 0n : (1n << BigInt(type.startsWith("i") ? bits - 1 : bits)) - 1n;
  const narrowMost = () => (1n << BigInt(pick([7, 8, 15, 16, 31, 32, 63].filter((one) => 1n << BigInt(one) <= most)))) - BigInt(below(3)); // the end of a smaller type
  const number = () => (real ? pick(["0.5", "3.0", "7.25", "-2.0", "1.0"]) : chance(10) ? "0" : isShort && chance(10) ? String(most) : type.startsWith("i") && chance(12) ? String(pick([-1n, -2n, 1n - mostOf(type), -1n - mostOf(type)])) : isShort && bits > 8 && chance(25) ? String(narrowMost()) : chance(isShort ? 40 : 70) ? String(below(12)) : chance(isShort ? 20 : 50) ? String(100 + below(27)) : String(most - BigInt(below(4))));
  const first = number();
  // sometimes one beside the other
  const second = real || !isShort || chance(50) ? number() : String([BigInt(first) + BigInt(below(3))].map((one) => (one > most ? most : one))[0]);
  return [first, second, String(pick([0, 1, 2, 3, 3, 4, 5, 6, 7]))];
}

const finals: Record<string, number> = {};
const did: Record<string, number> = {}; // in how many programs the optimizer did each thing
let failures = 0;
let refused = 0;
const source = join(folder, "program.ty");
for (let i = 0; i < Number(options.count) && failures < 5; i++) {
  state = Math.imul(Number(options.seed) + i, 0x9e3779b1);
  isShort = chance(30);
  const text = isShort ? short() : program();
  writeFileSync(source, text);
  const outputs = [join(folder, `plain${exe}`), join(folder, `optimized${exe}`)];
  const builds = outputs.map((output, at) => spawnSync(compiler, ["build", at === 0 ? "--internal-plain" : "--internal-did", source, "-o", output], { encoding: "utf8" }));
  if (builds[0]!.status !== 0 && builds[0]!.stderr === builds[1]!.stderr) {
    refused++;
    writeFileSync(join(folder, "refused.txt"), builds[0]!.stderr, { flag: "a" });
    continue;
  }
  countDid(did, builds[1]!.stderr);
  const keep = (what: string, first: unknown, second: unknown) => {
    failures++;
    const kept = join(folder, `failure-${i}.ty`);
    writeFileSync(kept, text);
    console.log(`FALHOU ${kept} (semente ${Number(options.seed) + i}) ${what}\n  sem: ${JSON.stringify(first).slice(-400)}\n  com: ${JSON.stringify(second).slice(-400)}`);
  };
  if (builds.some((build) => build.status !== 0)) {
    keep("não compilou", builds[0]!.stderr, builds[1]!.stderr);
    continue;
  }
  for (let run = 0; run < (isShort ? CASES * RUNS : RUNS); run++) {
    const list = [...given(), String(run % CASES)];
    const [first, second] = outputs.map((output) => {
      const { status, signal, stdout, stderr } = spawnSync(output, list, { encoding: "latin1", timeout: 10_000 });
      return { status, signal, stdout, stderr };
    });
    const final = first!.status === 101 ? first!.stderr.match(/D\d{4}/)?.[0] ?? "?" : String(first!.status);
    finals[final] = (finals[final] ?? 0) + 1;
    if (JSON.stringify(first) !== JSON.stringify(second) || !isEnding(first!.status, first!.stderr)) {
      keep(list.join(" "), first, second);
      break;
    }
  }
}
if (refused * 5 > Number(options.count)) {
  failures++;
  console.log("FALHOU: programas recusados demais para o sorteio valer");
}
if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${options.count} programas a partir da semente ${options.seed}, até ${RUNS} vezes cada função: ${failures} falhas; ${refused} recusados; finais: ${JSON.stringify(finals)}; otimizados: ${JSON.stringify(did)}`);
process.exit(failures === 0 ? 0 : 1);
