// The work of the compiler grows with the size of the program, and not with its square. Each form of the language is
// written in 400 and in 1,600 functions. What is compared is the number of instructions, which does not depend on the load
// of the machine. With --build, it also generates the code, with the optimizer, and measures a single function that grows.
// Usage: node compiler/test/growth.ts [--build] [--compiler FILE], only on Linux, with valgrind.
import { rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler, workFolder } from "./system.ts";

const types = `interface Point { readonly name: string; x: u32; y: u32; kids: u32[]; }
interface Holder { point: Point; }
struct Pair { a: f64; b: f64; v: [f32; 4]; }
class Bad extends Error { readonly code: u32; }
type Shape = { readonly kind: "a"; readonly v: u32 } | { readonly kind: "b"; readonly w: u32 };
`;
const forms: Record<string, (i: number) => string> = {
  "campos": (i) => `function go_${i}(p: Point): u32 { return p.x + p.y * p.x - p.y + p.x; }`,
  "campos de um objeto readonly": (i) => `function go_${i}(h: readonly Holder): usize { const p = h.point; return p.kids.length + p.name.length; }`,
  "campos de um struct": (i) => `function go_${i}(ref s: Pair): f64 { s.a = s.b; s.v[1] = s.v[0] + 1; s.v.fill(2); return s.a * s.b; }`,
  "campos de um limite": (i) => `function go_${i}<T extends { x: u32 }>(p: T): u32 { return p.x + p.x; }`,
  "copy": (i) => `function go_${i}(p: Point): u32 { const a = copy p; const b = copy a; return b.y; }`,
  "troca": (i) => `function go_${i}(ref a: u32[]): void { [a[0], a[1]] = [a[1], a[0]]; [a[1], a[2]] = [a[2], a[1]]; }`,
  "ref em um número": (i) => `function go_${i}(ref n: u32, k: u32): void { switch (k) { case 1: n += 1; break; default: break; } }`,
  "união": (i) => `function go_${i}(s: Shape): u32 { switch (s.kind) { case "a": return s.v; case "b": return s.w; } }`,
  "objeto de uma união": (i) => `function go_${i}(v: u32): Shape { return { kind: "a", v }; }`,
  "chamadas": (i) => `function go_${i}(k: u32): u32 { return ${i === 0 ? "k" : `go_${i - 1}(k) + go_${i - 1}(k)`}; }`,
  "erros": (i) => `function at_${i}(k: u32): u32 throws Bad { if (k > 3) { throw new Bad({ code: k }); } return k; }
function go_${i}(k: u32): u32 { try { return try at_${i}(k); } catch (e) { switch (e.kind) { case "Bad": return e.code; } } }`,
  "Map": (i) => `function go_${i}(ref m: Map<string, u32>, k: string): u32 { m.set(k, (m.get(k) ?? 0) + 1); return m.get(k)!; }`,
  "textos": (i) => `function go_${i}(p: Point): string { let t = \`\${p.x} \${p.name}\`; t += p.name; return t; }`,
};
// A single function, with more and more statements. The optimizer leaves aside one that goes past 60 thousand instructions.
const bodies: Record<string, (i: number) => string> = {
  "contas": (i) => `s += a[${i % 7}] * (k + ${i}); if (s > ${i}) { s -= ${i % 9}; }`,
  "laços": (i) => `for (let i: usize = 0; i < a.length; i++) { a[i] = a[i] + ${i % 5}; }`,
  "variáveis": (i) => `let v_${i}: u32 = s & ${i}; if (k === ${i}) { v_${i} += ${i > 0 ? `v_${i - 1}` : "k"}; } s ^= v_${i};`,
  "chamadas": (i) => `s = small(s, ${i});`,
};
// A single expression, deeper and deeper. The compiler refuses it, but only after reading it whole.
const depths: Record<string, (times: number) => string> = {
  "parênteses, um dentro do outro": (times) => `${"(".repeat(times)}1${`${" + 1".repeat(40)})`.repeat(times)}`,
  "parênteses que não fecham": (times) => `${"(1 + ".repeat(times)}1`,
};
const SMALL = 400;
const TIMES = 4;
const LIMIT = 6; // normal goes up to 4, and the square reaches 16

const { values: options } = parseArgs({ options: { compiler: { type: "string", default: compiler }, build: { type: "boolean", default: false } } });
const folder = workFolder("growth");
const file = join(folder, "many.ty");
const count = ["valgrind", "--tool=cachegrind", "--cache-sim=no", "--cachegrind-out-file=/dev/null"];
const output = options.build ? ["build", "-o", join(folder, "many")] : ["check"];
const manyOf = (form: (i: number) => string, times: number) => Array.from({ length: times }, (_, i) => form(i)).join("\n");
const work = (form: (i: number) => string, times: number, isBody = false): number => {
  const made = isBody ? `function small(x: u32, y: u32): u32 { return x ^ y; }\nfunction go(ref a: u32[], k: u32): u32 {\nlet s: u32 = 0;\n${manyOf(form, times)}\nreturn s;\n}` : manyOf(form, times);
  writeFileSync(file, `${types}${made}\nexport function main(): void { }\n`);
  return measure(0);
};
const measure = (...wanted: (number | null)[]): number => {
  const { exit, stderr } = run([...count, resolve(options.compiler), ...output, file], "", { timeoutMs: 600_000 });
  const total = /I\s+refs:\s+([\d,]+)/.exec(stderr)?.[1];
  if (!wanted.includes(exit) || total === undefined) throw new Error(`não contou: ${exit} ${stderr.slice(0, 600)}`);
  return Number(total.replaceAll(",", ""));
};
const deep = (form: (times: number) => string, times: number): number => {
  writeFileSync(file, `export function main(): void { const sum: u32 = ${form(times)}; }\n`);
  return measure(1, 3); // refused, or too deep
};
let failures = 0;
const compare = (name: string, small: number, large: number) => {
  const growth = large / small;
  const isBad = growth > LIMIT;
  if (isBad) failures++;
  console.log(`${isBad ? "FALHOU " : ""}${name}: ${TIMES} vezes o programa, ${growth.toFixed(1)} vezes o trabalho`);
};
const all = [...Object.entries(forms), ...(options.build ? Object.entries(bodies).map(([name, form]) => [`em uma função, ${name}`, form] as const) : [])];
for (const [name, form] of all) {
  const isBody = name.startsWith("em uma função, ");
  compare(name, work(form, SMALL, isBody), work(form, SMALL * TIMES, isBody));
}
for (const [name, form] of Object.entries(depths)) compare(name, deep(form, SMALL), deep(form, SMALL * TIMES));
rmSync(folder, { recursive: true });
console.log(`${all.length + Object.keys(depths).length} formas, ${failures} falhas`);
process.exit(failures ? 1 : 0);
