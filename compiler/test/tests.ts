// Checks `types test` and std/test: what is reported of each test, the order, the time, the directory of its own, what stays
// in the binary, and assertEqual against a comparer written from the document.
// Usage: node compiler/test/tests.ts [--wine] [--work DIR] [--count N]
import { chmodSync, closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, rmSync, writeFileSync, writeSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { spawn, spawnSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, reportsOf, windows, wine, workFolder } from "./system.ts";

const option = process.argv.indexOf("--count");
const COUNT = option < 0 ? 400 : Number(process.argv[option + 1]);
const folder = workFolder("testes");
const temporary = join(folder, "temporária");
mkdirSync(temporary);
let checks = 0;
let failures = 0;
function expect(name: string, actual: unknown, wanted: unknown) {
  checks++;
  const [a, b] = [JSON.stringify(actual), JSON.stringify(wanted)];
  if (a === b) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${b?.slice(0, 600)}\n  obtido:   ${a?.slice(0, 600)}`);
}

type Told = { test: string; at: string; result: string; ms?: number; reason?: string; failedAt?: string; index?: number; length?: number; calls?: { function: string; at: string }[]; omitted?: number; output?: string };
type End = { passed: number; failed: number; seed: number };
function types(args: string[], cwd = folder) {
  const variables: Record<string, string> = windows ? {} : { TMPDIR: temporary };
  const command = wine ? [...wine.prefix, "LC_ALL=C.UTF-8", wine.loader, compiler, ...args] : [compiler, ...args];
  return run(command, "isto não é lido", { timeoutMs: 300_000, cwd, env: variables });
}
function write(name: string, text: string) {
  mkdirSync(dirname(join(folder, name)), { recursive: true });
  writeFileSync(join(folder, name), text);
  return name;
}
// What was reported, without the time, which does not repeat.
function told(args: string[], cwd = folder): { exit: number | null; tests: Told[]; end: End } {
  const { exit, stdout, stderr } = types(["test", ...args, "--json"], cwd);
  const lines = stdout.split("\n").slice(0, -1).map((line) => JSON.parse(line));
  const end = lines.pop() ?? {};
  if (stderr !== "") expect("nada na saída de erros", stderr, "");
  if (lines.some((one) => one.code !== undefined) || end.code !== undefined) throw new Error(`não compilou: ${stdout}`);
  for (const one of lines) {
    if (!Number.isInteger(one.ms)) expect("o tempo é um número", one.ms, 0);
    delete one.ms;
  }
  return { exit, tests: lines, end };
}

// ---------------------------------------------------------------- what is reported

const HEAD = `import { assert, assertEqual, fail, testDirectory } from "std/test";
import { closeFile, createFile, readDirectory, stat } from "std/fs";
import { parseJson } from "std/json";
class Plain extends Error {}
class Full extends Error { readonly n: i64; readonly text: string; readonly list: u32[]; readonly none: string | null; }
class Closed extends Error { readonly n: u32; readonly set: Set<u32>; }
interface Point { x: f64; y: f64; }
function deep(n: u64): u64 { return n === 0 ? 0 : 1 + deep(n - 1); }
function part(text: string): void throws OutOfMemory uses io.err {
  const bytes: own u8[] = try alloc<u8>(text.length);
  for (let i: usize = 0; i < text.length; i++) { bytes[i] = text[i]; }
  writeError(bytes);
}
function err(text: string): void throws OutOfMemory uses io.err {
  const bytes: own u8[] = try alloc<u8>(text.length + 1);
  for (let i: usize = 0; i < text.length; i++) { bytes[i] = text[i]; }
  bytes[text.length] = 10;
  writeError(bytes);
}
function forever(n: u64): u64 { return 1 + forever(n + 1); }
`;
type Wanted = Partial<Told> & { result: string };
const cases: [string, string, string, Wanted][] = [];
const add = (name: string, body: string, wanted: Wanted, uses = "") => cases.push([name, body, uses, wanted]);
const failed = (reason: string, failedAt: string | undefined, output = ""): Wanted => ({ result: "failed", reason, ...(failedAt === undefined ? {} : { failedAt }), output });
const HERE = "@"; // the position of § in the body

add("passa", "assert(true);", { result: "passed" });
add("escreve e passa", `print("nada disto aparece"); try err("defect D0001 index_out_of_bounds at a.ty:1:1");`, { result: "passed" });
add("assert", "const n: u32 = 1; §assert(n > 1);", failed("D0009 assertion_failed", HERE));
add("fail", `print("antes"); try err("erros"); §fail("uma\\nduas\\t\\x01\\x7f é");`, failed("D0009 assertion_failed: uma\\nduas\\t\\x01\\x7f é", HERE, "antes\nerros\n"));
add("iguais", "const a: Point = { x: 1, y: 2 }; const b: Point = { x: 1, y: 2 }; assertEqual(a, b);", { result: "passed" });
add("diferentes", "const a: Point = { x: 1, y: 2 }; const b: Point = { x: 1, y: 3 }; §assertEqual(a, b);", failed("D0009 assertion_failed: $.y: 2, expected 3", HERE));
add("nulo", "const a: string | null = null; §assertEqual(a, \"x\");", failed("D0009 assertion_failed: $: null, expected \"x\"", HERE));
add("defeito", "const a: u32[] = [1]; let i: usize = 0; while (i < 2) { §a[i] = 1; i++; }", { ...failed("D0001 index_out_of_bounds", undefined), index: 1, length: 1 });
add("defeito de set", "const a = new Array<u32>(2).fill(0); const b: [u32; 2] = [1, 2]; let c: [u32; 1] = [0]; print(`${a.length}`); c.§set(b, 0);", failed("D0001 index_out_of_bounds", HERE, "2\n"));
add("defeito depois de uma linha igual à do índice", `try part("  index 1, length 1\\n"); §fail("x");`, failed("D0009 assertion_failed: x", HERE, "  index 1, length 1\n"));
add("erro sem campos", "throw new §Plain();", failed("Plain", HERE));
add("erro com campos", `throw new §Full({ n: -5, text: "a\\"\\n", list: [1, 2], none: null });`, failed(`Full { n: -5, text: "a\\"\\n", list: [1,2], none: null }`, HERE));
add("campo sem forma em JSON", "throw new §Closed({ n: 1, set: new Set<u32>() });", failed("Closed { n: 1, set: ... }", HERE));
add("erro de std", `const p = try §parseJson<Point>("{\\"x\\":1}"); print(\`\${p.x}\`);`, failed("InvalidJson", HERE));
add("erro lançado em uma chamada", `const f = try §createFile("não/existe"); try closeFile(f);`, failed("FileFailed", HERE), "fs.write");
add("sem entrada", "const line = try readLine(); assert(line === null);", { result: "passed" }, "io.in");
add("pilha", "print(`${deep(1000)}`); print(`${forever(1)}`);", failed("stack", undefined, "1000\n"));
add("texto que não é UTF-8", `print("a\\xffb"); §fail("\\xfe");`, failed("D0009 assertion_failed: \ufffd", HERE, "a\ufffdb\n"));
add("tempo", "print(\"parou\"); let i: u64 = 0; while (true) { i++; if (i === 0) { break; } }", { result: "timed_out", reason: "it did not end in 3000 ms", output: "parou\n" });
add("pasta própria", `const d = try testDirectory(); assertEqual(try readDirectory(d), []); assertEqual(try testDirectory(), d); const f = try createFile(\`\${d}/a\`); try closeFile(f);`, { result: "passed" }, "fs.read, fs.write");
add("a pasta atual", `assert((try stat("relatos.ty")) !== null);`, { result: "passed" }, "fs.read");
add("defeito depois de uma linha sem fim", `try part("meia"); §fail("x");`, failed("D0009 assertion_failed: x", HERE, "meia"));
add("defeito depois de linhas vazias", `try part("a\\n\\n"); §fail("x");`, failed("D0009 assertion_failed: x", HERE, "a\n\n"));
add("nome \"com\" \\\\ e é", "§fail(\"\");", failed("D0009 assertion_failed: ", HERE));

let source = HEAD;
const wanted: Told[] = [];
let line = HEAD.split("\n").length;
for (const [name, body, uses, one] of cases) {
  const start = `test("${name.replaceAll('"', '\\"')}", () => { `;
  const place = Buffer.byteLength(start + body.split("§")[0]!) + 1;
  const { output, ...rest } = one;
  // What std says of the test is a defect at the call to it, which has not returned yet.
  const calls = one.failedAt === HERE && one.reason?.startsWith("D0009") ? { calls: [{ function: `test ${start.slice(5, -10)}`, at: `relatos.ty:${line}:${place}` }] } : {};
  source += `${start}${body.replace("§", "")} })${uses === "" ? "" : ` uses ${uses}`};\n`;
  wanted.push({ test: name.replaceAll("\\\\", "\\"), at: `relatos.ty:${line}:1`, ...rest, ...(one.failedAt === HERE ? { failedAt: `relatos.ty:${line}:${place}` } : {}), ...calls, ...(output === undefined ? {} : { output }) });
  line++;
}
write("relatos.ty", source);
{
  const { exit, tests, end } = told(["relatos.ty", "--timeout", "3000", "--jobs", "4", "--seed", "9"]);
  expect("um relato por teste", tests.length, wanted.length);
  wanted.forEach((want, i) => {
    const got = tests[i] ?? { test: "", at: "", result: "" };
    if (want.test === "defeito" || want.test === "pilha") { // the position is that of inside the expression
      expect(`${want.test}: tem posição`, got.failedAt?.startsWith("relatos.ty:"), true);
      delete got.failedAt;
    }
    if (want.test === "pilha") {
      expect("a pilha", /^D\d{4} stack_overflow/.test(got.reason ?? ""), true);
      expect("quem chamou, na pilha", [got.calls?.length, got.calls?.slice(0, 30).every((one) => one.function === "forever" && one.at === got.calls![0]!.at), got.calls?.[30]?.function, (got.omitted ?? 0) > 1000], [31, true, 'test "pilha"', true]);
      delete got.calls;
      delete got.omitted;
      got.reason = want.reason;
    }
    if (want.test.startsWith("erro de std") || want.test.startsWith("erro lançado")) {
      expect(`${want.test}: os campos`, /^(FileFailed \{ path: ".*", reason: "\w+", systemCode: \d+ \}|(?!FileFailed)\w+ \{ path: ".*", .*reason: ".*" \})$/.test(got.reason ?? ""), true);
      got.reason = got.reason?.split(" ")[0];
    }
    expect(`relato de ${want.test}`, got, want);
  });
  const passed = wanted.filter((one) => one.result === "passed").length;
  expect("o fim", [exit, end], [1, { passed, failed: wanted.length - passed, seed: 9 }]);
}
{
  const { exit, stdout } = types(["test", "relatos.ty", "--only", "fail", "--seed", "3"]);
  const at = wanted.find((one) => one.test === "fail")!;
  expect("o texto para uma pessoa", [exit, stdout.replace(/\(\d+ ms\)/, "(N ms)")], [1, `FAILED ${at.at} fail (N ms)\n  ${at.reason} at ${at.failedAt}\n    called by test "fail" at ${at.failedAt}\n  output:\n    antes\n    erros\n0 passed, 1 failed, seed 3\n`]);
}

{ // Who called: the name of a test can have " at " and quotes, and 105 says it too.
  write("chamadas.ty", `function deep(n: u32, list: u32[]): u32 { return n === 0 ? list[7] : deep(n - 1, list) + 1; }
test("a \\"b\\" at c.ty:1:1", () => { const run = (n: u32): u32 => deep(n, [1]); print(\`\${run(40)}\`); }) uses io.out;
test("cheia", () => { print("a".repeat(1 << 62)); }) uses io.out;
`);
  const at = (function_: string, place: string) => ({ function: function_, at: `chamadas.ty:${place}` });
  const name = 'test "a \\"b\\" at c.ty:1:1"', deep = at("deep", "1:70");
  const { tests } = told(["chamadas.ty"]);
  expect("quem chamou", tests, [
    { test: 'a "b" at c.ty:1:1', at: "chamadas.ty:2:1", result: "failed", reason: "D0001 index_out_of_bounds", failedAt: "chamadas.ty:1:64", index: 7, length: 1, calls: [...new Array(29).fill(deep), at(`a function in ${name}`, "2:66"), at(name, "2:89")], omitted: 11, output: "" },
    { test: "cheia", at: "chamadas.ty:3:1", result: "failed", reason: "its process ended with the code 105", calls: [at('test "cheia"', "3:33")], output: "memory exhausted\n" },
  ]);
  const { stdout } = types(["test", "chamadas.ty", "--only", "at c", "--seed", "3"]);
  const line = "    called by deep at chamadas.ty:1:70\n";
  expect("quem chamou, para uma pessoa", stdout.replace(/\(\d+ ms\)/, "(N ms)"), `FAILED chamadas.ty:2:1 a "b" at c.ty:1:1 (N ms)\n  D0001 index_out_of_bounds at chamadas.ty:1:64\n    index 7, length 1\n${line.repeat(24)}    ... 11 more calls\n${line.repeat(5)}    called by a function in ${name} at chamadas.ty:2:66\n    called by ${name} at chamadas.ty:2:89\n0 passed, 1 failed, seed 3\n`);
}

{ // The byte limit. Writing 16 MiB on Wine, with the computer busy, goes past the 3000 ms.
  const much = failed("it wrote more than 16 MiB", undefined, "muita");
  const outputs: [string, string, Partial<Told>][] = [
    ["16777216 bytes de erros", `const text = "x".repeat(16_777_216); writeError(text);`, { result: "passed" }],
    ["16777217 bytes de erros", `const text = "x".repeat(16_777_217); writeError(text);`, much],
    ["saída sem fim", `const line = "x".repeat(100_000); while (line !== "") { print(line); }`, much],
    ["escritas pequenas sem fim", `const line = "x".repeat(1000); while (line !== "") { print(line); }`, much],
  ];
  write("muito.ty", outputs.map(([name, body]) => `test("${name}", () => { ${body} });\n`).join(""));
  const { exit, tests, end } = told(["muito.ty", "--timeout", "60000", "--seed", "9"]);
  for (const got of tests.slice(1)) {
    expect(`${got.test}: a saída foi guardada`, (got.output ?? "").length > 0x1000000 - 0x20000, true);
    got.output = "muita";
  }
  expect("relatos do limite de bytes", [exit, tests, end], [1, outputs.map(([name, , want], i) => ({ test: name, at: `muito.ty:${i + 1}:1`, ...want })), { passed: 1, failed: 3, seed: 9 }]);
}

// ---------------------------------------------------------------- options

write("dois.ty", `import { assert } from "std/test";\nexport function main(): void {}\ntest("um", () => {});\ntest("dois", () => { assert(true); });\n`);
write("tres.ty", `import { two } from "./dentro/b.ty";\ntest("três", () => { print(\`\${two()}\`); });\n`);
write("dentro/b.ty", `export function two(): u32 { return 2; }\ntest("de dentro", () => {});\n`);
write("nada.ty", "export function main(): void {}\n");
write("errado.ty", "export function main(): void {}\ntest(\"x\", () => { nope(); });\n");
const names = (args: string[]) => {
  const { exit, tests } = told(args);
  return [exit, tests.map((one) => `${one.at} ${one.test}`)];
};
expect("dois arquivos, um deles repetido", names(["dois.ty", "tres.ty", "./dois.ty"]), [0, ["dois.ty:3:1 um", "dois.ty:4:1 dois", "tres.ty:2:1 três", "dentro/b.ty:2:1 de dentro"]]);
expect("só um", names(["dois.ty", "tres.ty", "--only", "ê"]), [0, ["tres.ty:2:1 três"]]);
expect("nenhum com o nome", names(["dois.ty", "--only", "quatro"]), [1, []]);
expect("nenhum teste", names(["nada.ty"]), [1, []]);
expect("nenhum, para uma pessoa", [types(["test", "nada.ty"]), types(["test", "dois.ty", "--only", "4"])].map((one) => one.stdout), ["there are no tests\n", "no test has this text in its name\n"]);
expect("uma opção que muda o programa das opções", names(["dois.ty", "--only", `"; export const X: u32 = "\\`]), [1, []]);
expect("erro de compilação", [types(["test", "errado.ty"]).exit, reportsOf(types(["test", "errado.ty", "--json"]).stdout).map((one) => `${one.code} ${one.at}`)], [1, ["T0201 errado.ty:2:19"]]);
for (const args of [["--jobs", "0", "dois.ty"], ["dois.ty", "--jobs"], ["--seed", "x", "dois.ty"], ["--timeout", "0", "dois.ty"], ["--seed", "4294967296", "dois.ty"], ["--nada", "dois.ty"], [""], [], ["falta.ty"]]) {
  expect(`uso errado: ${args.join(" ")}`, types(["test", ...args]).exit, 2);
}

// ---------------------------------------------------------------- order and time

write("ordem.ty", `import { closeFile, openAppend } from "std/fs";\n${Array.from({ length: 12 }, (_, i) => `test("${i}", () => { const f = try openAppend("ordem.txt"); try f.write("${i} "); try closeFile(f); }) uses fs.write;\n`).join("")}`);
const order = (...args: string[]) => {
  rmSync(join(folder, "ordem.txt"), { force: true });
  const { exit, tests, end } = told(["ordem.ty", ...args]);
  expect("o relato segue o arquivo", [exit, tests.map((one) => Number(one.test))], [0, Array.from({ length: 12 }, (_, i) => i)]);
  return { order: readFileSync(join(folder, "ordem.txt"), "utf8"), seed: end.seed };
};
const first = order("--seed", "1").order;
expect("todos rodaram", first.trim().split(" ").map(Number).sort((a, b) => a - b), Array.from({ length: 12 }, (_, i) => i));
expect("a mesma semente repete a ordem", order("--seed", "1").order, first);
expect("outra semente dá outra ordem", order("--seed", "2").order === first, false);
const drawn = order();
expect("a semente relatada repete a ordem", order("--seed", `${drawn.seed}`).order, drawn.order);
expect("sem --seed, ela é sorteada", order().seed === drawn.seed, false);

// Each test sees how many others are running, by the files that exist while they run.
mkdirSync(join(folder, "vivos"));
write("juntos.ty", `import { closeFile, createFile, readDirectory, remove } from "std/fs";\nimport { sleep } from "std/time";\nimport { fail } from "std/test";\n${Array.from({ length: 9 }, (_, i) => `test("${i}", () => { const f = try createFile("vivos/${i}"); try closeFile(f); sleep(300); print(\`\${(try readDirectory("vivos")).length}\`); sleep(300); try remove("vivos/${i}"); fail(""); }) uses fs.read, fs.write, time.sleep;\n`).join("")}`);
for (const jobs of [1, 3]) {
  const { tests } = told(["juntos.ty", "--jobs", `${jobs}`]);
  const seen = tests.map((one) => Number(one.output));
  expect(`até ${jobs} de uma vez`, [Math.max(...seen), seen.length], [jobs, 9]);
}

// More tests at the same time than the files that the system allows open: the others wait.
if (process.platform === "linux" && !wine) {
  write("muitos.ty", `import { sleep } from "std/time";\n${Array.from({ length: 24 }, (_, i) => `test("${i}", () => { sleep(100); }) uses time.sleep;\n`).join("")}`);
  const { stdout } = spawnSync("/bin/sh", ["-c", 'ulimit -n 32; exec "$0" test muitos.ty --jobs 24', compiler], { cwd: folder, encoding: "utf8" });
  expect("com poucos arquivos livres", stdout.split("\n").at(-2)?.replace(/, seed.*/, ""), "24 passed, 0 failed");
}

// ---------------------------------------------------------------- directories and what is left over

write("pastas.ty", `import { testDirectory } from "std/test";
import { closeFile, createFile, makeDirectory } from "std/fs";
${["a", "b"].map((name) => `test("${name}", () => {
  const d = try testDirectory();
  try makeDirectory(\`\${d}/um\`);
  try makeDirectory(\`\${d}/um/dois\`);
  const f = try createFile(\`\${d}/um/dois/é\`);
  try f.write("x");
  try closeFile(f);
  print(d);
  let z: u32 = 4294967295;
  z += 1;
}) uses fs.write;\n`).join("")}`);
{
  const { tests } = told(["pastas.ty", "--jobs", "2"]);
  const paths = tests.map((one) => (one.output ?? "").trim());
  expect("uma pasta para cada um", [paths.length, new Set(paths).size, paths.every((path) => /types-test-\d+-\d+-\d+$/.test(path))], [2, 2, true]);
  if (!windows) {
    expect("na pasta temporária", paths.every((path) => dirname(path) === temporary), true);
    write("fora/fica", "x");
    write("ligacao.ty", `import { testDirectory } from "std/test";\nimport { run } from "std/process";\ntest("x", () => { const d = try testDirectory(); const r = try run("ln", ["-s", "${join(folder, "fora")}", \`\${d}/l\`], {}); print(\`\${r.code ?? 9}\`); }) uses fs.write, process.run;\n`);
    expect("com uma ligação", told(["ligacao.ty"]).exit, 0);
    expect("o que ela aponta fica", existsSync(join(folder, "fora/fica")), true);
  }
}
const left = () => (wine ? readdirSync(join(wine.prefix.find((one) => one.startsWith("WINEPREFIX="))!.slice(11), "drive_c/users"), { recursive: true }).map((name) => basename(`${name}`)) : readdirSync(windows ? tmpdir() : temporary)).filter((name) => /^(types-test-|typ.*\.tmp$)/.test(name));
expect("nada fica na pasta temporária", left(), []);
write("solta.ty", `import { testDirectory } from "std/test";\nexport function main(): void uses io.out, fs.write { try { print(try testDirectory()); } catch (e) { switch (e.kind) { case "FileFailed": break; } } }\n`);
expect("testDirectory fora de um teste", [types(["run", "solta.ty"])].map((one) => [one.exit, one.stderr.trim()])[0], [101, "defect D0008 invalid_argument at solta.ty:2:70\n  called by main at solta.ty:2:70"]);

write("espera.ty", `import { testDirectory } from "std/test";\nimport { sleep } from "std/time";\ntest("espera", () => { print(try testDirectory()); sleep(1000); }) uses fs.write, time.sleep;\n`);
write("so-leitura.ty", `import { testDirectory } from "std/test";
import { closeFile, createFile, makeDirectory } from "std/fs";
import { run } from "std/process";
test("x", () => {
  const d = try testDirectory();
  try makeDirectory(\`\${d}/a\`);
  const f = try createFile(\`\${d}/a/b\`);
  try closeFile(f);
  print(d);
  const r = try run(${windows ? `"attrib", ["+r", \`\${d.replaceAll("/", "\\\\")}\\\\a\\\\b\`]` : `"chmod", ["500", \`\${d}/a\`]`}, {});
  print(\`\${r.code ?? 9}\`);
}) uses fs.write, process.run;\n`);
{
  const { exit, stderr } = types(["test", "so-leitura.ty"]);
  expect("uma pasta em que não se escreve, ou um arquivo só de leitura", [exit, stderr], [0, ""]);
}
expect("nada fica depois deles", left(), []);
if (windows) {
  write("nada2.ty", `test("a", () => {});\n`);
  // Wine does not accept TMP from outside: cmd is what sets it.
  const line = `set TMP=C:\\nada&& set TEMP=C:\\nada&& ${wine ? `Z:${compiler.replaceAll("/", "\\")}` : compiler} test nada2.ty`;
  const { exit, stderr } = run([...(wine ? [...wine.prefix, "LC_ALL=C.UTF-8", wine.loader] : []), "cmd", "/d", "/c", line], "", { timeoutMs: 60_000, cwd: folder });
  expect("sem a pasta de temporários", [exit, stderr], [2, "types: cannot write a file in the folder for temporary files: see TMP and TEMP\n"]);
}
if (!windows && process.getuid!() === 0) {
  // Root writes in any directory: the case only holds for another user.
  chmodSync(folder, 0o755);
  const open = join(folder, "de-todos");
  mkdirSync(open);
  chmodSync(open, 0o1777);
  const { status, stderr } = spawnSync(compiler, ["test", "so-leitura.ty"], { cwd: folder, uid: 65534, gid: 65534, env: { ...process.env, TMPDIR: open }, encoding: "utf8" });
  expect("uma pasta em que o usuário não escreve", [status, stderr, readdirSync(open)], [0, "", []]);
  // And what cannot be deleted is reported: a directory that another user put there.
  const other = spawn(compiler, ["test", "espera.ty"], { cwd: folder, uid: 65534, gid: 65534, env: { ...process.env, TMPDIR: open } });
  let said = "";
  other.stderr.on("data", (part) => (said += part));
  const closed = new Promise((done) => other.on("close", done));
  let place: string | undefined;
  for (let i = 0; i < 90 && place === undefined; i++) {
    await sleep(10);
    place = readdirSync(open)[0];
  }
  mkdirSync(join(open, place ?? "nenhuma", "alheia"));
  writeFileSync(join(open, place ?? "nenhuma", "alheia", "a"), "");
  expect("o que fica é avisado", [await closed, said], [0, `types: cannot remove all of ${open}/${place}\n`]);
}
{
  const { exit, stdout, stderr } = types(["test", "dois.ty", "nada.ty"]);
  expect("o que passa só conta no total", stdout.replace(/seed \d+/, "seed N"), "2 passed, 0 failed, seed N\n");
  expect("avisa do arquivo sem testes", [exit, stdout.endsWith("2 passed, 0 failed, seed 1\n") || /2 passed, 0 failed, seed \d+\n$/.test(stdout), stderr], [0, true, "types: there are no tests in nada.ty\n"]);
}

// ---------------------------------------------------------------- what ends before the end

if (!windows) {
  // A process that ends with exit code 0 before the end of the test. While it sleeps, what would come next is
  // replaced in its memory by exit_group(0).
  write("sai.ty", `import { sleep } from "std/time";\ntest("não chega ao fim", () => { print("começou"); sleep(1000); print("acabou"); }) uses time.sleep;\n`);
  const running = spawn(compiler, ["test", "sai.ty", "--json"], { cwd: folder, env: { ...process.env, TMPDIR: temporary } });
  let output = "";
  running.stdout.on("data", (part) => (output += part));
  const ended = new Promise((done) => running.on("close", done));
  let place: [string, number] | undefined;
  for (let i = 0; i < 90 && place === undefined; i++) {
    await sleep(10);
    for (const pid of readdirSync("/proc").filter((name) => /^\d+$/.test(name))) {
      try {
        const now = readFileSync(`/proc/${pid}/syscall`, "utf8").trim().split(" ");
        if (readFileSync(`/proc/${pid}/cmdline`, "utf8").startsWith("types test 0 ") && (now[0] === "35" || now[0] === "230")) place = [pid, Number(now.at(-1))];
      } catch {
        // of another user, or already ended
      }
    }
  }
  if (place !== undefined) {
    const memory = openSync(`/proc/${place[0]}/mem`, "r+");
    writeSync(memory, Buffer.from([0xb8, 231, 0, 0, 0, 0x31, 0xff, 0x0f, 0x05]), 0, 9, place[1]); // mov eax, 231; xor edi, edi; syscall
    closeSync(memory);
  }
  const code = await ended;
  const first = JSON.parse(output.split("\n")[0]!);
  expect("terminar com 0 antes do fim é uma falha", [place !== undefined, code, first.result, first.reason, first.output], [true, 1, "failed", "its process ended before the end of the test", "começou\n"]);

  // Whoever ends the command ends the tests, and all that they started.
  const signals = ["SIGKILL", "SIGTERM", "SIGHUP"] as const;
  for (const signal of signals) {
    write("preso.ty", `import { run } from "std/process";\ntest("laço", () => { let i: u64 = 0; while (true) { i++; if (i === 0) { break; } } });\ntest("neto", () => { const r = try run("sh", ["-c", "setsid sleep 987 & sleep 987"], {}); print(\`\${r.code ?? 1}\`); }) uses process.run;\n`);
    const child = spawn(compiler, ["test", "preso.ty", "--jobs", "2"], { cwd: folder, env: { ...process.env, TMPDIR: temporary }, stdio: "ignore" });
    const alive = () => readdirSync("/proc").filter((pid) => /^\d+$/.test(pid)).filter((pid) => {
      try {
        const line = readFileSync(`/proc/${pid}/cmdline`, "utf8");
        return line.startsWith("types test ") && line.includes(temporary) || line === "sleep\x00987\x00";
      } catch {
        return false; // has just ended
      }
    });
    const until = async (done: () => boolean, seconds = 5) => {
      for (let i = 0; i < seconds * 20 && !done(); i++) await sleep(50);
      return done();
    };
    expect(`${signal}: os testes começaram`, await until(() => alive().length >= 4, 60), true); // compiling takes long with the machine full
    child.kill(signal);
    expect(`${signal}: nenhum continua`, await until(() => alive().length === 0) || alive(), true);
  }
}

// ---------------------------------------------------------------- project and binary

const MAIN = `import { stat } from "std/fs";\nimport { twice } from "./b.ty";\nfunction only<T>(value: T): T { return value; }\nexport function main(): void uses io.out { print(\`\${twice(2)}\`); }\n`;
const B = `export function twice(n: u32): u32 { return n * 2; }\n`;
const TESTS = `import { assertEqual } from "std/test";\nimport { twice } from "./b.ty";\ntest("dobro", () => { assertEqual(twice(2), u32(4)); });\n`;
write("p/types.json", `{"name":"p","version":"0.1.0","main":"src/main.ty","effects":["io.out"]}`);
write("p/src/main.ty", MAIN);
write("p/src/b.ty", B);
write("p/src/.oculta/x.ty", "test(\"não\", () => {});\n");
const image = (name: string) => {
  const { exit, stdout } = types(["build", "-o", `../${name}${exe}`], join(folder, "p"));
  expect(`compila ${name}`, [exit, stdout], [0, ""]);
  return readFileSync(join(folder, `${name}${exe}`));
};
const without = image("sem");
write("p/src/main.ty", `${MAIN}test("um", () => { const f = (n: u32): u32 => only<u32>(n); print(\`\${f(1)}\`); });\ntest("dois", () => { const d = try stat("x"); print(d === null ? "" : "x"); }) uses fs.read;\n`);
write("p/src/b_test.ty", TESTS);
expect("o binário não muda com os testes", image("com").equals(without), true);
{
  const { exit, tests, end } = told([], join(folder, "p"));
  expect("os testes do projeto, também do arquivo que ninguém importa", [exit, tests.map((one) => `${one.at} ${one.result}`), end.passed], [0, ["src/main.ty:5:1 passed", "src/main.ty:6:1 passed", "src/b_test.ty:3:1 passed"], 3]);
}

// ---------------------------------------------------------------- assertEqual against a comparer

let state = 20261225;
const random = (n: number) => {
  state = (Math.imul(state, 1103515245) + 12345) >>> 0;
  return Math.floor((state / 2 ** 32) * n);
};
const pick = <T,>(list: T[]): T => list[random(list.length)]!;
const NODE = `type Node =
  | { readonly kind: "leaf"; n: i32; text: string }
  | { readonly kind: "list"; items: Node[]; some: (u32 | null)[] }
  | { readonly kind: "map"; values: Map<string, Node>; color: Color; ok?: boolean }
  | { readonly kind: "any"; value: JsonValue; f: f64 };
type Color = "red" | "green" | "blue";
`;
type Value = null | boolean | number | string | Value[] | { [key: string]: Value };
const WORDS = ["", "a", "b", "kind", "é", "\n", "\"", "x".repeat(300), "red"];
function anything(depth: number): Value {
  const kind = random(depth > 2 ? 4 : 6);
  if (kind === 4) return Array.from({ length: random(3) }, () => anything(depth + 1));
  if (kind === 5) return Object.fromEntries(Array.from({ length: random(3) }, () => [pick(WORDS), anything(depth + 1)]));
  return [null, random(2) === 1, random(9), pick(WORDS)][kind]!;
}
function node(depth: number): Value {
  const kind = depth > 3 ? pick(["leaf", "any"]) : pick(["leaf", "list", "map", "any", "list", "map"]);
  if (kind === "leaf") return { kind, n: random(5) - 2, text: pick(WORDS) };
  if (kind === "list") return { kind, items: Array.from({ length: random(4) }, () => node(depth + 1)), some: Array.from({ length: random(3) }, () => (random(3) === 0 ? null : random(3))) };
  if (kind === "map") return { kind, values: Object.fromEntries(Array.from({ length: random(4) }, () => [`k${random(5)}`, node(depth + 1)])), color: pick(["red", "green", "blue"]), ...(random(2) === 0 ? {} : { ok: random(2) === 1 }) };
  return { kind, value: anything(0), f: pick([0, 1.5, -2, 1e300]) };
}
// Changes a part, or only the order of the keys of a Map.
function changed(value: Value, depth = 0): Value {
  if (Array.isArray(value)) return value.length === 0 || random(4) === 0 ? value.slice(1) : value.map((one, i) => (i === random(value.length) ? changed(one, depth + 1) : one));
  if (value !== null && typeof value === "object") {
    if (random(6) === 0 && depth > 0 && typeof value.kind === "string") return node(depth);
    const entries = Object.entries(value);
    const isMap = typeof value.kind !== "string";
    if (isMap && random(2) === 0) return Object.fromEntries(random(2) === 0 ? entries.reverse() : entries.slice(1));
    const at = random(entries.length);
    return Object.fromEntries(entries.map(([name, one], i) => [name, i !== at || name === "kind" ? one : name === "color" ? pick(["red", "green", "blue"]) : name === "f" ? 7 : name === "n" ? 9 : name === "text" ? pick(WORDS) : name === "ok" ? !one : name === "value" ? anything(1) : changed(one, depth + 1)]));
  }
  return typeof value === "number" ? value + 1 : value;
}
const cut = (text: string) => {
  const bytes = Buffer.from(text);
  return bytes.length <= 200 ? text : `${bytes.subarray(0, 200).toString()}...`;
};
const shown = (value: Value | undefined) => cut(JSON.stringify(value ?? null));
type Kind = "node" | "any" | "nodes" | "some" | "values";
// The first difference, in the order of the type, or null.
function difference(a: Value, b: Value, kind: Kind, path: string): string | null {
  const plain = (p: string, x: Value | undefined, y: Value | undefined) => (JSON.stringify(x ?? null) === JSON.stringify(y ?? null) ? null : `${p}: ${shown(x)}, expected ${shown(y)}`);
  if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const found = kind === "some" ? plain(`${path}[${i}]`, a[i]!, b[i]!) : difference(a[i]!, b[i]!, kind === "nodes" ? "node" : "any", `${path}[${i}]`);
      if (found !== null) return found;
    }
    return plain(`${path}.length`, a.length, b.length);
  }
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) || Array.isArray(b)) return plain(path, a, b);
  if (kind !== "node") {
    for (const [key, value] of Object.entries(a)) {
      const place = `${path}[${cut(JSON.stringify(key))}]`;
      if (!Object.hasOwn(b, key)) return `${place}: ${shown(value)}, but no such key was expected`;
      const found = difference(value, b[key]!, kind === "values" ? "node" : "any", place);
      if (found !== null) return found;
    }
    for (const [key, value] of Object.entries(b)) if (!Object.hasOwn(a, key)) return `${path}[${cut(JSON.stringify(key))}]: there is no such key, expected ${shown(value)}`;
    return null;
  }
  if (a.kind !== b.kind) return plain(`${path}.kind`, a.kind, b.kind);
  const fields: Record<string, [string, Kind][]> = { leaf: [["n", "any"], ["text", "any"]], list: [["items", "nodes"], ["some", "some"]], map: [["values", "values"], ["color", "any"], ["ok", "any"]], any: [["value", "any"], ["f", "any"]] };
  for (const [name, inner] of fields[a.kind as string]!) {
    const found = inner === "any" && name !== "value" ? plain(`${path}.${name}`, a[name], b[name]) : difference(a[name]!, b[name]!, inner, `${path}.${name}`);
    if (found !== null) return found;
  }
  return null;
}
const literal = (value: Value) => `"${JSON.stringify(value).replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`;
{
  const pairs = Array.from({ length: COUNT }, () => {
    const a = node(0);
    let b: Value = JSON.parse(JSON.stringify(a));
    for (let i = random(4); i > 0; i--) b = changed(b);
    return [a, b] as const;
  });
  write("iguais.ty", `import { assertEqual } from "std/test";\nimport { JsonValue, parseJson } from "std/json";\n${NODE}${pairs.map(([a, b], i) => `test("${i}", () => { assertEqual(try parseJson<Node>(${literal(a)}), try parseJson<Node>(${literal(b)})); });\n`).join("")}`);
  const { tests } = told(["iguais.ty", "--jobs", "4"]);
  let same = 0;
  pairs.forEach(([a, b], i) => {
    const found = difference(a, b, "node", "$");
    same += found === null ? 1 : 0;
    expect(`par ${i}: ${JSON.stringify([a, b]).slice(0, 300)}`, tests[i]?.reason ?? null, found === null ? null : `D0009 assertion_failed: ${found}`);
  });
  console.log(`${COUNT} pares sorteados, ${same} iguais`);
}
write("numeros.ty", `import { assertEqual } from "std/test";
interface Link { next: Link | null; }
function chain(levels: u32): Link { let link: Link = { next: null }; for (let i: u32 = 1; i < levels; i++) { link = { next: link }; } return link; }
const NAN: f64 = 0.0;
test("NaN", () => { assertEqual(NAN / NAN, NAN / NAN); });
test("zeros", () => { assertEqual(-1 * NAN, NAN); });
test("NaN e número", () => { assertEqual(NAN / NAN, 1.0); });
test("1000 níveis", () => { assertEqual(chain(1000), chain(1000)); });
test("1001 níveis", () => { assertEqual(chain(1001), chain(1001)); });
test("vetores do mesmo objeto", () => { const a: u32[] = [1]; assertEqual(a, a); });
`);
{
  const { tests } = told(["numeros.ty"]);
  const levels = tests[4]?.reason ?? "";
  expect("mais de 1000 níveis", [levels.startsWith("D0009 assertion_failed: $.next.next"), levels.endsWith(": there are more than 1000 levels")], [true, true]);
  expect("números e níveis", tests.map((one, i) => (i === 4 ? one.result : one.reason ?? one.result)), ["passed", "passed", "D0009 assertion_failed: $: NaN, expected 1", "passed", "failed", "passed"]);
}

if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${checks} verificações, ${failures} falhas`);
process.exitCode = failures === 0 ? 0 : 1;
