// types build --costs: the exact list of the programs of costs.txt, in text and in JSON, equal for both systems; the order of
// the files of a project; and the wrong uses of the command. In the programs of programs*.txt, the list may not leave out
// anything that can be seen by running: where a program stops with a defect, its check is there, and whoever uses memory with
// an owner has the allocation. This holds with and without the optimizer.
// Usage: node compiler/test/costs.ts [--wine] [--work DIR]
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, wine, workFolder } from "./system.ts";

const folder = workFolder("costs");
const launch = (command: string[], cwd = folder) => run(wine ? [...wine.prefix, wine.loader, ...command] : command, "2".repeat(100), { timeoutMs: 60_000, cwd });
let checks = 0;
let failures = 0;
function expect(name: string, actual: unknown, wanted: unknown): void {
  checks++;
  const [a, b] = [JSON.stringify(actual), JSON.stringify(wanted)];
  if (a === b) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${b?.slice(0, 1500)}\n  obtido:   ${a?.slice(0, 1500)}`);
}
const costs = (file: string, ...options: string[]) => launch([compiler, "build", file, "--costs", ...options]);
const file = join(folder, "case.ty");
const cases = (name: string) => readFileSync(join(import.meta.dirname, name), "utf8").split(/^=== /m).slice(1);

for (const text of cases("costs.txt")) {
  const [, name, source, list] = text.match(/^(.*)\n([^]*?)^--- \n([^]*)$/m)!;
  writeFileSync(file, source!);
  const wanted = list!.split("\n").filter(Boolean);
  const how = name!.endsWith("sem o otimizador") ? ["--internal-plain"] : [];
  for (const target of ["linux-x64", "windows-x64"]) {
    const result = costs(file, "--target", target, ...how);
    expect(`${name} (${target})`, [result.exit, result.stderr, result.stdout.split("\n").filter(Boolean).map((line) => line.slice(file.length + 1))], [0, "", wanted]);
  }
  const json = costs(file, "--json", ...how);
  expect(`${name} (json)`, json.stdout.split("\n").filter(Boolean).map((line) => JSON.parse(line)), wanted.map((line) => ({ at: `${file}:${line.split(" ", 1)[0]}`, cost: line.slice(line.indexOf(" ") + 1) })));
}

// In a huge function, the optimizer stops inlining the functions called in the last loops, and their check
// is made again in each round. The list has to say so.
const loops = 200;
writeFileSync(file, `function mix(a: u32, b: u32): u32 {
  let x: u32 = a ^ b;
  x = x ^ (x >> 1) ^ (b & 3);
  x = x ^ (x >> 2) ^ (b & 80);
  return x;
}

function all(values: u32[], n: usize): u32 {
  let total: u32 = 0;
${Array.from({ length: loops }, (_, i) => `  for (let i: usize = 0; i < n; i++) {\n    total = total ^ mix(values[i], ${i});\n  }\n`).join("")}  return total;
}

export function main(): void uses io.out, os.args {
  print(all([1, 2, 3], args().length + 3));
}
`);
const found = costs(file).stdout.split("\n").filter((line) => line.includes("checks an index"));
const every = found.filter((line) => line.endsWith("checks an index")).length;
expect("laços de uma função enorme", [found.length, every > 0 && every < loops], [loops, true]);

// ---------------------------------------------------------------- what can be seen by running

const marks: Record<string, string> = { D0001: "an index", D0002: "an overflow", D0003: "a division", D0004: "a conversion", D0005: "a shift", D0006: "a null" };
let defects = 0;
let owners = 0;
for (const text of ["programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "programs-4.txt"].flatMap(cases)) {
  const [, name, marked, code] = text.match(/^(.*)\n([^]*?)^--- (\w+)\n/m)!;
  const before = marked!.split("§")[0]!;
  const place = `${file}:${before.split("\n").length}:${Buffer.byteLength(before.slice(before.lastIndexOf("\n") + 1)) + 1}`;
  writeFileSync(file, marked!.replace(/§ ?/, ""));
  const program = join(folder, `case${exe}`);
  const built = launch([compiler, "build", file, "-o", program, "--debug-alloc"]);
  const count = Number(/ count=(\d+)/.exec(launch([program]).stderr)?.[1] ?? 0);
  for (const options of [[], ["--internal-plain"]]) {
    const result = costs(file, ...options);
    const how = `${name} (${options[0] ?? "otimizado"})`;
    expect(`${how}, código`, [built.exit, result.exit, result.stderr], [0, 0, ""]);
    const lines = result.stdout.split("\n").filter(Boolean);
    expect(`${how}, sem linhas estranhas`, lines.filter((line) => !/^[^\n]*:[1-9]\d*:[1-9]\d* (?:allocates (?:a text|a Map|a Set|an array|when the array is full|in \w+|\d+ bytes: \S.*)|copies \d+ bytes: \S.*|copy reaches: \S.*|checks (?:an index|an overflow|a division|a conversion|a shift|a null)(?: before the loop)?|frees(?:: \w+)?)$/.test(line)), []);
    expect(`${how}, na ordem e sem repetir`, new Set(lines).size, lines.length);
    if (marks[code!] !== undefined) {
      defects++;
      expect(`${how}, conferência em ${place}`, lines.some((line) => line.startsWith(`${place} checks ${marks[code!]}`)), true);
    }
    if (count > 0) {
      owners++;
      expect(`${how}, memória com dono`, lines.some((line) => / allocates (?:an array|in \w+)$/.test(line)), true);
    }
  }
}
expect(`defeitos e programas com dono o bastante (${defects} e ${owners})`, defects >= 40 && owners >= 10, true);

// ---------------------------------------------------------------- the command

const project = join(folder, "project");
mkdirSync(join(project, "src"), { recursive: true });
writeFileSync(join(project, "types.json"), JSON.stringify({ name: "costs", version: "1.0.0", main: "src/main.ty", effects: ["io.out"] }));
writeFileSync(join(project, "src/main.ty"), 'import { first } from "./other.ty";\nexport function main(): void uses io.out {\n  const names = ["a"];\n  print(first(names));\n}\n');
writeFileSync(join(project, "src/other.ty"), "export function first(names: string[]): string {\n  return names[0];\n}\n");
const whole = launch([compiler, "build", "--costs"], project);
expect("projeto", [whole.exit, whole.stdout, whole.stderr], [0, "src/main.ty:3:17 allocates 56 bytes: string[]\nsrc/other.ty:2:15 checks an index\n", ""]);

writeFileSync(file, "export function main(): void { }\n");
const output = join(folder, "output");
expect("nada custa", [costs(file).exit, costs(file).stdout], [0, ""]);
for (const [name, command] of [["com saída", ["build", file, "--costs", "-o", output]], ["em check", ["check", file, "--costs"]], ["em run", ["run", file, "--costs"]]] as const) {
  const result = launch([compiler, ...command]);
  expect(`${name}: uso errado, sem arquivo`, [result.exit, result.stderr.startsWith("types check"), existsSync(output)], [2, true, false]);
}
writeFileSync(file, "export function main(): void { nothing(); }\n");
const refused = costs(file);
expect("programa recusado", [refused.exit, refused.stdout, / T0201 /.test(refused.stderr)], [1, "", true]);

rmSync(folder, { recursive: true, force: true });
console.log(`${checks} verificações, ${failures} falhas; ${defects} conferências vistas rodando`);
process.exit(failures === 0 ? 0 : 1);
