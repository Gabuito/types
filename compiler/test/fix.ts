// `types check --fix`: the cases of fix.txt. Each one says the exit code, the files, how they end up and,
// after "--- ", the errors that remain. A file without "depois" may not be touched, and each case runs
// with LF and with CRLF. Then, the commands that do not accept the option and the file that cannot be written.
// Usage: node compiler/test/fix.ts [--wine]
import { chmodSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, reportsOf, windows, wine, workFolder } from "./system.ts";

const folder = workFolder("fix");
const launch = (args: string[], cwd: string) => run([...(wine ? [...wine.prefix, wine.loader] : []), compiler, ...args], "", { cwd, timeoutMs: 60_000 });
let failures = 0;
const fail = (title: string, message: string) => {
  failures++;
  console.log(`FALHOU ${title}\n  ${message}`);
};
const cases = readFileSync(join(import.meta.dirname, "fix.txt"), "utf8").split(/^=== /m).slice(1);
const old = new Date("2020-01-01T00:00:00Z");
for (const [number, text] of cases.entries()) {
  const [body, ...errors] = text.split(/^--- /m) as [string, ...string[]];
  const [head, ...parts] = body.split(/^\/\/\/\/ /m) as [string, ...string[]];
  const exit = Number(head[0]);
  for (const ending of ["\n", "\r\n"]) {
    const title = `${head.trim()} (${ending === "\n" ? "LF" : "CRLF"})`;
    const at = join(folder, `${number}-${ending.length}`);
    const before = new Map<string, string>();
    const after = new Map<string, string>();
    for (const part of parts) {
      const end = part.indexOf("\n");
      const [name, then] = part.slice(0, end).split(" ") as [string, string?];
      (then ? after : before).set(name, part.slice(end + 1).replaceAll("\n", ending));
    }
    for (const [name, content] of before) {
      mkdirSync(dirname(join(at, name)), { recursive: true });
      writeFileSync(join(at, name), content);
      utimesSync(join(at, name), old, old);
    }
    const command = ["check", ...(existsSync(join(at, "types.json")) ? [] : ["main.ty"])];
    const result = launch([...command, "--fix", "--json"], at);
    if (result.exit !== exit) fail(title, `código ${result.exit ?? result.failure}: ${result.stdout}${result.stderr}`);
    const left = reportsOf(result.stdout).map((one) => `${one.at.replaceAll("\\", "/")} ${one.code}`).join("\n");
    if (left !== errors.map((one) => one.trim()).join("\n")) fail(title, `restaram: ${left}`);
    for (const [name, content] of before) {
      const now = readFileSync(join(at, name), "utf8");
      if (now !== (after.get(name) ?? content)) fail(title, `${name} ficou\n${now}`);
      if (!after.has(name) && statSync(join(at, name)).mtimeMs !== old.getTime()) fail(title, `${name} foi gravado sem mudar`);
    }
    const again = launch([...command, "--json"], at);
    if (again.exit !== exit || again.stdout !== result.stdout) fail(title, `check diz outra coisa depois: ${again.stdout}`);
  }
}
// One of the files can only be read: none changes. Root could write, so the test runs as another user.
if (!windows) {
  const at = join(folder, "read-only");
  const [main, lib] = ["import { a } from \"./lib.ty\";\nexport function main(): void { a() }\n", "export function a(): void { const x: u32 = 1 }\n"];
  mkdirSync(at);
  writeFileSync(join(at, "main.ty"), main);
  writeFileSync(join(at, "lib.ty"), lib);
  chmodSync(folder, 0o755);
  chmodSync(join(at, "main.ty"), 0o666);
  chmodSync(join(at, "lib.ty"), 0o444);
  const other = process.getuid!() === 0 ? ["setpriv", "--reuid=65534", "--regid=65534", "--clear-groups"] : [];
  const result = run([...other, compiler, "check", "main.ty", "--fix"], "", { cwd: at, timeoutMs: 60_000 });
  if (result.exit !== 2 || result.stdout !== "" || !/cannot write .*lib\.ty\n.*changed no file\n$/.test(result.stderr)) fail("só de leitura", `código ${result.exit ?? result.failure}: ${result.stdout}${result.stderr}`);
  if (readFileSync(join(at, "main.ty"), "utf8") !== main || readFileSync(join(at, "lib.ty"), "utf8") !== lib) fail("só de leitura", "um arquivo mudou");
}
// The file is replaced whole, with its permissions and its link. Where nothing can be created, the text is written over it.
if (!windows && !wine) {
  const at = join(folder, "troca");
  const [start, end] = ["export function main(): void { const x: u32 = 1 }\n", "export function main(): void { const x: u32 = 1; }\n"];
  const other = process.getuid!() === 0 ? ["setpriv", "--reuid=65534", "--regid=65534", "--clear-groups"] : [];
  chmodSync(folder, 0o755);
  for (const [name, before, mode, isNew] of [["pasta aberta", [], 0o777, true], ["pasta fechada", other, 0o555, false]] as const) {
    mkdirSync(at);
    writeFileSync(join(at, "b.ty"), start);
    symlinkSync("b.ty", join(at, "a.ty"));
    chmodSync(join(at, "b.ty"), 0o666);
    chmodSync(at, mode);
    const { ino } = statSync(join(at, "b.ty"));
    const result = run([...before, compiler, "check", "a.ty", "--fix"], "", { cwd: at, timeoutMs: 60_000 });
    const facts = statSync(join(at, "b.ty"));
    const seen = [result.exit, result.stderr, readFileSync(join(at, "b.ty"), "utf8"), readdirSync(at).sort().join(), lstatSync(join(at, "a.ty")).isSymbolicLink(), facts.mode & 0o777, facts.ino !== ino];
    if (JSON.stringify(seen) !== JSON.stringify([0, "", end, "a.ty,b.ty", true, 0o666, isNew])) fail(name, JSON.stringify(seen));
    chmodSync(at, 0o777);
    rmSync(at, { recursive: true });
  }
}
// The disk fills up in the middle of the write: the old text comes back.
if (!windows) {
  const file = join(folder, "full.ty");
  const start = "export function main(): void { const x: u32 = 1 }\n";
  const text = `${start}//${" ".repeat(1021 - start.length)}\n`; // 1024 bytes, and a ; no longer fits
  writeFileSync(file, text);
  const result = run(["bash", "-c", 'trap "" XFSZ; ulimit -f 1; exec "$0" "$@"', compiler, "check", file, "--fix"], "", { cwd: folder, timeoutMs: 60_000 });
  if (result.exit !== 2 || result.stderr !== `types: cannot write ${file}\n`) fail("disco cheio", `código ${result.exit ?? result.failure}: ${result.stderr}`);
  if (readFileSync(file, "utf8") !== text) fail("disco cheio", "o arquivo mudou");
}
const alone = join(folder, "main.ty");
writeFileSync(alone, "export function main(): void { }\n");
for (const args of [["build", "main.ty", "-o", "a.bin", "--fix"], ["run", "main.ty", "--fix"], ["signatures", "main.ty", "--fix"], ["check", "none.ty", "--fix"]]) {
  const result = launch(args, folder);
  if (result.exit !== 2 || result.stderr === "") fail(args.join(" "), `código ${result.exit}`);
}
rmSync(folder, { recursive: true });
console.log(`${cases.length} casos, ${failures} falhas`);
process.exit(failures ? 1 : 0);
