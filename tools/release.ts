// Decide se há versão a lançar e prepara os arquivos.
// node tools/release.ts PASTA_DOS_ARTEFATOS PASTA_DE_SAIDA
//
// Uma versão final exige todas as verificações da Types aprovadas nos dois sistemas.
// Uma prévia, como 0.1.0-previa.1, pode ter verificações que não rodaram, e as lista.
import { createHash } from "node:crypto";
import { appendFileSync, copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Results } from "./lib/model.ts";
import { run } from "./lib/process.ts";
import { headline, platformName } from "./lib/summary.ts";

const [artifacts, out] = process.argv.slice(2);
if (!artifacts || !out) throw new Error("uso: node tools/release.ts ARTEFATOS SAIDA");

const version = readFileSync(join(import.meta.dirname, "..", "VERSION"), "utf8").trim();
if (!/^\d+\.\d+\.\d+(-[0-9a-z.]+)?$/.test(version)) throw new Error(`VERSION inválida: ${version}`);

function finish(values: Record<string, string>): void {
  const lines = Object.entries(values).map(([key, value]) => `${key}=${value}\n`);
  const output = process.env["GITHUB_OUTPUT"];
  if (output) appendFileSync(output, lines.join(""));
  console.log(lines.join(""));
}

function alreadyReleased(): boolean {
  const { exit, stdout, stderr } = run(["gh", "api", `repos/${process.env["GITHUB_REPOSITORY"]}/releases/tags/v${version}`]);
  if (exit === 0) return true;
  if (/HTTP 404/.test(stdout + stderr)) return false;
  throw new Error(`não consegui consultar as versões: ${stderr}`);
}

if (version === "0.0.0" || alreadyReleased()) {
  finish({ publish: "false" });
} else {
  const preview = version.includes("-");
  const platforms = ["linux-x64", "windows-x64"];
  const notes = [`Types ${version}`, ""];
  const sums: string[] = [];
  mkdirSync(out, { recursive: true });

  for (const platform of platforms) {
    const file = join(artifacts, `results-${platform}`, "results.json");
    const results: Results = JSON.parse(readFileSync(file, "utf8"));
    const missing = results.checks.filter((check) => check.subject === "types" && check.status !== "pass");
    if (missing.length > 0 && !preview) {
      throw new Error(`versão final com verificações sem aprovação no ${platform}: ${missing.map((c) => c.id).join(", ")}`);
    }
    notes.push(`- **${platformName[platform]}:** ${headline(results)}.`);
    if (missing.length > 0) notes.push(`  Sem aprovação: ${missing.map((check) => check.id).join(", ")}.`);

    const exe = platform.startsWith("windows") ? ".exe" : "";
    const name = `types0-${version}-${platform}${exe}`;
    const source = join(artifacts, "compiler", platform, `types0${exe}`);
    copyFileSync(source, join(out, name));
    sums.push(`${createHash("sha256").update(readFileSync(source)).digest("hex")}  ${name}\n`);
  }

  const repository = process.env["GITHUB_REPOSITORY"];
  notes.push("", `Para conferir a origem de um arquivo: \`gh attestation verify ARQUIVO --repo ${repository}\`.`);
  writeFileSync(join(out, "SHA256SUMS"), sums.join(""));
  writeFileSync(join(out, "notes.md"), `${notes.join("\n")}\n`);
  finish({ publish: "true", version, kind: preview ? "--prerelease" : "" });
}
