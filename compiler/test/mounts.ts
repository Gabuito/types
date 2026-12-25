// Confere no Linux que fileResponse só devolve um arquivo que se alcança a partir da pasta, pelas pastas que o
// contêm: com montagens dentro da pasta, com processos que veem outras montagens ou outra raiz, com nomes que não
// são comuns, com um arquivo trocado durante a chamada e sem /proc. As montagens são feitas com `unshare`, em um
// espaço próprio, e não aparecem no resto da máquina.
// Uso: node compiler/test/mounts.ts [--work PASTA] [--partial]
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, closeSync, copyFileSync, mkdirSync, openSync, readlinkSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, windows, workFolder } from "./system.ts";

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
const ask = (where: string, times: number, ...paths: string[]) => run([program, where, String(times), ...paths], "", { cwd: folder }).stdout.trimEnd().split("\n");

// ---------------------------------------------------------------- atalhos e nomes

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

// Um atalho que leva, por um arquivo aberto, a ele mesmo: está dentro da pasta, mas não há o que ler.
const next = openSync(join(pages, "a.txt"), "r");
closeSync(next);
symlinkSync(`/proc/${process.pid}/fd/${next}`, join(pages, "si-mesmo"));
const itself = openSync(join(pages, "si-mesmo"), 0x220000); // O_PATH e O_NOFOLLOW: o atalho, e não o que ele diz
expect("o atalho aberto", [itself, readlinkSync(`/proc/self/fd/${itself}`)], [next, join(pages, "si-mesmo")]);
expect("um atalho para ele mesmo", ask("pasta", 3, "si-mesmo"), ["notFile 3"]);
closeSync(itself);

// Com poucos arquivos abertos ao mesmo tempo permitidos, um que ficasse aberto a cada erro acabaria com eles.
expect("nenhum arquivo fica aberto", run(["bash", "-c", 'ulimit -n 16; "$0" pasta 200 sai nada sub aqui a.txt perto', program], "", { cwd: folder }).stdout, "outside 200\nnotFound 200\nnotFile 200\nnotFile 200\nok dentro 200\nok fundo 200\n");

// ---------------------------------------------------------------- um arquivo trocado durante a chamada

// Quem publica um arquivo escreve ao lado e troca de nome. Quem lê recebe um dos dois, e nunca um erro.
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
mount -t tmpfs nada pasta/disco
echo -n disco > pasta/disco/c.txt
ln -s disco/c.txt pasta/ao-disco
touch pasta/arquivo
mount --bind fora/a.txt pasta/arquivo
says montada "$P" pasta 3 disco/c.txt ao-disco arquivo a.txt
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
    "a pasta é uma montagem: ok disco 3;",
    "sem /proc: other 3;",
    "raiz: ok dentro 3;other 3;",
  ], ""]);
}

rmSync(folder, { recursive: true });
console.log(`${checks} conferências, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
