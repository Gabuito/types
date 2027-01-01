import assert from "node:assert/strict";
import { test } from "node:test";
import { type Entry, findRegressions } from "../lib/history.ts";
import { timeChart } from "../lib/chart.ts";
import type { Release } from "../lib/git.ts";
import type { Results } from "../lib/model.ts";
import { type Validation, regressionTable, verdict, withDevice } from "../lib/report.ts";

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

const metrics = (entries: Entry[], releases: Release[] = []) => findRegressions(entries, releases).regressions.map((item) => item.metric);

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
  const judge = (latest: Entry) => findRegressions([...earlier, latest], []).regressions.map((item) => item.inconclusive);
  assert.deepEqual(judge(noisy), [true]);
  assert.deepEqual(judge({ ...noisy, remeasures: entry(105).measures }), [true]);
  assert.deepEqual(judge({ ...noisy, remeasures: entry(135, 1000, 100, 30).measures }), [false]);
  assert.deepEqual(judge(entry(140)), [false]);
});

const time = "tempo do binário, em vezes o C -O0";
const by = (machine: string, item: Entry, platform = item.platform) => ({ ...item, machine, platform });

test("tempo pior no mesmo processador é regressão, mesmo que a última medida seja de outro", () => {
  assert.deepEqual(metrics([by("a", entry(50)), by("a", entry(400))]), [time]);
  const others = Array.from({ length: 12 }, () => by("b", entry(400)));
  assert.deepEqual(metrics([by("a", entry(50)), ...others, by("a", entry(400))]), [time]);
});

test("a diferença entre dois processadores não é regressão", () => {
  assert.deepEqual(metrics([by("a", entry(33)), by("b", entry(82)), by("a", entry(33)), by("b", entry(82))]), []);
});

test("sem medida anterior do processador, o tempo não é comparado, e o relatório diz isso", () => {
  const first = findRegressions([by("a", entry(50)), by("b", entry(400))], []);
  assert.deepEqual(first, { regressions: [], uncompared: ["linux-x64"] });
  const text = regressionTable(first);
  assert.match(text, /Linux:\*\* tempo não comparado: processador sem medida anterior/);
  assert.doesNotMatch(text, /Nenhuma\./);
  assert.equal(regressionTable(findRegressions([by("a", entry(50)), by("a", entry(50))], [])), "Nenhuma.");
});

test("o tamanho e as instruções são comparados com qualquer processador", () => {
  assert.deepEqual(metrics([by("a", entry(50)), by("b", entry(50, 1050))]), ["instruções"]);
});

test("Windows e WSL do mesmo computador não se misturam", () => {
  const real = (platform: string, ms: number) => by("um computador real", entry(ms), platform);
  assert.deepEqual(findRegressions([real("windows-x64", 50), real("linux-x64-wsl", 400)], []).uncompared, ["windows-x64", "linux-x64-wsl"]);
  assert.deepEqual(metrics([real("windows-x64", 50), real("linux-x64-wsl", 400), real("windows-x64", 400), real("linux-x64-wsl", 400)]), [time]);
});

test("instruções 5% acima bastam, e o aviso continua no commit seguinte", () => {
  assert.deepEqual(metrics([entry(100), entry(100, 1050)]), ["instruções"]);
  assert.deepEqual(metrics([entry(100), entry(100, 1050), entry(100, 1050)]), ["instruções"]);
});

test("uma piora lenta, de pouco em pouco, é acusada contra a última versão lançada", () => {
  const releases = [{ version: "0.10.0", commit: "v10" }, { version: "0.9.0", commit: "v9" }];
  const at = (commit: string, machine: string, item: Entry) => ({ ...by(machine, item), commit });
  const slow = [50, 53, 56, 59, 62, 66, 70, 74].map((ms, index) => at(`c${index}`, "a", entry(ms, 1000 + 6 * index)));
  const drift = [at("v10", "a", entry(50)), ...slow];
  assert.deepEqual(metrics(slow.slice(3)), []);
  const found = findRegressions(drift, releases);
  assert.deepEqual(found.regressions.filter((item) => item.release).map((item) => [item.metric, item.release]), [["instruções", "0.10.0"], [time, "0.10.0"]]);
  assert.match(regressionTable(found), /versão 0\.10\.0/);

  // On another processor, only what does not depend on it is compared.
  const elsewhere = [at("v10", "b", entry(20)), ...slow];
  assert.deepEqual(findRegressions(elsewhere, releases).regressions.filter((item) => item.release).map((item) => item.metric), ["instruções"]);
  // The version itself is compared with the previous one.
  const next = findRegressions([at("v9", "a", entry(50)), at("v10", "a", entry(100))], releases);
  assert.deepEqual(next.regressions.map((item) => item.release), [undefined, "0.9.0"]);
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
