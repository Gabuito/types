// Acrescenta à validação de um commit os resultados de outro computador.
// node tools/record.ts [--note TEXTO] results.json [results.json ...]
// --note acrescenta uma explicação aos resultados dados.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { git, releases, root, updateHistory } from "./lib/git.ts";
import { findRegressions } from "./lib/history.ts";
import { type Results, isDevice } from "./lib/model.ts";
import {
  type Validation,
  describe,
  readEntries,
  regressionTable,
  verdict,
  withDevice,
  withResults,
  writeHistory,
  writeValidation,
} from "./lib/report.ts";
import { run } from "./lib/process.ts";

const { values, positionals: files } = parseArgs({ allowPositionals: true, options: { note: { type: "string", multiple: true } } });
if (files.length === 0) throw new Error("uso: node tools/record.ts [--note TEXTO] results.json [...]");
const results = files.map((file) => JSON.parse(readFileSync(file, "utf8")) as Results);
for (const result of results) result.notes = [...(result.notes ?? []), ...(values.note ?? [])];

const commit = results[0]!.commit;
for (const result of results) {
  if (result.commit !== commit) throw new Error("os resultados são de commits diferentes");
  if (!isDevice(result.platform)) throw new Error(`${result.platform} vem de tools/validate.ts, não daqui`);
}
// O repositório é público. O comparador já retira estes caminhos; aqui é a última barreira.
const personal = /[A-Za-z]:[\\/]+Users[\\/]|\/home\/|\/mnt\/[a-z]\/|\/root\//i.exec(JSON.stringify(results));
if (personal) throw new Error(`os resultados contêm um caminho da máquina, perto de "${personal[0]}"`);

git("fetch", "-q", "origin", "main");
const onMain = run(["git", "-C", root, "merge-base", "--is-ancestor", commit, "origin/main"]).exit === 0;
let message = "";

updateHistory(`Resultados de outro computador para ${commit}`, (folder) => {
  const file = join(folder, "commits", commit, "validacao.json");
  if (!existsSync(file)) throw new Error(`o commit ${commit} não foi validado; rode antes tools/validate.ts`);
  const validation = withDevice(JSON.parse(readFileSync(file, "utf8")) as Validation, results);
  const entries = withResults(readEntries(folder), results);
  const regressions = findRegressions(entries, releases());
  writeValidation(folder, validation, regressions);
  if (onMain) writeHistory(folder, entries, regressions);
  message = `${verdict(validation)}: ${commit}\n${describe(validation)}\nRegressões de desempenho: ${regressionTable(regressions)}`;
});
console.log(message);
