// Checks arguments, files, output failures, error output and running another program with
// host.ty, and the Types-1 functions that do the same with strings, with texts.ty.
// Usage: node compiler/test/host.ts [--wine] [--work DIR] [--partial]
// A check that the system does not allow counts as a failure, except with --partial.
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

// All the bytes, in a size that goes past one system read.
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
// A Windows disk mounted in WSL can show every file as executable.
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

// The program that is run inherits input, outputs and environment, and its exit code is that of the process.
const child = build("filho", `type Part = "fi" | "lho"; // writeError também recebe uma união de textos
export function main(): 0 | 7 | 9 uses io.in, io.out, io.err, os.args {
  try {
    const b: own u8[] = try alloc<u8>(4);
    if (readArguments(ref b) !== 0) { return 9; }
    print(try readInput(ref b)); writeOutput(b);
    const parts: Part[] = ["fi", "lho"];
    for (const part of parts) { writeError(part); }
  } catch (e) { switch (e.kind) { case "OutOfMemory": return 9; case "ReadFailed": return 9; case "InputTooLong": return 9; } }
  return 7;
}`);
const size = statSync(child).size;
expect("executar", host(["r", child], "oi!\n"), [7, `${size}\nantes 4\noi!\n`, "filho"]);
const broken = build("defeito", "export function main(): void { const a: u64 = 0; f(a); }\nfunction f(a: u64): void { const b: u64 = 1 / a; }");
expect("executar defeito", host(["r", broken]), [101, `${statSync(broken).size}\nantes `, `defect D0003 division_by_zero at ${at("defeito.ty")}:2:45\n  called by main at ${at("defeito.ty")}:1:50\n`]);
expect("executar o que não é programa", host(["r", at("texto")]), [4, "4\nantes ", ""]);
expect("executar vazio", host(["r", at("vazio")]), [4, "0\nantes ", ""]);
if (windows) {
  let temporary = at("temporários");
  mkdirSync(temporary);
  let inside: Record<string, string> = { TMP: temporary, TEMP: temporary };
  if (wine) { // Wine ignores TMP from Linux: the directory is that of its registry
    const shown = run([...wine.prefix, wine.loader, "cmd", "/c", "echo %TMP%"]).stdout.trim();
    const home = wine.prefix.find((item) => item.startsWith("WINEPREFIX="))!.slice("WINEPREFIX=".length);
    temporary = join(home, "drive_c", ...shown.split("\\").slice(1));
    inside = {};
  }
  const leftovers = () => readdirSync(temporary).filter((name) => /^typ.*\.tmp$/i.test(name));
  expect("executar com pasta temporária própria", host(["r", child], "oi!\n", inside)[0], 7);
  expect("defeito com pasta temporária própria", host(["r", broken], "", inside)[0], 101);
  expect("arquivos temporários apagados", leftovers(), []);

  // The program goes to a file, which the system loads like any other: the directory changes.
  const viaFile = (name: string) => {
    const before = statSync(temporary).mtimeMs;
    const result = host(["r", name], "oi!\n", inside);
    return [statSync(temporary).mtimeMs !== before, result] as const;
  };
  const answer = [7, `${size}\nantes 4\noi!\n`, "filho"];
  expect("programa pelo arquivo", viaFile(child), [true, answer]);
  // An image that the system does not accept: a function that does not exist, and an impossible size.
  for (const [name, edit] of [
    ["outra função", (changed) => { changed.write("ReadFilE", changed.indexOf("\0ReadFile\0") + 1, "latin1"); }],
    ["tamanho do código", (changed) => { changed.writeUInt32LE(0x7ffffe00, 0x188 + 2 * 40 + 8); }],
  ] as [string, (changed: Buffer) => void][]) {
    const changed = readFileSync(child);
    edit(changed);
    changed.writeUInt32LE(checksum(changed), 0xd8);
    writeFileSync(at("mudada.exe"), changed);
    const [file, result] = viaFile(at("mudada.exe"));
    expect(`recusada: ${name}`, [file, result[0] !== 7, result[1]], [true, true, `${size}\nantes `]);
  }
  const global = build("globais", `const NAMES: readonly string[] = ["um", "dois", "três"];
const TABLE: readonly (readonly u32[])[] = [[1, 2], [3], []];
export function main(): 0 | 7 uses io.out {
  for (const name of NAMES) { print(name); }
  for (const row of TABLE) { print(row.length); }
  return 7;
}`);
  const shown = [7, `${statSync(global).size}\nantes um\ndois\ntrês\n2\n1\n0\n`, ""];
  expect("constantes globais, com endereços", viaFile(global), [true, shown]);
  expect("nada fica na pasta temporária", leftovers(), []);
}

// ---------------------------------------------------------------- output that cannot be written

const writer = build("saída", `import { FileFailed, readFile } from "std/fs"; export function main(): 0 | 5 | 9 uses os.args, io.in, io.out, io.err, process.run, fs.read {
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
  } catch (e) { switch (e.kind) { case "OutOfMemory": case "FileFailed": case "RunFailed": return 9; } }
  return 0;
}`);
// Runs with the output already open in output. With "pipe", the reader closes before the program writes.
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
  await attempt("antes de um defeito", ["d"], [101, `defect D0001 index_out_of_bounds at ${at("saída.ty")}:9:32\n  index 2, length 1\n`]);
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
  // A pipe that does not wait: when it fills up, the write is partial or refused.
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
  // Node removes O_NONBLOCK from 0, 1 and 2 of the process that it starts, hence the sh.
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
  // The program that is run receives SIGPIPE as the one that ran it did.
  const signals = "while read name value; do [ $name = SigIgn: ] && echo $value; done </proc/$$/status\n";
  const shell = realpathSync("/bin/sh");
  const inherited = (host(["r", shell], signals)[1] as string).split("\n")[1]!.replace("antes ", "");
  expect("SIGPIPE do programa executado", `${inherited}\n`, run([shell], signals).stdout);
}

// Strings: each check also runs with a collection at each allocation.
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
