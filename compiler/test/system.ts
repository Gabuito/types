// Onde os testes rodam: Linux, Wine (--wine) ou Windows real, e a pasta em que trabalham.
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { startWine } from "../../tools/lib/wine.ts";

export const root = resolve(import.meta.dirname, "../..");
const option = (name: string) => {
  const at = process.argv.indexOf(name);
  return at < 0 ? undefined : process.argv[at + 1];
};

export const wine = process.argv.includes("--wine") ? startWine() : null;
export const windows = wine !== null || process.platform === "win32";
export const exe = windows ? ".exe" : "";
export const compiler = join(root, windows ? "build/windows-x64/types.exe" : "build/linux-x64/types");

// Uma pasta nova dentro da pasta de --work ou, sem essa opção, da pasta temporária do sistema.
export function workFolder(name: string): string {
  const parent = resolve(option("--work") ?? tmpdir());
  mkdirSync(parent, { recursive: true });
  return mkdtempSync(join(parent, `types-${name}-`));
}

// Um erro de compilação em JSON. fix é a única correção possível, quando existe.
export type Report = { code: string; at: string; message: string; related?: { at: string; message: string }; fix?: { at: string; remove: number; insert: string; review?: boolean; note?: string } };
// check --json escreve um erro por linha e, se passam de 100, quantos ficaram de fora.
export const reportsOf = (stdout: string): Report[] => stdout.split("\n").filter(Boolean).map((line) => JSON.parse(line)).filter((one) => one.more === undefined);
export function applyFix(text: Buffer, fix: NonNullable<Report["fix"]>, file: string): Buffer {
  const [line, column] = fix.at.slice(file.length + 1).split(":").map(Number);
  let at = 0;
  for (let i = 1; i < line!; i++) at = text.indexOf(10, at) + 1;
  at += column! - 1;
  return Buffer.concat([text.subarray(0, at), Buffer.from(fix.insert), text.subarray(at + fix.remove)]);
}

// A saída de erros sem as linhas de quem chamou, que vêm depois da linha de um defeito ou da memória esgotada. Só tira o
// fim, e só na forma exata. O que elas dizem é conferido em called.ts, modules.ts e tests.ts. Com o texto do programa, de
// um arquivo só, elas têm que existir se o defeito é fora de main, e a última tem que ser uma chamada escrita nela.
export function withoutCalls(stderr: string, source?: string): string {
  const [, before, calls] = /^((?:[^]*\n)?(?:defect D\d{4} [^\n]*|memory exhausted)\r?\n)((?: {2}(?:called by [^\n]+ at [^\n]+:\d+:\d+|\.{3} \d+ more calls)\r?\n)*)$/.exec(stderr) ?? [];
  if (before === undefined) return stderr;
  const place = /defect D\d{4} \w+ at [^\n]*?:(\d+):\d+(?:: [^\n]*)?\r?\n$/.exec(before);
  if (source === undefined || place === null) return before;
  const plain = source.replace(/"(?:\\[^]|[^"\\\n])*"|\/\/.*|\/\*[^]*?\*\//g, (one) => one.replace(/[^\n]/g, " "));
  const start = plain.search(/\bexport\s+function\s+main\b/);
  let end = plain.indexOf("{", start), open = 1;
  while (open > 0 && ++end < plain.length) open += plain[end] === "{" ? 1 : plain[end] === "}" ? -1 : 0;
  const lineOf = (at: number): number => plain.slice(0, at).split("\n").length;
  const inMain = Number(place[1]) >= lineOf(start) && Number(place[1]) <= lineOf(end);
  const isWhole = calls === "" ? inMain : / {2}called by (?:a function in )?main at [^\n]*\n$/.test(calls!);
  return isWhole ? before : `${stderr}(não diz quem chamou)\n`;
}

// O que o otimizador diz que fez em cada programa, com --internal-did: em quantos cada coisa aconteceu.
export function countDid(counts: Record<string, number>, stderr: string): void {
  if (/^wrong [1-9]/m.test(stderr)) throw new Error("o grafo tem um valor do tipo errado");
  for (const [, name, times] of stderr.matchAll(/^([a-z]+) (\d+)$/gm)) if (name !== "wrong") counts[name!] = (counts[name!] ?? 0) + (times === "0" ? 0 : 1);
}
