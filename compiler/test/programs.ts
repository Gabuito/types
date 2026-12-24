// Compila e roda os programas de programs.txt, os limites e os usos do comando.
// Uso: node compiler/test/programs.ts [--wine | --seed] [--work PASTA], em que --seed testa a semente.
import { existsSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler as current, exe, root, wine, workFolder } from "./system.ts";

const compiler = process.argv.includes("--seed") ? join(root, "build/seed/types0") : current;
const folder = workFolder("programs");
const input = "2".repeat(100);
// Com stress, uma coleta em cada alocação gerenciada. O Wine começa sem o ambiente de quem o chama.
const launch = (command: string[], stress = false) => {
  const extra = stress ? ["TYPES_GC_STRESS=1"] : [];
  const line = wine ? [...wine.prefix, ...extra, wine.loader, ...command] : stress ? ["/usr/bin/env", ...extra, ...command] : command;
  return run(line, input, { timeoutMs: 60_000 });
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
  D0001: "index_out_of_bounds", D0002: "integer_overflow", D0003: "division_by_zero", D0004: "conversion_out_of_range", D0006: "null_value",
};

const files = process.argv.includes("--seed") ? ["programs.txt"] : ["programs.txt", "programs-1.txt"]; // a semente só conhece Types-0
for (const text of files.flatMap((name) => readFileSync(join(import.meta.dirname, name), "utf8").split(/^=== /m).slice(1))) {
  const [, name, marked, code, output] = text.match(/^(.*)\n([^]*?)^--- (\w+)\n([^]*)$/m)!;
  // Um espaço depois de § só separa a marca do operador.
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
    if (defect) expect(`${name} (${how}, defeito)`, result.stderr, `defect ${code} ${names[code!]} at ${file}:${place}\n`);
    else if (code === "105") expect(`${name} (${how}, memória)`, result.stderr, "memory exhausted\n");
    else expect(`${name} (${how}, memória)`, /^alloc live=0 peak=\d+ count=\d+\n$/.test(result.stderr) || result.stderr, true);
  }
}

// ---------------------------------------------------------------- limites e programas grandes

const main = (body: string) => `export function main(): void uses io.out { ${body} }\n`;

// Quem não usa memória gerenciada não leva o coletor, mesmo que use f64 e print.
if (!process.argv.includes("--seed")) {
  const file = join(folder, "small.ty");
  const sizes = ["print(bitsOf(1.5));", "print(1.5 + f64(1));"].map((body) => {
    writeFileSync(file, main(body));
    const built = launch([compiler, "build", file, "-o", join(folder, `small${exe}`)]);
    expect(`tamanho (compilar ${body})`, [built.exit, built.stderr], [0, ""]);
    return statSync(join(folder, `small${exe}`)).size;
  });
  expect(`binário sem coletor (${sizes.join(" e ")} bytes)`, sizes[0]! + 10_000 < sizes[1]!, true);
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
  // Cada variável que pode ser null tem o seu fato, também com muitas na mesma função.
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

// quadro de várias páginas: 3000 variáveis vivas até o fim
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

// O estouro de pilha encerra o processo, sem código definido.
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
expect("json", command("check", bad, "--json")[1], `${JSON.stringify({ code: "T0201", at: `${bad}:1:50`, error: "unknown_name", message: "x" })}\n`);
expect("build recusado", command("build", bad, "-o", join(folder, "nunca")), [1, ""]);
expect("build recusado não grava", existsSync(join(folder, "nunca")), false);

// Os dois compiladores geram os mesmos bytes para os dois sistemas, inclusive deles mesmos.
if (wine) {
  const itself = join(folder, "compilador.ty");
  writeFileSync(itself, readFileSync(join(root, "build/stages/windows/types0.ty")));
  for (const [source, target] of [[good, "linux-x64"], [good, "windows-x64"], [itself, "linux-x64"], [itself, "windows-x64"]] as const) {
    const native = run([join(root, "build/linux-x64/types0"), "build", source, "-o", join(folder, "a"), "--target", target]);
    expect(`mesmos bytes, ${target}`, [native.exit, command("build", source, "-o", join(folder, "b"), "--target", target)[0]], [0, 0]);
    expect(`mesmos bytes, ${target}`, readFileSync(join(folder, "a")).equals(readFileSync(join(folder, "b"))), true);
  }
}

rmSync(folder, { recursive: true });
console.log(`${checks} verificações, ${failures} falhas`);
process.exit(failures ? 1 : 0);
