// Confere o código e a posição exata de cada erro de compilação de rejected.txt. Onde o erro
// traz a correção, ela é aplicada, e o programa precisa ser aceito.
// Linhas "--- ": a mensagem e a posição relacionada. A semente tem mensagens próprias.
// A semente também aceita a marca ref na chamada sem conferir: para ela, esses casos são válidos.
// Uso: node compiler/test/rejected.ts [compilador]
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { applyFix, type Report } from "./system.ts";

const root = resolve(import.meta.dirname, "../..");
const compiler = resolve(process.argv[2] ?? join(root, "build/linux-x64/types0"));
const folder = mkdtempSync(join(tmpdir(), "types-rejected-"));
const cases = readFileSync(join(import.meta.dirname, "rejected.txt"), "utf8").split(/^=== /m).slice(1);
const isSeed = compiler === join(root, "build/seed/types0");
let failures = 0;

for (const text of cases) {
  const end = text.indexOf("\n");
  const title = text.slice(0, end);
  const code = title.split(" ", 1)[0]!;
  // As linhas "--- " do fim trazem a mensagem e, se houver, a outra posição com a mensagem dela.
  let [source, message, related] = text.slice(end + 1).split(/^--- /m).map((part) => part.slice(0, -1)) as [string, string?, string?];
  if (source.startsWith("#nomain\n")) source = source.slice(8);
  else if (!source.includes("function main") && !source.includes("function §main")) source += "\nexport function main(): void { }\n";

  let expected = "";
  const hasFix = code === "T0417" || code === "T0418";
  if (code !== "ok") {
    const before = source.split("§", 1)[0]!;
    const line = before.split("\n").length;
    const column = Buffer.byteLength(before.slice(before.lastIndexOf("\n") + 1)) + 1;
    expected = `${code} ${line}:${column}`;
    if (hasFix && isSeed) expected = "";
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
      const report = JSON.parse(result.stdout.split("\n", 1)[0]!) as Report;
      actual = `${report.code} ${report.at.slice(file.length + 1)}`;
      const other = report.related && `${report.related.at.slice(file.length + 1)} ${report.related.message}`;
      if (!isSeed && (report.message !== message || other !== related)) actual += `\n--- ${report.message}${other ? `\n--- ${other}` : ""}`;
      if (hasFix !== (report.fix !== undefined)) actual += hasFix ? " sem correção" : " com correção";
      else if (report.fix) {
        const fixed = applyFix(Buffer.from(variant), report.fix, file);
        writeFileSync(file, fixed);
        const again = spawnSync(compiler, ["check", file], { encoding: "utf8", timeout: 10_000 });
        if (again.status !== 0) actual += `; corrigido: ${again.stderr}${fixed}`;
      }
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
