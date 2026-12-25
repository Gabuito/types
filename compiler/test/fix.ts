// `types check --fix`: os casos de fix.txt. Cada um diz o código de saída, os arquivos, como ficam e,
// depois de "--- ", os erros que restam. Um arquivo sem "depois" não pode ser tocado, e cada caso roda
// com LF e com CRLF. Depois, os comandos que não aceitam a opção e o arquivo que não pode ser gravado.
// Uso: node compiler/test/fix.ts [--wine]
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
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
// Um dos arquivos só pode ser lido: nenhum muda. O root poderia gravar, então o teste roda como outro.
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
// O disco acaba no meio da gravação: o texto antigo volta.
if (!windows) {
  const file = join(folder, "full.ty");
  const start = "export function main(): void { const x: u32 = 1 }\n";
  const text = `${start}//${" ".repeat(1021 - start.length)}\n`; // 1024 bytes, e um ; não cabe mais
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
