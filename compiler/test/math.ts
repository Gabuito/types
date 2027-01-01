// exp, log, sin, cos and pow of Math: the bits of each result are those of math-reference.ts, which computes another way.
// Checks the special values, the hard cases, random arguments (nine out of ten where the result is useful, and the
// others by their bits only) and the digest of a fixed list of a million arguments, with and without the optimizer. The hard
// cases also go through each step alone. It also checks that tables.ty is what compiler/math/tables.ts writes, and that only
// a program that uses the tables has them. See docs/types-4.md, section 19, and compiler/math/.
// Usage: node compiler/test/math.ts [--wine] [--seed N] [--count N] [--only exp] [--step 2|3] [--list]
//      node compiler/test/math.ts --file FILE --only pow [--type f64]: each case of a list, at each step.
//      node compiler/test/math.ts --draw useful|bits [--type f64|f32]: only the random ones, of a single type. This is how
//      the millions that the specification asks for at each change of the code or tables run, one process per seed.
// With --list, computes the digests of the fixed list by the reference, in a few minutes.
import { spawnSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { draw, drawn, hard, listed, part, program, setSeed, setState, type Case, type Kind } from "./math-cases.ts";
import { NAMES, bitsOf, fromBits, reference, type Name } from "./math-reference.ts";
import { compiler, exe, root, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { wine: { type: "boolean" }, seed: { type: "string", default: "1" }, count: { type: "string", default: "100000" }, only: { type: "string" }, step: { type: "string", default: "1" }, draw: { type: "string" }, file: { type: "string" }, type: { type: "string" }, list: { type: "boolean", default: false } },
});
const count = Number(options.count), firstStep = Number(options.step);
const names = NAMES.filter((name) => options.only === undefined || name === options.only);
const folder = workFolder("math");
let failures = 0;
const fail = (text: string) => { if (failures++ < 20) console.log(`FALHOU ${text}`); };

// ------------------------------------------------------------------ the program: see math-cases.ts

const start = (command: string, given: string[], input: string) => {
  const [file, args] = wine ? [wine.loader, [command, ...given]] : [command, given];
  const [real, rest] = wine && wine.prefix.length > 0 ? [wine.prefix[0]!, [...wine.prefix.slice(1), file, ...args]] : [file, args];
  return spawnSync(real, rest, { input, encoding: "utf8", maxBuffer: 1 << 28 });
};
writeFileSync(join(folder, "math.ty"), program);
const build = (name: string, given: string[]): string => {
  const output = join(folder, name + exe);
  const got = start(compiler, ["build", join(folder, "math.ty"), "-o", output, "--internal", ...given], "");
  if (got.status !== 0) throw new Error(`não compilou: ${got.stdout}${got.stderr}`);
  return output;
};
const built = build("math", []);

// ------------------------------------------------------------------ the cases

const decided: Record<string, number[]> = {};
function check(name: Name, single: boolean, first: number, cases: readonly Case[], title: string): void {
  if (cases.length === 0) return;
  const input = `${NAMES.indexOf(name)}\n${single ? 1 : 0}\n${first}\n${cases.length}\n${cases.map(([x, y]) => `${bitsOf(x)}\n${bitsOf(y)}\n`).join("")}`;
  const got = start(built, [], input), lines = got.stdout.split(/\r?\n/);
  if (got.status !== 0 || lines.length < cases.length + 2) return fail(`${name} ${title}: ${got.status} ${got.stderr}`);
  cases.forEach(([x, y], i) => {
    const right = reference(name, x, y, single);
    if (BigInt(lines[i]!) !== right) fail(`${name}${single ? " f32" : ""} ${title}, passo ${first}: x ${x}, y ${y}: ${fromBits(BigInt(lines[i]!))}, certo ${fromBits(right)}`);
  });
  const counts = lines[cases.length]!.split(" ").map(Number);
  const all = decided[`${name}${single ? " f32" : ""} do passo ${first}`] ??= [0, 0, 0];
  counts.forEach((n, i) => all[i]! += n);
}

// The digest of the fixed list: the same bits on all systems and in all versions.
const SUMS: Record<Name, readonly [f64: string, f32: string]> = {
  exp: ["12227861863090612190", "16702037101409936320"],
  log: ["12240017851367030101", "8166593319987520448"],
  sin: ["16245668478746654789", "11906854978992415680"],
  cos: ["2189832211089102894", "5673320045731587008"],
  pow: ["7467468351844886080", "16590103653385184192"],
};
function fixedList(name: Name, single: boolean): string {
  const mask = (1n << 64n) - 1n, to = single ? Math.fround : (x: number) => x, fn = NAMES.indexOf(name);
  setState(0x9e3779b97f4a7c15n);
  let sum = 0n;
  for (let i = 0; i < 1000000; i++) {
    const bits = draw(), p = part(), other = draw();
    let x = fromBits(bits), y = fromBits(other);
    if (i % 10 !== 0) {
      if (fn === 0) x = single ? p * 193 - 104 : p * 1456 - 746;
      if (fn === 1) x = 0.5 + p * 1.5;
      if (fn === 2 || fn === 3) x = p * 2000 - 1000;
      if (fn === 4) { x = fromBits(reference("exp", p * 100 - 50, 0, false)); y = Number(bits >> 44n) / 65536 - 8; }
    }
    sum = ((sum ^ reference(name, to(x), to(y), single)) * 0x9e3779b97f4a7c15n + 1n) & mask;
  }
  return `${sum}`;
}
if (options.list) {
  for (const name of names) console.log(name, fixedList(name, false), fixedList(name, true));
  process.exit();
}
setSeed(options.seed);
const kind = options.draw as Kind | undefined;
if (options.file) {
  const cases = listed(readFileSync(options.file, "utf8")), name = names[0]!, single = options.type === "f32";
  for (let from = 0; from < cases.length; from += 100000) {
    for (const first of single ? [1, 3] : [1, 2, 3]) if (first >= firstStep) check(name, single, first, cases.slice(from, from + 100000), "da lista");
  }
  rmSync(folder, { recursive: true, force: true });
  console.log(`${name}: ${cases.length} casos de uma lista, ${failures} falhas; decididos (antes dos passos, no segundo, no último): ${JSON.stringify(decided)}`);
  process.exit(failures > 0 ? 1 : 0);
}
const plain = kind ? "" : build("plain", ["--internal-plain"]);
for (const name of names) {
  for (const single of [false, true]) {
    if (options.type !== undefined && single !== (options.type === "f32")) continue;
    const cases = kind ? [] : hard(name, single);
    for (const first of single ? [1, 3] : [1, 2, 3]) if (first >= firstStep) check(name, single, first, cases, "caso escolhido");
    for (let from = 0; from < count; from += 100000) {
      check(name, single, firstStep, Array.from({ length: Math.min(100000, count - from) }, (_, i) => drawn(name, single, i, kind)), "sorteado");
    }
    if (firstStep > 1 || kind) continue;
    for (const [file, title] of [[built, "com"], [plain, "sem"]] as const) {
      const got = start(file, [], `${NAMES.indexOf(name)}\n${single ? 1 : 0}\n1\n0\n`).stdout.trim();
      if (got !== SUMS[name][single ? 1 : 0]) fail(`${name}${single ? " f32" : ""}: a lista fixa, ${title} o otimizador, deu ${got}`);
    }
  }
}
if (!kind && (options.only === undefined || options.only === "exp")) {
  if (spawnSync(process.execPath, [join(root, "compiler/math/tables.ts"), "--check"]).status !== 0) fail("compiler/lib/tables.ty não é o que compiler/math/tables.ts escreve");
  const tables = readFileSync(join(root, "compiler/lib/tables.ty"), "utf8");
  const has = (call: string): string[] => {
    writeFileSync(join(folder, "only.ty"), `export function main(): void uses io.out { const x: f64 = 2; print(${call}); }\n`);
    const output = join(folder, `only${exe}`), got = start(compiler, ["build", join(folder, "only.ty"), "-o", output], "");
    if (got.status !== 0) { fail(`${call}: ${got.stdout}${got.stderr}`); return []; }
    const bytes = readFileSync(output);
    return ["POWER", "CLOSE_LOG", "SINE", "TWO_OVER_PI"].filter((name) => {
      const second = new RegExp(`#${name}: .*\\[[^,]*, ([^,]*),`).exec(tables)![1]!, wanted = Buffer.alloc(8);
      if (!second.includes(".")) wanted.writeBigUInt64LE(BigInt(second)); else wanted.writeDoubleLE(Number(second));
      return bytes.includes(wanted);
    });
  };
  for (const [call, wanted] of [["Math.sqrt(x) * Math.PI", ""], ["Math.exp(x)", "POWER"], ["Math.log(x)", "CLOSE_LOG"], ["Math.sin(x)", "SINE TWO_OVER_PI"], ["Math.pow(x, x)", "POWER CLOSE_LOG"]] as const) {
    if (has(call).join(" ") !== wanted) fail(`um programa com ${call} leva as tabelas ${has(call).join(" ")}, e devia levar ${wanted || "nenhuma"}`);
  }
}
rmSync(folder, { recursive: true, force: true });
console.log(`${names.join(", ")}: ${count} argumentos sorteados de cada tipo, semente ${options.seed}, ${failures} falhas; decididos (antes dos passos, no segundo, no último): ${JSON.stringify(decided)}`);
if (failures > 0) process.exitCode = 1;
