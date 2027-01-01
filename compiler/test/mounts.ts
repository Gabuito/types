// Checks on Linux that fileResponse and openInside only return a file that can be reached from the directory, through the directories
// that contain it: with mounts inside the directory, with processes that see other mounts or another root, with names that
// are not common, with a file swapped during the call and without /proc. The mounts are made with `unshare`, in a
// space of their own, and do not appear in the rest of the machine.
// Usage: node compiler/test/mounts.ts [--work DIR] [--partial]
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, closeSync, copyFileSync, mkdirSync, openSync, readlinkSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, windows, workFolder, written } from "./system.ts";

if (windows) throw new Error("mounts.ts é só para o Linux");
const folder = workFolder("mounts");
let checks = 0;
let failures = 0;
function expect(name: string, actual: unknown, wanted: unknown): void {
  checks++;
  if (JSON.stringify(actual) === JSON.stringify(wanted)) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${JSON.stringify(wanted)}\n  obtido:   ${JSON.stringify(actual)}`);
}

const program = join(folder, "mounts");
copyFileSync(join(import.meta.dirname, "mounts.ty"), join(folder, "mounts.ty"));
const built = run([compiler, "build", join(folder, "mounts.ty"), "-o", program]);
if (built.exit !== 0) throw new Error(built.stderr);
const pages = join(folder, "pasta");
mkdirSync(join(pages, "sub/funda"), { recursive: true });
mkdirSync(join(folder, "fora"));
for (const [name, text] of [["pasta/a.txt", "dentro"], ["pasta/sub/funda/b.txt", "fundo"], ["fora/a.txt", "fora"]] as const) writeFileSync(join(folder, name), text);
symlinkSync("sub/funda/b.txt", join(pages, "perto"));
symlinkSync(join(pages, "sub"), join(pages, "inteiro"));
symlinkSync("../pasta/a.txt", join(pages, "volta"));
symlinkSync("../fora/a.txt", join(pages, "sai"));
symlinkSync(".", join(pages, "aqui"));
const ask = (where: string, times: number, ...paths: string[]) => written(run([program, where, String(times), ...paths], "", { cwd: folder })).trimEnd().split("\n");

// ---------------------------------------------------------------- links and names

expect("atalhos", ask("pasta", 1, "a.txt", "perto", "inteiro/funda/b.txt", "volta", "sai", "aqui", "aqui/a.txt", "sub", "nada"),
  ["ok dentro 1", "ok fundo 1", "ok fundo 1", "ok dentro 1", "outside 1", "notFile 1", "ok dentro 1", "notFile 1", "notFound 1"]);
for (const name of ["com espaço", "x (deleted)", "linha\nnova", "aspas'\"", "日本", "a\\b", "...", "pasta (deleted)"]) {
  const place = join(folder, name);
  mkdirSync(join(place, name), { recursive: true });
  writeFileSync(join(place, name, name), "dentro");
  symlinkSync(join(place, name, name), join(place, "atalho"));
  expect(`pasta ${JSON.stringify(name)}`, ask(name, 1, `${name}/${name}`, "atalho", "../fora/a.txt"), ["ok dentro 1", "ok dentro 1", "outside 1"]);
}
expect("a raiz", ask("/", 1, join(pages, "a.txt").slice(1), "", "."), ["ok dentro 1", "notFile 1", "notFile 1"]);
expect("a pasta /proc", ask("/proc", 1, "self/status")[0]!.startsWith("ok Name:"), true);

// A link that leads, through an open file, to itself: it is inside the directory, but there is nothing to read.
const next = openSync(join(pages, "a.txt"), "r");
closeSync(next);
symlinkSync(`/proc/${process.pid}/fd/${next}`, join(pages, "si-mesmo"));
const itself = openSync(join(pages, "si-mesmo"), 0x220000); // O_PATH and O_NOFOLLOW: the link, and not what it says
expect("o atalho aberto", [itself, readlinkSync(`/proc/self/fd/${itself}`)], [next, join(pages, "si-mesmo")]);
expect("um atalho para ele mesmo", ask("pasta", 3, "si-mesmo"), ["notFile 3"]);
closeSync(itself);

// With few files allowed open at the same time, one that stayed open at each error would use them up.
expect("nenhum arquivo fica aberto", written(run(["bash", "-c", 'ulimit -n 16; "$0" pasta 200 sai nada sub aqui a.txt perto', program], "", { cwd: folder })), "outside 200\nnotFound 200\nnotFile 200\nnotFile 200\nok dentro 200\nok fundo 200\n");

// ---------------------------------------------------------------- a file swapped during the call

// Whoever publishes a file writes beside it and renames. Whoever reads receives one of the two, and never an error.
const publisher = spawn(process.execPath, ["-e", 'const fs = require("node:fs"); while (!fs.existsSync("fim")) for (let i = 0; i < 100; i++) { fs.writeFileSync("novo", "dentro"); fs.renameSync("novo", "pasta/a.txt"); }'], { cwd: folder });
const published = ask("pasta", 200_000, "a.txt");
writeFileSync(join(folder, "fim"), "");
await new Promise((resolve) => publisher.once("exit", resolve));
expect("trocado por rename 200 mil vezes", published, ["ok dentro 200000"]);

// ---------------------------------------------------------------- montagens

const setup = `
set -e
cd "$1"
P="$2"
says() { echo "$1: $(shift; "$@" | tr '\\n' ';')"; }
# Um processo que vê outra montagem no lugar do arquivo.
unshare --mount sh -c 'mount --bind fora/a.txt pasta/a.txt; touch pronto; exec sleep 100' &
other=$!
while [ ! -e pronto ]; do sleep 0.01; done
ln -sfn "/proc/$other/root$PWD/pasta/a.txt" pasta/visto
ln -sfn "/proc/$other/root$PWD/pasta" pasta/vista
says vista "$P" pasta 3 visto vista/a.txt vista/sub/funda/b.txt a.txt
kill $other
# Montagens dentro da pasta, que este processo também vê.
mkdir pasta/disco
echo -n escondido > pasta/disco/sob.txt
echo -n escondido > pasta/disco/c.txt
unshare --mount sh -c 'touch antes; exec sleep 100' & # vê a pasta como ela era antes do disco
other=$!
while [ ! -e antes ]; do sleep 0.01; done
ln -s "/proc/$other/root$PWD/pasta/disco/sob.txt" pasta/ao-sob
ln -s "/proc/$other/root$PWD/pasta/disco/c.txt" pasta/ao-mesmo-nome
mount -t tmpfs nada pasta/disco
echo -n disco > pasta/disco/c.txt
ln -s disco/c.txt pasta/ao-disco
touch pasta/arquivo
mount --bind fora/a.txt pasta/arquivo
says montada "$P" pasta 3 disco/c.txt ao-disco arquivo a.txt
says "sob o disco" "$P" pasta 3 disco/sob.txt ao-sob ao-mesmo-nome
kill $other
says "a pasta é uma montagem" "$P" pasta/disco 3 c.txt
# Outra raiz: o mesmo caminho, visto de fora dela, é outro arquivo.
mkdir -p "raiz$PWD/pasta" raiz/proc
echo -n dentro > "raiz$PWD/pasta/a.txt"
cp "$P" raiz/programa
sleep 100 &
other=$!
ln -s "/proc/$other/root$PWD/pasta/a.txt" "raiz$PWD/pasta/visto"
says "sem /proc" chroot raiz /programa "$PWD/pasta" 3 a.txt
mount --rbind /proc raiz/proc
says raiz chroot raiz /programa "$PWD/pasta" 3 a.txt visto
kill $other
`;
const root = process.getuid!() === 0;
for (const user of root ? ["administrador", "usuário"] : ["usuário"]) {
  const place = join(folder, `como-${user === "usuário" ? 1 : 0}`);
  mkdirSync(place);
  for (const name of ["pasta/sub/funda", "fora"]) mkdirSync(join(place, name), { recursive: true });
  for (const [name, text] of [["pasta/a.txt", "dentro"], ["pasta/sub/funda/b.txt", "fundo"], ["fora/a.txt", "fora"]] as const) writeFileSync(join(place, name), text);
  chmodSync(folder, 0o755);
  if (root && user === "usuário") run(["chown", "-R", "65534:65534", place]);
  const who = root && user === "usuário" ? { uid: 65534, gid: 65534 } : {};
  const done = spawnSync("unshare", ["--user", "--map-root-user", "--mount", "bash", "--norc", "-c", setup, "bash", place, program], { encoding: "utf8", timeout: 60_000, ...who });
  if (/unshare: .*(not permitted|failed)/.test(done.stderr) && done.stdout === "") {
    console.log(`NÃO RODARAM as montagens como ${user}: ${done.stderr.trim()}`);
    if (!process.argv.includes("--partial")) failures++;
    continue;
  }
  expect(`montagens, como ${user}`, [done.status, done.stdout.trimEnd().split("\n"), done.stderr], [0, [
    "vista: other 3;other 3;ok fundo 3;ok dentro 3;",
    "montada: ok disco 3;ok disco 3;ok fora 3;ok dentro 3;",
    "sob o disco: notFound 3;other 3;other 3;",
    "a pasta é uma montagem: ok disco 3;",
    "sem /proc: other 3;",
    "raiz: ok dentro 3;other 3;",
  ], ""]);
}

// ---------------------------------------------------------------- a directory that the system does not allow opening

// The link leads, through a file that another process has already opened, into a directory closed later.
const shut = join(folder, "fechada");
mkdirSync(join(shut, "pasta/dentro"), { recursive: true });
writeFileSync(join(shut, "pasta/dentro/x.txt"), "dentro");
if (root) run(["chown", "-R", "65534:65534", shut]);
const script = 'cd "$1"; exec 9<pasta/dentro/x.txt; ln -s "/proc/$$/fd/9" pasta/atalho; "$2" pasta 3 atalho; chmod 000 pasta/dentro; "$2" pasta 3 atalho; chmod 700 pasta/dentro';
const closed = spawnSync("bash", ["--norc", "-c", script, "bash", shut, program], { encoding: "utf8", timeout: 60_000, ...(root ? { uid: 65534, gid: 65534 } : {}) });
expect("uma pasta fechada no caminho", [closed.status, closed.stdout, closed.stderr], [0, "ok dentro 3\ndenied 3\n", ""]);

rmSync(folder, { recursive: true });
console.log(`${checks} conferências, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
