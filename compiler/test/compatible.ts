// Um programa que uma versão publicada aceita precisa continuar aceito, com o mesmo resultado. Refaz a
// versão do commit dela, confere os bytes com os publicados e passa pelos dois compiladores os
// testes, exemplos e documentos daquele commit, programas sorteados por ele e o próprio
// compilador. Cada um volta com nomes trocados por palavras que a linguagem ganhou depois.
// Um programa com uma forma que saiu na 0.3.0 é passado à nova pelas correções do compilador, e tem de dar o
// resultado antigo. Só as recusas das duas listas abaixo são aceitas. Contra a 0.3.0 e a 0.3.1, só as da 0.4.0, e nada é
// corrigido. Contra a 0.4.0, nenhuma.
// Uso: node compiler/test/compatible.ts [--old 0.1.0|0.2.1|0.3.0|0.3.1|0.4.0] [--seed N] [--rounds N] [--work PASTA] [--compiler ARQUIVO]
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { convert, toOld } from "./convert.ts";
import { compiler as built, root, workFolder } from "./system.ts";

const versions: Record<string, { commit: string; sha256: string; cases: string[]; documents: string[] }> = {
  "0.1.0": {
    commit: "cbce443",
    sha256: "9b64e049badf365fe5d50e882145929337be411b9c5af21eeb33b8480874955b", // de types-0.1.0-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "programs.txt", "programs-1.txt"],
    documents: ["types-0.md", "types-1.md"],
  },
  "0.2.1": {
    commit: "6210ce2",
    sha256: "a4b0d239b5faca1ee4f43cf6f03bde6f90128d9a43cf04b2037574cb7e9f48c4", // de types-0.2.1-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md"],
  },
  "0.3.0": {
    commit: "f2d55df",
    sha256: "741db04c52de98cf42cf993a38b32c07613772b08277716d66ddb20aa32bfa26", // de types-0.3.0-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md", "types-3.md"],
  },
  "0.3.1": {
    commit: "af87cd4",
    sha256: "c8b6749926b1b05e21798fdde59058e34997ebf10eee48baec00bf4ae1a4cef6", // de types-0.3.1-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md", "types-3.md"],
  },
  "0.4.0": {
    commit: "54f762e",
    sha256: "ca5ce2f8662b7780222bbcfea1b00cdfc2ab8bc13e3ab5da93b87f312f666703", // de types-0.4.0-linux-x64
    cases: ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "generics.txt"],
    documents: ["types-0.md", "types-1.md", "types-2.md", "types-3.md", "types-4.md"],
  },
};

// As quebras declaradas em docs/types-2.md e, sem correção que as resolva sozinha, em docs/types-3.md. Outra recusa
// reprova.
const excuses = [
  { name: "comparações que parecem uma chamada genérica", report: / T0302 type_mismatch: `[^`]+` is not a generic function, so it takes no types/ },
  { name: "o nome de um catch esconde outro", report: / T0302 type_mismatch: in this `catch`, `(\w+)` is the error and hides the `\1` declared on line \d+: / },
  { name: "o nome de um catch esconde um objeto com kind", report: / T0202 duplicate_name: in this `catch`, `(\w+)` is the error and hides the `\1` declared on line \d+, which also has `kind`: / },
  { name: "wrap dentro de checked", report: / T0508 \w+: / },
  { name: "um arquivo inteiro agora lança FileFailed", report: /\bFileFailed\b/ },
  { name: "slice(0) de um vetor que pode ser null", report: /for a new array with the same elements, write `[^`]+ === null \? null : / },
  { name: "nada na chamada diz o tipo", report: / T0317 \w+: nothing here tells which type / },
  { name: "sem correção", report: / T0102 \w+: this `for` has no update[:,] | T0311 \w+: arrays have no `forEach`: / },
];

// As da 0.4.0, da seção 14 da norma do Types-4 e declaradas em version.json, contra qualquer versão anterior a ela.
const breaking = [
  { name: "um nome f32", report: / T0102 \w+: `f32` will be a type: choose another name/ },
  { name: "os casos de uma união dizem tipos diferentes", report: / T0317 \w+: nothing here tells which type / },
  { name: "parse, checked, Map, Set ou compare que só chama a si mesma", report: / T0202 \w+: `(parse|checked|Map|Set|compare)` here is this function, not the predefined one: / },
  { name: "atribuição a um parâmetro ref", report: / T0203 \w+: `(\w+)` is lent with `ref`: `\1 = \.\.\.` would not reach who called\. / },
];

const { values: options } = parseArgs({
  options: {
    old: { type: "string", default: "0.1.0" },
    seed: { type: "string", default: "1" },
    rounds: { type: "string", default: "1" },
    work: { type: "string" },
    compiler: { type: "string", default: built },
  },
});
const { commit, sha256, cases, documents } = versions[options.old]!;
const isCorrection = options.old === "0.4.0"; // a mesma linha: nenhuma recusa nova
const isExact = isCorrection || options.old.startsWith("0.3."); // o mesmo texto, sem mudar nada, com o mesmo resultado
const exceptions = isCorrection ? [] : isExact ? breaking : [...excuses, ...breaking];
const seed = Number(options.seed);
const rounds = Number(options.rounds);
const compiler = resolve(options.compiler);
let state = seed;
const below = (n: number) => ((state = (Math.imul(state, 1103515245) + 12345) & 0x7fffffff) >> 8) % n;

const folder = workFolder("compatible");
const old = join(folder, options.old);
mkdirSync(old);
const sh = (command: string) => {
  const result = spawnSync("bash", ["-c", `set -o pipefail; ${command}`], { cwd: old, encoding: "utf8" });
  if (result.status !== 0) {
    console.error(`${command}\n${result.stdout}${result.stderr}`);
    process.exit(1);
  }
};
sh(`git -C '${root}' archive ${commit} compiler docs tests tools version.json | tar x`);
// O elo da corrente que a compilou, que compiler/build.sh já refez.
const link = spawnSync("bash", ["-c", "tail -n 1 compiler/chain.txt 2>/dev/null | cut -d' ' -f1"], { cwd: old, encoding: "utf8" }).stdout.trim();
sh(`${link === "" ? "" : `TYPES_PREVIOUS='${join(root, "build/chain", link)}' `}bash compiler/build.sh`);
const before = join(old, "build/linux-x64/types");
const hash = createHash("sha256").update(readFileSync(before)).digest("hex");
if (hash !== sha256) {
  console.error(`o compilador refeito de ${commit} não é o da ${options.old}: ${hash}`);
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
for (const file of cases) { // os recusados que ela recusa saem depois
  for (const text of readFileSync(join(old, "compiler/test", file), "utf8").split(/^=== /m).slice(1)) {
    const end = text.indexOf("\n");
    add(`${file}: ${text.slice(0, end)}`, text.slice(end + 1).split(/^--- /m)[0]!.replace(/^#nomain\n/, "").replace("§", ""));
  }
}
for (const file of documents) {
  for (const [, text] of readFileSync(join(old, "docs", file), "utf8").matchAll(/```ts\n([\s\S]*?)```/g)) add(file, text!);
}
for (const path of [join(old, "tests"), join(folder, "fuzz"), join(folder, "fuzz-managed")]) folderOf(path);
// Toda espécie de tipo antes de throws e uses, com a linha quebrada em cada lugar em que cabe.
for (const type of ["void", "u32", "string", "u32 | null", "u32[]", "own u8[]", "Odd", "Pair<u32>", "Pair<Pair<u32>>", "Pair<Pair<Pair<u32>>>", "Pair<Pair<u32[]>[]>", "(x: u32) => Pair<Pair<u32>>"]) {
  for (const clause of ["uses io.out", "throws Bad", "throws Bad | Other uses io.out, fs.read"]) {
    if (options.old === "0.1.0") break; // sem tipos genéricos
    const parts = `function f ( a : u32 ) : ${type} ${clause} { while ( true ) { } }`.split(" ");
    const kept = `interface Odd { x: u32; }\ninterface Pair<T> { a: T; }\nclass Bad extends Error {}\nclass Other extends Error {}\n`;
    const inside = `function g(h: (a: u32) => ${/=>/.test(type) ? `(${type})` : type} ${clause.replace(/, fs.read/, "")}): void { }`.split(" ");
    for (const words of [parts, inside]) {
      for (let i = 0; i < words.length; i++) add(`${type} ${clause}, quebra ${i}`, `${kept}${words.slice(0, i).join(" ")}\n${words.slice(i).join(" ")}\n`);
    }
  }
}
for (const { name, text } of [...programs]) {
  if (!name.startsWith(join(folder, "fuzz"))) continue;
  const changed = toOld(text, () => below(3) > 0);
  if (changed !== text) add(`${name}, com formas antigas`, changed);
}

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
const call = (path: string, command: string) => spawnSync(path, [command, file], { cwd: folder, encoding: "latin1", timeout: 60_000, input: "", maxBuffer: 1 << 28 });
let tried = 0;
let accepted = 0;
let failures = 0;
let conversions = 0;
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

// Falso se a versão antiga o recusa.
function compare(name: string, text: string, runs: boolean): boolean {
  tried++;
  writeFileSync(file, text);
  if (call(before, "check").status !== 0) return false;
  accepted++;
  const now = call(compiler, "check");
  let changed = false;
  if (now.status !== 0 && !isExact) {
    const converted = convert([compiler], file, text);
    changed = converted.text !== text;
  }
  const again = changed ? call(compiler, "check") : now;
  if (again.status !== 0) {
    const known = exceptions.find((one) => one.report.test(again.stderr));
    if (known) excused.set(known.name, (excused.get(known.name) ?? 0) + 1);
    else fail(name, again.stderr.trim());
  } else if (runs) {
    if (changed) conversions++;
    const [now, then] = [compiler, before].map((path, i) => {
      if (i === 1 && changed) writeFileSync(file, text);
      const { status, signal, stdout, stderr } = call(path, "run");
      // Uma correção pode mudar a linha e a coluna de um defeito.
      return { status, signal, stdout, stderr: changed ? stderr.replace(/:\d+:\d+/g, "") : stderr };
    });
    if (JSON.stringify(now) !== JSON.stringify(then)) {
      // Dentro de um wrap, + - e * deixaram de ser conferidos.
      if (!isExact && /\bwrap\s*</.test(text) && then!.stderr.startsWith("defect D0002 ")) excused.set("conta em wrap", (excused.get("conta em wrap") ?? 0) + 1);
      else fail(name, `antes ${JSON.stringify(then).slice(0, 300)}, agora ${JSON.stringify(now).slice(0, 300)}`);
    }
  }
  return true;
}

const whole = join(old, "build/stages/linux/types.ty"); // desde a 0.3.0, o compilador tem vários arquivos
if (existsSync(whole)) {
  if (!compare("o compilador", readFileSync(whole, "utf8"), false)) fail("o compilador", "ela não aceita a si mesma");
} else {
  for (const path of [before, compiler]) {
    const { status, stderr } = spawnSync(path, ["build", "--internal", "-o", join(folder, "itself")], { cwd: join(old, "build/stages/compiler"), encoding: "latin1", timeout: 60_000 });
    writeFileSync(file, "");
    if (status !== 0) fail("o compilador", `${path}: ${stderr.slice(0, 300)}`);
  }
}
for (const { name, text } of programs) {
  if (!compare(name, text, true) || name.endsWith(", com formas antigas")) continue;
  // As mesmas palavras, com as linhas quebradas em outros lugares, e nunca dentro de um texto ou comentário.
  if (!text.includes("`") && !name.includes(", quebra ")) {
    const pieces = text.match(/\/\/[^\n]*\n?|\/\*[^]*?\*\/|"(?:\\.|[^"\\\n])*"|[^]/g) ?? [];
    const often = 2 + below(12);
    compare(`${name}, com outras linhas`, pieces.map((one) => (one === " " && below(often) === 0 ? "\n" : one === "\n" && below(often) === 0 ? " " : one)).join(""), true);
  }
  if (name.includes(", quebra ")) continue;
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
if (accepted < tried / 3) fail("total", `só ${accepted} programas aceitos por ela`);
// Só as que o compilador não sabe trocar: um for com a variável dentro de uma função, ou um forEach em uma expressão.
if ((excused.get("sem correção") ?? 0) > accepted / 50) fail("total", "programas demais sem correção para uma forma que saiu");
console.log(`${tried} programas, ${accepted} aceitos pela ${options.old}, ${conversions} passados às formas novas, ${failures} falhas; exceções: ${JSON.stringify(Object.fromEntries(excused))}`);
rmSync(folder, { recursive: true, force: true });
process.exit(failures ? 1 : 0);
