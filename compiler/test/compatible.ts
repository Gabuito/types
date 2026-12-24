// Um programa que a versão 0.1.0 aceita precisa continuar aceito, com o mesmo resultado. Refaz a
// 0.1.0 do commit dela, confere os bytes com os publicados e passa pelos dois compiladores os
// testes, exemplos e documentos daquele commit, programas sorteados por ele e o próprio
// compilador. Cada um volta com nomes trocados por palavras que a linguagem ganhou depois.
// Só as recusas da lista abaixo são aceitas.
// Uso: node compiler/test/compatible.ts [--seed N] [--rounds N] [--work PASTA] [--compiler ARQUIVO]
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { compiler as built, root, workFolder } from "./system.ts";

const COMMIT = "cbce443";
const SHA256 = "9b64e049badf365fe5d50e882145929337be411b9c5af21eeb33b8480874955b"; // de types-0.1.0-linux-x64

// As quebras declaradas em docs/types-2.md. Outra recusa reprova.
const exceptions = [
  { name: "comparações que parecem uma chamada genérica", report: / T0302 type_mismatch: `[^`]+` is not a generic function, so it takes no types/ },
  { name: "o nome de um catch esconde outro", report: / T0302 type_mismatch: in this `catch`, `(\w+)` is the error and hides the `\1` declared on line \d+: / },
  { name: "o nome de um catch esconde um objeto com kind", report: / T0202 duplicate_name: in this `catch`, `(\w+)` is the error and hides the `\1` declared on line \d+, which also has `kind`: / },
];

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" },
    rounds: { type: "string", default: "1" },
    work: { type: "string" },
    compiler: { type: "string", default: built },
  },
});
const seed = Number(options.seed);
const rounds = Number(options.rounds);
const compiler = resolve(options.compiler);
let state = seed;
const below = (n: number) => ((state = (Math.imul(state, 1103515245) + 12345) & 0x7fffffff) >> 8) % n;

const folder = workFolder("compatible");
const old = join(folder, "0.1.0");
mkdirSync(old);
const sh = (command: string) => {
  const result = spawnSync("bash", ["-c", `set -o pipefail; ${command}`], { cwd: old, encoding: "utf8" });
  if (result.status !== 0) {
    console.error(`${command}\n${result.stdout}${result.stderr}`);
    process.exit(1);
  }
};
sh(`git -C '${root}' archive ${COMMIT} compiler docs tests tools | tar x`);
sh("bash compiler/build.sh");
const before = join(old, "build/linux-x64/types");
const hash = createHash("sha256").update(readFileSync(before)).digest("hex");
if (hash !== SHA256) {
  console.error(`o compilador refeito de ${COMMIT} não é o da 0.1.0: ${hash}`);
  process.exit(1);
}
for (const [test, count] of [["fuzz", 300], ["fuzz-managed", 700]] as const) {
  sh(`node compiler/test/${test}.ts --seed ${seed} --count ${count} --keep '${join(folder, test)}'`);
}

// ------------------------------------------------------------------ os programas

const programs: { name: string; text: string }[] = [];
const add = (name: string, text: string) =>
  programs.push({ name, text: text.includes("function main") ? text : `${text}\nexport function main(): void { }\n` });
const folderOf = (path: string) => {
  for (const file of (readdirSync(path, { recursive: true }) as string[]).sort()) {
    if (file.endsWith(".ty")) add(join(path, file), readFileSync(join(path, file), "utf8"));
  }
};
for (const file of ["rejected.txt", "rejected-1.txt", "programs.txt", "programs-1.txt"]) { // os recusados que ela recusa saem depois
  for (const text of readFileSync(join(old, "compiler/test", file), "utf8").split(/^=== /m).slice(1)) {
    const end = text.indexOf("\n");
    add(`${file}: ${text.slice(0, end)}`, text.slice(end + 1).split(/^--- /m)[0]!.replace(/^#nomain\n/, "").replace("§", ""));
  }
}
for (const file of ["types-0.md", "types-1.md"]) {
  for (const [, text] of readFileSync(join(old, "docs", file), "utf8").matchAll(/```ts\n([\s\S]*?)```/g)) add(file, text!);
}
for (const path of [join(old, "tests"), join(folder, "fuzz"), join(folder, "fuzz-managed")]) folderOf(path);
const itself = { name: "o compilador", text: readFileSync(join(old, "build/stages/linux/types.ty"), "utf8") };

// ------------------------------------------------------------------ a comparação

const reserved = new Set(
  ("i8 i16 i32 i64 u8 u16 u32 u64 usize f64 boolean string number void own ref readonly any class extends Error export const let function raw throws uses " +
    "if else while for break continue return throw new try catch switch case in true false interface null default alloc wrap free print write main").split(" "),
);
const words = (
  "Map Set type compare map filter find findIndex some every forEach reduce shift splice size get has set delete clear keys values Equal Key Ordered Numeric " +
  "Nullable Effect parse checked add trim push sort of kind Overflow DivisionByZero OutOfRange e E T io out"
).split(" ");

const file = join(folder, "program.ty");
const call = (path: string, command: string) => spawnSync(path, [command, file], { encoding: "latin1", timeout: 60_000, input: "", maxBuffer: 1 << 28 });
let tried = 0;
let accepted = 0;
let failures = 0;
const excused = new Map<string, number>();
const fail = (name: string, what: string) => {
  failures++;
  const kept = join(root, `out/compatible-${seed}-${failures}.ty`);
  if (failures <= 10) {
    mkdirSync(join(root, "out"), { recursive: true });
    writeFileSync(kept, readFileSync(file));
    console.log(`${name}: ${what} (${kept})`);
  }
};

// Falso se a 0.1.0 o recusa.
function compare(name: string, text: string, runs: boolean): boolean {
  tried++;
  writeFileSync(file, text);
  if (call(before, "check").status !== 0) return false;
  accepted++;
  const now = call(compiler, "check");
  if (now.status !== 0) {
    const known = exceptions.find((one) => one.report.test(now.stderr));
    if (known) excused.set(known.name, (excused.get(known.name) ?? 0) + 1);
    else fail(name, now.stderr.trim());
  } else if (runs) {
    const [one, other] = [before, compiler].map((path) => {
      const { status, signal, stdout, stderr } = call(path, "run");
      return JSON.stringify({ status, signal, stdout, stderr });
    });
    if (one !== other) fail(name, `antes ${one!.slice(0, 300)}, agora ${other!.slice(0, 300)}`);
  }
  return true;
}

if (!compare(itself.name, itself.text, false)) fail(itself.name, "a 0.1.0 não aceita a si mesma");
for (const { name, text } of programs) {
  if (!compare(name, text, true)) continue;
  const plain = text.replace(/"(\\.|[^"\\])*"/g, "").replace(/\/\/.*/g, "");
  const names = [...new Set(plain.match(/\b[A-Za-z_]\w*/g) ?? [])].filter((one) => !reserved.has(one));
  for (let round = 0; round < rounds && names.length > 0; round++) {
    let changed = text;
    for (let left = 1 + below(3); left > 0; left--) {
      changed = changed.replace(new RegExp(`\\b${names[below(names.length)]}\\b`, "g"), words[below(words.length)]!);
    }
    compare(`${name}, com nomes trocados`, changed, true);
  }
}
if (accepted < tried / 3) fail("total", `só ${accepted} programas aceitos pela 0.1.0`);
console.log(`${tried} programas, ${accepted} aceitos pela 0.1.0, ${failures} falhas; exceções: ${JSON.stringify(Object.fromEntries(excused))}`);
rmSync(folder, { recursive: true, force: true });
process.exit(failures ? 1 : 0);
