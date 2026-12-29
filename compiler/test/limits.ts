// O que uma comparação depois de uma conversão garante, com e sem o otimizador: cada par de tipos inteiros, cada
// comparação com os limites dos dois, cada conta que ela poderia livrar da conferência, e os valores ao lado de cada
// limite. Não sorteia nada: são todas as combinações. Exige a mesma saída, o mesmo defeito e a mesma posição. Só no Linux.
// Uso: node compiler/test/limits.ts [--compiler ARQUIVO] [--work PASTA]
import { spawn } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { compiler as built, workFolder } from "./system.ts";

const { values: options } = parseArgs({ options: { compiler: { type: "string", default: built }, work: { type: "string" } } });
const compiler = resolve(options.compiler);
const folder = workFolder("limits");
const types = ["u8", "u16", "u32", "u64", "usize", "i8", "i16", "i32", "i64"] as const;
type Type = (typeof types)[number];
const bits = (type: Type) => (type === "usize" ? 64 : Number(type.slice(1)));
const most = (type: Type) => (1n << BigInt(bits(type) - (type.startsWith("i") ? 1 : 0))) - 1n;
const least = (type: Type) => (type.startsWith("i") ? -most(type) - 1n : 0n);
const sums = [["n + 1", "n - 1"], ["n - 1", "n + 1"], ["m - n", "n + 1"], ["n * 2", "n + 1"]] as const;

function run(command: string, args: string[]): Promise<{ status: number | null; text: string }> {
  return new Promise((done) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    const parts: Buffer[] = [];
    child.stdout.on("data", (part: Buffer) => parts.push(part));
    child.stderr.on("data", (part: Buffer) => parts.push(part));
    child.on("close", (status) => done({ status, text: Buffer.concat(parts).toString() }));
  });
}

let failures = 0;
let functions = 0;
let runs = 0;
let defects = 0;
async function check(type: Type, other: Type): Promise<void> {
  const near = [0n, 1n, most(type) - 1n, most(type), most(type) + 1n, most(other) - 1n, most(other), 2n * most(type) + 1n];
  const limits = [...new Set(near)].filter((one) => one <= most(other)).map(String);
  const bodies = ["<", "<=", ">", ">=", "===", "!=="].flatMap((operator) => [...limits, `${other}(m)`].flatMap((limit) =>
    sums.map(([yes, no]) => `if (${other}(n) ${operator} ${limit}) { print(${yes}); } else { print(${no}); }`)));
  // E a conta no outro tipo, depois de uma comparação neste.
  const mine = [...new Set(near)].filter((one) => one <= most(type)).map(String);
  bodies.push(...["<", "<=", ">", ">=", "===", "!=="].flatMap((operator) => [...mine, "m"].flatMap((limit) => [["+", "-"], ["-", "+"], ["*", "+"]].map(([yes, no]) =>
    `if (n ${operator} ${limit}) { print(${other}(n) ${yes} ${yes === "*" ? 2 : 1}); } else { print(${other}(n) ${no} 1); }`))));
  const source = join(folder, `${type}-${other}.ty`);
  writeFileSync(source, `${bodies.map((body, i) => `function go${i}(n: ${type}, m: ${type}): void uses io.out { ${body} }`).join("\n")}
export function main(): 0 | 9 uses io.out, os.args {
  const given = args();
  const n = parse<${type}>(given[0]);
  const m = parse<${type}>(given[1]);
  const which = parse<u32>(given[2]);
  if (n === null || m === null || which === null) { return 9; }
  switch (which) {
${bodies.map((_, i) => `    case ${i}: go${i}(n, m); break;`).join("\n")}
    default: return 9;
  }
  return 0;
}
`);
  const programs: string[] = [];
  for (const how of ["--internal-plain", "--internal-did"]) {
    const program = `${source}${how}`;
    const made = await run(compiler, ["build", how, source, "-o", program]);
    if (made.status !== 0) throw new Error(`${type} e ${other} não compilou: ${made.text.slice(0, 300)}`);
    programs.push(program);
  }
  functions += bodies.length;
  const numbers = [...new Set([0n, 1n, most(type), most(type) - 1n, least(type), -1n, most(other), most(other) + 1n])];
  for (const n of numbers.filter((one) => one <= most(type) && one >= least(type))) {
    for (const m of new Set([most(type), n])) {
      // Um laço do sh começa os programas mais depressa do que o Node.
      const loop = `i=0; while [ $i -lt ${bodies.length} ]; do "$0" ${n} ${m} $i 2>&1; echo "= $?"; i=$((i+1)); done`;
      const [plain, optimized] = (await Promise.all(programs.map((program) => run("/bin/sh", ["-c", loop, program])))).map(({ text }) => text.split(/(?<=^= \d+\n)/m));
      runs += bodies.length;
      bodies.forEach((body, i) => {
        const [first, second] = [plain![i] ?? "", optimized![i] ?? ""];
        const isDefect = /^defect D\d{4} /.test(first) && first.endsWith("= 101\n");
        if (isDefect) defects++;
        if (first === second && (isDefect || first.endsWith("\n= 0\n"))) return;
        failures++;
        if (failures <= 5) console.log(`FALHOU n: ${type} = ${n}, m = ${m}: ${body}\n  sem: ${JSON.stringify(first)}\n  com: ${JSON.stringify(second)}`);
      });
    }
  }
}
const pairs = types.flatMap((type) => types.filter((other) => other !== type).map((other) => [type, other] as const));
await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
  for (let pair = pairs.shift(); pair !== undefined; pair = pairs.shift()) await check(...pair);
}));
if (defects * 20 < runs) {
  failures++;
  console.log("FALHOU: defeitos de menos para o teste valer");
}
rmSync(folder, { recursive: true, force: true });
console.log(`${functions} funções, ${runs} vezes, ${defects} com defeito nos dois: ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
