// Corrupted inputs: damages valid programs and demands that the compiler refuse or accept,
// without ever hanging or crashing. In the Types-0 programs, the seed compiler has to refuse for the
// same reason, at the same position, with its own message. The exception is what it refuses by syntax (T0102) and the words that Types-1 reserved: the
// comparison is skipped, and the test shows how many there were. The programs of Types-1 have nothing to
// compare with, nor do those of Types-2: those still accepted run, with and without a collection at each allocation, and
// have to end well and give the same output.
// Usage: node compiler/test/mutate.ts [--seed N] [--count N]
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { FUNCTIONS, PLACED, commonOf, covering, uncovered } from "./covered.ts";
import { applyFix, reportsOf } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "4500" } },
});
const root = resolve(import.meta.dirname, "../..");
const compiler = join(root, "build/linux-x64/types");
const seedCompiler = join(root, "build/seed/types0");
const folder = mkdtempSync(join(tmpdir(), "types-mutate-"));
const cases = (name: string) => readFileSync(join(import.meta.dirname, name), "latin1").split(/^=== .*\n/m).slice(1).map((text) => {
  const clean = text.replace(/^--- .*\n/gm, "").replace("\xc2\xa7", "").replace("#nomain\n", "");
  return clean.includes("function main") ? clean : `${clean}export function main(): void { }\n`;
});
const programs = readdirSync(join(root, "tests/programs")).map((name) => readFileSync(join(root, "tests/programs", name, "main.ty"), "latin1"));
const old = (text: string) => {
  writeFileSync(join(folder, "source.ty"), text, "latin1");
  return spawnSync(seedCompiler, ["check", join(folder, "source.ty")]).status === 0;
};
const sources = [...programs.filter(old), ...cases("rejected.txt")]; // from Types-0
const sources1 = [...programs.filter((text) => !old(text)), ...cases("rejected-1.txt")];
for (const text of cases("programs-1.txt")) sources1.push(text.replace(/^--- [^]*/m, ""));
const sources2 = cases("rejected-2.txt");
for (const text of cases("programs-2.txt")) sources2.push(text.replace(/^--- [^]*/m, ""));
const split = (list: string[]) => list.join(" ").match(/[A-Za-z_]\w*|\d[\w.]*|"[^"\n]*"|[^\s\w]+/g)!;
const words = split(sources);
const words1 = [...words, ...split(sources1)];
const words2 = [...words1, ...split(sources2)];

const sort = (word: string) => (/^[A-Za-z_]/.test(word) ? "nome" : /^\d/.test(word) ? "número" : word.length === 1 ? "sinal" : "sinais");

let state = Number(options.seed);
const below = (n: number) => {
  // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
};
// Whether the code uses one of the words that Types-1 reserved, not counting strings and comments.
function reserved(text: string): boolean {
  const code = text.replace(/"(?:\\.|[^"\\\n])*"?|\/\/.*|\/\*[^]*?(?:\*\/|$)/g, " ");
  return /\b(interface|null|default)\b/.test(code);
}
// A damaged program may not end, or may keep more and more: there are time and memory limits.
// Returns what is wrong.
function execute(): string {
  const outcomes = ["0", "1"].map((stress) => {
    const env = { TYPES_GC_STRESS: stress, TYPES_HEAP_LIMIT: "50000000" };
    return spawnSync(join(folder, "case"), [], { cwd: folder, env, input: "um\ndois 3\n", timeout: 2000, maxBuffer: 1 << 26 });
  });
  ran++;
  // Ending without reading the input gives EPIPE, which is not a problem of the program.
  if (outcomes.some((o) => /ETIMEDOUT|ENOBUFS/.test(String((o.error as NodeJS.ErrnoException | undefined)?.code)))) {
    slow++;
    return "";
  }
  const [plain, stressed] = outcomes.map((o) => ({ status: o.status, signal: o.signal, stdout: o.stdout.toString("latin1"), stderr: o.stderr.toString("latin1") }));
  if (plain!.signal || stressed!.signal) return `sinal ${plain!.signal ?? stressed!.signal}`;
  if (plain!.status === 105 || stressed!.status === 105) return ""; // the limit counts the garbage in a different way
  if (JSON.stringify(plain) !== JSON.stringify(stressed)) return `${JSON.stringify(plain)} e, coletando sempre, ${JSON.stringify(stressed)}`;
  const good = plain!.status === 101 ? /^defect D\d{4} / : /alloc live=0 peak=\d+ count=\d+\n$/;
  return good.test(plain!.stderr) ? "" : `saída de erro ${plain!.stderr}`;
}
// Position, code and name of the error. The text of the message is each compiler's own. The seed compiler only
// reports the first one, which has to be among those of the other.
const isSame = (found: string, wanted: string) => found === wanted || found.split("\n").some((line) => reason(line) === reason(wanted));
const reason = (text: string) => text.match(/^.*?:\d+:\d+: T\d{4} \w+/)?.[0] ?? text;
const seen: Record<string, number> = {};
let failures = 0;
const excused = { T0102: 0, "palavra reservada": 0 };
let ran = 0;
let renamed = 0; // inputs with a function used as a value
let slow = 0;
let compared = 0; // operators of strings replaced
let printed = 0; // `print` of f64 replaced
let named = 0; // names of predefined functions replaced
let changed = 0; // predefined functions that the program changes without declaring, replaced
let labels = 0; // words with a place of their own replaced in raw functions
let updated = 0; // `for` without the update, which gained one
let generic = 0; // comparisons that look like a generic call
// Where the line and the column of an error start.
function placeOf(text: string, [, line, column]: RegExpExecArray): number {
  return text.split("\n").slice(0, Number(line) - 1).reduce((sum, part) => sum + part.length + 1, 0) + Number(column) - 1;
}
let fixes = 0;
// Suggestions that were not applied, by code. mistakes.ts applies one of each code and runs the
// resulting program: here, a code that is not there is a failure.
const left: Record<string, number> = {};
const suggested = new Set(["mistakes.txt", "mistakes-std.txt"].flatMap((name) => [...readFileSync(join(import.meta.dirname, name), "utf8").matchAll(/^=== (T\d{4}) review /gm)]).map((found) => found[1]));
let tried = 0; // at the fifth failure, the test stops
for (let i = 0; i < Number(options.count) && failures < 5; i++, tried++) {
  const isOld = i % 3 === 0;
  const [from, some] = isOld ? [sources, words] : i % 3 === 1 ? [sources1, words1] : [sources2, words2];
  let text = from[below(from.length)]!;
  if (i % 6 === 0) text = covering(text, FUNCTIONS, below);
  for (let n = below(3) ? 1 : 1 + below(4); n > 0; n--) {
    const at = below(text.length + 1);
    const size = below(below(4) === 0 ? 200 : 6);
    const kind = below(10) ? 3 + below(2) : below(3);
    if (kind === 0) text = text.slice(0, at) + text.slice(at + size);
    else if (kind === 1) text = text.slice(0, at) + String.fromCharCode(below(256)) + text.slice(at + 1);
    else if (kind === 2) text = text.slice(0, at) + text.slice(at, at + size) + text.slice(at);
    else {
      // replaces a whole word, which gets past the lexer
      const found = [...text.matchAll(/[A-Za-z_]\w*|\d[\w.]*|[^\s\w]+/g)];
      if (!found.length) continue;
      const target = found[below(found.length)]!;
      let word = some[below(some.length)]!;
      // In those of Types-2, by one of the same kind, to get past the parser more often too.
      if (from === sources2 && kind === 3) while (sort(word) !== sort(target[0])) word = some[below(some.length)]!;
      text = text.slice(0, target.index) + word + text.slice(target.index + (kind === 3 ? target[0].length : 0));
    }
  }
  // The functions and errors that Types-1 already brings are unknown names to the seed compiler: here
  // they become a name that neither knows, and the answer still has to be the same.
  if (isOld) text = text.replace(/(?<![\w.])(args|readAll|readLine|readText|writeText|textOf|parse|checked|Math|Array|Overflow|DivisionByZero|OutOfRange)\b/g, "unknown$1");
  // A one-byte string counts as u8 since Types-1, and the seed compiler refuses it: here it comes to have two.
  if (isOld) text = text.replace(/"([^"\\\n]|\\[^\n])"/g, '"$1$1"');
  // A function without a call is a value since Types-2, and the seed compiler refuses it: it also becomes a name that
  // neither knows. The calls stay as they are. rejected-2.txt checks these refusals.
  if (isOld) {
    const before = text;
    for (const [, name] of before.matchAll(/\bfunction\s+([A-Za-z_]\w*)/g)) text = text.replace(new RegExp(`(?<!\\bfunction\\s+)(?<![\\w.])${name}\\b(?!\\s*\\()`, "g"), "unknown$&");
    if (text !== before) renamed++;
  }
  const file = join(folder, "case.ty");
  writeFileSync(file, text, "latin1");
  // `a<b>(c)` is a generic call since Types-2, with an error of its own if `a` is not one. The `<` becomes
  // `-`, and the answer also has to be the same. rejected-2.txt checks this error.
  while (isOld) {
    const found = /:(\d+):(\d+): T0302 type_mismatch: .* is not a generic function, so it takes no types/.exec(spawnSync(compiler, ["check", file], { encoding: "latin1", timeout: 5000 }).stderr);
    const at = found ? text.indexOf("<", placeOf(text, found)) : -1;
    if (at < 0) break;
    text = `${text.slice(0, at)}-${text.slice(at + 1)}`;
    writeFileSync(file, text, "latin1");
    generic++;
  }
  // Strings are compared and joined since Types-1, and the seed compiler refuses the operator. It becomes `-`, which
  // neither accepts on strings, and the answer still has to be the same.
  while (isOld) {
    const found = /:(\d+):(\d+): T0302 type_mismatch: operator not defined, found string/.exec(spawnSync(seedCompiler, ["check", file], { encoding: "utf8", timeout: 5000 }).stderr);
    const at = found ? placeOf(text, found) : 0;
    const operator = /^(?:[=!]==|[<>]=?(?![<>=])|\+=?)/.exec(text.slice(at))?.[0];
    if (!found || !operator) break;
    text = text.slice(0, at) + (operator === "+=" ? "-=" : "-") + text.slice(at + operator.length);
    writeFileSync(file, text, "latin1");
    compared++;
  }
  // Since 0.3.1, the name of a predefined function can be the program's. Where it is, a common name takes its
  // place, and the answer still has to be the same. Without it, the program can only be accepted if it also is with it.
  // Runs again at each fix applied: the error that it removes could hide the declaration from the seed compiler.
  let covered = ""; // what was accepted only before the replacement
  const uncover = () => {
    // `print` receives f64 since Types-1, and the seed compiler refuses it at the start of the argument. Only that call
    // becomes one of a name that neither knows, and the answer still has to be the same.
    // rejected-1.txt checks the wrong use of a `print` of f64.
    while (isOld) {
      const found = /:(\d+):(\d+): T0302 type_mismatch: found f64\n/.exec(spawnSync(seedCompiler, ["check", file], { encoding: "utf8", timeout: 5000 }).stderr);
      const at = found ? placeOf(text, found) : 0;
      const call = /(?<![\w.])print\s*\(\s*$/.exec(text.slice(0, at));
      if (!found || !call) break;
      text = `${text.slice(0, call.index)}unknown${text.slice(call.index)}`;
      writeFileSync(file, text, "latin1");
      printed++;
    }
    // Since Types-3 the `for` asks for the update, and the seed compiler accepts it without one: it gains a call that neither
    // knows, and the answer still has to be the same. rejected-3.txt checks this refusal.
    while (isOld) {
      const found = /:(\d+):(\d+): T0102 syntax_error: this `for` has no update/.exec(spawnSync(compiler, ["check", file], { encoding: "latin1", timeout: 5000 }).stderr);
      if (!found) break;
      const at = placeOf(text, found);
      text = `${text.slice(0, at)}unknown()${text.slice(at)}`;
      writeFileSync(file, text, "latin1");
      updated++;
    }
    let labelled: string | null = null; // the text before the first replacement of a label
    while (isOld) {
      const { stderr } = spawnSync(seedCompiler, ["check", file], { encoding: "utf8", timeout: 5000 });
      // In a raw function, raw, own, ref, throws and uses can be labels too, and the seed compiler refuses them: one at a time.
      const label = /:(\d+):(\d+): T0701 invalid_raw: (\w+)\n/.exec(stderr);
      if (label && PLACED.includes(label[3]!)) {
        labelled ??= text;
        const at = placeOf(text, label);
        text = text.slice(0, at) + commonOf(label[3]!) + text.slice(at + label[3]!.length);
        writeFileSync(file, text, "latin1");
        labels++;
        continue;
      }
      const word = /: T0202 duplicate_name: (\w+)\n/.exec(stderr)?.[1];
      const next = word && FUNCTIONS.includes(word) ? uncovered(text, word, true) : text;
      if (next === text) break;
      const [before, after] = [text, next].map((one) => {
        writeFileSync(file, one, "latin1");
        return spawnSync(compiler, ["check", file], { encoding: "latin1", timeout: 5000 });
      });
      if (before!.status === 0 && after!.status !== 0) covered = `aceito só com ${word}: ${after!.stderr}`;
      text = next;
      named++;
    }
    // If the program changes a predefined function that it does not declare, as in `free++`, the compiler says only this about
    // the name, and the seed compiler reports its first use as a value. Outside the calls, it becomes a name that neither knows,
    // and the answer still has to be the same.
    while (isOld) {
      const word = /: T0302 type_mismatch: (\w+)\n/.exec(spawnSync(seedCompiler, ["check", file], { encoding: "utf8", timeout: 5000 }).stderr)?.[1];
      if (!word || !FUNCTIONS.includes(word)) break;
      if (!spawnSync(compiler, ["check", file], { encoding: "latin1", timeout: 5000 }).stderr.includes(`: T0201 unknown_name: \`${word}\` is not declared`)) break;
      text = text.replace(new RegExp(`(?<![\\w.])${word}\\b(?!\\s*\\()`, "g"), "unknown$&");
      writeFileSync(file, text, "latin1");
      changed++;
    }
    if (labelled !== null) {
      const [before, after] = [labelled, text].map((one) => {
        writeFileSync(file, one, "latin1");
        return spawnSync(compiler, ["check", file], { encoding: "latin1", timeout: 5000 });
      });
      if (before!.status === 0 && after!.status !== 0) covered = `aceito só com o nome do rótulo: ${after!.stderr}`;
    }
  };
  uncover();
  // The seed compiler does not check the ref mark in the call: the comparison comes after applying the fixes. The
  // other suggestions are left out, because they can bring a name that the seed compiler does not know, such as `args`, except
  // that of the `for` without an update, which the seed compiler still accepts: it only becomes `while`.
  for (let n = 0; n < 100; n++) {
    const { status, stdout } = spawnSync(compiler, ["check", file, "--json"], { encoding: "utf8", timeout: 5000 });
    const reports = status === 1 ? reportsOf(stdout) : [];
    const fix = reports.find((one) => one.fix && (!one.fix.review || one.code === "T0417" || one.message.startsWith("this `for` has no update")))?.fix;
    if (!fix) {
      for (const { code } of reports.filter((one) => one.fix)) {
        left[code] = (left[code] ?? 0) + 1;
        if (!suggested.has(code)) {
          failures++;
          console.log(`FALHOU mistakes.txt e mistakes-std.txt não têm uma sugestão de ${code}\n${text}`);
        }
      }
      break;
    }
    fixes++;
    text = applyFix(Buffer.from(text, "latin1"), fix, file).toString("latin1");
    writeFileSync(file, text, "latin1");
    uncover();
  }
  const result = spawnSync(compiler, ["build", file, "-o", join(folder, "case"), ...(isOld ? [] : ["--debug-alloc"])], { encoding: "utf8", timeout: 5000 });
  const wanted = spawnSync(seedCompiler, ["check", file], { encoding: "utf8", timeout: 5000 });
  const code = result.status === 1 ? result.stderr.match(/T\d{4}/)?.[0] : result.status;
  seen[String(code)] = (seen[String(code)] ?? 0) + 1;
  const excuse = !isOld ? null : wanted.stderr.includes(": T0102 ") ? "T0102" : reserved(text) ? "palavra reservada" : null;
  if (excuse && (result.status !== wanted.status || !isSame(result.stderr, wanted.stderr))) excused[excuse]++;
  let broken = covered;
  if (!isOld && result.status === 0) broken = execute();
  if (broken || result.signal || ![0, 1, 3].includes(result.status!) || code === undefined || (isOld && !excuse && (result.status !== wanted.status || !isSame(result.stderr, wanted.stderr)))) {
    failures++;
    const kept = join(tmpdir(), `types-mutate-${options.seed}-${i}.ty`);
    writeFileSync(kept, text, "latin1");
    console.log(`FALHOU ${kept}: ${broken} ${result.signal ?? result.status} ${result.stderr.slice(0, 200)}; semente: ${wanted.signal ?? wanted.status} ${wanted.stderr.slice(0, 200)}`);
  }
}
rmSync(folder, { recursive: true });
console.log(`${tried} entradas, ${failures} falhas, ${fixes} correções aplicadas, sugestões deixadas de fora: ${JSON.stringify(left)}, respostas diferentes da semente dispensadas: ${JSON.stringify(excused)}, ${renamed} com função usada como valor trocada, ${compared} operadores de textos, ${named} nomes de funções predefinidas, ${changed} mudadas sem declarar, ${labels} rótulos, ${generic} chamadas genéricas, ${updated} \`for\` sem mudança e ${printed} \`print\` de f64 trocados, ${ran} programas executados, ${slow} sem fim: ${JSON.stringify(seen)}`);
process.exit(failures ? 1 : 0);
