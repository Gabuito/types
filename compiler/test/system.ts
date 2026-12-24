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
