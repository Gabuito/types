// Confere argumentos, arquivos, falhas de saída, saída de erro e execução de outro programa com
// host.ty, e as funções de Types-1 que fazem o mesmo com textos, com texts.ty.
// Uso: node compiler/test/host.ts [--wine] [--work PASTA] [--partial]
// Uma verificação que o sistema não permite fazer conta como falha, a não ser com --partial.
import { spawn } from "node:child_process";
import { closeSync, constants, mkdirSync, openSync, readdirSync, readFileSync, readSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { checksum } from "./image.ts";
import { exe, root, windows, wine, workFolder } from "./system.ts";

const target = windows ? "windows-x64" : "linux-x64";
const compiler = join(root, process.platform === "win32" ? "build/windows-x64/types.exe" : "build/linux-x64/types");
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
// Um disco do Windows montado no WSL pode mostrar todo arquivo como executável.
writeFileSync(at("sonda"), "", { mode: 0o644 });
const allExecutable = !windows && (statSync(at("sonda")).mode & 0o111) !== 0;
const noPermission = "neste disco, um arquivo comum criado pelo Node já nasce executável";
if (!windows) {
  expect("ler dispositivo", host(["p", "/dev/zero"]), [2, "", ""]);
  expect("gravar em disco cheio", host(["w", "/dev/full"]), [3, "", ""]);
  if (allExecutable) {
    skip("permissão de execução", noPermission);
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
  } catch (e) { switch (e.kind) { case "OutOfMemory": return 9; case "ReadFailed": return 9; case "InputTooLong": return 9; } }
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
  // O processo novo só recebe por memória uma imagem igual à que este compilador faria, também nas
  // importações e nas permissões. Qualquer outra passa pelo arquivo, e o sistema decide. A soma do
  // cabeçalho é refeita, para que não seja ela que denuncia a mudança.
  const image = readFileSync(child);
  const constants = 0x400; // onde .idata começa no arquivo
  const layout = readFileSync(join(root, "compiler/runtime/layout.inc"), "utf8");
  const value = (name: string) => Number(layout.match(new RegExp(`^%define ${name}\\s+(0x[0-9a-f]+|\\d+)`, "m"))![1]);
  const [mark, main, imports, movingAt] = ["C_MARK", "C_MAIN", "C_IMPORTS", "C_MOVING"].map((name) => constants + value(name)) as [number, number, number, number];
  const outside = value("I_COUNT"); // o primeiro número que não é de nenhuma função
  const section = (i: number) => 0x188 + i * 40;
  const change = (name: string, edit: (changed: Buffer) => Buffer | void, sum = true, from = image) => {
    let changed: Buffer = Buffer.from(from);
    changed = edit(changed) ?? changed;
    if (sum) changed.writeUInt32LE(checksum(changed), 0xd8);
    writeFileSync(at("mudada.exe"), changed);
    const [file, result] = viaFile(at("mudada.exe"));
    return [name, file, result] as const;
  };
  const put = (place: number, value: number) => (changed: Buffer) => { changed.writeUInt32LE(value, place); };
  expect("a mesma imagem", change("igual", () => {}), ["igual", false, answer]);
  const refused: [string, (changed: Buffer) => Buffer | void, boolean?][] = [
    ["sem a marca do formato", put(mark, 0)],
    ["soma errada", put(0xd8, 1), false],
    ["data no cabeçalho", put(0x88, 1)],
    ["constante do runtime mudada", put(constants + 0xff8, 1)],
    ["código que pode ser alterado", put(section(2) + 36, 0xe0000020)],
    ["importações que podem ser alteradas", put(section(0) + 36, 0xc0000040)],
    ["constantes que podem ser executadas", put(section(3) + 36, 0x60000040)],
    ["função importada que o programa não declara", put(imports, image.readUInt32LE(imports) & ~(1 << 3))],
    ["função declarada que ele não importa", put(imports, image.readUInt32LE(imports) | 1 << 17)],
    ["função que não está entre as permitidas", put(imports + 4, image.readUInt32LE(imports + 4) | 1 << outside - 32)],
    ["dica no nome de uma importação", (changed) => { changed.writeUInt16LE(7, changed.indexOf("\0ReadFile\0") - 1); }],
    ["outro ponto de entrada, que também funciona", put(0xa8, image.readUInt32LE(0xa8) + 8)],
    ["bytes a mais no fim", (changed) => Buffer.concat([changed, Buffer.alloc(0x200)])],
  ];
  for (const [name, edit, sum] of refused) {
    const [, file, [exit, output, errors]] = change(name, edit, sum);
    expect(`pelo arquivo: ${name}`, [file, exit, (output as string).split("\n").slice(1), errors], [true, 7, ["antes 4", "oi!", ""], "filho"]);
  }
  // Estas nem o sistema aceita: uma função que não existe, e um tamanho impossível.
  for (const [name, edit] of [
    ["outra função", (changed) => { changed.write("ReadFilE", changed.indexOf("\0ReadFile\0") + 1, "latin1"); }],
    ["tamanho do código", put(section(2) + 8, 0x7ffffe00)],
  ] as [string, (changed: Buffer) => void][]) {
    const [, file, result] = change(name, edit);
    expect(`recusada: ${name}`, [file, result[0] !== 7, result[1]], [true, true, `${size}\nantes `]);
  }
  expect("pelo arquivo: main fora do código", change("main", put(main, 0x7fffffff))[1], true);
  // As constantes globais guardam endereços, que o processo novo corrige pela lista que vem na imagem.
  // Toda a lista, e tudo o que ela manda mudar, precisa estar nas constantes do programa. O sistema
  // não usa a lista, e por isso o programa também funciona pelo arquivo.
  const global = build("globais", `const NAMES: readonly string[] = ["um", "dois", "três"];
const TABLE: readonly (readonly u32[])[] = [[1, 2], [3], []];
export function main(): 0 | 7 uses io.out {
  for (const name of NAMES) { print(name); }
  for (const row of TABLE) { print(row.length); }
  return 7;
}`);
  const lists = readFileSync(global);
  const shown = [7, `${lists.length}\nantes um\ndois\ntrês\n2\n1\n0\n`, ""];
  expect("constantes globais, sem arquivo", viaFile(global), [false, shown]);
  const word = (place: number) => lists.readUInt32LE(place);
  const [moving, readOnly, size4] = [word(movingAt), word(section(3) + 12) - 0x22000, word(section(3) + 8)];
  const list = word(section(3) + 20) + moving - readOnly; // no arquivo
  const count = word(list);
  const end = readOnly + size4;
  expect("lista de endereços", [moving >= readOnly, count, moving + 4 + 4 * count <= end], [true, 11, true]);
  for (const [name, place, value, moved] of [
    ["lista antes das constantes", movingAt, readOnly - 4, true],
    ["lista depois do fim", movingAt, end - 3, true],
    ["lista muito longe", movingAt + 4, 1, true],
    ["lista vazia", list, 0, true],
    ["lista que passa do fim", list, (end - moving) >> 2, true],
    ["lista enorme", list, 0xffffffff, true],
    ["endereço no código", list + 4, readOnly - 1, true],
    ["endereço depois do fim", list + 4 * count, end - 7, true],
    ["endereço muito longe", list + 4 * count, 0xffffffff, true],
    ["a mesma lista", list, count, false],
  ] as [string, number, number, boolean][]) {
    expect(`lista mudada: ${name}`, change(name, put(place, value), true, lists), [name, moved, shown]);
  }
  expect("nada fica na pasta temporária", leftovers(), []);
}

// ---------------------------------------------------------------- saída que não pode ser gravada

const writer = build("saída", `export function main(): 0 | 5 | 9 uses os.args, io.in, io.out, io.err, process.run, fs.read {
  try {
    const a: own u8[] = try alloc<u8>(1000);
    const b: own u8[] = try alloc<u8>(1);
    const n: usize = readArguments(ref a);
    try { print(try readInputPart(ref b)); } catch (e) { switch (e.kind) { case "ReadFailed": return 9; } }
    if (a[0] === 112) { print("texto"); return 9; } // p: falha só no fim, e main devolve outro código
    if (a[0] === 109) { for (let i: u32 = 0; i < 200000; i++) { print(i); } writeError("fim"); return 0; } // m: muito texto
    if (a[0] === 100) { print(b[n]); } // d: defeito
    if (a[0] === 101) { writeError("erro"); return 9; } // e: a saída sai antes da mensagem
    if (a[0] === 114) { // r: outro programa não começa
      const path: own u8[] = try alloc<u8>(n - 3);
      for (let i: usize = 0; i < path.length; i++) { path[i] = a[i + 2]; }
      const none: own u8[] = try alloc<u8>(0);
      const image: own u8[] = try alloc<u8>(try readFile(path, ref none));
      try readFile(path, ref image);
      try runProgram(image);
    }
    try { try sendOutput("texto"); } catch (e) { switch (e.kind) { case "WriteFailed": writeError("tratada"); if (a[0] === 116) { return 5; } print("de novo"); return 0; } }
    print("depois");
  } catch (e) { switch (e.kind) { case "OutOfMemory": case "ReadFailed": case "RunFailed": return 9; } }
  return 0;
}`);
// Roda com a saída já aberta em output. Com "pipe", quem lê fecha antes de o programa escrever.
function send(args: string[], output: number | "pipe", input = "x"): Promise<unknown[]> {
  const [file, ...rest] = wine ? [...wine.prefix, "LC_ALL=C.UTF-8", wine.loader, writer, ...args] : [writer, ...args];
  return new Promise((done) => {
    const started = spawn(file!, rest, { stdio: ["pipe", output, "pipe"] });
    let errors = "";
    started.stderr!.setEncoding("utf8").on("data", (text: string) => (errors += text));
    started.stdin!.on("error", () => {});
    started.on("close", (code, signal) => done([signal ?? code, errors]));
    if (started.stdout) started.stdout.on("close", () => started.stdin!.end(input)).destroy();
    else started.stdin!.end(input);
  });
}
const lost = "output failed\n";
const bad: [string, () => number | "pipe", string][] = [["pipe fechado", () => "pipe", ""]];
if (process.platform !== "win32") bad.push(["disco cheio", () => openSync("/dev/full", "w"), lost]);
bad.push(["saída só de leitura", () => openSync(at("texto"), "r"), lost]);
for (const [how, open, message] of bad) {
  const attempt = async (name: string, args: string[], wanted: unknown[]) => {
    const output = open();
    expect(`${how}: ${name}`, await send(args, output), wanted);
    if (output !== "pipe") closeSync(output);
  };
  await attempt("percebida no fim", ["p"], [106, message]);
  await attempt("percebida no meio", ["m"], [106, message]);
  await attempt("antes de um defeito", ["d"], [101, `defect D0001 index_out_of_bounds at ${at("saída.ty")}:9:32\n`]);
  await attempt("antes de uma mensagem", ["e"], [106, message]);
  await attempt("antes de outro programa", ["r", child], [106, message]);
  await attempt("tratada", ["t"], [5, "tratada"]);
  await attempt("tratada e repetida", ["u"], [106, `tratada${message}`]);
}
if (process.platform !== "win32") {
  const closed = (args: string) => {
    const command = wine ? [...wine.prefix, "LC_ALL=C.UTF-8", wine.loader, writer] : [writer];
    const { exit, failure, stderr } = run(["sh", "-c", `"$@" ${args} >&-`, "sh", ...command], "x");
    return [exit ?? failure, stderr];
  };
  expect("saída fechada antes de começar", closed("p"), [106, lost]);
}
if (process.platform !== "win32") {
  // Um pipe que não espera: quando enche, a gravação é parcial ou recusada.
  const fifo = at("fifo");
  const made = run(["env", "LC_ALL=C", "mkfifo", fifo]);
  const refused = /Operation not (supported|permitted)/.exec(made.stderr)?.[0];
  if (refused) skip("pipe que não espera", `este disco não aceita mkfifo: ${refused}`);
  else await fillPipe(fifo);
}
async function fillPipe(fifo: string) {
  const reading = openSync(fifo, constants.O_RDONLY | constants.O_NONBLOCK);
  const writing = openSync(fifo, constants.O_WRONLY | constants.O_NONBLOCK);
  const command = wine ? [...wine.prefix, "LC_ALL=C.UTF-8", wine.loader, writer] : [writer];
  // O Node tira O_NONBLOCK de 0, 1 e 2 do processo que inicia, por isso o sh.
  const started = spawn("sh", ["-c", '"$@" m >&3 3>&-', "sh", ...command], { stdio: ["pipe", "ignore", "pipe", writing] });
  closeSync(writing);
  started.stdin!.end("x");
  let errors = "";
  started.stderr!.on("data", (text: Buffer) => (errors += text));
  const ended = new Promise((done) => started.on("close", done));
  const chunks: Buffer[] = [];
  for (let size = -1; size !== 0; ) {
    const chunk = Buffer.alloc(50_000);
    try {
      size = readSync(reading, chunk);
      chunks.push(chunk.subarray(0, size));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EAGAIN") throw error;
      await new Promise((resume) => setTimeout(resume, 5));
    }
  }
  closeSync(reading);
  expect("pipe que não espera", [await ended, errors], [0, "fim"]);
  expect("pipe que não espera, texto", Buffer.concat(chunks).toString() === `1\n${Array.from({ length: 200_000 }, (_, i) => `${i}\n`).join("")}`, true);
}
if (!windows) {
  // O programa executado recebe SIGPIPE como quem o executou recebeu.
  const signals = "while read name value; do [ $name = SigIgn: ] && echo $value; done </proc/$$/status\n";
  const shell = realpathSync("/bin/sh");
  const inherited = (host(["r", shell], signals)[1] as string).split("\n")[1]!.replace("antes ", "");
  expect("SIGPIPE do programa executado", `${inherited}\n`, run([shell], signals).stdout);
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
  if (allExecutable) skip("writeText e a permissão de execução", noPermission);
  else expect("writeText e a permissão de execução", statSync(at("cópia do programa")).mode & 0o111, 0);
}

rmSync(folder, { recursive: true });
console.log(`${checks} verificações, ${failures} falhas${skipped ? `, ${skipped} não rodaram` : ""}`);
process.exit(failures || (skipped && !process.argv.includes("--partial")) ? 1 : 0);
