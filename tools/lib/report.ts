import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { timeChart } from "./chart.ts";
import { type Comparison, type Entry, type Regression, toEntry } from "./history.ts";
import { type Results, isDevice, typesTotals } from "./model.ts";
import { context, decimal, headline, measureTable, platformName, summarize } from "./summary.ts";

// Registro de uma validação, guardado em commits/COMMIT/ na branch historico.
export interface Validation {
  commit: string;
  // Dois commits com a mesma árvore têm exatamente os mesmos arquivos.
  tree: string;
  date: string;
  approved: boolean;
  // "ok" é null quando a etapa não rodou.
  steps: { name: string; ok: boolean | null; detail: string }[];
  results: Results[];
}

const skippedTests = (results: Results) => (results.compilerTests ?? []).filter((item) => item.ok === null);

// "Aprovado" só quando toda verificação da Types passou de fato.
export function verdict({ approved, results }: Validation): string {
  if (!approved) return "Reprovado";
  const totals = results.map((result) => typesTotals(result.checks));
  const passed = totals.reduce((sum, item) => sum + item.pass, 0);
  const all = totals.reduce((sum, item) => sum + item.total, 0);
  const skipped = results.flatMap(skippedTests).length;
  if (passed === all && skipped > 0) return `Pode juntar, com ${skipped} dos testes do compilador sem rodar`;
  return passed === all ? "Aprovado" : `Pode juntar, com a Types pendente (${passed} de ${all} verificações passaram)`;
}

const system = (platform: string) => platformName[platform] ?? platform;

export function readEntries(folder: string): Entry[] {
  const file = join(folder, "historico.jsonl");
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line) as Entry);
}

// Rodar de novo o mesmo commit substitui a entrada dele.
export function withResults(entries: Entry[], results: Results[]): Entry[] {
  const fresh = results.map(toEntry);
  return entries
    .filter((entry) => !fresh.some((item) => item.commit === entry.commit && item.platform === entry.platform))
    .concat(fresh);
}

// Só aceita resultados do mesmo compilador que a validação testou.
export function withDevice(validation: Validation, results: Results[]): Validation {
  const added = results.map((result) => {
    const tested = result.platform === "windows-x64" ? "windows-x64-wine" : "linux-x64";
    const expected = validation.results.find((item) => item.platform === tested)?.compilerSha256;
    if (!expected || result.compilerSha256 !== expected) {
      throw new Error(`${system(result.platform)}: o compilador testado não é o que foi validado em ${tested}`);
    }
    const name = `Comparação no ${system(result.platform)}`;
    const ok = result.problems.length === 0;
    return { result, step: { name, ok, detail: ok ? ["em outro computador", ...skippedTests(result).map((item) => `não rodou: ${item.name}`)].join("; ") : result.problems.join("; ") } };
  });
  const steps = validation.steps.filter((item) => !added.some(({ step }) => step.name === item.name));
  steps.push(...added.map(({ step }) => step));
  const kept = validation.results.filter((item) => !results.some((result) => result.platform === item.platform));
  return { ...validation, steps, approved: steps.every((item) => item.ok !== false), results: [...kept, ...results] };
}

export function regressionTable({ regressions, uncompared }: Comparison): string {
  const text = describeRegressions(regressions, uncompared.length > 0);
  if (uncompared.length === 0) return text;
  const lines = uncompared.map((platform) => `- **${system(platform)}:** tempo não comparado: processador sem medida anterior.`);
  return [...lines, "", text].join("\n");
}

function describeRegressions(regressions: Regression[], partial: boolean): string {
  const real = regressions.filter((item) => !item.inconclusive);
  const noisy = regressions.filter((item) => item.inconclusive);
  if (regressions.length === 0) return partial ? "Nenhuma no que foi comparado." : "Nenhuma.";
  if (noisy.length === 0) return table(real);
  const note = "O aumento passou do limite, mas cabe na dispersão das medidas, e não se repetiu em uma segunda medição, quando houve.";
  return [table(real), "", "**Inconclusivo por ruído**", "", note, "", table(noisy)].join("\n");
}

function table(regressions: Regression[]): string {
  if (regressions.length === 0) return "Nenhuma.";
  const rows = regressions.map(({ platform, program, metric, before, now, again, release }) => {
    const digits = before < 1000 ? 2 : 0;
    const growth = decimal((now / before - 1) * 100);
    return `| ${system(platform)} | ${program} | ${metric} | ${release ? `versão ${release}` : "medidas anteriores"} | ${decimal(before, digits)} | ${decimal(now, digits)} | ${growth}% | ${again === undefined ? "" : decimal(again, digits)} |`;
  });
  const header = ["| Sistema | Programa | Medida | Comparada com | Antes | Agora | Aumento | Segunda medição |", "| --- | --- | --- | --- | ---: | ---: | ---: | ---: |"];
  return [...header, ...rows].join("\n");
}

export function writeValidation(folder: string, validation: Validation, compared: Comparison): void {
  const target = join(folder, "commits", validation.commit);
  mkdirSync(target, { recursive: true });
  writeFileSync(join(target, "validacao.json"), `${JSON.stringify(validation, null, 2)}\n`);
  const lines = [`# ${verdict(validation)}: ${validation.commit.slice(0, 7)}`, ""];
  lines.push(`Validado no host da sessão em ${validation.date} (UTC).`, "", "| Etapa | Situação | Detalhe |", "| --- | --- | --- |");
  for (const { name, ok, detail } of validation.steps) {
    lines.push(`| ${name} | ${ok === null ? "⬜ não rodou" : ok ? "✅ passou" : "❌ falhou"} | ${detail.replaceAll("|", "\\|").replaceAll("\n", " ")} |`);
  }
  lines.push("", "## Regressões de desempenho", "", regressionTable(compared), "");
  lines.push(...validation.results.map(summarize));
  writeFileSync(join(target, "README.md"), lines.join("\n"));
}

export function writeHistory(folder: string, entries: Entry[], compared: Comparison): void {
  writeFileSync(join(folder, "historico.jsonl"), entries.map((entry) => `${JSON.stringify(entry)}\n`).join(""));
  const commitLink = (sha: string) => `[${sha.slice(0, 7)}](commits/${sha}/README.md)`;
  const lines = ["# Resultados da Types", ""];
  lines.push("Cada linha é um commit da `main`. Linux e Wine rodam no host de uma sessão na nuvem. Datas em UTC.", "");
  lines.push("\"Windows (Wine)\" são os binários de Windows rodando sobre Linux. \"Windows\" e \"WSL\" vêm de um computador real ou de uma máquina virtual, como diz cada parte.", "");
  lines.push("## Regressões no último commit", "", regressionTable(compared), "");

  for (const platform of [...new Set(entries.map((entry) => entry.platform))].sort()) {
    const series = entries.filter((entry) => entry.platform === platform);
    const latest = series.at(-1)!;
    lines.push(`## ${system(platform)}`, "");
    lines.push(`Último commit: ${commitLink(latest.commit)}, ${latest.compiler ?? "ainda sem compilador"}, em ${latest.machine}.`, "");
    if (latest.measures.length > 0) {
      lines.push(`Tempo em ms, mediana de ${latest.measures[0]!.rounds} rodadas:`, "", measureTable(latest.measures), "", ...context(latest), "");
    }
    const chart = timeChart(series);
    const chartFile = `tempo-${platform}.svg`;
    if (chart) {
      writeFileSync(join(folder, chartFile), chart);
      lines.push(`![Tempo da Types em relação ao C -O0, por programa e commit](${chartFile})`, "");
    }
    lines.push("| Commit | Data | Passaram | Falharam | Não rodaram |", "| --- | --- | ---: | ---: | ---: |");
    for (const { commit, date, totals } of series.slice(-20).reverse()) {
      const day = date.slice(0, 16).replace("T", " ");
      lines.push(`| ${commitLink(commit)} | ${day} | ${totals.pass} de ${totals.total} | ${totals.fail} | ${totals["not-run"]} |`);
    }
    lines.push("");
  }
  writeFileSync(join(folder, "README.md"), lines.join("\n"));
}

export const describe = (validation: Validation) =>
  validation.results.map((results) => `${system(results.platform)}: ${headline(results)}`).join("\n");
