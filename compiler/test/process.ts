// Checks std/process with process.ty, which runs itself and other programs.
// Usage: node compiler/test/process.ts [--wine] [--work DIR] [--partial]
// On Linux, it also forces each system call to fail, one at a time, with strace. Without it, it is a failure, except
// with --partial.
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { exe, root, windows, wine, workFolder } from "./system.ts";

const target = windows ? "windows-x64" : "linux-x64";
const compiler = join(root, process.platform === "win32" ? "build/windows-x64/types.exe" : "build/linux-x64/types");
const folder = workFolder("process");
const place = join(folder, "pasta");
mkdirSync(place);
const file = join(folder, `quem${exe}`);
// Wine sees the Linux disk as drive Z.
const native = (path: string) => wine ? `Z:${path.replaceAll("/", "\\")}` : path;
const self = native(file);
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
const built = run([compiler, "build", join(import.meta.dirname, "process.ty"), "-o", file, "--target", target, "--debug-alloc"]);
if (built.exit !== 0) throw new Error(`não compilou: ${built.stderr}`);

type Options = { before?: string[]; variables?: Record<string, string> };
function start(args: string[], { before = [], variables = {} }: Options = {}) {
  const extra = Object.entries(variables).map(([name, value]) => `${name}=${value}`);
  const command = wine ? [...wine.prefix, "LC_ALL=C.UTF-8", ...extra, wine.loader, file, ...args] : [...before, file, ...args];
  return run(command, "", { timeoutMs: 120_000, cwd: place, env: variables });
}
type Order = Options & { input?: string; directory?: string; timeout?: number; limit?: number; times?: number };
function said(program: string, args: string[], { input = "", directory = "", timeout, limit, times, ...options }: Order = {}): string {
  const words = ["run", program, input, directory, `${timeout ?? ""}`, `${limit ?? ""}`, ...args];
  const { exit, failure, stdout, stderr } = start(times === undefined ? words : ["many", `${times}`, ...words], options);
  // The program that is run inherits the error output only if run fails to replace it, and then there would be two lines.
  if (exit !== 0 || !/^alloc live=0 peak=\d+ count=\d+\n$/.test(stderr)) return `${exit ?? failure} ${stdout} ${stderr}`;
  return stdout.slice(0, -1);
}
// What one of the programs of process.ty says on the error output when it ends.
const LIVE = "alloc live=0 peak=";
const code = (text: string) => text.split("|")[0];
const output = (text: string) => text.split("|")[3];

// ---------------------------------------------------------------- arguments, input and outputs

for (const args of [[], [""], ["a", "", "b"], ["com espaço", "\taba", "linha\nnova"], ['as"pas', '"', '""'], ["fim\\", "\\\\", "a b\\", "a b\\\\"], ['\\"', '\\\\"x y\\\\', 'a\\\\\\"b'], ["*", "%PATH%", "$HOME", "`ls`", "a&b", "a>b", "^", "'x'", "!x!"], ["é", "日本", "𝄞"], ["x".repeat(20_000)]]) {
  expect(`argumentos ${JSON.stringify(args).slice(0, 60)}`, [output(said(self, ["args", ...args])), code(said(self, ["args", ...args]))], [args.map((arg) => `<${arg}>`).join("").slice(0, 5000), "0"]);
}
// Nothing that the system will read can vanish from memory before the call. The sizes change the place of each one.
for (let size = 1; size < 24; size++) {
  const args = Array.from({ length: size % 5 + 1 }, (_, i) => "x".repeat(size + i));
  expect(`coleta em cada alocação, ${size}`, output(said(self, ["args", ...args], { variables: { TYPES_GC_STRESS: "1" } })), args.map((arg) => `<${arg}>`).join(""));
}
expect("20 mil letras de dois bytes", code(said(self, ["args", "é".repeat(20_000)])), "0");
expect("entrada", output(said(self, ["cat"], { input: "um\ndois é" })), "um\ndois é");
expect("sem entrada", said(self, ["cat"]).slice(0, 4), "0|0|");
for (const size of [65_536, 1_000_000, 10_000_000]) {
  const text = said(self, ["cat"], { input: `${size}` });
  expect(`${size} bytes de ida e volta`, [text.split("|")[0], text.split("|")[1], output(text)], ["0", `${size - size % 16}`, "0123456789abcdef".repeat(313).slice(0, 5000)]);
}
expect("não lê a entrada", output(said(self, ["deaf"], { input: "5000000" })), "surdo");
const both = said(self, ["both", "3000"]).split("|");
holds("muito nas duas saídas", both[0] === "0" && both[1] === "3000000" && Number(both[2]) > 3_000_000 && Number(both[2]) < 3_000_100, both.slice(0, 3));
const defect = said(self, ["defect"]).split("|");
holds("código e saída de erro", defect[0] === "101" && defect[4]!.startsWith("defect D0001 index_out_of_bounds at "), defect);
expect("dois níveis", output(said(self, ["run", self, "oi", "", "", "", "cat"]))?.slice(0, 4), "0");

// ---------------------------------------------------------------- limites

// With the number that the system gave, or 0 if the error did not come from it. The second is the Windows one.
const failed = (reason: string, linux = 0, other = 0) => `falhou: ${reason}/${windows ? other : linux}`;
expect("limite exato", said(self, ["args", "x".repeat(98)], { limit: 100 }).startsWith("0|100|"), true);
expect("passa do limite", said(self, ["args", "x".repeat(99)], { limit: 100 }), failed("outputTooLong"));
expect("passa do limite na saída de erro", said(self, ["defect"], { limit: 10 }), failed("outputTooLong"));
expect("muito mais que o limite", said(self, ["both", "1000000"], { limit: 200_000 }), failed("outputTooLong"));
const before = Date.now();
expect("passa do tempo", said(self, ["late", "atrasado", "60000"], { timeout: 300 }), failed("timedOut"));
holds("não espera mais que o tempo", Date.now() - before < 20_000, Date.now() - before);
// Not even a little more at each wait, which in 3 s are hundreds. The machine can be late once, but not three times.
const over: number[] = [];
while (over.length < 3 && !(over.at(-1)! < 75)) {
  over.push(Number(start(["timed", self, "", "", "3000", "", "late", "atrasado", "60000"]).stdout.trim().split("\n").at(-1)) - 3000);
}
holds("volta logo depois do tempo", over.at(-1)! >= 0 && over.at(-1)! < 75, over);
expect("tempo zero", start(["run", self, "", "", "0", ""]).exit, 101);
holds("tempo zero, no programa", /^defect D0008 invalid_argument at .*process\.ty:\d+:\d+\n/.test(start(["run", self, "", "", "0", ""]).stderr), "outro lugar");
// The grandchild, which would write a file, ends with the child.
expect("os descendentes também", said(self, ["run", self, "", "", "", "", "late", native(join(place, "neto")), "3000"], { timeout: 1000 }), failed("timedOut"));

// ---------------------------------------------------------------- which program

expect("ausente", said("nenhum-programa-com-este-nome", []), failed("notFound"));
expect("caminho ausente", said(native(join(place, "nada")), []), failed("notFound", 2));
expect("vazio", said("", []), failed("invalidArgument"));
expect("pasta ausente", said(self, ["args"], { directory: native(join(place, "nada")) }), failed("notFound", 2, 267));
writeFileSync(join(place, `texto${exe}`), "isto não é um programa\n");
expect("arquivo que não é um programa", said(native(join(place, `texto${exe}`)), []), windows ? failed("other", 0, wine ? 193 : 216) : failed("denied", 13));
mkdirSync(join(place, "sub"));
copyFileSync(file, join(place, `atual${exe}`));
chmodSync(join(place, `atual${exe}`), 0o755);
expect("nunca na pasta atual", said("atual", ["args", "a"]), failed("notFound"));
expect("na pasta atual, com caminho", output(said("./atual", ["args", "a"])), "<a>");
expect("caminho a partir de quem chama", output(said("./atual", ["args", "a"], { directory: native(join(place, "sub")) })), "<a>");
said(self, ["late", "aqui", "0"], { directory: native(join(place, "sub")) });
expect("começa na outra pasta", existsSync(join(place, "sub/aqui")), true);

if (windows) {
  for (const name of ["a.bat", "b.CMD", "c.bat.", "d.cmd "]) {
    writeFileSync(join(place, name.trimEnd().replace(/\.$/, "")), "@echo off\necho executou\n");
    expect(`${name} não é executado`, said(native(join(place, name)), ["x"]), failed("denied"));
  }
  expect("um só nome, com .exe", code(said("cmd", ["/c", "exit 7"])), "7");
  expect("um só nome, já com .exe", code(said("cmd.exe", ["/c", "exit 300000"])), "300000");
  // The process that stays does not prevent the return.
  // On Wine, whoever called us waits for it, because it inherits our error output on Linux. So the program is what measures.
  const back = start(["timed", "cmd", "", "", "", "", "/c", "start", "/b", self, "late", native(join(place, "ficou")), "4000"]).stdout.split("\n");
  expect("volta com outro ainda vivo", code(back[0]!), "0");
  holds("sem esperar por ele", Number(back[1]) < 3000, back);
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5000);
  expect("e ele continua", existsSync(join(place, "ficou")), true);
} else {
  const sh = (script: string, order: Order = {}) => said("sh", ["-c", script], order);
  const wait = (ms: number) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  expect("código", sh("exit 7"), "7|0|0||");
  expect("terminou por um sinal", sh("kill -9 $$"), "999|0|0||");
  expect("SIGPIPE volta ao que era", sh("yes | head -1; kill -PIPE $$"), "999|2|0|y\n|");
  expect("sem sinais bloqueados", sh("grep SigBlk /proc/self/status"), "0|25|0|SigBlk:\t0000000000000000\n|");
  expect("nenhum arquivo a mais", sh("ls /proc/self/fd | wc -l"), "0|2|0|4\n|"); // with that of ls
  expect("ambiente", sh("echo $TYPES_A", { variables: { TYPES_A: "é" } }), "0|3|0|é\n|");
  expect("sem permissão", said("/etc/passwd", []), failed("denied", 13));
  expect("pasta como programa", said("/etc", []), failed("denied", 13));
  expect("PATH com a pasta atual", said("atual", ["args"], { variables: { PATH: ":.:sub/..:/nada" } }), failed("notFound"));
  expect("PATH com a pasta inteira", output(said("atual", ["args", "a"], { variables: { PATH: `/nada:${place}` } })), "<a>");
  writeFileSync(join(place, "sub/fechado"), "#!/bin/sh\necho não\n", { mode: 0o644 });
  expect("PATH sem permissão", said("fechado", [], { variables: { PATH: join(place, "sub") } }), failed("denied", 13));
  // With one or more of the three outputs of the program closed, the new pipes take their numbers.
  for (const closed of ["<&-", ">&-", "2>&-", "<&- >&- 2>&-"]) {
    const target = join(place, "visto");
    rmSync(target, { force: true });
    run(["/bin/sh", "-c", `exec "$0" "$@" ${closed}`, file, "run", "sh", "oi", "", "", "", "-c", `cat > ${target}; echo a; echo b >&2`], "", { cwd: place });
    expect(`com ${closed}`, existsSync(target) && readFileSync(target, "utf8"), "oi");
  }
  // What stays alive does not prevent the return, nor is it ended.
  const left = Date.now();
  expect("volta com outro ainda vivo", sh("(sleep 1.5; echo > ficou) & echo pronto"), "0|7|0|pronto\n|");
  holds("sem esperar por ele", Date.now() - left < 1400, Date.now() - left);
  wait(2500);
  expect("e ele continua", existsSync(join(place, "ficou")), true);
  // The processes are those of the whole machine, so each copy of this test uses a time and an argument of its own.
  const mine = `${process.pid}${Date.now() % 1_000_000}`;
  const [late, inner, outer, kept] = [6, 7, 8, 9].map((digit) => `8639${digit}.${mine}`) as [string, string, string, string];
  const exact = (text: string) => text.replaceAll(".", "\\.");
  // Whoever leaves the group and the session, and loses the parent, also ends with the others. Those from outside do not.
  const other = run(["/bin/sh", "-c", `setsid sleep ${kept} >/dev/null 2>&1 & echo $!`]).stdout.trim();
  const alive = (text: string) => run(["/bin/sh", "-c", `ps -eo args | grep -c "^${exact(text)}$"`]).stdout.trim();
  // A chain, in which each process creates the next one and ends; a tree, in which all create others without stopping, up to
  // the limit of the user; and a process that goes on without its first thread. If one escapes, it ends
  // by itself in 30 s, so as not to take up all the process numbers of the machine.
  const runner = join(place, "corrente");
  const c = `#include <pthread.h>
#include <sys/resource.h>
#include <time.h>
#include <unistd.h>
static void *stay(void *x) { sleep(30); _exit(0); }
int main(int count, char **args) {
  pthread_t other;
  time_t end = time(0) + 30;
  if (args[1][0] == 'l') { pthread_create(&other, 0, stay, 0); pthread_exit(0); }
  if (args[1][0] == 's') setsid();
  if (args[1][0] == 'a') {
    struct rlimit limit = { 300, 300 };
    if (geteuid() == 0 && setreuid(65534, 65534) != 0) return 1; // o limite não vale para o administrador
    if (setrlimit(RLIMIT_NPROC, &limit) != 0) return 1;
    while (time(0) < end) fork();
    return 0;
  }
  while (time(0) < end) if (fork() > 0) _exit(0);
}
`;
  const compiled = run(["clang", "-O1", "-pthread", "-x", "c", "-", "-o", runner], c);
  if (compiled.exit !== 0 && !process.argv.includes("--partial")) expect("clang", compiled.stderr || compiled.failure, "");
  const escapes = compiled.exit !== 0 ? [] : [
    ["corrente", `'${runner}' c ${outer} & sleep ${outer}`],
    ["duas correntes em outras sessões", `for i in 1 2; do '${runner}' s ${outer} & done; sleep ${outer}`],
    ["uma árvore que cresce até o limite", `'${runner}' a ${outer} & sleep ${outer}`],
    ["sem a primeira linha de execução", `'${runner}' l ${outer} & sleep ${outer}`],
  ];
  for (const [name, script] of [
    ...escapes,
    ["setsid", `setsid sleep ${outer} & sleep ${outer}`],
    ["dois fork e setsid", `(setsid sh -c '(sleep ${outer} &) ; sleep ${outer}' &) ; sleep ${outer}`],
    ["ignora os sinais", `trap '' TERM HUP INT; (setsid sh -c "trap '' TERM HUP; while :; do sleep ${outer}; done" &); while :; do sleep ${outer}; done`],
    ["cria outros sem parar", `f() { while :; do (setsid sleep ${outer} &); sleep 0.002; done; }; f & f & f`],
    ["para o intermediário", `kill -STOP $PPID; sleep ${outer}`],
    ["para o intermediário, sem descanso", `(while :; do kill -STOP $PPID; done) & sleep ${outer}`],
    ["nome com parênteses", `cp /bin/sleep '${place}/a) S 1 (b'; ('${place}/a) S 1 (b' ${outer} &); sleep ${outer}`],
  ] as [string, string][]) {
    const from = Date.now();
    expect(`encerrados: ${name}`, sh(script, { timeout: 700 }), failed("timedOut"));
    holds(`logo: ${name}`, Date.now() - from < 9000, Date.now() - from);
    expect(`nenhum vivo: ${name}`, [alive(`sleep ${outer}`), run(["/bin/sh", "-c", `ps -eo args | grep "[ ]${exact(outer)}$" | wc -l`]).stdout.trim()], ["0", "0"]);
  }
  expect("os de fora continuam", alive(`sleep ${kept}`), "1");
  run(["kill", other]);
  // The caller is killed: the intermediary leaves, and the program goes on.
  run(["/bin/sh", "-c", `"$0" run sleep "" "" "" "" ${inner} & sleep 0.5; kill -9 $!; sleep 0.3`, file], "", { cwd: place });
  expect("nada de intermediários sem dono", run(["/bin/sh", "-c", `ps -eo args | grep -c "^${file}"`]).stdout.trim(), "0");
  run(["pkill", "-f", `^sleep ${exact(inner)}$`]);
  expect("sem zumbis nem canos a mais, em 300 vezes", said("true", [], { times: 300, before: ["/bin/sh", "-c", 'ulimit -n 16; exec "$0" "$@"'] }), Array(300).fill("0|0|0||").join("\n"));
  // With few free files, the program runs whole, or run says that it did not run.
  for (let most = 3; most <= 17; most++) {
    const few = (...words: string[]) => start(["run", ...words], { before: ["/bin/sh", "-c", `ulimit -n ${most}; exec "$0" "$@"`] }).stdout;
    const wanted = most < 11 ? ["falhou: other/24\n", "falhou: other/24\n"] : ["0|3|0|oi\n|\n", "falhou: notFound/2\n"];
    expect(`com ${most} arquivos`, [few("/bin/echo", "", "", "", "", "oi"), few("/bin/nao-existe", "", "", "", "")], wanted);
  }
  // The same with the input or the error output of the caller closed.
  for (const closed of ["<&-", "2>&-"]) {
    const words = [file, "run", "/bin/echo", "", "", "", "", "oi"];
    expect(`com ${closed}`, run(["/bin/sh", "-c", `exec "$0" "$@" ${closed}`, ...words], "", { cwd: place }).stdout, "0|3|0|oi\n|\n");
  }
  // Without the current directory, a path that starts in it does not lead to another program.
  const nowhere = `mkdir "${place}/sumiu"; cd "${place}/sumiu"; rmdir "${place}/sumiu"; exec "$0" "$@"`;
  const gone = (...words: string[]) => run(["/bin/sh", "-c", nowhere, file, "run", ...words], "", { cwd: place }).stdout;
  expect("sem a pasta atual", [gone("bin/echo", "", "", "", "", "oi"), gone("bin/echo", "", "/", "", "", "oi"), gone("/bin/echo", "", "", "", "", "oi"), gone("echo", "", "/", "", "", "oi")], ["falhou: notFound/2\n", "falhou: notFound/0\n", "0|3|0|oi\n|\n", "0|3|0|oi\n|\n"]);

  if (run(["strace", "-V"]).exit !== 0) {
    console.log("NÃO RODOU a falha de cada chamada ao sistema: precisa do strace");
    if (!process.argv.includes("--partial")) failures++;
  } else {
    // Only in the process that calls run: without -f, strace does not follow the others.
    const log = join(folder, "strace.txt");
    const CALLS = ["pipe2", "fork", "poll", "read", "write", "close", "ioctl", "fcntl", "access", "stat", "wait4", "rt_sigprocmask", "getcwd"];
    let forced = 0;
    for (const words of [["cat", "olá", "", "2000", ""], ["./atual", "", "", "2000", "", "args"], ["sleep", "", "", "50", "", late], ["yes", "", "", "2000", "1000", mine]]) {
      const args = ["run", ...words];
      start(args, { before: ["strace", "-o", log] });
      const lines = readFileSync(log, "utf8").split("\n");
      const seen: Record<string, number> = {};
      for (const line of lines.slice(lines.findIndex((line) => line.startsWith("execve(")) + 1)) {
        const call = line.match(/^(\w+)\(/)?.[1] ?? "";
        const count = seen[call] = (seen[call] ?? 0) + 1;
        if (!CALLS.includes(call) || count > 12 || /^write\([12],/.test(line)) continue;
        const result = start(args, { before: ["strace", "-o", log, "-e", `inject=${call}:error=EIO:when=${count}`] });
        forced++;
        const name = `${words[0]}, ${call} número ${count}`;
        // What fails because of the call brings its number. What std decides by itself, such as the timeout, brings 0.
        holds(`${name}: número`, !/^falhou: (other|denied|notFound)\/(?!5$)/m.test(result.stdout) || call === "wait4" || call === "read", result.stdout);
        expect(`${name}: fim`, [result.exit, result.stderr.startsWith(LIVE) || result.stderr], [0, true]);
        const open: string[] = [];
        for (const step of readFileSync(log, "utf8").split("\n")) {
          const pair = step.match(/^pipe2\(\[(\d+), (\d+)\].* = 0$/);
          if (pair) open.push(pair[1]!, pair[2]!);
          const closed = step.match(/^close\((\d+)\)/)?.[1];
          if (closed !== undefined) open.includes(closed) ? open.splice(open.indexOf(closed), 1) : open.push(`${closed} fechado de novo`);
        }
        expect(`${name}: canos abertos no fim`, open, []);
      }
    }
    // If wait4 fails, nobody waits for the intermediary, which still ends the others. None of these programs ends
    // by itself before the timeout, so waiting longer does not hide one that stayed.
    let left = "";
    for (let i = 0; i === 0 || (left !== "" && i < 100); i++) {
      wait(100);
      left = run(["/bin/sh", "-c", `ps -eo stat,etimes,args | grep "^[^ ]* *[0-9]* \\(yes ${mine}$\\|sleep ${exact(late)}$\\|${file}\\)"`]).stdout;
    }
    expect("nada vivo depois das falhas", left, "");
    console.log(`${forced} falhas forçadas`);
  }
}

if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${checks} verificações, ${failures} falhas`);
process.exitCode = failures === 0 ? 0 : 1;
