// The run on GitHub's Windows, called by .github/workflows/windows.yml. Usage and limits: docs/contrato.md
// node tools/windows.ts prepare SUM    on Linux: builds types.exe, demands the given sum and compiles what Windows does not
// node tools/windows.ts GROUP SUM      on Windows: a group of tools/lib/windows.ts
// The logs are public. Without DETAILS=true, only the names of the test and of the cases of a failure appear.
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { release } from "node:os";
import { join } from "node:path";
import { root } from "./lib/git.ts";
import type { Results } from "./lib/model.ts";
import { type Outcome, run } from "./lib/process.ts";
import { compileReference, levels, names, programSource, referenceFile } from "./lib/references.ts";
import { groups } from "./lib/windows.ts";

const [task, wanted] = process.argv.slice(2);
const group = groups[task ?? ""];
if ((task !== "prepare" && !group) || !/^[0-9a-f]{64}$/.test(wanted ?? "")) {
  throw new Error(`uso: node tools/windows.ts prepare|${Object.keys(groups).join("|")} SHA-256 do types.exe validado`);
}
const compiler = join(root, "build", "windows-x64", "types.exe");
const folder = join(root, "out", "windows");
const references = join(root, "references", "windows-x64");
const helpers = ["watch", "overflow", "memory", "walk"].filter((name) => existsSync(join(root, "compiler", "test", `${name}.c`)));

function need(what: string, { exit, failure, stdout, stderr }: Outcome): void {
  if (failure || exit !== 0) throw new Error(`${what}: ${failure ?? `código ${exit}`}\n${stdout}${stderr}`);
}

// The tested binary is, byte by byte, the one that the cloud validated, or nothing runs.
function checkSum(): void {
  const sum = createHash("sha256").update(readFileSync(compiler)).digest("hex");
  if (sum !== wanted) throw new Error(`o types.exe montado aqui tem SHA-256 ${sum}, e o validado, ${wanted}`);
  console.log(`types.exe ${sum}`);
}

function prepare(): void {
  need("build.sh", run(["bash", join(root, "compiler", "build.sh")], "", { timeoutMs: 1_200_000 }));
  checkSum();
  mkdirSync(references, { recursive: true });
  for (const program of names(join(root, "tests", "programs"))) {
    for (const level of levels) {
      const file = join(references, referenceFile(program, level, "windows-x64"));
      need(program, compileReference(programSource(join(root, "tests"), program), level, "windows-x64", file, ["-static"]));
    }
  }
  mkdirSync(folder, { recursive: true });
  for (const name of helpers) {
    need(name, run(["x86_64-w64-mingw32-gcc", "-O1", "-w", "-static", "-o", join(folder, `${name}.exe`), join(root, "compiler", "test", `${name}.c`)]));
  }
  need("hash", run([process.execPath, join(root, "compiler", "test", "hash.ts"), "--save", join(folder, "hash.exe")]));
}

const isDetailed = process.env["DETAILS"] === "true";
const hidden = "detalhes omitidos neste registro público";

// The names of the cases that failed, which are already in the code of the test. What each one got is left out.
const cases = (text: string) => text.split("\n").filter((line) => /^(FALHOU|FAILED) /.test(line)).slice(0, 10).map((line) => `${line.slice(7, 160)}; `).join("");

function report(line: string): void {
  console.log(line);
  const file = process.env["GITHUB_STEP_SUMMARY"];
  if (file) appendFileSync(file, `${line}\n\n`);
}

function compare(out: string): boolean {
  const start = Date.now();
  const outcome = run([process.execPath, join(root, "tools", "compare.ts"), "--no-benchmark", "--out", out], "", { timeoutMs: 3_600_000 });
  const file = join(out, "results.json");
  if (outcome.failure || !existsSync(file)) {
    report(`FALHOU comparison: ${isDetailed ? `${outcome.failure ?? ""} ${outcome.stderr}` : hidden}`);
    return false;
  }
  const results: Results = JSON.parse(readFileSync(file, "utf8"));
  if (!isDetailed) {
    for (const check of results.checks) if (check.status === "fail") check.detail = hidden;
    results.problems = results.problems.map((problem) => `${problem.split(":")[0]}: ${hidden}`);
    writeFileSync(file, `${JSON.stringify(results, null, 2)}\n`);
  }
  rmSync(join(out, "summary.md"), { force: true });
  const mine = results.checks.filter((check) => check.subject === "types");
  for (const problem of results.problems) report(`FALHOU ${problem}`);
  report(`comparison: ${mine.filter((check) => check.status === "pass").length} de ${mine.length} verificações passaram, ${Math.round((Date.now() - start) / 1000)} s`);
  return outcome.exit === 0 && results.problems.length === 0;
}

function test([name, ...args]: string[]): boolean {
  const label = [name, ...args].join(" ");
  const file = join(root, "compiler", "test", `${name}.ts`);
  if (!existsSync(file)) {
    report(`NÃO RODOU ${label}: não existe neste commit`);
    return true;
  }
  const env: Record<string, string> = {};
  if (helpers.includes("overflow")) env["TYPES_TEST_FOREIGN"] = join(folder, "overflow.exe");
  if (helpers.includes("memory")) env["TYPES_TEST_JOB"] = join(folder, "memory.exe");
  const outcome = run([process.execPath, file, ...args], "", { timeoutMs: 3_600_000, cwd: root, env });
  const ok = !outcome.failure && outcome.exit === 0;
  const shown = ok ? outcome.stdout.trim().split("\n").slice(-4).join("\n").slice(0, 1500) : isDetailed ? (outcome.stdout + outcome.stderr).trim().slice(-6000) : `${outcome.failure ?? `código ${outcome.exit}`}; ${cases(outcome.stdout + outcome.stderr)}${hidden}`;
  report(`${ok ? "passou" : "FALHOU"} ${label}, ${Math.round(outcome.ms / 1000)} s: ${shown}`);
  return ok;
}

if (task === "prepare") prepare();
else {
  if (process.platform !== "win32") throw new Error("os grupos só rodam no Windows");
  checkSum();
  report(`Windows (máquina virtual do GitHub) ${release()}, Node ${process.version}`);
  // The short path (RUNNER~1) of the temporary directory there is not the one that Windows returns.
  const temporary = join(root, "out", "tmp");
  mkdirSync(temporary, { recursive: true });
  process.env["TMP"] = process.env["TEMP"] = temporary;
  const passed = task === "comparison" ? [compare(join(root, "out", "comparison"))] : group!.map(test);
  if (passed.includes(false)) process.exitCode = 1;
}
