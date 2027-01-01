// What the code generator does faster has to give the same as before. Draws programs with choices between
// simple values, values that wait in registers, accesses that only the condition allows and strings that grow
// while other names keep what they were, compiles each one with this compiler and with 0.3.0, which does none
// of this, and demands the same output, the same defect and the same position.
// With --plain, compares this compiler with itself without the optimizer, and also the list of callers.
// Usage: node compiler/test/optimized.ts [--seed N] [--count N] [--old FILE | --plain] [--compiler FILE] [--work DIR]
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { rebuild } from "./released.ts";
import { compiler as built, countDid, isEnding, withoutCalls, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" },
    count: { type: "string", default: "1500" },
    old: { type: "string" },
    compiler: { type: "string", default: built },
    plain: { type: "boolean", default: false },
    work: { type: "string" },
  },
});
const compiler = resolve(options.compiler);
const folder = workFolder("optimized");
let old = options.old ?? compiler;
if (options.old === undefined && !options.plain) {
  const place = join(folder, "0.3.0");
  mkdirSync(place);
  old = rebuild("0.3.0", place).before;
}

let state = 0;
function below(n: number): number { // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
}
const chance = (percent: number) => below(100) < percent;
const pick = <T>(list: readonly T[]): T => list[below(list.length)]!;

const ints = ["i8", "i16", "i32", "i64", "u8", "u16", "u32", "u64", "usize"] as const;
type Int = (typeof ints)[number];
const bits = (type: Int) => (type === "usize" ? 64 : Number(type.slice(1)));
const VARIABLES = 3; // of each type: more than what fits in the registers
const LENGTH = 7; // of the arrays

const variable = (type: Int) => `${type}_${below(VARIABLES)}`;
const small = (type: Int) => String(below(Math.min(120, 2 ** (bits(type) - 1))));
const float = () => `f_${below(VARIABLES)}`;

// A value that a choice can compute without needing it. Sometimes it is a little more than that.
function harmless(type: Int, depth = 2): string {
  if (depth === 0 || chance(35)) return variable(type);
  if (chance(4)) return `(${variable(type)} ${pick(["+", "-", "*"])} ${small(type)})`;
  if (chance(30)) return `(${harmless(type, depth - 1)} ${pick(["<<", ">>"])} ${below(bits(type) + (chance(3) ? 9 : 0))})`;
  return `(${harmless(type, depth - 1)} ${pick(["&", "|", "^"])} ${chance(50) ? small(type) : harmless(type, depth - 1)})`;
}

// Almost always inside the array.
function index(depth: number): string {
  if (chance(35)) return String(below(LENGTH + (chance(1) ? 2 : 0)));
  if (chance(30)) return "at";
  return `${depth > 0 ? expression("usize", depth - 1) : variable("usize")} % ${chance(97) ? LENGTH : LENGTH + 1}`;
}

function expression(type: Int, depth: number): string {
  if (depth <= 0 || chance(12)) return variable(type);
  const roll = below(100);
  if (roll < 14) return `${type}s[${index(depth - 1)}]`;
  if (roll < 20) return `own_${type}[${index(depth - 1)}]`;
  if (roll < 27) return `${pick(["box", "boxes[" + index(depth - 1) + "]"])}.${type}_field`;
  if (roll < 31 && type === "usize") return pick([`${pick(ints)}s.length`, "words.length", "words[at].length"]);
  if (roll < 34 && type === "u8") return `words[at][${below(4)}]`;
  if (roll < 40) { // conversions: those that always fit and those that sometimes do not
    const from = pick(ints);
    const mask = bits(type) === 8 ? 127 : 255;
    return `${type}(${expression(from, depth - 1)} & ${bits(from) === 8 ? 127 : mask})`;
  }
  if (roll < 41) return `${type}(${expression(pick(ints), depth - 1)})`;
  if (roll < 46) return `same_${type}(${expression(type, depth - 1)})`; // a call, which changes the registers
  if (roll < 55) return `(${choice(type, depth - 1)})`;
  const a = expression(type, depth - 1);
  const b = expression(type, depth - 1);
  if (roll < 60) return `(${a} ${pick(["/", "%"])} (${b} | 1))`;
  if (roll < 66) return `(${a} ${pick(["<<", ">>"])} ${chance(60) ? below(bits(type)) : `(${b} & ${bits(type) - 1})`})`;
  if (roll < 82) return `((${a} & 7 | 8) ${pick(["+", "-", "*"])} (${b} & 7))`;
  if (roll < 84) return `(${a} ${pick(["+", "-", "*"])} ${b})`;
  return `(${a} ${pick(["&", "|", "^"])} ${b})`;
}

function floating(depth: number): string {
  if (depth <= 0 || chance(15)) return float();
  const roll = below(100);
  if (roll < 25) return `fs[${index(depth - 1)}]`;
  if (roll < 32) return `own_f[${index(depth - 1)}]`;
  if (roll < 38) return `box.f_field`;
  if (roll < 43) return `f64(${expression("i32", depth - 1)})`;
  if (roll < 48) return `same_f(${floating(depth - 1)})`;
  if (roll < 53) return `(${condition(depth - 1)} ? ${float()} : ${floating(depth - 1)})`;
  return `(${floating(depth - 1)} ${pick(["+", "-", "*", "/"])} ${floating(depth - 1)})`;
}

function condition(depth: number): string {
  if (chance(8)) return pick(["yes", "!yes", "box === boxes[at]", "words[at] === words[0]", "maybe !== null"]);
  if (chance(12)) return `${floating(depth)} ${pick(["<", "<=", ">", ">=", "===", "!=="])} ${floating(depth)}`;
  if (chance(12)) return `(${condition(depth - 1)}) ${pick(["&&", "||"])} (${condition(depth - 1)})`;
  const type = pick(ints);
  const b = chance(40) ? small(type) : expression(type, depth - 1);
  return `${expression(type, depth)} ${pick(["<", "<=", ">", ">=", "===", "!=="])} ${b}`;
}

// Simple choices and others in which only one of the sides can be computed.
function choice(type: Int, depth: number): string {
  const other = harmless(type);
  const n = `usize_${below(VARIABLES)}`;
  return pick([
    () => `${condition(depth)} ? ${harmless(type)} : ${other}`,
    () => `${condition(depth)} ? ${harmless(type)} : ${other}`,
    () => `${condition(depth)} ? ${harmless(type)} : ${other}`,
    () => `${n} < ${LENGTH} ? ${type}s[${n}] : ${other}`,
    () => `${n} >= ${LENGTH} ? ${other} : own_${type}[${n}]`,
    () => `maybe !== null ? maybe.${type}_field : ${other}`,
    () => `maybe === null ? ${other} : maybe.${type}_field ^ ${harmless(type)}`,
    () => { const x = variable(type); return `${x} !== 0 ? ${variable(type)} % ${x} : ${other}`; },
    () => { const x = `u8_${below(VARIABLES)}`; return `${x} < ${bits(type)} ? ${variable(type)} >> ${type}(${x} & 63) : ${other}`; },
    () => { const x = variable(type); return `${x} > 100 ? ${x} - 100 : ${x} & 27`; },
    () => `${condition(depth)} ? ${harmless(type)} : ${condition(depth)} ? ${harmless(type)} : ${other}`,
  ])();
}

function statement(depth: number): string {
  const type = pick(ints);
  const x = variable(type);
  const roll = below(100);
  if (roll < 22) return `${x} = ${choice(type, 2)};`;
  if (roll < 40) {
    const y = chance(92) ? x : variable(type);
    const [a, b] = chance(80) ? [harmless(type), harmless(type)] : [harmless(type), expression(type, 2)];
    return `if (${condition(2)}) { ${x} = ${a}; } else ${chance(50) ? `{ ${y} = ${b}; }` : `${y} = ${b};`}`;
  }
  if (roll < 58) return `${x} = ${expression(type, 4)};`;
  if (roll < 66) return `${float()} = ${floating(4)};`;
  if (roll < 74) return `${pick([`${type}s`, `own_${type}`])}[${index(2)}] = ${expression(type, 3)};`;
  if (roll < 80) return `${pick(["box", "boxes[at]"])}.${type}_field ${pick(["=", "^=", "|="])} ${expression(type, 3)};`;
  if (roll < 84) return `fs[${index(2)}] ${pick(["=", "+=", "*="])} ${floating(3)};`;
  if (roll < 87) return "maybe = perhaps(maybe === null ? boxes[at] : null);";
  if (roll < 89) return `yes = ${condition(2)};`;
  if (roll < 92) return `${x} ${pick(["^=", "&=", "|="])} ${expression(type, 3)};`;
  if (depth === 0) return "at = (at + 1) % 7;";
  return `for (let i: u32 = 0; i < ${1 + below(5)}; i++) {\n    ${Array.from({ length: 1 + below(4) }, () => statement(depth - 1)).join("\n    ")}\n    at = (at + 1) % 7;\n  }`;
}

const TEXTS = ["t_0", "t_1", "t_2", "given"]; // given is a parameter
const text = () => pick(TEXTS);

// What goes at the end of a string, sometimes the string itself.
function piece(): string {
  const t = text();
  return pick([
    () => pick(['"a"', '"bc"', '"def, "', '""', '"0123456789abcdef"', '"a longer piece of text than the others "']),
    () => pick(['"x"', '"yz"']),
    () => t,
    () => `kept[${t}.length % kept.length]`,
    () => `same_text(${t})`,
    () => `${t}.slice(0, ${t}.length / 2)`,
    () => `\`\${${t}.length}\``,
    () => `(${t}.length > ${below(40)} ? ${text()} : "-")`,
    () => "card.text",
    () => "shared",
    () => "`<${count}>`",
  ])();
}

function textStatement(depth: number): string {
  const t = text();
  const roll = below(100);
  if (roll < 26) return `${t} += ${piece()};`;
  if (roll < 31) return `${t} = ${t} + ${piece()} + ${piece()};`;
  if (roll < 36) return `${t} = \`\${${t}}${pick(["", ",", "--"])}\${${piece()}}\`;`;
  if (roll < 40) return `${t} = ${piece()};`;
  if (roll < 43) return `${t} = ${piece()} + ${t};`;
  if (roll < 48) return `kept.push(${t});`;
  if (roll < 51) return `kept[${t}.length % kept.length] = ${t};`;
  if (roll < 54) return `card.text ${pick(["=", "+="])} ${t};`;
  if (roll < 57) return `cards.push({ text: ${t}, count });`;
  if (roll < 60) return `{ const text = ${t}; cards.push({ text, count: ${t}.length }); ${t} += "!"; }`;
  if (roll < 63) return `readers.push(() => ${chance(50) ? "shared" : "card.text"});`;
  if (roll < 66) return `{ const before = ${t}; ${t} += ${piece()}; readers.push(() => before); }`;
  if (roll < 69) return `shared += ${t};`;
  if (roll < 71) return `last = ${chance(80) ? t : "null"};`;
  if (roll < 73) return `named.set("${pick(["a", "b", "c"])}", ${t});`;
  if (roll < 75) return `try { try refuse(${t}, count % 2 === 0); ${t} += "."; } catch (e) { switch (e.kind) { case "Refused": { ${text()} += "caught"; kept.push(e.text); break; } } }`;
  if (roll < 77) return `switch (${t}) { case "a": { ${t} += "1"; break; } case "bc": { ${text()} += "2"; break; } default: { count++; break; } }`;
  if (roll < 80) return `${t} = ${chance(50) ? `either(last, ${text()})` : `count % 3 === 0 ? ${t} : ${text()}`};`;
  if (roll < 83) return `if (${t} ${pick(["===", "<", ">=", "!=="])} ${text()}) { ${text()} += "="; }`;
  if (roll < 86) return `if (${t}.length > 0 && ${t}[${t}.length - 1] !== 44) { ${t} += ","; }`;
  if (roll < 88) return `count += twice(${t}).length;`;
  if (roll < 90) return `for (const part of ${t}.split(",")) { ${t} += part; if (${t}.length > 500) { break; } }`;
  if (depth === 0) return "count++;";
  // Every string that a round reads is shortened at its end: one left out would double at each round, until memory ran out.
  const body = Array.from({ length: 1 + below(3) }, () => textStatement(depth - 1)).join("\n      ");
  return `for (let i: u32 = 0; i < ${pick([2, 5, 30, 200])}; i++) {\n      ${body}\n      ${TEXTS.map((name) => `if (${name}.length > most) { ${name} = ${name}.slice(1, 9); }`).join(" ")}
      if (shared.length > most) { shared = ""; } if (card.text.length > most) { card.text = ""; } if (kept.length > 300) { kept.splice(3, 290); } for (let j: usize = 0; j < kept.length; j++) { if (kept[j].length > most) { kept[j] = kept[j].slice(1, 9); } } last = shorter(last, most); if (cards.length > 300) { cards.splice(3, 290); } if (readers.length > 300) { readers.splice(3, 290); }
    }`;
}

// Also shows a number that depends on each byte of all the stored strings.
function texts(): string {
  return `interface Card { text: string; count: usize; }
class Refused extends Error { readonly text: string; }
function same_text(x: string): string { return x; }
function either(x: string | null, y: string): string { return x ?? y; }
function shorter(x: string | null, most: usize): string | null { return x !== null && x.length > most ? x.slice(1, 9) : x; }
function twice(x: string): string { let y = x; y += x; x += "?"; return x.length % 2 === 0 ? y : x; }
function refuse(x: string, yes: boolean): void throws Refused { if (yes) { throw new Refused({ text: x }); } }
function sum(x: string): u32 { let all: u32 = 7; for (let i: usize = 0; i < x.length; i++) { all = wrap<u32>(all * 31 + u32(x[i])); } return all; }
function grow(first: string): string uses io.out {
  let given = first;
  let t_0 = "";
  let t_1 = "a";
  let t_2 = first;
  let shared = "s";
  let last: string | null = null;
  let count: usize = 0;
  const most: usize = ${pick([60, 60, 400, 5000, 60000])};
  const card: Card = { text: "", count: 0 };
  const kept: string[] = [first];
  const cards: Card[] = [];
  const readers: (() => string)[] = [];
  const named = new Map<string, string>();
  ${Array.from({ length: 12 }, () => textStatement(2)).join("\n  ")}
  let all: u32 = sum(shared) ^ sum(card.text) ^ sum(either(last, ""));
  for (const one of kept) { all = wrap<u32>(all * 33 + sum(one)); }
  for (const one of cards) { all = wrap<u32>(all * 33 + sum(one.text)); }
  for (const one of readers) { all = wrap<u32>(all * 33 + sum(one())); }
  for (const [name, one] of named) { all = wrap<u32>(all * 33 + sum(one) + u32(name.length)); }
  write(\`\${all} ${TEXTS.map((name) => `\${sum(${name})} \${${name}.length}`).join(" ")} \${t_0.slice(0, 200)}\\n\`);
  return ${text()};
}
`;
}

function program(): string {
  const numbers = (type: Int) => Array.from({ length: LENGTH }, () => (chance(20) ? String(2n ** BigInt(bits(type) - 1) - 1n - BigInt(below(3))) : small(type)));
  const floats = () => Array.from({ length: LENGTH }, () => pick(["0.0", "1.5", "2.25", "1e300", "0.1", "3.0", "1e-310"])).join(", ");
  const box = () => `{ ${ints.map((type) => `${type}_field: ${numbers(type)[0]}`).join(", ")}, f_field: ${below(50)}.5 }`;
  const all = ints.flatMap((type) => Array.from({ length: VARIABLES }, (_, i) => `${type}_${i}`));
  return `${texts()}interface Box { ${ints.map((type) => `${type}_field: ${type}`).join("; ")}; f_field: f64; }
${ints.map((type) => `function same_${type}(x: ${type}): ${type} { return x; }`).join("\n")}
function perhaps(x: Box | null): Box | null { return x; }
function same_f(x: f64): f64 { return x; }
function work(): void throws OutOfMemory uses io.out {
  ${ints.map((type) => `const ${type}s: ${type}[] = [${numbers(type).join(", ")}];`).join("\n  ")}
  ${ints.map((type) => `const own_${type}: own ${type}[] = try alloc<${type}>(${LENGTH});`).join("\n  ")}
  const fs: f64[] = [${floats()}];
  const own_f: own f64[] = try alloc<f64>(${LENGTH});
  const words: string[] = ["abcd", "efghij", "abcd", "0123456789", "    ", "zzzz", "wxyz"];
  const box: Box = ${box()};
  const boxes: Box[] = [box, ${Array.from({ length: LENGTH - 1 }, box).join(", ")}];
  let maybe: Box | null = perhaps(${pick(["null", "box"])});
  let yes: boolean = ${pick(["true", "false"])};
  let at: usize = ${below(LENGTH)};
  ${ints.flatMap((type) => Array.from({ length: VARIABLES }, (_, i) => `let ${type}_${i}: ${type} = ${numbers(type)[0]};`)).join("\n  ")}
  ${Array.from({ length: VARIABLES }, (_, i) => `let f_${i}: f64 = ${below(20)}.25;`).join("\n  ")}
  ${Array.from({ length: 25 }, () => `${statement(1)}\n  write(\`\${${pick(all)}} \${${pick(all)}} \${bitsOf(${float()})} \${yes}\\n\`);`).join("\n  ")}
  write(\`${all.map((name) => `\${${name}}`).join(" ")}\\n\`);
  for (let i: usize = 0; i < ${LENGTH}; i++) {
    write(\`${ints.map((type) => `\${${type}s[i]} \${own_${type}[i]} \${boxes[i].${type}_field}`).join(" ")} \${bitsOf(fs[i])}\\n\`);
  }
}
export function main(): 0 | 1 uses io.out {
  const grown = grow("start");
  write(\`\${sum(grow(grown))} \${sum(grown)}\\n\`);
  try { try work(); } catch (e) { switch (e.kind) { case "OutOfMemory": return 1; } }
  return 0;
}
`;
}

const finals: Record<string, number> = {};
const did: Record<string, number> = {}; // in how many programs the optimizer did each thing
let failures = 0;
let refused = 0;
const source = join(folder, "program.ty");
for (let i = 0; i < Number(options.count) && failures < 5; i++) {
  state = Math.imul(Number(options.seed) + i, 0x9e3779b1);
  const text = program();
  writeFileSync(source, text);
  const results = [old, compiler].map((path, at) => {
    const output = join(folder, `program${at}`);
    const build = spawnSync(path, ["build", ...(options.plain ? [at === 0 ? "--internal-plain" : "--internal-did"] : []), source, "-o", output], { encoding: "latin1" });
    if (at === 1) countDid(did, build.stderr);
    if (build.status !== 0) return { build: build.stderr.split("\n")[0], status: -1 };
    const run = spawnSync(output, { encoding: "latin1", timeout: 20_000 });
    return { status: run.status, signal: run.signal, stdout: run.stdout, stderr: at === 0 || options.plain ? run.stderr : withoutCalls(run.stderr, text) };
  });
  const [first, second] = results;
  // the random draw sometimes compares with null what an outer condition has already said is not null
  if (first!.status === -1 && first!.build === second!.build && first!.build!.endsWith("so comparing it with `null` does nothing")) {
    refused++;
    continue;
  }
  const final = first!.status === 101 ? first!.stderr!.match(/D\d{4}/)?.[0] ?? "?" : String(first!.status);
  finals[final] = (finals[final] ?? 0) + 1;
  if (!isEnding(first!.status!, first!.stderr ?? "") || JSON.stringify(first) !== JSON.stringify(second)) {
    failures++;
    const kept = join(folder, `failure-${i}.ty`);
    writeFileSync(kept, text);
    console.log(`FALHOU ${kept} (semente ${Number(options.seed) + i})\n  antes: ${JSON.stringify(first).slice(-300)}\n  agora: ${JSON.stringify(second).slice(-300)}`);
  }
}
if (refused * 10 > Number(options.count)) {
  failures++;
  console.log("FALHOU: programas recusados demais para o sorteio valer");
}
if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${options.count} programas a partir da semente ${options.seed}: ${failures} falhas; ${refused} recusados pelas duas; finais: ${JSON.stringify(finals)}${options.plain ? `; otimizados: ${JSON.stringify(did)}` : ""}`);
process.exit(failures === 0 ? 0 : 1);
