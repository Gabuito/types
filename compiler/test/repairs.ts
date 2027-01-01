// `types check --fix` in right programs, damaged at random with mistakes that have a fix: without `;`,
// without `try` or with an extra one, without part of the signature, without a conversion, `==`, an extra `default`, without `ref`.
//   1. If what it ends up as compiles, it gives the same result as the original. Only with a mistake refused by itself.
//      If the mistake made it another computation, it gives the same as that text in the last published version.
//   2. Nothing vanishes: of what was written, only `try`, `ref`, a `default` and what it has leave.
//   3. No syntax error appears, and the other errors are fewer than they were.
//   4. The file only changes if some error vanished.
//   5. A second error in the same statement does not make `--fix` bring one that it hides: without the second, those
//      that stay were already there.
// Usage: node compiler/test/repairs.ts [--seed N] [--count N] [--compiler FILE] [--keep DIR]
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { REFERENCE } from "./differences.ts";
import { rebuild } from "./released.ts";
import { applyFix, compiler as built, reportsOf, root, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "3000" }, compiler: { type: "string", default: built }, keep: { type: "string" }, work: { type: "string" } },
});
const compiler = resolve(options.compiler);
const folder = workFolder("repairs");
if (options.keep) mkdirSync(options.keep, { recursive: true });
let state = Number(options.seed) * 104_729;
const below = (n: number) => {
  // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
};
const pick = <T>(list: readonly T[]): T => list[below(list.length)]!;

type Outcome = { exit: number | string; stdout: string; stderr: string };
const start = (command: string[], limit = 10_000) => new Promise<Outcome>((done) => {
  const child = spawn(command[0]!, command.slice(1), { cwd: folder, timeout: limit, stdio: ["ignore", "pipe", "pipe"] });
  const parts: [string, string] = ["", ""];
  child.stdout.on("data", (part) => (parts[0] += part.toString("latin1")));
  child.stderr.on("data", (part) => (parts[1] += part.toString("latin1")));
  child.on("close", (code, signal) => done({ exit: code ?? signal ?? "?", stdout: parts[0], stderr: parts[1] }));
});

const old = join(folder, "published");
mkdirSync(old);
const published = rebuild(REFERENCE, old).before;

// ------------------------------------------------------------------ programs

const sources: string[] = [];
const exhausting = new Set<string>(); // those that ask on purpose for more memory than there is, and end with 105
for (const name of ["programs.txt", "programs-1.txt", "programs-2.txt"]) {
  for (const text of readFileSync(join(import.meta.dirname, name), "latin1").split(/^=== .*\n/m).slice(1)) {
    const source = text.replace(/^--- [^]*/m, "").replace(/\xc2\xa7 ?/, "");
    sources.push(source);
    if (/^--- 105$/m.test(text)) exhausting.add(source);
  }
}
for (const name of readdirSync(join(root, "tests/programs"))) sources.push(readFileSync(join(root, "tests/programs", name, "main.ty"), "latin1"));
for (const name of ["fuzz", "fuzz-managed", "fuzz-passing"]) {
  const at = join(folder, name);
  const made = spawnSync(process.execPath, [join(import.meta.dirname, `${name}.ts`), "--seed", String(Number(options.seed) * 10_000), "--count", "150", "--keep", at]);
  if (made.status !== 0) throw new Error(`${name}.ts falhou: ${made.stdout}`);
  for (const file of readdirSync(at)) if (file.endsWith(".ty")) sources.push(readFileSync(join(at, file), "latin1"));
}
// Arithmetic between different sizes, in which the conversion in the wrong place changes the result.
for (let i = 0; i < 400; i++) {
  const names = ["a", "b", "c"];
  const small = pick(["u8", "u16", "i8", "i16"]), wide = pick(small[0] === "u" ? ["u32", "u64", "i32"] : ["i32", "i64"]);
  const field = pick(["x", "add", "same", "big"]); // also the name of a function, and of a generic one
  const leaf = (): string => pick([...names, `p.${field}`, "l[1]", "o?.[0]!", `(a > b ? p : q).${field}`, "same(a)", "(b)"]);
  const narrow = (depth: number): string => (depth === 0 || below(3) === 0 ? leaf() : `(${narrow(depth - 1)} ${pick(["+", "-", "*", "|", "&", "^"])} ${narrow(depth - 1)})`);
  const whole = (depth: number): string => {
    if (depth === 0 || below(4) === 0) return `${wide}(${narrow(below(3))})`;
    return pick([() => `(${wide}(${leaf()}) ${pick(["*", "+", "<<"])} ${1 + below(4)})`, () => `(${wide}(${leaf()}) ${pick(["*", "-", "<<", ">>"])} ${wide}(${pick(names)}))`,
      () => `${wide}(${leaf()} ${pick(["<<", ">>"])} ${small}(n))`, () => `(${wide}(${leaf()}) << m)`, () => `(${whole(depth - 1)} ${pick(["<<", ">>"])} ${wide}(m))`,
      () => `(try checked(${wide}(${leaf()}) ${pick(["*", "+", "-"])} ${wide}(${pick(names)})))`, () => `${wide}(try checked(${leaf()} ${pick(["*", "+", "-"])} ${pick(names)}))`, () => `Math.abs(${wide}(${leaf()}))`, () => `add(${wide}(${leaf()}), ${wide}(${pick(names)}))`, () => `(${whole(depth - 1)} ${pick(["+", "-", "*", "|"])} ${whole(depth - 1)})`, () => `(${pick(["a", `p.${field}`])} ${pick(["<", ">"])} b ? ${whole(depth - 1)} : ${whole(depth - 1)})`, () => `big(${whole(depth - 1)})`])();
  };
  const bare = (text: string) => (text[0] === "(" && text.endsWith(")") && [...text.slice(0, -1)].reduce(([depth, least], c) => { const now = depth! + (c === "(" ? 1 : c === ")" ? -1 : 0); return [now, Math.min(least!, now)]; }, [0, 1])[0] === 1 && below(2) ? text.slice(1, -1) : text);
  const body = Array.from({ length: 4 }, (_, n) => pick([`const v${n}: ${wide} = ${bare(whole(2))}; print(v${n});`, `let w${n}: ${wide} = 1; w${n} += ${bare(whole(1))}; print(w${n});`, `print(big(${whole(2)}));`, `const d${n}: ${wide} = ${whole(1)} / ${2 + below(3)}; print(d${n});`, `const l${n}: ${wide}[] = [${whole(1)}, ${whole(1)}]; print(l${n}[1]);`]));
  const most = { u8: 255, i8: 127, u16: 65535, i16: 32767 }[small]!;
  const value = () => (below(3) ? below(12) : most - below(most >> 1));
  sources.push(`interface P { ${field}: ${small}; }
function add<T extends Numeric>(a: T, b: T): T { return a + b; }
function same(x: ${small}): ${small} { return x; }
function big(x: ${wide}): ${wide} { return x; }
function run(a: ${small}, b: ${small}, c: ${small}, p: P, q: P, l: ${small}[], o: ${small}[] | null, n: ${wide}, m: ${small}): void throws Overflow uses io.out {
  ${body.join("\n  ")}
}
export function main(): void uses io.out { try { try run(${value()}, ${value()}, ${value()}, { ${field}: ${value()} }, { ${field}: ${value()} }, [1, ${value()}], [${value()}], ${below(4)}, ${below(4)}); } catch (e) { switch (e.kind) { case "Overflow": print("não cabe"); break; } } }
`);
}
// Arithmetic on several lines and blocks at the end of the file: without the operator or the brace, it still looks like a program.
for (let i = 0; i < 400; i++) {
  const value = () => pick(["a", "next()", "x.f()", "twice(a)", "try odd(a)", "l.push(a)", "3", "g()", "(a)", "-a"]);
  const long = () => `${pick(["a", "next()", "x.f()", "twice(a)", "l.length"])}\n    ${pick(["+", "*", "-"])} ${value()}`;
  const step = (): string => pick([() => `a = ${long()};`, () => `const v${below(1e6)} = ${long()};`, () => `a += ${long()};`, () => "show(a);", () => "next();", () => "a++;", () => `l.push(${long()});`, () => `print(\`\${a} \${total}\`);`])();
  const block = (depth: number): string => pick([
    () => `if (a > ${below(9)}) {\n  ${step()}\n  ${step()} }`, () => `if (a > ${below(9)}) { ${step()} } else {\n  ${step()}\n  ${step()} }`,
    () => `for (let i = 0; i < ${below(4)}; i++) {\n  ${step()}\n  ${step()} }`, () => `{\n  ${step()}\n  ${step()} }`, () => `if (a > ${below(9)}) {\n  {\n  ${step()} }\n  ${step()} }`,
    () => `switch (a) { case ${below(9)}: ${step()} break;\n  default: {\n  ${step()}\n  ${step()} } }`, () => `l.sort()\n    .reverse();`, () => `l.reverse()\n    .push(a);`, () => `l.slice(1)\n    .sort();`, () => `hold(x)\n    .a = ${long()};`, () => `hold(x)\n    .b = ${long()}; print(x.b ?? 0);`, () => `hold(x).\n    a = ${below(9)}; print(x.a);`, () => (depth ? `if (a < 50) { ${block(depth - 1)}\n  ${step()} }` : step()),
  ])();
  const body = () => `const l: i32[] = [1]; const x: P = { f: next, a: 1 }; const g = () => ${below(9)} + 1;\n  ${[step(), block(1), step(), block(1)].slice(0, 2 + below(3)).join("\n  ")}`;
  const typed = (text: string) => text.replaceAll("l.length", "i32(l.length)").replaceAll("l.push(a)", "i32(l.push(a))").replace(/(?<=\bi = |v\d+ = |g = \(\) => )/g, "").replaceAll("let i = 0; i <", "let i: i32 = 0; i <").replaceAll("const g = () =>", "const g: () => i32 = () =>").replace(/const (v\d+) =/g, "const $1: i32 =");
  sources.push(typed(`class Odd extends Error {}
interface P { f: () => i32; a: i32; b?: i32; }
function hold(p: P): P { return p; }
let_total
function next(): i32 { return 2; }
function twice(a: i32): i32 { return a * 2; }
function sort(): void uses io.out { print("sort"); }
function reverse(): void uses io.out { print("reverse"); }
function push(a: i32): void uses io.out { print(a); }
function show(a: i32): void uses io.out { print(a); }
function odd(a: i32): i32 throws Odd { if (a > 1000) { throw new Odd(); } return a; }
function more(a: i32): i32 throws Odd { return ${long()}; }
export function main(): void uses io.out {
  try { print(try more(3)); try run(${below(9)}); } catch (e) { switch (e.kind) { case "Odd": print("odd"); break; } }
}
function run(first: i32): void throws Odd uses io.out {
  let a: i32 = first; const total: i32 = 1;
  ${body()} show(l[0]); }
`).replace("let_total\n", "").replace(/return ([^;]*)l\.length/, "return $1a").replace(/(?<=function more[^}]*)(x\.f\(\)|g\(\)|i32\(l\.push\(a\)\)|i32\(l\.length\))/g, "next()"));
}

// ------------------------------------------------------------------ enganos

const close = (text: string, open: number) => {
  let at = open + 1;
  for (let depth = 1; at < text.length && (depth += "([{".includes(text[at]!) ? 1 : ")]}".includes(text[at]!) ? -1 : 0) > 0;) at++;
  return at;
};
const slips: [RegExp, (text: string, found: RegExpMatchArray) => string][] = [
  [/;(?=\s*(\n|\}))/g, (text, { index }) => text.slice(0, index) + text.slice(index! + 1)],
  [/\btry (?!\{)/g, (text, found) => text.slice(0, found.index) + text.slice(found.index! + found[0].length)],
  [/(?<!try |function |[.\w])[a-z]\w*\((?=[^\n]*;)/g, (text, { index }) => `${text.slice(0, index)}try ${text.slice(index)}`],
  [/ uses [\w.]+(, [\w.]+)*(?= \{)/g, (text, found) => text.slice(0, found.index) + text.slice(found.index! + found[0].length)],
  [/(?<= uses )[\w.]+, /g, (text, found) => text.slice(0, found.index) + text.slice(found.index! + found[0].length)],
  [/ throws \w+( \| \w+)*(?= (\{|uses))/g, (text, found) => text.slice(0, found.index) + text.slice(found.index! + found[0].length)],
  [/(?<= throws )\w+ \| /g, (text, found) => text.slice(0, found.index) + text.slice(found.index! + found[0].length)],
  [/(?<=[(,] ?)ref (?=\w+(\.\w+|\[\w+\])*[,)])/g, (text, found) => text.slice(0, found.index) + text.slice(found.index! + found[0].length)],
  [/\bref (?=\w+: )/g, (text, found) => text.slice(0, found.index) + text.slice(found.index! + found[0].length)],
  [/(?<![.\w])[a-z]\w*(?=[,)])/g, (text, { index }) => `${text.slice(0, index)}ref ${text.slice(index)}`],
  [/\bswitch \([^{]*\{/g, (text, found) => { const end = close(text, found.index! + found[0].length - 1); return `${text.slice(0, end)} default: ${pick(["break;", "{ }", "{ break; }"])} ${text.slice(end)}`; }],
  // A name before `(`, the `{` of a loose block or of `default` and the `.` next to a line break.
  [/(?<![.\w]|function |new )(?!(?:if|for|while|switch|catch|checked|return|test)\b)[a-z]\w*(?=\()/g, (text, found) => text.slice(0, found.index) + text.slice(found.index! + found[0].length)],
  [/(?<=\n\s*|default: )\{(?=\s)/g, (text, { index }) => text.slice(0, index) + text.slice(index! + 1)],
  // The comparison operators of another language.
  [/===|!==/g, (text, { index }) => text.slice(0, index! + 2) + text.slice(index! + 3)],
  // An extra slash hides the rest of the line.
  [/ \/(?= )/g, (text, { index }) => `${text.slice(0, index)} //${text.slice(index! + 2)}`],
  [/(?<=\n\s*)\.(?=\w)|\.(?=\n\s*\w)/g, (text, { index }) => text.slice(0, index) + text.slice(index! + 1)],
];
// One more error in a function that declares its own: whoever calls it may have no `case` for it.
const throwMore = (text: string): string => {
  const found = [...text.matchAll(/^(?:export )?function \w+[^\n]*\) ?:[^\n]* throws [^\n]*\{/gm)];
  if (!found.length) return text;
  const at = ((one) => one.index + one[0].length)(pick(found));
  return `${text.slice(0, at)} if (zero_ === 1) { throw new More_(); } ${text.slice(at)}class More_ extends Error {}\nconst zero_: u32 = 0;\n`;
};
// A name that does not exist in a statement that calls something that throws.
const hide = (text: string): { text: string; was: string } | null => {
  const found = [...text.matchAll(/^(?!.*["`]).*\btry (?!\{).*$/gm)].flatMap((line) => [...line[0].matchAll(/(?<=[-+*(,=] ?)(\d+|[a-z]\w*)(?=[;),]| [-+*])/g)].map((one) => [line.index + one.index, one[0]] as const));
  if (!found.length) return null;
  const [at, was] = pick(found);
  return { text: `${text.slice(0, at)}missing_${text.slice(at + was.length)}`, was };
};
// Without the parentheses, an operation beside another operator can be another one: `a * u64(b + c)` becomes `a * b + c`. The
// repair answers for what is written, and what it writes is compared with the same text in the last published version.
const regrouped = new Set<string>();
const ORDER = [["?"], ["??"], ["||"], ["&&"], ["|"], ["^"], ["&"], ["===", "!=="], ["<", ">", "<=", ">="], ["<<", ">>"], ["+", "-"], ["*", "/", "%"]];
const order = (sign: string | undefined) => ORDER.findIndex((level) => level.includes(sign ?? "")); // -1: does not belong to an operation
function regroups(before: string, inside: string, after: string): boolean {
  let flat = inside;
  for (let last = ""; last !== flat;) [last, flat] = [flat, flat.replace(/\([^()]*\)|\[[^[\]]*\]/g, "_")];
  const signs = [...flat.matchAll(/ ([-+*/%&|^<>=!?]+) /g)].map(([, sign]) => order(sign)).filter((one) => one >= 0);
  const [left, right] = [/([-+*/%&|^<>=!?]+) ?$/.exec(before)?.[1], /^ ([-+*/%&|^<>=!?]+) /.exec(after)?.[1]];
  const isUnary = left !== undefined && /[-!]$/.test(left) && before.endsWith(left);
  return signs.length > 0 && (isUnary || (left !== "?" && order(left) >= Math.min(...signs)) || order(right) > Math.min(...signs));
}
for (const [before, inside, after, answer] of [
  ["a * 31 + ", "b ^ c", ");", true], ["a - ", "b + c", ";", true], ["", "b + c", " * d", true], ["-", "b + c", ";", true], ["", "c ? a : b", " + d", true],
  ["a + ", "b * c", ";", false], ["", "b * c", " + d", false], ["a = ", "b ^ c", ";", false], ["f(", "b ^ c", ")", false], ["a * ", "(b ^ c)", ";", false], ["c ? ", "a + b", " : d", false], ["a += ", "b ^ c", ";", false],
] as [string, string, string, boolean][]) if (regroups(before, inside, after) !== answer) throw new Error(`regroups errou: ${before}${inside}${after}`);
// Removes the type names of a conversion, with or without the parentheses. It is the mistake with the most forms.
const unconvert = (text: string, found: RegExpMatchArray) => {
  const open = found.index! + found[0].length - 1;
  const end = close(text, open);
  const inside = text.slice(open + 1, end);
  const isBare = /^[\w.[\]()]+$/.test(inside) || below(4) === 0;
  const now = text.slice(0, found.index) + (isBare ? inside : `(${inside})`) + text.slice(end + 1);
  if (isBare && regroups(text.slice(0, found.index), inside, text.slice(end + 1))) regrouped.add(now);
  return now;
};
// Removes the conversions of both sides of an operation: nobody knows whether they are missing on the sides or on the result.
const both = /\b([iu](?:16|32|64))\(([^()]*(?:\([^()]*\))?[^()]*)\) (\*|\+|-|<<|>>|,) \1\((\w+)\)/g;
const conversion = /\b(?:[iu](?:8|16|32|64)|usize)\((?=[^)])/g;
const unconvertBoth = (text: string, found: RegExpMatchArray) => `${text.slice(0, found.index)}${found[2]} ${found[3]} ${found[4]}${text.slice(found.index! + found[0].length)}`;
// `a.slice(0, end)` without the end is the whole list: the repaired one does what is written, and not what the original did.
const losesEnd = (before: string, after: string) => /\.slice\(0, $/.test(before) && after.startsWith(")");
const endless = new Set<string>(); // those that lost that end: only they can hit the memory ceiling
// Removes any element, even operators and braces: not all have a fix, and the one that exists cannot change the result.
const drop = (text: string): string => {
  const found = [...text.matchAll(/"(?:\\.|[^"\\\n])*"|`(?:\\[^]|[^`\\])*`|\/\/[^\n]*|\w+(?:\.\d\w*)?|[-+*/%&|^<>=!?.]+|\S/g)].filter(([word]) => !/^["`]|^\/\//.test(word));
  const [word, at] = ((one) => [one[0], one.index] as const)(pick(found));
  // An operator that vanishes together with a line break leaves two statements that look whole.
  const now = text.slice(0, at) + (/^[-+*/%&|^<>=!?.]+$/.test(word) && below(2) ? "\n" : "") + text.slice(at + word.length);
  if (losesEnd(text.slice(0, at), text.slice(at + word.length))) regrouped.add(now), endless.add(now);
  return now;
};
const spoil = (text: string): string => {
  if (below(3) === 0) return drop(text);
  const [pattern, change] = pick([() => [conversion, unconvert] as const, () => pick(slips), () => pick(slips), () => [both, unconvertBoth] as const])();
  const texts = [...text.matchAll(/"(?:\\.|[^"\\\n])*"|`(?:\\[^]|[^`\\])*`|\/\/[^\n]*/g)].map((m) => [m.index, m.index + m[0].length] as const);
  const found = [...text.matchAll(pattern)].filter(({ index }) => !texts.some(([from, to]) => index > from && index < to));
  return found.length ? change(text, pick(found)) : text;
};

// ------------------------------------------------------------------ checking

const tokens = (text: string) => text.match(/"(?:\\.|[^"\\\n])*"|\w+|\s+|[^]/g)!.filter((word) => !/^\s/.test(word));
const loose = new Set(["try", "ref", "default", ":", "break", ";", "{", "}"]);
function missing(before: string, after: string): string | null {
  const now = tokens(after).filter((word) => !loose.has(word));
  let at = 0;
  for (const word of tokens(before).filter((one) => !loose.has(one))) {
    const next = now.indexOf(word, at);
    if (next < 0) return word;
    at = next + 1;
  }
  return null;
}
// The first word that the fix lost. Only on the line where the message told to write `[...a]` can `a.slice(0)` or `a.slice(0, )`
// become `[...a]`, with the same `a`: both count as a single word, so that it is not found in another place.
function lostWord(before: string, after: string, told: string): string | null {
  const lost = missing(before, after);
  const at = new Set([...told.matchAll(/\.ty:(\d+):\d+: T0305 \w+: for a new array with the same elements/g)].map((m) => Number(m[1])));
  if (lost === null || !at.size) return lost;
  const whole = (text: string) => text.replace(/\[\.\.\.(\w+(?:\.\w+)*)\]/g, '"copy of $1"');
  const asked = before.split("\n").map((line, i) => at.has(i + 1) ? line.replace(/(?<![\w.])(\w+(?:\.\w+)*)\.slice\(0(?:,\s*)?\)/, "[...$1]") : line);
  return missing(whole(asked.join("\n")), whole(after));
}
{ // the check itself: the requested replacement passes; losing or changing what is copied, or replacing elsewhere, does not
  const told = (line: number) => `x.ty:${line}:9: T0305 type_mismatch: for a new array with the same elements, write \`[...a]\``;
  const rest = ", c);\ng(a.b, d);\n";
  const cases: [string, number, boolean][] = [
    [`f([...a.b]${rest}`, 1, true], [`f([...a.b]${rest}`, 2, false], [`f([...a]${rest}`, 1, false], [`f([...d]${rest}`, 1, false],
    [`f([...a.b.c]${rest}`, 1, false], [`f([]${rest}`, 1, false], [`f(a.b${rest}`, 1, false], [`f(${rest}`, 1, false], ["f([...a.b]);\ng(a.b, d);\n", 1, false],
  ];
  for (const before of ["0, ", "0"].map((one) => `f(a.b.slice(${one})${rest}`)) for (const [after, line, wanted] of cases) {
    if ((lostWord(before, after, told(line)) === null) !== wanted) throw new Error(`a conferência errou com a mensagem na linha ${line}: ${after}`);
  }
}
// The original ends with D0004 in a conversion, and the mistake was to remove that conversion: in the damaged program it does
// not exist, nor does its defect. The repaired one goes on and ends well or with a language defect, and the output so far is equal.
function isUnmade(base: string, before: string, wanted: Outcome, got: Outcome): boolean {
  const [, line, column] = /^defect D0004 conversion_out_of_range at .*:(\d+):(\d+)\n/m.exec(wanted.stderr) ?? [];
  if (line === undefined || wanted.exit !== 101 || !got.stdout.startsWith(wanted.stdout)) return false;
  const isDefined = got.exit === 0 || got.exit === 101 && /^defect D\d{4} \w+ at /m.test(got.stderr);
  if (!isDefined) return false; // a crash, a signal or another exit code
  const at = base.split("\n").slice(0, Number(line) - 1).reduce((sum, one) => sum + one.length + 1, 0) + Number(column) - 1;
  const conversion = /^(?:[iu](?:8|16|32|64)|usize)\(/.exec(base.slice(at))?.[0];
  if (conversion === undefined) return false;
  let same = 0; // what the two texts have in common at the start
  while (same < before.length && base[same] === before[same]) same++;
  return same >= at && same < at + conversion.length;
}
{ // the check itself: another conversion, another defect, another mistake or another output still fail the test
  const base = "const a = u8(x) === y;\nconst b = u16(z);\n";
  const ends = (code: string, place: string, stdout = "1\n"): Outcome => ({ exit: 101, stdout, stderr: `defect ${code} at /w/run.ty:${place}\n` });
  const [out, fine]: Outcome[] = [ends("D0004 conversion_out_of_range", "1:11"), { exit: 0, stdout: "1\n2\n", stderr: "" }];
  const unmade = "const a = x === y;\nconst b = u16(z);\n";
  const cases: [string, Outcome, Outcome, boolean][] = [
    [unmade, out!, fine!, true], [unmade, out!, ends("D0002 integer_overflow", "2:3", "1\n2\n"), true],
    [unmade, out!, { ...fine!, exit: "SIGSEGV" }, false], [unmade, out!, { ...fine!, exit: 101 }, false], [unmade, out!, { ...fine!, exit: 105 }, false],
    [unmade, out!, { ...fine!, stdout: "2\n" }, false], [unmade, ends("D0004 conversion_out_of_range", "2:11"), fine!, false],
    [unmade, ends("D0002 integer_overflow", "1:11"), fine!, false], ["const a = u8(x) === y;\nconst b = z;\n", out!, fine!, false], ["const a = u8(x) = y;\nconst b = u16(z);\n", out!, fine!, false],
  ];
  for (const [before, wanted, got, answer] of cases) if (isUnmade(base, before, wanted, got) !== answer) throw new Error(`a conferência errou: ${before}${wanted.stderr}`);
}
const errorsOf = (one: Outcome) => [...one.stderr.matchAll(/: T(\d{4}) \w+: ([^\n]*)/g)].map((m) => m[1]!);
const messagesOf = (one: Outcome) => [...one.stderr.matchAll(/: (T\d{4}) \w+: ([^\n]*)/g)].map((m) => `${m[1]} ${m[2]!.replace(/line \d+/g, "line")}`);
const counts = { "sem erro": 0, consertados: 0, comparados: 0, "já com outro erro antes": 0, "em parte": 0, iguais: 0, "com outro erro": 0, "cita a função corrigida": 0, "escondidos por um erro à vista": 0, "conversão que saía dos limites": 0, "outra conta": 0, "no teto de memória": 0, "que a versão publicada não compila": 0 };
const fixed = new Map<string, number>();
let failures = 0;
function fail(number: number, detail: string, before: string, after: string): void {
  failures++;
  if (failures <= 12) console.log(`FALHOU ${options.seed}-${number}: ${detail.slice(0, 1500)}`);
  if (options.keep) {
    writeFileSync(join(options.keep, `${options.seed}-${number}.ty`), before, "latin1");
    writeFileSync(join(options.keep, `${options.seed}-${number}-depois.ty`), after, "latin1");
  }
}
const lines = (text: string) => text.replace(/(\.ty:\d+):\d+/g, "$1").replace(/count=\d+/g, ""); // as colunas mudam
const original = new Map<string, Outcome | null>();
// A program that calls itself without end, with a new list each time, stops at this ceiling and does not exhaust the machine.
const MOST_KB = 2 * 1024 * 1024;
const isFull = (one: Outcome) => one.exit === 105 || one.exit === "SIGKILL";
const behaviour = async (text: string, worker: number, limit?: number, by = compiler): Promise<Outcome | null> => {
  const file = join(folder, `run-${worker}.ty`);
  const program = join(folder, `run-${worker}`);
  writeFileSync(file, text, "latin1");
  const made = await start([by, "build", file, "-o", program]);
  if (made.exit !== 0) return null;
  const result = await start(["/bin/sh", "-c", `ulimit -v ${MOST_KB}; exec "$0"`, program], limit);
  return { ...result, stderr: result.stderr.replaceAll(`run-${worker}.ty`, "run.ty") };
};
// A repaired program that only ran out of time, with the others running beside it, runs again alone, at the end, with
// more time. A wrong answer is never repeated, and more than SLOW_LIMIT of them is a slowness that is not hidden.
const SLOW_LIMIT = 5;
const slow: { number: number; before: string; after: string; wanted: Outcome; told: string }[] = [];
function compare(number: number, before: string, after: string, wanted: Outcome, got: Outcome, told: string): void {
  if (got.exit !== wanted.exit || got.stdout !== wanted.stdout || lines(got.stderr) !== lines(wanted.stderr)) {
    fail(number, `${told}  esperado: ${wanted.exit} ${JSON.stringify(wanted.stdout.slice(0, 200))} ${wanted.stderr}\n  obtido:   ${got.exit} ${JSON.stringify(got.stdout.slice(0, 200))} ${got.stderr}`, before, after);
  }
}
async function test(number: number, worker: number, { base, before, isAlone }: { base: string; before: string; isAlone: boolean }): Promise<void> {
  const file = join(folder, `case-${worker}.ty`);
  writeFileSync(file, before, "latin1");
  const first = await start([compiler, "check", file]);
  if (first.exit === 0) return void counts["sem erro"]++;
  if (first.exit !== 1) return fail(number, `check: ${first.exit} ${first.stderr}`, before, before);
  const outcome = await start([compiler, "check", file, "--fix"]);
  const after = readFileSync(file, "latin1");
  if (after === before) {
    counts.iguais++;
    if (outcome.exit !== 1) fail(number, `--fix não mudou nada e saiu com ${outcome.exit} ${outcome.stderr}`, before, after);
    return;
  }
  const [then, now] = [errorsOf(first), errorsOf(outcome)];
  for (const code of new Set(then)) if (!now.includes(code)) fixed.set(code, (fixed.get(code) ?? 0) + 1);
  const syntax = (list: string[]) => list.filter((code) => code < "0200").length;
  const lost = lostWord(before, after, first.stderr);
  if (lost !== null) return fail(number, `sumiu \`${lost}\`: ${first.stderr}`, before, after);
  if (now.length >= then.length || syntax(now) > syntax(then)) return fail(number, `eram ${first.stderr}\nsão ${outcome.stderr}`, before, after);
  if (outcome.exit !== 0) return void counts["em parte"]++;
  counts.consertados++;
  if (!isAlone) return; // a second mistake can be accepted without an error, and then the program is already another one
  if (regrouped.has(before)) {
    counts["outra conta"]++;
    const [there, here] = [await behaviour(after, worker, undefined, published), await behaviour(after, worker)];
    if (here === null) return fail(number, "check aceitou, e build não", before, after);
    if (there === null) return void counts["que a versão publicada não compila"]++;
    if (here.exit === "SIGTERM" && there.exit !== "SIGTERM") return void slow.push({ number, before, after, wanted: there, told: first.stderr });
    if (isFull(here)) {
      counts["no teto de memória"]++;
      if (!endless.has(before) || !isFull(there)) return fail(number, `bateu no teto de memória; a versão publicada saiu com ${there.exit}`, before, after);
    }
    return compare(number, before, after, there, here, first.stderr);
  }
  counts.comparados++;
  if (!original.has(base)) original.set(base, await behaviour(base, worker));
  let wanted = original.get(base);
  if (wanted?.exit === "SIGTERM") original.set(base, wanted = await behaviour(base, worker, 60_000)); // with more time, because there are others beside it
  if (!wanted) {
    counts["já com outro erro antes"]++;
    return;
  }
  if (typeof wanted.exit === "string") return fail(number, `o programa de antes terminou com ${wanted.exit}`, base, base);
  const got = await behaviour(after, worker);
  if (got === null) return fail(number, "check aceitou, e build não", before, after);
  if (got.exit === "SIGTERM") return void slow.push({ number, before, after, wanted, told: first.stderr });
  // Only that of a case that ends with 105 on purpose can end with 105, and equal. In the others, it is the ceiling.
  if ((isFull(got) || isFull(wanted)) && !(exhausting.has(base) && got.exit === 105 && wanted.exit === 105)) {
    counts["no teto de memória"]++;
    return fail(number, `bateu no teto de memória; o original saiu com ${wanted.exit}`, before, after);
  }
  if (isUnmade(base, before, wanted, got)) return void counts["conversão que saía dos limites"]++;
  compare(number, before, after, wanted, got, first.stderr);
}
async function testHidden(number: number, worker: number, before: string): Promise<void> {
  const hidden = hide(before);
  if (hidden === null) return;
  const file = join(folder, `case-${worker}.ty`);
  writeFileSync(file, before, "latin1");
  const known = messagesOf(await start([compiler, "check", file]));
  if (known.length === 0 || known.some((one) => one < "T0200" || one.startsWith("T0204"))) return; // the syntax hides others
  writeFileSync(file, hidden.text, "latin1");
  const outcome = await start([compiler, "check", file, "--fix"]);
  const after = readFileSync(file, "latin1");
  if (after === hidden.text) return;
  counts["com outro erro"]++;
  writeFileSync(file, after.replace("missing_", hidden.was), "latin1");
  const last = await start([compiler, "check", file]);
  const now = messagesOf(last);
  // Only those of thrown errors: one more effect in the caller has a fix, and the rest may be silent
  // because it depends on a variable of the wrong statement.
  const isFresh = (one: string) => one.startsWith("T050") && !known.includes(one);
  const fresh = now.find(isFresh);
  if (fresh === undefined) return;
  // The hidden name can be that of the fixed function itself: the text that the compiler read does not cite it there.
  // So the new errors have to be in the statement with that name or in the declaration that changed.
  const header = (text: string) => new RegExp(`^(?:export )?function ${hidden.was}\\b[^\\n]*?\\{`, "m").exec(text);
  const [old, changed] = [header(hidden.text), header(after)];
  const lineAt = (at: number) => after.slice(0, at).split("\n").length;
  const places = [lineAt(after.indexOf("missing_")), changed === null ? 0 : lineAt(changed.index)];
  const lines = last.stderr.split("\n").flatMap((line) => {
    const [, at, text] = /:(\d+):\d+: (T\d{4} \w+: .*)/.exec(line) ?? [];
    return text !== undefined && isFresh(messagesOf({ ...last, stderr: `: ${text}` })[0]!) ? [Number(at)] : [];
  });
  if (old?.[0] !== changed?.[0] && lines.length > 0 && lines.every((line) => places.includes(line))) {
    counts["cita a função corrigida"]++;
    return;
  }
  // A visible error can also hide others. If they appear, with the same text and on the same line, when the program is
  // repaired without the second error, that one was not what hid them. It is one round at a time, because `--fix` would
  // also fix those that appear.
  const placed = (one: Outcome) => one.stderr.split("\n").flatMap((line) => /:(\d+):\d+: (T\d{4}) \w+: (.*)/.exec(line)?.slice(1).join(" ") ?? []);
  const left = new Set(placed(last).filter((one) => isFresh(one.slice(one.indexOf(" ") + 1).replace(/line \d+/g, "line"))));
  let text = before;
  for (let round = 0; round < 50 && left.size > 0; round++) {
    writeFileSync(file, text, "latin1");
    for (const one of placed(await start([compiler, "check", file]))) left.delete(one);
    const fixes = reportsOf((await start([compiler, "check", file, "--json"])).stdout).flatMap(({ fix }) => (fix && !fix.review ? [fix] : []));
    if (fixes.length === 0) break;
    text = applyFix(Buffer.from(text, "latin1"), fixes[0]!, file).toString("latin1");
  }
  if (left.size === 0) {
    counts["escondidos por um erro à vista"]++;
    return;
  }
  fail(number, `apareceu ${fresh}, que o outro erro escondia; antes: ${known.join("; ")}\n${outcome.stderr}`, hidden.text, after);
}
const plans = Array.from({ length: Number(options.count) }, () => {
  const base = pick(sources);
  let before = base;
  const slipsHere = 1 + (below(3) ? 0 : below(4));
  for (let n = slipsHere; n > 0; n--) before = spoil(before);
  return { base, before, isAlone: slipsHere === 1 };
});
{ // from seed 16492116: the repaired one gives what is written, and not what the original gave
  const base = readFileSync(join(root, "tests/programs/binary-heap/main.ty"), "latin1");
  const before = base.replace("sum * 31 + u64(event.time ^ event.id)", "sum * 31 + event.time ^ event.id");
  regrouped.add(before);
  await test(-1, 0, { base, before, isAlone: true });
  // from seed 13496998: without the end, the function calls itself with the whole list, until memory runs out
  const sorting = readFileSync(join(root, "tests/programs/merge-sort/main.ty"), "latin1");
  const cut = sorting.replace("values.slice(0, middle)", "values.slice(0, )");
  if (!losesEnd("  const left = sorted(values.slice(0, ", "));") || losesEnd("sorted(values.slice(", "));")) throw new Error("losesEnd errou");
  regrouped.add(cut);
  endless.add(cut);
  await test(-2, 0, { base: sorting, before: cut, isAlone: true });
  const text = readFileSync(join(folder, "case-0.ty"), "latin1");
  if (text !== sorting.replace("values.slice(0, middle)", "[...values]")) throw new Error(`o slice sem fim foi consertado de outro jeito: ${text}`);
  if (counts["no teto de memória"] !== 1) throw new Error("o slice sem fim não bateu no teto de memória");
  if (counts["outra conta"] !== 2 || counts["que a versão publicada não compila"] !== 0) throw new Error("o caso fixo não foi comparado com a versão publicada");
}
if (exhausting.size !== 1) throw new Error(`${exhausting.size} casos terminam com 105, e devia ser um`);
let next = 0;
await Promise.all([0, 1, 2, 3].map(async (worker) => {
  while (next < plans.length) {
    const number = next++;
    if (number % 4 === 0) {
      await testHidden(number, worker, plans[number]!.isAlone && number % 8 === 0 ? throwMore(plans[number]!.base) : plans[number]!.before);
      continue;
    }
    if (plans[number]!.before !== plans[number]!.base) await test(number, worker, plans[number]!);
  }
}));
if (slow.length > 0) console.log(`${slow.length} programas esgotaram o tempo, e rodam de novo, um de cada vez: ${slow.map((one) => one.number).join(", ")}`);
if (slow.length > SLOW_LIMIT) {
  failures++;
  console.log(`FALHOU mais de ${SLOW_LIMIT} programas esgotaram o tempo`);
}
for (const { number, before, after, wanted, told } of slow.slice(0, SLOW_LIMIT)) {
  const got = await behaviour(after, 0, 60_000);
  if (got === null) fail(number, "check aceitou, e build não", before, after);
  else {
    if (isFull(got)) counts["no teto de memória"]++;
    compare(number, before, after, wanted, got, told);
  }
}
if (counts["outra conta"] - 2 > Math.ceil(plans.length / 100)) {
  failures++;
  console.log(`FALHOU ${counts["outra conta"]} consertos comparados só com a versão publicada, e o limite é 1 em 100`);
}
rmSync(folder, { recursive: true, force: true });
console.log(`${plans.length} programas, ${failures} falhas: ${JSON.stringify(counts)}, erros eliminados: ${JSON.stringify(Object.fromEntries([...fixed].sort()))}`);
process.exit(failures ? 1 : 0);
