// Confere o código e a posição exata de cada erro de compilação de rejected.txt e, de Types-1 e Types-2,
// de rejected-1.txt e rejected-2.txt. Onde o erro traz a correção, ela é aplicada, e o programa precisa ser aceito: em
// T0417 e T0418, menos nos casos "sem correção", e nos que terminam em "com correção". Se ela faz o compilador
// acusar outro erro em quem chama, o caso diz qual: "com correção e depois T0601", que a segunda correção resolve,
// ou "com correção e depois T0501 6:7 sem correção", com a posição do segundo, quando a norma não dá correção para o segundo.
// Um caso que termina em "com sugestão e depois T0304" traz uma correção que só pode ser sugestão, e o erro que ela deixa.
// A semente aceita a marca ref na chamada sem conferir: para ela, esses casos são válidos.
// O erro precisa estar entre os que o compilador acusa, que podem ser mais de um: fix.txt confere listas inteiras.
// Linhas "--- " no fim de um caso: a mensagem e a posição relacionada. A semente tem as próprias.
// Uso: node compiler/test/rejected.ts [compilador]
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { applyFix, reportsOf } from "./system.ts";

const root = resolve(import.meta.dirname, "../..");
const compiler = resolve(process.argv[2] ?? join(root, "build/linux-x64/types"));
const folder = mkdtempSync(join(tmpdir(), "types-rejected-"));
// A semente só conhece Types-0, em que readFile e writeFile eram predefinidas.
const files = process.argv[2] ? ["rejected.txt", "rejected-seed.txt"] : ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "rejected-4.txt"];
const cases = files.flatMap((name) => readFileSync(join(import.meta.dirname, name), "utf8").split(/^=== /m).slice(1));
const isSeed = compiler === join(root, "build/seed/types0");
let failures = 0;
// A correção leva o erro à `main`, que precisa tratá-lo, e não há correção automática para isso. São só estes
// quatro, e cada um tem ao lado um caso em que quem chama pode declarar o erro. Outro só entra com o acordo do
// coordenador.
const stopsAtMain = new Set([
  "T0502 erro que se soma ao do parâmetro de tipo",
  "T0501 erros da genérica de dentro, que a de fora não declara",
  "T0501 função devolvida por uma que também lança",
  "T0502 erros de uma função guardada em interface",
]);

for (const text of cases) {
  const end = text.indexOf("\n");
  const title = text.slice(0, end);
  const code = title.split(" ", 1)[0]!;
  // As linhas "--- " do fim trazem a mensagem e, se houver, a outra posição com a mensagem dela.
  let [source, message, related] = text.slice(end + 1).split(/^--- /m).map((part) => part.slice(0, -1)) as [string, string?, string?];
  if (source.startsWith("#nomain\n")) source = source.slice(8);
  else if (!source.includes("function main") && !source.includes("function §main")) source += "\nexport function main(): void { }\n";

  let expected = "";
  const marked = title.match(/, com correção(?: e depois (T\d{4})(?: (\d+:\d+) sem correção)?)?$/);
  const isMark = (code === "T0417" || code === "T0418") && !title.endsWith(", sem correção");
  // Uma sugestão que deixa outro erro: o título diz qual.
  const left = title.match(/, com sugestão e depois (T\d{4})$/)?.[1];
  const hasFix = !isSeed && (marked !== null || isMark || left !== undefined);
  const [, second, stays] = marked ?? [];
  if (stays !== undefined) {
    const name = title.slice(0, marked!.index);
    if (!stopsAtMain.delete(name) || !cases.some((one) => one.startsWith(`${name}, em quem pode declarar, com correção`))) {
      failures++;
      console.log(`FALHOU ${title}\n  não é um dos quatro casos em que o erro pode parar na main, ou falta o caso ao lado`);
    }
  }
  if (code !== "ok") {
    const before = source.split("§", 1)[0]!;
    const line = before.split("\n").length;
    const column = Buffer.byteLength(before.slice(before.lastIndexOf("\n") + 1)) + 1;
    expected = isMark && isSeed ? "" : `${code} ${line}:${column}`;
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
      const reports = reportsOf(result.stdout);
      const report = reports.find((one) => `${one.code} ${one.at.slice(file.length + 1)}` === expected) ?? reports[0]!;
      actual = `${report.code} ${report.at.slice(file.length + 1)}`;
      if (!isSeed && name === "LF") { // a mesma mensagem sem --json, em que só os bytes de controle são escapados
        const shown = spawnSync(compiler, ["check", file], { encoding: "utf8", timeout: 10_000 });
        const wanted = reports.map((one) => `${one.at}: ${one.code} ${one.error}: ${one.message.replace(/[\0-\x1f]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`)}\n`).join("");
        if (shown.stdout + shown.stderr !== wanted) actual += `; em texto: ${shown.stdout}${shown.stderr}`;
      }
      const other = report.related && `${report.related.at.slice(file.length + 1)} ${report.related.message}`;
      if (!isSeed && (report.message !== message || other !== related)) actual += `\n--- ${report.message}${other ? `\n--- ${other}` : ""}`;
      if (hasFix !== (report.fix !== undefined)) actual += hasFix ? " sem correção" : " com correção";
      else if (report.fix) {
        if (stays !== undefined && !report.fix.note) actual += "; a correção não diz o que falta";
        const fixed = applyFix(Buffer.from(variant), report.fix, file);
        writeFileSync(file, fixed);
        let again = spawnSync(compiler, ["check", file, "--json"], { encoding: "utf8", timeout: 10_000 });
        if (second !== undefined && again.status === 1) {
          const left = reportsOf(again.stdout);
          const next = left[0]!.fix;
          if (left.length !== 1 || left[0]!.code !== second || (stays !== undefined && left[0]!.at.slice(file.length + 1) !== stays) || (next === undefined) !== (stays !== undefined)) actual += `; e depois: ${again.stdout}`;
          else if (next) {
            writeFileSync(file, applyFix(fixed, next, file));
            again = spawnSync(compiler, ["check", file, "--json"], { encoding: "utf8", timeout: 10_000 });
          }
        } else if (second !== undefined) actual += "; sem o segundo erro";
        if (left !== undefined) {
          const codes = again.status === 1 ? reportsOf(again.stdout).map((one) => one.code) : [];
          if (!report.fix.review || codes.join() !== left) actual += `; sugestão: ${report.fix.review === true}, e depois: ${again.stdout}`;
        } else if (again.status !== 0 && !stays) actual += `; corrigido: ${again.stdout}${fixed}`;
      }
    }
    if (actual !== expected) {
      failures++;
      console.log(`FALHOU ${title} (${name})\n  esperado: ${expected || "aceito"}\n  obtido:   ${actual || "aceito"}`);
    }
  }
}
if (!isSeed && stopsAtMain.size > 0) {
  failures++;
  console.log(`FALHOU: não há mais o caso ${[...stopsAtMain].join(", ")}`);
}
rmSync(folder, { recursive: true });
console.log(`${cases.length} casos, ${failures} falhas`);
process.exit(failures ? 1 : 0);
