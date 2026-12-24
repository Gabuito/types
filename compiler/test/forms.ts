// Onde `check --fix` põe `try` e a conversão entre inteiros, em cada forma de expressão. Em forms.txt,
// cada instrução é seguida de como fica, ou de "nada" se não há uma correção única. O que fica compila.
// Uso: node compiler/test/forms.ts [--show], para escrever o que o compilador fez
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { compiler, workFolder } from "./system.ts";

const around: Record<string, [string, string]> = {
  "try": [`class Low extends Error {}
interface Item { name: string; list: u32[]; f: (a: u32) => u32 throws Low; g: () => Item throws Low; maybe: Item | null; }
function item(a: u32): Item throws Low { if (a > 2) { throw new Low(); } return { name: "n", list: [1, 2], f: num, g: () => try item(1), maybe: null }; }
function num(a: u32): u32 throws Low { if (a > 2) { throw new Low(); } return a; }
function same<T>(x: T): T throws Low { if (safe(1) > 5) { throw new Low(); } return x; }
function safe(a: u32): u32 { return a; }
function maker(): (b: u32) => u32 throws Low { return num; }
function none(a: u32): u32 | null throws Low { if (a > 2) { throw new Low(); } return a; }
export function go(x: Item, l: u32[], fs: ((a: u32) => u32 throws Low)[], h: Map<string, (a: u32) => u32 throws Low>): void throws Low | ReadFailed | Overflow uses fs.read {
`, "\n}\nexport function main(): void { }\n"],
  "inteiros": [`interface P { f: u32; }
function take(x: u64): void { }
function pass(x: u64): u64 { return x; }
function safe(x: u32): u32 { return x; }
function same<T>(x: T): T { return x; }
function go(ref p: P, ref l: u32[], a: u32, b: u32, c: u8, n: i8, big: u64, q: u32 | null, m: Map<string, u32>): void {
`, "\n}\nexport function main(): void { }\n"],
};
const folder = workFolder("forms");
const file = join(folder, "main.ty");
const place = join(import.meta.dirname, "forms.txt");
let failures = 0, count = 0;
let shown = "";
for (const text of readFileSync(place, "utf8").split(/^=== /m).slice(1)) {
  const [kind, ...lines] = text.trimEnd().split("\n") as [string, ...string[]];
  const [head, tail] = around[kind]!;
  shown += `=== ${kind}\n`;
  for (let i = 0; i < lines.length; i += 2) {
    count++;
    const before = lines[i]!;
    writeFileSync(file, `${head}${before}${tail}`);
    const result = spawnSync(compiler, ["check", file, "--fix"], { encoding: "utf8" });
    const after = readFileSync(file, "utf8").slice(head.length, -tail.length);
    const found = after === before && result.status === 1 ? "nada" : after;
    shown += `${before}\n    ${found}\n`;
    if (found !== lines[i + 1]!.trim() || result.status !== (found === "nada" ? 1 : 0)) {
      failures++;
      if (!process.argv.includes("--show")) console.log(`FALHOU ${before}\n  esperado: ${lines[i + 1]!.trim()}\n  obtido:   ${found} (${result.status}) ${result.stderr}`);
    }
  }
}
if (process.argv.includes("--show")) writeFileSync(place, shown);
rmSync(folder, { recursive: true });
console.log(`${count} formas, ${failures} falhas`);
process.exit(failures ? 1 : 0);
