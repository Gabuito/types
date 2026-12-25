// Conta os tokens de `types query` e `types edit` contra `grep` e a leitura só do trecho, nas 20 mudanças de
// query-tokens.txt, feitas no projeto do compilador (docs/types-3.md, seção 18, item 13).
// Uso: node compiler/test/query-tokens.ts --tokenizer PASTA [--compiler ARQUIVO]
// PASTA tem o pacote gpt-tokenizer instalado: ele não faz parte do repositório, por isso isto fica fora de test.sh.
// Do lado de `grep`, a troca conta só o arquivo, o trecho que sai e o que entra, e depois vem um `types check`.
// Em 25/12/2026, com a 0.3.0 (f2d55df): achar e ler, 7.938 tokens contra 8.946 (0,89 vez); achar e alterar, 13.571
// contra 10.079 (1,35 vez). Com a troca, nenhuma das 20 ficou na metade: a meta não foi
// cumprida. `edit` pede a função inteira outra vez, e só o texto delas, duas vezes, já são 8.776.
import { spawnSync } from "node:child_process";
import { cpSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { compiler, root, workFolder } from "./system.ts";

const { values: options } = parseArgs({ options: { tokenizer: { type: "string" }, compiler: { type: "string" } } });
if (options.tokenizer === undefined) {
  throw new Error("falta --tokenizer PASTA");
}
const { encode } = createRequire(join(resolve(options.tokenizer), "x.js"))("gpt-tokenizer/cjs/encoding/o200k_base") as { encode: (text: string) => number[] };
const tool = resolve(options.compiler ?? compiler);
const folder = workFolder("query-tokens");
const project = join(folder, "project");
const count = (...texts: string[]) => texts.reduce((sum, text) => sum + encode(text).length, 0);

const shell = (command: string, file: string, args: string[], input = "") => {
  const done = spawnSync(file, args, { cwd: project, input, encoding: "utf8", maxBuffer: 1 << 28 });
  if (done.status !== 0) {
    throw new Error(`${command}: ${done.status}\n${done.stdout}${done.stderr}`);
  }
  return { command, answer: done.stdout + done.stderr };
};

const changes = readFileSync(join(root, "compiler/test/query-tokens.txt"), "utf8").split(/^=== /m).slice(1).map((part) => {
  const [head = "", after = ""] = part.split("\n--->\n");
  const cut = head.indexOf("\n");
  return { name: head.slice(0, cut), before: head.slice(cut + 1), after: after.replace(/\n$/, "") };
});

const sums = { read: 0, find: 0, all: 0, change: 0, file: 0 };
let halves = 0;
console.log("função                 query   grep  |  com a troca: query+edit   grep+troca");
for (const { name, before, after } of changes) {
  cpSync(join(root, "build/stages/compiler"), project, { recursive: true, force: true });

  const asked = shell(`types query ${name}`, tool, ["query", name, "--internal"]);
  const [place = "", hash = ""] = (asked.answer.split("\n", 1)[0] ?? "").split(" ");
  const text = asked.answer.slice(asked.answer.indexOf("\n---\n") + 5);
  if (text.split(before).length !== 2) {
    throw new Error(`${name}: o trecho aparece ${text.split(before).length - 1} vezes`);
  }
  const changed = text.replace(before, () => after);
  const edited = shell(`types edit ${name} --expect ${hash} <<'END'\n${changed}END`, tool, ["edit", name, "--expect", hash, "--internal"], changed);

  // made.ty é gerado por build.sh e não está no repositório: grep não o vê
  cpSync(join(root, "build/stages/compiler"), project, { recursive: true, force: true });
  const file = place.split(":")[0] ?? "";
  const found = shell(`grep -rn "function ${name}\\b" src`, "grep", ["-rn", "--exclude=made.ty", `function ${name}\\b`, "src"]);
  const first = Number(found.answer.split(":")[1]);
  const last = first + text.trimEnd().split("\n").length - 1;
  const lines = shell(`sed -n '${first},${last}p' ${file}`, "sed", ["-n", `${first},${last}p`, file]);
  const callers = shell(`grep -rnw ${name} src`, "grep", ["-rnw", "--exclude=made.ty", name, "src"]);
  const whole = readFileSync(join(project, file), "utf8");
  if (whole.split(before).length < 2) {
    throw new Error(`${name}: o trecho não está em ${file}`);
  }
  const at = whole.indexOf(before, whole.indexOf(`function ${name}(`));
  writeFileSync(join(project, file), whole.slice(0, at) + after + whole.slice(at + before.length));
  const checked = shell("types check", tool, ["check", "--internal"]);

  const read = count(asked.command, asked.answer);
  const find = count(found.command, found.answer, lines.command, lines.answer, callers.command, callers.answer);
  const all = read + count(edited.command, edited.answer);
  const change = find + count(file, before, after, checked.command, checked.answer);
  sums.read += read;
  sums.find += find;
  sums.all += all;
  sums.change += change;
  sums.file += count(whole);
  halves += all * 2 <= change ? 1 : 0;
  console.log(`${name.padEnd(20)} ${String(read).padStart(7)} ${String(find).padStart(6)}  |  ${String(all).padStart(23)} ${String(change).padStart(12)}`);
}
const part = (a: number, b: number) => (a / b).toFixed(2);
console.log(`\nachar e ler:     ${sums.read} contra ${sums.find}, ${part(sums.read, sums.find)} vez`);
console.log(`achar e alterar: ${sums.all} contra ${sums.change}, ${part(sums.all, sums.change)} vez; ${halves} de ${changes.length} na metade ou menos`);
console.log(`arquivo inteiro: ${sums.file}, ${part(sums.all, sums.file)} vez`);
