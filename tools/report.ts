// Acrescenta os resultados de um commit ao histórico e refaz o relatório.
// node tools/report.ts PASTA_DO_HISTORICO results.json [results.json ...]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { timeChart } from "./lib/chart.ts";
import { type Entry, findRegressions, toEntry } from "./lib/history.ts";
import type { Results } from "./lib/model.ts";
import { decimal, measureTable, platformName } from "./lib/summary.ts";

const [folder, ...files] = process.argv.slice(2);
if (!folder || files.length === 0) throw new Error("uso: node tools/report.ts PASTA results.json [...]");
mkdirSync(folder, { recursive: true });

const historyFile = join(folder, "historico.jsonl");
const stored = existsSync(historyFile) ? readFileSync(historyFile, "utf8").split("\n").filter(Boolean) : [];
const fresh = files.map((file) => toEntry(JSON.parse(readFileSync(file, "utf8")) as Results));
// Rodar de novo o mesmo commit substitui a entrada dele.
const entries = stored
  .map((line) => JSON.parse(line) as Entry)
  .filter((entry) => !fresh.some((item) => item.commit === entry.commit && item.platform === entry.platform))
  .concat(fresh);
writeFileSync(historyFile, entries.map((entry) => `${JSON.stringify(entry)}\n`).join(""));

const repository = process.env["GITHUB_REPOSITORY"];
const commitLink = (sha: string) =>
  repository ? `[${sha.slice(0, 7)}](https://github.com/${repository}/commit/${sha})` : sha.slice(0, 7);
const day = (date: string) => date.slice(0, 16).replace("T", " ");

const regressions = findRegressions(entries);
const regressionTable = [
  "| Sistema | Programa | Medida | Antes | Agora | Aumento |",
  "| --- | --- | --- | ---: | ---: | ---: |",
  ...regressions.map(({ platform, program, metric, before, now }) => {
    const digits = before < 1000 ? 2 : 0;
    const growth = decimal((now / before - 1) * 100);
    return `| ${platformName[platform] ?? platform} | ${program} | ${metric} | ${decimal(before, digits)} | ${decimal(now, digits)} | ${growth}% |`;
  }),
].join("\n");

const lines = ["# Resultados da Types", "", "Gerado pelo CI a cada commit da `main`. Datas em UTC.", ""];
lines.push("## Regressões", "");
lines.push(regressions.length > 0 ? regressionTable : "Nenhuma no último commit.", "");

for (const platform of [...new Set(entries.map((entry) => entry.platform))].sort()) {
  const series = entries.filter((entry) => entry.platform === platform);
  const latest = series.at(-1)!;
  lines.push(`## ${platformName[platform] ?? platform}`, "");
  lines.push(`Último commit: ${commitLink(latest.commit)}, ${latest.compiler ?? "ainda sem compilador"}, em ${latest.machine}.`, "");
  if (latest.measures.length > 0) {
    lines.push(`Tempo em ms, mediana de ${latest.measures[0]!.rounds} rodadas:`, "", measureTable(latest.measures), "");
  }
  const chart = timeChart(series);
  const chartFile = `tempo-${platform}.svg`;
  if (chart) {
    writeFileSync(join(folder, chartFile), chart);
    lines.push(`![Tempo da Types em relação ao C -O0, por programa e commit](${chartFile})`, "");
  }
  lines.push("| Commit | Data | Passaram | Falharam | Não rodaram |", "| --- | --- | ---: | ---: | ---: |");
  for (const { commit, date, totals } of series.slice(-20).reverse()) {
    lines.push(`| ${commitLink(commit)} | ${day(date)} | ${totals.pass} de ${totals.total} | ${totals.fail} | ${totals["not-run"]} |`);
  }
  lines.push("");
}
writeFileSync(join(folder, "README.md"), lines.join("\n"));

// Para o CI abrir ou fechar o aviso de regressão.
const output = process.env["GITHUB_OUTPUT"];
if (output) writeFileSync(output, `regressions=${regressions.length}\n`, { flag: "a" });
if (regressions.length > 0) console.log(regressionTable);
