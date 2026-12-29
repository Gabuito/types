// Writes compiler/lib/tables.ty, the numbers that math.ty uses. Only with integers, from the series of ln 2, pi and the sine.
// Use: node compiler/math/tables.ts [--check]
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BITS = 1700n; // of the fraction, in every number here
const ONE = 1n << BITS;
const times = (a: bigint, b: bigint) => (a * b) >> BITS;
const lengthOf = (value: bigint) => BigInt((value < 0n ? -value : value).toString(2).length);

// The f64 nearest to value / 2^BITS. No number of these tables is halfway between two.
function nearest(value: bigint): number {
  if (value === 0n) return 0;
  const [size, drop] = [value < 0n ? -value : value, lengthOf(value) - 53n];
  if (drop <= 0n) throw new Error("um número pequeno demais");
  const kept = (size >> drop) + ((size >> (drop - 1n)) & 1n);
  return (value < 0n ? -1 : 1) * Number(kept) * 2 ** Number(drop - BITS);
}
// The multiple of 2^-place nearest to it, or the number of so many bits.
const onPlace = (value: bigint, place: bigint) => { const unit = 1n << (BITS - place); return ((value + unit / 2n) >> (BITS - place)) << (BITS - place); };
const onBits = (value: bigint, bits: bigint) => value === 0n ? 0n : onPlace(value, BITS - (lengthOf(value) - bits));
const word = (value: bigint, place: bigint) => BigInt.asUintN(64, value >> (BITS - place)); // the 64 bits that end at 2^-place

// Of 1/n: the series of the arctangent, or of its hyperbolic form.
function arctan(n: bigint, isHyperbolic: boolean): bigint {
  let [term, sum, sign] = [(ONE << 64n) / n, 0n, 1n];
  for (let k = 1n; term !== 0n; k += 2n) { sum += sign * (term / k); term /= n * n; if (!isHyperbolic) sign = -sign; }
  return sum >> 64n;
}
export const LN2 = 18n * arctan(26n, true) - 2n * arctan(4801n, true) + 8n * arctan(8749n, true);
export const PI = 16n * arctan(5n, false) - 4n * arctan(239n, false);
function root(value: bigint): bigint { // integer square root
  let guess = 1n << (lengthOf(value) / 2n + 1n);
  for (;;) { const next = (guess + value / guess) >> 1n; if (next >= guess) return guess; guess = next; }
}
function sine(angle: bigint): bigint {
  let [term, sum] = [angle, angle];
  for (let k = 1n; term !== 0n && term !== -1n; k += 2n) { term = -times(times(term, angle), angle) / ((k + 1n) * (k + 2n)); sum += term; }
  return sum;
}
// ln(p / q)
function logarithm(p: bigint, q: bigint): bigint {
  const [a, b] = [p - q, p + q];
  let [term, sum] = [((a < 0n ? -a : a) << (BITS + 64n)) / b, 0n];
  for (let k = 1n; term !== 0n; k += 2n) { sum += term / k; term = (term * a * a) / (b * b); }
  return ((a < 0n ? -1n : 1n) * 2n * sum) >> 64n;
}

const lines: string[] = [];
const words = (name: string, list: bigint[]) => lines.push(`const #${name}: readonly u64[] = [${list.join(", ")}];`);
const floats = (name: string, list: number[]) => lines.push(`const #${name}: readonly f64[] = [${list.map(show).join(", ")}];`);
const show = (value: number) => {
  let text = String(value);
  if (text.includes("e")) { // the form of `types format`
    const [, digits, exponent] = /^(.*)e([+-]\d+)$/.exec(text)!;
    text = `${digits!.includes(".") ? digits : `${digits}.0`}e${exponent}`;
  }
  return Number.isInteger(value) && !text.includes(".") ? `${text}.0` : text;
};
const float = (name: string, value: number, note = "") => lines.push(`const #${name}: f64 = ${show(value)};${note && ` // ${note}`}`);
const section = (text: string) => lines.push("", `// ${text}`);

// exp: a step is ln 2 / 128
const STEP = LN2 / 128n;
section("2^(j/128), from 1 to 2: as an f64 and what is missing in it, and in 128 bits, rounded down.");
const powers = Array.from({ length: 128 }, (_, j) => {
  let [value, base] = [ONE, 2n * ONE];
  for (let bit = 6; bit >= 0; bit--) { base = root(base << BITS); if ((j >> bit) & 1) value = times(value, base); }
  return value;
});
const exact = (value: number) => { // value * 2^BITS, which is an integer
  let [scale, whole] = [0n, value];
  while (!Number.isInteger(whole)) { whole *= 2; scale++; }
  return (BigInt(whole) << BITS) >> scale;
};
floats("POWER", powers.map(nearest));
floats("POWER_REST", powers.map((value) => nearest(value - exact(nearest(value)))));
words("POWER_HIGH", powers.map((value) => word(value, 63n)));
words("POWER_LOW", powers.map((value) => word(value, 127n)));
section("ln 2 / 128: in two parts, the first with 35 bits; the inverse; and its first 192 bits.");
const stepShort = onPlace(STEP, 42n);
float("STEP_A", nearest(stepShort));
float("STEP_B", nearest(STEP - stepShort));
float("STEPS", nearest((ONE * ONE) / STEP));
words("STEP", [word(STEP, 64n), word(STEP, 128n), word(STEP, 192n)]);
section("1/k!, with k from 2 to 32, in units of 2^-128, rounded down.");
let factorial = 1n;
const inverses = Array.from({ length: 31 }, (_, i) => { factorial *= BigInt(i + 2); return (1n << 128n) / factorial; });
words("INVERSE_HIGH", inverses.map((value) => value >> 64n));
words("INVERSE_LOW", inverses.map((value) => BigInt.asUintN(64, value)));

// log: 128 parts of the numbers from 0.6875 to 1.375, each with a c near to 1/z, and -ln c in two
section("log: c near to 1/z, with few bits, for z from 0.6875 to 1.375; and -ln c, in multiples of 2^-42 and the rest.");
const view = new DataView(new ArrayBuffer(8));
const fromBits = (bits: bigint) => { view.setBigUint64(0, bits); return view.getFloat64(0); };
export const closes: { from: number; to: number; c: number; p: bigint; q: bigint }[] = Array.from({ length: 128 }, (_, i) => {
  const start = 0x3fe6000000000000n + (BigInt(i) << 45n);
  const [from, to] = [fromBits(start), fromBits(start + (1n << 45n) - 1n)];
  const q = from < 1 ? 128 : 256;
  const p = from === 1 || to === 1 - 2 ** -53 ? q : Math.round((2 * q) / (from + to));
  return { from, to, c: p / q, p: BigInt(p), q: BigInt(q) };
});
const logarithms = closes.map(({ p, q }) => p === q ? 0n : -logarithm(p, q));
floats("CLOSE", closes.map(({ c }) => c));
floats("CLOSE_LOG", logarithms.map((value) => nearest(onPlace(value, 42n))));
floats("CLOSE_REST", logarithms.map((value) => nearest(value - onPlace(value, 42n))));
float("LN2_A", nearest(onPlace(LN2, 42n)));
float("LN2_B", nearest(LN2 - onPlace(LN2, 42n)));

// sin and cos: a turn has 256 parts
section("sin(pi j / 128), with j from 0 to 64: as an f64 and the rest, and with 27 bits and the rest.");
const sines = Array.from({ length: 65 }, (_, j) => j === 64 ? ONE : sine((PI * BigInt(j)) / 128n));
floats("SINE", sines.map(nearest));
floats("SINE_REST", sines.map((value) => nearest(value - exact(nearest(value)))));
floats("SINE_SHORT", sines.map((value) => nearest(onBits(value, 27n))));
floats("SINE_TAIL", sines.map((value) => nearest(value - onBits(value, 27n))));
section("pi / 128 in three parts, the first two with 29 bits or less, and the inverse.");
const PART = PI / 128n;
const partA = onBits(PART, 29n);
const partB = onBits(PART - partA, 29n);
float("PART_A", nearest(partA));
float("PART_B", nearest(partB));
float("PART_C", nearest(PART - partA - partB));
float("PARTS", nearest((ONE * ONE) / PART));
section("2 / pi, in 21 words of 64 bits, the first one just after the point; and pi / 2 in 128 bits, rounded down.");
const twoOverPi = (2n * ONE * ONE) / PI;
words("TWO_OVER_PI", Array.from({ length: 21 }, (_, i) => word(twoOverPi, 64n * BigInt(i + 1))));
words("HALF_PI", [word(PI / 2n, 63n), word(PI / 2n, 127n)]);

const file = join(import.meta.dirname, "../lib/tables.ty");
export const text = `// The numbers of math.ty. Written by compiler/math/tables.ts: do not change them here.\n${lines.join("\n")}\n`;
if (process.argv[1] === import.meta.filename) {
  if (!process.argv.includes("--check")) writeFileSync(file, text);
  else if (readFileSync(file, "utf8") !== text) { console.log("tables.ty não é o que tables.ts escreve"); process.exitCode = 1; }
}
