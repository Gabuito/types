// The true error of each step of compiler/lib/math.ty, measured against math-reference.ts, and the bound that is written
// in it and proved in compiler/math/. Compiles a copy of the text of lib/math.ty itself, which writes what each step
// computed before rounding. No error can go past the bound; shows the largest ratio between the two. Then it removes the
// bounds of the first step and of the second, to see that without them there are wrong results. It takes a few minutes: it
// runs when the code or the tables change, and not in each validation.
// Usage: node compiler/test/math-bounds.ts [--seed N] [--count N] [--only exp] [--slow N]
//      node compiler/test/math-bounds.ts --file FILE --only pow: only the cases of a list.
import { spawnSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { drawn, hard, listed, program, setSeed, type Case } from "./math-cases.ts";
import { NAMES, bitsOf, fromBits, reference, unrounded, type Name } from "./math-reference.ts";
import { compiler, root, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "1000000" }, slow: { type: "string", default: "20000" }, only: { type: "string" }, file: { type: "string" } },
});
const folder = workFolder("math-bounds");
let failures = 0;
const fail = (text: string) => { if (failures++ < 20) console.log(`FALHOU ${text}`); };

const swap = (text: string, from: string | RegExp, to: string): string => {
  const next = text.replace(from, () => to);
  if (next === text) throw new Error(`o texto mudou: ${from}`);
  return next;
};
const own = (text: string) => text.replace(/#(?!fromBits\b|multiplyHigh\b|exhausted\b|FRACTION\b)(\w+)/g, "own_$1");
const library = own(["math.ty", "tables.ty"].map((file) => readFileSync(join(root, "compiler/lib", file), "utf8")).join("\n"));
const caller = own(program)
  .replace(/Math\.(exp|log|sin|cos|pow)\(a/g, "own_$1Single(a")
  .replace(/Math\.(exp|log|sin|cos|pow)\(x/g, "own_$1(x")
  .replace("Math.exp(part * 100.0 - 50.0)", "part");
// What each step writes: A, the first; B, the second; C, the last.
const said = (text: string) => {
  let out = text.replace(/^(function .*\)|\)): ([\w[\]]+) \{$/gm, "$1: $2 uses io.out {");
  const after = (line: string, more: string) => { out = swap(out, line, `${line}\n  ${more}`); };
  after("  const low = near * a + (near * t + (rest + rest * a));", "print(`A ${bitsOf(near)} ${bitsOf(low)} ${bitsOf(error)} ${s >> 7 & 0xfff}`);");
  after("  const error = s === 0.0 ? r2 * own_LOG_ERROR_NEAR : own_LOG_ERROR;", "print(`A ${bitsOf(near)} ${bitsOf(low)} ${bitsOf(error)} 0`);");
  after("    : own_TURN_ERROR;", "print(`A ${bitsOf(near)} ${bitsOf(low)} ${bitsOf(error)} 0`);");
  after("function own_rounded(high: u64, low: u64, error: u64, k: i64): u64 uses io.out {", "print(`B ${high} ${low} ${error} ${k}`);");
  after("  const first = own_wordAt(ref w, more, a + lost);", "const all: string[] = []; for (let i: usize = 0; i < size; i++) { all.push(`${own_wordAt(ref w, more, a + i)}`); } print(`C ${lost} ${k} ${all.join(\" \")}`);");
  return out + caller.replace(/^(function (?:next|whole|fixedList).*\)): (\w+) \{$/gm, "$1: $2 uses io.out {");
};
const build = (name: string, text: string): string => {
  const file = join(folder, `${name}.ty`), output = join(folder, name);
  writeFileSync(file, text);
  const got = spawnSync(compiler, ["build", file, "-o", output, "--internal"], { encoding: "utf8" });
  if (got.status !== 0) throw new Error(`${name} não compilou: ${got.stdout}${got.stderr}`);
  return output;
};
const run = (path: string, name: Name, first: number, cases: readonly Case[]): string[] => {
  const got = spawnSync(path, [], { input: `${NAMES.indexOf(name)}\n0\n${first}\n${cases.length}\n${cases.map(([x, y]) => `${bitsOf(x)}\n${bitsOf(y)}\n`).join("")}`, encoding: "utf8", maxBuffer: 1 << 30 });
  if (got.status !== 0) throw new Error(`${name}: ${got.status} ${got.stderr}`);
  return got.stdout.split("\n");
};
const telling = build("said", said(library));

const move = (v: bigint, by: number) => (by >= 0 ? v << BigInt(by) : v >> BigInt(-by));
const abs = (v: bigint) => (v < 0n ? -v : v);
// an f64 in units of 2^-q
const inUnits = (bits: bigint, q: number): bigint => {
  const e = Number(bits >> 52n & 0x7ffn), m = bits & 0xfffffffffffffn | (e === 0 ? 0n : 1n << 52n);
  const v = move(m, Math.max(e, 1) - 1075 + q);
  return bits >> 63n === 1n ? -v : v;
};
const ratio = (a: bigint, b: bigint) => (b === 0n ? (a === 0n ? 0 : Infinity) : Number(a * 1000000n / b) / 1000000);

for (const name of NAMES.filter((one) => options.only === undefined || one === options.only)) {
  setSeed(options.seed);
  const given = options.file ? listed(readFileSync(options.file, "utf8")) : hard(name, false);
  const chosen = given.map(([x, y]): Case => [name === "pow" ? Math.abs(x) : x, y]);
  const seen = { A: 0, B: 0, C: 0 }, most = { A: 0, B: 0, C: 0 }, least = { B: 1 }, decided = [0, 0, 0];
  for (const [first, count] of [[1, options.file ? 0 : Number(options.count)], [2, options.file ? 0 : Number(options.count)], [3, options.file ? 0 : Number(options.slow)]] as const) {
    for (let from = -1; from < count; from = Math.max(from, 0) + (from < 0 ? 0 : 50000)) {
      if (from === -1 && first === 3 && chosen.length > 5000) chosen.length = 5000;
      const cases = from < 0 ? chosen : Array.from({ length: Math.min(50000, count - from) }, (_, i): Case => { const [x, y] = drawn(name, false, i); return [name === "pow" ? Math.abs(x) : x, y]; });
      const lines = run(telling, name, first, cases);
      let at = 0;
      for (const [x, y] of cases) {
        let exact: [bigint, number] | null = null, last = 0;
        for (; /^[ABC]/.test(lines[at]!); at++) {
          const [kind, ...rest] = lines[at]!.split(" ") as ["A" | "B" | "C", ...string[]];
          exact ??= unrounded(name, x, y, 256);
          const [v, k] = [abs(exact[0]), exact[1]];
          seen[kind]++;
          let found: number;
          if (kind === "A") {
            const near = BigInt(rest[0]!), q = 1400 - Number(near >> 52n & 0x7ffn), by = Number(BigInt.asIntN(12, BigInt(rest[3]!)));
            found = ratio(abs(move(v, k + q - by) - abs(inUnits(near, q) + inUnits(BigInt(rest[1]!), q))), inUnits(BigInt(rest[2]!), q));
            last = 0;
          } else if (kind === "B") {
            const [high, low, error, by] = rest.map(BigInt) as [bigint, bigint, bigint, bigint];
            found = ratio(move(v, k + 127 - Number(by) + 64) - ((high << 64n | low) << 64n), error << 64n);
            least.B = Math.min(least.B, found);
            last = 1;
          } else {
            const lost = Number(rest[0]), by = Number(rest[1]), words = rest.slice(2).map(BigInt), size = words.length;
            const whole = words.reduceRight((sum, word) => sum << 64n | word, 0n);
            const [fine, scale] = unrounded(name, x, y, size * 64 + 128);
            found = ratio(abs(move(abs(fine), scale + 64 * size - by - 1 + 64) - (whole << 64n)), 1n << BigInt(64 * lost + 64));
            last = 2;
          }
          most[kind] = Math.max(most[kind], found);
          if (found > 1 || found < 0) fail(`${name} ${x} ${y}: o passo ${kind} errou ${found} do limite: ${lines[at]!.slice(0, 200)}`);
        }
        const right = reference(name, x, y, false);
        if (BigInt(lines[at]!) !== right) fail(`${name} ${x} ${y}: ${lines[at]}, certo ${right}`);
        if (first === 1 && exact !== null) decided[last]!++;
        at++;
      }
    }
  }
  console.log(`${name}: medidos ${JSON.stringify(seen)}; maior razão entre o erro e o limite: primeiro passo ${most.A}, segundo de ${least.B} a ${most.B}, último ${most.C}; decididos por cada passo, na ordem normal: ${decided.join(", ")}`);

  // Without the bounds
  const blind = build("blind", library.replace(/(const own_(?:EXP|LOG|LINE|TURN)_ERROR\w*: f64 = )[^;]+;/g, "$10.0;") + caller);
  const reckless = build("reckless", swap(library, "return first === own_nearestBits(top, last, true, k, false) ? first : own_UNSURE;", "return first;") + caller);
  setSeed(options.seed);
  const cases = [...given.map(([x, y]): Case => [name === "pow" ? Math.abs(x) : x, y]), ...Array.from({ length: options.file ? 0 : 300000 }, (_, i): Case => { const [x, y] = drawn(name, false, i); return [name === "pow" ? Math.abs(x) : x, y]; })];
  const right = run(build("right", library + caller), name, 1, cases);
  const wrong = [run(blind, name, 1, cases), run(reckless, name, 2, cases)].map((lines) => cases.filter((_, i) => lines[i] !== right[i]).length);
  console.log(`${name}: sem o limite do primeiro passo, ${wrong[0]} de ${cases.length} errados; sem o do segundo, ${wrong[1]}`);
  if (wrong[0] === 0) fail(`${name}: tirar o limite do primeiro passo não mudou nada`);
}
rmSync(folder, { recursive: true, force: true });
console.log(`${failures} falhas`);
if (failures > 0) process.exitCode = 1;
