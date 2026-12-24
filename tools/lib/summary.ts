import { type Measure, type Results, type Status, implementations, typesTotals } from "./model.ts";

const label: Record<Status, string> = { pass: "✅ passou", fail: "❌ falhou", "not-run": "⬜ não rodou" };

export const platformName: Record<string, string> = { "linux-x64": "Linux", "windows-x64": "Windows", "windows-x64-wine": "Windows (Wine)", "linux-x64-wsl": "WSL" };

export const decimal = (value: number, digits = 1) =>
  value.toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export function headline(results: Results): string {
  const totals = typesTotals(results.checks);
  const parts = [`${totals.pass} de ${totals.total} verificações da Types passaram`];
  if (totals.fail) parts.push(`${totals.fail} falharam`);
  if (totals["not-run"]) parts.push(`${totals["not-run"]} não rodaram`);
  return parts.join(", ");
}

const escape = (text: string) => text.replaceAll("|", "\\|").replaceAll("\n", " ");

export function measureTable(measures: Measure[]): string {
  const programs = [...new Set(measures.map((measure) => measure.program))].sort();
  const names = { "c-O0": "C -O0", "c-O2": "C -O2", node: "Node", "types-build": "Types binário", "types-run": "Types runner" };
  const lines = [
    `| Programa | ${implementations.map((item) => names[item]).join(" | ")} |`,
    `| --- |${" ---: |".repeat(implementations.length)}`,
  ];
  for (const program of programs) {
    const cells = implementations.map((implementation) => {
      const found = measures.find((item) => item.program === program && item.implementation === implementation);
      return found ? `${decimal(found.medianMs)} ± ${decimal(found.spreadMs)}` : "não medido";
    });
    lines.push(`| ${program} | ${cells.join(" | ")} |`);
  }
  lines.push("", "O valor depois de ± é metade da distância entre o primeiro e o terceiro quartil.");
  return lines.join("\n");
}

// Entradas antigas do histórico não têm estes dados.
export const context = ({ node, notes }: { node?: string; notes?: string[] }) =>
  [...(node ? [`Node ${node}.`] : []), ...(notes ?? [])];

export function summarize(results: Results): string {
  const references = results.checks.filter((check) => check.subject === "reference");
  const passed = references.filter((check) => check.status === "pass").length;
  const lines = [
    `## ${platformName[results.platform] ?? results.platform}: ${headline(results)}`,
    "",
    `Compilador: ${results.compiler ?? "ainda não existe"}. Referências em C e TypeScript: ${passed} de ${references.length} passaram.`,
    "",
  ];
  if (results.problems.length > 0) {
    lines.push("### O que bloqueia", "", ...results.problems.map((problem) => `- ${escape(problem)}`), "");
  }
  lines.push("### Verificações da Types", "", "| Verificação | Situação | Motivo |", "| --- | --- | --- |");
  for (const check of results.checks) {
    if (check.subject === "types") lines.push(`| ${check.id} | ${label[check.status]} | ${escape(check.detail ?? "")} |`);
  }
  if (results.compilerTests) {
    lines.push("", "### Testes próprios do compilador", "", "| Teste | Situação | Resultado |", "| --- | --- | --- |");
    for (const { name, ok, detail } of results.compilerTests) {
      lines.push(`| ${name} | ${label[ok === null ? "not-run" : ok ? "pass" : "fail"]} | ${escape(detail)} |`);
    }
  }
  if (results.measures.length > 0) {
    lines.push("", `### Tempo em ms, mediana de ${results.measures[0]!.rounds} rodadas`, "", measureTable(results.measures));
  }
  lines.push("", ...context(results));
  return `${lines.join("\n")}\n`;
}
