// Criterion 5 of docs/types-3.md: reading and writing three 10 MB files, with a known type, in at most 2 times the time of
// Node. It is not in test.sh, because it measures time: run it with the machine free.
// Usage: node compiler/test/json-speed.ts [--work DIR]
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, workFolder } from "./system.ts";

const folder = workFolder("json-speed");
let state = 7;
const random = (n: number) => {
  state = (Math.imul(state, 1103515245) + 12345) >>> 0;
  return (state >>> 8) % n;
};
const word = () => Array.from({ length: 3 + random(8) }, () => String.fromCharCode(97 + random(26))).join("");
function save(name: string, draw: () => unknown) {
  const items: unknown[] = [];
  for (let size = 0; size < 10_000_000;) {
    const item = draw();
    items.push(item);
    size += Buffer.byteLength(JSON.stringify(item)) + 1;
  }
  writeFileSync(join(folder, name), JSON.stringify(items));
}
save("pessoas", () => ({
  id: random(1e6), name: `${word()} ${word()}`, active: random(2) === 1, score: random(100_000) / 100, tags: [word(), word(), word()],
  owner: { id: random(1e6), email: `${word()}@${word()}.com` }, note: random(3) > 0 ? word() : undefined,
}));
save("pontos", () => [random(1e9) / 1e6 - 500, random(1e9) / 1e6 - 500, random(1e5)]);
save("grafo", () => [
  () => ({ x: random(1000), y: random(1000), text: `${word()}\n"${word()} é ${word()}`, kind: "label" }),
  () => ({ from: word(), to: word(), weight: random(1000), kind: "edge" }),
  () => ({ children: [random(9), random(99)], title: Array.from({ length: 10 }, word).join(" "), kind: "node" }),
][random(3)]!());

writeFileSync(join(folder, "main.ty"), `import { parseJson, stringifyJson } from "std/json";
import { readText } from "std/fs";
import { elapsed } from "std/time";
interface Owner { id: u32; email: string; }
interface Person { id: u32; name: string; active: boolean; score: f64; tags: string[]; owner: Owner; note?: string; }
type Part =
  | { readonly kind: "label"; readonly x: u32; readonly y: u32; readonly text: string }
  | { readonly kind: "edge"; readonly from: string; readonly to: string; readonly weight: u32 }
  | { readonly kind: "node"; readonly children: u32[]; readonly title: string };
function go<T extends Json>(name: string): void uses io.out, fs.read, time.read {
  try {
    const text = try readText(name);
    for (let i: u32 = 0; i < 15; i++) {
      const start = elapsed();
      const value = try parseJson<T>(text);
      const middle = elapsed();
      const size = (try stringifyJson(value)).length;
      print(\`\${name} \${middle - start} \${elapsed() - middle} \${size}\`);
    }
  } catch (e) {
    switch (e.kind) {
      case "FileFailed": case "InvalidJson": case "JsonFailed": print("falhou"); break;
    }
  }
}
export function main(): void uses io.out, fs.read, time.read { go<Person[]>("pessoas"); go<f64[][]>("pontos"); go<Part[]>("grafo"); }
`);
writeFileSync(join(folder, "main.mjs"), `import { readFileSync } from "node:fs";
for (const name of ["pessoas", "pontos", "grafo"]) {
  const text = readFileSync(name, "utf8");
  for (let i = 0; i < 15; i++) {
    const start = process.hrtime.bigint();
    const value = JSON.parse(text);
    const middle = process.hrtime.bigint();
    const size = Buffer.byteLength(JSON.stringify(value));
    console.log([name, middle - start, process.hrtime.bigint() - middle, size].join(" "));
  }
}`);
const built = run([compiler, "build", join(folder, "main.ty"), "-o", join(folder, `main${exe}`)]);
if (built.exit !== 0) throw new Error(built.stderr);
const median = (list: number[]) => list.sort((a, b) => a - b)[list.length >> 1]! / 1e6;
function measure(command: string[]): Map<string, [number, number]> {
  const done = run(command, "", { cwd: folder });
  if (done.exit !== 0) throw new Error(`${command[0]}: terminou com ${done.exit ?? done.failure} ${done.stderr}`);
  const lines = done.stdout.trim().split("\n").map((line) => line.split(" "));
  return new Map(["pessoas", "pontos", "grafo"].map((name) => {
    const mine = lines.filter((line) => line[0] === name && Number(line[3]) === readFileSync(join(folder, name)).length);
    if (mine.length !== 15) throw new Error(`${command[0]}: ${name} não voltou igual`);
    return [name, [median(mine.map((line) => Number(line[1]))), median(mine.map((line) => Number(line[2])))]];
  }));
}
const types = measure([join(folder, `main${exe}`)]);
const node = measure([process.execPath, join(folder, "main.mjs")]);
let slow = 0;
for (const [name, [read, write]] of types) {
  const [nodeRead, nodeWrite] = node.get(name)!;
  const times = (read + write) / (nodeRead + nodeWrite);
  if (!(times <= 2)) slow++;
  console.log(`${name}: ler ${read.toFixed(0)} ms contra ${nodeRead.toFixed(0)}, escrever ${write.toFixed(0)} contra ${nodeWrite.toFixed(0)}: ${times.toFixed(2)} vezes o Node`);
}
process.exitCode = slow === 0 ? 0 : 1;
