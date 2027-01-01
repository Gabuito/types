// Validates the whole current commit on the session host and records the result in the
// historico branch. It is what decides whether a PR can go into main.
// node tools/validate.ts [--no-record]
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { git, releases, root, updateHistory, withHistory } from "./lib/git.ts";
import { findRegressions } from "./lib/history.ts";
import type { Results } from "./lib/model.ts";
import { run } from "./lib/process.ts";
import {
  type Validation,
  describe,
  readEntries,
  regressionTable,
  verdict,
  withResults,
  writeHistory,
  writeValidation,
} from "./lib/report.ts";

const { values: options } = parseArgs({ options: { "no-record": { type: "boolean", default: false } } });
const record = !options["no-record"];

if (record && git("status", "--porcelain") !== "") {
  throw new Error("há mudanças sem commit; o resultado não corresponderia ao commit (use --no-record para só testar)");
}
const missing = ["nasm", "clang", "gdb", "valgrind", "/usr/bin/time", "/usr/lib/wine/wine64", "x86_64-w64-mingw32-gcc"].filter(
  (tool) => run(["which", tool]).exit !== 0,
);
if (missing.length > 0) throw new Error(`falta instalar ${missing.join(", ")}; rode tools/setup-host.sh`);
if (!existsSync(join(root, "node_modules"))) throw new Error("falta instalar as ferramentas; rode tools/setup-host.sh");

const commit = git("rev-parse", "HEAD");
const tree = git("rev-parse", "HEAD^{tree}");
git("fetch", "-q", "origin", "main");
const released = releases();
const onMain = run(["git", "-C", root, "merge-base", "--is-ancestor", commit, "origin/main"]).exit === 0;

type Step = Validation["steps"][number];

// The failure lines can be in the middle of the output, far from the end.
function failureText(output: string): string {
  const lines = output.trim().split("\n");
  const first = lines.findIndex((line) => /FALHOU|✖|not ok|error TS/.test(line));
  return (first < 0 ? lines.slice(-10) : lines.slice(first, first + 10)).join("\n").slice(0, 1000);
}

function step(name: string, command: string[]): Promise<Step> {
  return new Promise((done) => {
    const start = Date.now();
    const child = spawn(command[0]!, command.slice(1), { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("error", (error) => (output += error.message));
    child.on("close", (code) => {
      const seconds = Math.round((Date.now() - start) / 1000);
      console.error(`${code === 0 ? "ok    " : "FALHOU"} ${name} (${seconds} s)`);
      if (code !== 0) console.error(output);
      done({ name, ok: code === 0, detail: code === 0 ? `${seconds} s` : failureText(output) });
    });
  });
}

async function buildCompiler(): Promise<Step> {
  const name = "Compilador reproduzível";
  if (!existsSync(join(root, "compiler", "build.sh"))) return { name, ok: null, detail: "ainda não há compilador" };
  const build = join(root, "build");
  const first = mkdtempSync(join(tmpdir(), "types-build-"));
  try {
    for (const copy of [true, false]) {
      rmSync(build, { recursive: true, force: true });
      const built = await step(name, ["bash", "compiler/build.sh"]);
      if (built.ok === false) return built;
      if (copy) cpSync(build, first, { recursive: true });
    }
    const same = run(["diff", "-r", first, build]);
    if (same.exit !== 0) return { name, ok: false, detail: `duas construções deram bytes diferentes: ${same.stdout}` };
    if (!existsSync(join(build, "linux-x64", "types"))) return { name, ok: false, detail: "não gerou linux-x64/types" };
    return { name, ok: true, detail: "duas construções idênticas" };
  } finally {
    rmSync(first, { recursive: true, force: true });
  }
}

// The random programs change at each commit, but the same commit repeats the same ones.
async function testCompiler(built: Step): Promise<Step> {
  const name = "Testes próprios do compilador";
  if (!existsSync(join(root, "compiler", "test.sh"))) return { name, ok: null, detail: "não há compiler/test.sh" };
  if (built.ok !== true) return { name, ok: null, detail: "o compilador não foi construído" };
  const seed = String(Number.parseInt(commit.slice(0, 6), 16));
  const tested = await step(name, ["bash", "compiler/test.sh", seed]);
  return { ...tested, detail: `semente ${seed}: ${tested.detail}` };
}

// Measures again, once, the programs where the noise did not allow concluding.
async function measureAgain(result: Results, results: Results[]): Promise<Step | null> {
  const found = withHistory((folder) => findRegressions(withResults(readEntries(folder), results), released));
  const doubtful = found.regressions.filter((item) => item.inconclusive && item.platform === result.platform);
  const programs = [...new Set(doubtful.map((item) => item.program))];
  if (programs.length === 0) return null;
  const wine = result.platform === "windows-x64-wine";
  const out = join(root, "out", wine ? "wine-again" : "linux-again");
  const command = ["node", "tools/compare.ts", "--rounds", "30", "--out", out, ...programs.flatMap((name) => ["--program", name])];
  if (wine) command.push("--wine");
  const compared = await step(`Segunda medição no ${wine ? "Windows (Wine)" : "Linux"}`, command);
  const file = join(out, "results.json");
  if (!existsSync(file)) return { ...compared, ok: false };
  result.remeasures = (JSON.parse(readFileSync(file, "utf8")) as Results).measures;
  return { ...compared, detail: compared.ok ? programs.join(", ") : compared.detail };
}

async function validate(): Promise<Validation> {
  // Without a new compiler, an old binary in build/ would be tested by mistake.
  if (!existsSync(join(root, "compiler", "build.sh"))) rmSync(join(root, "build"), { recursive: true, force: true });

  // These steps do not measure time, so they can share the machine.
  const steps: [Step, Step, Step, ...Step[]] = await Promise.all([
    step("Tipos das ferramentas", ["npx", "tsc", "--noEmit"]),
    step("Testes das ferramentas", ["npm", "test"]),
    buildCompiler(),
  ]);

  // Uses all the processors, so it runs alone.
  steps.push(await testCompiler(steps[2]));

  // The comparisons measure time: one at a time, with the machine free.
  // A commit that already failed does not wait for them: they run whole when it is fixed.
  const failed = steps.some((item) => item.ok === false);
  const results: Results[] = [];
  for (const [name, folder, extra] of [
    ["Linux", "linux", []],
    ["Windows (Wine)", "wine", ["--wine"]],
  ] as const) {
    if (failed) {
      steps.push({ name: `Comparação no ${name}`, ok: null, detail: "não rodou, porque uma etapa anterior falhou" });
      continue;
    }
    const out = join(root, "out", folder);
    rmSync(out, { recursive: true, force: true });
    const compared = await step(`Comparação no ${name}`, ["node", "tools/compare.ts", "--rounds", "30", "--out", out, ...extra]);
    const file = join(out, "results.json");
    if (!existsSync(file)) {
      steps.push({ ...compared, ok: false });
      continue;
    }
    const result: Results = JSON.parse(readFileSync(file, "utf8"));
    results.push(result);
    steps.push({ ...compared, detail: compared.ok ? compared.detail : result.problems.join("; ") });
  }
  for (const result of results) {
    const again = await measureAgain(result, results);
    if (again) steps.push(again);
  }
  return { commit, tree, date: new Date().toISOString(), approved: steps.every((item) => item.ok !== false), steps, results };
}

// A merge that changed no file relative to the approved PR does not need to run again.
function reuse(): Validation | null {
  return withHistory((folder) => {
    const listed = run(["grep", "-rlF", "--include=validacao.json", `"tree": "${tree}"`, folder]);
    for (const file of listed.stdout.split("\n").filter(Boolean)) {
      const previous: Validation = JSON.parse(readFileSync(file, "utf8"));
      if (!previous.approved || previous.tree !== tree) continue;
      console.error(`arquivos idênticos aos de ${previous.commit.slice(0, 7)}, já aprovado; usando aquele resultado`);
      return { ...previous, commit, results: previous.results.map((result) => ({ ...result, commit })) };
    }
    return null;
  });
}

const validation = (record && onMain ? reuse() : null) ?? (await validate());
const regressions = withHistory((folder) => findRegressions(withResults(readEntries(folder), validation.results), released));

if (record) {
  updateHistory(`Validação de ${commit}`, (folder) => {
    const entries = withResults(readEntries(folder), validation.results);
    const found = findRegressions(entries, released);
    writeValidation(folder, validation, found);
    // The performance history follows only main; the branches stay in commits/.
    if (onMain) writeHistory(folder, entries, found);
  });
}

console.log(`${verdict(validation)}: ${commit}`);
console.log(describe(validation));
for (const { name, ok, detail } of validation.steps) if (ok === false) console.log(`falhou: ${name}: ${detail}`);
console.log(`Regressões de desempenho: ${regressionTable(regressions)}`);
if (record) console.log(`Registro: https://github.com/Gabuito/types/blob/historico/commits/${commit}/README.md`);
if (!validation.approved) process.exitCode = 1;
