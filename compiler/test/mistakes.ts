// Programs with one mistake each, from mistakes.txt, mistakes-std.txt, mistakes-out.txt and mistakes-ts.txt. The right program compiles and writes what is
// expected. The wrong one has exactly one error, at the marked place. If there is a fix or suggestion, applying it, and those
// that the compiler asks for next, up to two, makes the program write the same as the right one.
// Usage: node compiler/test/mistakes.ts [--wine] [--right], to check only the right programs
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { applyFix, compiler, wine, workFolder, type Report } from "./system.ts";

const folder = workFolder("mistakes");
const launch = (args: string[], cwd: string) => run([...(wine ? [...wine.prefix, wine.loader] : []), compiler, ...args], "", { cwd, timeoutMs: 60_000 });
let failures = 0;
const fail = (title: string, message: string) => {
  failures++;
  console.log(`FALHOU ${title}\n  ${message}`);
};
const counts: Record<string, number> = { fix: 0, review: 0, none: 0 };
const codes = new Map<string, number>();
// Each form that a message tells to write has to appear, equal, in some right program of mistakes-out.txt.
// `...` stands for any text and, in mistakes-ts.txt, `T` for any type. The key is the message with the forms replaced by ``.
const shown = new Map<string, { message: string; proved: boolean }>();
const show = (message: string, right: string, any: boolean) => {
  const advice = message.indexOf("write `");
  if (advice < 0) return;
  const forms = message.slice(advice).split("`").filter((form, i) => i % 2 === 1 && /[ ([]/.test(form));
  if (forms.length === 0) return;
  const key = message.replace(/`[^`]*`/g, "``");
  const one = shown.get(key) ?? { message, proved: false };
  const flat = right.replace(/\s+/g, " ");
  const pattern = (form: string) => form.split("...").map((part) => part.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&").replace(/\bT\b/g, any ? "\\w+" : "T")).join(".*");
  one.proved ||= forms.every((form) => new RegExp(pattern(form)).test(flat));
  shown.set(key, one);
};
const cases = ["mistakes.txt", "mistakes-std.txt", "mistakes-out.txt", "mistakes-ts.txt"].flatMap((name) =>
  readFileSync(join(import.meta.dirname, name), "utf8").split(/^=== /m).slice(1).map((text) => ({ text, isExact: name === "mistakes-out.txt" || name === "mistakes-ts.txt", isForeign: name === "mistakes-ts.txt" })));
for (const [number, { text, isExact, isForeign }] of cases.entries()) {
  const [, title, body, all] = text.match(/^(.*)\n([^]*?)^--- ([^]*)$/m)!;
  const [output, said] = all!.split("\n> ");
  const [code, kind] = title!.split(" ") as [string, string];
  counts[kind]!++;
  codes.set(code, (codes.get(code) ?? 0) + 1);
  const expected = output!.trim() === "" ? "" : output!.trimEnd().split(",").join("\n") + "\n";
  const parts = body!.startsWith("//// ") ? body!.split(/^\/\/\/\/ /m).slice(1) : [`main.ty\n${body}`];
  const files = (side: 1 | 2) => new Map(parts.map((part) => {
    const end = part.indexOf("\n");
    return [part.slice(0, end), part.slice(end + 1).replace(/‹([^¦›]*)¦([^›]*)›/g, (...found) => found[side])] as [string, string];
  }));
  const write = (at: string, list: Map<string, string>) => {
    for (const [path, content] of list) {
      mkdirSync(dirname(join(at, path)), { recursive: true });
      writeFileSync(join(at, path), content);
    }
  };
  const right = join(folder, `${number}-right`);
  write(right, new Map([...files(2)].map(([path, content]) => [path, content.replaceAll("§", "")])));
  const good = launch(["run", "main.ty"], right);
  if (good.exit !== 0 || good.stdout !== expected) fail(title!, `o programa certo: código ${good.exit ?? good.failure} ${good.stderr}${good.stdout}`);
  if (process.argv.includes("--right") || code === "ok") continue;

  const at = join(folder, `${number}-wrong`);
  const wrong = files(1);
  let place = "";
  for (const [path, content] of wrong) {
    const mark = content.indexOf("§");
    if (mark < 0) continue;
    place = `${path}:${content.slice(0, mark).split("\n").length}:${Buffer.byteLength(content.slice(content.lastIndexOf("\n", mark) + 1, mark)) + 1}`;
    wrong.set(path, content.replace("§", ""));
  }
  write(at, wrong);
  for (let round = 0; round < 4; round++) {
    const result = launch(["check", "main.ty", "--json"], at);
    const reports = result.stdout.split("\n").filter((line) => line !== "").map((line) => JSON.parse(line) as Report & { fix?: { review?: boolean } });
    if (round > 0 && reports.length === 0) {
      const fixed = launch(["run", "main.ty"], at);
      if (fixed.exit !== 0 || fixed.stdout !== expected) fail(title!, `depois da correção: código ${fixed.exit ?? fixed.failure} ${fixed.stderr}${fixed.stdout}`);
      for (const [path, content] of isExact ? files(2) : []) {
        const now = readFileSync(join(at, path), "utf8");
        if (now !== content.replaceAll("§", "")) fail(title!, `ficou assim:\n${now}`);
      }
      break;
    }
    if (round === 0) {
      if (reports.length !== 1) fail(title!, `${reports.length} erros, e não um: ${result.stdout}${result.stderr}`);
      if (reports[0]?.code !== code || reports[0].at !== place) fail(title!, `${reports[0]?.code} em ${reports[0]?.at}, e não em ${place}`);
      const found = reports[0]?.fix === undefined ? "none" : reports[0].fix.review ? "review" : "fix";
      if (found !== kind) fail(title!, `a correção é ${found}, e não ${kind}: ${result.stdout}`);
      if (isExact && reports[0]) show(reports[0].message, [...files(2).values()].join("\n").replaceAll("§", ""), isForeign);
      if (isForeign && reports[0]?.message !== said?.trimEnd()) fail(title!, `diz ${reports[0]?.message}`);
      if (kind === "none") break;
    }
    const fix = reports.find((report) => report.fix !== undefined)?.fix;
    if (fix === undefined || round === 3) {
      fail(title!, `depois de ${round} correções: ${result.stdout}`);
      break;
    }
    const path = fix.at.replace(/:\d+:\d+$/, "");
    writeFileSync(join(at, path), applyFix(readFileSync(join(at, path)), fix, path));
  }
}
for (const { message, proved } of process.argv.includes("--right") ? [] : shown.values()) if (!proved) fail("forma mostrada", `nenhum programa certo a tem: ${message}`);
console.log(`${cases.length} programas: ${counts.fix} com correção, ${counts.review} com sugestão e ${counts.none} sem nenhuma; ${[...codes].map(([code, n]) => `${code}: ${n}`).join(", ")}, ${shown.size} mensagens que mostram uma forma; ${failures} falhas`);
rmSync(folder, { recursive: true, force: true });
process.exit(failures === 0 ? 0 : 1);
