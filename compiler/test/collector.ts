// The collector in large programs: garbage with cycles, memory that does not grow and a long list.
// Usage: node compiler/test/collector.ts [--wine] [--work DIR]
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, windows, wine, workFolder } from "./system.ts";

const MIB = 1024;
const programs = [
  {
    // Each round leaves behind three objects that point to each other, with a string and an
    // array: about 1.5 KiB in each of the 9 million rounds, with 512 trios in use.
    name: "10 GiB de lixo com ciclos e até 1 MiB em uso",
    peak: 64 * MIB,
    output: "512 512\n",
    source: `
interface Node { other: Node | null; text: string; values: u64[]; id: u64; }
function node(id: u64, text: string): Node { return { other: null, text, values: new Array<u64>(16).fill(id), id }; }
export function main(): void uses io.out {
  const kept = new Array<Node>(512).fill(node(0, ""));
  const text = "0123456789".repeat(40);
  let sum: u64 = 0;
  for (let i: u64 = 0; i < 9000000; i++) {
    const a = node(i, text + "a");
    const b = node(i, text.slice(0, 200));
    const c = node(i, text.slice(0, 200));
    a.other = b;
    b.other = c;
    c.other = a;
    kept[i % 512] = c;
  }
  for (const c of kept) {
    const a = c.other;
    if (a !== null) {
      const b = a.other;
      if (b !== null && b.other === c && c.values[15] === c.id && a.text.length === 401) { sum++; }
    }
  }
  print(\`\${kept.length} \${sum}\`);
}`,
  },
  {
    name: "lista de 10 milhões de nós, percorrida e liberada",
    peak: 1024 * MIB,
    output: "10000000 49999995000000\nfim\n",
    source: `
interface Node { readonly id: u64; next: Node | null; }
export function main(): void uses io.out {
  let list: Node | null = null;
  for (let i: u64 = 0; i < 10000000; i++) { list = { id: i, next: list }; }
  let count: u64 = 0;
  let sum: u64 = 0;
  let node = list;
  while (node !== null) { count++; sum += node.id; node = node.next; }
  print(\`\${count} \${sum}\`);
  list = { id: 1, next: null };
  // outras coletas, já sem a lista
  for (let i: u64 = 0; i < 30000000; i++) { list = { id: i, next: null }; }
  print("fim");
}`,
  },
  {
    name: "vetores e textos que crescem",
    peak: 64 * MIB,
    output: "1000000 500000 100000\n",
    source: `
export function main(): void uses io.out {
  let text = "";
  for (let i: u32 = 0; i < 100000; i++) { text += "x"; }
  const all: u32[] = [];
  for (let round: u32 = 0; round < 20; round++) {
    while (all.pop() !== null) { }
    for (let i: u32 = 0; i < 1000000; i++) { all.push(i); }
  }
  print(\`\${all.length} \${all[500000]} \${text.length}\`);
}`,
  },
];

const folder = workFolder("collector");
// On Wine and on Windows the peak memory would include the system's. A computer that receives the kit
// may not have time, which the host validation requires. Without the peak, only the output is checked.
const time = "/usr/bin/time";
const measured = !windows && existsSync(time);
if (!windows && !measured) console.log(`NÃO RODOU pico de memória: não há ${time}`);
let failures = 0;
for (const { name, peak, output, source } of programs) {
  const file = join(folder, "program.ty");
  const binary = join(folder, `program${exe}`);
  writeFileSync(file, source);
  const launch = (command: string[]) => run(wine ? [...wine.prefix, wine.loader, ...command] : command, "", { timeoutMs: 600_000 });
  const built = launch([compiler, "build", file, "-o", binary]);
  const result = built.exit !== 0 ? built : !measured ? launch([binary]) : run([time, "-f", "%M", binary], "", { timeoutMs: 600_000 });
  const used = !measured ? 0 : Number(result.stderr);
  const good = result.exit === 0 && result.stdout === output && used <= peak;
  if (!good) failures++;
  console.log(`${good ? "ok" : "FALHOU"} ${name}: ${(result.ms / 1000).toFixed(1)} s${!measured ? "" : `, pico de ${(used / 1024).toFixed(0)} MiB de até ${peak / 1024}`}`);
  if (!good) console.log(`  ${JSON.stringify([result.exit ?? result.failure, result.stdout.slice(0, 200), result.stderr.slice(0, 300)])}`);
}

// With no room for an array, the collector has to try a collection before giving up, also when
// freeing an old array leaves the count of what was requested since the last collection at zero. The
// count reaches zero in some of these rounds, which change where the last collection happened.
if (!windows) {
  const file = join(folder, "limited.ty");
  const binary = join(folder, "limited");
  writeFileSync(file, `
interface Holder { data: u8[] | null; }
function put(ref h: Holder, n: usize): void { h.data = new Array<u8>(n).fill(1); }
export function main(): void uses io.out, os.args {
  const hole: Holder = { data: null };
  const dead: Holder = { data: null };
  put(ref hole, 60000);
  const a = new Array<u8>(32000).fill(0);
  put(ref dead, 39319600);
  let trash: u8[] = [];
  const turns = parse<u32>(args()[0]) ?? 0;
  for (let i: u32 = 0; i < turns; i++) { trash = new Array<u8>(60000).fill(0); }
  hole.data = null;
  if (args()[1] === "push") { a.push(1); }
  dead.data = null;
  const next = new Array<u8>(32766000).fill(2);
  print(next.length);
}`);
  const built = run([compiler, "build", file, "-o", binary], "", { timeoutMs: 60_000 });
  const wrong: string[] = built.exit === 0 ? [] : [built.stderr];
  for (let turns = 400; turns < 440 && built.exit === 0; turns++) {
    for (const how of ["push", "no"]) {
      const { exit, stdout, stderr } = run(["/bin/sh", "-c", 'ulimit -v 131072; exec "$0" "$@"', binary, String(turns), how], "", { timeoutMs: 60_000 });
      if (exit !== 0 || stdout !== "32766000\n") wrong.push(`${turns} ${how}: ${JSON.stringify([exit, stdout, stderr])}`);
    }
  }
  if (wrong.length) failures++;
  console.log(`${wrong.length ? "FALHOU" : "ok"} coleta antes de desistir, com 128 MiB de endereços${wrong.map((line) => `\n  ${line}`).join("")}`);
}
rmSync(folder, { recursive: true, force: true });
process.exit(failures ? 1 : 0);
