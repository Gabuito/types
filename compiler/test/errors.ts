// Todos os erros de uma vez, em programas estragados ao acaso, contra um compilador que só acusa o
// primeiro: o último de chain.txt.
//   1. Os dois aceitam os mesmos programas, e o erro que o antigo acusa está sempre na lista, com o
//      mesmo código e a mesma posição. A lista vem em ordem, sem repetição.
//   2. Dois enganos em funções diferentes: cada erro que o antigo acusa com um só deles continua na
//      lista com os dois. Não conta T0503 nem T0505, porque a função que tem erro pode lançar mais
//      do que se sabe.
// Depois, os limites: mais de 100 erros, em texto e em JSON.
// Uso: node compiler/test/errors.ts [--seed N] [--count N] [--old ARQUIVO] [--keep PASTA]
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { compiler, root, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" },
    count: { type: "string", default: "4000" },
    old: { type: "string" },
    keep: { type: "string" },
    work: { type: "string" },
  },
});
const old = resolve(options.old ?? spawnSync("bash", [join(root, "compiler/chain.sh")], { encoding: "utf8" }).stdout.trim());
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

const cases = (name: string) => readFileSync(join(import.meta.dirname, name), "latin1").split(/^=== .*\n/m).slice(1).map((text) => {
  const clean = text.replace(/^--- [^]*/m, "").replace("\xc2\xa7", "").replace("#nomain\n", "");
  return clean.includes("function main") ? clean : `${clean}export function main(): void { }\n`;
});
const sources = readdirSync(join(root, "tests/programs")).map((name) => readFileSync(join(root, "tests/programs", name, "main.ty"), "latin1"));
for (const name of ["programs-1.txt", "programs-2.txt"]) sources.push(...cases(name));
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
for (const name of ["rejected.txt", "rejected-1.txt", "rejected-2.txt"]) sources.push(...cases(name));

type Piece = { text: string; at: number };
const pieces = (text: string): Piece[] => [...text.matchAll(/"(?:\\.|[^"\\\n])*"|[A-Za-z_]\w*|\d[\w.]*|=>|===|!==|&&|\|\||\?\?|[^\s\w]/g)].map((m) => ({ text: m[0], at: m.index }));
const words = pieces(sources.join("\n")).map((piece) => piece.text);
const sort = (word: string) => (/^[A-Za-z_]/.test(word) ? "nome" : /^\d/.test(word) ? "número" : word[0] === '"' ? "texto" : "sinal");
const spoil = (text: string, from: number, to: number): string => {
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
function check(binary: string, file: string): Promise<Outcome> {
  return new Promise((done) => {
    const child = spawn(binary, ["check", file], limits);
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
const totals = { iguais: 0, aceitos: 0, "com mais de um erro": 0, pares: 0, "não suportados": 0, "quedas do antigo": 0 };
function fail(title: string, text: string, message: string) {
  failures++;
  if (failures <= 40) console.log(`FALHOU ${title}: ${message.slice(0, 700)}`);
  if (options.keep) writeFileSync(join(options.keep, `${title}.ty`), text, "latin1");
}
const place = (error: string) => error.split(/[: ]/).slice(0, 2).map(Number) as [number, number];
const ordered = (list: string[]) => list.every((one, i) => {
  if (i === 0) return true;
  const [a, b] = [place(list[i - 1]!), place(one)];
  return a[0] < b[0] || (a[0] === b[0] && (a[1] < b[1] || (a[1] === b[1] && list[i - 1]! < one)));
});

async function test(number: number, worker: number, plan: { base: string; whole: string; alone: string[]; names: string[] }) {
  const file = join(folder, `case-${worker}.ty`);
  const title = `${options.seed}-${number}`;
  writeFileSync(file, plan.whole, "latin1");
  const found = await check(compiler, file);
  if (![0, 1, 3].includes(found.status as number)) return fail(title, plan.whole, `${found.status} ${found.text}`);
  if (/ on line 0\b/.test(found.text)) return fail(title, plan.whole, `fala da linha 0: ${found.text}`);
  if (found.status === 1 && found.errors.length === 0) return fail(title, plan.whole, "recusado sem nenhum erro");
  if (!ordered(found.errors)) return fail(title, plan.whole, `fora de ordem ou repetido: ${found.text}`);
  for (const text of plan.alone) {
    writeFileSync(file, text, "latin1");
    const first = await check(old, file);
    if (first.status === 3 || found.status === 3) {
      totals["não suportados"]++;
      continue;
    }
    if (first.status === 101 && found.status === 1) { // o antigo quebra em `Math.abs()` e em `compare()`
      totals["quedas do antigo"]++;
      continue;
    }
    // Types-3 aceita uma vírgula no fim, export antes de outras declarações.
    if (/T0102 syntax_error: found (`(\)|>|>>)`, expected (another argument|another parameter|an expression|a type|a name|the name of a type parameter)|`(const|{|class|interface|\w+)`, expected `function`)/.test(first.text) || /,\s*>\s*\(/.test(text)) continue;
    // Tudo o que vem depois de um texto que não termina faz parte dele.
    const taken = found.errors[[...found.text.matchAll(/: (T\d{4}) [^\n]*/g)].findIndex((m) => /this (template|comment) does not end/.test(m[0]))];
    if (taken && (plan.alone.length > 1 || / T0201 /.test(first.text))) continue;
    if (taken && first.errors.length > 0 && !ordered([first.errors[0]!, taken])) continue;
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
      const callee = /T0[56]\d\d \w+: `(\w+)` /.exec(first.text)?.[1];
      if (callee && plan.names.includes(callee)) continue;
      const unknown = /T0201 unknown_name: (`\w+` is not declared)/.exec(first.text);
      if (unknown && found.text.includes(unknown[1]!)) continue;
      // Uma instrução com esse nome não é mais lida até o fim.
      const [line, column] = place(first.errors[0] ?? "0:0 ");
      const written = text.split("\n")[line - 1] ?? "";
      const instruction = `${/[^;{}]*$/.exec(written.slice(0, column - 1))![0]}${/^[^;{}]*/.exec(written.slice(column - 1))![0]}`;
      if ([...found.text.matchAll(/T0201 unknown_name: `(\w+)` is not declared/g)].some((m) => new RegExp(`\\b${m[1]}\\b`).test(instruction))) continue;
      if (/T0503|T0505/.test(first.errors[0] ?? "")) continue;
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
    if (a !== base && b !== base && quotes(a) === quotes(base) && quotes(b) === quotes(base) && !(sameLine && gap !== 0) && a.split("\n").length === base.split("\n").length) return { base, whole: both, alone: [a, b], names: [...base.matchAll(/function\s+(\w+)/g)].map((m) => m[1]!) };
  }
  let whole = base;
  for (let n = 1 + (below(3) ? 0 : below(3)); n > 0; n--) whole = spoil(whole, 0, whole.length);
  return { base, whole, alone: [whole], names: [] };
});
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
console.log(`${options.count} programas, ${failures} falhas: ${JSON.stringify(totals)}, ${JSON.stringify(Object.fromEntries([...codes].sort()))}`);
process.exit(failures ? 1 : 0);
