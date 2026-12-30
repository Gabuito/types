// Compara a Types com as versões de referência em C e TypeScript.
// Uso e contrato com o compilador: docs/contrato.md
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { cpus, homedir, release } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import {
  type Check,
  type Implementation,
  type Measure,
  type Results,
  findProblems,
  implementations,
  isDevice,
  machineName,
  median,
  quantile,
} from "./lib/model.ts";
import { largeName, writeLarge } from "./lib/large.ts";
import { type Outcome, run } from "./lib/process.ts";
import { type Target, compileReference, levels, names, referenceFile } from "./lib/references.ts";
import { startWine } from "./lib/wine.ts";
import { summarize } from "./lib/summary.ts";

const root = resolve(import.meta.dirname, "..");
const native: Target = process.platform === "win32" ? "windows-x64" : "linux-x64";
const wsl = process.platform === "linux" && /microsoft/i.test(release());

const { values: options } = parseArgs({
  options: {
    program: { type: "string", multiple: true },
    rounds: { type: "string", default: "5" },
    wine: { type: "boolean", default: false },
    compiler: { type: "string" },
    tests: { type: "string", default: join(root, "tests") },
    out: { type: "string", default: join(root, "out") },
    "no-benchmark": { type: "boolean", default: false },
    virtual: { type: "boolean", default: false },
    help: { type: "boolean", default: false },
  },
});

if (options.help) {
  console.log(`node tools/compare.ts [opções]
  --program NOME    só este programa ou recusa (pode repetir)
  --rounds N        rodadas de medição (padrão 5; a validação usa 30)
  --no-benchmark    só confere resultados
  --virtual         este computador é uma máquina virtual (o QEMU é reconhecido sozinho)
  --wine            testa os binários de Windows com o Wine, no Linux
  --compiler ARQ    compilador a testar (padrão build/SISTEMA/types)
  --tests PASTA     pasta dos testes (padrão tests)
  --out PASTA       onde gravar results.json e summary.md (padrão out)`);
  process.exit(0);
}

// O sistema para o qual os programas são compilados, e como os resultados o chamam.
const target = options.wine ? "windows-x64" : native;
const platform = options.wine ? "windows-x64-wine" : wsl ? "linux-x64-wsl" : native;
const windows = target === "windows-x64";
const exe = windows ? ".exe" : "";

// Existe só na pasta montada por tools/kit.ts: referências em C já compiladas.
const references = join(root, "references", target);

const rounds = Number(options.rounds);
if (!Number.isInteger(rounds) || rounds < 1) throw new Error("--rounds precisa ser um inteiro positivo");
const tests = resolve(options.tests);
const out = resolve(options.out);
const work = join(out, "work");
const compilerFile = resolve(options.compiler ?? join(root, "build", target, `types${exe}`));
const compiler = existsSync(compilerFile) ? compilerFile : null;
const wine = options.wine ? startWine() : null;

// Comando que executa um programa do sistema testado. O Wine recebe o ambiente aqui,
// porque parte de um ambiente limpo; os demais, pela opção env de run().
function launch(file: string, args: string[] = [], env: Record<string, string> = {}): string[] {
  if (wine) return [...wine.prefix, ...Object.entries(env).map(([key, value]) => `${key}=${value}`), wine.loader, file, ...args];
  return [file, ...args];
}

// Caminho como o compilador testado o enxerga.
const pathFor = (file: string) => (wine ? `Z:${file.replaceAll("/", "\\")}` : file);

function compile(args: string[]): Outcome {
  return run(launch(compiler!, args));
}

interface Case {
  name: string;
  stdin?: string;
  exit: number;
  stdout: string;
  // Código do defeito que a Types precisa informar no stderr.
  defect?: string;
}

interface Program {
  proves: string;
  cases: Case[];
  benchmark: boolean;
  allocates?: boolean;
  // Usa o coletor. Com "small", o primeiro caso é grande demais para uma coleta em cada alocação.
  collects?: "all" | "small";
  outOfMemoryExit?: number;
}

const checks: Check[] = [];
const measures: Measure[] = [];

function record(id: string, subject: Check["subject"], problem: string | null): boolean {
  checks.push(problem === null ? { id, subject, status: "pass" } : { id, subject, status: "fail", detail: problem });
  return problem === null;
}

function notRun(id: string, detail: string): void {
  checks.push({ id, subject: "types", status: "not-run", detail });
}

const quote = (text: string) => JSON.stringify(text.length > 200 ? `${text.slice(0, 200)}…` : text);

function mismatch(outcome: Outcome, expected: Case): string | null {
  const where = `caso ${expected.name}: `;
  if (outcome.failure) return where + outcome.failure;
  if (outcome.stdout !== expected.stdout) {
    return `${where}saída ${quote(outcome.stdout)}, esperada ${quote(expected.stdout)}`;
  }
  if (outcome.exit !== expected.exit) return `${where}código ${outcome.exit}, esperado ${expected.exit}`;
  return null;
}

function firstMismatch(command: string[], cases: Case[], subject: Check["subject"] = "reference"): string | null {
  for (const item of cases) {
    const outcome = run(command, item.stdin);
    const problem = mismatch(outcome, item);
    if (problem) return problem;
    if (subject === "types" && item.defect) {
      const line = new RegExp(`^defect ${item.defect} \\w+ at .+:\\d+:\\d+\\r?$`, "m");
      if (!line.test(outcome.stderr)) return `caso ${item.name}: faltou "defect ${item.defect}" em ${quote(outcome.stderr)}`;
    }
  }
  return null;
}

const unsupported = (outcome: Outcome) => !outcome.failure && outcome.exit === 3;

function compilerProblem(outcome: Outcome): string {
  const text = (outcome.stdout + outcome.stderr).trim();
  return `compilador: ${outcome.failure ?? `código ${outcome.exit}`}${text ? `, ${quote(text)}` : ""}`;
}

interface Built {
  outcome: Outcome;
  file: string;
  // Compilou e gravou o arquivo.
  ok: boolean;
}

function build(source: string, name: string, extra: string[] = []): Built {
  const file = join(work, `${name}${exe}`);
  rmSync(file, { force: true });
  const outcome = compile(["build", pathFor(source), "-o", pathFor(file), ...extra]);
  return { outcome, file, ok: !outcome.failure && outcome.exit === 0 && existsSync(file) };
}

const memoryReport = /^alloc live=(\d+) peak=\d+ count=(\d+)\r?$/m;

function checkMemory(name: string, source: string, program: Program): void {
  const memoryId = `${name}/memory`;
  const failureId = `${name}/alloc-failure`;
  const plain = build(source, `${name}-memory`, ["--debug-alloc"]);
  if (unsupported(plain.outcome)) {
    notRun(memoryId, "--debug-alloc ainda não é suportado");
    notRun(failureId, "depende de --debug-alloc");
    return;
  }
  if (!plain.ok) {
    record(memoryId, "types", compilerProblem(plain.outcome));
    notRun(failureId, "depende de --debug-alloc");
    return;
  }

  // Um defeito encerra o programa sem desfazer nada, então só saídas normais contam.
  const normal = program.cases.filter((item) => item.exit !== 101);
  let problem: string | null = null;
  const allocations = new Map<Case, number>();
  for (const item of normal) {
    const outcome = run(launch(plain.file), item.stdin);
    problem ??= mismatch(outcome, item);
    const report = memoryReport.exec(outcome.stderr);
    if (!report) problem ??= `caso ${item.name}: não escreveu a linha alloc live=... peak=... count=...`;
    else {
      allocations.set(item, Number(report[2]));
      if (report[1] !== "0") problem ??= `caso ${item.name}: ${report[1]} bytes ainda alocados`;
    }
  }
  if (problem === null && Math.max(...allocations.values()) === 0) {
    problem = "o relatório diz que o programa não aloca nada, mas ele aloca";
  }
  if (!record(memoryId, "types", problem)) {
    notRun(failureId, "depende de um relatório de memória correto");
    return;
  }

  const highest = Math.max(...allocations.values());
  if (highest > 1000) {
    record(failureId, "types", `${highest} alocações; o teste cobre no máximo 1000`);
    return;
  }
  problem = null;
  for (let n = 1; n <= highest && problem === null; n++) {
    const env = { TYPES_FAIL_ALLOC: String(n) };
    for (const [item, count] of allocations) {
      if (n > count || problem !== null) continue;
      const outcome = run(launch(plain.file, [], env), item.stdin, { env });
      const where = `alloc ${n} falhou, caso ${item.name}: `;
      if (outcome.failure) problem = where + outcome.failure;
      else if (outcome.exit !== program.outOfMemoryExit) {
        problem = `${where}código ${outcome.exit}, esperado ${program.outOfMemoryExit}`;
      } else if (!item.stdout.startsWith(outcome.stdout)) problem = `${where}saída ${quote(outcome.stdout)}`;
      else {
        const live = memoryReport.exec(outcome.stderr)?.[1];
        if (live !== "0") problem = `${where}${live ?? "?"} bytes ainda alocados`;
      }
    }
  }
  record(failureId, "types", problem);
}

// Com uma coleta em cada alocação, um objeto que o coletor perca de vista muda a saída na hora.
function checkStress(name: string, source: string, program: Program): void {
  const id = `${name}/gc-stress`;
  const built = build(source, `${name}-stress`, ["--debug-alloc"]);
  if (!built.ok) return notRun(id, "o programa não compilou com --debug-alloc");
  const env = { TYPES_GC_STRESS: "1" };
  let problem: string | null = null;
  for (const item of program.collects === "small" ? program.cases.slice(1) : program.cases) {
    problem ??= mismatch(run(launch(built.file, [], env), item.stdin, { env, timeoutMs: 600_000 }), item);
  }
  record(id, "types", problem);
}

function peakMemoryKb(command: string[], item: Case): number | undefined {
  if (windows || !existsSync("/usr/bin/time")) return undefined;
  const outcome = run(["/usr/bin/time", "-f", "peak=%M", ...command], item.stdin);
  const peak = /peak=(\d+)/.exec(outcome.stderr)?.[1];
  return peak === undefined ? undefined : Number(peak);
}

// A contagem de instruções quase não varia entre rodadas, ao contrário do tempo.
const valgrind = !windows && run(["valgrind", "--version"]).exit === 0;

function countInstructions(command: string[], item: Case): number | undefined {
  if (!valgrind) return undefined;
  const tool = ["valgrind", "--tool=cachegrind", "--cache-sim=no", "--cachegrind-out-file=/dev/null"];
  const outcome = run([...tool, ...command], item.stdin, { timeoutMs: 600_000 });
  const total = /I\s+refs:\s+([\d,]+)/.exec(outcome.stderr)?.[1];
  if (mismatch(outcome, item) || total === undefined) return undefined;
  return Number(total.replaceAll(",", ""));
}

interface Runnable {
  implementation: Implementation;
  command: string[];
  binary?: string;
  compileMs?: number;
}

function benchmark(name: string, item: Case, runnables: Runnable[]): void {
  const times = new Map(runnables.map((runnable) => [runnable, [] as number[]]));
  const broken = new Map<Runnable, string>();
  // Alternar as implementações espalha por todas elas o ruído da máquina.
  for (let round = -1; round < rounds; round++) {
    for (const [runnable, samples] of times) {
      const outcome = run(runnable.command, item.stdin);
      const problem = mismatch(outcome, item);
      if (problem) broken.set(runnable, `rodada ${round + 1}: ${problem}`);
      if (round >= 0) samples.push(outcome.ms);
    }
  }
  for (const [runnable, samples] of times) {
    const { implementation, command, binary, compileMs } = runnable;
    const problem = broken.get(runnable);
    if (problem) {
      // Passou na conferência e falhou na medição: o resultado não é estável.
      const id = implementation.startsWith("types-") ? `${name}/${implementation.slice(6)}` : `${name}/${implementation}`;
      const check = checks.find((candidate) => candidate.id === id)!;
      check.status = "fail";
      check.detail = problem;
      continue;
    }
    const measure: Measure = {
      program: name,
      implementation,
      rounds,
      medianMs: median(samples),
      spreadMs: (quantile(samples, 0.75) - quantile(samples, 0.25)) / 2,
    };
    if (binary) measure.binaryBytes = statSync(binary).size;
    if (compileMs !== undefined) measure.compileMs = compileMs;
    const peak = peakMemoryKb(command, item);
    if (peak !== undefined) measure.peakMemoryKb = peak;
    if (implementation === "types-build") {
      const instructions = countInstructions(command, item);
      if (instructions !== undefined) measure.instructions = instructions;
    }
    measures.push(measure);
  }
}

function checkProgram(name: string): void {
  const folder = join(tests, "programs", name);
  const program: Program = JSON.parse(readFileSync(join(folder, "test.json"), "utf8"));
  const source = join(folder, "main.ty");
  const runnables: Runnable[] = [];

  for (const level of levels) {
    const ready = existsSync(references);
    const file = join(ready ? references : work, referenceFile(name, level, target));
    const compiled = ready ? null : compileReference(join(folder, "ref.c"), level, target, file);
    const problem =
      compiled && (compiled.failure || compiled.exit !== 0)
        ? `clang: ${compiled.failure ?? quote(compiled.stderr)}`
        : firstMismatch(launch(file), program.cases);
    if (record(`${name}/c-${level}`, "reference", problem)) {
      const runnable: Runnable = { implementation: `c-${level}`, command: launch(file), binary: file };
      if (compiled) runnable.compileMs = compiled.ms;
      runnables.push(runnable);
    }
  }

  // No Wine, o Node seria o mesmo do Linux e não acrescentaria nada.
  const node = [process.execPath, join(folder, "ref.ts")];
  if (!wine && record(`${name}/node`, "reference", firstMismatch(node, program.cases))) {
    runnables.push({ implementation: "node", command: node });
  }

  if (!compiler) {
    const reason = "não há compilador";
    notRun(`${name}/build`, reason);
    notRun(`${name}/run`, reason);
    if (program.allocates) {
      notRun(`${name}/memory`, reason);
      notRun(`${name}/alloc-failure`, reason);
    }
    if (program.collects) notRun(`${name}/gc-stress`, reason);
  } else {
    const built = build(source, `${name}-types`);
    if (unsupported(built.outcome)) notRun(`${name}/build`, "o compilador ainda não suporta este programa");
    else {
      const problem = built.ok ? firstMismatch(launch(built.file), program.cases, "types") : compilerProblem(built.outcome);
      if (record(`${name}/build`, "types", problem)) {
        const { file, outcome } = built;
        runnables.push({ implementation: "types-build", command: launch(file), binary: file, compileMs: outcome.ms });
      }
    }
    if (program.allocates) {
      if (built.ok) checkMemory(name, source, program);
      else {
        notRun(`${name}/memory`, "o programa não compilou");
        notRun(`${name}/alloc-failure`, "o programa não compilou");
      }
    }
    if (program.collects) {
      if (built.ok) checkStress(name, source, program);
      else notRun(`${name}/gc-stress`, "o programa não compilou");
    }

    const live = launch(compiler, ["run", pathFor(source)]);
    const first = run(live, program.cases[0]!.stdin);
    if (!first.failure && first.exit === 104) {
      notRun(`${name}/run`, "o runner ainda não suporta este programa");
    } else if (record(`${name}/run`, "types", firstMismatch(live, program.cases, "types"))) {
      runnables.push({ implementation: "types-run", command: live });
    }
  }

  if (program.benchmark && !options["no-benchmark"]) benchmark(name, program.cases[0]!, runnables);
}

// O programa de cem mil linhas: o que se mede é o compilador, e não o que ele gera. As instruções dizem de um processador
// para outro se ele passou a trabalhar mais, e a memória é a do compilador.
function checkLarge(): void {
  const id = `${largeName}/build`;
  if (!compiler) return notRun(id, "não há compilador");
  const { file, stdout } = writeLarge(join(work, `${largeName}-source`));
  const built = build(file, largeName);
  if (unsupported(built.outcome)) return notRun(id, "o compilador ainda não suporta este programa");
  const result: Case = { name: "base", exit: 0, stdout };
  if (!record(id, "types", built.ok ? firstMismatch(launch(built.file), [result], "types") : compilerProblem(built.outcome))) return;
  if (options["no-benchmark"]) return;
  const command = launch(compiler, ["build", pathFor(file), "-o", pathFor(built.file)]);
  benchmark(largeName, { name: "base", exit: 0, stdout: "" }, [{ implementation: "types-build", command, binary: built.file }]);
}

// Linha marcada com "//~ T0000 nome_do_erro": onde e por que o compilador precisa recusar.
function expectedError(source: string): { line: number; error: string } {
  const lines = readFileSync(source, "utf8").split("\n");
  const index = lines.findIndex((line) => line.includes("//~"));
  const error = lines[index]?.split("//~")[1]?.trim();
  if (!error) throw new Error(`${source}: falta a marca //~`);
  return { line: index + 1, error };
}

function rejectionProblem(bad: string, good: string, checked: Outcome, accepted: Outcome): string | null {
  // Sem o par correto, um compilador que recusa tudo seria aprovado.
  if (accepted.failure || accepted.exit !== 0) return `recusou a versão correta: ${compilerProblem(accepted)}`;
  if (checked.failure || checked.exit !== 1) return `deveria recusar com código 1; ${compilerProblem(checked)}`;

  const expected = expectedError(bad);
  const found: string[] = [];
  let matches = false;
  for (const line of checked.stdout.split("\n").filter((text) => text.trim())) {
    let diagnostic: { code?: unknown; at?: unknown; error?: unknown };
    try {
      diagnostic = JSON.parse(line);
    } catch {
      return `linha que não é JSON: ${quote(line)}`;
    }
    const at = /:(\d+):\d+$/.exec(String(diagnostic.at))?.[1];
    if (!diagnostic.code || !at) return `faltam "code" ou "at" em ${quote(line)}`;
    const error = `${diagnostic.code} ${diagnostic.error}`;
    found.push(`${error} na linha ${at}`);
    matches ||= error === expected.error && Number(at) === expected.line;
  }
  if (!matches || found.length !== 1) {
    return `esperado só ${expected.error} na linha ${expected.line}; veio ${found.join(", ") || "nada"}`;
  }

  const built = build(bad, "rejected");
  if (built.outcome.failure || built.outcome.exit !== 1) return `build: ${compilerProblem(built.outcome)}`;
  if (existsSync(built.file)) return "build gravou um binário de um programa recusado";
  const live = compile(["run", pathFor(bad)]);
  if (live.exit !== 103) return `run deveria sair com 103; ${compilerProblem(live)}`;
  const goodBuild = build(good, "accepted");
  if (!goodBuild.ok) return `build da versão correta: ${compilerProblem(goodBuild.outcome)}`;
  return null;
}

function checkRejected(name: string): void {
  const id = `rejected/${name}`;
  if (!compiler) return notRun(id, "não há compilador");
  const bad = join(tests, "rejected", name, "bad.ty");
  const good = join(tests, "rejected", name, "good.ty");
  const checked = compile(["check", "--json", pathFor(bad)]);
  const accepted = compile(["check", "--json", pathFor(good)]);
  if (unsupported(checked) || unsupported(accepted)) return notRun(id, "o compilador ainda não faz esta verificação");
  record(id, "types", rejectionProblem(bad, good, checked, accepted));
}

rmSync(out, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
// "types run" grava ali um arquivo temporário no Windows; assim nada sai da pasta de trabalho.
if (process.platform === "win32") process.env["TMP"] = process.env["TEMP"] = work;

const wanted = options.program;
const requiredByPlatform: Record<string, string[]> = JSON.parse(readFileSync(join(tests, "required.json"), "utf8"));
const required = requiredByPlatform[target];
if (!required) throw new Error(`tests/required.json não tem a plataforma ${target}`);
// As pastas de teste do próprio comparador não o pedem.
const isLarge = required.includes(`${largeName}/build`) && (!wanted || wanted.includes(largeName));
const programs = names(join(tests, "programs")).filter((name) => !wanted || wanted.includes(name));
const rejected = names(join(tests, "rejected")).filter((name) => !wanted || wanted.includes(name));
const unknown = wanted?.filter((name) => !programs.includes(name) && !rejected.includes(name) && !(isLarge && name === largeName)) ?? [];
if (unknown.length > 0 || (programs.length + rejected.length === 0 && !isLarge)) {
  throw new Error(`não há teste chamado ${unknown.join(", ") || "algum"} em ${tests}`);
}

for (const name of programs) {
  console.error(`programa ${name}`);
  checkProgram(name);
}
if (isLarge) {
  console.error(`programa ${largeName}`);
  checkLarge();
}
for (const name of rejected) {
  console.error(`recusa ${name}`);
  checkRejected(name);
}

const selected = [...programs, ...rejected, ...(isLarge ? [largeName] : [])];
const applicable = wanted ? required.filter((id) => id.split("/").some((part) => selected.includes(part))) : required;

// Os resultados vão para um repositório público, e um caminho pode ter o nome de alguém.
function withoutPaths(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutPaths);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withoutPaths(item)]));
  }
  if (typeof value !== "string") return value;
  let text = value;
  for (const [folder, name] of [[out, "OUT"], [root, "REPO"], [homedir(), "HOME"]] as const) {
    if (folder.length < 2) continue;
    // Dentro de uma mensagem entre aspas, cada barra invertida aparece dobrada.
    for (const form of [folder.replaceAll("\\", "\\\\"), folder, folder.replaceAll("\\", "/"), folder.replaceAll("/", "\\")]) {
      text = text.replaceAll(form, name);
    }
  }
  return text;
}

// No host, quem roda estes testes é compiler/test.sh, chamado por tools/validate.ts.
function testCompiler(): NonNullable<Results["compilerTests"]> {
  const commands = [["programs"], ["host", "--partial"], ["fuzz", "--seed", "1", "--count", "300"],
    ["fuzz-managed", "--seed", "1", "--count", "300"], ["numbers"], ["collector"],
    ["images"], ["methods"], ["collections", "--thousands", "100"], ["fuzz-passing", "--seed", "1", "--count", "300"],
    ["docs"], ["unused", "--seed", "1", "--count", "300"],
    ["library"], ["modules"], ["passages"], ["split", "--seed", "1", "--count", "300"]];
  return commands.flatMap(([name, ...args]) => {
    console.error(`testes do compilador: ${name}`);
    const file = join(root, "compiler", "test", `${name}.js`);
    const folder = join(work, `compiler-${name}`);
    const outcome = run([process.execPath, file, ...args, "--work", folder], "", { timeoutMs: 1_200_000 });
    const text = (outcome.stdout + outcome.stderr).trim();
    const ok = !outcome.failure && outcome.exit === 0;
    const skipped = [...text.matchAll(/^NÃO RODOU (.+?): (.+)$/gm)].map(([, check, reason]) => ({ name: `${name}, ${check}`, ok: null, detail: reason! }));
    return [{ name: name!, ok, detail: ok ? text : `${outcome.failure ?? ""} ${text}`.trim().slice(0, 4000) }, ...skipped];
  });
}

const kitCommit = join(root, "COMMIT");
const notes: string[] = [];
if (wsl && [root, out].some((folder) => folder.startsWith("/mnt/"))) {
  notes.push("Os arquivos estavam em um disco do Windows, o que pode aumentar o tempo de partida de cada programa.");
}

const compilerTests = compiler && !wanted && existsSync(kitCommit) ? testCompiler() : undefined;

const sha256 = compiler && createHash("sha256").update(readFileSync(compiler)).digest("hex");
const results = withoutPaths({
  commit: existsSync(kitCommit)
    ? readFileSync(kitCommit, "utf8").trim()
    : run(["git", "-C", root, "rev-parse", "HEAD"]).stdout.trim(),
  date: new Date().toISOString(),
  platform,
  machine: machineName(platform, cpus()[0]?.model, options.virtual),
  compiler: sha256 && `types com SHA-256 ${sha256.slice(0, 12)}`,
  compilerSha256: sha256,
  node: process.version,
  notes,
  checks,
  compilerTests,
  measures: measures.sort(
    (a, b) => implementations.indexOf(a.implementation) - implementations.indexOf(b.implementation),
  ),
  problems: [
    ...findProblems(checks, applicable),
    ...(compilerTests ?? []).filter((item) => item.ok === false).map(({ name, detail }) => `testes do compilador, ${name}: ${detail}`),
  ],
}) as Results;

const summary = summarize(results);
writeFileSync(join(out, "results.json"), `${JSON.stringify(results, null, 2)}\n`);
writeFileSync(join(out, "summary.md"), summary);
rmSync(work, { recursive: true, force: true });
console.log(summary);
if (results.problems.length > 0) process.exitCode = 1;
