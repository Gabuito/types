// O que o gerador de código faz mais rápido precisa dar o mesmo que antes. Sorteia programas com escolhas entre
// valores simples, valores que esperam em registradores e acessos que só a condição permite, compila cada um
// com este compilador e com a 0.3.0, que não faz nada disso, e exige a mesma saída, o mesmo defeito e a mesma posição.
// Uso: node compiler/test/optimized.ts [--seed N] [--count N] [--old ARQUIVO] [--compiler ARQUIVO] [--work PASTA]
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { rebuild } from "./released.ts";
import { compiler as built, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" },
    count: { type: "string", default: "1500" },
    old: { type: "string" },
    compiler: { type: "string", default: built },
    work: { type: "string" },
  },
});
const compiler = resolve(options.compiler);
const folder = workFolder("optimized");
let old = options.old;
if (old === undefined) {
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
const VARIABLES = 3; // de cada tipo: mais do que cabe nos registradores
const LENGTH = 7; // dos vetores

const variable = (type: Int) => `${type}_${below(VARIABLES)}`;
const small = (type: Int) => String(below(Math.min(120, 2 ** (bits(type) - 1))));
const float = () => `f_${below(VARIABLES)}`;

// Um valor que uma escolha pode calcular sem precisar dele. Às vezes é um pouco mais do que isso.
function harmless(type: Int, depth = 2): string {
  if (depth === 0 || chance(35)) return variable(type);
  if (chance(4)) return `(${variable(type)} ${pick(["+", "-", "*"])} ${small(type)})`;
  if (chance(30)) return `(${harmless(type, depth - 1)} ${pick(["<<", ">>"])} ${below(bits(type) + (chance(3) ? 9 : 0))})`;
  return `(${harmless(type, depth - 1)} ${pick(["&", "|", "^"])} ${chance(50) ? small(type) : harmless(type, depth - 1)})`;
}

// Quase sempre dentro do vetor.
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
  if (roll < 40) { // conversões: as que sempre cabem e as que às vezes não
    const from = pick(ints);
    const mask = bits(type) === 8 ? 127 : 255;
    return `${type}(${expression(from, depth - 1)} & ${bits(from) === 8 ? 127 : mask})`;
  }
  if (roll < 41) return `${type}(${expression(pick(ints), depth - 1)})`;
  if (roll < 46) return `same_${type}(${expression(type, depth - 1)})`; // uma chamada, que muda os registradores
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

// Escolhas simples e outras em que só um dos lados pode ser calculado.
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

function program(): string {
  const numbers = (type: Int) => Array.from({ length: LENGTH }, () => (chance(20) ? String(2n ** BigInt(bits(type) - 1) - 1n - BigInt(below(3))) : small(type)));
  const floats = () => Array.from({ length: LENGTH }, () => pick(["0.0", "1.5", "2.25", "1e300", "0.1", "3.0", "1e-310"])).join(", ");
  const box = () => `{ ${ints.map((type) => `${type}_field: ${numbers(type)[0]}`).join(", ")}, f_field: ${below(50)}.5 }`;
  const all = ints.flatMap((type) => Array.from({ length: VARIABLES }, (_, i) => `${type}_${i}`));
  return `interface Box { ${ints.map((type) => `${type}_field: ${type}`).join("; ")}; f_field: f64; }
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
  try { try work(); } catch (e) { switch (e.kind) { case "OutOfMemory": return 1; } }
  return 0;
}
`;
}

const finals: Record<string, number> = {};
let failures = 0;
let refused = 0;
const source = join(folder, "program.ty");
for (let i = 0; i < Number(options.count) && failures < 5; i++) {
  state = Math.imul(Number(options.seed) + i, 0x9e3779b1);
  const text = program();
  writeFileSync(source, text);
  const results = [old, compiler].map((path, at) => {
    const output = join(folder, `program${at}`);
    const build = spawnSync(path, ["build", source, "-o", output], { encoding: "latin1" });
    if (build.status !== 0) return { build: build.stderr.split("\n")[0], status: -1 };
    const run = spawnSync(output, { encoding: "latin1", timeout: 20_000 });
    return { status: run.status, signal: run.signal, stdout: run.stdout, stderr: run.stderr };
  });
  const [first, second] = results;
  // o sorteio às vezes compara com null o que uma condição de fora já disse que não é
  if (first!.status === -1 && first!.build === second!.build && first!.build!.endsWith("so comparing it with `null` does nothing")) {
    refused++;
    continue;
  }
  const final = first!.status === 101 ? first!.stderr!.match(/D\d{4}/)?.[0] ?? "?" : String(first!.status);
  finals[final] = (finals[final] ?? 0) + 1;
  if (first!.status === -1 || JSON.stringify(first) !== JSON.stringify(second)) {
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
console.log(`${options.count} programas a partir da semente ${options.seed}: ${failures} falhas; ${refused} recusados pelas duas; finais: ${JSON.stringify(finals)}`);
process.exit(failures === 0 ? 0 : 1);
