// Confere os módulos de std que falam com o sistema, com o programa std.ty: arquivos, tempo, sorteio e ambiente.
// Os que só calculam, path e parte de time, estão em programs-3.txt.
// Uso: node compiler/test/std.ts [--wine] [--work PASTA] [--partial]
// No Linux, também força a falhar cada chamada ao sistema, uma por vez, com o strace. Sem ele, ou no Windows, essa
// parte é declarada como não feita. Sem --partial, isso no Linux é uma falha.
import { chmodSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, unlinkSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { exe, root, windows, wine, workFolder } from "./system.ts";

const target = windows ? "windows-x64" : "linux-x64";
const compiler = join(root, process.platform === "win32" ? "build/windows-x64/types.exe" : "build/linux-x64/types");
const folder = workFolder("std");
const place = join(folder, "pasta"); // onde o programa trabalha
const program = join(folder, `std${exe}`);
const at = (name: string) => join(place, name);
let checks = 0;
let failures = 0;
function expect(name: string, actual: unknown, wanted: unknown) {
  checks++;
  const [a, b] = [JSON.stringify(actual), JSON.stringify(wanted)];
  if (a === b) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${b?.slice(0, 400)}\n  obtido:   ${a?.slice(0, 400)}`);
}
const holds = (name: string, value: boolean, shown: unknown) => expect(name, value || shown, true);

const built = run([compiler, "build", join(import.meta.dirname, "std.ty"), "-o", program, "--target", target, "--debug-alloc"]);
if (built.exit !== 0) throw new Error(`não compilou: ${built.stderr}`);

type Options = { before?: string[]; variables?: Record<string, string> };
function start(commands: string[], { before = [], variables = {} }: Options = {}) {
  const extra = Object.entries(variables).map(([name, value]) => `${name}=${value}`);
  const command = wine ? [...wine.prefix, "LC_ALL=C.UTF-8", ...extra, wine.loader, program, ...commands] : [...before, program, ...commands];
  return run(command, "", { timeoutMs: 120_000, cwd: place, env: variables });
}
// As linhas que o programa escreveu. Todo recurso e toda memória foram soltos.
function said(commands: string[], options?: Options): string[] {
  const { exit, failure, stdout, stderr } = start(commands, options);
  if (exit !== 0 || !/^alloc live=0 peak=\d+ count=\d+\n$/.test(stderr)) return [`${exit ?? failure}`, stdout, stderr];
  return stdout.split("\n").slice(0, -1);
}
const check = (name: string, command: string, wanted: string) => expect(`${name}: ${command.slice(0, 60)}`, said([command]), [wanted]);
const text = (name: string) => readFileSync(at(name), "utf8");
const lines = (count: number) => Array.from({ length: count }, (_, i) => `linha ${i}\n`).join("");
const fresh = () => {
  rmSync(place, { recursive: true, force: true });
  mkdirSync(place);
};
fresh();

// ---------------------------------------------------------------- escrever e ler

check("criar", "put::a é.txt::um\ndois", "ok");
expect("criado", text("a é.txt"), "um\ndois");
check("esvaziar o que existe", "put::a é.txt::x", "ok");
expect("esvaziado", text("a é.txt"), "x");
check("criar só se não existe", "new::a é.txt::y", "falhou: exists");
expect("não mudou", text("a é.txt"), "x");
check("criar um novo", "new::b::y", "ok");
check("continuar", "append::b::zz", "ok");
expect("continuado", text("b"), "yzz");
check("continuar cria", "append::c::1", "ok");
expect("criado ao continuar", text("c"), "1");
check("vazio", "put::vazio::", "ok");
expect("tamanho de um vazio", statSync(at("vazio")).size, 0);
check("ler um vazio", "get::vazio::5", "");
check("linhas de um vazio", "lines::vazio", "");
for (const count of [1, 5000, 20_000]) { // menos que o que cabe na memória, e várias vezes isso
  check("muitas linhas", `put::d::#${count}`, "ok");
  expect(`${count} linhas gravadas`, text("d") === lines(count), true);
  for (const limit of [7, 65_535, 65_536, 65_537, 4_000_000]) expect(`${count} linhas lidas de ${limit} em ${limit}`, said([`get::d::${limit}`]).join("\n"), lines(count).slice(0, -1) + "\n");
  expect(`${count} linhas, uma por vez`, said(["lines::d"]), [lines(count).slice(0, -1).replaceAll("\n", "|")]);
  check("aos poucos", `pieces::e::#${count}`, `${lines(count).length + 1}`);
  expect(`${count} linhas aos poucos`, text("e") === `${lines(count)}\n`, true);
}
for (const [content, wanted] of [["a\r\nb\n\nc", "a|b||c"], ["\n", ""], ["a\n", "a"], ["a\r", "a\r"], ["\r\n\r\n", "|"], ["a\rb\r\n", "a\rb"]] as const) {
  writeFileSync(at("linhas"), content);
  check(`fins de linha ${JSON.stringify(content)}`, "lines::linhas", wanted);
}
// O fim de linha cortado entre duas leituras do sistema.
for (const size of [65_534, 65_535, 65_536]) {
  writeFileSync(at("linhas"), `${"x".repeat(size)}\r\nfim`);
  check(`linha de ${size}`, "lines::linhas", `${"x".repeat(size)}|fim`);
}
writeFileSync(at("linhas"), "um\ndois três\nfim");
check("linha e bytes", "both::linhas", "um|doi|s três");
check("desistir do que não foi entregue", "giveup::f::abc", "0");
expect("limite zero", start(["zero::linhas"]).exit, 101);
holds("defeito no programa, não em std", /^defect D0008 invalid_argument at .*std\.ty:\d+:\d+\n/.test(start(["zero::linhas"]).stderr), start(["zero::linhas"]).stderr);

// ---------------------------------------------------------------- caminhos e motivos

check("ausente", "get::nada", "falhou: notFound");
check("pasta ausente", "put::nada/x::a", "falhou: notFound");
check("vazio", "get::", "falhou: invalidPath");
check("byte zero", "nul::a", "falhou: invalidPath em a\0a");
check("ler uma pasta", "get::.", "falhou: notFile");
check("escrever em uma pasta", "put::.::a", "falhou: notFile");
check("pasta onde há um arquivo", "make::b", "falhou: exists");
check("pastas", "make::p/q/r", "ok");
check("pastas de novo", "make::p/q/r/", "ok");
expect("três pastas", statSync(at("p/q/r")).isDirectory(), true);
check("apagar uma pasta cheia", "remove::p", "falhou: notEmpty");
check("apagar uma vazia", "remove::p/q/r", "ok");
check("apagar um ausente", "remove::p/q/r", "falhou: notFound");
check("listar um arquivo", "list::b", "falhou: notDirectory");
check("listar um ausente", "list::nada", "falhou: notFound");
check("listar uma vazia", "list::p/q", "");
for (const name of ["b", "B", "a", "é", "z", "_", "ab", ".oculto"].filter((name) => !windows || name !== "B")) writeFileSync(at(`p/q/${name}`), "");
check("listar em ordem de bytes", "list::p/q", windows ? ".oculto|_|a|ab|b|z|é" : ".oculto|B|_|a|ab|b|z|é");
for (let i = 0; i < 1500; i++) writeFileSync(at(`p/${"n".repeat(60)}${i}`), "");
expect("listar 1500", said(["list::p"])[0]!.split("|").length, 1501);
for (const name of ["maior", "nome"]) check("trocar o nome", `rename::p/${"n".repeat(60)}1::${name}`, name === "maior" ? "ok" : "falhou: notFound");
check("trocar o nome sobre outro", "rename::b::c", "ok");
expect("um só", [existsSync(at("b")), text("c")], [false, "yzz"]);
check("estado de um arquivo", "stat::c", `file 3 ${Math.floor(statSync(at("c")).mtimeMs)}`);
utimesSync(at("c"), 1_000_000_000.123, 1_000_000_000.123);
check("data de um arquivo", "stat::c", "file 3 1000000000123");
holds("estado de uma pasta", said(["stat::p"])[0]!.startsWith("directory 0 "), said(["stat::p"]));
check("estado de um ausente", "stat::nada", "null");
check("estado abaixo de um arquivo", "stat::c/x", "null");
check("caminho do sistema", "system::a\\b/c", windows ? "a/b/c" : "a\\b/c");

// ---------------------------------------------------------------- replaceText

const leftovers = () => readdirSync(place).filter((name) => name.startsWith(".types-"));
check("trocar um que não existe", "replace::novo::#5000", "ok");
expect("texto novo", text("novo"), lines(5000));
check("trocar um que existe", "replace::novo::fim", "ok");
expect("texto trocado", text("novo"), "fim");
check("trocar uma pasta", "replace::p::fim", "falhou: notFile");
check("trocar em uma pasta ausente", "replace::nada/x::fim", "falhou: notFound");
expect("nenhum temporário", leftovers(), []);
if (!windows) {
  chmodSync(at("novo"), 0o640);
  check("trocar um com permissões", "replace::novo::outro", "ok");
  expect("permissões do antigo", (statSync(at("novo")).mode & 0o7777).toString(8), "640");
  mkdirSync(at("atalhos"));
  symlinkSync("../novo", at("atalhos/um"));
  symlinkSync("um", at("atalhos/dois"));
  symlinkSync("volta", at("atalhos/volta"));
  symlinkSync("../p", at("atalhos/pasta"));
  symlinkSync("sumiu", at("atalhos/solto"));
  check("trocar por um atalho", "replace::atalhos/dois::pelo atalho", "ok");
  expect("o atalho continua", [lstatSync(at("atalhos/dois")).isSymbolicLink(), text("novo")], [true, "pelo atalho"]);
  check("trocar por um atalho solto", "replace::atalhos/solto::criado", "ok");
  expect("criado onde o atalho leva", text("atalhos/sumiu"), "criado");
  unlinkSync(at("atalhos/sumiu"));
  check("trocar por um atalho em círculo", "replace::atalhos/volta::x", "falhou: other");
  check("estado pelo atalho", "stat::atalhos/dois", `file 11 ${Math.floor(statSync(at("novo")).mtimeMs)}`);
  check("estado de um atalho solto", "stat::atalhos/solto", "null");
  check("apagar um atalho", "remove::atalhos/pasta", "ok");
  check("apagar um atalho solto", "remove::atalhos/solto", "ok");
  expect("o que estava lá continua", readdirSync(at("p")).length, 1500);
  check("ler um dispositivo", "get::/dev/zero", "falhou: notFile");
  check("disco cheio", "put::/dev/full::a", "falhou: full");
  check("disco cheio, muito texto", "put::/dev/full::#20000", "falhou: full");
  expect("tratar a falha de closeFile", said(["finish::/dev/full::a", "finish::/dev/null::a"]), ["false", "true"]);
  check("tentar de novo no disco cheio", "again::/dev/full::a", "3");
  check("gravar em um dispositivo", "put::/dev/null::#20000", "ok");
  check("sync em um dispositivo", "pieces::/dev/null::a", "0");
  run(["mkfifo", at("cano")]);
  check("ler um cano sem ninguém", "get::cano", "falhou: notFile");
  // Um limite do sistema no meio da gravação.
  expect("arquivo grande demais", said(["put::d::#20000", "replace::novo::#20000"], { before: ["/bin/sh", "-c", 'trap "" XFSZ; ulimit -f 100; exec "$0" "$@"'] }), ["falhou: full", "falhou: full"]);
  expect("o antigo continua inteiro", [text("novo"), leftovers()], ["pelo atalho", []]);
}

// ---------------------------------------------------------------- um arquivo por volta

const many = windows ? 20_000 : 1_000_000;
expect(`abrir ${many} arquivos, com poucos ao mesmo tempo`, said([`many::linhas::${many}`], windows ? {} : { before: ["/bin/sh", "-c", 'ulimit -n 5; exec "$0" "$@"'] }), [`${many * 10}`]);

// ---------------------------------------------------------------- tempo, sorteio e ambiente

const slept = Number(said(["sleep::50"])[0]);
holds("esperar 50 ms", slept >= 50_000 && slept < 1_000_000, slept);
holds("não esperar", Number(said(["sleep::0"])[0]) < 50_000, "demorou");
const [clock, here] = [Number(said(["now::"])[0]), Date.now()];
holds("hora", Math.abs(here - clock) < 10_000, [clock, here]);
expect("variáveis", said(["env::TYPES_A", "env::TYPES_B", "env::TYPES_C", "env::", "env::A=B"], { variables: { TYPES_A: "é 1", TYPES_B: "" } }), ["é 1", "", "null", "null", "null"]);
const drawn = said(["u64::", "u64::", "u64::"]);
holds("sorteios diferentes", new Set(drawn).size === 3, drawn);
expect("bytes sorteados", start(["bytes::0"]).stdout, "\n");
const counts = said(["below::7"])[0]!.split(" ").map(Number);
// 10.000 sorteios em 7 valores: o qui-quadrado passa de 38 uma vez em um milhão.
const spread = counts.reduce((sum, count) => sum + (count - 10_000 / 7) ** 2 / (10_000 / 7), 0);
holds("todos com a mesma chance", counts.length === 7 && spread < 38, counts);
expect("um só valor", said(["below::1"]), ["10000"]);
expect("nenhum valor", start(["below::0"]).exit, 101);

// ---------------------------------------------------------------- cada chamada ao sistema falha, uma por vez

const CALLS = ["open", "openat", "read", "write", "close", "fstat", "stat", "lstat", "fsync", "rename", "mkdir", "rmdir", "unlink", "readlink", "getdents64", "fchmod", "getrandom"];
const log = join(folder, "strace.txt");
const traced = (commands: string[], ...options: string[]) => start(commands, { before: ["strace", "-o", log, ...options] });
if (windows || run(["strace", "-V"], "").exit !== 0) {
  console.log("NÃO RODOU a falha de cada chamada ao sistema: precisa do strace, no Linux");
  if (!windows && !process.argv.includes("--partial")) failures++;
} else {
  let forced = 0;
  for (const command of ["put::x::#9000", "finish::x::a", "new::y::a", "append::x::a", "pieces::x::#3", "giveup::x::#9000", "again::x::a", "get::x::100000", "lines::x", "both::x", "many::x::3", "replace::x::#9000", "replace::y::a", "stat::x", "list::.", "make::m/n/o", "remove::x", "rename::x::y"]) {
    const prepare = () => {
      fresh();
      writeFileSync(at("x"), lines(9000));
    };
    prepare();
    traced([command]);
    const seen: Record<string, number> = {};
    const all = readFileSync(log, "utf8").split("\n");
    for (const line of all.slice(all.findIndex((line) => line.startsWith("execve(")) + 1)) {
      const call = line.match(/^(\w+)\(/)?.[1] ?? "";
      const count = seen[call] = (seen[call] ?? 0) + 1;
      if (!CALLS.includes(call) || /^write\([12],/.test(line)) continue;
      prepare();
      const result = traced([command], "-e", `inject=${call}:error=EIO:when=${count}`);
      forced++;
      const name = `${command}, ${call} número ${count}`;
      const opened: string[] = [];
      for (const step of readFileSync(log, "utf8").split("\n")) {
        const open = step.match(/^open(?:at)?\(.* = (\d+)$/)?.[1];
        if (open !== undefined) opened.push(open);
        const close = step.match(/^close\((\d+)\)/)?.[1];
        if (close !== undefined) opened.includes(close) ? opened.splice(opened.indexOf(close), 1) : opened.push(`${close} fechado de novo`);
      }
      expect(`${name}: arquivos abertos no fim`, opened, []);
      if (call === "getrandom") {
        holds(`${name}: sem sorteio, não continua`, result.exit !== 0, result);
        continue;
      }
      expect(`${name}: fim`, [result.exit, /^alloc live=0 /.test(result.stderr) || result.stderr], [0, true]);
      // fchmod e o resto dizem a falha; giveup e again a contam, e free fecha sem dizer nada.
      const quiet = (command.startsWith("giveup") || command.startsWith("many") || command.startsWith("get") || command.startsWith("lines") || command.startsWith("both")) && call === "close";
      const counted = command.startsWith("again") ? (call === "write" ? "1\n" : "0\n") : command.startsWith("finish") && "false\n";
      if (!quiet && !(command.startsWith("list") && call === "close") && !(call === "readlink")) expect(`${name}: dito`, result.stdout.replace(/ em m(\/n)?\n/, "\n"), counted && call !== "open" ? counted : "falhou: other\n");
      if (command.startsWith("replace") && call !== "unlink") {
        expect(`${name}: temporários`, leftovers(), []);
        if (result.stdout !== "ok\n") expect(`${name}: o antigo`, existsSync(at("x")) && text("x") === lines(9000), true);
      }
    }
  }
  console.log(`${forced} falhas forçadas`);
}

if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${checks} verificações, ${failures} falhas`);
process.exitCode = failures === 0 ? 0 : 1;
