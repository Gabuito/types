// Compiles and runs the programs of programs.txt, the limits and the uses of the command.
// Usage: node compiler/test/programs.ts [--wine | --seed] [--work DIR], where --seed tests the seed compiler.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler as current, exe, grew, root, wine, withoutCalls, workFolder } from "./system.ts";

const compiler = process.argv.includes("--seed") ? join(root, "build/seed/types0") : current;
const folder = workFolder("programs");
const input = "2".repeat(100);
// The project of the compiler, with the module that build.sh makes.
const itself = join(root, "build/stages/compiler");
// With stress, a collection at each managed allocation. Wine starts without the environment of whoever calls it.
const launch = (command: string[], stress = false, cwd?: string) => {
  const extra = stress ? ["TYPES_GC_STRESS=1"] : [];
  const line = wine ? [...wine.prefix, ...extra, wine.loader, ...command] : stress ? ["/usr/bin/env", ...extra, ...command] : command;
  return run(line, input, { timeoutMs: 60_000, cwd });
};

let checks = 0;
let failures = 0;
function expect(name: string, actual: unknown, wanted: unknown) {
  checks++;
  const [a, b] = [JSON.stringify(actual), JSON.stringify(wanted)];
  if (a === b) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${b?.slice(0, 400)}\n  obtido:   ${a?.slice(0, 400)}`);
}
const names: Record<string, string> = {
  D0001: "index_out_of_bounds", D0002: "integer_overflow", D0003: "division_by_zero", D0004: "conversion_out_of_range", D0006: "null_value", D0008: "invalid_argument", D0010: "array_grew",
};

const files = process.argv.includes("--seed") ? ["programs.txt"] : ["programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "programs-4.txt"]; // the seed compiler only knows Types-0
for (const text of files.flatMap((name) => readFileSync(join(import.meta.dirname, name), "utf8").split(/^=== /m).slice(1))) {
  const [, name, marked, code, output] = text.match(/^(.*)\n([^]*?)^--- (\w+)\n([^]*)$/m)!;
  // A space after § only separates the mark from the operator.
  const before = marked!.split("§")[0]!;
  const source = marked!.replace(/§ ?/, "");
  const file = join(folder, "case.ty");
  const binary = join(folder, `case${exe}`);
  writeFileSync(file, source);
  const place = `${before.split("\n").length}:${Buffer.byteLength(before.slice(before.lastIndexOf("\n") + 1)) + 1}`;
  const defect = code!.startsWith("D");
  const wanted = [defect ? 101 : Number(code), output!.replace("\\\"A é", "\\\"A\0é")];
  const built = launch([compiler, "build", file, "-o", binary, "--debug-alloc"]);
  expect(`${name} (compilar)`, [built.exit, built.stderr], [0, ""]);
  for (const [how, command] of [["build", [binary]], ["run", [compiler, "run", file, "--debug-alloc"]]] as const) {
    const result = launch([...command]);
    expect(`${name} (${how})`, [result.exit ?? result.failure, result.stdout], wanted);
    if (how === "build" && !process.argv.includes("--seed") && process.platform !== "win32") {
      const stressed = launch([...command], true);
      expect(`${name} (coleta em cada alocação)`, [stressed.exit ?? stressed.failure, stressed.stdout], wanted);
    }
    if (defect) expect(`${name} (${how}, defeito)`, withoutCalls(result.stderr, source), `defect ${code} ${names[code!]} at ${file}:${place}${code === "D0010" ? `: ${grew(/^\w+/.exec(marked!.split("§")[1]!)![0])}` : ""}\n`);
    else if (code === "105") expect(`${name} (${how}, memória)`, [withoutCalls(result.stderr), / {2}called by main at .*\n$/.test(result.stderr)], ["memory exhausted\n", true]);
    else expect(`${name} (${how}, memória)`, /^alloc live=0 peak=\d+ count=\d+\n$/.test(result.stderr) || result.stderr, true);
  }
}

// ---------------------------------------------------------------- limits and large programs

const main = (body: string) => `export function main(): void uses io.out { ${body} }\n`;

// Whoever does not use managed memory does not carry the collector, even when using f64 and print.
if (!process.argv.includes("--seed")) {
  const file = join(folder, "small.ty");
  const sizes = ["print(bitsOf(1.5));", "print(1.5 + f64(1));"].map((body) => {
    writeFileSync(file, main(body));
    const built = launch([compiler, "build", file, "-o", join(folder, `small${exe}`)]);
    expect(`tamanho (compilar ${body})`, [built.exit, built.stderr], [0, ""]);
    return statSync(join(folder, `small${exe}`)).size;
  });
  expect(`binário sem coletor (${sizes.join(" e ")} bytes)`, sizes[0]! + 10_000 < sizes[1]!, true);

  // Each part of the end of the runtime only goes with whoever uses it: the hash function and the table of powers of ten.
  const parts: [string, string, string][] = [
    ["nenhuma", "const words = [text]; print(words[0]);", "ab\n"],
    ["hash de números", "const ages = new Map<u32, string>(); ages.set(7, text); print(ages.get(7) ?? text);", "ab\n"],
    ["hash de textos", "const ages = new Map<string, u32>(); ages.set(text, 7); print(ages.get(text + \"\") ?? 0);", "7\n"],
    ["potências, para escrever", "print(`${text}${f64(text.length) / 8.0}`);", "ab0.25\n"],
    ["potências, para ler", "print((parse<f64>(text.slice(2) + \"2.5e3\") ?? 0.0) === 2500.0);", "true\n"],
    ["as duas", "const halves = new Map<string, f64>(); halves.set(text, 0.5); print(halves.get(text) ?? 1.0);", "0.5\n"],
  ];
  const all = parts.map(([name, body, output]) => {
    writeFileSync(file, main(`const text: string = "ab"; ${body}`));
    const binary = join(folder, `small${exe}`);
    const built = launch([compiler, "build", file, "-o", binary]);
    expect(`partes do runtime: ${name} (compilar)`, [built.exit, built.stderr], [0, ""]);
    const result = launch([binary]);
    expect(`partes do runtime: ${name}`, [result.exit, result.stdout], [0, output]);
    return readFileSync(binary);
  });
  const rounds = Buffer.from("4d01c84d01da49c1c10d49c1c310", "hex"); // add r8, r9; add r10, r11; rol r9, 13; rol r11, 16
  const powers = Buffer.from(new BigUint64Array([0xff77b1fcbebcdc4fn, 0x25e8e89c13bb0f7bn]).buffer); // 10^-292
  expect("função de hash só em quem usa Map ou Set", all.map((bytes) => bytes.includes(rounds)), [false, true, true, false, false, true]);
  expect("potências de dez só em quem lê ou escreve f64", all.map((bytes) => bytes.includes(powers)), [false, false, false, true, true, true]);
}
function check(name: string, source: string, exit: number, output?: string) {
  const file = join(folder, "large.ty");
  writeFileSync(file, source);
  const checked = launch([compiler, "check", file]);
  expect(`${name} (check)`, checked.exit ?? checked.failure, exit);
  if (output === undefined) return;
  const result = launch([compiler, "run", file]);
  expect(`${name} (run)`, [result.exit ?? result.failure, result.stdout], [0, output]);
}
const list = (n: number, f: (i: number) => string, glue = "") => Array.from({ length: n }, (_, i) => f(i)).join(glue);

if (!process.argv.includes("--seed")) {
  // Each variable that can be null has its own fact, also with many in the same function.
  const pick = "function pick(i: u32): u32 | null { return i % 3 === 0 ? null : i; }\n";
  for (const n of [65, 1100]) {
    const declare = list(n, (i) => `let a${i} = pick(${i}); `);
    const fill = (count: number) => list(count, (i) => `if (a${i} === null) { a${i} = 1; } `);
    const sum = `let t: u32 = 0; for (let k: u32 = 0; k < 2; k++) { ${list(n, (i) => `t += a${i}; `)}} print(t);`;
    const total = 2 * Array.from({ length: n }, (_, i) => (i % 3 === 0 ? 1 : i)).reduce((a, b) => a + b);
    check(`${n} variáveis que podem ser null`, pick + main(declare + fill(n) + sum), 0, `${total}\n`);
    check(`${n} variáveis que podem ser null, a última sem conferir`, pick + main(declare + fill(n - 1) + sum), 1);
    check(`${n} variáveis que podem ser null, a primeira esquecida`, pick + main(`${declare + fill(n)}if (a1 === 2) { a0 = null; } ${sum}`), 1);
  }
}

// Findings of the peer review: long or deep programs that the compiler refused, crashed on or
// took too long to check.
if (!process.argv.includes("--seed")) {
  const nullable = (n: number) => list(n, (i) => `let a${i}: string | null = null; `);
  const backwards = (n: number) => list(n, (i) => `a${n - 1 - i} = "x"; `);
  check("1500 variáveis preenchidas da última para a primeira", main(`${nullable(1500)}${backwards(1500)}${list(1500, (i) => `print(a${i}.length); `)}`), 0, "1\n".repeat(1500));
  const start = Date.now();
  check("20000 variáveis que podem ser null", main(`${nullable(20000)}${backwards(20000)}`), 0);
  if (!wine) expect("20000 variáveis que podem ser null, em menos de 20 s", Date.now() - start < 20_000, true);
  check("60001 números com expoente", main(`const a: f64[] = [${"1e1,\n".repeat(60000)}1e1]; print(a.length);`), 0, "60001\n");
  check("expoente que compensa um milhão de zeros", main(`const a: f64 = 0.${"0".repeat(999_999)}1e1000000; print(a);`), 0, "1\n");
  check("expoente que passa de cem mil zeros", main(`const a: f64 = 0.${"0".repeat(100_000)}1e1000000; print(a);`), 1);

  const x = "const x: u32 = 1; ";
  check("limite: switch no default", main(`${x}${"switch (x) { default: ".repeat(100_000)}${"}".repeat(100_000)}`), 3);
  check("limite: switch em um case", main(`${x}${"switch (x) { case 1: ".repeat(100_000)}${"}".repeat(100_000)}`), 3);
  check("limite: try em um case", `class A extends Error {}\n${main(`${'try { } catch (e) { switch (e.kind) { case "A": '.repeat(50_000)}${"}}".repeat(50_000)}`)}`, 3);
  check("limite: soma de cem mil parcelas", main(`${x}print(${"x + ".repeat(100_000)}x);`), 3);
  check("limite: cem mil textos", main(`const s = "a"; print(${"s + ".repeat(100_000)}s);`), 3);
  check("limite: cem mil ??", main(`const s: string | null = null; print(${"s ?? ".repeat(100_000)}"b");`), 3);
  check("limite: cem mil campos", `interface P { p: P | null; }\n${main(`const q: P = { p: null }; print(q${".p!".repeat(100_000)}.p === null);`)}`, 3);
  check("limite: cem mil métodos", main(`const a: u8[] = [1]; print(a${".reverse()".repeat(100_000)}.length);`), 3);
  check("limite: somas dentro de parênteses", main(`${x}print(${"(".repeat(1900)}x${`${" + x".repeat(400)})`.repeat(1900)});`), 3);
  const sum = `print(${"x + ".repeat(5900)}x);`;
  check("soma longa no fundo de muitos blocos", main(`${x}${"if (x === 1) { ".repeat(990)}${sum}${" }".repeat(990)}`), 0, "5901\n");
  check("soma longa no fundo de muitos switch", main(`${x}${"switch (x) { default: ".repeat(1990)}${sum}${" }".repeat(1990)}`), 0, "5901\n");

  for (const word of ["Error", "Effect"]) {
    // Each received function does something that only the last type parameter says.
    const passing = (n: number) => {
      const [does, leaf] = word === "Error" ? ["throws", "throws Bad"] : ["uses", "uses io.out"];
      return `class Bad extends Error {}\nfunction quiet(): u8 { return 1; }\nfunction last(): u8 ${leaf} { return 2; }\n`
        + `function all<${list(n, (i) => `P${i} extends ${word}`, ", ")}>(${list(n, (i) => `g${i}: () => u8 ${does} P${i}`, ", ")}): u8 ${does} P${n - 1} { return ${word === "Error" ? "try " : ""}g${n - 1}(); }\n`
        + main(`print(all(${list(n - 1, () => "quiet, ")}quiet)); try { ${word === "Error" ? "" : "if (false) { throw new Bad(); } "}print(${word === "Error" ? "try " : ""}all(${list(n - 1, () => "quiet, ")}last)); } catch (e) { switch (e.kind) { case "Bad": break; } }`);
    };
    check(`32 parâmetros de tipo que são ${word}`, passing(32), 0, "1\n2\n");
    check(`limite: 33 parâmetros de tipo que são ${word}`, passing(33), 3);
  }

  // A fix with the names of all the parameters cannot go past the space of the message.
  const long = join(folder, "long.ty");
  for (const [count, size, fixed] of [[4, 200, true], [4, 300, false], [270, 994, false]] as const) {
    const names = list(count, (i) => `p${i}${"x".repeat(size - 2 - String(i).length)}: u8`, ", ");
    writeFileSync(long, `function f(g: (${names}) => u8): void { const h: (${list(count + 1, (i) => `a${i}: u8`, ", ")}) => u8 = g; }\n${main("")}`);
    const { exit, stdout } = launch([compiler, "check", long, "--json"]);
    const report = JSON.parse(stdout || "{}");
    expect(`correção com ${count} nomes de ${size} letras`, [exit, report.code, "fix" in report], [1, "T0302", fixed]);
  }

  // Error number 60 in a message with --json.
  const file = join(folder, "errors.ty");
  for (const last of [59, 60, 61]) {
    writeFileSync(file, `${list(last, (i) => `class E${i + 1} extends Error {}\n`)}${main(`try { throw new E${last}(); } catch (e) { switch (e.kind) { } }`)}`);
    const { exit, stdout } = launch([compiler, "check", file, "--json"]);
    expect(`--json com o erro ${last}`, [exit, JSON.parse(stdout || "{}").code, JSON.parse(stdout || "{}").message], [1, "T0504", `this \`switch\` needs a \`case\` for \`E${last}\``]);
  }
}

// frame of several pages: 3000 variables alive until the end
check("3000 variáveis", main(`${list(3000, (i) => `let a${i}: u64 = ${i};`)} let t: u64 = 0; ${list(3000, (i) => `t += a${i};`)} print(t);`), 0, "4498500\n");
check("200 parâmetros", `function f(${list(200, (i) => `a${i}: u32`, ", ")}): u32 { return ${list(200, (i) => `a${i}`, " + ")}; }\n${main(`print(f(${list(200, String, ", ")}));`)}`, 0, "19900\n");
check("expressão funda à direita", main(`const a: u32 = 1; print(${"(a + ".repeat(1500)}a${")".repeat(1500)});`), 0, "1501\n");
check("soma longa", main(`const a: u32 = 1; print(${list(1500, () => "a", " + ")});`), 0, "1500\n");
check("20000 funções", `${list(20000, (i) => `function go${i}(): u32 { return ${i}; }\n`)}${main("print(go19999());")}`, 0, "19999\n");
check("função longa", main(`let a: u32 = 0; ${"if (a < 4000000000) { a += 1; } ".repeat(20000)} print(a);`), 0, "20000\n");
check("63 erros", `${list(61, (i) => `class E${i} extends Error {}\n`)}${main("")}`, 0);
check("64 own", `function f(${list(64, (i) => `a${i}: own u8[]`, ", ")}): void { }\n${main("")}`, 0);
check("limite: 65 own", `function f(${list(65, (i) => `a${i}: own u8[]`, ", ")}): void { }\n${main("")}`, 3);
check("limite: aninhamento", main(`print(${"(".repeat(100_000)}true${")".repeat(100_000)});`), 3);
check("limite: blocos aninhados", main("{".repeat(100_000) + "}".repeat(100_000)), 3);
check("limite: negações", main(`print(${"!".repeat(100_000)}true);`), 3);
check("limite: else if", main(`const a: u32 = 1; if (a === 0) { }${" else if (a === 0) { }".repeat(100_000)}`), 3);
check("limite: 64 erros", `${list(62, (i) => `class E${i} extends Error {}\n`)}${main("")}`, 3);
check("limite: nomes", `${list(40000, (i) => `const c${i}: u8 = 0;\n`)}${main("")}`, 3);
check("limite: dígitos", main(`const a: f64 = 0.${"123456789".repeat(5)};`), 3);
check("limite: desvios em uma função", main(`let a: u32 = 0; ${"if (a < 9) { a += 1; } ".repeat(70000)}`), 3);
check("limite: arquivo", `${main("")}${" ".repeat(4 * 1024 * 1024)}`, 3);
check("quase 4 MB", `${main('print("oi");')}${"// comentário\n".repeat(270_000)}`, 0, "oi\n");
check("arquivo vazio", "", 1);

// The stack overflow ends the process, without a defined exit code.
writeFileSync(join(folder, "deep.ty"), `function f(n: u64): u64 { return f(n + 1) + 1; }\n${main("print(f(0));")}`);
const overflow = launch([compiler, "run", join(folder, "deep.ty")]);
expect("estouro de pilha", [overflow.stdout, overflow.exit === 0], ["", false]);

// ---------------------------------------------------------------- comando

const good = join(folder, "good.ty");
const bad = join(folder, "bad.ty");
writeFileSync(good, main('print("oi");'));
writeFileSync(bad, main("print(x);"));
const command = (...args: string[]) => {
  const { exit, stdout } = launch([compiler, ...args]);
  return [exit, stdout];
};
expect("sem argumentos", command()[0], 2);
expect("subcomando desconhecido", command("faz", good)[0], 2);
expect("opção desconhecida", command("check", good, "--nada")[0], 2);
expect("sem -o", command("build", good)[0], 2);
expect("-o sem valor", command("build", good, "-o")[0], 2);
expect("alvo desconhecido", command("build", good, "-o", join(folder, "x"), "--target", "arm")[0], 2);
expect("arquivo ausente", command("check", join(folder, "nada.ty"))[0], 2);
expect("pasta no lugar do arquivo", command("check", folder)[0], 2);
expect("saída que não pode ser gravada", command("build", good, "-o", join(folder, "sem", "pasta"))[0], 2);
expect("check", command("check", good), [0, ""]);
expect("run", command("run", good), [0, "oi\n"]);
expect("run recusado", command("run", bad), [103, ""]);
expect("json", command("check", bad, "--json")[1], `${JSON.stringify({ code: "T0201", at: `${bad}:1:50`, error: "unknown_name", message: compiler === current ? "`x` is not declared" : "x" })}\n`);
expect("build recusado", command("build", bad, "-o", join(folder, "nunca")), [1, ""]);
expect("build recusado não grava", existsSync(join(folder, "nunca")), false);

if (compiler === current) {
  const file = join(folder, "signatures.ty");
  writeFileSync(file, `raw x64 function low( a:u32 in ecx ) : u32 in eax { mov eax , ecx }
class Last extends Error { }
class First extends Error { }
  function deduced(own_ : own u8 [ ], // nota
    b: ref   readonly u8[], length: f64): own u8[] {
  if (length === 0.0) { throw new Last(); }
  if (length === 1.0) { throw new First(); }
  print(b.length);
  return own_;
}
function declared(a: ref u64[]): boolean throws ReadFailed | First uses io.out, fs.read, cpu.sse42 { a[0] = 1; return true; }
function quiet(ref p :P,b:(  u8|null ) [ ] ): readonly P[ ]|null { p.n++; return null; }
interface P { n: u8; }
function lines(): string[] { return (try readAll()).split("\\n"); }
function caught(): void { try { const a: own u8[] = try alloc<u8>(1); } catch (e) { switch (e.kind) { case "OutOfMemory": return; } } }
export function main(): 3 | 0x10 { print(low(1)); return 3; }
function passed<T extends Ordered, U extends { id: T }, E extends Error, F extends Effect>(ref u: U, f: (t: T) => void throws E uses F): T | null throws First | E uses io.out, F { print("x"); if (u.id < u.id) throw new First(); try f(u.id); return null; }
function hidden<E extends Error, F extends Effect>(f: () => void throws E uses F): void { try f(); }
function used(): void { hidden(() => print("x")); hidden(() => { }); }
`.replace("): 3 | 0x10 {", "): 3 | 0x10 uses io.out {"));
  const wanted = [
    ["low", "1:1", "raw x64 function low(a: u32 in ecx): u32 in eax", [], [], []],
    ["deduced", "4:3", "function deduced(own_: own u8[], b: ref readonly u8[], length: f64): own u8[]", ["First", "Last"], ["io.out"], ["throws", "uses"]],
    ["declared", "11:1", "function declared(a: ref u64[]): boolean", ["First", "ReadFailed"], ["cpu.sse42", "fs.read", "io.out"], []],
    ["quiet", "12:1", "function quiet(ref p: P, b: (u8 | null)[]): readonly P[] | null", [], [], []],
    ["lines", "14:1", "function lines(): string[]", ["ReadFailed"], ["io.in"], ["throws", "uses"], true],
    ["caught", "15:1", "function caught(): void", [], [], []],
    ["main", "16:1", "export function main(): 3 | 0x10", [], ["io.out"], []],
    ["passed", "17:1", "function passed<T extends Ordered, U extends { id: T }, E extends Error, F extends Effect>(ref u: U, f: (t: T) => void throws E uses F): T | null", ["First", "E"], ["io.out", "F"], []],
    ["hidden", "18:1", "function hidden<E extends Error, F extends Effect>(f: () => void throws E uses F): void", ["E"], ["F"], ["throws", "uses"]],
    ["used", "19:1", "function used(): void", [], ["io.out"], ["uses"]],
  ] as const;
  const full = wanted.map(([name, at, head, throws, uses, deduced, waits]) => ({ function: name, at: `${file}:${at}`,
    signature: head + (throws.length ? ` throws ${throws.join(" | ")}` : "") + (uses.length ? ` uses ${uses.join(", ")}` : ""), throws, uses, deduced, ...(waits ? { waits } : { }) }) as { at: string; signature: string; waits?: true });
  expect("signatures", command("signatures", file), [0, full.map((f) => `${f.at}: ${f.signature}${f.waits ? " waits" : ""}\n`).join("")]);
  expect("signatures --json", command("signatures", file, "--json"), [0, full.map((f) => `${JSON.stringify(f)}\n`).join("")]);

  // A string as a type has quotes, which JSON writes with \\.
  const quoted = join(folder, "quoted.ty");
  const signature = 'function f<T extends { readonly kind: "circle" }>(x: T, y: () => void): void';
  writeFileSync(quoted, `${signature} { }\n${main("")}`);
  expect("signatures --json com aspas", JSON.parse((command("signatures", quoted, "--json")[1] as string).split("\n")[0]!).signature, signature);
  expect("signatures com aspas", (command("signatures", quoted)[1] as string).split("\n")[0], `${quoted}:1:1: ${signature}`);

  // A literal that only passes on what another function throws, and one that changes a new object, with an outer one inside.
  const passing = join(folder, "passing.ty");
  writeFileSync(passing, `interface P { n: u8; }
interface G { owner: P; items: u32[]; }
function run<E extends Error, F extends Effect>(f: () => void throws E uses F): void throws E uses F { let n: u32 = 0; const g = () => { n++; try f(); }; try g(); }
function other<Wrong extends Error>(p: P): void { const h = () => { const g: G = { owner: p, items: [] }; g.items.push(42); }; h(); }
${main("")}`);
  expect("signatures de um literal que passa erros", (command("signatures", passing)[1] as string).split("\n").filter((line) => line.includes("//")),
    [`${passing}:3:130: () => void throws E uses F // in run, alters: n`]);
  const literal = (command("signatures", passing, "--json")[1] as string).split("\n").find((line) => line.includes("literal\":"))!;
  expect("signatures de um literal que passa erros, --json", [JSON.parse(literal).throws, JSON.parse(literal).uses, JSON.parse(literal).deduced], [["E"], ["F"], ["throws", "uses"]]);

  // The literals that change variables from outside, one line for each form of changing.
  const literals = join(folder, "literals.ty");
  writeFileSync(literals, `interface P { n: u8; next: P | null; }
function change(ref p: P): void { p.n = 1; }
function reads(a: P, b: string[]): () => usize { return () => b.length + usize(a.n); }
function all(ref p: P, ref list: string[], ref many: P[]): void uses io.out {
  let count: u32 = 0;
  let total: f64 = 0.0;
  const a = () => { count = 1; };
  const b = () => { count += 1; total++; };
  const c = () => { p.n = 1; };
  const d = () => { list[0] = "a"; };
  const e = () => { list.push("b"); };
  const f = () => { change(ref p); };
  const g = () => { const q = many[0]; q.n = 2; };
  const h = () => { for (const q of many) { q.n = 2; } };
  const i = () => { const q = p.next; if (q !== null) { q.n = 3; } };
  const j = (list: string[], n: u32) => { print(list[0]); count = n; };
  const k = () => { const inner = () => { total = 1.0; }; inner(); };
  const l = () => { a(); };
  const o = () => { const fresh: P = { n: 1, next: p }; fresh.n = 2; };
  const r = () => { const count = p.n; print(count); return p; };
}
export function main(): void { }
`);
  const altered = [["7:13", "() => void", ["count"]], ["8:13", "() => void", ["count", "total"]], ["9:13", "() => void", ["p"]], ["10:13", "() => void", ["list"]],
    ["11:13", "() => void", ["list"]], ["12:13", "() => void", ["p"]], ["13:13", "() => void", ["many"]], ["14:13", "() => void", ["many"]], ["15:13", "() => void", ["p"]],
    ["16:13", "(list: string[], n: u32) => void uses io.out", ["count"]], ["17:13", "() => void", ["total"]], ["17:35", "() => void", ["total"]]] as const;
  expect("signatures dos literais", (command("signatures", literals)[1] as string).split("\n").filter((line) => line.includes("//")),
    altered.map(([at, type, names]) => `${literals}:${at}: ${type} // in all, alters: ${names.join(", ")}`));
  expect("signatures dos literais, --json", (command("signatures", literals, "--json")[1] as string).split("\n").filter((line) => line.includes("literal\":")).map((line) => JSON.parse(line)),
    altered.map(([at, type, names]) => ({ function: "all", at: `${literals}:${at}`, signature: type, throws: [], uses: type.includes("uses") ? ["io.out"] : [],
      deduced: type.includes("uses") ? ["uses"] : [], literal: true, alters: names })));
  expect("signatures com erro", command("signatures", bad), [1, ""]);
  expect("signatures com erro, --json", command("signatures", bad, "--json"), command("check", bad, "--json"));
  expect("signatures --debug-alloc", command("signatures", good, "--debug-alloc")[0], 2);
  // A function that returns another and has an effect of its own: the copied signature does not change the program.
  const returns = join(folder, "returns.ty");
  const returning = 'function pass(): () => void { print("x"); return () => { }; }\nexport function main(): void uses io.out { pass()(); }\n';
  writeFileSync(returns, returning);
  const copy = (command("signatures", returns)[1] as string).split("\n")[0]!.replace(/^.*?:1:1: /, "");
  expect("signatures de quem devolve uma função", copy, "function pass(): (() => void) uses io.out");
  writeFileSync(returns, returning.replace("function pass(): () => void", copy));
  expect("signatures de quem devolve uma função, copiada", [command("run", returns), (command("signatures", returns)[1] as string).split("\n")[0]], [[0, "x\n"], `${returns}:1:1: ${copy}`]);
  // The internal functions of the runtime only exist with --internal, which `run` does not accept.
  const inner = join(folder, "inner.ty");
  const names = readFileSync(join(root, "compiler/src/defs.ty"), "utf8").match(/^export const WORDS: string =\s+".*$/m)![0].match(/#\w+/g)!;
  expect("há funções internas a conferir", names.includes("#windows"), true);
  for (const name of names) {
    writeFileSync(inner, `export function main(): void { ${name}(); }\n`);
    expect(`${name}: run`, command("run", inner)[0], 103);
    for (const how of [["check", inner], ["build", inner, "-o", join(folder, "inner")], ["signatures", inner]]) {
      const report = JSON.parse((command(...how, "--json")[1] as string).split("\n")[0] || "{}");
      expect(`${name}: ${how[0]}`, [report.code, report.at], ["T0101", `${inner}:1:32`]);
    }
  }
  expect("run --internal", command("run", good, "--internal")[0], 2);

  // With the signatures in place of the headers, the compiler and the test programs give the same binary.
  const copied = join(folder, "copied");
  mkdirSync(copied);
  const programs = readdirSync(join(root, "tests/programs")).map((name) => join(root, "tests/programs", name, "main.ty"));
  for (const program of [itself, ...programs]) {
    // The compiler is a project, and uses functions that the programs do not have.
    const names = program === itself ? readdirSync(join(itself, "src")).map((name) => `src/${name}`) : ["main.ty"];
    const how = program === itself ? ["--internal"] : ["main.ty"];
    if (program === itself) cpSync(itself, copied, { recursive: true });
    const files = new Map(names.map((name) => [name, readFileSync(program === itself ? join(itself, name) : program, "utf8").split("\n")]));
    const inside = (...args: string[]) => {
      const { exit, stdout } = launch([compiler, ...args], false, copied);
      return [exit, stdout];
    };
    const build = () => {
      for (const [name, lines] of files) writeFileSync(join(copied, name), lines.join("\n"));
      expect(`${program} (compilar)`, inside("build", "-o", "feito", ...how), [0, ""]);
      return readFileSync(join(copied, "feito"));
    };
    const original = build();
    const signatures = inside("signatures", ...how)[1] as string;
    for (const [, name, line, told] of signatures.matchAll(/^(.*?):(\d+):1: (.*)$/gm)) {
      const signature = told!.replace(/ waits(?= \/\/|$)/, ""); // it is not written in the language
      const lines = files.get(name!)!;
      const first = Number(line) - 1;
      let last = first;
      while (!lines[last]!.includes("{")) last++;
      if (!lines[last]!.endsWith("{")) continue; // it would change the column of what comes after
      for (let at = first; at < last; at++) lines[at] = "";
      lines[last] = "{";
      lines[first] = first === last ? `${signature} {` : signature; // the name stays on the same line: the executable keeps it
    }
    expect(`${program} (assinaturas)`, [signatures.includes("main(): "), build().equals(original)], [true, true]);
    rmSync(copied, { recursive: true });
    mkdirSync(copied);
  }
}

// Both compilers generate the same bytes for both systems, themselves included.
if (wine) {
  for (const [source, target] of [[[good], "linux-x64"], [[good], "windows-x64"], [["--internal"], "linux-x64"], [["--internal"], "windows-x64"]] as const) {
    const native = run([join(root, "build/linux-x64/types"), "build", ...source, "-o", join(folder, "a"), "--target", target], "", { cwd: itself });
    expect(`mesmos bytes, ${target}`, [native.exit, launch([compiler, "build", ...source, "-o", join(folder, "b"), "--target", target], false, itself).exit], [0, 0]);
    expect(`mesmos bytes, ${target}`, readFileSync(join(folder, "a")).equals(readFileSync(join(folder, "b"))), true);
  }
}

rmSync(folder, { recursive: true });
console.log(`${checks} verificações, ${failures} falhas`);
process.exit(failures ? 1 : 0);
