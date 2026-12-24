// Estouro de pilha: cada programa de overflow.txt precisa terminar com 101 e a linha do defeito
// D0007, no nome de uma das funções marcadas com §, compilado e com `run`. O lugar em que a pilha
// acaba depende de onde ela começa, então cada programa também roda com quadros de tamanhos
// sorteados antes da recursão: assim ela acaba ora no programa, ora na biblioteca, ora no runtime.
// Depois, confere que outro acesso inválido continua terminando por sinal.
// Uso: node compiler/test/overflow.ts [--wine] [--count N] [--seed N]
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, wine, workFolder } from "./system.ts";

const option = (name: string, other: number) => {
  const at = process.argv.indexOf(name);
  return at < 0 ? other : Number(process.argv[at + 1]);
};
const count = option("--count", wine ? 3 : 12);
let seed = option("--seed", 1);
const random = (limit: number) => {
  seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
  return Math.floor((seed / 2 ** 32) * limit);
};
const folder = workFolder("overflow");
const launch = (command: string[]) => run([...(wine ? [...wine.prefix, wine.loader] : []), ...command], "", { timeoutMs: 120_000 });
let checks = 0;
let failures = 0;
const fail = (message: string) => {
  failures++;
  console.log(message);
};

const wide = (n: number, start: string) => Array.from({ length: n }, (_, i) => `const v${i}: u64 = ${start} ^ ${i};`).join(" ");
// Em blocos, porque uma expressão tem um limite de níveis.
const sum = (n: number) => {
  let list = Array.from({ length: n }, (_, i) => `v${i}`);
  while (list.length > 1) list = Array.from({ length: Math.ceil(list.length / 30) }, (_, i) => `(${list.slice(i * 30, i * 30 + 30).join(" ^ ")})`);
  return list[0]!;
};

const cases = readFileSync(join(import.meta.dirname, "overflow.txt"), "utf8").split(/^=== /m).slice(1);
for (const text of cases) {
  const [, name, body, output] = text.match(/^(.*)\n([^]*?)(?:^--- (.*)\n)?$(?![^])/m)!;
  const marked = body!.replace(/WIDE\((\d+)\)/g, (_, n) => wide(Number(n), "n")).replace(/SUM\((\d+)\)/g, (_, n) => sum(Number(n)));
  for (let round = 0; round <= count; round++) {
    // main passa a chamar a si mesma por meio de uma função com um quadro sorteado.
    const slots = round === 0 ? 0 : 1 + random(520);
    const source = slots === 0 ? marked
      : `${marked.replace("export function main(): void uses io.out {", "function inner(): void uses io.out {")}
function before(n: u64): u64 uses io.out { ${wide(slots, "n")} inner(); return ${sum(slots)}; }
export function main(): void uses io.out { print(before(1)); }\n`;
    const places: string[] = [];
    const parts = source.split("§");
    for (let i = 1, before = parts[0]!; i < parts.length; before += parts[i++]) {
      places.push(`${before.split("\n").length}:${Buffer.byteLength(before.slice(before.lastIndexOf("\n") + 1)) + 1}`);
    }
    const file = join(folder, "case.ty");
    const binary = join(folder, `case${exe}`);
    writeFileSync(file, parts.join(""));
    const built = launch([compiler, "build", file, "-o", binary]);
    if (built.exit !== 0) {
      fail(`${name}: não compila: ${built.stderr}`);
      break;
    }
    const ways: [string, string[]][] = [["build", [binary]]];
    if (round < 2) ways.push(["run", [compiler, "run", file]]);
    for (const [how, command] of ways) {
      checks++;
      const result = launch(command);
      const found = result.stderr.match(/^defect D0007 stack_overflow at (.*):(\d+:\d+)\n$/);
      if (result.exit !== 101 || found === null || found[1] !== file || !places.includes(found[2]!) || !result.stdout.startsWith(output ?? "")) {
        fail(`${name} (${how}, ${slots}): código ${result.exit ?? result.failure}, ${JSON.stringify(result.stderr.slice(0, 200))}, esperado ${places.join(" ou ")}`);
      }
    }
  }
}

// Um endereço que não é da pilha seria um erro do compilador. Só uma função interna o faz.
{
  const file = join(folder, "wild.ty");
  writeFileSync(file, 'export function main(): void uses io.out { print("a"); print(#word(64)); }\n');
  const built = launch([compiler, "build", file, "-o", join(folder, `wild${exe}`), "--internal"]);
  const result = launch([join(folder, `wild${exe}`)]);
  checks++;
  if (built.exit !== 0 || result.failure === undefined || result.stderr.includes("defect")) fail(`acesso inválido: ${built.stderr}código ${result.exit}, ${result.stderr}`);
}

console.log(`${checks} conferências em ${cases.length} programas, ${failures} falhas`);
rmSync(folder, { recursive: true, force: true });
process.exit(failures === 0 ? 0 : 1);
