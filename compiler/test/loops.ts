// As conferências feitas uma vez só, antes do laço, não podem mudar o que o programa mostra: o defeito tem de ser o
// mesmo, na mesma volta. Sorteia funções com laços que contam, com índices e contas perto dos limites, e roda cada
// programa com muitos argumentos, com e sem o otimizador. Exige a mesma saída, o mesmo defeito e a mesma lista de quem
// chamou.
// Uso: node compiler/test/loops.ts [--seed N] [--count N] [--compiler ARQUIVO] [--work PASTA]
import { spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { compiler as built, countDid, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" },
    count: { type: "string", default: "300" },
    compiler: { type: "string", default: built },
    work: { type: "string" },
  },
});
const compiler = resolve(options.compiler);
const COUNT = Number(options.count);
if (!Number.isInteger(COUNT) || COUNT < 1) throw new Error("--count pede um inteiro positivo");
const folder = workFolder("loops");
const RUNS = 40; // de cada programa

let state = 0;
function below(n: number): number { // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
}
const chance = (percent: number) => below(100) < percent;
const pick = <T>(list: readonly T[]): T => list[below(list.length)]!;

const types = ["u8", "u16", "u32", "u64", "usize", "usize", "usize", "i8", "i32", "i64"] as const;
type Type = (typeof types)[number];
const bitsOf = (type: Type) => (type === "usize" ? 64 : Number(type.slice(1)));
const most = (type: Type) => (1n << BigInt(type[0] === "i" ? bitsOf(type) - 1 : bitsOf(type))) - 1n;

let type: Type = "usize"; // dos contadores do programa
let names: string[] = [];
let made = 0;

// Uma conta com os contadores e os argumentos, que pode passar dos limites do tipo.
function sum(depth = 2): string {
  if (depth === 0 || chance(35)) return chance(80) ? pick(names) : String(below(4));
  const operator = pick(["+", "+", "+", "-", "-", "*", "*", "/", "%"]);
  if (operator === "/" || operator === "%") return `(${sum(depth - 1)} ${operator} ${chance(70) ? 1 + below(5) : pick(names)})`;
  return `(${sum(depth - 1)} ${operator} ${sum(depth - 1)})`;
}

const index = () => (type === "usize" ? sum() : `usize(${sum()})`);
const array = () => pick(["a", "b", "c", "d", "box.list", "fixed"]);

function step(depth: number, inLoop: boolean): string {
  const which = below(100);
  if (which < 30) return `total = wrap<u32>(total * 31 + u32(${array()}[${index()}]));`;
  if (which < 45) return `${pick(["a", "b", "c", "box.list", "fixed"])}[${index()}] = wrap<u32>(total + ${1 + below(9)});`;
  if (which < 52) return `d[${index()}] = wrap<u8>(total);`;
  if (which < 60) return `${array().replace("d", "a")}[${index()}] ^= ${1 + below(9)};`;
  if (which < 68) {
    const name = `x${made++}`;
    const text = `const ${name}: ${type} = ${sum()}; total = wrap<u32>(total * 7 + wrap<u32>(${name}));`;
    names.push(name);
    return text;
  }
  if (which < 74) return `if (${sum(1)} ${pick(["<", ">", "===", "<=", "!=="])} ${sum(1)}) ${block(depth, inLoop, 1)}`;
  if (which < 77 && inLoop) return `if (total % ${2 + below(9)} === 0) { ${pick(["break", "continue", "continue"])}; }`;
  if (which < 79) return `print(total);`;
  if (which < 81) return `total = wrap<u32>(total + touch(ref a, ${index()}));`;
  if (which < 83) return `box.list${chance(50) ? ".push(total)" : ` = copy box.list`};`;
  // O último grupo só termina o `switch`.
  if (which < 84) return `turn(ref total, way(${pick(["total", "turns", "u32(a.length)"])}));`;
  if (which < 87) return `switch (way(total)) {\ncase "one": ${block(0, inLoop, 1)} break;\ncase "two": ${block(0, inLoop, 1)} ${inLoop ? pick(["break;", "continue;"]) : "break;"}\ncase "three": ${block(0, inLoop, 2)}\n}`;
  if (which < 89) return `for (const one of ${pick(["a", "box.list"])}) { total = wrap<u32>(total * 3 + one); if (total % 5 === 1) { total += ${pick(["1", "2"])}; } }`;
  return depth > 0 ? loop(depth - 1) : `total = wrap<u32>(total + u32(${array()}[${index()}]));`;
}

function block(depth: number, inLoop: boolean, size = 1 + below(4)): string {
  const before = names.length;
  const text = Array.from({ length: size }, () => step(depth, inLoop)).join("\n");
  names = names.slice(0, before);
  return `{\n${text}\n}`;
}

function loop(depth: number): string {
  const name = `i${made++}`;
  const bound = chance(60) ? pick(names) : sum(1);
  const start = chance(60) ? "0" : sum(1);
  const by = chance(75) ? `${name}++` : `${name} += ${1 + below(4)}`;
  const which = below(10);
  const before = names.length;
  names.push(name, name, name); // aparece mais do que os outros
  // sem isto, um contador perto do limite daria voltas demais
  const limit = `turns++; if (turns > 3000) { print("voltas demais"); return total; }`;
  const body = block(depth, true).slice(2, -2);
  names = names.slice(0, before);
  if (which < 6) return `for (let ${name}: ${type} = ${start}; ${name} ${pick(["<", "<", "<", "<=", "!=="])} ${bound}; ${by}) {\n${chance(60) ? "" : limit}\n${body}\n}`;
  if (which < 7) return `for (let ${name}: ${type} = ${start}; ${name} < ${bound} && total % 11 !== 3; ${by}) {\n${body}\n}`;
  if (which < 9) return `for (let ${name}: ${type} = ${bound}; ${name} > ${chance(70) ? 0 : pick(names)}; ${name}--) {\n${limit}\n${body}\n}`;
  return `{ let ${name}: ${type} = ${start}; while (${bound} > ${name}) {\n${limit}\n${body.replaceAll("continue;", "break;")}\n${by}; } }`;
}

function program(): string {
  type = pick(types);
  made = 0;
  names = ["n", "m", "k"];
  const body = Array.from({ length: 1 + below(3) }, () => loop(1 + below(2))).join("\n");
  return `interface Box { list: u32[]; }
function touch(ref a: u32[], at: usize): u32 { a[at] = wrap<u32>(a[at] + 1); return a[at]; }
type Way = "one" | "two" | "three";
function way(n: u32): Way { return n % 3 === 0 ? "one" : n % 3 === 1 ? "two" : "three"; }
function turn(ref n: u32, w: Way): void {
  switch (w) {
    case "one":
      return;
    case "two":
      n = wrap<u32>(n * 3);
      break;
    case "three":
      n += 1;
  }
}
function work(ref a: u32[], b: ref u32[], ref c: u32[], ref d: u8[], ref box: Box, n: ${type}, m: ${type}, k: ${type}): u32 uses io.out {
  let total: u32 = 1;
  let turns: u32 = 0;
  let fixed: [u32; 9] = new Array<u32>(9).fill(3);
  if (turns > 0) { fixed[0] = 1; }
${body}
  for (const one of fixed) { total = wrap<u32>(total * 5 + one); }
  return total;
}
export function main(): 0 | 9 uses io.out, os.args {
  const given = args();
  const n = parse<${type}>(given[0]);
  const m = parse<${type}>(given[1]);
  const k = parse<${type}>(given[2]);
  const size = parse<usize>(given[3]);
  if (n === null || m === null || k === null || size === null) { return 9; }
  let a: u32[] = [];
  for (let i: u32 = 0; usize(i) < size; i++) { a.push(i * 7); }
  let c = new Array<u32>(size + 3).fill(5);
  let d = new Array<u8>(size).fill(6);
  let box: Box = { list: copy a };
  try {
    const b = try alloc<u32>(size + 1);
    b.fill(2);
    print(work(ref a, ref b, ref c, ref d, ref box, n, m, k));
    let all: u32 = 0;
    for (const one of a) { all = wrap<u32>(all * 31 + one); }
    for (const one of c) { all = wrap<u32>(all * 31 + one); }
    for (const one of box.list) { all = wrap<u32>(all * 31 + one); }
    for (const one of d) { all = wrap<u32>(all * 31 + u32(one)); }
    for (let i: usize = 0; i < b.length; i++) { all = wrap<u32>(all * 31 + b[i]); }
    print(all);
  } catch (e) { switch (e.kind) { case "OutOfMemory": return 9; } }
  return 0;
}
`;
}

function given(): string[] {
  const size = pick([0, 1, 5, 8, 9, 12, 16, 40]);
  const number = () => {
    const which = below(10);
    if (which < 7) return String(below(size + 3));
    if (which < 8) return String(below(100));
    return String(most(type) - BigInt(below(12)));
  };
  return [number(), number(), number(), String(size)];
}

const finals: Record<string, number> = {};
const did: Record<string, number> = {}; // em quantos programas o otimizador fez cada coisa
let failures = 0;
let refused = 0;
const source = join(folder, "program.ty");
for (let i = 0; i < COUNT && failures < 5; i++) {
  state = Math.imul(Number(options.seed) + i, 0x9e3779b1);
  const text = program();
  writeFileSync(source, text);
  const outputs = [join(folder, "plain"), join(folder, "optimized")];
  const builds = outputs.map((output, at) => spawnSync(compiler, ["build", at === 0 ? "--internal-plain" : "--internal-did", source, "-o", output], { encoding: "utf8" }));
  if (builds[0]!.status !== 0 && builds[0]!.stderr === builds[1]!.stderr) { // uma conta só de números, que passa do limite
    refused++;
    if (refused === 1) writeFileSync(join(folder, "refused.txt"), builds[0]!.stderr + text);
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
  for (let run = 0; run < RUNS; run++) {
    const list = given();
    const both = (timeout: number) => outputs.map((output) => {
      const { status, signal, stdout, stderr } = spawnSync(output, list, { encoding: "latin1", timeout });
      return { status, signal, stdout: stdout.slice(0, 20_000), stderr };
    });
    let [first, second] = both(3000);
    if ((first!.signal === "SIGTERM") !== (second!.signal === "SIGTERM")) [first, second] = both(30_000); // só um não terminou
    if (first!.signal === "SIGTERM" && second!.signal === "SIGTERM") { // voltas demais para esperar
      finals["sem fim"] = (finals["sem fim"] ?? 0) + 1;
      break;
    }
    const final = first!.status === 101 ? first!.stderr.match(/D\d{4}/)?.[0] ?? "?" : String(first!.status);
    finals[final] = (finals[final] ?? 0) + 1;
    // os dois podem estar errados do mesmo jeito: só vale terminar com 0 ou com um defeito
    if (JSON.stringify(first) !== JSON.stringify(second) || !/^(0|D\d{4})$/.test(final)) {
      keep(list.join(" "), first, second);
      break;
    }
  }
}
if (refused * 3 > COUNT) {
  failures++;
  console.log("FALHOU: programas recusados demais para o sorteio valer");
}
if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${options.count} programas a partir da semente ${options.seed}, até ${RUNS} vezes cada um: ${failures} falhas; ${refused} recusados; finais: ${JSON.stringify(finals)}; otimizados: ${JSON.stringify(did)}`);
process.exit(failures === 0 ? 0 : 1);
