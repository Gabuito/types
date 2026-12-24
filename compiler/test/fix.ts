// `types check --fix`: os casos de fix.txt. Cada um diz o código de saída, os arquivos, como ficam e,
// depois de "--- ", os erros que restam. Um arquivo sem "depois" não pode ser tocado, e cada caso roda
// com LF e com CRLF. Depois, os comandos que não aceitam a opção e o arquivo que não pode ser gravado.
// Uso: node compiler/test/fix.ts [--wine]
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, reportsOf, wine, workFolder } from "./system.ts";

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
const alone = join(folder, "main.ty");
writeFileSync(alone, "export function main(): void { }\n");
for (const args of [["build", "main.ty", "-o", "a.bin", "--fix"], ["run", "main.ty", "--fix"], ["signatures", "main.ty", "--fix"], ["check", "none.ty", "--fix"]]) {
  const result = launch(args, folder);
  if (result.exit !== 2 || result.stderr === "") fail(args.join(" "), `código ${result.exit}`);
}
rmSync(folder, { recursive: true });
console.log(`${cases.length} casos, ${failures} falhas`);
process.exit(failures ? 1 : 0);
