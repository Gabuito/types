// Compares with Node the text of f64 and the reading of numbers: values drawn by their bits, limit
// cases, long texts, exact midpoints between two f64, toFixed and integers.
// Usage: node compiler/test/numbers.ts [--seed N] [--count THOUSANDS] [--wine]
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "200" }, wine: { type: "boolean" }, work: { type: "string" } },
});
const folder = workFolder("numbers");
const launch = (command: string[], input = "") =>
  run(wine ? [...wine.prefix, wine.loader, ...command] : command, input, { timeoutMs: 120_000 });

function build(name: string, source: string): string {
  const binary = join(folder, name + exe);
  writeFileSync(join(folder, `${name}.ty`), source);
  const result = launch([compiler, "build", join(folder, `${name}.ty`), "-o", binary]);
  if (result.exit !== 0) throw new Error(result.stdout + result.stderr);
  return binary;
}

// Each line has a letter, which says the type, and the text.
const types = { d: "f64", a: "i8", b: "i16", c: "i32", l: "i64", A: "u8", B: "u16", C: "u32", L: "u64", S: "usize" };
const program = build("numbers", `
export function main(): 0 | 1 uses io.in, io.out {
  try {
    for (const line of (try readAll()).split("\\n")) {
      if (line === "") { continue; }
      const text = line.slice(1);
      switch (line[0]) {
        case "d":
          const x = parse<f64>(text);
          if (x === null) { print("null"); } else { print(\`\${x} \${bitsOf(x)}\`); }
          break;
        case "F":
          const at = text.indexOf(" ")!;
          print(parse<f64>(text.slice(at + 1))!.toFixed(parse<usize>(text.slice(0, at))!));
          break;
        ${Object.entries(types).slice(1).map(([letter, type]) => `case "${letter}": const ${letter}1 = parse<${type}>(text); if (${letter}1 === null) { print("null"); } else { print(${letter}1); } break;`).join("\n        ")}
        default:
          return 1;
      }
    }
    return 0;
  } catch (e) {
    switch (e.kind) { case "ReadFailed": return 1; }
  }
}
`);

let state = BigInt(options.seed) * 0x9e3779b97f4a7c15n & 0xffffffffffffffffn || 1n;
let [high, low] = [Number(state >> 32n) >>> 0, Number(state & 0xffffffffn) >>> 0];
function random32(): number { // xorshift128 with half of the state fixed at the start
  let t = high ^ (high << 11);
  t = (t ^ (t >>> 8)) >>> 0;
  high = low;
  low = (low ^ (low >>> 19) ^ t) >>> 0;
  return Math.imul(low + 0x6d2b79f5, 0x9e3779b1) >>> 0;
}
const random = (n: number) => Math.floor((random32() / 2 ** 32) * n);
const view = new DataView(new ArrayBuffer(8));
const fromBits = (upper: number, lower: number) => (view.setUint32(0, upper), view.setUint32(4, lower), view.getFloat64(0));
const bitsOf = (x: number) => (view.setFloat64(0, x), view.getBigUint64(0));

let failures = 0;
let total = 0;
function check(lines: string[], wanted: string[]) {
  const result = launch([program], lines.join("\n") + "\n");
  const actual = result.stdout.split("\n");
  total += lines.length;
  if (result.exit !== 0 || actual.length !== lines.length + 1 || actual.at(-1) !== "") {
    failures++;
    console.log(`FALHOU: o programa terminou com ${result.exit ?? result.failure}, ${actual.length - 1} linhas para ${lines.length} números ${result.stderr.slice(0, 200)}`);
  }
  for (let i = 0; i < lines.length; i++) {
    if (actual[i] === wanted[i]) continue;
    if (++failures <= 10) console.log(`FALHOU ${lines[i]!.slice(0, 100)}\n  esperado: ${wanted[i]}\n  obtido:   ${actual[i]}`);
  }
}
const same = (x: number) => (Object.is(x, -0) ? `0 ${bitsOf(x)}` : `${x} ${bitsOf(x)}`);
// What Types accepts as f64; the rest has to give null.
function read(text: string): string {
  if (!/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(text)) return "null";
  const x = Number(text);
  return Number.isFinite(x) ? same(x) : "null";
}

// ---------------------------------------------------------------- limit cases

const edges = [0, -0, 1, -1, 0.1, 0.3, 0.1 + 0.2, 1 / 3, 5e-324, 2.2250738585072014e-308, 2.225073858507201e-308,
  1.7976931348623157e308, 1e21, 1e20, 999999999999999900000, 1e-6, 1e-7, 123456789012345680000, 1.5e300, 4.35, 9007199254740993, 2 ** 53, 2 ** 63, 2 ** 64, 1e22, 1e23,
  4.503599627370497e15, 5e-7, 1.2e-7, 0.000001234, 100, 1000000, 12345.678];
for (let e = -1074; e <= 1023; e++) edges.push(2 ** e, 2 ** e * (1 + 2 ** -52), 2 ** e * (2 - 2 ** -52));
for (let e = -323; e <= 308; e++) edges.push(Number(`1e${e}`), Number(`9e${e}`), Number(`9.999999999999999e${e}`));
const finite = edges.filter(Number.isFinite);
check(finite.flatMap((x) => [`d${Object.is(x, -0) ? "-0" : x}`, `d${-x}`]), finite.flatMap((x) => [same(x), same(Object.is(-x, -0) ? 0 : -x)]));

const strange = ["", " 1", "1 ", "+1", ".5", "5.", "-", "-.5", "1e", "1e+", "1e-", "e5", "1.e5", "0x10", "NaN", "Infinity", "-Infinity", "1_000", "1,5", "--1",
  "1e400", "-1e400", "1.7976931348623157e308", "1.7976931348623158e308", "1.7976931348623159e308", "179769313486231580793728971405303415079934132710037826936173778980444968292764750946649017977587207096330286416692887910946555547851940402630657488671505820681908902000708383676273854845817711531764475730270069855571366959622842914819860834936475292719074168444365510704342711559699508093042880", "1e-400", "-1e-400", "1e999999999999999999999", "1e-999999999999999999999", "0e999999999999999999999", "0.000e500", "00012.500", "1E5", "1e05", "1e+05", "-0", "-0.0", "0.0",
  "2.4703282292062327e-324", "2.4703282292062328e-324", "2.47032822920623272088284396434110686182e-324", "4.9e-324", "3e-324", "2e-324", "123456789012345678901234567890", "0." + "0".repeat(400) + "1", "1" + "0".repeat(308), "1" + "0".repeat(309), "1" + "0".repeat(400) + "e-400", "9".repeat(900), "0." + "9".repeat(900), "9".repeat(900) + "e-900"];
check(strange.filter((text) => text !== "").map((text) => `d${text}`), strange.filter((text) => text !== "").map(read));

const integers: string[] = [];
for (const bits of [8n, 16n, 32n, 64n]) for (const base of [1n << (bits - 1n), 1n << bits, 0n]) for (let d = -2n; d <= 2n; d++) integers.push(`${base + d}`, `${-base + d}`);
integers.push("", "+1", "-", " 1", "1 ", "007", "-007", "1.0", "1e3", "-0", "99999999999999999999", "18446744073709551620", "184467440737095516150", "a", "1a", "0000000000000000000000000000001");
const limits: Record<string, [bigint, bigint]> = {};
for (const [letter, bits] of [["a", 8n], ["b", 16n], ["c", 32n], ["l", 64n]] as const) limits[letter] = [-(1n << (bits - 1n)), (1n << (bits - 1n)) - 1n];
for (const [letter, bits] of [["A", 8n], ["B", 16n], ["C", 32n], ["L", 64n], ["S", 64n]] as const) limits[letter] = [0n, (1n << bits) - 1n];
for (const [letter, [least, most]] of Object.entries(limits)) {
  check(integers.map((text) => letter + text), integers.map((text) => {
    if (!/^-?\d+$/.test(text)) return "null";
    const value = BigInt(text);
    return value < least || value > most ? "null" : `${value}`;
  }));
}

const fixed: [number, number][] = [];
for (const x of [0, 0.5, 1.5, 2.5, 1.005, 1.45, 8.345, 0.000001, 1e-10, 123.456, 1e20, 999999999999999900000, 1e21, 1.5e25, 0.05, 0.95, 9.995, 99.99, 5e-324, 1.7976931348623157e308, 2 ** 70 / 3, 1 / 3, -0.0000001, -1.5, -2.345, 4503599627370497.5, 9007199254740991, 123456789.12345678])
  for (const n of [0, 1, 2, 3, 6, 9, 15, 17, 18, 19, 20, 21, 40, 100]) fixed.push([n, x]);
for (let i = 0; i < 20_000; i++) {
  const x = i % 2 ? (random32() - 2 ** 31) / 10 ** random(12) : fromBits((random(120) + 960) * 2 ** 20 + random(2 ** 20), random32());
  fixed.push([random(5) ? random(12) : random(101), x]);
}
check(fixed.map(([n, x]) => `F${n} ${x}`), fixed.map(([n, x]) => x.toFixed(n)));

// ---------------------------------------------------------------- sorteio

// The exact point between an f64 and the next one, in decimal, and its neighbours.
function halfWay(x: number): string[] {
  const bits = bitsOf(x);
  const exponent = Number(bits >> 52n);
  const c = exponent === 0 ? bits : (bits & 0xfffffffffffffn) | 0x10000000000000n;
  const power = Math.max(exponent, 1) - 1076;
  const middle = 2n * c + 1n;
  if (power >= 0) return [`${middle << BigInt(power)}`, `${(middle << BigInt(power)) + 1n}`, `${(middle << BigInt(power)) - 1n}`];
  const digits = `${middle * 5n ** BigInt(-power)}`; // vezes 10^power
  return [`${digits}e${power}`, `${digits}1e${power - 1}`, `${digits.slice(0, -1)}4e${power}`];
}
const texts: string[] = [];
for (let i = 0; i < 1000; i++) texts.push(...halfWay(fromBits(random(0x7ff00000), random32())));
for (let i = 0; i < 300; i++) texts.push(...halfWay(fromBits(random(0x00200000), random32())));
// With up to 19 digits, as close as possible to that point: the fast reading has to know which side it is on.
for (let i = 0; i < 20_000; i++) {
  const [text] = halfWay(fromBits(random(0x7ff00000), random32()));
  const [digits, power = "0"] = text!.split("e");
  const kept = 17 + random(3);
  const cut = BigInt(digits!.slice(0, kept));
  const exponent = Number(power) + Math.max(digits!.length - kept, 0);
  texts.push(`${cut}e${exponent}`, `${cut + 1n}e${exponent}`);
}
// With the value around each power of two.
for (let bit = 0n; bit <= 64n; bit++)
  for (let d = -3n; d <= 3n; d++) for (const power of [-292, -100, -23, 0, 1, 23, 55, 56, 200]) if ((1n << bit) + d > 0n) texts.push(`${(1n << bit) + d}e${power}`);
// Exactly at that point, with a power of ten that fits whole in the table: the even one wins.
for (let power = 1; power <= 23; power++) {
  const five = 5n ** BigInt(power);
  for (let i = 0; i < 200; i++) {
    const odd = ((1n << 53n) + (BigInt(random32()) << 21n) + BigInt(random32() >>> 11)) / five | 1n; // times five, has 54 bits
    for (let value = odd; value < 10n ** 19n; value *= 2n) texts.push(`${value}e${power}`);
  }
}
for (let i = 0; i < 100_000; i++) {
  const digits = Array.from({ length: 1 + random(30) }, () => random(10)).join("");
  const point = random(digits.length);
  texts.push(`${point ? `${digits.slice(0, point)}.${digits.slice(point)}` : digits}${random(3) ? `e${random(700) - 350}` : ""}`);
}
check(texts.map((text) => `d${text}`), texts.map(read));

for (let done = 0; done < Number(options.count); done += 200) {
  const lines: string[] = [];
  const wanted: string[] = [];
  while (lines.length < 200_000) {
    const x = fromBits(random32(), random32());
    if (!Number.isFinite(x)) continue;
    const text = String(x);
    lines.push(`d${text}`);
    wanted.push(`${text} ${bitsOf(x)}`);
  }
  check(lines, wanted);
}

rmSync(folder, { recursive: true });
console.log(`${total} números, ${failures} falhas`);
process.exit(failures ? 1 : 0);
