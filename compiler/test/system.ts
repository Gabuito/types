// Where the tests run: Linux, Wine (--wine) or real Windows, and the directory where they work.
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { startWine } from "../../tools/lib/wine.ts";

export const root = resolve(import.meta.dirname, "../..");
const option = (name: string) => {
  const at = process.argv.indexOf(name);
  return at < 0 ? undefined : process.argv[at + 1];
};

// How many cases to draw: a wrong number would make the test pass without checking anything. Checked here, for all tests.
const COUNTS = ["--count", "--runs", "--layouts", "--moves", "--rounds", "--thousands", "--every", "--defects"];
process.argv.forEach((word, i) => {
  const [name, joined] = word.split("=", 2) as [string, string?];
  if (!COUNTS.includes(name) && name !== "--seed") return;
  const given = joined ?? process.argv[i + 1];
  if (name === "--seed" && (given === undefined || given.startsWith("--"))) return; // in programs.ts, it is the seed compiler
  const value = /^\d+$/.test(given ?? "") ? Number(given) : NaN;
  if (!Number.isSafeInteger(value) || (value === 0 && name !== "--seed")) {
    console.error(`${name} precisa ser um inteiro ${name === "--seed" ? "a partir de zero" : "positivo"}, e não ${given ?? "vazio"}`);
    process.exit(2);
  }
});

export const wine = process.argv.includes("--wine") ? startWine() : null;
// With --collect, the programs compiled with --debug-alloc collect garbage at each allocation: what the program still uses
// and the collector does not see vanishes soon, and not once in millions.
export const collect = process.argv.includes("--collect");
if (collect) {
  process.env.TYPES_GC_STRESS = "1";
  wine?.prefix.push("TYPES_GC_STRESS=1");
}
export const windows = wine !== null || process.platform === "win32";
export const exe = windows ? ".exe" : "";
export const compiler = join(root, windows ? "build/windows-x64/types.exe" : "build/linux-x64/types");

// A random program ends with exit code 0 or stops with a defect. A signal or the timeout, which give null, are never
// valid, even if both sides of a comparison end that way.
export const isEnding = (exit: number | string | null, stderr: string) => exit === 0 || (exit === 101 && /^defect D\d{4} /m.test(stderr));
// What the program wrote, if it ended with 0. Otherwise, how it ended, which no test expects.
export const written = (one: { exit: number | null; failure?: string; stdout: string; stderr: string }) =>
  one.exit === 0 && one.failure === undefined ? one.stdout : `terminou com ${one.failure ?? one.exit}: ${one.stdout}${one.stderr}`;

// A new directory inside that of --work or, without that option, the system's temporary one.
export function workFolder(name: string): string {
  const parent = resolve(option("--work") ?? tmpdir());
  mkdirSync(parent, { recursive: true });
  return mkdtempSync(join(parent, `types-${name}-`));
}

// A compile error in JSON. fix is the only possible fix, when there is one.
export type Report = { code: string; at: string; error: string; message: string; related?: { at: string; message: string }; fix?: { at: string; remove: number; insert: string; review?: boolean; note?: string } };
// check --json writes one error per line and, if they go past 100, how many were left out.
export const reportsOf = (stdout: string): Report[] => stdout.split("\n").filter(Boolean).map((line) => JSON.parse(line)).filter((one) => one.more === undefined);
export function applyFix(text: Buffer, fix: NonNullable<Report["fix"]>, file: string): Buffer {
  const [line, column] = fix.at.slice(file.length + 1).split(":").map(Number);
  let at = 0;
  for (let i = 1; i < line!; i++) at = text.indexOf(10, at) + 1;
  at += column! - 1;
  return Buffer.concat([text.subarray(0, at), Buffer.from(fix.insert), text.subarray(at + fix.remove)]);
}

// The error output without the line of the index, which bounds.ts checks, and without those of the callers, after the line of a
// defect or of exhausted memory. It only removes the
// end, and only in the exact form. What they say is checked in called.ts, modules.ts and tests.ts. With the text of the program,
// of a single file, they have to exist if the defect is outside main, and the last one has to be a call written in it.
export function withoutCalls(stderr: string, source?: string): string {
  const [, before, calls] = /^((?:[^]*\n)?(?:defect D\d{4} [^\n]*|memory exhausted)\r?\n)(?: {2}index \d+, length \d+\r?\n)?((?: {2}(?:called by [^\n]+ at [^\n]+:\d+:\d+|\.{3} \d+ more calls)\r?\n)*)$/.exec(stderr) ?? [];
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

// What the optimizer says that it did in each program, with --internal-did: in how many each thing happened.
export function countDid(counts: Record<string, number>, stderr: string): void {
  if (/^wrong [1-9]/m.test(stderr)) throw new Error("o grafo tem um valor do tipo errado");
  for (const [, name, times] of stderr.matchAll(/^([a-z]+) (\d+)$/gm)) if (name !== "wrong") counts[name!] = (counts[name!] ?? 0) + (times === "0" ? 0 : 1);
}

// The reason that a D0010 shows after the position of the method name.
export const grew = (method: string): string =>
  method === "sort"
    ? "`sort` would lose the elements added while it sorted: add them after it"
    : `\`${method}\` visits only the elements that were there when it started: add the others after it, or use \`for...of\``;
