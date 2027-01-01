// Um programa que uma versão publicada aceita precisa continuar aceito, com o mesmo resultado. Refaz a
// versão do commit dela, confere os bytes com os publicados e passa pelos dois compiladores os
// testes, exemplos e documentos daquele commit, programas sorteados por ele e o próprio
// compilador. Cada um volta com nomes trocados por palavras que a linguagem ganhou depois.
// Um programa com uma forma que saiu na 0.3.0 é passado à nova pelas correções do compilador, e tem de dar o
// resultado antigo. Só as recusas das duas listas abaixo são aceitas. Contra a 0.3.0 e a 0.3.1, só as da 0.4.0, e nada é
// corrigido. Da 0.4.0 à 0.5.3, só as da 0.6.0. Contra a 0.6.0 e a 0.7.0, nenhuma.
// Uso: node compiler/test/compatible.ts [--old 0.1.0|0.2.1|0.3.0|0.3.1|0.4.0|0.5.0|0.5.1|0.5.2|0.5.3|0.6.0|0.7.0] [--seed N] [--rounds N] [--work PASTA] [--compiler ARQUIVO]
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { convert, toOld } from "./convert.ts";
import { isInsideWrap, isPastWrap } from "./past.ts";
import { rebuild, versions } from "./released.ts";
import { compiler as built, grew, root, withoutCalls, workFolder } from "./system.ts";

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

// As da 0.4.0, da seção 14 da norma do Types-4 e declaradas em version.json, contra qualquer versão.
const breaking = [
  { name: "um nome f32", report: / T0102 \w+: `f32` is a reserved word, so it cannot be a name/ },
  { name: "os casos de uma união dizem tipos diferentes", report: / T0317 \w+: nothing here tells which type / },
  { name: "parse, checked, Map, Set ou compare que só chama a si mesma", report: / T0202 \w+: `(parse|checked|Map|Set|compare)` here is this function, not the predefined one: / },
  { name: "atribuição a um parâmetro ref", report: / T0203 \w+: `(\w+)` is lent with `ref`: `\1 = \.\.\.` would not reach who called\. / },
];
// As da 0.6.0, da seção 19 da mesma norma, contra qualquer versão.
const latest = [
  { name: "ref que só responde, com break no default dentro de um laço ou de outro switch", report: / T0302 \w+: every path assigns `(\w+)` before reading it, so it is only an answer: / },
  { name: "ref de um valor a um parâmetro de tipo", report: / T0302 \w+: a `[^`]+` cannot be lent to a type parameter: take the `ref` away / },
];
// `array_grew`, com um dos dois motivos da norma. Depois de uma correção, vem sem a linha e a coluna.
const grewAt = new RegExp(`^defect D0010 array_grew at \\S+?(?::\\d+:\\d+)?: (${["map", "filter", "find", "findIndex", "some", "every", "reduce", "sort"].map((name) => grew(name).replace(/[.]/g, "\\$&")).join("|")})\\n$`);

const { values: options } = parseArgs({
  options: {
    old: { type: "string", default: "0.1.0" },
    seed: { type: "string", default: "1" },
    rounds: { type: "string", default: "1" },
    work: { type: "string" },
    compiler: { type: "string", default: built },
  },
});
const { cases, documents } = versions[options.old]!;
const isExact = !["0.1.0", "0.2.1"].includes(options.old); // o mesmo texto, sem mudar nada, com o mesmo resultado
const isLatest = ["0.6.0", "0.7.0"].includes(options.old); // já tem as recusas, os defeitos e a lista de quem chamou de hoje
const exceptions = isLatest ? [] : ["0.4.0", "0.5.0", "0.5.1", "0.5.2", "0.5.3"].includes(options.old) ? latest : isExact ? [...breaking, ...latest] : [...excuses, ...breaking, ...latest];
const seed = Number(options.seed);
const rounds = Number(options.rounds);
const compiler = resolve(options.compiler);
let state = seed;
const below = (n: number) => ((state = (Math.imul(state, 1103515245) + 12345) & 0x7fffffff) >> 8) % n;

// O sorteio de uma versão antiga ainda escreve, raras vezes, uma comparação que ela mesma lê como uma chamada genérica e
// recusa (docs/types-2.md). O resto do que ele sorteou serve; qualquer outra falha dele reprova. Diz quantas são, ou null.
function onlyComparisons(stdout: string, stderr: string): number | null {
  const known = stdout.match(/^FALHOU semente \d+ \(build\): .*\n  esperado: .*\n  obtido:   código 1, \S+ T0302 type_mismatch: `[^`\n]+` is not a generic function, so it takes no types: /gm) ?? [];
  const failures = / programas a partir da semente \d+: (\d+) falhas; /.exec(stdout);
  const isAll = stderr === "" && failures !== null && known.length > 0 && known.length === Number(failures[1]) && known.length === stdout.match(/^FALHOU /gm)!.length;
  return isAll ? known.length : null;
}

const folder = workFolder("compatible");
const old = join(folder, options.old);
mkdirSync(old);
const { before } = rebuild(options.old, old);
let refused = 0; // sorteados que a própria versão antiga recusa
for (const [test, count] of [["fuzz", 300], ["fuzz-managed", 700]] as const) {
  const args = [`compiler/test/${test}.ts`, "--seed", `${seed}`, "--count", `${count}`, "--keep", join(folder, test)];
  const { status, stdout, stderr } = spawnSync("node", args, { cwd: old, encoding: "utf8", maxBuffer: 1 << 28 });
  const known = status === 0 ? 0 : onlyComparisons(stdout, stderr);
  const kept = existsSync(join(folder, test)) ? readdirSync(join(folder, test)).filter((name) => name.endsWith(".ty")).length : 0;
  if (known === null || kept !== count) {
    console.error(`${args.join(" ")}: ${kept} de ${count} programas\n${stdout}${stderr}`);
    process.exit(1);
  }
  refused += known;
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
  "struct Nullable Effect parse checked add trim push sort of kind Overflow DivisionByZero OutOfRange e E T io out"
).split(" ");

const file = join(folder, "program.ty");
// Um programa que cresce sem fim termina com 105 em vez de levar a máquina: vale para as duas versões.
const MOST_KB = 2_097_152;
const call = (path: string, command: string) => spawnSync("/bin/sh", ["-c", `ulimit -v ${MOST_KB}; exec "$0" "$@"`, path, command, file], { cwd: folder, encoding: "latin1", timeout: 60_000, input: "", maxBuffer: 1 << 28 });
let tried = 0;
let accepted = 0;
let failures = 0;
let conversions = 0;
const excused = new Map<string, number>();
let isExpected = false; // o programa que tem de reprovar
const fail = (name: string, what: string) => {
  failures++;
  if (isExpected) return;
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
    const ran = [compiler, before].map((path, i) => {
      if (i === 1 && changed) writeFileSync(file, text);
      return { ...call(path, "run"), source: readFileSync(file, "latin1") }; // o que rodou: as correções mudam as linhas
    });
    const [now, then] = ran.map(({ status, signal, stdout, stderr, source }, i) => {
      const told = i === 1 || isLatest ? stderr : withoutCalls(stderr, source); // as versões até a 0.5.3 não dizem quem chamou
      // Uma correção pode mudar a linha e a coluna de um defeito.
      return { status, signal, stdout, stderr: changed ? told.replace(/:\d+:\d+/g, "") : told };
    });
    if (!isExact && isPastWrap(ran[1]!.source, ran[1]!, ran[0]!)) excused.set("sem fim, depois de uma conta em wrap", (excused.get("sem fim, depois de uma conta em wrap") ?? 0) + 1);
    else if (now!.signal !== null || then!.signal !== null) fail(name, `morto por ${now!.signal ?? then!.signal}`);
    else if (JSON.stringify(now) !== JSON.stringify(then)) {
      // Dentro de um wrap, + - e * deixaram de ser conferidos.
      if (!isExact && /\bwrap\s*</.test(text) && then!.stderr.startsWith("defect D0002 ")) excused.set("conta em wrap", (excused.get("conta em wrap") ?? 0) + 1);
      // Da 0.6.0: a função dada ao método deixou o vetor maior.
      else if (!isLatest && now!.status === 101 && grewAt.test(now!.stderr) && then!.stdout.startsWith(now!.stdout)) excused.set("vetor que cresce durante um método", (excused.get("vetor que cresce durante um método") ?? 0) + 1);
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
    // A 0.5.0 e as de antes gastam 9 segundos nisto (issue 112), e passaram de 60 com a máquina cheia de outros testes.
    const { status, signal, stderr } = spawnSync(path, ["build", "--internal", "-o", join(folder, "itself")], { cwd: join(old, "build/stages/compiler"), encoding: "latin1", timeout: 600_000 });
    writeFileSync(file, "");
    if (status !== 0) fail("o compilador", `${path}: ${signal ?? status} ${stderr.slice(0, 300)}`);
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
// O que a de hoje não termina: um programa sorteado que passa de um wrap em que a antiga parava, e um sem wrap, que reprova.
if (!isExact) {
  const known = "sem fim, depois de uma conta em wrap";
  const before = [failures, excused.get(known) ?? 0];
  const text = readFileSync(join(import.meta.dirname, "past-wrap.txt"), "utf8");
  compare("past-wrap.txt", text, true);
  if (failures !== before[0] || excused.get(known) !== before[1]! + 1) fail("past-wrap.txt", "não passou pela exceção");
  // O mesmo, com um programa que cresce sem escrever: termina no limite de memória.
  const others = [failures, excused.get("conta em wrap") ?? 0];
  compare("past-wrap-memory.txt", readFileSync(join(import.meta.dirname, "past-wrap-memory.txt"), "utf8"), true);
  if (failures !== others[0] || excused.get("conta em wrap") !== others[1]! + 1) fail("past-wrap-memory.txt", "não passou pela exceção");
  const seen = failures;
  isExpected = true;
  compare("sem fim e sem wrap, que tem de reprovar", `export function main(): void uses io.out { while (true) { print("${"x".repeat(1000)}"); } }`, true);
  isExpected = false;
  if (failures === seen + 1) failures = seen;
  else fail("sem fim e sem wrap", "não reprovou");

  // Cada condição da exceção, uma por vez.
  const source = "const a = wrap<u32>(b + `é)${f(\")\", c - d)}`.length); // wrap<u32>(\nconst e = g * h;\n";
  const bytes = Buffer.from(source).toString("latin1");
  const at = (mark: string) => {
    const lines = bytes.slice(0, bytes.indexOf(mark) + 1).split("\n");
    return [lines.length, lines.at(-1)!.length] as const;
  };
  const then = (mark: string) => ({ signal: null, stdout: "x\n", stderr: `defect D0002 integer_overflow at a.ty:${at(mark).join(":")}\n` });
  const ended = (code: string, signal = "SIGTERM", stdout = "x\ny") => ({ signal, stdout, stderr: "", error: Object.assign(new Error(), { code }) });
  const wanted: [string, boolean, boolean][] = [
    ["+ em um wrap", isInsideWrap(bytes, ...at("+")), true],
    ["- em um modelo, em um wrap", isInsideWrap(bytes, ...at("- d")), true],
    ["= antes do wrap", isInsideWrap(bytes, ...at("=")), false],
    ["* depois de um comentário com wrap", isInsideWrap(bytes, ...at("*")), false],
    ["o prazo", isPastWrap(bytes, then("+"), ended("ETIMEDOUT")), true],
    ["o limite de saída", isPastWrap(bytes, then("+"), ended("ENOBUFS")), true],
    ["fora do wrap", isPastWrap(bytes, then("*"), ended("ETIMEDOUT")), false],
    ["outra saída", isPastWrap(bytes, then("+"), ended("ETIMEDOUT", "SIGTERM", "y")), false],
    ["SIGTERM de outro", isPastWrap(bytes, then("+"), { signal: "SIGTERM", stdout: "x\n", stderr: "" }), false],
    ...["SIGSEGV", "SIGILL", "SIGABRT", "SIGKILL"].map((signal): [string, boolean, boolean] => [signal, isPastWrap(bytes, then("+"), { signal, stdout: "x\n", stderr: "" }), false]),
  ];
  for (const [title, got, want] of wanted) if (got !== want) fail(`exceção do wrap: ${title}`, `${got}`);
}
if (accepted < tried / 3) fail("total", `só ${accepted} programas aceitos por ela`);
// Só as que o compilador não sabe trocar: um for com a variável dentro de uma função, ou um forEach em uma expressão.
if ((excused.get("sem correção") ?? 0) > accepted / 50) fail("total", "programas demais sem correção para uma forma que saiu");
console.log(`${tried} programas, ${accepted} aceitos pela ${options.old}, ${conversions} passados às formas novas, ${failures} falhas; ${refused} sorteados de fora, porque a própria ${options.old} os recusa; exceções: ${JSON.stringify(Object.fromEntries(excused))}`);
rmSync(folder, { recursive: true, force: true });
process.exit(failures ? 1 : 0);
