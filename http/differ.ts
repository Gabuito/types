// Compares the reader of std/http with Hyper and llhttp, on random inputs made from the cases of
// compiler/test/http-cases.ts: http/tools/src/bin/differ.rs. Shows how many times, and with which example, only one of the
// two accepted, by reason. A difference without a known reason is a failure. Each input also goes through the whole server,
// with the reads cut at any point, and the result has to be the same.
// Usage: node http/differ.ts [--seed N] [--count N] [--jobs N] [--async]
// With --async, the result of the whole input is that of the server with `async` answers, and that of the cuts, of common ones.
// N of --count is the total of inputs, 1,000,000 if omitted; the milestone asks for 100,000,000. Needs cargo. Linux only.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { PIECES, START } from "../compiler/test/http-cases.ts";
import { cutProject } from "../compiler/test/http-cut.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "1000000" }, jobs: { type: "string", default: String(availableParallelism()) }, async: { type: "boolean", default: false } },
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
if (options.async) {
  const file = join(folder, "project/main.ty");
  const changes = [["Request, simulate, textResponse }", 'Request, textResponse }'], ['\nconst PIECE', '\nimport { Request as Given, simulate, textResponse as giveText } from "std/http";\nimport { sleep } from "std/time";\nconst PIECE'],
    ["simulate(input, {}, (request) => {", "simulate(input, {}, async (request) => {\n        await sleep(0);"],
    ["seen.push(`r${digest(request)} `);\n        return textResponse", "seen.push(`r${digestGiven(request)} `);\n        return giveText"], ["os.args {", "os.args, time.sleep {"]] as const;
  const text = readFileSync(file, "utf8");
  const digest = /function digest\(request: Request\)[^]*?\n}\n/.exec(text)![0].replace("digest(request: Request)", "digestGiven(request: Given)");
  writeFileSync(file, `${changes.reduce((text, [from, to]) => {
    if (text.split(from).length !== 2) throw new Error(`reader.ty changed: ${from}`);
    return text.replace(from, to);
  }, text)}\n${digest}`);
}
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
// Small parts show the progress, and one that fails says the seed that repeats it.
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
