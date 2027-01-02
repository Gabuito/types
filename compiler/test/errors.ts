// All the errors at once, in programs damaged at random, against the last published version.
//   1. Both give the same answer, with the same whole text. Only what differences.ts lists differs, with the part of the
//      specification that orders it. The list comes in order, without repetition.
//   2. Two mistakes in different functions: the first error that each one gives alone stays in the list with both. T0503
//      and T0505 do not count, because the function that has an error can throw more than is known.
//   3. Each fix or suggestion, applied alone, removes its error. Those of T0501 to T0601 and T0509 can only
//      bring up another of the errors about what a function throws and uses, or T0420, of a file that the thrown error
//      leaves open.
//   4. `check --fix` applies until there are no more: either the file has fewer errors, none of them new in the
//      syntax, and only suggestions and fixes that would bring another error remain, or it stays as it was, and the
//      output says so. The code and the rest of the text are those of `check` on what it ended up as.
// Then, the limits: more than 100 errors, in text and in JSON.
// Usage: node compiler/test/errors.ts [--seed N] [--count N] [--old FILE] [--keep DIR]
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { FUNCTIONS, PLACED, covering } from "./covered.ts";
import { REFERENCE, compare, examples, linesOf } from "./differences.ts";
import { rebuild, versions } from "./released.ts";
import { applyFix, compiler, reportsOf, root, workFolder, type Report } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" },
    count: { type: "string", default: "4000" },
    old: { type: "string" },
    keep: { type: "string" },
    work: { type: "string" },
  },
});
const folder = workFolder("errors");
const published = join(folder, "published");
if (!options.old) mkdirSync(published, { recursive: true });
const old = options.old ? resolve(options.old) : rebuild(REFERENCE, published).before;
if (options.keep) mkdirSync(options.keep, { recursive: true });

let state = Number(options.seed);
const below = (n: number) => {
  // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
};

const titles = new Map<string, string>();
const cases = (name: string, only = /^/) => readFileSync(join(import.meta.dirname, name), "latin1").split(/^=== /m).slice(1).filter((text) => only.test(text)).map((whole) => {
  const text = whole.slice(whole.indexOf("\n") + 1);
  const title = Buffer.from(whole.slice(0, whole.indexOf("\n")), "latin1").toString().trim();
  const clean = text.replace(/^--- [^]*/m, "").replace("\xc2\xa7", "").replace("#nomain\n", "");
  const full = clean.includes("function main") ? clean : `${clean}export function main(): void { }\n`;
  titles.set(full, title);
  return full;
});
const known = versions[REFERENCE]!.cases;
const refusals = known.filter((name) => name.startsWith("rejected"));
const written = [
  ...readdirSync(join(root, "tests/programs")).map((name) => readFileSync(join(root, "tests/programs", name, "main.ty"), "latin1")),
  ...known.filter((name) => name.startsWith("programs")).flatMap((name) => cases(name)),
  ...refusals.flatMap((name) => cases(name, /^ok /)),
];
// The right programs that the published version refuses, because they are only accepted now. Any other one is a failure.
const refused: string[] = [];
const missing = new Set<string>();
const sources = written.filter((text) => {
  writeFileSync(join(folder, "source.ty"), text, "latin1");
  if (spawnSync(old, ["check", join(folder, "source.ty")]).status === 0) return true;
  missing.add(titles.get(text) ?? text);
  return false;
});
if ([...missing].sort().join("\n") !== refused.toSorted().join("\n")) throw new Error(`a versão publicada recusa ${[...missing].join(", ")}`);
// And random programs, which have more of each thing.
const drawn = join(folder, "drawn");
for (const name of ["fuzz", "fuzz-managed", "fuzz-passing"]) {
  const made = spawnSync(process.execPath, [join(import.meta.dirname, `${name}.ts`), "--seed", String(Number(options.seed) * 10_000), "--count", "60", "--keep", join(drawn, name)]);
  if (made.status !== 0) throw new Error(`${name}.ts falhou: ${made.stdout}`);
  // Those that use what the published version does not have cannot serve as a pair.
  const files = readdirSync(join(drawn, name)).filter((file) => file.endsWith(".ty")).map((file) => join(drawn, name, file));
  sources.push(...files.filter((file) => spawnSync(old, ["check", file]).status === 0).map((file) => readFileSync(file, "latin1")));
}
// The mistakes in pairs start from a program without any.
const accepted = sources.length;
for (const name of refusals) sources.push(...cases(name, /^(?!ok )/));

type Piece = { text: string; at: number };
const pieces = (text: string): Piece[] => [...text.matchAll(/"(?:\\.|[^"\\\n])*"|[A-Za-z_]\w*|\d[\w.]*|=>|===|!==|&&|\|\||\?\?|[^\s\w]/g)].map((m) => ({ text: m[0], at: m.index }));
const words = pieces(sources.join("\n")).map((piece) => piece.text);
const sort = (word: string) => (/^[A-Za-z_]/.test(word) ? "nome" : /^\d/.test(word) ? "número" : word[0] === '"' ? "texto" : "sinal");
// The mistakes of whoever writes, for which there is a fix: without `;`, without `try` or with an extra one, without
// part of the signature, a name with one letter changed, another integer size, an extra default.
const slips: [RegExp, (found: string) => string][] = [
  [/;/g, () => ""],
  [/\btry (?!\{)/g, () => ""],
  [/\w+\(/g, (found) => `try ${found}`],
  [/ uses [\w.]+(, [\w.]+)*(?= \{)/g, () => ""],
  [/(?<= uses )[\w.]+, /g, () => ""],
  [/ throws \w+( \| \w+)*(?= (\{|uses))/g, () => ""],
  [/(?<= throws )\w+ \| /g, () => ""],
  [/\b[A-Za-z]\w{3,}/g, (found) => {
    const i = below(found.length - 1);
    return found.slice(0, i) + (below(2) ? found[i + 1]! + found[i]! : "q" + found[i + 1]!) + found.slice(i + 2);
  }],
  [/\b([iu](8|16|32|64)|usize)\b/g, () => ["u8", "u16", "u32", "u64", "usize", "i8", "i16", "i32", "i64"][below(9)]!],
  [/===|!==/g, (found) => found.slice(0, 2)],
  [/\b(let|const|null)\b/g, (found) => (found === "null" ? "undefined" : "var")],
  [/(?<=\b(break|return[^;{}]*);\s*)\}/g, (found) => `default: ${below(2) ? "break;" : "{}"} ${found}`],
];
const slip = (text: string, from: number, to: number): string => {
  const [pattern, change] = slips[below(slips.length)]!;
  const found = [...text.matchAll(pattern)].filter((one) => one.index >= from && one.index + one[0].length <= to);
  if (!found.length) return text;
  const one = found[below(found.length)]!;
  return text.slice(0, one.index) + change(one[0]) + text.slice(one.index + one[0].length);
};
const spoil = (text: string, from: number, to: number): string => {
  if (below(2)) return slip(text, from, to);
  const found = pieces(text).filter((piece) => piece.at >= from && piece.at < to);
  if (!found.length) return text;
  const target = found[below(found.length)]!;
  const end = target.at + target.text.length;
  const kind = below(10);
  if (kind === 0) return text.slice(0, target.at) + text.slice(end); // removes
  if (kind === 1) return text.slice(0, target.at) + words[below(words.length)]! + text.slice(end); // replaces by anything
  if (kind === 2) return text.slice(0, target.at) + found[below(found.length)]!.text + " " + text.slice(target.at); // puts
  let word = "";
  const near = kind < 7 ? found.map((piece) => piece.text) : words; // replaces by one of the same kind
  for (let i = 0; i < 50 && (word === "" || word === target.text || sort(word) !== sort(target.text)); i++) word = near[below(near.length)]!;
  return text.slice(0, target.at) + word + text.slice(end);
};
// The body of each function declared in the file, without the braces.
const bodies = (text: string): [number, number][] => {
  const list: [number, number][] = [];
  let depth = 0, start = -1, isFunction = false, angles = 0;
  for (const { text: word, at } of pieces(text)) {
    if (depth === 0 && word === "function") [isFunction, angles] = [true, 0];
    if (depth === 0 && isFunction) angles += word === "<" ? 1 : word === ">" ? -1 : 0;
    if (depth === 0 && isFunction && angles > 0) continue;
    if (word === "{" && depth++ === 0) start = at + 1;
    if (word === "}" && --depth === 0) {
      if (isFunction && !text.slice(0, start).endsWith("limit")) list.push([start, at]);
      isFunction = false;
    }
  }
  return list;
};

type Outcome = { status: number | string; errors: string[]; text: string };
const limits = { cwd: folder, env: { ...process.env, TYPES_HEAP_LIMIT: "2000000000" } };
function check(binary: string, file: string, ...more: string[]): Promise<Outcome> {
  return new Promise((done) => {
    const child = spawn(binary, ["check", file, ...more], limits);
    let text = "";
    const timer = setTimeout(() => child.kill("SIGKILL"), 10_000);
    child.stderr.on("data", (part) => (text += part.toString("latin1")));
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      done({ status: code ?? signal ?? "?", errors: [...text.matchAll(/^[^\n]*?:(\d+:\d+): (T\d{4}) /gm)].map((m) => `${m[1]} ${m[2]}`), text });
    });
  });
}
let failures = 0;
const codes = new Map<string, number>();
const fixes = new Map<string, number>();
const totals = { iguais: 0, aceitos: 0, "com mais de um erro": 0, "com uma diferença da lista": 0, pares: 0, "sem par por um ' solto": 0, "não suportados": 0, "--fix sem efeito": 0, "--fix de tudo": 0, "--fix de uma parte": 0, "correções que --fix não aceita": 0, "correções que passam de um limite": 0, "escondidos por outro erro": 0, "com a outra mensagem de um nome": 0, "escondidos pela instrução anterior": 0, "sem o T0504 de um catch": 0, "depois dos 100 mostrados": 0, "mostrados por uma correção de sintaxe": 0 };
const differences = new Map<string, number>();
function fail(title: string, text: string, message: string) {
  failures++;
  if (failures <= 40) console.log(`FALHOU ${title}: ${message.slice(0, 700)}`);
  if (options.keep) writeFileSync(join(options.keep, `${title}.ty`), text, "latin1");
}
const offset = (text: Buffer, at: string) => {
  const [line, column] = at.split(":").slice(-2).map(Number) as [number, number];
  let start = 0;
  for (let i = 1; i < line; i++) start = text.indexOf(10, start) + 1;
  return start + column - 1;
};
const json = (file: string) => new Promise<Report[] | string>((done) => {
  const child = spawn(compiler, ["check", file, "--json"], limits);
  const parts: Buffer[] = [];
  let said = "";
  child.stdout.on("data", (part) => parts.push(part));
  child.stderr.on("data", (part) => (said += part.toString("latin1")));
  child.on("close", (code, signal) => {
    if (code !== 0 && code !== 1) return done(`${code ?? signal} ${said.trim()}`);
    try {
      done(reportsOf(Buffer.concat(parts).toString("latin1")));
    } catch (error) {
      done(`${error} ${Buffer.concat(parts)}`);
    }
  });
});
const flow = /^T0(50[1-5]|601)$/;
// The T0420 of a file that the error thrown there leaves open: it comes after the call, in the same function.
const leavesOpen = (text: Buffer, call: number, at: number) => at > call && !/^(?:export )?(?:function|class|interface|test)\b/m.test(text.subarray(call, at).toString("latin1"));
async function mends(file: string, title: string, whole: string): Promise<void> {
  const text = Buffer.from(whole, "latin1");
  writeFileSync(file, text);
  const reports = await json(file);
  if (typeof reports === "string") return fail(title, whole, `--json: ${reports}`);
  for (const report of reports.filter((one) => one.fix !== undefined).slice(0, 4)) {
    const fix = report.fix!;
    const fixed = applyFix(text, fix, file);
    writeFileSync(file, fixed);
    const kind = `${report.code}${"review" in fix ? " sugestão" : ""}`;
    fixes.set(kind, (fixes.get(kind) ?? 0) + 1);
    const after = await json(file);
    const what = `${report.code} ${report.at} ${report.message} ${JSON.stringify(fix)}`;
    // With the right name, the program goes past the limit of error types, and there is no list to compare.
    if (after === "3 types: not supported by this compiler: more than 63 kinds of error") {
      totals["correções que passam de um limite"]++;
      continue;
    }
    if (typeof after === "string") return fail(title, whole, `${what}: ${after}`);
    const at = offset(text, report.at);
    const moved = offset(text, fix.at) <= at ? at + Buffer.byteLength(fix.insert) - fix.remove : at;
    const stays = after.find((one) => one.code === report.code && one.message === report.message && [at, moved].includes(offset(fixed, one.at)));
    if (stays) return fail(title, whole, `continua depois da correção: ${what}`);
    if (flow.test(report.code) || report.code === "T0509") {
      const before = new Map<string, number>();
      for (const one of reports) before.set(one.code, (before.get(one.code) ?? 0) + 1);
      // The list shows the first 100, in order: without one of them, one that was already there and did not show enters at the end.
      const last = offset(text, reports.at(-1)!.at);
      const end = reports.length < 100 ? Infinity : offset(text, fix.at) <= last ? last + Buffer.byteLength(fix.insert) - fix.remove : last;
      for (const one of after) {
        if (offset(fixed, one.at) > end) {
          totals["depois dos 100 mostrados"]++;
          continue;
        }
        const left = (before.get(one.code) ?? 0) - 1;
        before.set(one.code, left);
        if (left < 0 && !flow.test(one.code) && !(report.code === "T0501" && one.code === "T0420" && leavesOpen(fixed, moved, offset(fixed, one.at)))) return fail(title, whole, `a correção traz ${one.code} ${one.at} ${one.message}: ${what}`);
      }
    }
  }
}
async function fixAll(file: string, title: string, whole: string): Promise<void> {
  writeFileSync(file, whole, "latin1");
  const before = await json(file);
  const outcome = await check(compiler, file, "--fix");
  const text = readFileSync(file, "latin1");
  const again = await check(compiler, file);
  const after = await json(file);
  const told = outcome.text.replace(/^types: --fix changed no file\r?\n/, "");
  if ((told === outcome.text) === (text === whole)) return fail(title, whole, `--fix ${text === whole ? "não diz que nada mudou" : "diz que nada mudou"}: ${outcome.text}`);
  if (outcome.status !== again.status || told !== again.text) return fail(title, whole, `--fix termina com ${outcome.status} ${told}, e check, com ${again.status} ${again.text}`);
  if (typeof before === "string" || typeof after === "string") return fail(title, whole, `${before} ${after}`);
  if (text === whole) return void totals["--fix sem efeito"]++;
  totals[after.length === 0 ? "--fix de tudo" : "--fix de uma parte"]++;
  if (after.length >= before.length) return fail(title, whole, `--fix gravou com ${after.length} erros, e eram ${before.length}: ${again.text}`);
  const syntax = (list: Report[]) => list.filter((one) => one.code < "T0200").length;
  if (syntax(after) > syntax(before) && syntax(before) === 0) return fail(title, whole, `--fix trouxe um erro de sintaxe: ${again.text}`);
  const left = after.find((one) => one.fix !== undefined && !("review" in one.fix));
  // A function would throw more, and what remains can hide that its caller does not handle the error. Only holds for an error
  // that was already there: one that the fix brought would be a failure.
  const isThrown = left !== undefined && (left.code === "T0501" || left.code === "T0502");
  const line = (one: Report) => one.at.split(":").at(-2);
  const wasThere = (list: Report[]) => list.some((one) => one.code === left!.code && one.message === left!.message && line(one) === line(left!));
  // Or that only a missing ; hid (section 12 of Types-3): then the syntax corrections show it with no other one.
  const shown = async () => {
    const source = Buffer.from(whole, "latin1");
    const syntaxFixes = before.flatMap((one) => one.code < "T0200" && one.fix !== undefined && !("review" in one.fix) ? [one.fix] : []).sort((a, b) => offset(source, b.at) - offset(source, a.at));
    let other = whole;
    for (const fix of syntaxFixes) other = applyFix(Buffer.from(other, "latin1"), fix, file).toString("latin1");
    writeFileSync(file, other, "latin1");
    const list = await json(file);
    writeFileSync(file, text, "latin1");
    return syntaxFixes.length > 0 && typeof list !== "string" && wasThere(list);
  };
  if (isThrown && !wasThere(before)) {
    if (!(await shown())) return fail(title, whole, `--fix trouxe ${left.code} ${left.at} ${left.message}: ${JSON.stringify(before)}`);
    totals["mostrados por uma correção de sintaxe"]++;
  }
  const hides = isThrown && after.length > 1;
  if (left && !hides) { // only one that does not remove the error or brings another
    totals["correções que --fix não aceita"]++;
    writeFileSync(file, applyFix(Buffer.from(text, "latin1"), left.fix!, file));
    const alone = await check(compiler, file, "--fix");
    const known = new Set(after.map((one) => `${one.code} ${one.message}`));
    const last = await json(file);
    if (typeof last === "string") return fail(title, whole, `${alone.text} ${last}`);
    if (last.length < after.length && last.every((one) => known.has(`${one.code} ${one.message}`))) fail(title, whole, `--fix deixou uma correção: ${JSON.stringify(left)}`);
  }
}
const place = (error: string) => error.split(/[: ]/).slice(0, 2).map(Number) as [number, number];
const ordered = (list: string[]) => list.every((one, i) => {
  if (i === 0) return true;
  const [a, b] = [place(list[i - 1]!), place(one)];
  return a[0] < b[0] || (a[0] === b[0] && (a[1] < b[1] || (a[1] === b[1] && list[i - 1]! < one)));
});

// `print<u8>(1)` says that `print` is not declared only if the file does nothing but call it. If the other mistake leaves it without
// its parentheses, as in `b[print 0]`, the same place says that it is not a generic function. This leaves with issue 176.
function hasOtherMessage(alone: string, both: string, text: string, whole: string): boolean {
  const [, at, name] = /^\S*?:(\d+:\d+): T0201 unknown_name: `(\w+)` is not declared$/.exec(alone.split("\n")[0]!) ?? [];
  if (name === undefined) return false;
  const uncalled = new RegExp(`\\b${name}\\b(?!\\s*[(<])`);
  return !uncalled.test(text) && uncalled.test(whole)
    && both.split("\n").some((one) => one.endsWith(`:${at}: T0302 type_mismatch: \`${name}\` is not a generic function, so it takes no types`));
}

async function test(number: number, worker: number, plan: { base: string; whole: string; alone: string[]; names: string[] }) {
  const file = join(folder, `case-${worker}.ty`);
  const title = `${options.seed}-${number}`;
  writeFileSync(file, plan.whole, "latin1");
  const found = await check(compiler, file);
  if (![0, 1, 3].includes(found.status as number)) return fail(title, plan.whole, `${found.status} ${found.text}`);
  if (/:0:0:/.test(found.text)) return fail(title, plan.whole, `um erro sem posição: ${found.text}`);
  if (/ on line 0\b/.test(found.text)) return fail(title, plan.whole, `fala da linha 0: ${found.text}`);
  if (found.status === 1 && found.errors.length === 0) return fail(title, plan.whole, "recusado sem nenhum erro");
  if (!ordered(found.errors)) return fail(title, plan.whole, `fora de ordem ou repetido: ${found.text}`);
  if (found.status === 1) {
    await mends(file, title, plan.whole);
    await fixAll(file, title, plan.whole);
  }
  writeFileSync(file, plan.whole, "latin1"); // --fix changed the file
  const first = await check(old, file);
  if (first.status === 3 || found.status === 3) totals["não suportados"]++;
  const { failures: left, used } = compare(first.text, found.text, plan.whole);
  // A program only comes to be refused, or accepted, because of what the list says.
  const isListed = used.length > 0 && [first.status, found.status].every((status) => status === 0 || status === 1);
  for (const one of used) differences.set(one, (differences.get(one) ?? 0) + 1);
  if (left.length > 0 || (first.status !== found.status && !isListed)) return fail(title, plan.whole, `de ${first.status} para ${found.status}\n${left.join("\n")}`);
  if (used.length > 0) totals["com uma diferença da lista"]++;
  else if (first.status === 0) totals.aceitos++;
  else totals.iguais++;
  if (found.errors.length > 1) totals["com mais de um erro"]++;
  for (const error of found.errors) codes.set(error.slice(-5), (codes.get(error.slice(-5)) ?? 0) + 1);
  if (plan.alone.length === 1) return;
  for (const text of plan.alone) {
    writeFileSync(file, text, "latin1");
    const first = await check(compiler, file);
    totals.pares++;
    // A string that only one of the mistakes leaves open can end in the other, and a name that nothing
    // declares is reported once.
    if (/ does not end/.test(first.text)) continue;
    // What a function throws and uses is only known from its body, if it does not declare it.
    // The same holds for a value that is a function, which can be any of them.
    const callee = /T0[56]\d\d \w+: `(\w+)` /.exec(first.text)?.[1];
    if (callee && (plan.names.includes(callee) || new RegExp(`\\b${callee}: [^;{}]*=>`).test(text) || /T0201/.test(found.text) && new RegExp(`\\(${callee}\\) =>`).test(text))) continue;
    const unknown = /T0201 unknown_name: (`\w+` is not declared)/.exec(first.text);
    if (unknown && found.text.includes(unknown[1]!)) continue;
    // `undefined` too, at the first place where it is.
    const absent = (text: string) => linesOf(text).find((one) => one.code === "T0201" && one.said === "unknown_name: `undefined` does not exist in Types: use `null`");
    const [here, earlier] = [absent(first.text), absent(found.text)];
    if (here && earlier && (earlier.line < here.line || (earlier.line === here.line && earlier.column < here.column)) && first.errors[0] === `${here.line}:${here.column} T0201`) continue;
    // An extra brace leaves the rest of the function outside it, and the declaration of any name may be there.
    if (unknown && /T0102 syntax_error: found `[^`]+`, expected `import`, a function, /.test(found.text)) {
      totals["escondidos por outro erro"]++;
      continue;
    }
    // A statement with that name is no longer read to the end.
    const [line, column] = place(first.errors[0] ?? "0:0 ");
    const written = text.split("\n")[line - 1] ?? "";
    const instruction = `${/[^;{}]*$/.exec(written.slice(0, column - 1))![0]}${/^[^;{}]*/.exec(written.slice(column - 1))![0]}`;
    if ([...found.text.matchAll(/T0201 unknown_name: `(\w+)` is not declared/g)].some((m) => new RegExp(`\\b${m[1]}\\b`).test(instruction))) continue;
    // Also if the extra brace, before, hides the declaration of the name.
    const wrong = found.errors.find((one) => one.endsWith("T0102"));
    const later = wrong ? text.split("\n").slice(place(wrong)[0]).join("\n") : "";
    // Directly or through a variable, which the broken declaration also leaves without a type: `const b = a(); print(b.x);`.
    const uses = (name: string | undefined) => {
      if (name === undefined) return false;
      const unknown = new Set([name]);
      const has = (part: string) => [...part.matchAll(/\w+/g)].some(([word]) => unknown.has(word));
      for (let size = 0; size !== unknown.size;) {
        size = unknown.size;
        for (const [, variable, value] of text.matchAll(/\b(?:const|let) (\w+)\b([^;{}]*)/g)) if (has(value!)) unknown.add(variable!);
      }
      if (has(instruction)) return true;
      // An earlier statement of the same function, with one of these names, also leaves uncertain its variables, which
      // may have changed there: `p += f(k ? a.length : 5); a[0] = x;`, without `k`. Only the one that the error changes counts.
      const body = text.split("\n").slice(0, line - 1).join("\n").split(/^(?=(?:export |raw )?function\b)/m).at(-1)!;
      const target = /^\s*(\w+)/.exec(instruction)?.[1];
      const isHidden = target !== undefined && new RegExp(`\\b(?:const|let) ${target}\\b`).test(body)
        && body.split(/[;{}]/).some((part) => has(part) && new RegExp(`\\b${target}\\b`).test(part));
      throughAnother ||= isHidden;
      return isHidden;
    };
    let throughAnother = false;
    // Or if the other syntax error is on the first line of the declaration of a name that the statement
    // uses: nothing that depends on it is reported (section 12). `{ function a` also seems to declare `a`.
    const broken = found.errors.filter((one) => one.endsWith("T0102")).some((one) => {
      const heading = plan.whole.split("\n")[place(one)[0] - 1] ?? "";
      return [...heading.matchAll(/(?:^(?:export )?const|\b(?:function|interface|class|type)) (\w+)/g)].some((m) => uses(m[1]));
    });
    // Or if a `const` of the file comes right after the error, with no other declaration between: at the start of the line
    // it can also be from inside the function, which with the mistake has not ended, so it is skipped with it.
    const skipped = [...later.split(/^(?=(?:export|function|class|interface|raw|type|import)\b)/m)[0]!.matchAll(/^const (\w+)/gm)].some((m) => uses(m[1]));
    if (broken || skipped || /T0102 syntax_error: found `\{`/.test(found.text) && [...later.matchAll(/^(?:const|function|interface|class|type) (\w+)/gm)].some((m) => uses(m[1]))) {
      totals["escondidos por outro erro"]++;
      if (throughAnother) totals["escondidos pela instrução anterior"]++;
      continue;
    }
    if (/T0503|T0505/.test(first.errors[0] ?? "")) continue;
    // For the same reason, a case that the switch of a catch lacks: what the try calls can have the other mistake, as in seed 133955.
    // As above, this does not look whether it is there, and so the number of these is shown.
    if (/ T0504$/.test(first.errors[0] ?? "") && found.errors.length > 0) {
      totals["sem o T0504 de um catch"]++;
      continue;
    }
    if (hasOtherMessage(first.text, found.text, text, plan.whole)) {
      totals["com a outra mensagem de um nome"]++;
      continue;
    }
    if (first.errors.length > 0 && !found.errors.includes(first.errors[0]!)) return fail(title, plan.whole, `falta ${first.text}obtido ${found.text}`);
  }
}

// An odd number of extra or missing `'` on the line of a backtick can take it along, because what goes up to the next `'` is
// a single word: the text of the backtick stays open, and the errors after it change.
const marks = (text: string) => text.split("\n").filter((line) => line.includes("`")).join("").split("'").length;
const takesQuote = (text: string, base: string) => (marks(text) - marks(base)) % 2 !== 0;
let unpaired = 0;
const plans = Array.from({ length: Number(options.count) }, (_, number) => {
  const isPair = number % 3 === 0;
  const base = sources[below(isPair ? accepted : sources.length)]!;
  const list = bodies(base);
  if (isPair && list.length > 1) {
    const second = 1 + below(list.length - 1);
    const first = below(second);
    // The mistake stays on one line, so that the other does not change place.
    const b = spoil(base, ...list[second]!);
    const a = spoil(base, ...list[first]!);
    const both = a.slice(0, a.length - (base.length - list[first]![1])) + b.slice(list[first]![1]);
    const gap = a.length - base.length;
    const sameLine = !base.slice(list[first]![0], list[second]![1]).includes("\n");
    // An extra or missing backtick joins the two functions in a single string.
    const quotes = (text: string) => text.split("`").length;
    // And an extra or missing brace inside a string leaves it open.
    const held = (text: string) => text.split("\n").filter((line) => line.includes("`")).join("").replace(/[^{}]/g, "");
    // On the same line, an extra or missing brace joins the two functions, because only the start of a line separates them.
    const joined = sameLine && [a, b].some((text) => ["{", "}"].some((one) => text.split(one).length !== base.split(one).length));
    if (!joined && a !== base && b !== base && quotes(a) === quotes(base) && quotes(b) === quotes(base) && held(a) === held(base) && held(b) === held(base) && !(sameLine && gap !== 0) && a.split("\n").length === base.split("\n").length) {
      if (takesQuote(a, base) || takesQuote(b, base)) {
        unpaired++;
        return { base, whole: both, alone: [both], names: [] };
      }
      return { base, whole: both, alone: [a, b], names: [...base.matchAll(/function\s+(\w+)/g)].map((m) => m[1]!) };
    }
  }
  let whole = number % 4 === 1 ? covering(base, [...FUNCTIONS, ...PLACED], below) : base;
  for (let n = 1 + (below(3) ? 0 : below(3)); n > 0; n--) whole = spoil(whole, 0, whole.length);
  return { base, whole, alone: [whole], names: [] };
});
// A program for each difference in the list, which the random ones do not always show. Each has to count on its own line.
for (const [name, whole] of examples) {
  const before = differences.get(name) ?? 0;
  await test(-1, 0, { base: whole, whole, alone: [whole], names: [] });
  if (differences.get(name) !== before + 1) fail(`caso fixo: ${name}`, whole, "não contou como essa diferença");
}
{ // a T0505 may leave only for a name after the refused comma: a true one that leaves is still a failure
  const text = "function f(): void throws A, B { }\n";
  const [old, now] = ["expected `{`", "expected `|`: a list of errors is written `throws A | B`"].map((end) => `a.ty:1:28: T0102 syntax_error: found \`,\`, ${end}\n`);
  const late = (name: string) => `a.ty:4:9: T0505 catch_unreachable: nothing in this \`try\` throws \`${name}\`\n`;
  const left = ["B", "A", "C"].map((name) => compare(old + late(name), now!, text).failures.length);
  const alone = compare(late("B"), "", text.replace(",", " |")).failures.length;
  if (`${left} ${alone}` !== "0,1,1 1") throw new Error(`a regra do T0505 aceita demais ou de menos: ${left} ${alone}`);
}
{ // from seed 4: the first line takes the backtick, and the error of the second, alone, does not appear with both
  const base = "function a(x: string): string { return `'${x}'`; }\nfunction b(): string { return \"f\"; }\n" + "export function main(): void { }\n";
  const [one, two] = [base.replace("{ return `", "{ ' return `"), base.replace('"f";', '"f""f"')];
  if (!takesQuote(one, base) || takesQuote(two, base)) throw new Error("a conferência do caso fixo errou");
  const whole = one.replace('"f";', '"f""f"');
  await test(-1, 0, { base, whole, alone: [whole], names: [] });
}
{ // from seed 15039138: the braces of the constraint of a type are not the body of the function
  const text = "function pick<T extends { id: u32; }>(a: T): u32 {\n  return a.id;\n}\n";
  const list = bodies(text);
  if (list.length !== 1 || text.slice(...list[0]!) !== "\n  return a.id;\n") throw new Error("o corpo de uma função genérica começou no limite");
}
{ // from seed 31: without knowing what `alloc` is, nothing says what `a` has
  const base = "function pick(alloc: u32): u32 { return alloc; }\nexport function main(): 0 | 1 uses io.out {\n  try {\n    const a = try alloc<u8>(2);\n    print(a.length);\n  } catch (e) { switch (e.kind) { case \"OutOfMemory\": return 1; } }\n  return 0;\n}\n";
  const one = base.replace("return alloc;", "function alloc;");
  const two = base.replace("a.length", "a.print");
  await test(-2, 0, { base, whole: one.replace("a.length", "a.print"), alone: [one, two], names: ["pick", "main"] });
  if (totals["escondidos por outro erro"] !== 2) throw new Error("a conferência do caso fixo errou");
}
{ // from seed 2904027, case 2775, reduced: the missing brace takes `k`, and the statement that uses it leaves `a` uncertain (section 12)
  const base = "function go(p: i64): u8 throws OutOfMemory {\n  const a = try alloc<u64>(7);\n  let q = p;\n  q += wrap<i64>(k ? a.length : 5);\n  a[0] = 6;\n  return 7;\n}\nexport function main(): void {\n  try {\n    try go(1);\n  } catch (e) { switch (e.kind) {\n  case \"OutOfMemory\": break;\n  } }\n}\nconst k: boolean = false;\n";
  const one = base.replace("  } }\n}", "  : }\n}");
  const two = base.replace("a[0] = 6;", "a[0] = u16(6);");
  const file = join(folder, "case-0.ty");
  const errorsIn = async (text: string) => {
    writeFileSync(file, text);
    return (await check(compiler, file)).errors.join();
  };
  const both = one.replace("a[0] = 6;", "a[0] = u16(6);");
  // The first error appears with both, and the second, as soon as the first is fixed.
  if (await errorsIn(base) !== "" || await errorsIn(both) !== "13:3 T0102" || await errorsIn(two) !== "5:10 T0302") fail("caso fixo: a instrução anterior", both, `${await errorsIn(both)}; ${await errorsIn(two)}`);
  await test(-3, 0, { base, whole: both, alone: [one, two], names: ["go", "main"] });
  if (totals["escondidos pela instrução anterior"] !== 1) fail("caso fixo: a instrução anterior", both, "não contou como escondido por ela");
}
{ // from seed 7, case 3960, reduced: the missing `;` hid the T0502, and the `^` hides whether `other` handles it (section 12)
  const whole = "class Odd extends Error {}\nfunction low(x: usize): usize throws OutOfMemory {\n  if (x === 1) {\n    throw new Odd();\n  }\n  const a = try alloc<u8>(x);\n  free(a);\n  return x\n}\nexport function main(): void {\n  try {\n    const n = try low(1);\n  } catch (e) { switch (e.kind) {\n  case \"Odd\": break;\n  case \"OutOfMemory\": break;\n  } }\n}\nfunction other(): usize throws OutOfMemory {\n  return (try low(1)) + ^;\n}\n";
  const file = join(folder, "case-0.ty");
  const errorsIn = async () => (await check(compiler, file)).errors.join();
  writeFileSync(file, whole);
  const before = await errorsIn();
  await fixAll(file, "caso fixo: o `;` que escondia", whole);
  const after = await errorsIn();
  if (before !== "9:1 T0102,14:8 T0505,19:25 T0102" || after !== "4:15 T0502,19:25 T0102" || totals["mostrados por uma correção de sintaxe"] !== 1) fail("caso fixo: o `;` que escondia", whole, `${before}; ${after}`);
}
{ // and what another correction brings is a failure: the `try` would bring a T0502 that was not there, and the `^` keeps it from being fixed
  const whole = "class Odd extends Error {}\nfunction low(x: usize): usize throws Odd {\n  if (x === 1) {\n    throw new Odd();\n  }\n  return x;\n}\nfunction mid(x: usize): usize throws OutOfMemory {\n  free(try alloc<u8>(x));\n  return low(x);\n}\nfunction other(): usize throws OutOfMemory {\n  return (try mid(1)) + ^;\n}\nfunction more(): usize {\n  return 1\n}\nexport function main(): void { }\n";
  const file = join(folder, "case-0.ty");
  await fixAll(file, "caso fixo: o que o `try` traria", whole);
  const after = (await check(compiler, file)).errors.join();
  if (after !== "10:10 T0501,13:25 T0102") fail("caso fixo: o que o `try` traria", whole, after);
}
{ // from seed 10633130, case 2076, reduced, and each condition of hasOtherMessage missing, which is still a failure
  const one = "function make(): void { print<u8>(1); }\nexport function main(): void uses io.out { const b: u32[] = [1]; print(b[0]); }\n";
  const both = one.replace("b[0]", "b[print 0]");
  const file = join(folder, "case-0.ty");
  const textOf = async (text: string) => (writeFileSync(file, text), (await check(compiler, file)).text);
  const [alone, found] = [await textOf(one), await textOf(both)];
  const cases: [boolean, string, string, string, string][] = [
    [true, alone, found, one, both],
    [false, alone, found.replace(":1:25:", ":1:26:"), one, both], // another column
    [false, alone, found.replace(":1:25:", ":2:25:"), one, both], // another line
    [false, alone, found.replace("`print` is not a", "`other` is not a"), one, both], // another name
    [false, alone, found.replace("T0302", "T0305"), one, both], // another code
    [false, alone.replace("T0201", "T0302"), found, one, both],
    [false, alone, found.replace("so it takes no types", "so it takes one"), one, both], // another message
    [false, alone, found, one, one], // the other mistake does not leave the name without a call
    [false, alone, found, both, both], // the name was already without a call
    [false, alone, "", one, both], // the error is gone
  ];
  for (const [i, [expected, ...given]] of cases.entries()) if (hasOtherMessage(...given) !== expected) fail("caso fixo: a outra mensagem de um nome", both, `caso ${i}: ${alone}; ${found}`);
  const count = totals["com a outra mensagem de um nome"];
  await test(-4, 0, { base: one, whole: both, alone: [one, one], names: ["make", "main"] });
  if (totals["com a outra mensagem de um nome"] !== count + 2) fail("caso fixo: a outra mensagem de um nome", both, "não contou");
}
totals["sem par por um ' solto"] = unpaired;
if (unpaired > Math.ceil(plans.length / 100)) fail("limite", "", `${unpaired} pares com um \`'\` que leva uma crase`);
let next = 0;
await Promise.all([0, 1, 2, 3].map(async (worker) => {
  while (next < plans.length) {
    const number = next++;
    await test(number, worker, plans[number]!);
  }
}));
// At most one in every thousand random ones, so that the exception does not grow without anyone seeing it.
// The normal is about one in every twenty.
if (totals["escondidos por outro erro"] > Math.ceil(totals.pares / 10) + 5) fail("limite", "", `${totals["escondidos por outro erro"]} erros escondidos pelo outro, em ${totals.pares} pares`);
// In ten seeds, 3 of 8 thousand pairs. The limit is one in every 200, besides the fixed case.
if (totals["escondidos pela instrução anterior"] > Math.ceil(totals.pares / 200) + 1) fail("limite", "", `${totals["escondidos pela instrução anterior"]} erros escondidos pela instrução anterior, em ${totals.pares} pares`);
if (totals["mostrados por uma correção de sintaxe"] > Math.ceil(plans.length / 1000) + 1) fail("limite", "", `${totals["mostrados por uma correção de sintaxe"]} erros mostrados por uma correção de sintaxe`);
const over = totals["correções que passam de um limite"];
if (over > Math.ceil(plans.length / 1000)) fail("limite", "", `${over} correções levam ao limite de tipos de erro`);

// The limits.
for (const count of [1, 99, 100, 101, 250]) {
  const file = join(folder, "many.ty");
  writeFileSync(file, `export function main(): void {\n${Array.from({ length: count }, (_, i) => `  const x${i}: u32 = "";\n`).join("")}}\n`);
  const text = spawnSync(compiler, ["check", file], { encoding: "utf8" });
  const json = spawnSync(compiler, ["check", file, "--json"], { encoding: "utf8" });
  const lines = text.stderr.trimEnd().split("\n");
  const objects = json.stdout.trimEnd().split("\n").map((line) => JSON.parse(line));
  const shown = Math.min(count, 100);
  const last = count > 100 ? `types: ${count - 100} more error${count === 101 ? "" : "s"}, not shown` : lines[shown - 1];
  if (text.status !== 1 || json.status !== 1 || lines.length !== shown + (count > 100 ? 1 : 0) || lines.at(-1) !== last || !lines[shown - 1]!.includes(`:${shown + 1}:`)
    || objects.length !== lines.length || (count > 100 && objects.at(-1).more !== count - 100)) fail(`limite ${count}`, "", `${lines.length} linhas, ${lines.at(-1)}`);
}
rmSync(folder, { recursive: true });
for (const [name, count] of [...differences].sort()) console.log(`  ${name}: ${count}`);
console.log(`${options.count} programas, ${failures} falhas em relação à ${REFERENCE}: ${JSON.stringify(totals)}, ${JSON.stringify(Object.fromEntries([...codes].sort()))}, correções: ${JSON.stringify(Object.fromEntries([...fixes].sort()))}`);
process.exit(failures ? 1 : 0);
