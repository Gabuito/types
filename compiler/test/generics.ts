// A generic function may not cost more than the one written by hand for a type: in each of the 100 of
// generics.txt, the number of instructions of the two differs by at most 3%. The instructions are counted by
// cachegrind, only on Linux; those that prepare the data do not count, so as not to hide the difference.
// Usage: node compiler/test/generics.ts [--show]
import { spawn, spawnSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { compiler, workFolder } from "./system.ts";

const cases = readFileSync(join(import.meta.dirname, "generics.txt"), "utf8").split("\n").filter((line) => line && !line.startsWith("#")).map((line, at) => {
  const [types, code, use] = line.split(" :: ") as [string, string, string];
  const functionName = code.match(/function (\w+)</)![1]!;
  const kinds = [...code.matchAll(/(?:interface|type) (\w+)</g)].map((match) => match[1]!);
  const rename = (text: string) => [functionName, ...kinds].reduce((all, name) => all.replace(new RegExp(`\\b${name}\\b(?=[<(])`, "g"), `${name}${at}`), text);
  return { name: functionName, types: types.split(", ").map((type) => type.split("=") as [string, string]), code: rename(code), use: rename(use), kinds: kinds.map((kind) => `${kind}${at}`), at };
});
// The one written by hand: without the type parameters, with the concrete type in place of each.
function byHand(text: string, item: (typeof cases)[number]): string {
  let made = text.replace(/function (\w+)<[^(]*>\(/g, "function $1(");
  for (const kind of item.kinds) made = made.replace(new RegExp(`\\b${kind}<[^<>]*>`, "g"), kind);
  for (const [name, type] of item.types) made = made.replace(new RegExp(`\\b${name}\\b(?!:)`, "g"), type);
  return made;
}
const program = (hand: boolean) => cases.map((item) => {
  const change = (text: string) => (hand ? byHand(text, item) : text);
  const use = change(item.use);
  return `${change(item.code)}
function run${item.at}(): void uses io.out, os.args {
  const a: u32[] = [];
  const b: u64[] = [];
  const d: f64[] = [];
  const s: string[] = [];
  const sorted: u32[] = [];
  const distinct: u32[] = [];
${item.use.includes("table") ? "  const table = new Map<u32, u32>();\n" : ""}  for (let i: u32 = 0; i < 64; i++) {
    a.push(i * 37 % 61);
    b.push(u64(i * 29 % 53));
    d.push(f64(i * 31 % 59) + 0.5);
    s.push(\`w\${i * 23 % 47}\`);
    sorted.push(i * 2);
    distinct.push(i * 37 % 64);
${item.use.includes("table") ? "    table.set(i, i * 41 % 67);\n" : ""}  }
  let note: u64 = 0;
  const last = rounds();
  for (let i: u32 = 0; i < last; i++) {
    ${use.startsWith("{") ? use : `note = wrap<u64>(note + ${use.startsWith("(") ? `(${use})` : use});`}
  }
  print(note);
}`;
}).join("\n") + `
function rounds(): u32 uses os.args { return parse<u32>(args()[1]) ?? 0; }
export function main(): void uses io.out, os.args {
  switch (args()[0]) {
${cases.map((item) => `    case "${item.at}": run${item.at}(); break;`).join("\n")}
    default: break;
  }
}
`;
const folder = workFolder("generics");
const files = ["generic", "hand"].map((name) => join(folder, name));
let failures = 0;
for (const [index, file] of files.entries()) {
  writeFileSync(`${file}.ty`, program(index === 1));
  const built = spawnSync(compiler, ["build", `${file}.ty`, "-o", file], { encoding: "utf8" });
  if (built.status !== 0) {
    console.log(`FALHOU: ${built.stderr}`);
    process.exit(1);
  }
}
const count = (file: string, item: number, rounds: number) => new Promise<{ instructions: number; output: string }>((done) => {
  const child = spawn("valgrind", ["--tool=cachegrind", "--cache-sim=no", "--cachegrind-out-file=/dev/null", file, String(item), String(rounds)]);
  let [output, report] = ["", ""];
  child.stdout.on("data", (text) => (output += text));
  child.stderr.on("data", (text) => (report += text));
  child.on("close", (code) => done({ instructions: Number(/I\s+refs:\s+([\d,]+)/.exec(report)?.[1]?.replaceAll(",", "") ?? NaN), output: `${code} ${output}` }));
});
const waiting = [...cases];
let worst = { name: "", ratio: 1 };
await Promise.all([0, 1, 2, 3].map(async () => {
  for (let item = waiting.shift(); item; item = waiting.shift()) {
    // The random secret changes the cost of Map and Set lookups from one process to another: for them, the average counts.
    const samples = /\b(Map|Set)</.test(item.code) ? 24 : 1;
    const totals = [0, 0];
    const outputs = ["", ""];
    for (let sample = 0; sample < samples; sample++) {
      for (const [side, file] of files.entries()) {
        const [full, empty] = [await count(file, item.at, samples === 1 ? 2000 : 100), await count(file, item.at, 0)];
        totals[side]! += (full.instructions - empty.instructions) / samples;
        outputs[side] = full.output;
      }
    }
    const [x, y] = totals.map(Math.round) as [number, number];
    const ratio = x / y;
    const label = `${item.name} com ${item.types.map(([name, type]) => `${name} = ${type}`).join(", ")}`;
    if (process.argv.includes("--show")) console.log(`${label}: ${x} e ${y}, ${ratio.toFixed(4)}`);
    if (Math.abs(ratio - 1) > Math.abs(worst.ratio - 1)) worst = { name: label, ratio };
    if (outputs[0] !== outputs[1] || !outputs[0]!.startsWith("0 ") || !(ratio >= 0.97 && ratio <= 1.03)) {
      failures++;
      console.log(`FALHOU ${label}: ${x} instruções, e ${y} à mão; ${JSON.stringify(outputs[0])} e ${JSON.stringify(outputs[1])}`);
    }
  }
}));
rmSync(folder, { recursive: true });
console.log(`${cases.length} funções genéricas, ${failures} falhas; maior diferença: ${worst.name || "nenhuma"}, ${worst.ratio.toFixed(4)} vez`);
process.exit(failures ? 1 : 0);
