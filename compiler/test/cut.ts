// Textos cortados: o começo de um programa, até qualquer byte, ou um programa sem um pedaço do meio.
// É o que o compilador recebe enquanto alguém escreve. `check`, também com --json e --fix, precisa
// terminar com 0, 1 ou 3, sem defeito, e dizer algum erro se recusar.
// Antes deles, cada programa de mistakes-ts.txt, com o engano e certo, é cortado depois de cada palavra ou sinal,
// e de novo com o último nome declarado no fim, porque há mensagens que procuram a declaração do nome. Nenhum desses
// cortes é sorteado, e a resposta de cada um, se não é um programa inteiro, é um erro com código.
// Uso: node compiler/test/cut.ts [--seed N] [--count N] [--compiler ARQUIVO]
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { compiler as built, root } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "8000" }, compiler: { type: "string", default: built } },
});
const compiler = resolve(options.compiler);
const folder = mkdtempSync(join(tmpdir(), "types-cut-"));
let state = Number(options.seed) * 15_485_863;
const below = (n: number) => {
  // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
};

const sources: string[] = [];
for (const name of readdirSync(import.meta.dirname).filter((one) => /^(programs|rejected|mistakes)[-\w]*\.txt$/.test(one))) {
  for (const text of readFileSync(join(import.meta.dirname, name), "latin1").split(/^=== .*\n/m).slice(1)) {
    sources.push(text.replace(/^--- [^]*/m, "").replace(/\xc2\xa7 ?/g, "").replace(/\xe2\x80\xb9([^]*?)\xc2\xa6([^]*?)\xe2\x80\xba/g, "$1"));
  }
}
for (const name of readdirSync(join(root, "tests/programs"))) sources.push(readFileSync(join(root, "tests/programs", name, "main.ty"), "latin1"));

// Corta em qualquer byte, ou logo depois de uma palavra ou sinal, onde quem escreve costuma parar.
const place = (text: string) => {
  const at = below(text.length + 1);
  return below(2) ? at : at + (text.slice(at).match(/^\w*\s*\W?/)?.[0].length ?? 0);
};
const cuts = new Set<string>();
for (const text of readFileSync(join(import.meta.dirname, "mistakes-ts.txt"), "latin1").split(/^=== .*\n/m).slice(1)) {
  const marked = text.replace(/^--- [^]*/m, "").replace(/^\/\/\/\/ .*\n/gm, "").replace(/\xc2\xa7/g, "");
  for (const side of ["$1", "$2"]) {
    const whole = marked.replace(/\xe2\x80\xb9([^]*?)\xc2\xa6([^]*?)\xe2\x80\xba/g, side);
    for (const token of whole.matchAll(/\w+|[^\w\s]/g)) {
      const text = whole.slice(0, token.index + token[0].length);
      cuts.add(text);
      const name = text.match(/[^]*\b(?:const|let|function|type|interface) (\w+)/)?.[1];
      if (name) cuts.add(`${text} ${name}`);
    }
  }
}
const random = Array.from({ length: Number(options.count) }, () => {
  let text = sources[below(sources.length)]!;
  if (text.length > 3000) { // só uma parte dos programas grandes, para que o corte caia em mais lugares
    const from = text.indexOf("\n", below(text.length - 2000)) + 1;
    text = text.slice(from, from + 2000);
  }
  if (below(3)) return text.slice(0, place(text));
  const [from, to] = [place(text), place(text)].sort((a, b) => a - b) as [number, number];
  return text.slice(0, from) + text.slice(Math.min(to, from + below(60)));
});
const plans = [...cuts, ...random];
const start = (args: string[]) => new Promise<{ exit: number | string; text: string }>((done) => {
  const child = spawn(compiler, args, { timeout: 10_000, stdio: ["ignore", "pipe", "pipe"] });
  let text = "";
  for (const from of [child.stdout, child.stderr]) from.on("data", (part) => (text += part.toString("latin1")));
  child.on("close", (code, signal) => done({ exit: code ?? signal ?? "?", text }));
});
let failures = 0;
const counts = { aceitos: 0, recusados: 0, "não suportados": 0 };
const known = new Set<string>();
let next = 0;
await Promise.all([0, 1, 2, 3].map(async (worker) => {
  while (next < plans.length) {
    const isCut = next < cuts.size;
    const text = plans[next++]!;
    const file = join(folder, `cut-${worker}.ty`);
    writeFileSync(file, text, "latin1");
    const isOpen = isCut && !/[;}]$/.test(text); // falta o resto de uma declaração
    for (const args of [["check", file, "--json"], ["check", file, "--fix"]]) {
      const got = await start(args);
      const isRight = (got.exit === 0 && !isOpen) || ((got.exit === 1 || got.exit === 3) && /T\d{4}|not supported|limit|too /.test(got.text));
      if (!isRight) {
        failures++;
        const what = `${got.exit} ${got.text.replaceAll(file, "cut.ty").replace(/cut\.ty:\d+:\d+/, "").trim().slice(0, 200)}`;
        if (!known.has(what)) console.log(`FALHOU ${args[2]}: ${got.exit} ${got.text.trim().slice(0, 300)}\n${text.slice(-300)}\n----`);
        known.add(what);
        break;
      }
      if (args[2] === "--json") counts[got.exit === 0 ? "aceitos" : got.exit === 1 ? "recusados" : "não suportados"]++;
    }
  }
}));
rmSync(folder, { recursive: true, force: true });
console.log(`${plans.length} textos, ${cuts.size} deles cortados em cada ponto, ${failures} falhas: ${JSON.stringify(counts)}`);
process.exit(failures ? 1 : 0);
