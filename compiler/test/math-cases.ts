// The program and the cases of math.ts and math-bounds.ts.
import { bitsOf, fromBits, type Name } from "./math-reference.ts";

export type Case = readonly [x: number, y: number];

// Reads the function, the type (0 f64, 1 f32), the first step and the count, and then x and y of each case, as the bits of f64.
// Writes the bits of each result, also as f64, and at the end how many each step decided. Without cases, does the fixed list.
export const program = `
const UNSURE: u64 = 0xffffffffffffffff;
interface Work { decided: u64[]; }
function line(): u64 {
  try { return parse<u64>((try readLine()) ?? "") ?? 0; } catch (e) { switch (e.kind) { case "ReadFailed": return 0; } }
}
function next(ref w: Work, first: u64, fn: u64, x: f64, y: f64, single: boolean): u64 {
  const bits = bitsOf(x);
  const e = bits >> 52 & 0x7ff;
  const m = bits & 0xfffffffffffff | 0x10000000000000;
  let found = UNSURE;
  if (fn === 0) {
    if (e >= 969 && x < 710.0 && x > -746.0) {
      found = first === 2 && !single ? #expSecond(x) : UNSURE;
      w.decided[found === UNSURE ? 2 : 1]++;
      return found === UNSURE ? #expLast(x, single) : found;
    }
  } else if (fn === 1) {
    if (bits !== 0 && bits < 0x7ff0000000000000 && x !== 1.0) {
      const x1 = #partsOf(x);
      const l = #lineOf(x1);
      found = first === 2 && !single ? #logSecond(x1.m, x1.p, l) : UNSURE;
      w.decided[found === UNSURE ? 2 : 1]++;
      return found === UNSURE ? #logLast(x1.m, x1.p, l, single) : found;
    }
  } else if (fn < 4) {
    if (e >= 996 && e < 0x7ff) {
      found = first === 2 && !single ? #turnSecond(m, i64(e) - 1075, fn - 2) : UNSURE;
      w.decided[found === UNSURE ? 2 : 1]++;
      found = found === UNSURE ? #turnLast(m, i64(e) - 1075, fn - 2, single) : found;
      return fn === 3 ? found : found ^ bits & 0x8000000000000000;
    }
  } else if (x > 0.0 && x !== 1.0 && e < 0x7ff && y !== 0.0 && Math.abs(y) < 1.0e300) {
    const x1 = #partsOf(x);
    const l = #lineOf(x1);
    const main = y * l.near;
    const ye = i64(bitsOf(y) >> 52 & 0x7ff) - 1075;
    const ym = bitsOf(y) & 0xfffffffffffff | 0x10000000000000;
    if (ye >= -1074 && main < 710.0 && main > -746.0 && Math.abs(main) > 1.0e-18 && #powExact(x1.m, x1.p, ym, ye, y > 0.0, single) === UNSURE) {
      found = first === 2 && !single ? #powSecond(x1.m, x1.p, ym, ye, y > 0.0, l) : UNSURE;
      w.decided[found === UNSURE ? 2 : 1]++;
      return found === UNSURE ? #powLast(x1.m, x1.p, ym, ye, y > 0.0, l, single) : found;
    }
  }
  w.decided[0]++;
  return whole(fn, x, y, single);
}
function whole(fn: u64, x: f64, y: f64, single: boolean): u64 {
  if (single) {
    const a = f32(x);
    const r = fn === 0 ? Math.exp(a) : fn === 1 ? Math.log(a) : fn === 2 ? Math.sin(a) : fn === 3 ? Math.cos(a) : Math.pow(a, f32(y));
    return r !== r ? (bitsOf(r) === 0xffc00000 ? 0xfff8000000000000 : 1) : bitsOf(f64(r));
  }
  return bitsOf(fn === 0 ? Math.exp(x) : fn === 1 ? Math.log(x) : fn === 2 ? Math.sin(x) : fn === 3 ? Math.cos(x) : Math.pow(x, y));
}
function draw(ref s: u64): u64 { s = s ^ s << 13; s = s ^ s >> 7; s = s ^ s << 17; return s; }
function fixedList(fn: u64, single: boolean): u64 {
  let s: u64 = 0x9e3779b97f4a7c15;
  let sum: u64 = 0;
  for (let i: u64 = 0; i < 1000000; i++) {
    const bits = draw(ref s);
    const part = f64(draw(ref s) >> 11) / 9007199254740992.0;
    let x: f64 = #fromBits(bits);
    let y: f64 = #fromBits(draw(ref s));
    if (i % 10 !== 0) {
      if (fn === 0) { x = part * 1456.0 - 746.0; }
      if (fn === 1) { x = 0.5 + part * 1.5; }
      if (fn === 2 || fn === 3) { x = part * 2000.0 - 1000.0; }
      if (fn === 4) { x = Math.exp(part * 100.0 - 50.0); y = f64(bits >> 44) / 65536.0 - 8.0; }
      if (single && fn === 0) { x = part * 193.0 - 104.0; }
    }
    sum = wrap<u64>((sum ^ whole(fn, x, y, single)) * 0x9e3779b97f4a7c15 + 1);
  }
  return sum;
}
export function main(): void uses io.in, io.out {
  const w: Work = { decided: [0, 0, 0] };
  const fn = line();
  const single = line() === 1;
  const first = line();
  const count = line();
  if (count === 0) { print(fixedList(fn, single)); return; }
  for (let i: u64 = 0; i < count; i++) {
    const x: f64 = #fromBits(line());
    const y: f64 = #fromBits(line());
    const found = first === 1 ? whole(fn, x, y, single) : next(ref w, first, fn, x, y, single);
    print(single && x === x ? bitsOf(f64(f32(#fromBits(found)))) : found);
  }
  print(\`\${w.decided[0]} \${w.decided[1]} \${w.decided[2]}\`);
}
`;

// Each row of the table of the specification, also with the numbers beside it.
const E = [0, 5e-324, 2.2250738585072014e-308, 1.1754943508222875e-38, 1.401298464324817e-45, 2 ** -54, 2 ** -27, 0.5, 1 - 2 ** -53, 1 - 2 ** -24, 1, 1 + 2 ** -52, 1 + 2 ** -23, 1.5, 2, 3, 4, 10, 63, 64, 1023, 1024, 1074, 1075, 2 ** 31, 2 ** 52 + 1, 2 ** 53 - 1, 2 ** 53, 2 ** 53 + 2, 16777215, 16777217, 1e22, 2 ** 1023, 3.4028234663852886e38, Number.MAX_VALUE, Infinity, NaN];
const special = [...E, ...E.map((x) => -x)];
const beside = (x: number): number[] => [-2n, -1n, 0n, 1n, 2n].map((d) => fromBits(bitsOf(x) + d));
// The arguments whose result comes closest to the midpoint of two numbers: tables 4, 5, 8 and 10 of V. Lefèvre and
// J.-M. Muller, "Worst Cases for Correct Rounding of the Elementary Functions in Double Precision", 2001.
const published: Record<Name, readonly (readonly [digits: string, e: number])[]> = {
  exp: [
    ["-1.1110110100110001100011101111101101100010011111101010", -27], ["-1.0100000000000000000000000000000000000000000000110010", -46],
    ["-1.0000000000000000000000000000000000000000000000000001", -51], ["1.1111111111111111111111111111111111111111111111111111", -53],
    ["1.1111111111111111111111111111111111111111111110000000", -46], ["1.0001111111111111111111111111111111111111111110101111", -45],
    ["1.1000001111010100101111001101111010111011001111110100", 2],
  ],
  log: [
    ["1.1110101001110001110110000101110011101110000000100000", -509], ["1.1001010001110110111000110000010011001101011111000111", -384],
    ["1.0010011011101001110001001101001100100111100101100000", -232], ["1.0110000100111001010101011101110010000000001011111000", -35],
    ["1.0110001010101000100001100001001101100010100110110110", 678],
  ],
  sin: [
    ["1.1110000000000000000000000000000000000000000111000010", -20], ["1.0101100110001011101011101001111001100011001011110110", -7],
    ["1.1111111001110110011101110011100111010000111101101101", -2], ["1.1001001000011111101101010100010001000010110100011000", 0],
    ["1.0110011101010110011101000101011101110000101001010001", 1],
  ],
  cos: [
    ["1.1000000000000000000000000000000000000000000000001001", -23], ["1.1000000000000000000000000000000000000000000000100100", -22],
    ["1.0010000000000000000000000000000000000000111100110000", -18], ["1.0000011010110101000001010101010100001110011010110010", -9],
    ["1.1001011111001100110100111101001011000100001110001111", -6], ["1.0110101110001010011000100111001111010111110000100001", 0],
  ],
  pow: [], // the published list, pow.wc, of CORE-MATH, runs whole separately, with --file: the cases of hard() are built here
};
const read = ([digits, e]: readonly [string, number]) => (digits.startsWith("-") ? -1 : 1) * parseInt(digits.replace(/[-.]/g, ""), 2) * 2 ** -52 * 2 ** e;

export function hard(name: Name, single: boolean): Case[] {
  const cases: Case[] = [];
  if (name !== "pow") {
    const list = published[name].map(read);
    // the limits of infinity, of the subnormals and of zero, and where the code changes path
    if (name === "exp") list.push(709.782712893384, 709, 710, -708, -708.3964185322641, -744.4400719213812, -745.1332191019411, -746, 88.72283905206835, -87.33654475055310, -103.27892990343185, -103.97207708399179);
    if (name === "log") list.push(0.6875, 1.375, 0.99, 1.01);
    if (name === "sin" || name === "cos") {
      for (let i = 1; i <= 40; i++) list.push(i * Math.PI / 2, i * Math.PI / 128);
      for (const i of [1e5, 262144, 1e6, 1e9, 2 ** 40, 1e15, 1e22, 1e100, 1e300]) list.push(i, Math.round(i) * Math.PI / 2);
      // very close to a multiple of π/2: at 2^-60
      list.push(6381956970095103 * 2 ** 797);
    }
    for (const x of list) for (const near of beside(x)) cases.push([near, 0], [-near, 0]);
    for (const x of special) cases.push([x, 0]);
  } else {
    for (const x of special) for (const y of special) cases.push([x, y]);
    // exact results, and at the midpoint of two numbers, also among the subnormals
    for (let x = 2; x < 60; x++) for (let y = 2; y < 42; y++) cases.push([x, y], [-x, y], [x, -y], [x * x, y / 2], [x ** 4, y / 4], [x / 16, y]);
    for (let y = 1000; y < 1080; y++) cases.push([2, -y], [2, y], [0.5, y], [4, -y / 2], [4, y / 2], [3, y / 2], [3, -y / 2]);
    for (let y = 120; y < 155; y++) cases.push([2, -y], [2, y], [0.5, y], [4, -y / 2], [16, y / 4]);
    for (let m = 1; m < 200; m += 2) for (let e = 520; e < 545; e++) cases.push([m * 2 ** -e, 2], [m * m * 2 ** (-2 * e + 20), 0.5]);
    for (let m = 1; m < 200; m += 2) for (let e = 66; e < 78; e++) cases.push([m * 2 ** -e, 2]);
    for (let i = 0; i < 53; i++) for (const y of [2, 3, 0.5, 1.5, -1, 2 ** 20, 2 ** (i + 3)]) cases.push([1 + 2 ** (i - 52), y], [1 - 2 ** (i - 53), y]); // quase exatos
    for (let m = 0x10000001; m < 0x10000001 + 400; m += 2) cases.push([m, 2]); // 57 digits: half of an f64 is not one
    for (let m = 94906267; m < 94906267 + 400; m += 2) cases.push([m, 2]); // 54 digits: at the midpoint of two f64
    for (let m = 5793; m < 5793 + 400; m += 2) cases.push([m, 2]); // 25 digits: at the midpoint of two f32
  }
  return single ? cases.map(([x, y]) => [Math.fround(x), Math.fround(y)]) : cases;
}

let state = 1n;
export const setState = (now: bigint) => { state = now & (1n << 64n) - 1n | 1n; };
export const setSeed = (seed: string) => setState((BigInt(seed) + 1n) * 0x9e3779b97f4a7c15n);
export const draw = () => { state ^= state << 13n & (1n << 64n) - 1n; state ^= state >> 7n; state ^= state << 17n & (1n << 64n) - 1n; return state; };
export const part = () => Number(draw() >> 11n) / 2 ** 53;
const single32 = new DataView(new ArrayBuffer(4));
const byBits = (single: boolean) => { if (!single) return fromBits(draw()); single32.setUint32(0, Number(draw() >> 32n)); return single32.getFloat32(0); };
// A file with one case per line, in hexadecimal as in C: `0x1.8p+1,-0x1p-3`, or just `x`. What comes after # does not count.
export function listed(text: string): Case[] {
  const read = (one: string): number => {
    const found = /^([+-]?)0x([0-9a-f]*)\.?([0-9a-f]*)(?:p([+-]?\d+))?$/i.exec(one.trim());
    if (found === null) {
      if (!/^[+-]?(\d+(\.\d*)?(e[+-]?\d+)?|inf|s?nan)$/i.test(one.trim())) throw new Error(`não é um número: ${one}`);
      return Number(one.replace(/inf/i, "Infinity").replace(/s?nan/i, "NaN"));
    }
    let whole = BigInt(`0x${found[2]}${found[3]}`), e = Number(found[4] ?? 0) - 4 * found[3]!.length;
    while (whole !== 0n && (whole & 1n) === 0n) { whole >>= 1n; e++; }
    if (whole >> 53n !== 0n) throw new Error(`não cabe em um f64: ${one}`);
    // in two parts, because 2 ** e may not fit
    const value = Number(whole) * 2 ** Math.trunc(e / 2) * 2 ** (e - Math.trunc(e / 2));
    return found[1] === "-" ? -value : value;
  };
  return text.split("\n").map((line) => line.replace(/#.*/, "").trim()).filter((line) => line !== "")
    .map((line) => { const parts = line.split(/[,\s]+/); return [read(parts[0]!), parts[1] === undefined ? 0 : read(parts[1])] as const; });
}

export type Kind = "bits" | "useful";
export function drawn(name: Name, single: boolean, i: number, kind?: Kind): Case {
  if (kind === undefined ? i % 10 === 0 : kind === "bits") return [byBits(single), byBits(single)];
  const to = single ? Math.fround : (x: number) => x;
  if (name === "exp") return [to(single ? part() * 193 - 104 : part() * 1456 - 746), 0];
  if (name === "log") return [to(0.5 + part() * 1.5), 0];
  if (name !== "pow") return [to(part() * 2000 - 1000), 0];
  for (;;) { // any x, and y where the result is not zero, nor one, nor infinity
    let x = Math.abs(byBits(single));
    if (i % 3 === 0) x = to(2 ** (part() * 20 - 10));
    const log = Math.log(x);
    if (!Number.isFinite(log) || log === 0) continue;
    let y = to((single ? part() * 192 - 103.5 : part() * 1454 - 744.5) / log);
    if (i % 3 === 0) { y = Math.round(y); if (y === 0) continue; x = -x; }
    const result = to(x ** y);
    if (Number.isFinite(result) && result !== 0 && Math.abs(result) !== 1) return [x, y];
  }
}
