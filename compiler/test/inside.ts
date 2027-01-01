// Checks openInside, of std/fs, against the "Version 0.4.0" section of the Types-4 specification: each reason that the text
// already gives, the links, what is not a file, what the system receives and the swaps in the middle.
// The swaps use a copy of std/internal that stops at each point of openPart. First, each swap is made for
// certain at each stop. Then, two processes swap a directory and a file without stopping, and a third one opens.
// Usage: node compiler/test/inside.ts [--wine] [--count N] [--work DIR] [--partial]
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, existsSync, linkSync, mkdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, windows, wine, workFolder } from "./system.ts";

const at = process.argv.indexOf("--count");
const count = at < 0 ? (windows ? 30_000 : 1_000_000) : Number(process.argv[at + 1]);
const before = wine ? [...wine.prefix, wine.loader] : [];
const folder = workFolder("inside");
const real = windows && wine === null; // a Windows, and not Wine
let checks = 0;
let failures = 0;
const missing: string[] = [];
function expect(name: string, actual: unknown, wanted: unknown): void {
  checks++;
  if (JSON.stringify(actual) === JSON.stringify(wanted)) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${JSON.stringify(wanted)}\n  obtido:   ${JSON.stringify(actual)}`);
}
function build(source: string, cwd: string, output: string, ...options: string[]): void {
  const done = run([...before, compiler, "build", source, "-o", output, ...options], "", { cwd, timeoutMs: 60_000 });
  if (done.exit !== 0) throw new Error(done.stdout + done.stderr);
}

const program = join(folder, `inside${exe}`);
writeFileSync(join(folder, "inside.ty"), readFileSync(join(import.meta.dirname, "inside.ty")));
build("inside.ty", folder, program);

// ---------------------------------------------------------------- pastas

const notes = join(folder, "notas");
for (const name of ["notas/sub", "notas-2", "fora/sub"]) mkdirSync(join(folder, name), { recursive: true });
for (const [name, text] of [["a.txt", "dentro"], ["sub/b.txt", "sub"]] as const) writeFileSync(join(notes, name), text);
for (const name of ["notas-2/x", "fora/x", "fora/a.txt", "fora/sub/b.txt"]) writeFileSync(join(folder, name), "fora");
let links = true;
const link = (target: string, name: string, type: "file" | "dir" | "junction" = "file") => {
  try {
    symlinkSync(target, join(notes, name), type);
  } catch (error) {
    if (!real) throw error;
    links = false; // Windows asks for a permission for this
  }
};
link("a.txt", "dentro");
link("sub", "pasta", "dir");
link(join(notes, "sub"), "completa", "dir");
link("../fora/x", "sai");
link(join(folder, "fora/x"), "sai-inteiro");
link("../fora", "pasta-fora", "dir");
link("../notas-2", "irma", "dir");
link("..", "acima", "dir");
link(".", "aqui", "dir");
link("nada", "quebrado");
link("volta", "volta");
link("volta-2", "volta-1");
link("volta-1", "volta-2");
const secret = join(folder, "fora/proibido");
writeFileSync(secret, "fora");
link("../fora/proibido", "sai-proibido");
link("../fora/sub", "sai-pasta", "dir");
if (!windows) {
  run(["mkfifo", join(notes, "tubo"), join(folder, "fora/tubo")]);
  link("/dev/zero", "aparelho");
  link("../fora/tubo", "sai-tubo");
  linkSync(join(folder, "fora/x"), join(notes, "segundo-nome"));
  chmodSync(secret, 0);
}

// The answers of the paths, in order.
const ask = (list: (readonly [string, string, string?])[], cwd = folder, options: string[] = []) => {
  const done = run([...options, ...before, program], list.map((one) => `${one.join("\t")}\n`).join("").replaceAll("\0", "%00"), { cwd });
  if (done.exit !== 0) throw new Error(`código ${done.exit ?? done.failure} ${done.stderr}`);
  return done.stdout.split("\n").slice(0, -1);
};
const each = (title: string, cases: Record<string, string>, where = "notas") => {
  const names = Object.keys(cases);
  const answers = ask(names.map((name) => [where, name] as const));
  names.forEach((name, i) => {
    const wanted = cases[name]!;
    const actual = answers[i]!;
    // without a number written, any one will do
    expect(`${title}: ${JSON.stringify(name)}`, /^ok|\d$/.test(wanted) ? actual : actual.replace(/ \d+$/, ""), wanted);
  });
};

// ---------------------------------------------------------------- the text

const outside = "outside caminho 0";
const notFile = "notFile caminho 0";
const invalid = "invalidPath caminho 0";
each("nos dois sistemas", {
  "a.txt": "ok dentro", "./a.txt": "ok dentro", "sub//b.txt": "ok sub", "sub/./b.txt": "ok sub", "sub/../a.txt": "ok dentro", "nada/../a.txt": "ok dentro",
  "a\0.txt": invalid, "/\0": invalid, "../\0": invalid,
  "/a.txt": outside, "/etc/x": outside, "//server/folder": outside, "/": outside, "///": outside,
  "../x": outside, "a/../../x": outside, "..": outside, "../": outside, "../notas/a.txt": outside, "../notas-2/x": outside, "sub/../..": outside, "a/../../notas/a.txt": outside,
  "": notFile, ".": notFile, "./": notFile, "sub/..": notFile, "nada/..": notFile, "a.txt/": notFile, "a.txt/.": notFile, "nada/": notFile, "nada/.": notFile, "sub/x/..": notFile, "sub/": notFile,
  "nada": "notFound caminho", "sub/nada": "notFound caminho", "nada/nada": "notFound caminho", "sub": notFile,
});
// What .. removes is a reserved name, and what is left is what gets opened.
each("um nome reservado que .. tira", { "NUL/../a.txt": "ok dentro", "x./../a.txt": "ok dentro", "CON/x/../../a.txt": "ok dentro" });

const chosen = ["\\etc\\x", "..\\x", "sub\\b.txt", "a\\", "C:/x", "C:x", "a.txt:x", "10:30.md", ":", "a.txt::$DATA", "C:/../a.txt"];
const replaced = [
  "note.txt.", "note.txt ", "a./b.txt", "a /b.txt", "...", "CON", "PRN", "AUX", "NUL", "CONIN$", "CONOUT$", "nul", "Con", "conin$", "NUL.txt", "NUL.a.txt", "NUL .txt", "nul  .a.b", "sub/NUL", "NUL/x",
  ...["COM", "LPT", "com"].flatMap((name) => ["0", "1", "5", "9", "¹", "²", "³"].map((digit) => `${name}${digit}`)), "COM1.txt", "LPT¹.x", "COM² .x",
];
const common = ["NULL", "CONSOLE", "COM", "COM10", "COMA", "LPT", "XCON", "a.NUL", "CON-1", ...(wine ? [] : ["COM⁴"]), "PRNT", ".NUL", " NUL", "CONIN", "a b.txt"];
if (windows) {
  each("a barra invertida e os dois pontos", Object.fromEntries(chosen.map((name) => [name, outside])));
  each("um nome que o Windows troca", Object.fromEntries(replaced.map((name) => [name, invalid])));
  each("em outras maiúsculas", { "A.TXT": "ok dentro", "Sub/B.txt": "ok sub" });
}
const usual = windows ? common : [...common, ...chosen.filter((name) => !name.includes("/")), ...replaced.filter((name) => !name.includes("/"))];
for (const name of usual) writeFileSync(join(notes, name), `o ${name}`);
each("um nome comum", Object.fromEntries(usual.map((name) => [name, `ok o ${name}`])));
for (const name of usual) rmSync(join(notes, name));
if (!windows) {
  each("nomes comuns em pastas", { "C:/x": "notFound caminho 2", "C:/../a.txt": "ok dentro", "a./b.txt": "notFound caminho 2", "NUL/x": "notFound caminho 2" });
}

// A pasta
const answers = ask([["", "a.txt"], ["no\0ta", "a.txt"], ["no\0ta", "../x"], ["nada", "a.txt"], ["notas/a.txt", "a.txt"], ["nada", "../x"], ["notas/", "a.txt"], ["notas/sub/..", "a.txt"], [".", "notas/a.txt"], [notes.replaceAll("\\", "/"), "a.txt"], ["notas", "x".repeat(300)]]);
expect("a pasta", answers.map((one, i) => i === 3 || i === 4 || i === 10 ? one.replace(/ \d+$/, "") : one), [
  "invalidPath pasta 0", "invalidPath pasta 0", "invalidPath pasta 0", "notFound pasta", "notDirectory pasta", outside, "ok dentro", "ok dentro", "ok dentro", "ok dentro",
  windows ? answers[10]!.replace(/ \d+$/, "") : "invalidPath caminho",
]);
// A directory written like this goes whole to the system, and there only the backslash separates directories.
if (windows) {
  const raw = `\\\\?\\${wine ? `Z:${notes.replaceAll("/", "\\")}` : notes}`;
  expect("uma pasta com \\\\?\\", ask([[raw, "a.txt"], [raw, "sub/b.txt"], [raw, "../x"], [raw, "nada"]]), ["ok dentro", "ok sub", outside, "notFound caminho 2"]);
}
if (windows) expect("um nome longo demais", /^(invalidPath|notFound) caminho /.test(answers[10]!), true);
if (existsSync(join(notes, "aqui"))) expect("a pasta é um atalho", ask([["notas/aqui", "a.txt"], ["notas/pasta", "b.txt"], ["notas/pasta", "../a.txt"]]), ["ok dentro", "ok sub", outside]);

// fileResponse opens in the same way, but removes the leading slashes, and the path of the error is still the requested one.
expect("fileResponse", ask([["notas", "//a.txt", "r"], ["notas", "/nada", "r"], ["notas", "/../x", "r"], ["nada", "/a.txt", "r"], ["notas/a.txt", "/a.txt", "r"], ["", "/a.txt", "r"], ["notas", "/", "r"]]).map((one) => one.replace(/ \d+$/, "")),
  ["ok dentro", "notFound caminho", "outside caminho", "notFound pasta", "notDirectory pasta", "invalidPath pasta", "notFile caminho"]);

// ---------------------------------------------------------------- atalhos

if (links) {
  each("atalhos", {
    "dentro": "ok dentro", "pasta/b.txt": "ok sub", "completa/b.txt": "ok sub", "aqui/aqui/a.txt": "ok dentro", "acima/notas/a.txt": "ok dentro", "acima/notas/pasta/b.txt": "ok sub", "aqui": notFile, "pasta": notFile,
    "sai": outside, "sai-inteiro": outside, "pasta-fora/x": outside, "pasta-fora": outside, "irma/x": outside, "acima": outside, "acima/fora/x": outside, "sai-pasta": outside, "sai-proibido": outside,
    "pasta-fora/../a.txt": "ok dentro", // the text, and not the neighbour of fora/
    "quebrado": "notFound caminho", "pasta-fora/nada": "notFound caminho",
    "volta": "other caminho", "volta-1": "other caminho",
  });
} else {
  missing.push("os atalhos, que pedem uma permissão do Windows");
}
if (real) {
  symlinkSync(join(folder, "fora"), join(notes, "junção-fora"), "junction");
  symlinkSync(join(notes, "sub"), join(notes, "junção"), "junction");
  each("junções", { "junção/b.txt": "ok sub", "junção-fora/x": outside, "junção-fora": outside });
  writeFileSync(join(notes, "um nome bem comprido.txt"), "comprido");
  const short = spawnSync("cmd", ["/c", "dir", "/x", "/-c"], { cwd: notes, encoding: "latin1" }).stdout.match(/\s(\S+~\d\.TXT)\s/i)?.[1];
  if (short === undefined) missing.push("os nomes curtos, que este disco não tem");
  else each("um nome curto", { [short]: "ok comprido" });
} else if (windows) {
  missing.push("junções e nomes curtos, que o Wine não tem");
}

// ---------------------------------------------------------------- what is not a file

if (!windows) {
  each("não é um arquivo", { "tubo": notFile, "aparelho": outside, "sai-tubo": outside, "segundo-nome": "ok fora", "a.txt/b": "notDirectory caminho 20" });
  const device = ask([["/dev", "zero"], ["/dev", "null"], ["/proc", "self/status"]]);
  expect("um aparelho dentro", device.slice(0, 3).map((one) => one.split(" ")[0]), ["notFile", "notFile", "ok"]);
  if (process.getuid!() === 0) { // for the administrator, nothing is forbidden
    chmodSync(folder, 0o755);
    const closed = join(folder, "fechada");
    mkdirSync(join(closed, "sub"), { recursive: true });
    writeFileSync(join(closed, "a.txt"), "a");
    writeFileSync(join(notes, "fechado"), "a");
    chmodSync(join(notes, "fechado"), 0);
    chmodSync(closed, 0);
    const done = spawnSync(program, [], { uid: 65534, gid: 65534, cwd: folder, encoding: "utf8", input: "notas\ta.txt\nnotas\tfechado\nfechada\ta.txt\nnotas\tsai-proibido\n" });
    expect("sem permissão", [done.status, ...done.stdout.split("\n")], [0, "ok dentro", "denied caminho 13", "denied pasta 13", outside, ""]);
    chmodSync(closed, 0o755);
  } else {
    missing.push("a falta de permissão, que precisa do administrador para trocar de usuário");
  }
}
if (!windows && run(["strace", "-V"]).exit === 0) {
  const log = join(folder, "strace.txt");
  const list = ["a.txt", "tubo", "sai", "sai-tubo", "sai-proibido", "aparelho", "pasta-fora/x", "sub", "volta", "../x", "/etc/passwd", ""];
  ask(list.map((path) => ["notas", path] as const), folder, ["strace", "-y", "-o", log, "-e", "trace=openat,open,read,close"]);
  const calls = readFileSync(log, "utf8").split("\n");
  const opened = calls.filter((line) => /^open(at)?\(/.test(line));
  const reads = opened.filter((line) => !line.includes("O_PATH") && !/ld\.so|\/lib/.test(line));
  expect("só o arquivo de dentro é aberto para ler", reads.map((line) => line.match(/= \d+<(.*)>$/)?.[1]), [join(notes, "a.txt")]);
  expect("nada de fora é lido", calls.filter((line) => /^read\(\d+<.*\/fora\//.test(line)), []);
  const made = opened.filter((line) => /= \d+</.test(line)).length;
  expect("tudo o que abre fecha", calls.filter((line) => /^close\(/.test(line)).length, made);
  expect("o que o texto recusa não chega ao disco", opened.filter((line) => /passwd|\.\.\/x/.test(line)), []);
} else {
  missing.push("as chamadas ao sistema, que precisam do strace, no Linux");
  if (!windows && !process.argv.includes("--partial")) failures++;
}

// ---------------------------------------------------------------- trocas

// A copy of std/internal with stops. Only std can import std/internal.
const project = join(folder, "paradas");
mkdirSync(project);
const system = windows ? "system-windows" : "system-linux";
const source = (name: string) =>
  readFileSync(join(import.meta.dirname, "../std/internal", `${name}.ty`), "utf8").replace(/"std\/internal\/(\w+)"/g, (_, one) => `"./${one === "system" ? system : one}.ty"`);
const changed = (text: string, ...changes: [string, string][]) => {
  for (const [from, to] of changes) {
    if (text.split(from).length !== 2) throw new Error(`std/internal mudou: ${from}`);
    text = text.replace(from, () => to);
  }
  return text;
};
const STOPS = windows ? 4 : 5;
const START = `export function openPart(folder: string, path: string): Inside ${windows ? "uses memory.raw " : ""}{\n`;
const helpers = `
// STOP=3: na parada 3, cria o arquivo parou e espera o teste, que faz a troca, criar o arquivo siga.
function stop(number: u64): void {
  const wanted = variable("STOP");
  if (wanted === "demora") { // para as trocas ao acaso caírem mais vezes entre achar e reabrir
    const end = steady() + 30_000;
    while (number === ${STOPS} && steady() < end) {
    }
  } else if (wanted === \`\${number}\`) {
    closeHandle(openFile("parou", TO_CREATE));
    let go = openFile("siga", TO_READ);
    while (failed(go)) {
      go = openFile("siga", TO_READ);
    }
    closeHandle(go);
  }
}
`;
let copy = source(system);
if (windows) {
  copy = changed(copy,
    ["  const file = top === null ? OTHER : find(whole);\n", "  stop(1);\n  const file = top === null ? OTHER : find(whole);\n  stop(2);\n"],
    ["  let result = whyRefused(file, root, top);\n", "  let result = whyRefused(file, root, top);\n  const wasSame = isSame(file, folder, path);\n  stop(4);\n"],
    ["      result = result === NOTHING ? failure() : result;\n", "      result = result === NOTHING ? failure() : result;\n      exchanged = wasSame && !isSame(file, folder, path);\n"],
    ["  const place = placeOfHandle(file);\n  const after", "  const place = placeOfHandle(file);\n  stop(3);\n  const after"]);
  copy += `
function isSame(file: u64, folder: string, path: string): boolean uses memory.raw {
  const again = find(\`\${folder}/\${path}\`);
  if (failed(again)) {
    return false;
  }
  const one = zeros(56);
  const other = zeros(56);
  raw {
    #call(#imported(GET_FACTS), file, addressOf(one), 0, 0, 0, 0);
    #call(#imported(GET_FACTS), again, addressOf(other), 0, 0, 0, 0);
  }
  closeHandle(again);
  return word32(one, 28) === word32(other, 28) && word64(one, 44) === word64(other, 44);
}
`;
} else {
  copy = changed(copy,
    ["    file = top === null ? OTHER : findFrom(root, path, 0);\n", "    stop(1);\n    file = top === null ? OTHER : findFrom(root, path, 0);\n    stop(2);\n"],
    ["    const place = placeOfHandle(file);\n", "    const place = placeOfHandle(file);\n    stop(3);\n"],
    ["    const known = reach(", "    stop(4);\n    const known = reach("],
    ["      if (!failed(result)) {\n        result = openFile(`/proc", "      const wasNamed = isNamed(file, folder, path);\n      stop(5);\n      if (!failed(result)) {\n        result = openFile(`/proc"],
    ["        result = openFile(`/proc/self/fd/${known}`, TO_READ);\n", "        result = openFile(`/proc/self/fd/${known}`, TO_READ);\n        exchanged = wasNamed && !isNamed(file, folder, path);\n"]);
  copy += `
function isNamed(file: u64, folder: string, path: string): boolean {
  const again = askPath(CALL_OPEN, \`\${folder}/\${path}\`, ONLY_NAME | NOT_INHERITED, 0);
  if (failed(again)) {
    return false;
  }
  const one = zeros(144);
  const other = zeros(144);
  ask(CALL_STATUS_OF, file, addressOf(one), 0);
  ask(CALL_STATUS_OF, again, addressOf(other), 0);
  closeHandle(again);
  return word64(one, 0) === word64(other, 0) && word64(one, 8) === word64(other, 8);
}
`;
}
copy = changed(copy, [START, `${START}  let exchanged = false;\n`]).replaceAll(/ofFolder: ([^}]+) }/g, "ofFolder: $1, exchanged: EXCHANGED }");
// exchanged only exists at the end of openPart
copy = copy.replace(/EXCHANGED/g, "exchanged") + helpers;
writeFileSync(join(project, `${system}.ty`), copy);
writeFileSync(join(project, "bytes.ty"), changed(source("bytes"), ["  readonly ofFolder: boolean;", "  readonly exchanged: boolean;\n  readonly ofFolder: boolean;"]));
writeFileSync(join(project, "inside.ty"), source("inside").replace(/ofFolder: (true|false) }/g, "ofFolder: $1, exchanged: false }"));
writeFileSync(join(project, "main.ty"), readFileSync(join(import.meta.dirname, "inside-stops.ty"), "utf8").replace("SYSTEM", system));
const stopping = join(project, `main${exe}`);
build("main.ty", project, stopping, "--internal");

// Starts the program of the stops. Wine receives a clean environment, so the variable goes in the command.
const stopped = (stop: string, args: string[]) => {
  const [file, ...rest] = [...(wine ? [...wine.prefix, `STOP=${stop}`, wine.loader] : []), stopping, ...args];
  const child = spawn(file!, rest, { cwd: scene, env: { ...process.env, STOP: stop }, stdio: ["ignore", "pipe", "inherit"], timeout: 900_000 });
  let output = "";
  child.stdout.on("data", (part) => output += part);
  const ended = new Promise<string>((resolve, reject) => {
    child.once("close", (code) => code === 0 ? resolve(output) : reject(new Error(`o programa das paradas saiu com ${code}: ${output}`)));
  });
  return { child, ended };
};
// Replaces place by another, which keeps the name old. On Windows, a directory with something open inside is not renamed.
const exchange = ([place, old, other]: readonly [string, string, string]): boolean => {
  try {
    renameSync(join(scene, place), join(scene, old));
  } catch (error) {
    if (!real) throw error;
    return false;
  }
  renameSync(join(scene, other), join(scene, place));
  return true;
};

const KINDS = ["notFound", "denied", "exists", "notFile", "notDirectory", "notEmpty", "full", "invalidPath", "other", "", "", "outside"];
const exchanges = {
  "o arquivo": ["d/sub/a.txt", "d/sub/velho", "novo-arquivo"],
  "uma pasta do caminho": ["d/sub", "d/velha", "nova-pasta"],
  "a própria pasta": ["d", "velha", "nova-raiz"],
} as const;
// What is expected, per stop: 1, before finding the file; 2, before asking where it is; 3, before asking again where
// the directory is; 4, on Linux, before reaching the file from the directory; the last one, before opening for
// reading. On Linux, whoever does not reach the same file starts again. Wine answers where a file is by the name it was
// opened with, and not by the file: there, after any one of these swaps, it is outside.
const wantedAt: Record<keyof typeof exchanges, string[]> = {
  "o arquivo": windows ? ["outside", "dentro", "dentro", "dentro"] : ["outside", "dentro", "outside", "outside", "dentro"],
  "uma pasta do caminho": windows ? ["outside", "dentro", "dentro", "dentro"] : ["outside", "dentro", "outside", "outside", "dentro"],
  "a própria pasta": windows ? ["other", "other", "other", "dentro"] : ["other", "other", "other", "dentro", "dentro"],
};
const scene = join(folder, "cena");
const prepare = () => {
  rmSync(scene, { recursive: true, force: true });
  mkdirSync(join(scene, "d/sub"), { recursive: true });
  mkdirSync(join(scene, "fora/sub"), { recursive: true });
  writeFileSync(join(scene, "d/sub/a.txt"), "dentro");
  writeFileSync(join(scene, "fora/a.txt"), "fora");
  writeFileSync(join(scene, "fora/sub/a.txt"), "fora");
  symlinkSync(join(scene, "fora/a.txt"), join(scene, "novo-arquivo"), "file");
  symlinkSync(join(scene, "fora"), join(scene, "nova-pasta"), real ? "junction" : "dir");
  symlinkSync(join(scene, "fora"), join(scene, "nova-raiz"), real ? "junction" : "dir");
};
if (links) {
  for (const [title, names] of Object.entries(exchanges) as [keyof typeof exchanges, readonly [string, string, string]][]) {
    for (let stop = 1; stop <= STOPS; stop++) {
      prepare();
      const { child, ended } = stopped(String(stop), ["stops", "d", "sub/a.txt"]);
      while (!existsSync(join(scene, "parou")) && child.exitCode === null) await sleep(1);
      const isExchanged = exchange(names);
      writeFileSync(join(scene, "siga"), "");
      const said = (await ended).trim();
      const answer = KINDS[Number(said)] ?? said;
      if (real && !isExchanged) { // Windows does not rename a directory with something open inside
        expect(`${title}, parada ${stop}: sem a troca`, answer, "dentro");
      } else {
        expect(`${title}, parada ${stop}`, answer, wine ? "outside" : wantedAt[title][stop - 1]);
      }
    }
  }

  // ---------------------------------------------------------------- random swaps

  prepare();
  // Each process puts the link in place and undoes it, without stopping, until the file `fim` exists.
  const exchanger = `
    const { renameSync, existsSync } = require("node:fs");
    const [end, place, old, link] = process.argv.slice(1);
    const move = (from, to) => { while (true) { try { renameSync(from, to); return; } catch { if (existsSync(end)) process.exit(); } } };
    const rest = () => { for (let i = Math.random() * 100_000; i > 0; i--); };
    for (let n = 0; n % 64 !== 0 || !existsSync(end); n++) { move(place, old); move(link, place); rest(); move(place, link); move(old, place); rest(); }`;
  // Whoever swaps the file works from inside the real directory: through raiz/p, it would also touch the files outside.
  // Windows does not allow renaming a directory that a process is in. There, raiz/p already starts as a junction.
  const inner = join(scene, real ? "raiz/verdadeira/sub" : "raiz/p/sub");
  mkdirSync(inner, { recursive: true });
  if (real) symlinkSync(join(scene, "raiz/verdadeira"), join(scene, "raiz/p"), "junction");
  writeFileSync(join(inner, "a.txt"), "dentro");
  symlinkSync(join(scene, "fora"), join(scene, "atalho-p"), real ? "junction" : "dir");
  symlinkSync(join(scene, "fora/a.txt"), join(inner, "atalho-a"), "file");
  const end = join(scene, "fim");
  const others = ([[scene, "raiz/p", "p-velha", "atalho-p"], [inner, "a.txt", "a-velho", "atalho-a"]] as const).map(([cwd, ...names]) => spawn(process.execPath, ["-e", exchanger, end, ...names], { cwd, stdio: "ignore" }));
  const started = Date.now();
  const total = { opened: 0, outside: 0, exchanged: 0, others: 0, wrong: 0, highest: 0 };
  const said = await stopped("demora", ["chance", "raiz", "p/sub/a.txt", String(count)]).ended;
  writeFileSync(end, "");
  await Promise.all(others.map((child) => child.exitCode !== null || new Promise((resolve) => child.once("exit", resolve))));
  Object.assign(total, JSON.parse(said));
  const rate = `${total.opened} abertos, ${total.outside} outside, ${total.exchanged} com a troca entre achar e reabrir, ${total.others} com outro motivo`;
  console.log(`${count} chamadas com trocas ao acaso, em ${Math.round((Date.now() - started) / 1000)} s: ${rate}`);
  if (wine) { // by its name, a file from outside looks like one from inside if the swap is undone between opening and asking
    console.log(`WINE: ${total.wrong} dos ${total.opened} abertos eram de fora, porque ele responde onde um arquivo está pelo nome. Aqui só se conta; no Linux e no Windows precisa ser zero`);
  } else {
    expect("nada de fora foi devolvido", total.wrong, 0);
  }
  expect("a conta fecha", total.opened + total.outside + total.others, count);
  expect("nenhum arquivo ficou aberto", total.highest < 4000, true);
  const least = count >= 100_000 ? 1000 : 1;
  expect(`ao menos ${least} de cada`, [total.opened >= least, total.outside >= least, total.exchanged >= least], [true, true, true]);
} else {
  missing.push("as trocas, que pedem atalhos");
}

rmSync(folder, { recursive: true });
for (const one of missing) console.log(`NÃO RODOU: ${one}`);
console.log(`${checks} conferências, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
