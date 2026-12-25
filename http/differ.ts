// Compara o leitor de std/http com o Hyper e o llhttp, em entradas sorteadas a partir dos casos de
// compiler/test/http-cases.ts: http/tools/src/bin/differ.rs. Mostra quantas vezes, e com que exemplo, só um dos dois
// aceitou, por motivo. Uma diferença sem motivo conhecido é uma falha. Cada entrada passa também pelo servidor inteiro,
// com as leituras cortadas em qualquer ponto, e o resultado precisa ser o mesmo.
// Uso: node http/differ.ts [--seed N] [--count N] [--jobs N]
// N de --count é o total de entradas, 1.000.000 se for omitido; o marco pede 100.000.000. Precisa de cargo. Só Linux.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { PIECES, START } from "../compiler/test/http-cases.ts";
import { cutProject } from "../compiler/test/http-cut.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "1000000" }, jobs: { type: "string", default: String(availableParallelism()) } },
});
const here = import.meta.dirname;
const folder = mkdtempSync(join(tmpdir(), "types-differ-"));
process.on("exit", () => rmSync(folder, { recursive: true, force: true }));
function must(command: string, args: string[], cwd = here) {
  const { status } = spawnSync(command, args, { cwd, stdio: "inherit" });
  if (status !== 0) process.exit(2);
}
must("sh", ["vendor.sh"], join(here, "tools"));
must("cargo", ["build", "--release", "--quiet", "--bin", "differ"], join(here, "tools"));
const reader = join(folder, "reader");
cutProject(join(folder, "project"), join(here, "tools/types/reader.ty"), "linux-x64");
must(join(here, "../build/linux-x64/types"), ["build", "--internal", join(folder, "project/main.ty"), "-o", reader]);

const size = (value: number) => {
  const four = Buffer.alloc(4);
  four.writeUInt32LE(value);
  return four;
};
const framed = (all: string[]) => all.flatMap((one) => [size(one.length), Buffer.from(one, "latin1")]);
const cases = join(folder, "cases");
writeFileSync(cases, Buffer.concat([size(PIECES.length), ...framed(PIECES), ...framed(START)]));

type Result = { inputs: number; requests: number; agreed: number; failures: number; classes: [string, number, string][] };
// Partes pequenas mostram o andamento, e uma que falha diz a semente que a repete.
const PART = 250_000;
const total = Number(options.count);
const parts = Array.from({ length: Math.ceil(total / PART) }, (_, i) => ({ seed: Number(options.seed) * 1_000_003 + i, count: Math.min(PART, total - i * PART) }));
const sum: Result = { inputs: 0, requests: 0, agreed: 0, failures: 0, classes: [] };
const classes = new Map<string, { count: number; example: string; seed: number }>();
const began = Date.now();
let next = 0;
async function work(): Promise<void> {
  while (next < parts.length) {
    const { seed, count } = parts[next++]!;
    const child = spawn(join(here, "tools/target/release/differ"), [cases, reader, String(seed), String(count)], { stdio: ["ignore", "pipe", "inherit"] });
    let text = "";
    child.stdout.on("data", (part) => (text += part));
    const status = await new Promise((done) => child.on("close", (code, signal) => done(code ?? signal)));
    if (status !== 0) {
      console.log(`FALHOU a semente ${seed}: ${status} ${text}`);
      sum.failures++;
      continue;
    }
    const part: Result = JSON.parse(text);
    for (const key of ["inputs", "requests", "agreed", "failures"] as const) sum[key] += part[key];
    for (const [name, times, example] of part.classes) {
      const known = classes.get(name);
      if (!known) classes.set(name, { count: times, example, seed });
      else {
        known.count += times;
        if (example.length < known.example.length) Object.assign(known, { example, seed });
      }
    }
  }
}
await Promise.all(Array.from({ length: Number(options.jobs) }, work));
for (const [name, { count, example, seed }] of [...classes].sort((a, b) => b[1].count - a[1].count)) console.log(`${String(count).padStart(9)}  ${name}  ${JSON.stringify(example)}${name.includes("FALHOU") ? ` (semente ${seed})` : ""}`);
console.log(`${sum.inputs} entradas, ${sum.requests} requisições aceitas pela Types, ${sum.agreed} comparações iguais, ${classes.size} motivos de diferença, ${sum.failures} falhas, ${Math.round((Date.now() - began) / 1000)} s`);
process.exit(sum.failures ? 1 : 0);
