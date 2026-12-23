// Confere o código e a posição exata de cada erro de compilação de rejected.txt.
// Uso: node compiler/test/rejected.ts [compilador]
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const compiler = resolve(process.argv[2] ?? join(root, "build/linux-x64/types0"));
const folder = mkdtempSync(join(tmpdir(), "types-rejected-"));
const cases = readFileSync(join(import.meta.dirname, "rejected.txt"), "utf8").split(/^=== /m).slice(1);
let failures = 0;

for (const text of cases) {
  const end = text.indexOf("\n");
  const title = text.slice(0, end);
  const code = title.split(" ", 1)[0]!;
  let source = text.slice(end + 1, -1);
  if (source.startsWith("#nomain\n")) source = source.slice(8);
  else if (!source.includes("function main") && !source.includes("function §main")) source += "\nexport function main(): void { }\n";

  let expected = "";
  if (code !== "ok") {
    const before = source.split("§", 1)[0]!;
    const line = before.split("\n").length;
    const column = Buffer.byteLength(before.slice(before.lastIndexOf("\n") + 1)) + 1;
    expected = `${code} ${line}:${column}`;
    source = source.replace("§", "");
  }
  // Os fins de linha não podem mudar o resultado, nem a posição.
  for (const [name, variant] of [["LF", source], ["CRLF", source.replaceAll("\n", "\r\n")]] as const) {
    const file = join(folder, "case.ty");
    writeFileSync(file, variant);
    const result = spawnSync(compiler, ["check", file, "--json"], { encoding: "utf8", timeout: 10_000 });
    let actual = `código ${result.status ?? result.signal}`;
    if (result.status === 0) actual = "";
    if (result.status === 1) {
      const report = JSON.parse(result.stdout.split("\n", 1)[0]!) as { code: string; at: string };
      actual = `${report.code} ${report.at.slice(file.length + 1)}`;
    }
    if (actual !== expected) {
      failures++;
      console.log(`FALHOU ${title} (${name})\n  esperado: ${expected || "aceito"}\n  obtido:   ${actual || "aceito"}`);
    }
  }
}
rmSync(folder, { recursive: true });
console.log(`${cases.length} casos, ${failures} falhas`);
process.exit(failures ? 1 : 0);
