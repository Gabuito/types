// Checks the std modules that talk to the system, with the program std.ty: files, time, random numbers and environment.
// Those that only compute, path and part of time, are in programs-3.txt.
// Usage: node compiler/test/std.ts [--wine] [--work DIR] [--partial]
// On Linux, it also forces each system call to fail, one at a time, with strace. Without it, or on Windows, this
// part is declared as not done. Without --partial, that is a failure on Linux.
import { chmodSync, chownSync, copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, unlinkSync, utimesSync, watch, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { userInfo } from "node:os";
import { run } from "../../tools/lib/process.ts";
import { exe, root, windows, wine, workFolder } from "./system.ts";

const target = windows ? "windows-x64" : "linux-x64";
const compiler = join(root, process.platform === "win32" ? "build/windows-x64/types.exe" : "build/linux-x64/types");
const folder = workFolder("std");
const place = join(folder, "pasta"); // where the program works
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

type Options = { before?: string[]; variables?: Record<string, string>; file?: string };
function start(commands: string[], { before = [], variables = {}, file = program }: Options = {}) {
  const extra = Object.entries(variables).map(([name, value]) => `${name}=${value}`);
  const command = wine ? [...wine.prefix, "LC_ALL=C.UTF-8", ...extra, wine.loader, file, ...commands] : [...before, file, ...commands];
  return run(command, "", { timeoutMs: 120_000, cwd: place, env: variables });
}
// The lines that the program wrote. Every resource and all memory were released.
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

// ---------------------------------------------------------------- writing and reading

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
for (const count of [1, 5000, 20_000]) { // less than what fits in memory, and several times that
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
// The line ending cut between two system reads.
for (const size of [65_534, 65_535, 65_536]) {
  writeFileSync(at("linhas"), `${"x".repeat(size)}\r\nfim`);
  check(`linha de ${size}`, "lines::linhas", `${"x".repeat(size)}|fim`);
}
writeFileSync(at("linhas"), "um\ndois três\nfim");
check("linha e bytes", "both::linhas", "um|doi|s três");
check("desistir do que não foi entregue", "giveup::f::abc", "0");
expect("limite zero", start(["zero::linhas"]).exit, 101);
holds("defeito no programa, não em std", /^defect D0008 invalid_argument at .*std\.ty:\d+:\d+\n/.test(start(["zero::linhas"]).stderr), start(["zero::linhas"]).stderr);

// ---------------------------------------------------------------- whole files

for (const count of [0, 1, 5000, 20_000]) {
  const wanted = lines(count);
  for (const how of ["whole", "data", "program"]) {
    check("gravar inteiro", `${how}::g::#${count}`, "ok");
    expect(`${how}: ${count} linhas gravadas`, text("g") === wanted, true);
  }
  expect(`${count} linhas lidas`, start(["text::g"]).stdout, `${wanted}\n`);
  for (const size of new Set([0, 3, wanted.length, wanted.length + 5])) {
    const got = start([`part::g::${size}`]).stdout;
    expect(`${count} linhas em ${size} bytes`, got, `${wanted.length}|${wanted.slice(0, size)}${"\0".repeat(Math.max(0, size - wanted.length))}\n`);
  }
}
for (const how of ["text", "part"]) {
  check("ausente", `${how}::nada`, "falhou: notFound");
  check("pasta", `${how}::.`, "falhou: notFile");
  check("sem nome", `${how}::`, "falhou: invalidPath");
}
for (const how of ["whole", "data", "program"]) {
  check("pasta ausente", `${how}::nada/x::a`, "falhou: notFound");
  check("em uma pasta", `${how}::.::a`, "falhou: notFile");
  check("sem nome", `${how}::::a`, "falhou: invalidPath");
}
if (!windows) {
  const mode = (name: string) => statSync(at(name)).mode & 0o777;
  rmSync(at("g"));
  check("sem permissão de execução", "whole::g::a", "ok");
  expect("modo do comum", mode("g") & 0o111, 0);
  chmodSync(at("g"), 0o640);
  check("um que já existe", "program::g::a", "ok");
  expect("quem lê também executa", mode("g"), 0o750);
  check("escrever não tira", "whole::g::b", "ok");
  expect("fica como estava", mode("g"), 0o750);
  // A running program gives way to the new one, with the same name, and goes on to the end.
  copyFileSync("/bin/sleep", at("dorme"));
  chmodSync(at("dorme"), 0o755);
  const asleep = spawn(at("dorme"), ["30"]);
  for (const how of ["whole", "program"]) check("sobre um que roda", `${how}::dorme::novo`, "ok");
  expect("o novo", text("dorme"), "novo");
  expect("o antigo segue", asleep.exitCode, null);
  asleep.kill();
  // The size of a system file is 0.
  holds("do sistema", start(["text::/proc/self/status"]).stdout.startsWith("Name:"), "");
}

// ---------------------------------------------------------------- paths and reasons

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
// ---------------------------------------------------------------- a directory and a file

mkdirSync(at("cheia/dentro"), { recursive: true });
mkdirSync(at("vaga"));
// A name cannot vanish from memory between the request for its address and the system call.
for (const stress of ["0", "1"]) expect("dois nomes que o programa criou", said(["names::40"], { variables: { TYPES_GC_STRESS: stress } }), ["0"]);
check("pasta com o nome de um arquivo", "rename::cheia::c", "falhou: notDirectory");
expect("os dois continuam", [text("c"), existsSync(at("cheia/dentro"))], ["yzz", true]);
check("arquivo com o nome de uma pasta", "rename::c::vaga", "falhou: notFile");
check("arquivo com o nome de uma pasta cheia", "rename::c::cheia", "falhou: notFile");
check("pasta com o nome de uma cheia", "rename::vaga::cheia", "falhou: exists");
check("pasta com o nome de uma vazia", "rename::cheia::vaga", "falhou: exists");
expect("nada mudou", [text("c"), existsSync(at("vaga")), existsSync(at("cheia/dentro"))], ["yzz", true, true]);
check("pasta com o próprio nome", "rename::vaga::vaga", "ok");
check("arquivo com o próprio nome", "rename::c::c", "ok");
check("pasta com o próprio nome, de outro modo", "rename::vaga::p/../vaga", "ok");
check("pasta ausente", "rename::sumida::outra", "falhou: notFound");
check("pasta para uma ausente", "rename::vaga::sumida/vaga", "falhou: notFound");
check("só as maiúsculas de uma pasta", "rename::vaga::Vaga", "ok");
check("só as maiúsculas de um arquivo", "rename::c::C", "ok");
// Wine accepts it and leaves the name as it was, also with the system's ren.
if (!wine) expect("com os nomes novos", readdirSync(place).filter((name) => /^(vaga|c)$/i.test(name)).sort(), ["C", "Vaga"]);
check("de volta", "rename::Vaga::vaga", "ok");
check("o arquivo de volta", "rename::C::c", "ok");
check("outro nome para uma pasta", "rename::cheia::vaga/cheia", "ok");
expect("com o que havia nela", [text("c"), existsSync(at("vaga/cheia/dentro")), existsSync(at("cheia"))], ["yzz", true, false]);
rmSync(at("vaga"), { recursive: true });

// ---------------------------------------------------------------- paths with more than 260 letters

const deep = Array.from({ length: 6 }, (_, i) => `${i}`.repeat(60)).join("/");
check("pastas longas", `make::${deep}`, "ok");
for (const [name, base] of [["relativo", deep], ["inteiro", at(deep).replaceAll("\\", "/")], ["com ..", `${deep}/../${"5".repeat(60)}/.`]]) {
  if (wine && name === "inteiro") continue; // the path is a Linux one
  check(`${name}: criar`, `new::${base}/a::um`, "ok");
  check(`${name}: criar de novo`, `new::${base}/a::um`, "falhou: exists");
  check(`${name}: ler`, `get::${base}/a`, "um");
  check(`${name}: continuar`, `append::${base}/a:: dois`, "ok");
  holds(`${name}: estado`, said([`stat::${base}/a`])[0]!.startsWith("file 7 "), said([`stat::${base}/a`]));
  check(`${name}: trocar`, `replace::${base}/a::outro`, "ok");
  check(`${name}: outro nome`, `rename::${base}/a::${base}/b`, "ok");
  check(`${name}: listar`, `list::${base}`, "b");
  expect(`${name}: no disco`, text(`${deep}/b`), "outro");
  check(`${name}: apagar`, `remove::${base}/b`, "ok");
  check(`${name}: ausente`, `stat::${base}/b`, "null");
}
check("apagar uma pasta longa", `remove::${deep}`, "ok");
rmSync(at("0".repeat(60)), { recursive: true });

check("estado de um arquivo", "stat::c", `file 3 ${Math.floor(statSync(at("c")).mtimeMs)}`);
utimesSync(at("c"), 1_000_000_000.123, 1_000_000_000.123);
check("data de um arquivo", "stat::c", "file 3 1000000000123");
holds("estado de uma pasta", said(["stat::p"])[0]!.startsWith("directory 0 "), said(["stat::p"]));
check("estado de um ausente", "stat::nada", "null");
check("estado abaixo de um arquivo", "stat::c/x", "null");
check("caminho do sistema", "system::a\\b/c", windows ? "a/b/c" : "a\\b/c");

// ---------------------------------------------------------------- the system number in each failure

{
  // What the system said, or 0 in what std refuses by itself. The second is the Windows one.
  const codes: [string, string, number, number][] = [
    ["get::nada", "notFound", 2, 2], ["put::nada/x::a", "notFound", 2, 3], ["get::", "invalidPath", 0, 0], ["nul::a", "invalidPath", 0, 0], ["new::c::y", "exists", 17, 80],
    ["get::.", "notFile", 0, 5], ["put::.::a", "notFile", 21, 5], ["make::c", "exists", 17, 183], ["remove::p", "notEmpty", 39, 145], ["remove::nada", "notFound", 2, 2],
    ["list::c", "notDirectory", 20, 0], ["list::nada", "notFound", 2, 2], ["rename::p::c", "notDirectory", 17, 183], ["rename::c::p", "notFile", 21, 5], ["rename::nada::x", "notFound", 2, 2],
    ["replace::p::a", "notFile", 0, 0], ["replace::nada/x::a", "notFound", 2, 3],
  ];
  const shown = said(codes.map(([command]) => command), { variables: { TYPES_CODE: "1" } });
  codes.forEach(([command, reason, linux, other], i) => expect(`número do sistema: ${command}`, shown[i]?.replace(/ em .*/s, ""), `falhou: ${reason}/${windows ? other : linux}`));
}

// ---------------------------------------------------------------- replaceText

const leftovers = () => readdirSync(place).filter((name) => name.includes(".types-"));
check("trocar um que não existe", "replace::novo::#5000", "ok");
expect("texto novo", text("novo"), lines(5000));
check("trocar um que existe", "replace::novo::fim", "ok");
expect("texto trocado", text("novo"), "fim");
check("trocar uma pasta", "replace::p::fim", "falhou: notFile");
check("trocar em uma pasta ausente", "replace::nada/x::fim", "falhou: notFound");
expect("nenhum temporário", leftovers(), []);
// In a directory with a long path, the temporary file is born beside the file, with its name at the start.
{
  const deep = Array.from({ length: 6 }, (_, i) => `${i}`.repeat(40)).join("/");
  mkdirSync(at(deep), { recursive: true });
  const born: string[] = [];
  const watcher = watch(at(deep), (_, name) => born.push(`${name}`));
  await new Promise((done) => setTimeout(done, 100));
  for (const words of ["um", "dois"]) check("trocar em uma pasta longa", `replace::${deep}/alvo::${words}`, "ok");
  await new Promise((done) => setTimeout(done, 300));
  watcher.close();
  const beside = new Set(born.filter((name) => /^alvo\.types-.*\.tmp$/.test(name)));
  expect("os temporários da pasta longa", [beside.size, text(`${deep}/alvo`), readdirSync(at(deep))], [2, "dois", ["alvo"]]);
  rmSync(at("0".repeat(40)), { recursive: true });
}
if (!windows) check("trocar um com nome sem começo de letra", "odd::.::três", "5");
for (const name of ["n".repeat(250), "é".repeat(windows && !wine ? 250 : 125), `${"n".repeat(199)}éé`]) {
  check("trocar um de nome longo", `replace::${name}::um`, "ok");
  check("trocar de novo", `replace::${name}::dois`, "ok");
  expect("trocado", [text(name), leftovers()], ["dois", []]);
  unlinkSync(at(name));
}
// With the old one open, and while other programs read and try to create the file. A Windows disk that does not replace an
// open file can refuse, with denied, and then nothing changes. NTFS has to replace it.
writeFileSync(at("novo"), "velho");
const held = said(["held::novo::troca"]);
expect("trocar com o antigo aberto", held, wine && held[0]?.startsWith("denied") ? ["denied|velho|velho"] : ["ok|velho|troca"]);
{
  const rounds = wine ? 200 : 3000;
  writeFileSync(at("novo"), "curto");
  const command = (one: string) => wine ? [...wine.prefix, wine.loader, program, one] : [program, one];
  const all = ["watch::novo", "watch::novo", `swap::novo::${rounds}`].map((one) => new Promise<string>((done) => {
    const [file, ...args] = command(one) as [string, ...string[]];
    const child = spawn(file, args, { cwd: place, stdio: ["ignore", "pipe", "ignore"] });
    let said = "";
    child.stdout.on("data", (part) => (said += part));
    child.on("close", () => done(said.trim()));
  }));
  const [first, second, swaps] = await Promise.all(all) as [string, string, string];
  expect("quem lê vê um dos dois textos, inteiro", [first, second], ["exists, inteiro", "exists, inteiro"]);
  holds("trocas", swaps === `ok ${rounds}` || (wine !== null && /^denied \d+(, ok \d+)?$/.test(swaps)), swaps);
  expect("nenhum temporário depois das trocas", leftovers(), []);
  rmSync(at("novo.fim"));
}
if (process.platform === "win32") { // who can open it, the attributes and the creation date are those of the old one
  const about = () => [run(["icacls", at("novo")]).stdout, run(["attrib", at("novo")]).stdout, statSync(at("novo")).birthtimeMs];
  for (const change of [["/grant", "*S-1-1-0:R"], ["/inheritance:r", "/grant", "*S-1-3-4:F", "*S-1-5-11:M"]]) {
    run(["icacls", at("novo"), ...change]);
    run(["attrib", "+h", at("novo")]);
    const before = about();
    check("trocar um com permissões", "replace::novo::outro", "ok");
    expect("permissões, atributos e data do antigo", about(), before);
  }
  run(["attrib", "+r", "+h", at("novo")]); // of a hidden file, attrib only changes the others with +h along
  expect("só de leitura", run(["attrib", at("novo")]).stdout.slice(0, 12).includes("R"), true);
  check("trocar um só de leitura", "replace::novo::mais um", "falhou: denied");
  expect("o antigo continua", [text("novo"), leftovers()], ["outro", []]);
  run(["attrib", "-r", "+h", at("novo")]);
  expect("não mais", run(["attrib", at("novo")]).stdout.slice(0, 12).includes("R"), false);
  // Whoever can write to the old one, but not delete it, does not replace it, and the temporary file, which has its permissions, vanishes.
  mkdirSync(at("pouco"));
  writeFileSync(at("pouco/a"), "velho");
  const me = userInfo().username;
  // On some machines, what is created carries a permission of the administrators that is not inherited, and it lets one of
  // them delete the file.
  for (const one of ["pouco/a", "pouco"]) run(["icacls", at(one), "/remove:g", "*S-1-5-32-544"]);
  run(["icacls", at("pouco/a"), "/inheritance:r", "/grant", `${me}:(RX,W)`]);
  run(["icacls", at("pouco"), "/inheritance:r", "/grant", `${me}:(OI)(CI)M`]);
  check("trocar um que não se pode apagar", "replace::pouco/a::novo", "falhou: denied");
  expect("só o antigo, inteiro", [readdirSync(at("pouco")), text("pouco/a")], [["a"], "velho"]);
  run(["icacls", at("pouco"), "/reset", "/T"]);
  // An encrypted file does not become an unencrypted one. Encrypting can create a certificate and a key in the
  // account of whoever runs the test, outside this directory. So, only with --encrypt, which nobody passes without knowing it.
  if (process.argv.includes("--encrypt")) {
    mkdirSync(at("cifra"));
    writeFileSync(at("cifra/a"), "velho");
    const isSecret = () => run(["cipher", at("cifra/a")]).stdout.split("\n").some((line) => /^E a\s*$/.test(line));
    run(["cipher", "/e", "/a", at("cifra/a")]);
    if (isSecret()) {
      check("trocar um cifrado", "replace::cifra/a::novo", "falhou: other");
      expect("continua o antigo, cifrado", [readdirSync(at("cifra")), text("cifra/a"), isSecret()], [["a"], "velho", true]);
      run(["cipher", "/e", at("cifra")]);
      check("trocar um cifrado, em uma pasta cifrada", "replace::cifra/a::novo", "ok");
      expect("o novo também é cifrado", [readdirSync(at("cifra")), text("cifra/a"), isSecret()], [["a"], "novo", true]);
    } else {
      console.log("NÃO RODOU a troca de um arquivo cifrado: este Windows não cifra");
    }
  } else {
    console.log("NÃO RODOU a troca de um arquivo cifrado: só com --encrypt");
  }
  // In rename, the file takes along what is its own.
  writeFileSync(at("levado"), "levado");
  run(["icacls", at("levado"), "/grant", "*S-1-5-32-545:R"]);
  const facts = (name: string) => [run(["icacls", at(name)]).stdout.replaceAll(at(name), "").replace(/\s+/g, " "), statSync(at(name)).birthtimeMs];
  const own = facts("levado");
  check("outro nome, sobre um com permissões", "rename::levado::novo", "ok");
  expect("permissões e data do que foi levado", [text("novo"), facts("novo")], ["levado", own]);
  // NTFS keeps for 15 seconds the creation date of a name that became free, and gives it to whoever receives the name.
  for (const again of [false, true]) {
    writeFileSync(at("livre"), "velho");
    await new Promise((done) => setTimeout(done, 50));
    writeFileSync(at("levado"), "levado");
    const date = statSync(at("levado")).birthtimeMs;
    rmSync(at("livre"));
    if (again) writeFileSync(at("livre"), "outro");
    check(`outro nome, livre há pouco${again ? " e usado de novo" : ""}`, "rename::levado::livre", "ok");
    expect("a data é a do que foi levado", [text("livre"), statSync(at("livre")).birthtimeMs], ["levado", date]);
    rmSync(at("livre"));
  }
}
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
  check("o que não coube falha sempre", "broken::/dev/full::a,flush,b,flush,sync", "ok full/28 full/28 full/28 full/28 full/28");
  check("também o que não passa pela memória", "broken::/dev/full::#20000,a,sync", "full/28 full/28 full/28 full/28");
  check("gravar em um dispositivo", "put::/dev/null::#20000", "ok");
  check("sync em um dispositivo", "pieces::/dev/null::a", "0");
  run(["mkfifo", at("cano")]);
  check("ler um cano sem ninguém", "get::cano", "falhou: notFile");
  // A system limit in the middle of the write.
  expect("arquivo grande demais", said(["put::d::#20000", "replace::novo::#20000"], { before: ["/bin/sh", "-c", 'trap "" XFSZ; ulimit -f 100; exec "$0" "$@"'] }), ["falhou: full", "falhou: full"]);
  expect("o antigo continua inteiro", [text("novo"), leftovers()], ["pelo atalho", []]);
  expect("um novo que não cabe", said(["replace::primeiro::#20000"], { before: ["/bin/sh", "-c", 'trap "" XFSZ; ulimit -f 100; exec "$0" "$@"'] }), ["falhou: full"]);
  expect("não fica nada dele", [existsSync(at("primeiro")), leftovers()], [false, []]);
  // In rename, the file takes along its own permissions, and not those of the one that was there.
  writeFileSync(at("levado"), "levado");
  chmodSync(at("levado"), 0o604);
  check("outro nome, sobre um com permissões", "rename::levado::novo", "ok");
  expect("permissões do que foi levado", [text("novo"), (statSync(at("novo")).mode & 0o7777).toString(8)], ["levado", "604"]);
  chmodSync(at("novo"), 0o400);
  check("trocar um só de leitura", "replace::novo::pode", "ok");
  expect("quem decide é a pasta", [text("novo"), (statSync(at("novo")).mode & 0o7777).toString(8)], ["pode", "400"]);
  // Whoever is not the owner keeps the group, if they belong to it. Otherwise, no group reads the new one.
  if (process.getuid!() === 0) {
    const doors = [dirname(program), place];
    const modes = doors.map((door) => statSync(door).mode & 0o7777);
    for (const door of doors) chmodSync(door, 0o755);
    mkdirSync(at("equipe"));
    chmodSync(at("equipe"), 0o777);
    for (const [groups, mode, wanted] of [["--groups=4242", 0o660, "65534 4242 660"], ["--groups=4242", 0o6750, "65534 4242 2750"], ["--clear-groups", 0o664, "65534 65534 604"], ["--clear-groups", 0o6750, "65534 65534 700"]] as const) {
      writeFileSync(at("equipe/a"), "velho");
      chownSync(at("equipe/a"), 4241, 4242);
      chmodSync(at("equipe/a"), mode);
      expect(`trocar o de outro, ${groups}`, said(["replace::equipe/a::novo"], { before: ["setpriv", "--reuid=65534", "--regid=65534", groups] }), ["ok"]);
      const { uid, gid, mode: now } = statSync(at("equipe/a"));
      expect(`quem lê o novo, ${groups}, ${mode.toString(8)}`, [`${uid} ${gid} ${(now & 0o7777).toString(8)}`, text("equipe/a")], [wanted, "novo"]);
      rmSync(at("equipe/a"));
    }
    rmSync(at("equipe"), { recursive: true });
    doors.forEach((door, i) => chmodSync(door, modes[i]!));
  }
  // What the user may not do. Root can do everything, so the program runs as another user.
  const root = process.getuid!() === 0;
  const other = root ? { before: ["setpriv", "--reuid=65534", "--regid=65534", "--clear-groups"] } : {};
  const doors = [dirname(program), place];
  const modes = doors.map((door) => statSync(door).mode & 0o7777);
  if (root) for (const door of doors) chmodSync(door, 0o755);
  mkdirSync(at("fechada"));
  writeFileSync(at("fechada/a"), "a");
  writeFileSync(at("fechada/b"), "b");
  chmodSync(at("fechada/b"), root ? 0o600 : 0);
  chmodSync(at("fechada"), 0o555);
  expect("em uma pasta em que não se escreve", said(["get::fechada/a", "get::fechada/b", "put::fechada/novo::x", "replace::fechada/a::x", "rename::fechada/a::fechada/c", "remove::fechada/a"], other), ["a", ...Array(5).fill("falhou: denied")]);
  chmodSync(at("fechada"), root ? 0o700 : 0);
  expect("em uma pasta em que não se entra", said(["get::fechada/a", "list::fechada"], other), Array(2).fill("falhou: denied"));
  chmodSync(at("fechada"), 0o755);
  expect("nada mudou", [readdirSync(at("fechada")).sort(), text("fechada/a")], [["a", "b"], "a"]);
  rmSync(at("fechada"), { recursive: true });
  doors.forEach((door, i) => chmodSync(door, modes[i]!));
}

// ---------------------------------------------------------------- what Windows does not write

if (windows) {
  // The same program, in which the name of FlushFileBuffers gives way to that of ResetEvent, which refuses a file: every sync
  // fails, with number 6, and all the rest would work.
  const bytes = readFileSync(program);
  const from = bytes.indexOf("FlushFileBuffers\0", 0, "latin1");
  expect("um só nome a trocar", [from > 0, bytes.indexOf("FlushFileBuffers\0", from + 1, "latin1")], [true, -1]);
  bytes.write("ResetEvent\0\0\0\0\0\0", from, "latin1");
  const other = join(folder, `sem-sync${exe}`);
  writeFileSync(other, bytes);
  const [one = "", two = ""] = said(["broken::x::a,flush,b", "broken::x::a,sync,b,flush,sync"], { file: other });
  expect("um sync que falha", [one, two, text("x")], ["ok ok ok ok", "ok other/6 other/6 other/6 other/6 other/6", "a"]);
  check("trocar sem gravar no disco não troca", "put::novo::velho", "ok");
  expect("a troca falha", said(["replace::novo::outro"], { file: other, variables: { TYPES_CODE: "1" } }), ["falhou: other/6"]);
  expect("e o antigo continua", [text("novo"), leftovers()], ["velho", []]);
}

// ---------------------------------------------------------------- one file per round

const many = windows ? 20_000 : 1_000_000;
expect(`abrir ${many} arquivos, com poucos ao mesmo tempo`, said([`many::linhas::${many}`], windows ? {} : { before: ["/bin/sh", "-c", 'ulimit -n 5; exec "$0" "$@"'] }), [`${many * 10}`]);

// ---------------------------------------------------------------- time, random numbers and environment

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
// 10,000 draws in 7 values: the chi-square goes past 38 once in a million.
const spread = counts.reduce((sum, count) => sum + (count - 10_000 / 7) ** 2 / (10_000 / 7), 0);
holds("todos com a mesma chance", counts.length === 7 && spread < 38, counts);
expect("um só valor", said(["below::1"]), ["10000"]);
expect("nenhum valor", start(["below::0"]).exit, 101);

// ---------------------------------------------------------------- each system call fails, one at a time

const CALLS = ["open", "openat", "read", "write", "close", "fstat", "stat", "lstat", "fsync", "rename", "renameat2", "mkdir", "rmdir", "unlink", "readlink", "getdents64", "fchmod", "getrandom"];
const log = join(folder, "strace.txt");
const traced = (commands: string[], ...options: string[]) => start(commands, { before: ["strace", "-o", log, ...options] });
if (windows || run(["strace", "-V"], "").exit !== 0) {
  console.log("NÃO RODOU a falha de cada chamada ao sistema: precisa do strace, no Linux");
  if (!windows && !process.argv.includes("--partial")) failures++;
} else {
  let forced = 0;
  // After a sync that fails, Linux says that the next one worked, without the text being on the disk.
  const words = ["a", "sync", "b", "flush", "sync"];
  for (const [call, error, wanted, left] of [["fsync", "EIO", "other/5", "a"], ["fsync", "ENOSPC", "full/28", "a"], ["fsync", "EDQUOT", "full/122", "a"], ["write", "EIO", "other/5", ""], ["write", "ENOSPC", "full/28", ""]] as const) {
    fresh();
    const result = traced([`broken::x::${words.join(",")}`], "-e", `inject=${call}:error=${error}:when=1`);
    expect(`${call} com ${error} uma só vez`, [result.stdout, text("x")], [`ok ${Array(5).fill(wanted).join(" ")}\n`, left]);
    const calls = readFileSync(log, "utf8").split("\n").filter((line) => /^(write\([^12]|fsync)/.test(line)).length;
    expect(`${call} com ${error}: nada é tentado de novo`, calls, call === "write" ? 1 : 2);
  }
  expect("sync onde não há disco", traced(["broken::/dev/null::a,sync,b"]).stdout, "ok ok ok ok\n");
  expect("free não diz nada", traced(["again::x::a"], "-e", "inject=write:error=EIO:when=1").stdout, "3\n");
  for (const command of ["put::x::#9000", "finish::x::a", "new::y::a", "append::x::a", "pieces::x::#3", "giveup::x::#9000", "again::x::a", "get::x::100000", "inside::x", "lines::x", "both::x", "many::x::3", "replace::x::#9000", "replace::y::a", "stat::x", "list::.", "make::m/n/o", "remove::x", "rename::x::y", "text::x", "part::x::9999", "whole::x::#9000", "data::x::a", "program::x::a"]) {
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
      // fchmod and the rest say the failure; giveup and again tell it, and free closes without saying anything.
      const quiet = (command.startsWith("giveup") || command.startsWith("many") || command.startsWith("get") || command.startsWith("inside") || command.startsWith("lines") || command.startsWith("both") || command.startsWith("text") || command.startsWith("part")) && call === "close";
      const counted = command.startsWith("again") ? (call === "write" ? `${4 - count}\n` : "0\n") : command.startsWith("finish") && "false\n";
      if (!quiet && !(command.startsWith("list") && call === "close") && !(call === "readlink")) expect(`${name}: dito`, result.stdout.replace(/ em (m(\/n)?|\.)\n/, "\n"), counted && call !== "open" ? counted : "falhou: other\n");
      if (command.startsWith("replace") && call !== "unlink") {
        expect(`${name}: temporários`, leftovers(), []);
        if (result.stdout !== "ok\n") expect(`${name}: o antigo`, existsSync(at("x")) && text("x") === lines(9000), true);
      }
    }
  }
  // A read that fails in the middle of a line does not lose its start.
  writeFileSync(at("longas"), `curta\n${"a".repeat(150_000)}\n${"b".repeat(70_000)}`);
  for (let count = 1; count <= 6; count++) {
    expect(`linhas, com a leitura ${count} que falha`, traced(["retry::longas"], "-e", `inject=read:error=EIO:when=${count}`).stdout, "1 5 150000 70000\n");
  }
  expect("linhas, com três leituras que falham", traced(["retry::longas"], "-e", "inject=read:error=EIO:when=2..4").stdout, "3 5 150000 70000\n");
  // If the old one vanishes and the replacement fails, the temporary file is the only one left, and it stays.
  fresh();
  writeFileSync(at("x"), "velho");
  const gone = traced(["replace::x::novo"], "-e", "inject=rename:error=EIO", "-e", "inject=lstat:error=ENOENT");
  const [rest = ""] = leftovers();
  expect("o único que resta fica", [gone.stdout, rest.startsWith("x.types-"), rest && text(rest)], ["falhou: other\n", true, "novo"]);
  // A disk that cannot replace only if there is nothing there: it checks first.
  fresh();
  mkdirSync(at("de"));
  mkdirSync(at("vazia"));
  writeFileSync(at("arquivo"), "a");
  const simple = (command: string) => traced([command], "-e", "inject=renameat2:error=EINVAL").stdout.trim();
  expect("pasta em um disco simples", ["rename::de::vazia", "rename::de::arquivo", "rename::de::de", "rename::de::nova"].map(simple), ["falhou: exists", "falhou: notDirectory", "ok", "ok"]);
  expect("com o nome novo", readdirSync(place).sort(), ["arquivo", "nova", "vazia"]);
  console.log(`${forced} falhas forçadas`);
}

if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${checks} verificações, ${failures} falhas`);
process.exitCode = failures === 0 ? 0 : 1;
