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

// Quantos casos sortear: um número errado faria o teste passar sem conferir nada. É conferido aqui, para todos os testes.
const COUNTS = ["--count", "--layouts", "--moves", "--rounds", "--thousands", "--every", "--defects"];
process.argv.forEach((word, i) => {
  const [name, joined] = word.split("=", 2) as [string, string?];
  if (!COUNTS.includes(name) && name !== "--seed") return;
  const given = joined ?? process.argv[i + 1];
  if (name === "--seed" && (given === undefined || given.startsWith("--"))) return; // em programs.ts, é a semente do compilador
  const value = /^\d+$/.test(given ?? "") ? Number(given) : NaN;
  if (!Number.isSafeInteger(value) || (value === 0 && name !== "--seed")) {
    console.error(`${name} precisa ser um inteiro ${name === "--seed" ? "a partir de zero" : "positivo"}, e não ${given ?? "vazio"}`);
    process.exit(2);
  }
});

export const wine = process.argv.includes("--wine") ? startWine() : null;
export const windows = wine !== null || process.platform === "win32";
export const exe = windows ? ".exe" : "";
export const compiler = join(root, windows ? "build/windows-x64/types.exe" : "build/linux-x64/types");

// Um programa sorteado termina com o código 0 ou para com um defeito. Um sinal ou o prazo esgotado, que dão null, nunca
// valem, mesmo que os dois lados de uma comparação terminem assim.
export const isEnding = (exit: number | string | null, stderr: string) => exit === 0 || (exit === 101 && /^defect D\d{4} /m.test(stderr));
// O que o programa escreveu, se terminou com 0. Se não, como ele terminou, que nenhum teste espera.
export const written = (one: { exit: number | null; failure?: string; stdout: string; stderr: string }) =>
  one.exit === 0 && one.failure === undefined ? one.stdout : `terminou com ${one.failure ?? one.exit}: ${one.stdout}${one.stderr}`;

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
