// Entradas corrompidas: estraga programas válidos e exige que o compilador recuse ou aceite,
// sem nunca travar nem cair. Nos programas de Types-0, a semente precisa recusar pelo
// mesmo motivo, na mesma posição, com a mensagem dela. A exceção é o que ela recusa por sintaxe (T0102) e as palavras que Types-1 reservou: a
// comparação é dispensada, e o teste mostra quantas foram. Os programas de Types-1 não têm com que
// comparar, nem os de Types-2: os que ainda forem aceitos rodam, com e sem uma coleta em cada alocação, e precisam
// terminar bem e dar a mesma saída.
// Uso: node compiler/test/mutate.ts [--seed N] [--count N]
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { FUNCTIONS, PLACED, commonOf, covering, uncovered } from "./covered.ts";
import { applyFix, reportsOf } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "4500" } },
});
const root = resolve(import.meta.dirname, "../..");
const compiler = join(root, "build/linux-x64/types");
const seedCompiler = join(root, "build/seed/types0");
const folder = mkdtempSync(join(tmpdir(), "types-mutate-"));
const cases = (name: string) => readFileSync(join(import.meta.dirname, name), "latin1").split(/^=== .*\n/m).slice(1).map((text) => {
  const clean = text.replace(/^--- .*\n/gm, "").replace("\xc2\xa7", "").replace("#nomain\n", "");
  return clean.includes("function main") ? clean : `${clean}export function main(): void { }\n`;
});
const programs = readdirSync(join(root, "tests/programs")).map((name) => readFileSync(join(root, "tests/programs", name, "main.ty"), "latin1"));
const old = (text: string) => {
  writeFileSync(join(folder, "source.ty"), text, "latin1");
  return spawnSync(seedCompiler, ["check", join(folder, "source.ty")]).status === 0;
};
const sources = [...programs.filter(old), ...cases("rejected.txt")]; // de Types-0
const sources1 = [...programs.filter((text) => !old(text)), ...cases("rejected-1.txt")];
for (const text of cases("programs-1.txt")) sources1.push(text.replace(/^--- [^]*/m, ""));
const sources2 = cases("rejected-2.txt");
for (const text of cases("programs-2.txt")) sources2.push(text.replace(/^--- [^]*/m, ""));
const split = (list: string[]) => list.join(" ").match(/[A-Za-z_]\w*|\d[\w.]*|"[^"\n]*"|[^\s\w]+/g)!;
const words = split(sources);
const words1 = [...words, ...split(sources1)];
const words2 = [...words1, ...split(sources2)];

const sort = (word: string) => (/^[A-Za-z_]/.test(word) ? "nome" : /^\d/.test(word) ? "número" : word.length === 1 ? "sinal" : "sinais");

let state = Number(options.seed);
const below = (n: number) => {
  // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
};
// Se o código usa uma das palavras que Types-1 reservou, sem contar textos e comentários.
function reserved(text: string): boolean {
  const code = text.replace(/"(?:\\.|[^"\\\n])*"?|\/\/.*|\/\*[^]*?(?:\*\/|$)/g, " ");
  return /\b(interface|null|default)\b/.test(code);
}
// Um programa estragado pode não terminar ou guardar cada vez mais: há limites de tempo e memória.
// Devolve o que há de errado.
function execute(): string {
  const outcomes = ["0", "1"].map((stress) => {
    const env = { TYPES_GC_STRESS: stress, TYPES_HEAP_LIMIT: "50000000" };
    return spawnSync(join(folder, "case"), [], { cwd: folder, env, input: "um\ndois 3\n", timeout: 2000, maxBuffer: 1 << 26 });
  });
  ran++;
  // Terminar sem ler a entrada dá EPIPE, que não é problema do programa.
  if (outcomes.some((o) => /ETIMEDOUT|ENOBUFS/.test(String((o.error as NodeJS.ErrnoException | undefined)?.code)))) {
    slow++;
    return "";
  }
  const [plain, stressed] = outcomes.map((o) => ({ status: o.status, signal: o.signal, stdout: o.stdout.toString("latin1"), stderr: o.stderr.toString("latin1") }));
  if (plain!.signal || stressed!.signal) return `sinal ${plain!.signal ?? stressed!.signal}`;
  if (plain!.status === 105 || stressed!.status === 105) return ""; // o limite conta o lixo de modo diferente
  if (JSON.stringify(plain) !== JSON.stringify(stressed)) return `${JSON.stringify(plain)} e, coletando sempre, ${JSON.stringify(stressed)}`;
  const good = plain!.status === 101 ? /^defect D\d{4} / : /alloc live=0 peak=\d+ count=\d+\n$/;
  return good.test(plain!.stderr) ? "" : `saída de erro ${plain!.stderr}`;
}
// Posição, código e nome do erro. O texto da mensagem é próprio de cada compilador. A semente só acusa
// o primeiro, que precisa estar entre os do outro.
const isSame = (found: string, wanted: string) => found === wanted || found.split("\n").some((line) => reason(line) === reason(wanted));
const reason = (text: string) => text.match(/^.*?:\d+:\d+: T\d{4} \w+/)?.[0] ?? text;
const seen: Record<string, number> = {};
let failures = 0;
const excused = { T0102: 0, "palavra reservada": 0 };
let ran = 0;
let renamed = 0; // entradas com uma função usada como valor
let slow = 0;
let compared = 0; // operadores de textos trocados
let printed = 0; // `print` de f64 trocados
let named = 0; // nomes de funções predefinidas trocados
let changed = 0; // funções predefinidas que o programa muda sem declarar, trocadas
let labels = 0; // palavras com lugar próprio trocadas em funções raw
let updated = 0; // `for` sem mudança, que ganhou uma
let generic = 0; // comparações que parecem uma chamada genérica
// Onde começa a linha e a coluna de um erro.
function placeOf(text: string, [, line, column]: RegExpExecArray): number {
  return text.split("\n").slice(0, Number(line) - 1).reduce((sum, part) => sum + part.length + 1, 0) + Number(column) - 1;
}
let fixes = 0;
// Sugestões que não foram aplicadas, por código. mistakes.ts aplica uma de cada código e executa o
// programa que resulta: aqui, um código que não esteja lá é uma falha.
const left: Record<string, number> = {};
const suggested = new Set(["mistakes.txt", "mistakes-std.txt"].flatMap((name) => [...readFileSync(join(import.meta.dirname, name), "utf8").matchAll(/^=== (T\d{4}) review /gm)]).map((found) => found[1]));
let tried = 0; // na quinta falha, o teste para
for (let i = 0; i < Number(options.count) && failures < 5; i++, tried++) {
  const isOld = i % 3 === 0;
  const [from, some] = isOld ? [sources, words] : i % 3 === 1 ? [sources1, words1] : [sources2, words2];
  let text = from[below(from.length)]!;
  if (i % 6 === 0) text = covering(text, FUNCTIONS, below);
  for (let n = below(3) ? 1 : 1 + below(4); n > 0; n--) {
    const at = below(text.length + 1);
    const size = below(below(4) === 0 ? 200 : 6);
    const kind = below(10) ? 3 + below(2) : below(3);
    if (kind === 0) text = text.slice(0, at) + text.slice(at + size);
    else if (kind === 1) text = text.slice(0, at) + String.fromCharCode(below(256)) + text.slice(at + 1);
    else if (kind === 2) text = text.slice(0, at) + text.slice(at, at + size) + text.slice(at);
    else {
      // troca uma palavra inteira, o que passa do analisador léxico
      const found = [...text.matchAll(/[A-Za-z_]\w*|\d[\w.]*|[^\s\w]+/g)];
      if (!found.length) continue;
      const target = found[below(found.length)]!;
      let word = some[below(some.length)]!;
      // Nos de Types-2, por uma do mesmo tipo, para passar mais vezes também da análise sintática.
      if (from === sources2 && kind === 3) while (sort(word) !== sort(target[0])) word = some[below(some.length)]!;
      text = text.slice(0, target.index) + word + text.slice(target.index + (kind === 3 ? target[0].length : 0));
    }
  }
  // As funções e os erros que Types-1 já traz prontos são nomes desconhecidos para a semente: aqui
  // viram um nome que nenhum dos dois conhece, e a resposta continua tendo de ser a mesma.
  if (isOld) text = text.replace(/(?<![\w.])(args|readAll|readLine|readText|writeText|textOf|parse|checked|Math|Array|Overflow|DivisionByZero|OutOfRange)\b/g, "unknown$1");
  // Um texto de um byte vale como u8 desde Types-1, e a semente o recusa: aqui passa a ter dois.
  if (isOld) text = text.replace(/"([^"\\\n]|\\[^\n])"/g, '"$1$1"');
  // Uma função sem chamada é um valor desde Types-2, e a semente a recusa: também vira um nome que
  // nenhum dos dois conhece. As chamadas ficam como estão. rejected-2.txt confere essas recusas.
  if (isOld) {
    const before = text;
    for (const [, name] of before.matchAll(/\bfunction\s+([A-Za-z_]\w*)/g)) text = text.replace(new RegExp(`(?<!\\bfunction\\s+)(?<![\\w.])${name}\\b(?!\\s*\\()`, "g"), "unknown$&");
    if (text !== before) renamed++;
  }
  const file = join(folder, "case.ty");
  writeFileSync(file, text, "latin1");
  // `a<b>(c)` é uma chamada genérica desde Types-2, com um erro próprio se `a` não é uma. O `<` vira
  // `-`, e a resposta também precisa ser a mesma. rejected-2.txt confere esse erro.
  while (isOld) {
    const found = /:(\d+):(\d+): T0302 type_mismatch: .* is not a generic function, so it takes no types/.exec(spawnSync(compiler, ["check", file], { encoding: "latin1", timeout: 5000 }).stderr);
    const at = found ? text.indexOf("<", placeOf(text, found)) : -1;
    if (at < 0) break;
    text = `${text.slice(0, at)}-${text.slice(at + 1)}`;
    writeFileSync(file, text, "latin1");
    generic++;
  }
  // Textos se comparam e se juntam desde Types-1, e a semente recusa o operador. Ele vira `-`, que
  // nenhum dos dois aceita em textos, e a resposta continua tendo de ser a mesma.
  while (isOld) {
    const found = /:(\d+):(\d+): T0302 type_mismatch: operator not defined, found string/.exec(spawnSync(seedCompiler, ["check", file], { encoding: "utf8", timeout: 5000 }).stderr);
    const at = found ? placeOf(text, found) : 0;
    const operator = /^(?:[=!]==|[<>]=?(?![<>=])|\+=?)/.exec(text.slice(at))?.[0];
    if (!found || !operator) break;
    text = text.slice(0, at) + (operator === "+=" ? "-=" : "-") + text.slice(at + operator.length);
    writeFileSync(file, text, "latin1");
    compared++;
  }
  // Desde a 0.3.1, o nome de uma função predefinida pode ser do programa. Onde é, um nome comum toma o lugar
  // dele, e a resposta continua tendo de ser a mesma. Sem a troca, o programa só pode ser aceito se também é com ela.
  // Volta a cada correção aplicada: o erro que ela tira podia esconder da semente a declaração.
  let covered = ""; // o que foi aceito só antes da troca
  const uncover = () => {
    // `print` recebe f64 desde Types-1, e a semente o recusa no começo do argumento. Só essa chamada passa a
    // ser de um nome que nenhum dos dois conhece, e a resposta continua tendo de ser a mesma.
    // rejected-1.txt confere o uso errado de um `print` de f64.
    while (isOld) {
      const found = /:(\d+):(\d+): T0302 type_mismatch: found f64\n/.exec(spawnSync(seedCompiler, ["check", file], { encoding: "utf8", timeout: 5000 }).stderr);
      const at = found ? placeOf(text, found) : 0;
      const call = /(?<![\w.])print\s*\(\s*$/.exec(text.slice(0, at));
      if (!found || !call) break;
      text = `${text.slice(0, call.index)}unknown${text.slice(call.index)}`;
      writeFileSync(file, text, "latin1");
      printed++;
    }
    // Desde Types-3 o `for` pede a mudança, e a semente aceita sem ela: ele ganha uma chamada que nenhum dos dois
    // conhece, e a resposta continua tendo de ser a mesma. rejected-3.txt confere essa recusa.
    while (isOld) {
      const found = /:(\d+):(\d+): T0102 syntax_error: this `for` has no update/.exec(spawnSync(compiler, ["check", file], { encoding: "latin1", timeout: 5000 }).stderr);
      if (!found) break;
      const at = placeOf(text, found);
      text = `${text.slice(0, at)}unknown()${text.slice(at)}`;
      writeFileSync(file, text, "latin1");
      updated++;
    }
    let labelled: string | null = null; // o texto antes da primeira troca de um rótulo
    while (isOld) {
      const { stderr } = spawnSync(seedCompiler, ["check", file], { encoding: "utf8", timeout: 5000 });
      // Em uma função raw, também raw, own, ref, throws e uses podem ser rótulos, e a semente os recusa: um por vez.
      const label = /:(\d+):(\d+): T0701 invalid_raw: (\w+)\n/.exec(stderr);
      if (label && PLACED.includes(label[3]!)) {
        labelled ??= text;
        const at = placeOf(text, label);
        text = text.slice(0, at) + commonOf(label[3]!) + text.slice(at + label[3]!.length);
        writeFileSync(file, text, "latin1");
        labels++;
        continue;
      }
      const word = /: T0202 duplicate_name: (\w+)\n/.exec(stderr)?.[1];
      const next = word && FUNCTIONS.includes(word) ? uncovered(text, word, true) : text;
      if (next === text) break;
      const [before, after] = [text, next].map((one) => {
        writeFileSync(file, one, "latin1");
        return spawnSync(compiler, ["check", file], { encoding: "latin1", timeout: 5000 });
      });
      if (before!.status === 0 && after!.status !== 0) covered = `aceito só com ${word}: ${after!.stderr}`;
      text = next;
      named++;
    }
    // Se o programa muda uma função predefinida que não declara, como em `free++`, o compilador diz só isso sobre o nome,
    // e a semente acusa o primeiro uso dele como valor. Fora das chamadas, ele vira um nome que nenhum dos dois conhece, e
    // a resposta continua tendo de ser a mesma.
    while (isOld) {
      const word = /: T0302 type_mismatch: (\w+)\n/.exec(spawnSync(seedCompiler, ["check", file], { encoding: "utf8", timeout: 5000 }).stderr)?.[1];
      if (!word || !FUNCTIONS.includes(word)) break;
      if (!spawnSync(compiler, ["check", file], { encoding: "latin1", timeout: 5000 }).stderr.includes(`: T0201 unknown_name: \`${word}\` is not declared`)) break;
      text = text.replace(new RegExp(`(?<![\\w.])${word}\\b(?!\\s*\\()`, "g"), "unknown$&");
      writeFileSync(file, text, "latin1");
      changed++;
    }
    if (labelled !== null) {
      const [before, after] = [labelled, text].map((one) => {
        writeFileSync(file, one, "latin1");
        return spawnSync(compiler, ["check", file], { encoding: "latin1", timeout: 5000 });
      });
      if (before!.status === 0 && after!.status !== 0) covered = `aceito só com o nome do rótulo: ${after!.stderr}`;
    }
  };
  uncover();
  // A semente não confere a marca ref na chamada: a comparação é depois de aplicar as correções. As
  // outras sugestões ficam de fora, porque podem trazer um nome que a semente não conhece, como `args`, menos a do `for`
  // sem atualização, que a semente ainda aceita: ela só vira `while`.
  for (let n = 0; n < 100; n++) {
    const { status, stdout } = spawnSync(compiler, ["check", file, "--json"], { encoding: "utf8", timeout: 5000 });
    const reports = status === 1 ? reportsOf(stdout) : [];
    const fix = reports.find((one) => one.fix && (!one.fix.review || one.code === "T0417" || one.message.startsWith("this `for` has no update")))?.fix;
    if (!fix) {
      for (const { code } of reports.filter((one) => one.fix)) {
        left[code] = (left[code] ?? 0) + 1;
        if (!suggested.has(code)) {
          failures++;
          console.log(`FALHOU mistakes.txt e mistakes-std.txt não têm uma sugestão de ${code}\n${text}`);
        }
      }
      break;
    }
    fixes++;
    text = applyFix(Buffer.from(text, "latin1"), fix, file).toString("latin1");
    writeFileSync(file, text, "latin1");
    uncover();
  }
  const result = spawnSync(compiler, ["build", file, "-o", join(folder, "case"), ...(isOld ? [] : ["--debug-alloc"])], { encoding: "utf8", timeout: 5000 });
  const wanted = spawnSync(seedCompiler, ["check", file], { encoding: "utf8", timeout: 5000 });
  const code = result.status === 1 ? result.stderr.match(/T\d{4}/)?.[0] : result.status;
  seen[String(code)] = (seen[String(code)] ?? 0) + 1;
  const excuse = !isOld ? null : wanted.stderr.includes(": T0102 ") ? "T0102" : reserved(text) ? "palavra reservada" : null;
  if (excuse && (result.status !== wanted.status || !isSame(result.stderr, wanted.stderr))) excused[excuse]++;
  let broken = covered;
  if (!isOld && result.status === 0) broken = execute();
  if (broken || result.signal || ![0, 1, 3].includes(result.status!) || code === undefined || (isOld && !excuse && (result.status !== wanted.status || !isSame(result.stderr, wanted.stderr)))) {
    failures++;
    const kept = join(tmpdir(), `types-mutate-${options.seed}-${i}.ty`);
    writeFileSync(kept, text, "latin1");
    console.log(`FALHOU ${kept}: ${broken} ${result.signal ?? result.status} ${result.stderr.slice(0, 200)}; semente: ${wanted.signal ?? wanted.status} ${wanted.stderr.slice(0, 200)}`);
  }
}
rmSync(folder, { recursive: true });
console.log(`${tried} entradas, ${failures} falhas, ${fixes} correções aplicadas, sugestões deixadas de fora: ${JSON.stringify(left)}, respostas diferentes da semente dispensadas: ${JSON.stringify(excused)}, ${renamed} com função usada como valor trocada, ${compared} operadores de textos, ${named} nomes de funções predefinidas, ${changed} mudadas sem declarar, ${labels} rótulos, ${generic} chamadas genéricas, ${updated} \`for\` sem mudança e ${printed} \`print\` de f64 trocados, ${ran} programas executados, ${slow} sem fim: ${JSON.stringify(seen)}`);
process.exit(failures ? 1 : 0);
