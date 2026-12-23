// Escreve o corpo do "check run" que mostra quanto da Types foi testado.
// node tools/coverage.ts PLATAFORMA results.json
import { existsSync, readFileSync } from "node:fs";
import { type Results, typesTotals } from "./lib/model.ts";
import { headline, platformName, summarize } from "./lib/summary.ts";

const [platform, file] = process.argv.slice(2);
if (!platform || !file) throw new Error("uso: node tools/coverage.ts PLATAFORMA results.json");

const results: Results | null = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;

function conclusion(): "success" | "neutral" | "failure" {
  if (!results || results.problems.length > 0) return "failure";
  const totals = typesTotals(results.checks);
  return totals.pass === totals.total ? "success" : "neutral";
}

const output = results
  ? { title: headline(results), summary: summarize(results) }
  : { title: "Sem resultados", summary: "O comparador não terminou, então nada foi verificado." };

console.log(
  JSON.stringify({
    name: `Types no ${platformName[platform] ?? platform}`,
    head_sha: process.env["COMMIT_SHA"],
    status: "completed",
    conclusion: conclusion(),
    output,
  }),
);
