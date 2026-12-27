// Todos os erros de uma vez, em programas estragados ao acaso, contra um compilador que só acusa o
// primeiro: o último assim de chain.txt.
//   1. Os dois aceitam os mesmos programas, e o erro que o antigo acusa está sempre na lista, com o
//      mesmo código e a mesma posição. A lista vem em ordem, sem repetição.
//   2. Dois enganos em funções diferentes: cada erro que o antigo acusa com um só deles continua na
//      lista com os dois. Não conta T0503 nem T0505, porque a função que tem erro pode lançar mais
//      do que se sabe.
//   3. Cada correção ou sugestão, aplicada sozinha, elimina o seu erro. As de T0501 a T0601 e T0509 só
//      podem fazer aparecer outro dos erros sobre o que uma função lança e usa.
//   4. `check --fix` aplica até não haver mais: ou o arquivo tem menos erros, nenhum deles novo na
//      sintaxe, e só restam sugestões e correções que trariam outro erro, ou fica como estava, e a saída
//      diz isso. O código e o resto do texto são os de `check` no que ficou.
// Depois, os limites: mais de 100 erros, em texto e em JSON.
// Uso: node compiler/test/errors.ts [--seed N] [--count N] [--old ARQUIVO] [--keep PASTA]
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { FUNCTIONS, PLACED, covering, declaredWords, uncovered } from "./covered.ts";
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
const ONLY_FIRST = "36286af4420cc6768ad375ef03c60924e301deab"; // os seguintes da corrente já acusam todos
const chained = spawnSync("bash", [join(root, "compiler/chain.sh")], { encoding: "utf8" }).stdout.trim();
const old = resolve(options.old ?? join(dirname(chained), ONLY_FIRST));
const folder = workFolder("errors");
if (options.keep) mkdirSync(options.keep, { recursive: true });

let state = Number(options.seed);
const below = (n: number) => {
  // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
};

// As palavras reservadas são as primeiras de WORDS, antes dos nomes predefinidos.
const RESERVED = new Set(readFileSync(join(root, "compiler/src/defs.ty"), "utf8").match(/WORDS: string =\s*"(.*? default) /)![1]!.split(" "));

// O que ele ainda não tinha.
const isNew = (text: string) => /\.entries\(\)|from "std\/fs"/.test(text);
const titles = new Map<string, string>();
const cases = (name: string, only = /^/) => readFileSync(join(import.meta.dirname, name), "latin1").split(/^=== /m).slice(1).filter((text) => only.test(text)).map((whole) => {
  const text = whole.slice(whole.indexOf("\n") + 1);
  const title = Buffer.from(whole.slice(0, whole.indexOf("\n")), "latin1").toString().trim();
  const clean = text.replace(/^--- [^]*/m, "").replace("\xc2\xa7", "").replace("#nomain\n", "");
  const full = clean.includes("function main") ? clean : `${clean}export function main(): void { }\n`;
  titles.set(full, title);
  return full;
});
const refusals = ["rejected.txt", "rejected-1.txt", "rejected-2.txt"];
const written = [...readdirSync(join(root, "tests/programs")).map((name) => readFileSync(join(root, "tests/programs", name, "main.ty"), "latin1")), ...["programs-1.txt", "programs-2.txt"].flatMap((name) => cases(name)), ...refusals.flatMap((name) => cases(name, /^ok /))];
// Programas certos que o antigo recusa, por defeitos já consertados ou por um limite dele, não têm com que comparar.
// Outro que apareça é uma falha.
const refused = [
  "a biblioteca usa o Math predefinido, mesmo que o programa declare uma constante com esse nome",
  "a biblioteca usa o Math predefinido, mesmo que o programa declare uma função com esse nome",
  "a biblioteca usa o Math predefinido, mesmo que o programa declare uma interface com esse nome",
  "o parâmetro de tipo de uma função não vale na chamada dela nem em outra função",
  "ok 61 erros e nomes de erros e funções predefinidos em campos",
  "ok os tipos que a chamada genérica diz",
  "ok ref antes do nome de escalar", // aceito desde o Types-4
  "ok ref e leitura", // também
  "own: ?. depois de soltar a primeira variável da função",
];
// E estes, que o antigo aceita, são recusados desde a 0.2.1 e desde a 0.3.0.
const changed = [
  "T0317 caso sem parâmetros de uma união genérica, que nada mais no programa determina",
  "T0317 o T de outra função, com outro limite, no corpo de uma genérica",
];
const missing = new Set<string>();
const sources = written.filter((text) => {
  if (isNew(text)) return false;
  writeFileSync(join(folder, "source.ty"), text, "latin1");
  if (spawnSync(old, ["check", join(folder, "source.ty")]).status === 0) return true;
  missing.add(titles.get(text) ?? text);
  return false;
});
if ([...missing].sort().join("\n") !== refused.toSorted().join("\n")) throw new Error(`o antigo recusa ${[...missing].join(", ")}`);
// E programas sorteados, que têm mais de cada coisa.
const drawn = join(folder, "drawn");
for (const name of ["fuzz", "fuzz-managed", "fuzz-passing"]) {
  const made = spawnSync(process.execPath, [join(import.meta.dirname, `${name}.ts`), "--seed", String(Number(options.seed) * 10_000), "--count", "60", "--keep", join(drawn, name)]);
  if (made.status !== 0) throw new Error(`${name}.ts falhou: ${made.stdout}`);
  // Os que usam o que Types-3 acrescentou não têm com que comparar.
  const files = readdirSync(join(drawn, name)).filter((file) => file.endsWith(".ty")).map((file) => join(drawn, name, file));
  sources.push(...files.filter((file) => spawnSync(old, ["check", file]).status === 0).map((file) => readFileSync(file, "latin1")));
}
// Os enganos em pares partem de um programa sem nenhum.
const accepted = sources.length;
for (const name of refusals) sources.push(...cases(name, /^(?!ok )/).filter((text) => !changed.includes(titles.get(text)!) && !isNew(text)));

type Piece = { text: string; at: number };
const pieces = (text: string): Piece[] => [...text.matchAll(/"(?:\\.|[^"\\\n])*"|[A-Za-z_]\w*|\d[\w.]*|=>|===|!==|&&|\|\||\?\?|[^\s\w]/g)].map((m) => ({ text: m[0], at: m.index }));
const words = pieces(sources.join("\n")).map((piece) => piece.text);
const sort = (word: string) => (/^[A-Za-z_]/.test(word) ? "nome" : /^\d/.test(word) ? "número" : word[0] === '"' ? "texto" : "sinal");
// Os enganos de quem escreve, para os quais há correção: sem `;`, sem `try` ou com um a mais, sem
// parte da assinatura, um nome com uma letra trocada, outro tamanho de inteiro, um default a mais.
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
  if (kind === 0) return text.slice(0, target.at) + text.slice(end); // tira
  if (kind === 1) return text.slice(0, target.at) + words[below(words.length)]! + text.slice(end); // troca por qualquer coisa
  if (kind === 2) return text.slice(0, target.at) + found[below(found.length)]!.text + " " + text.slice(target.at); // põe
  let word = "";
  const near = kind < 7 ? found.map((piece) => piece.text) : words; // troca por uma da mesma espécie
  for (let i = 0; i < 50 && (word === "" || word === target.text || sort(word) !== sort(target.text)); i++) word = near[below(near.length)]!;
  return text.slice(0, target.at) + word + text.slice(end);
};
// O corpo de cada função declarada no arquivo, sem as chaves.
const bodies = (text: string): [number, number][] => {
  const list: [number, number][] = [];
  let depth = 0, start = -1, isFunction = false;
  for (const { text: word, at } of pieces(text)) {
    if (depth === 0 && word === "function") isFunction = true;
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
const onlyNew: string[] = [];
const totals = { iguais: 0, aceitos: 0, "com mais de um erro": 0, pares: 0, "não suportados": 0, "quedas do antigo": 0, "nomes trocados": 0, "palavras que agora são nomes": 0, "ref que agora é aceito": 0, "sem o ref, só o novo recusa": 0, "escondidos por outro erro": 0, "let fora da função": 0, "[ que começa um tipo": 0, "função guardada que usa um ref": 0, "nome que não existe em um argumento": 0, "checked e outros que só chamam a si mesmos": 0, "f<T>(x) com um f que não existe": 0, "own ou ref antes de outro nome": 0, "var, um nome antes": 0, "--fix de tudo": 0, "--fix de uma parte": 0, "--fix sem efeito": 0, "correções que --fix não aceita": 0 };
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
  child.stdout.on("data", (part) => parts.push(part));
  child.on("close", (code, signal) => {
    if (code !== 0 && code !== 1) return done(`${code ?? signal}`);
    try {
      done(reportsOf(Buffer.concat(parts).toString("latin1")));
    } catch (error) {
      done(`${error} ${Buffer.concat(parts)}`);
    }
  });
});
const flow = /^T0(50[1-5]|601)$/;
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
    if (typeof after === "string") return fail(title, whole, `${what}: ${after}`);
    const at = offset(text, report.at);
    const moved = offset(text, fix.at) <= at ? at + Buffer.byteLength(fix.insert) - fix.remove : at;
    const stays = after.find((one) => one.code === report.code && one.message === report.message && [at, moved].includes(offset(fixed, one.at)));
    if (stays) return fail(title, whole, `continua depois da correção: ${what}`);
    if (flow.test(report.code) || report.code === "T0509") {
      const before = new Map<string, number>();
      for (const one of reports) before.set(one.code, (before.get(one.code) ?? 0) + 1);
      for (const one of after) {
        const left = (before.get(one.code) ?? 0) - 1;
        before.set(one.code, left);
        if (left < 0 && !flow.test(one.code)) return fail(title, whole, `a correção traz ${one.code} ${one.at} ${one.message}: ${what}`);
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
  // Uma função passaria a lançar mais, e o que resta pode esconder que quem a chama não trata o erro. Só vale para um erro
  // que já estava ali: o que a correção trouxesse seria uma falha.
  const isThrown = left !== undefined && (left.code === "T0501" || left.code === "T0502");
  const line = (one: Report) => one.at.split(":").at(-2);
  if (isThrown && !before.some((one) => one.code === left.code && one.message === left.message && line(one) === line(left))) return fail(title, whole, `--fix trouxe ${left.code} ${left.at} ${left.message}: ${JSON.stringify(before)}`);
  const hides = isThrown && after.length > 1;
  if (left && !hides) { // só uma que não elimina o erro ou traz outro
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

// O erro está entre o primeiro `open` a partir do lugar de `from` e o fechamento dele, ou o fim da linha, se não fecha.
function within(text: string, from: string, open: string, error: string): boolean {
  const [line, column] = place(from);
  const row = text.split("\n")[line - 1]!;
  const start = row.indexOf(open, column - 1);
  if (start < 0 || place(error)[0] !== line) return false;
  let depth = 0;
  let end = start;
  for (; end < row.length; end++) {
    if ("([{".includes(row[end]!)) depth++;
    if (")]}".includes(row[end]!) && --depth === 0) break;
  }
  return place(error)[1] - 1 > start && place(error)[1] - 1 <= end;
}

async function test(number: number, worker: number, plan: { base: string; whole: string; alone: string[]; names: string[] }) {
  const file = join(folder, `case-${worker}.ty`);
  const title = `${options.seed}-${number}`;
  writeFileSync(file, plan.whole, "latin1");
  let found = await check(compiler, file);
  if (![0, 1, 3].includes(found.status as number)) return fail(title, plan.whole, `${found.status} ${found.text}`);
  if (/:0:0:/.test(found.text)) return fail(title, plan.whole, `um erro sem posição: ${found.text}`);
  if (/ on line 0\b/.test(found.text)) return fail(title, plan.whole, `fala da linha 0: ${found.text}`);
  if (found.status === 1 && found.errors.length === 0) return fail(title, plan.whole, "recusado sem nenhum erro");
  if (!ordered(found.errors)) return fail(title, plan.whole, `fora de ordem ou repetido: ${found.text}`);
  if (found.status === 1) {
    await mends(file, title, plan.whole);
    await fixAll(file, title, plan.whole);
  }
  // Desde a 0.3.1, o nome de uma função predefinida, e raw, own, ref, throws e uses fora do seu lugar, podem ser do
  // programa. Onde são, um nome comum toma o lugar deles, e os dois compiladores leem o mesmo texto. O programa sem a
  // troca só pode ser aceito se o antigo aceita o trocado.
  for (let round = 0; ; round++) {
    const words = new Map(declaredWords(plan.whole).map((one) => [one, false]));
    for (const text of plan.alone) {
      writeFileSync(file, text, "latin1");
      const first = await check(old, file);
      const named = / T0202 \w+: `(\w+)` is predefined/.exec(first.text)?.[1];
      // Uma função `Math` do programa faz o antigo acusar a própria biblioteca, em uma linha que o arquivo não tem.
      if (first.errors.length > 0 && place(first.errors[0]!)[0] > text.split("\n").length && /\bfunction Math\b/.test(text)) words.set("Math", true);
      if (named !== undefined && FUNCTIONS.includes(named)) words.set(named, true);
      for (const one of declaredWords(text)) words.set(one, words.get(one) ?? false);
    }
    // De um par, fica o programa com os dois enganos: um deles pode ter posto ou tirado a declaração do nome.
    const [word, whole] = [...words].map(([one, isDeclared]) => [one, uncovered(plan.whole, one, isDeclared)]).find(([, text]) => text !== plan.whole) ?? [];
    if (word === undefined || whole === undefined) {
      if (words.size > 0) plan = { ...plan, alone: [plan.whole] };
      break;
    }
    if (round > 20) return fail(title, plan.whole, `${word} continua no programa: ${plan.whole}`);
    plan = { ...plan, whole, alone: [whole] };
    writeFileSync(file, whole, "latin1");
    const again = await check(compiler, file);
    if (found.status === 0 && again.status !== 0) return fail(title, whole, `aceito só com ${word}: ${again.text}`);
    found = again;
    totals["nomes trocados"]++;
  }
  for (const text of plan.alone) {
    writeFileSync(file, text, "latin1");
    const first = await check(old, file);
    // `var` é acusado nele mesmo; o antigo acusava o que vem depois. O resto da comparação usa o lugar novo.
    if (/T0102 \w+: found `[^`]+`, expected an assignment/.test(first.text)) {
      const [line, column] = place(first.errors[0]!);
      const before = /\bvar\s+$/.exec(text.split("\n")[line - 1]!.slice(0, column - 1));
      const reserved = RESERVED.has(first.text.match(/found `([^`]+)`/)![1]!); // aí `var` é só um nome antes dela, como antes
      if (before && !reserved && /found `(?:[A-Za-z_$]|\{)/.test(first.text)) { // antes de outra coisa, os dois acusam o mesmo lugar
        first.errors[0] = `${line}:${before.index + 1} T0102`;
        totals["var, um nome antes"]++;
      }
    }
    if (first.status === 3 || found.status === 3) {
      totals["não suportados"]++;
      continue;
    }
    // Recusado desde a 0.4.0, como em compatible.ts.
    if (first.status === 0 && found.errors.length === 1 && / T0202 \w+: `(?:parse|checked|Map|Set|compare)` here is this function, not the predefined one: /.test(found.text)) {
      totals["checked e outros que só chamam a si mesmos"]++;
      continue;
    }
    if (first.status === 101 && found.status === 1) { // o antigo quebra em `Math.abs()` e em `compare()`
      totals["quedas do antigo"]++;
      continue;
    }
    if (first.text.includes(" `` was freed on line 0\n")) { // o antigo confunde, em `?.`, o que ainda não tem nome com a primeira variável
      totals["quedas do antigo"]++;
      continue;
    }
    // Types-3 aceita uma vírgula no fim, export antes de outras declarações.
    if (/T0102 syntax_error: found (`(\)|>|>>)`, expected (another argument|another parameter|an expression|a type|a name|the name of a type parameter)|`(const|{|class|interface|\w+)`, expected `function`)/.test(first.text) || /,\s*>\s*\(/.test(text)) continue;
    // Também aceita um vetor em uma constante global, e lê o que há nele.
    if (/T0102 syntax_error: found `\[`, expected an expression/.test(first.text) && /\bconst \w+: [^=;]*= $/.test(text.split("\n")[place(first.errors[0]!)[0] - 1]!.slice(0, place(first.errors[0]!)[1] - 1))) continue;
    // Tudo o que vem depois de um texto que não termina faz parte dele.
    const taken = found.errors[[...found.text.matchAll(/: (T\d{4}) [^\n]*/g)].findIndex((m) => /this (template|comment) does not end/.test(m[0]))];
    if (taken && (plan.alone.length > 1 || / T0201 /.test(first.text))) continue;
    if (taken && first.errors.length > 0 && !ordered([first.errors[0]!, taken])) continue;
    // O que o antigo acusa em uma dessas cinco palavras, que o programa não declara, pode agora ser outro erro, mas nunca nenhum.
    if (/ T0102 /.test(first.text) && !found.errors.includes(first.errors[0]!)) {
      const [line, column] = place(first.errors[0]!);
      const rows = text.split("\n");
      const earlier = [...rows.slice(0, line - 1), rows[line - 1]!.slice(0, column - 1)].join("\n").replace(/\/\/.*|\/\*[^]*?\*\//g, " ");
      if (/^(?:(?:export )?(?:type|interface|class) |<)?(?:raw|own|ref|throws|uses)\b/.test(rows[line - 1]!.slice(column - 1)) || /\b(?:raw|own|ref|throws|uses)\s*$|\bref\s*\([^;]*$/.test(earlier)) {
        if (found.status !== 1) return fail(title, plan.whole, `antes ${first.text}\nagora ${found.status} ${found.text}`);
        totals["palavras que agora são nomes"]++;
        continue;
      }
    }
    // Em código `raw`, essas palavras também podem ser o nome de um lugar. A resposta tem de ser a que o antigo dá com
    // um nome comum, do mesmo tamanho, ali.
    if (/ T0701 /.test(first.text) && !found.errors.includes(first.errors[0]!)) {
      const [line, column] = place(first.errors[0]!);
      const rows = text.split("\n");
      const word = /^(?:raw|own|ref|throws|uses)\b/.exec(rows[line - 1]!.slice(column - 1))?.[0];
      if (word !== undefined) {
        const now = await check(compiler, file);
        rows[line - 1] = rows[line - 1]!.slice(0, column - 1) + "common".slice(0, word.length) + rows[line - 1]!.slice(column - 1 + word.length);
        writeFileSync(file, rows.join("\n"), "latin1");
        const common = await check(old, file);
        if (common.status !== now.status || (common.status === 1 && !now.errors.includes(common.errors[0]!))) return fail(title, text, `com um nome comum, antes ${common.text}\nagora ${now.status} ${now.text}`);
        totals["palavras que agora são nomes"]++;
        continue;
      }
    }
    // `ref nome: u32` e `ref nome: Point` são aceitos desde o Types-4. A resposta tem de ser a que o antigo dá sem esse
    // `ref`, com espaços no lugar dele: o primeiro erro que ele acusa ali, o novo acusa também.
    if (/ T0302 \w+: `ref` before the name is only for objects /.test(first.text) && !found.errors.includes(first.errors[0]!)) {
      let plain = text;
      let common = first;
      const erased = new Set<string>(); // os parâmetros que ficaram sem o `ref`
      for (let round = 0; round < 20 && / T0302 \w+: `ref` before the name is only for objects /.test(common.text); round++) {
        const [line, column] = place(common.errors[0]!);
        const rows = plain.split("\n");
        const before = /\bref(?=\s*$)/.exec(rows[line - 1]!.slice(0, column - 1)) ?? /^ref\b/.exec(rows[line - 1]!.slice(column - 1));
        if (before === null) break;
        const at = /^ref\b/.test(rows[line - 1]!.slice(column - 1)) ? column - 1 : before.index;
        const named = /^ref\s+(\w+)/.exec(rows[line - 1]!.slice(at));
        if (named) erased.add(named[1]!);
        rows[line - 1] = `${rows[line - 1]!.slice(0, at)}   ${rows[line - 1]!.slice(at + 3)}`;
        plain = rows.join("\n");
        writeFileSync(file, plain, "latin1");
        common = await check(old, file);
      }
      // Uma função guardada não pode usar o que veio por `ref`: sem o `ref` desse parâmetro, esse erro não existe, e o
      // antigo acusa o que vem depois.
      const lent = / T0419 \w+: `(\w+)` is lent by `ref`/.exec(found.text)?.[1];
      if (common.status === 1 && !found.errors.includes(common.errors[0]!) && lent !== undefined && erased.has(lent)) {
        totals["função guardada que usa um ref"]++;
        continue;
      }
      if (common.status === 1 && (found.status !== 1 || !found.errors.includes(common.errors[0]!))) return fail(title, text, `sem o ref, antes ${common.text}\nagora ${found.status} ${found.text}`);
      if (/ T0302 \w+: `ref` before the name is only for objects /.test(common.text)) return fail(title, text, `ref que não foi achado: ${common.text}`);
      totals["ref que agora é aceito"]++;
      if (common.status === 0 && found.status !== 0) { // o novo recusa por outro motivo, que fica à vista
        totals["sem o ref, só o novo recusa"]++;
        onlyNew.push(`${title}: ${found.text.split("\n").find((line) => / T\d{4} /.test(line))?.replace(/^\S+?:(?=\d)/, "")}`);
      }
      continue;
    }
    // Um `[` agora começa um tipo, `[T; N]`: o erro passou do `[` para o que há de errado dentro dos mesmos colchetes.
    if (/ T0102 \w+: found `\[`, expected a type/.test(first.text) && found.errors.some((one) => within(text, first.errors[0]!, "[", one))) {
      totals["[ que começa um tipo"]++;
      continue;
    }
    // Um nome que não existe, entre os argumentos da mesma chamada, é acusado, e não que falta o tipo que ele daria. O
    // arquivo não o declara, nem a função, até a chamada.
    if (/ T0317 /.test(first.text) && [...found.text.matchAll(/:(\d+:\d+): T0201 \w+: `(\w+)` is not declared/g)].some(([, at, name]) => {
      const [line, column] = place(first.errors[0]!);
      const rows = text.split("\n").slice(0, line);
      const start = rows.findLastIndex((row) => /^(?:export )?function\b/.test(row));
      const before = `${rows.slice(Math.max(start, 0), -1).join("\n")}\n${rows.at(-1)!.slice(0, column - 1)}`;
      return within(text, first.errors[0]!, "(", `${at} T0201`)
        && !new RegExp(`^(?:export )?(?:function|interface|class|struct|type|const) ${name}\\b`, "m").test(text)
        && !new RegExp(`\\b(?:const|let) ${name}\\b|\\b${name}\\??:`).test(before);
    })) {
      totals["nome que não existe em um argumento"]++;
      continue;
    }
    // Uma união de textos sem nome é acusada ao ser lida, antes de se saber que o campo precisava de `readonly`.
    if (/ T0314 \w+: `\w+` has a text as its type/.test(first.text) && found.text.includes(`:${place(first.errors[0]!)[0]}:`) && /T0102 syntax_error: a union of texts needs a name/.test(found.text)) {
      totals["escondidos por outro erro"]++;
      continue;
    }
    // Uma chave a mais esconde do antigo as declarações que vêm depois dela, e ele acusa o uso de uma
    // delas. É consequência do outro erro, que está na lista.
    const hidden = / T0201 \w+: `(\w+)` is not declared/.exec(first.text);
    if (hidden && found.errors.some((one) => one.endsWith("T0102")) && new RegExp(`\\b(function|interface|class|type|const) ${hidden[1]}\\b`).test(text)) {
      totals["escondidos por outro erro"]++;
      continue;
    }
    // Com a chave a mais, um `let` de dentro da função passa a estar fora dela. É acusado, e o seu nome também não.
    const lines = plan.whole.split("\n");
    if (hidden && [...found.text.matchAll(/:(\d+):(\d+): T0102 \w+: found `let`/g)].some(([, line, column]) => new RegExp(`^let ${hidden[1]}\\b`).test(lines[Number(line) - 1]!.slice(Number(column) - 1)))) {
      totals["let fora da função"]++;
      continue;
    }
    // Um engano logo depois do nome de um tipo tira dele os parâmetros, e o antigo acusava antes um uso
    // com eles. Nada que dependa dessa declaração é acusado (seção 12), só o engano.
    const bare = / T0305 \w+: `(\w+)` takes no types/.exec(first.text)?.[1];
    const name = bare && new RegExp(`^(?:export )?(?:interface|type) ${bare}(?=\\W)\\s*`, "m").exec(text);
    if (name) {
      const line = text.slice(0, name.index).split("\n").length;
      if (found.errors.includes(`${line}:${Buffer.byteLength(name[0], "latin1") + 1} T0102`)) {
        totals["escondidos por outro erro"]++;
        continue;
      }
    }
    // Um nome predefinido usado como variável é acusado uma vez, e `x++` em um `for` é lido antes da condição.
    const used = / T0302 \w+: `(\w+)` is not a variable$/m.exec(first.text)?.[1];
    if (used && !found.errors.includes(first.errors[0]!) && new RegExp(`:${place(first.errors[0]!)[0]}:\\d+: T0201 \\w+: \`${used}\` is not declared$`, "m").test(found.text)) {
      totals["escondidos por outro erro"]++;
      continue;
    }
    // `Set<u32>` no limite de um tipo que, por outro erro, não é usado: a mesma mensagem fica em outro uso do nome.
    const same = / (T0305 \w+: `\w+` takes no types)$/m.exec(first.text)?.[1];
    if (same && !found.errors.includes(first.errors[0]!) && found.errors.length > 1 && found.text.includes(same)) {
      totals["escondidos por outro erro"]++;
      continue;
    }
    if (plan.alone.length === 1) {
      if (first.status !== found.status) return fail(title, plan.whole, `antes ${first.status} ${first.text}\nagora ${found.status} ${found.text}`);
      if (first.status === 0) totals.aceitos++;
      else totals.iguais++;
      if (found.errors.length > 1) totals["com mais de um erro"]++;
      for (const error of found.errors) codes.set(error.slice(-5), (codes.get(error.slice(-5)) ?? 0) + 1);
    } else {
      totals.pares++;
      // Um texto que só um dos enganos deixa aberto pode terminar no outro, e um nome que nada
      // declara é acusado uma vez.
      if (/ does not end/.test(first.text)) continue;
      // O que uma função lança e usa só se sabe do seu corpo, se ela não o declara.
      // O mesmo vale para um valor que é função, que pode ser qualquer uma delas.
      const callee = /T0[56]\d\d \w+: `(\w+)` /.exec(first.text)?.[1];
      if (callee && (plan.names.includes(callee) || new RegExp(`\\b${callee}: [^;{}]*=>`).test(text) || /T0201/.test(found.text) && new RegExp(`\\(${callee}\\) =>`).test(text))) continue;
      const unknown = /T0201 unknown_name: (`\w+` is not declared)/.exec(first.text);
      if (unknown && found.text.includes(unknown[1]!)) continue;
      // Uma instrução com esse nome não é mais lida até o fim.
      const [line, column] = place(first.errors[0] ?? "0:0 ");
      const written = text.split("\n")[line - 1] ?? "";
      const instruction = `${/[^;{}]*$/.exec(written.slice(0, column - 1))![0]}${/^[^;{}]*/.exec(written.slice(column - 1))![0]}`;
      if ([...found.text.matchAll(/T0201 unknown_name: `(\w+)` is not declared/g)].some((m) => new RegExp(`\\b${m[1]}\\b`).test(instruction))) continue;
      // Também se a chave a mais, antes, esconde a declaração do nome.
      const wrong = found.errors.find((one) => one.endsWith("T0102"));
      const later = wrong ? text.split("\n").slice(place(wrong)[0]).join("\n") : "";
      const uses = (name: string | undefined) => name !== undefined && new RegExp(`\\b${name}\\b`).test(instruction);
      // Ou se o outro erro de sintaxe está na primeira linha da declaração de um nome que a instrução
      // usa: nada que dependa dela é acusado (seção 12). `{ function a` também parece declarar `a`.
      const broken = found.errors.filter((one) => one.endsWith("T0102")).some((one) => {
        const heading = plan.whole.split("\n")[place(one)[0] - 1] ?? "";
        return [...heading.matchAll(/(?:^(?:export )?const|\b(?:function|interface|class|type)) (\w+)/g)].some((m) => uses(m[1]));
      });
      // Ou se um `const` do arquivo vem logo depois do erro, sem outra declaração no meio: no começo da linha
      // ele também pode ser de dentro da função, que com o engano não terminou, então é pulado com ela.
      const skipped = [...later.split(/^(?=(?:export|function|class|interface|raw|type|import)\b)/m)[0]!.matchAll(/^const (\w+)/gm)].some((m) => uses(m[1]));
      if (broken || skipped || /T0102 syntax_error: found `\{`/.test(found.text) && [...later.matchAll(/^(?:const|function|interface|class|type) (\w+)/gm)].some((m) => uses(m[1]))) {
        // Sem o outro engano, o erro tem de aparecer.
        writeFileSync(file, text, "latin1");
        const alone = await check(compiler, file);
        if (!alone.errors.includes(first.errors[0]!)) return fail(title, text, `falta, mesmo sem o outro engano, ${first.text}obtido ${alone.text}`);
        totals["escondidos por outro erro"]++;
        continue;
      }
      if (/T0503|T0505/.test(first.errors[0] ?? "")) continue;
    }
    // Seção 16: logo depois de `own` ou `ref`, um nome que não serve era T0102, e é T0302, ou T0201
    // se não existe, no mesmo lugar.
    if (/T0102 \w+: found `[A-Za-z_$][\w$]*`, expected a type of number or `boolean`/.test(first.text)) {
      const at = first.errors[0]!.slice(0, -5);
      const before = Buffer.from(text, "latin1").subarray(0, offset(Buffer.from(text, "latin1"), at.trim())).toString("latin1");
      if (/\b(own|ref)\s+$/.test(before) && ["T0201", "T0302"].some((code) => found.errors.includes(at + code))) {
        totals["own ou ref antes de outro nome"]++;
        continue;
      }
    }
    // f<T>(x) com um f que não existe era T0302, e é T0201, no mesmo lugar.
    if (/T0302 \w+: `[\w$]+` is not a generic function, so it takes no types\s*$/.test(first.text) && found.errors.includes(`${first.errors[0]!.slice(0, -5)}T0201`)) {
      totals["f<T>(x) com um f que não existe"]++;
      continue;
    }
    if (first.errors.length > 0 && !found.errors.includes(first.errors[0]!)) return fail(title, plan.whole, `falta ${first.text}obtido ${found.text}`);
  }
}

const plans = Array.from({ length: Number(options.count) }, (_, number) => {
  const isPair = number % 3 === 0;
  const base = sources[below(isPair ? accepted : sources.length)]!;
  const list = bodies(base);
  if (isPair && list.length > 1) {
    const second = 1 + below(list.length - 1);
    const first = below(second);
    // O engano fica em uma linha, para que o outro não mude de lugar.
    const b = spoil(base, ...list[second]!);
    const a = spoil(base, ...list[first]!);
    const both = a.slice(0, a.length - (base.length - list[first]![1])) + b.slice(list[first]![1]);
    const gap = a.length - base.length;
    const sameLine = !base.slice(list[first]![0], list[second]![1]).includes("\n");
    // Uma crase a mais ou a menos junta as duas funções em um texto só.
    const quotes = (text: string) => text.split("`").length;
    // E uma chave a mais ou a menos dentro de um texto o deixa aberto.
    const held = (text: string) => text.split("\n").filter((line) => line.includes("`")).join("").replace(/[^{}]/g, "");
    if (a !== base && b !== base && quotes(a) === quotes(base) && quotes(b) === quotes(base) && held(a) === held(base) && held(b) === held(base) && !(sameLine && gap !== 0) && a.split("\n").length === base.split("\n").length) return { base, whole: both, alone: [a, b], names: [...base.matchAll(/function\s+(\w+)/g)].map((m) => m[1]!) };
  }
  let whole = number % 4 === 1 ? covering(base, [...FUNCTIONS, ...PLACED], below) : base;
  for (let n = 1 + (below(3) ? 0 : below(3)); n > 0; n--) whole = spoil(whole, 0, whole.length);
  return { base, whole, alone: [whole], names: [] };
});
// Um caso fixo de cada diferença aceita que os sorteios raramente mostram. Cada um precisa contar na sua linha.
const accepts = "export function main(): void { }\n";
const same = (whole: string) => ({ base: whole, whole, alone: [whole], names: [] });
// A chave que falta deixa `let i` fora da função, e main usa outro `i`, que não existe.
const base = "function first(values: u32[]): u32 {\n  if (values.length < 2) {\n    return 0;\n  }\n  const one: u32 = 1;\n  let i: u32 = one;\n  return i;\n}\nexport function main(): void {\n  for (let i: u32 = 0; i < 3; i++) { }\n}\n";
const brace = (text: string) => text.replace("2) {", "2) <");
const loop = (text: string) => text.replace("for (let i", "for (let j");
const fixed: [keyof typeof totals, Parameters<typeof test>[2]][] = [
  ["let fora da função", { base, whole: brace(loop(base)), alone: [brace(base), loop(base)], names: [] }],
  ["[ que começa um tipo", same(`function g(names: string[]): void { const f: [x: string) => void = print; }\n${accepts}`)],
  ["função guardada que usa um ref", same(`interface Person { name: string; }\nfunction g(ref p: u64): () => void { return () => { p.name = "a"; }; }\n${accepts}`)],
  ["nome que não existe em um argumento", same(`function id<T>(x: T): T { return x; }\nfunction g(): void { const a = id(() => x); }\n${accepts}`)],
  ["palavras que agora são nomes", same(`function f(a: u32): void { }\nexport function main(): void { f<throws>(1); }\n`)],
  ["checked e outros que só chamam a si mesmos", same(`function checked(): u32 throws Overflow { return try checked(); }\n${accepts}`)],
];
for (const [name, plan] of fixed) {
  const before = totals[name];
  await test(-1, 0, plan);
  if (totals[name] !== before + 1) fail(`caso fixo: ${name}`, plan.whole, "não contou como essa diferença");
}
let next = 0;
await Promise.all([0, 1, 2, 3].map(async (worker) => {
  while (next < plans.length) {
    const number = next++;
    await test(number, worker, plans[number]!);
  }
}));

// Os limites.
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
if (onlyNew.length > 0) console.log(`Aceitos pelo antigo sem o ref, e recusados pelo novo:\n  ${onlyNew.join("\n  ")}`);
console.log(`${options.count} programas, ${failures} falhas (${refused.length} programas certos que o antigo recusa ficaram de fora): ${JSON.stringify(totals)}, ${JSON.stringify(Object.fromEntries([...codes].sort()))}, correções: ${JSON.stringify(Object.fromEntries([...fixes].sort()))}`);
process.exit(failures ? 1 : 0);
