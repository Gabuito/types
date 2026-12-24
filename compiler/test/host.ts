// Confere argumentos, arquivos, saída de erro e execução de outro programa com host.ty, e as
// funções de Types-1 que fazem o mesmo com textos, com texts.ty.
// Uso: node compiler/test/host.ts [--wine] [--work PASTA] [--partial]
// Uma verificação que o sistema não permite fazer conta como falha, a não ser com --partial.
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { exe, root, windows, wine, workFolder } from "./system.ts";

const target = windows ? "windows-x64" : "linux-x64";
const compiler = join(root, process.platform === "win32" ? "build/windows-x64/types0.exe" : "build/linux-x64/types0");
const folder = workFolder("host");
const at = (name: string) => join(folder, name);
let checks = 0;
let failures = 0;
let skipped = 0;
function expect(name: string, actual: unknown, wanted: unknown) {
  checks++;
  const [a, b] = [JSON.stringify(actual), JSON.stringify(wanted)];
  if (a === b) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${b?.slice(0, 400)}\n  obtido:   ${a?.slice(0, 400)}`);
}
function skip(name: string, reason: string) {
  skipped++;
  console.log(`NÃO RODOU ${name}: ${reason}`);
}
function build(name: string, text: string, ...options: string[]) {
  writeFileSync(at(`${name}.ty`), text);
  const built = run([compiler, "build", at(`${name}.ty`), "-o", at(name + exe), "--target", target, ...options]);
  if (built.exit !== 0) throw new Error(`não compilou: ${built.stderr}`);
  return at(name + exe);
}
const program = build("host", readFileSync(join(import.meta.dirname, "host.ty"), "utf8"));
const host = (args: string[], stdin = "", variables: Record<string, string> = {}) => start(program, args, stdin, variables);
function start(program: string, args: string[], stdin: string, variables: Record<string, string>) {
  const extra = Object.entries(variables).map(([name, value]) => `${name}=${value}`);
  const command = wine ? [...wine.prefix, "LC_ALL=C.UTF-8", ...extra, wine.loader, program, ...args] : [program, ...args];
  const { exit, failure, stdout, stderr } = run(command, stdin, { timeoutMs: 60_000, env: variables });
  return [exit ?? failure, stdout, stderr];
}

expect("sem argumentos", host([]), [0, "nenhum\n", ""]);
for (const args of [["a"], ["a", ""], ["a", "", "b"], ["a", "com espaço", "\taba"], ["a", 'as"pas', '"'], ["a", "fim\\", "\\\\"], ["a", '\\"', '\\\\"x y\\\\'], ["a", "é", "日本", "𝄞"], ["a", "x".repeat(20_000)]]) {
  expect(`argumentos ${JSON.stringify(args).slice(0, 60)}`, host(args), [0, `${args.map((arg) => `${arg}\0`).join("")}M`, ""]);
}
expect("saídas", host(["e"]), [104, "um\ntrês\n", "dois\n\0quatro"]);
expect("byte zero no caminho", host(["z"]), [0, "leitura\ngravação\n", ""]);

// Todos os bytes, em um tamanho que passa de uma leitura do sistema.
const data = Buffer.from(Array.from({ length: 300_001 }, (_, i) => (i * 7 + (i >> 8)) & 255));
writeFileSync(at("dados é"), data);
writeFileSync(at("vazio"), "");
expect("copiar", host(["c", at("dados é"), at("cópia")]), [0, "300001\n", ""]);
expect("cópia igual", readFileSync(at("cópia")).equals(data), true);
expect("copiar vazio", host(["c", at("vazio"), at("cópia")]), [0, "0\n", ""]);
expect("cópia trunca", readFileSync(at("cópia")).length, 0);
expect("leitura parcial", host(["p", at("host.ty")]), [0, `${statSync(at("host.ty")).size}\n// `, ""]);
expect("arquivo ausente", host(["p", at("nada")]), [2, "", ""]);
expect("ler pasta", host(["p", folder]), [2, "", ""]);
expect("caminho vazio", host(["p", ""]), [2, "", ""]);
expect("caminho longo demais", host(["p", `/${"x".repeat(30_000)}`]), [2, "", ""]);
expect("gravar caminho vazio", host(["w", ""]), [3, "", ""]);
expect("gravar em pasta", host(["w", folder]), [3, "", ""]);
expect("gravar em pasta ausente", host(["w", join(folder, "nada", "x")]), [3, "", ""]);
expect("gravar texto", host(["w", at("texto")]), [0, "", ""]);
expect("texto gravado", readFileSync(at("texto"), "utf8"), "novo");
if (!windows) {
  expect("ler dispositivo", host(["p", "/dev/zero"]), [2, "", ""]);
  expect("gravar em disco cheio", host(["w", "/dev/full"]), [3, "", ""]);
  // Um disco do Windows montado no WSL pode mostrar todo arquivo como executável.
  writeFileSync(at("sonda"), "", { mode: 0o644 });
  if (statSync(at("sonda")).mode & 0o111) {
    skip("permissão de execução", "neste disco, um arquivo comum criado pelo Node já nasce executável");
  } else {
    host(["x", program, at("executável")]);
    host(["c", program, at("comum")]);
    expect("permissão de execução", [statSync(at("executável")).mode & 0o111, statSync(at("comum")).mode & 0o111], [0o111 & ~process.umask(), 0]);
  }
}

// O programa executado herda entrada, saídas e ambiente, e o código dele é o do processo.
const child = build("filho", `export function main(): 0 | 7 | 9 uses io.in, io.out, io.err, os.args {
  try {
    const b: own u8[] = try alloc<u8>(4);
    if (readArguments(ref b) !== 0) { return 9; }
    print(try readInput(ref b)); writeOutput(b); writeError("filho");
  } catch (e) { switch (e.kind) { case "OutOfMemory": return 9; case "ReadFailed": return 9; } }
  return 7;
}`);
const size = statSync(child).size;
expect("executar", host(["r", child], "oi!\n"), [7, `${size}\nantes 4\noi!\n`, "filho"]);
const broken = build("defeito", "export function main(): void { const a: u64 = 0; f(a); }\nfunction f(a: u64): void { const b: u64 = 1 / a; }");
expect("executar defeito", host(["r", broken]), [101, `${statSync(broken).size}\nantes `, `defect D0003 division_by_zero at ${at("defeito.ty")}:2:45\n`]);
expect("executar o que não é programa", host(["r", at("texto")]), [4, "4\nantes ", ""]);
expect("executar vazio", host(["r", at("vazio")]), [4, "0\nantes ", ""]);
if (windows) {
  let temporary = at("temporários");
  mkdirSync(temporary);
  let inside: Record<string, string> = { TMP: temporary, TEMP: temporary };
  if (wine) { // o Wine ignora TMP do Linux: a pasta é a do registro dele
    const shown = run([...wine.prefix, wine.loader, "cmd", "/c", "echo %TMP%"]).stdout.trim();
    const home = wine.prefix.find((item) => item.startsWith("WINEPREFIX="))!.slice("WINEPREFIX=".length);
    temporary = join(home, "drive_c", ...shown.split("\\").slice(1));
    inside = {};
  }
  const leftovers = () => readdirSync(temporary).filter((name) => /^typ.*\.tmp$/i.test(name));
  expect("executar com pasta temporária própria", host(["r", child], "oi!\n", inside)[0], 7);
  expect("defeito com pasta temporária própria", host(["r", broken], "", inside)[0], 101);
  expect("arquivos temporários apagados", leftovers(), []);

  // A pasta temporária só muda se o programa passou por um arquivo.
  const viaFile = (name: string) => {
    const before = statSync(temporary).mtimeMs;
    const result = host(["r", name], "oi!\n", inside);
    return [statSync(temporary).mtimeMs !== before, result] as const;
  };
  const answer = [7, `${size}\nantes 4\noi!\n`, "filho"];
  expect("programa deste compilador, sem arquivo", viaFile(child), [false, answer]);
  expect("defeito, sem arquivo", [viaFile(broken)[0], viaFile(broken)[1][0]], [false, 101]);
  // Qualquer outra imagem passa: sem a marca, com o texto de outro tamanho, com main fora do texto.
  const image = readFileSync(child);
  const change = (name: string, at32: number, value: number) => {
    const changed = Buffer.from(image);
    changed.writeUInt32LE(value, at32);
    writeFileSync(at(name), changed);
    return at(name);
  };
  const unmarked = change("sem marca.exe", 8, 0);
  expect("sem marca, pelo arquivo", viaFile(unmarked), [true, answer]);
  expect("outra importação, pelo arquivo", viaFile(change("importação.exe", 0x200 + 0x7fc, 1)), [true, answer]);
  const wrongSize = viaFile(change("tamanho.exe", 0x180, 0x7ffffe00));
  expect("tamanho errado", [wrongSize[0], wrongSize[1][0]], [true, 4]);
  expect("main fora do texto, pelo arquivo", viaFile(change("main.exe", 0x200 + 0x800, 0x7fffffff))[0], true);
  expect("nada fica na pasta temporária", leftovers(), []);
}

// Textos: cada verificação roda também com uma coleta em cada alocação.
const texts = build("texts", readFileSync(join(import.meta.dirname, "texts.ty"), "utf8"), "--debug-alloc");
function text(name: string, args: string[], stdin: string, exit: number, stdout: string) {
  for (const stress of stdin.length + stdout.length < 10_000 ? ["0", "1"] : ["0"]) {
    const [code, output, errors] = start(texts, args, stdin, { TYPES_GC_STRESS: stress });
    expect(`${name}, coleta ${stress}`, [code, output, String(errors).replace(/peak=\d+ count=\d+/, "")], [exit, stdout, "alloc live=0 \n"]);
  }
}
text("args vazio", [], "", 0, "nenhum\n");
for (const args of [["args"], ["args", ""], ["args", "", "é 日本 𝄞", 'as"pas\\', "x".repeat(3000)]]) text(`args ${args.length}`, args, "", 0, `${args.join("|")}\n`);
text("args grandes", ["args", "y".repeat(20_000)], "", 0, `args|${"y".repeat(20_000)}\n`);
text("readLine", ["linhas"], "um\n\ndois\r\n\r\ntrês\rx\nfim", 0, "2:um\n0:\n4:dois\n0:\n7:três\rx\n3:fim\nfim\nfim\n");
text("readLine com LF no fim", ["linhas"], "a\n", 0, "1:a\nfim\nfim\n");
text("readLine sem entrada", ["linhas"], "", 0, "fim\nfim\n");
text("readLine só com CR", ["linhas"], "\r", 0, "1:\r\nfim\nfim\n");
const lengths = [4095, 4096, 65_535, 65_536, 65_537, 0, 1, 300_000];
text("readLine longa", ["linhas"], lengths.map((n) => "z".repeat(n)).join("\r\n"), 0, `${lengths.map((n) => `${n}:${"z".repeat(Math.min(n, 20))}\n`).join("")}fim\nfim\n`);
text("readAll", ["tudo"], "é\r\nb", 0, "5:é\r\nb\n0:\n");
text("readAll longo", ["tudo"], "w".repeat(1_000_001), 0, `1000001:${"w".repeat(20)}\n0:\n`);
text("leituras misturadas", ["misto"], "linha\nabcresto\ntudo\nmais", 0, "5:linha\n3\nabc\n5:resto\n9:tudo\nmais\nfim\n");
text("readText vazio", ["ler", at("vazio")], "", 0, "0:\n");
text("readText ausente", ["ler", at("nada")], "", 2, "");
text("readText de pasta", ["ler", folder], "", 2, "");
text("readText sem caminho", ["ler", ""], "", 2, "");
text("writeText", ["copiar", at("dados é"), at("cópia de texto é")], "", 0, "");
expect("writeText igual", readFileSync(at("cópia de texto é")).equals(data), true);
text("writeText trunca", ["copiar", at("vazio"), at("cópia de texto é")], "", 0, "");
expect("writeText vazio", statSync(at("cópia de texto é")).size, 0);
text("writeText em pasta ausente", ["copiar", at("vazio"), join(folder, "nada", "x")], "", 3, "");
if (!windows) {
  text("readText de dispositivo", ["ler", "/dev/zero"], "", 2, "");
  text("writeText em disco cheio", ["copiar", at("dados é"), "/dev/full"], "", 3, "");
  text("writeText sem execução", ["copiar", texts, at("cópia do programa")], "", 0, "");
  expect("writeText e a permissão de execução", statSync(at("cópia do programa")).mode & 0o111, 0);
}

rmSync(folder, { recursive: true });
console.log(`${checks} verificações, ${failures} falhas${skipped ? `, ${skipped} não rodaram` : ""}`);
process.exit(failures || (skipped && !process.argv.includes("--partial")) ? 1 : 0);
