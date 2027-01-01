// The right result of exp, log, sin, cos and pow, with integers of whatever size is needed. It has nothing in common with
// compiler/lib/math.ty: neither the arithmetic nor the tables. A number is a BigInt in units of 2^-p; the computation is
// redone with twice p while its error can change the rounding. Only an exact result, or one at the midpoint of two numbers,
// is never decided: with 4,000 equal digits, it is taken as exact.
const view = new DataView(new ArrayBuffer(8));
export const bitsOf = (x: number): bigint => { view.setFloat64(0, x); return view.getBigUint64(0); };
export const fromBits = (bits: bigint): number => { view.setBigUint64(0, bits); return view.getFloat64(0); };
export const NAMES = ["exp", "log", "sin", "cos", "pow"] as const;
export type Name = (typeof NAMES)[number];

const SLACK = 40n; // the error of each result is much smaller than 2^40 units
const LAST = 4096;

// |x| = m * 2^e, with m odd
function parts(x: number): [m: bigint, e: number] {
  const bits = bitsOf(x), field = Number(bits >> 52n & 0x7ffn), rest = bits & 0xfffffffffffffn;
  let m = field === 0 ? rest : rest | 1n << 52n, e = Math.max(field, 1) - 1075;
  while ((m & 1n) === 0n) { m >>= 1n; e++; }
  return [m, e];
}
const shifted = (v: bigint, by: number) => (by >= 0 ? v << BigInt(by) : v >> BigInt(-by));
const near = (v: bigint, by: bigint) => (v + (1n << by - 1n)) >> by;
const lengthOf = (v: bigint) => { const hex = v.toString(16); return hex.length * 4 - Math.clz32(parseInt(hex[0]!, 16)) + 28; };

const cache = new Map<string, bigint>();
const kept = (name: string, p: number, make: () => bigint) => {
  const key = `${name} ${p}`;
  let found = cache.get(key);
  if (found === undefined) cache.set(key, found = make());
  return found;
};
// the sum of ±1/((2i+1) n^(2i+1))
function inverse(n: bigint, p: number, alternate: boolean): bigint {
  let term = (1n << BigInt(p)) / n, sum = 0n;
  for (let i = 1n; term !== 0n; i += 2n) { sum += (alternate && i % 4n === 3n ? -term : term) / i; term /= n * n; }
  return sum;
}
const pi = (p: number) => kept("pi", p, () => 4n * (12n * inverse(18n, p, true) + 8n * inverse(57n, p, true) - 5n * inverse(239n, p, true)));
const ln2 = (p: number) => kept("ln2", p, () => 14n * inverse(31n, p, false) + 10n * inverse(49n, p, false) + 6n * inverse(161n, p, false));

// e^y, with y in units of 2^-p: the result is v * 2^(k-p), with v between 0.7 and 1.5
function power(y: bigint, p: number): [v: bigint, k: number] {
  const P = BigInt(p), one = 1n << P, l = ln2(p);
  let k = y / l;
  if ((y - k * l) * 2n > l) k++;
  if ((y - k * l) * -2n > l) k--;
  const r = y - k * l;
  let v = one, term = one;
  for (let i = 1n; ; i++) {
    term = near(term * r, P + 6n) / i; // r / 2^6
    if (term === 0n || term === -1n) break;
    v += term;
  }
  for (let i = 0; i < 6; i++) v = v * v >> P;
  return [v, Number(k)];
}
// log(x), in units of 2^-p, with p - 100 right digits or more
function logarithm(x: number, p: number): bigint {
  const P = BigInt(p), one = 1n << P, [m, e] = parts(x), n = lengthOf(m);
  // x = m / 2^(n-1) * 2^k, between 0.7 and 1.42; log(z) = 2 atanh((z-1)/(z+1)), with roots first so that the series is short
  let k = e + n - 1, z = shifted(m, p - n + 1);
  if (z * 10n > one * 14n) { z = shifted(m, p - n); k++; }
  if (k === 0 && (z - one) * (z - one) < one) return z - one; // only at the start of the precision, which doubles
  const close = z > one * 63n / 64n && z < one * 65n / 64n;
  let turns = 0n;
  if (!close) for (; turns < 6n; turns++) z = root(z << P);
  const t = ((z - one) << P) / (z + one), t2 = t * t >> P;
  let sum = 0n;
  for (let term = t, i = 1n; term !== 0n && term !== -1n; i += 2n) { sum += term / i; term = term * t2 >> P; }
  return (sum << 1n + turns) + BigInt(k) * ln2(p);
}
function root(v: bigint): bigint {
  let x = 1n << BigInt((lengthOf(v) + 1) >> 1);
  for (;;) { const next = (x + v / x) >> 1n; if (next >= x) return x; x = next; }
}
// sin or cos, in units of 2^-p
function turn(x: number, p: number, quarter: bigint): bigint {
  const [m, e] = parts(x), more = Math.max(e + 60, 0), P = BigInt(p), one = 1n << P;
  const wide = shifted(m, e + p + more), half = pi(p + more) >> 1n; // in units of 2^-(p+more), exact if e + p + more >= 0
  let n = wide / half;
  let r = (wide - n * half) >> BigInt(more);
  n += quarter;
  const r2 = r * r >> P, isCosine = (n & 1n) === 1n;
  let sum = isCosine ? one : r;
  for (let term = sum, i = isCosine ? 1n : 2n; ; i += 2n) {
    term = -(term * r2 >> P) / (i * (i + 1n));
    if (term === 0n) break;
    sum += term;
  }
  return (n & 2n) === 0n ? sum : -sum;
}

// v * 2^k, with an error smaller than 2^SLACK units of v, to nearest. null: there is no way to know
function rounded(v: bigint, k: number, single: boolean, exact: boolean): bigint | null {
  const sign = v < 0n, a = sign ? -v : v, n = lengthOf(a), width = single ? 24 : 53, least = single ? -149 : -1074;
  if (n < Number(SLACK) + width + 8 && !exact) return null;
  const last = Math.max(n + k - width, least), drop = last - k; // the result is a multiple of 2^last
  let q: bigint;
  if (drop <= 0) q = a << BigInt(-drop);
  else {
    const D = BigInt(drop), half = 1n << D - 1n, rest = a & (1n << D) - 1n, wide = 1n << SLACK;
    q = a >> D;
    const gap = rest > half ? rest - half : half - rest;
    if (gap <= wide) {
      if (!exact) return null;
      if ((q & 1n) === 1n) q++;
    } else if (rest > half) q++;
  }
  const top = single ? 128 : 1024;
  const infinite = q !== 0n && lengthOf(q) + last > top;
  // q has up to 53 digits: the computation with the exponent is exact, in two parts so as not to go past the limits
  const value = infinite ? Infinity : Number(q) * 2 ** Math.max(last, -1000) * 2 ** Math.min(last + 1000, 0);
  return bitsOf(sign ? -value : value);
}

const NAN = 0x7ff8000000000000n | 1n << 63n;
// The bits of the f64 with the result; for f32, those of the f64 equal to it. x and y have to be of the type.
export function reference(name: Name, x: number, y: number, single: boolean): bigint {
  if (name === "pow") {
    if (y === 0) return bitsOf(1);
    const js = x ** y; // for what is not a common number, the specification is JavaScript
    if (Number.isNaN(js)) return NAN;
    if (!Number.isFinite(x) || !Number.isFinite(y) || x === 0 || Math.abs(x) === 1) return bitsOf(js);
  } else {
    if (Number.isNaN(x) || (!Number.isFinite(x) && (name === "sin" || name === "cos")) || (name === "log" && x < 0)) return NAN;
    if (name === "exp" && !Number.isFinite(x)) return bitsOf(x < 0 ? 0 : x);
    if (name === "log" && x === 0) return bitsOf(-Infinity);
    if (x === Infinity || (name === "log" && x === 1) || (name === "sin" && x === 0)) return bitsOf(name === "log" && x === 1 ? 0 : x);
    if (x === 0) return bitsOf(1);
  }
  // Far from the limits, only to avoid huge computations: the result goes past the largest number, or below half the smallest.
  const size = name === "exp" ? x : name === "pow" ? y * Math.log(Math.abs(x)) : 0;
  const negative = name === "pow" && x < 0 && Math.abs(y) < 2 ** 53 && Math.abs(y % 2) === 1;
  if (size > 800) return bitsOf(negative ? -Infinity : Infinity);
  if (size < -800) return bitsOf(negative ? -0 : 0);
  for (let p = 256; ; p *= 2) {
    const exact = p >= LAST, [v, k] = unrounded(name, x, y, p), found = rounded(negative ? -v : v, k, single, exact);
    if (found !== null) return found;
    if (exact) throw new Error(`não decide ${name} ${x} ${y}`);
  }
}

// The exact result is v * 2^k, with an error smaller than 2^SLACK units of v and p digits or more. In pow, x is positive.
export function unrounded(name: Name, x: number, y: number, p: number): [v: bigint, k: number] {
  if (name === "log" || name === "sin" || name === "cos") {
    // A small argument needs more digits after the point.
    const [m, e] = parts(x), q = p + (name === "log" ? 64 : Math.max(-(e + lengthOf(m)), 0) * 3);
    if (name === "log") return [logarithm(x, q), -q];
    const v = turn(x, q, name === "cos" ? 1n : 0n);
    return [name === "sin" && x < 0 ? -v : v, -q];
  }
  const base = name === "exp" ? x : y, [m, e] = parts(base), extra = Math.abs(e + lengthOf(m));
  if (extra > 1100) throw new Error("fora do alcance");
  const q = p + extra + 64, wide = shifted(name === "exp" ? m << BigInt(q) : m * logarithm(Math.abs(x), q), e);
  const [v, k] = power(base < 0 ? -wide : wide, q);
  return [v >> BigInt(q - p), k - p]; // the error grows with y: the extra digits leave
}
