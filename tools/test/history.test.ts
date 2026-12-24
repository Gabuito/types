import assert from "node:assert/strict";
import { test } from "node:test";
import { type Entry, findRegressions } from "../lib/history.ts";
import { timeChart } from "../lib/chart.ts";

function entry(typesMs: number, instructions = 1000, cMs = 100): Entry {
  const base = { program: "fib", rounds: 30, spreadMs: 1 };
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
