import assert from "node:assert/strict";
import { test } from "node:test";
import { type Entry, findRegressions } from "../lib/history.ts";
import { timeChart } from "../lib/chart.ts";
import type { Results } from "../lib/model.ts";
import { type Validation, verdict, withDevice } from "../lib/report.ts";

function entry(typesMs: number, instructions = 1000, cMs = 100, spreadMs = 1): Entry {
  const base = { program: "fib", rounds: 30, spreadMs };
  return {
    commit: "c",
    date: "2026-01-01T00:00:00Z",
    platform: "linux-x64",
    machine: "m",
    compiler: "v",
    totals: { pass: 1, fail: 0, "not-run": 0, total: 1 },
    problems: 0,
    measures: [
      { ...base, implementation: "c-O0", medianMs: cMs },
      { ...base, implementation: "types-build", medianMs: typesMs, instructions, binaryBytes: 500 },
    ],
  };
}

const metrics = (entries: Entry[]) => findRegressions(entries).map((item) => item.metric);

test("resultado estável não é regressão", () => {
  assert.deepEqual(metrics([entry(100), entry(104), entry(98), entry(110)]), []);
});

test("máquina mais lenta para todos não é regressão", () => {
  assert.deepEqual(metrics([entry(100), entry(100), entry(100), entry(200, 1000, 200)]), []);
});

test("tempo 30% pior é regressão", () => {
  assert.deepEqual(metrics([entry(100), entry(100), entry(100), entry(130)]), ["tempo do binário, em vezes o C -O0"]);
});

test("aumento dentro da dispersão é inconclusivo, e a segunda medição decide", () => {
  const earlier = [entry(100), entry(100), entry(100)];
  const noisy = entry(140, 1000, 100, 30);
  const judge = (latest: Entry) => findRegressions([...earlier, latest]).map((item) => item.inconclusive);
  assert.deepEqual(judge(noisy), [true]);
  assert.deepEqual(judge({ ...noisy, remeasures: entry(105).measures }), [true]);
  assert.deepEqual(judge({ ...noisy, remeasures: entry(135, 1000, 100, 30).measures }), [false]);
  assert.deepEqual(judge(entry(140)), [false]);
});

test("em um computador real, uma medida anterior basta", () => {
  const on = (platform: string, item: Entry) => ({ ...item, platform });
  assert.deepEqual(metrics([entry(50), entry(400)]), []);
  assert.deepEqual(metrics([on("windows-x64", entry(50)), on("windows-x64", entry(400))]), ["tempo do binário, em vezes o C -O0"]);
});

test("instruções 5% acima bastam, e o aviso continua no commit seguinte", () => {
  assert.deepEqual(metrics([entry(100), entry(100, 1050)]), ["instruções"]);
  assert.deepEqual(metrics([entry(100), entry(100, 1050), entry(100, 1050)]), ["instruções"]);
});

test("sem medida da Types não há gráfico", () => {
  const empty = entry(100);
  empty.measures = empty.measures.filter((item) => item.implementation === "c-O0");
  assert.equal(timeChart([empty]), null);
  assert.match(timeChart([entry(100), entry(120)])!, /<path/);
});

function deviceResults(platform: string, compilerSha256: string, problems: string[] = []): Results {
  const check = { id: "fib/build", subject: "types", status: "pass" } as const;
  return { commit: "c", date: "d", platform, machine: "m", compiler: "v", compilerSha256, node: "v24", notes: [], checks: [check], measures: [], problems };
}

const validation: Validation = {
  commit: "c",
  tree: "t",
  date: "d",
  approved: true,
  steps: [],
  results: [deviceResults("linux-x64", "aaa"), deviceResults("windows-x64-wine", "bbb")],
};

test("resultado de um computador real entra ao lado do Wine, sem substituí-lo", () => {
  const added = withDevice(validation, [deviceResults("windows-x64", "bbb"), deviceResults("linux-x64-wsl", "aaa")]);
  assert.deepEqual(added.results.map((item) => item.platform), ["linux-x64", "windows-x64-wine", "windows-x64", "linux-x64-wsl"]);
  assert.equal(verdict(added), "Aprovado");
});

test("resultado de outro compilador é recusado", () => {
  assert.throws(() => withDevice(validation, [deviceResults("windows-x64", "aaa")]), /não é o que foi validado/);
});

test("uma falha no computador real reprova o commit, até ser corrigida", () => {
  const failed = withDevice(validation, [deviceResults("windows-x64", "bbb", ["fib/build: x"])]);
  assert.equal(verdict(failed), "Reprovado");
  assert.equal(verdict(withDevice(failed, [deviceResults("windows-x64", "bbb")])), "Aprovado");
});
