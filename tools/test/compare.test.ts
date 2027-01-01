// O comparador é o que decide se a Types está certa, então ele também é testado:
// cada compilador falso erra de um jeito, e o comparador precisa perceber.
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { type Results, findProblems, machineName } from "../lib/model.ts";
import { run } from "../lib/process.ts";

const here = import.meta.dirname;

function compare(mode: string | null, wineCompiler?: string): { exit: number | null; results: Results } {
  const out = mkdtempSync(join(tmpdir(), "types-"));
  const compiler = wineCompiler ?? (mode === null ? join(here, "missing") : join(here, "fake-types0.ts"));
  const command = [process.execPath, join(here, "..", "compare.ts"), "--rounds", "1"];
  command.push("--tests", join(here, "fixtures"), "--compiler", compiler, "--out", out);
  if (wineCompiler) command.push("--wine");
  const { exit, stderr } = run(command, "", { env: { FAKE_MODE: mode ?? "" } });
  try {
    return { exit, results: JSON.parse(readFileSync(join(out, "results.json"), "utf8")) };
  } catch (error) {
    throw new Error(`o comparador não gravou resultados: ${stderr}`, { cause: error });
  } finally {
    rmSync(out, { recursive: true });
  }
}

const status = (results: Results) =>
  Object.fromEntries(results.checks.filter((c) => c.subject === "types").map((c) => [c.id, c.status]));

const everything = (value: string) => ({
  "sum/build": value,
  "sum/memory": value,
  "sum/alloc-failure": value,
  "sum/run": value,
  "rejected/double-free": value,
});

// O compilador falso é um script executável, o que o Windows não aceita.
const options = { skip: process.platform === "win32" };

test("sem compilador, nada aparece como aprovado e nada bloqueia", () => {
  const { exit, results } = compare(null);
  assert.deepEqual(status(results), everything("not-run"));
  assert.equal(exit, 0);
});

test("compilador incompleto não conta como aprovado nem como erro", options, () => {
  const { exit, results } = compare("unsupported");
  assert.deepEqual(status(results), everything("not-run"));
  assert.equal(exit, 0);
});

test("compilador correto passa em tudo, e isso precisa ser registrado", options, () => {
  const { exit, results } = compare("correct");
  assert.deepEqual(status(results), everything("pass"));
  assert.equal(results.measures.length, 5);
  assert.equal(results.problems.length, 5);
  assert.equal(exit, 1);
});

const mistakes: [mode: string, failing: string[]][] = [
  ["crash", ["sum/build", "sum/run", "rejected/double-free"]],
  ["wrong-output", ["sum/build", "sum/memory"]],
  ["wrong-runner", ["sum/run"]],
  ["leak", ["sum/memory"]],
  ["leak-on-error", ["sum/alloc-failure"]],
  ["ignores-failure", ["sum/alloc-failure"]],
  ["wrong-line", ["rejected/double-free"]],
  ["mentions-path", ["sum/build", "sum/run", "rejected/double-free"]],
  ["accepts-everything", ["rejected/double-free"]],
  ["rejects-everything", ["sum/build", "sum/run", "rejected/double-free"]],
  ["writes-rejected", ["rejected/double-free"]],
];

for (const [mode, failing] of mistakes) {
  test(`percebe o erro "${mode}"`, options, () => {
    const { exit, results } = compare(mode);
    const failed = results.checks.filter((check) => check.status === "fail").map((check) => check.id);
    assert.deepEqual(failed.sort(), [...failing].sort());
    assert.equal(exit, 1);
  });
}

const hasWine = existsSync("/usr/lib/wine/wine64");

test("no Wine, reconhece um compilador correto e um que quebra", { skip: !hasWine }, () => {
  const folder = mkdtempSync(join(tmpdir(), "types-"));
  try {
    for (const [name, expected] of [["correct", "pass"], ["crash", "fail"]] as const) {
      const file = join(folder, `${name}.exe`);
      const built = run(["clang", "--target=x86_64-w64-mingw32", "-D_CRT_SECURE_NO_WARNINGS", join(here, "fake-native.c"), "-o", file]);
      assert.equal(built.exit, 0, built.stderr);
      const { results } = compare(null, file);
      assert.equal(results.platform, "windows-x64-wine");
      const found = status(results);
      if (name === "correct") assert.deepEqual(found, everything("pass"));
      else for (const id of ["sum/build", "sum/run", "rejected/double-free"]) assert.equal(found[id], expected);
    }
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test("um caminho da máquina não chega aos resultados", options, () => {
  const text = JSON.stringify(compare("mentions-path").results);
  assert.match(text, /não achei REPO/);
  assert.ok(!text.includes(join(here, "..", "..")) && !text.includes(tmpdir()), text);
});

test("um teste obrigatório que não rodou bloqueia", () => {
  const check = { id: "a/build", subject: "types", status: "not-run", detail: "x" } as const;
  assert.equal(findProblems([check], []).length, 0);
  assert.equal(findProblems([check], ["a/build"]).length, 1);
  assert.equal(findProblems([], ["a/build"]).length, 1);
});

test("o relatório separa um computador real de uma máquina virtual, sem o modelo", () => {
  assert.equal(machineName("windows-x64", "Processador de Alguém 9000"), "um computador real");
  assert.equal(machineName("windows-x64", "QEMU Virtual CPU version 2.5+"), "uma máquina virtual");
  assert.equal(machineName("linux-x64-wsl", "Processador de Alguém 9000", true), "uma máquina virtual");
  assert.equal(machineName("linux-x64", "Processador da nuvem"), "Processador da nuvem");
  process.env["GITHUB_ACTIONS"] = "true";
  assert.equal(machineName("windows-x64", "Processador de Alguém 9000"), "uma máquina virtual do GitHub");
  delete process.env["GITHUB_ACTIONS"];
});
