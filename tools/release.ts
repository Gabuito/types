// Prepara em out/release/ a versão escrita em version.json, com os mesmos arquivos que a
// validação testou. Com --publish, também cria a versão no GitHub.
// node tools/release.ts [--publish]
//
// Uma versão final exige todas as verificações da Types aprovadas nos dois sistemas.
// Uma pré-versão, como 0.1.0-rc.1, pode ter verificações que não rodaram, e as lista.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { git, root, withHistory } from "./lib/git.ts";
import { copyLicense, licenseFiles } from "./lib/license.ts";
import { run } from "./lib/process.ts";
import type { Validation } from "./lib/report.ts";
import { headline, platformName } from "./lib/summary.ts";
import { type VersionFile, checkVersion } from "./lib/version.ts";

const { values: options } = parseArgs({ options: { publish: { type: "boolean", default: false } } });
const repository = "Gabuito/types";

function api(...args: string[]): string {
  const outcome = run(["gh", "api", ...args]);
  if (outcome.exit !== 0) throw new Error(`gh api ${args.join(" ")}: ${outcome.stdout}${outcome.stderr}`);
  return outcome.stdout.trim();
}

const file: VersionFile = JSON.parse(readFileSync(join(root, "version.json"), "utf8"));
const { version } = file;
if (version === "0.0.0") throw new Error("a versão ainda é 0.0.0: não há o que lançar");
const released = [...git("ls-remote", "--tags", "--refs", "origin").matchAll(/refs\/tags\/v(.+)$/gm)].map((found) => found[1]!);
const preview = checkVersion(file, released, new Date()).preview.length > 0;
const tag = `v${version}`;

const written = join(root, "docs", "versoes", `${version}.md`);
if (!existsSync(written)) throw new Error(`faltam as notas em docs/versoes/${version}.md`);

const commit = git("rev-parse", "HEAD");
git("fetch", "-q", "origin", "main");
if (commit !== git("rev-parse", "FETCH_HEAD")) throw new Error("só o último commit da main pode ser lançado");

const validation = withHistory((folder): Validation | null => {
  const file = join(folder, "commits", commit, "validacao.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
});
if (!validation) throw new Error("commit sem validação; rode node tools/validate.ts");
if (!validation.approved) throw new Error("a validação deste commit foi reprovada");

const out = join(root, "out", "release");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
copyLicense(root, out);
const title = file.name ? `${file.name} (${version})` : `Types ${version}`;
const notes = [title, ""];
if (file.breaking.length > 0) notes.push("Quebra de compatibilidade:", "", ...file.breaking.map((item) => `- ${item}`), "");
else if (file.compatibleSince !== version) notes.push(`Compatível com os programas da ${file.compatibleSince} em diante.`, "");
notes.push(readFileSync(written, "utf8").trim(), "");
const files: string[] = [];
let sums = "";

for (const [platform, folder, exe] of [
  ["linux-x64", "linux-x64", ""],
  ["windows-x64-wine", "windows-x64", ".exe"],
] as const) {
  const results = validation.results.find((item) => item.platform === platform);
  if (!results) throw new Error(`a validação não tem resultados de ${platform}`);
  const missing = results.checks.filter((check) => check.subject === "types" && check.status !== "pass");
  if (missing.length > 0 && !preview) {
    throw new Error(`versão final com verificações sem aprovação em ${platform}: ${missing.map((c) => c.id).join(", ")}`);
  }
  notes.push(`- **${platformName[platform]}:** ${headline(results)}.`);
  if (missing.length > 0) notes.push(`  Sem aprovação: ${missing.map((check) => check.id).join(", ")}.`);

  if (results.compilerSha256 === null) {
    if (!preview) throw new Error(`não há compilador para ${platform}`);
    continue;
  }
  const content = readFileSync(join(root, "build", folder, `types${exe}`));
  const sha256 = createHash("sha256").update(content).digest("hex");
  if (sha256 !== results.compilerSha256) throw new Error(`build/${folder} não é o arquivo que foi testado`);
  const name = `types-${version}-${folder}${exe}`;
  writeFileSync(join(out, name), content);
  files.push(name);
  sums += `${sha256}  ${name}\n`;
}
if (files.length === 0) throw new Error("não há nenhum compilador para lançar");

for (const name of licenseFiles) {
  sums += `${createHash("sha256").update(readFileSync(join(out, name))).digest("hex")}  ${name}\n`;
  files.push(name);
}
writeFileSync(join(out, "SHA256SUMS"), sums);
files.push("SHA256SUMS");
writeFileSync(join(out, "version.json"), `${JSON.stringify({ ...file, commit }, null, 2)}\n`);
files.push("version.json");
notes.push("", `[Validação completa](https://github.com/${repository}/blob/historico/commits/${commit}/README.md)`);
const body = notes.join("\n");
writeFileSync(join(out, "notes.md"), `${body}\n`);
console.log(body);
console.log(sums);

if (options.publish) {
  // Fica como rascunho até todos os arquivos chegarem; ninguém vê uma versão pela metade.
  const fields = ["-f", `tag_name=${tag}`, "-f", `target_commitish=${commit}`, "-f", `name=${title}`, "-f", `body=${body}`];
  const id = api(`repos/${repository}/releases`, ...fields, "-F", "draft=true", "-F", `prerelease=${preview}`, "--jq", ".id");
  for (const name of files) {
    const url = `https://uploads.github.com/repos/${repository}/releases/${id}/assets?name=${name}`;
    api("-X", "POST", url, "-H", "Content-Type: application/octet-stream", "--input", join(out, name));
  }
  console.log(api("-X", "PATCH", `repos/${repository}/releases/${id}`, "-F", "draft=false", "--jq", ".html_url"));
}
