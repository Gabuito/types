// Compares f32 with clang's float: each operation, comparison and conversion, and writing and reading
// as text, in values drawn by their bits and close to the limits. Both programs draw the
// same values and give a digest per block; if one differs, both show the values of the block.
// Usage: node compiler/test/floats.ts [--seed N] [--count THOUSANDS] [--wine]
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "1000" }, wine: { type: "boolean" }, work: { type: "string" } },
});
const folder = workFolder("floats");
const launch = (command: string[]) => run(wine ? [...wine.prefix, wine.loader, ...command] : command, "", { timeoutMs: 600_000 });

// The exact text of n * 2^-150, the midpoint of two subnormals if n is odd, and those of numbers right beside it.
const small = Array.from({ length: 200 }, (_, i) => (BigInt(i < 100 ? i : i * i * 419) * 2n + 1n) * 5n ** 150n).flatMap((digits) =>
  [`${digits}e-150`, `${digits}1e-151`, `${digits - 1n}9e-151`]);

// [name, in Types, in C]: x and y are f32, d is f64, u and i are random 64-bit integers.
const both = (name: string, types: string, c = types): [string, string, string] => [name, `same(${types})`, `same(${c})`];
const yes = (name: string, op: string, c = op): [string, string, string] => [name, `x ${op} y ? 1 : 0`, `x ${c} y ? 1 : 0`];
const within = (type: string, low: string, high: string): [string, string, string] =>
  [`${type}(f32)`, `x > ${low} && x < ${high} ? wrap<u64>(i64(${type}(x))) : 0`, `x > (float)${low} && x < (float)${high} ? (u64)(i64)(${type})x : 0`];
const whole = (type: string, from: string): [string, string, string] =>
  [`f32(${type})`, `same(f32(wrap<${type}>(${from})))`, `same((float)(${type})(${from}))`];
const operations: [string, string, string][] = [
  both("+", "x + y"), both("-", "x - y"), both("*", "x * y"), both("/", "x / y"), both("troca de sinal", "-x"),
  both("em cadeia", "(x + y) * (x - y) / (y + x * x)"), both("com literais", "x * 0.1 + 1.7 - y / 3.3", "x * 0.1f + 1.7f - y / 3.3f"),
  yes("<", "<"), yes("<=", "<="), yes(">", ">"), yes(">=", ">="), yes("===", "===", "=="), yes("!==", "!==", "!="),
  both("Math.min", "Math.min(x, y)", "least(x, y)"), both("Math.max", "Math.max(x, y)", "-least(-x, -y)"),
  both("Math.abs", "Math.abs(x)", "fabsf(x)"), both("Math.floor", "Math.floor(x)", "floorf(x)"), both("Math.ceil", "Math.ceil(x)", "ceilf(x)"),
  both("Math.trunc", "Math.trunc(x)", "truncf(x)"), both("Math.sqrt", "Math.sqrt(x)", "sqrtf(x)"),
  ["f64(f32)", "same64(f64(x))", "same64((double)x)"], both("f32(f64)", "f32(d)", "(float)d"),
  whole("i8", "u"), whole("i16", "u"), whole("i32", "u"), whole("i64", "u >> u % 60"), whole("u8", "u"), whole("u16", "u"), whole("u32", "u"), whole("u64", "u"),
  ["f32(u64) perto do meio", "same(f32(near(u)))", "same((float)near(u))"],
  within("i8", "-128", "127"), within("i16", "-32768", "32767"), within("i32", "-2147483000", "2147483000"), within("i64", "-9e18", "9e18"),
  within("u8", "0", "255"), within("u16", "0", "65535"), within("u32", "0", "4294967000"),
  ["u64(f32)", "x >= 0 && x < 1.8e19 ? u64(x) : 0", "x >= 0 && x < 1.8e19f ? (u64)x : 0"],
  ["texto", "hash(`${x}`)", "hash(shortest(x))"],
  ["texto lido de volta", "same(parse<f32>(`${x}`) ?? x)", "same(x == 0 ? 0 : x)"],
  ["toFixed", "Math.abs(x) < 1e20 ? hash(x.toFixed(usize(u % 25))) : 0", "fabsf(x) < 1e20f ? hash(fixed(x, u % 25)) : 0"],
  ["parse de decimais", "read(`${u >> u % 50}e${i64(u % 100) - 60}`)", 'read(text("%llue%d", u >> u % 50, (int)(u % 100) - 60))'],
  ["parse no meio exato", "read(middle(u).toFixed(100))", 'read(text("%.100f", middle(u)))'],
  ["parse logo acima do meio", "read(`${middle(u).toFixed(100)}000000001`)", 'read(text("%.100f000000001", middle(u)))'],
  ["parse logo abaixo do meio", "read(below(middle(u)).toFixed(100))", 'read(text("%.100f", below(middle(u))))'],
  ["parse no meio de dois subnormais", `read(SMALL[usize(u % ${3 * 200})])`, `read(small[u % ${3 * 200}])`],
  ["f32 de meio entre subnormais", "same(f32(f64(u % 4096 * 2 + 1) * TINY))", "same((float)((double)(u % 4096 * 2 + 1) * 0x1p-150))"],
];

const typesSource = `
const TINY: f64 = 7.006492321624085e-46;
const SMALL: readonly string[] = ${JSON.stringify(small)};
interface Random { state: u64; }
function next(ref r: Random): u64 {
  let x = r.state;
  x = x ^ x << 13; x = x ^ x >> 7; x = x ^ x << 17;
  r.state = x;
  return wrap<u64>(x * 0x9e3779b97f4a7c15) ^ x >> 29;
}
function single(low: u32): f32 { // o número com estes bits
  const e = low >> 23 & 0xff;
  const m = low & 0x7fffff;
  const sign: f32 = low >> 31 === 1 ? -1 : 1;
  if (e === 0xff) { return m === 0 ? sign / 0 : f32(0) / 0; }
  let v: f64 = f64(e === 0 ? m : m | 0x800000);
  let q = i64(e === 0 ? 1 : e) - 150;
  while (q > 0) { v *= 2.0; q--; }
  while (q <= -30) { v /= 1073741824.0; q += 30; }
  while (q < 0) { v /= 2.0; q++; }
  return sign * f32(v);
}
function draw(ref r: Random): f32 {
  const u = next(ref r);
  const low = wrap<u32>(u >> 8);
  switch (u % 8) {
    case 0: return single(low);
    case 1: return f32(i64(low % 2001) - 1000);
    case 2: return f32(i64(low % 200001) - 100000) / 100;
    case 3: return single(low & 0x807fffff);
    case 4: return single(low & 0xff800003);
    case 5: return single(low & 0x80000000 | 0x3f000000 | low & 0x1ffffff);
    case 6: return single(low | 0x7ffff0);
    default: return single(low & 0x81ffffff | 0x3e000000 | low >> 5 & 0x8000000);
  }
}
function same(x: f32): u64 { return x === x ? u64(bitsOf(x)) : 1; }
function same64(x: f64): u64 { return x === x ? bitsOf(x) : 1; }
function near(u: u64): u64 { // perto do meio entre dois f32
  const shift = u % 40;
  const value = (u >> 40 | 0x800000) << shift + 1 | 1 << shift;
  return (u >> 6 & 3) === 0 ? value : (u >> 6 & 3) === 1 ? value + 1 : value - 1;
}
function middle(u: u64): f64 { // o meio exato de dois f32
  let v = f64((u >> 40 | 0x800000) * 2 + 1);
  for (let i = u % 90; i > 0; i--) { v /= 2.0; }
  return v;
}
function below(x: f64): f64 { return x - x / 9007199254740992.0; }
function hash(s: string): u64 {
  let h: u64 = 0xcbf29ce484222325;
  for (let i: usize = 0; i < s.length; i++) { h = wrap<u64>((h ^ u64(s[i])) * 0x100000001b3); }
  return h;
}
function read(s: string): u64 { const x = parse<f32>(s); return x === null ? 2 : same(x); }
function mix(h: u64, v: u64): u64 { return wrap<u64>((h ^ v) * 0x9e3779b97f4a7c15) ^ h >> 31; }
export function main(): void uses io.out, os.args {
  const list = args();
  const seed = parse<u64>(list[0])!;
  const first = parse<u64>(list[1])!;
  const last = parse<u64>(list[2])!;
  const shows = list.length > 3;
  for (let block = first; block < last; block++) {
    let r: Random = { state: wrap<u64>((seed * 1000003 + block + 1) * 0x9e3779b97f4a7c15) | 1 };
    ${operations.map((_, i) => `let h${i}: u64 = 0;`).join(" ")}
    for (let step: u32 = 0; step < 1000; step++) {
      const x = draw(ref r);
      const y = draw(ref r);
      const u = next(ref r);
      const half: f64 = f64(x) + f64(y) * (step % 2 === 0 ? 1e-8 : 1.0);
      const d = u % 4 === 0 ? f64(x) * 1.0000000298023224 : half;
      ${operations.map(([, types], i) => `const v${i}: u64 = ${types}; h${i} = mix(h${i}, v${i});`).join("\n      ")}
      if (shows) { print(\`${operations.map((_, i) => `\${v${i}}`).join(" ")} \${same(x)} \${same(y)} \${u}\`); }
    }
    if (!shows) { print(\`${operations.map((_, i) => `\${h${i}}`).join(" ")}\`); }
  }
}
`;

const cSource = `
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef uint64_t u64; typedef int64_t i64; typedef uint32_t u32; typedef int32_t i32;
typedef uint16_t u16; typedef int16_t i16; typedef uint8_t u8; typedef int8_t i8;
static u64 state;
static const char *small[] = {${small.map((one) => JSON.stringify(one)).join(", ")}};
static u64 next(void) {
  u64 x = state;
  x ^= x << 13; x ^= x >> 7; x ^= x << 17;
  state = x;
  return x * 0x9e3779b97f4a7c15ull ^ x >> 29;
}
static float single(u32 low) { float x; memcpy(&x, &low, 4); return x; }
static float draw(void) {
  u64 u = next();
  u32 low = (u32)(u >> 8);
  switch (u % 8) {
    case 0: return single(low);
    case 1: return (float)((i64)(low % 2001) - 1000);
    case 2: return (float)((i64)(low % 200001) - 100000) / 100;
    case 3: return single(low & 0x807fffff);
    case 4: return single(low & 0xff800003);
    case 5: return single((low & 0x80000000) | 0x3f000000 | (low & 0x1ffffff));
    case 6: return single(low | 0x7ffff0);
    default: return single((low & 0x81ffffff) | 0x3e000000 | (low >> 5 & 0x8000000));
  }
}
static u64 same(float x) { u32 b; memcpy(&b, &x, 4); return x == x ? b : 1; }
static u64 same64(double x) { u64 b; memcpy(&b, &x, 8); return x == x ? b : 1; }
static u64 near(u64 u) {
  u64 shift = u % 40;
  u64 value = (u >> 40 | 0x800000) << (shift + 1) | 1ull << shift;
  return (u >> 6 & 3) == 0 ? value : (u >> 6 & 3) == 1 ? value + 1 : value - 1;
}
static double middle(u64 u) {
  double v = (double)((u >> 40 | 0x800000) * 2 + 1);
  for (u64 i = u % 90; i > 0; i--) v /= 2.0;
  return v;
}
static double below(double x) { return x - x / 9007199254740992.0; }
static float least(float x, float y) {
  if (x != x || y != y) return NAN;
  if (x == y) return signbit(x) ? x : y;
  return x < y ? x : y;
}
static char texts[2][400];
#define text(...) (snprintf(texts[0], 400, __VA_ARGS__), texts[0])
static const char *fixed(float x, u64 count) { // metades para longe do zero, como em JavaScript
  char exact[400];
  snprintf(exact, 400, "%.160f", fabs((double)x));
  char *point = strchr(exact, '.');
  int up = point[1 + count] >= '5';
  point[count == 0 ? 0 : 1 + count] = 0;
  for (char *p = exact + strlen(exact) - 1; up && p >= exact; p--) {
    if (*p == '.') continue;
    if (*p == '9') *p = '0'; else { ++*p; up = 0; }
  }
  snprintf(texts[1], 400, "%s%s%s", x < 0 ? "-" : "", up ? "1" : "", exact);
  return texts[1];
}
// O texto mais curto que volta ao mesmo float e, entre os desse tamanho, o mais próximo.
static const char *shortest(float x) {
  if (x != x) return "NaN";
  if (isinf(x)) return x > 0 ? "Infinity" : "-Infinity";
  if (x == 0) return "0";
  double size = fabs((double)x);
  char digits[40] = "";
  int exponent = 0;
  for (int count = 0; count < 12 && !*digits; count++) {
    char near[40];
    snprintf(near, 40, "%.*e", count, size);
    char *e = strchr(near, 'e');
    int power = atoi(e + 1);
    *e = 0;
    if (count > 0) memmove(near + 1, near + 2, strlen(near + 1));
    u64 value = strtoull(near, 0, 10);
    double best = 0;
    for (int move = -1; move <= 1; move++) {
      char again[60];
      snprintf(again, 60, "%llue%d", (unsigned long long)(value + move), power - count);
      if (strtof(again, 0) != (float)size) continue;
      double distance = (double)fabsl(strtold(again, 0) - size);
      if (!*digits || distance < best || (distance == best && (value + move) % 2 == 0)) { // no empate, o par
        best = distance;
        snprintf(digits, 40, "%llu", (unsigned long long)(value + move));
        exponent = power - count;
      }
    }
  }
  int length = (int)strlen(digits);
  while (length > 1 && digits[length - 1] == '0') { digits[--length] = 0; exponent++; }
  int point = length + exponent;
  char *out = texts[1];
  if (x < 0) *out++ = '-';
  if (point > 21 || point <= -6) sprintf(out, "%c%s%se%+d", digits[0], length > 1 ? "." : "", digits + 1, point - 1);
  else if (point <= 0) sprintf(out, "0.%.*s%s", -point, "00000000", digits);
  else if (exponent >= 0) sprintf(out, "%s%.*s", digits, exponent, "0000000000000000000000000");
  else sprintf(out, "%.*s.%s", point, digits, digits + point);
  return texts[1];
}
static u64 hash(const char *s) {
  u64 h = 0xcbf29ce484222325ull;
  for (; *s; s++) h = (h ^ (u8)*s) * 0x100000001b3ull;
  return h;
}
static u64 read(const char *s) { float x = strtof(s, 0); return isinf(x) ? 2 : same(x); }
static u64 mix(u64 h, u64 v) { return (h ^ v) * 0x9e3779b97f4a7c15ull ^ h >> 31; }
int main(int count, char **list) {
  u64 seed = strtoull(list[1], 0, 10), last = strtoull(list[3], 0, 10);
  for (u64 block = strtoull(list[2], 0, 10); block < last; block++) {
    state = (seed * 1000003 + block + 1) * 0x9e3779b97f4a7c15ull | 1;
    u64 h[${operations.length}] = {0};
    for (u32 step = 0; step < 1000; step++) {
      float x = draw();
      float y = draw();
      u64 u = next();
      double half = (double)x + (double)y * (step % 2 == 0 ? 1e-8 : 1.0);
      double d = u % 4 == 0 ? (double)x * 1.0000000298023224 : half;
      u64 v[${operations.length}];
      ${operations.map(([, , c], i) => `v[${i}] = ${c}; h[${i}] = mix(h[${i}], v[${i}]);`).join("\n      ")}
      if (count > 4) { for (int i = 0; i < ${operations.length}; i++) printf("%llu ", (unsigned long long)v[i]); printf("%llu %llu %llu\\n", (unsigned long long)same(x), (unsigned long long)same(y), (unsigned long long)u); }
    }
    if (count <= 4) for (int i = 0; i < ${operations.length}; i++) printf("%llu%c", (unsigned long long)h[i], i + 1 < ${operations.length} ? ' ' : '\\n');
  }
}
`;

const checked = async () => {
  writeFileSync(join(folder, "floats.ty"), typesSource);
  writeFileSync(join(folder, "floats.c"), cSource);
  const binary = join(folder, "floats" + exe);
  const reference = join(folder, "reference");
  const built = launch([compiler, "build", join(folder, "floats.ty"), "-o", binary]);
  if (built.exit !== 0) throw new Error(built.stdout + built.stderr);
  const made = run(["clang", "-O2", "-ffp-contract=off", "-w", join(folder, "floats.c"), "-lm", "-o", reference], "", { timeoutMs: 60_000 });
  if (made.exit !== 0) throw new Error(made.stderr);
  const blocks = Number(options.count);
  const given = (first: number, last: number, more: string[] = []) => {
    const list = [options.seed!, String(first), String(last), ...more];
    const actual = launch([binary, ...list]);
    const wanted = run([reference, ...list], "", { timeoutMs: 600_000 });
    if (actual.exit !== 0) throw new Error(`o programa terminou com ${actual.exit ?? actual.failure} ${actual.stderr.slice(0, 300)}`);
    if (wanted.exit !== 0) throw new Error(`a referência terminou com ${wanted.exit ?? wanted.failure} ${wanted.stderr.slice(0, 300)}`);
    const lines = [actual.stdout.split(/\r?\n/), wanted.stdout.split("\n")] as const;
    if (lines[0].length !== lines[1].length) throw new Error(`o programa escreveu ${lines[0].length - 1} linhas, e a referência, ${lines[1].length - 1}`);
    return [lines[0].slice(0, -1), lines[1].slice(0, -1)] as const;
  };
  const failed = new Map<number, number>(); // operation and the first block in which it differs
  const step = 50;
  for (let first = 0; first < blocks; first += step) {
    const [actual, wanted] = given(first, Math.min(blocks, first + step));
    wanted.forEach((line, i) => {
      const got = (actual[i] ?? "").split(" ");
      line.split(" ").forEach((value, k) => got[k] !== value && !failed.has(k) && failed.set(k, first + i));
    });
  }
  for (const [k, block] of failed) {
    const [actual, wanted] = given(block, block + 1, ["ver"]);
    const at = wanted.findIndex((line, i) => line.split(" ")[k] !== (actual[i] ?? "").split(" ")[k]);
    const parts = wanted[at]?.split(" ") ?? [];
    console.log(`FALHOU ${operations[k]![0]}, bloco ${block}: x = 0x${Number(parts.at(-3)).toString(16)}, y = 0x${Number(parts.at(-2)).toString(16)}, u = ${parts.at(-1)}`);
    console.log(`  clang: ${parts[k]}\n  Types: ${actual[at]?.split(" ")[k]}`);
  }
  console.log(`f32: ${operations.length} operações em ${blocks * 1000} valores a partir da semente ${options.seed}, contra o clang: ${failed.size} falhas`);
  process.exitCode = failed.size > 0 ? 1 : 0;
};
await checked();
