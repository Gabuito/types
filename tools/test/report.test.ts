import assert from "node:assert/strict";
import { test } from "node:test";
import type { Results } from "../lib/model.ts";
import { type Validation, verdict, withDevice } from "../lib/report.ts";
import { summarize } from "../lib/summary.ts";

const results = (platform: string, compilerTests?: Results["compilerTests"]): Results => ({
  commit: "a", date: "", platform, machine: "", compiler: "types0", compilerSha256: "b", node: "v24", notes: ["uma explicação"],
  checks: [{ id: "x", program: "x", subject: "types", status: "pass" } as Results["checks"][number]],
  measures: [], problems: [], ...(compilerTests && { compilerTests }),
});

test("teste do compilador que não rodou nunca aparece como aprovado", () => {
  const cloud: Validation = { commit: "a", tree: "t", date: "", approved: true, steps: [], results: [results("linux-x64")] };
  assert.equal(verdict(cloud), "Aprovado");
  const host = { name: "host", ok: true, detail: "32 verificações" };
  assert.equal(verdict(withDevice(cloud, [results("linux-x64-wsl", [host])])), "Aprovado");
  const partial = results("linux-x64-wsl", [host, { name: "host, permissão", ok: null, detail: "motivo" }]);
  const validation = withDevice(cloud, [partial]);
  assert.match(verdict(validation), /^Pode juntar/);
  assert.match(validation.steps[0]!.detail, /não rodou: host, permissão/);
  assert.match(summarize(partial), /\| host, permissão \| ⬜ não rodou \| motivo \|/);
  assert.match(summarize(partial), /uma explicação/);
});
