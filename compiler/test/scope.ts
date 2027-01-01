// Each option of `scope` asks the system what it did: how many threads there are, on which cores they run, with what priority
// and with what stack, and that none is left at the end. Wine does not give these numbers: for Windows, use a machine with it.
// Usage: node compiler/test/scope.ts [--speed]
// With --speed, only measures the sum with one and with four threads, which asks for four free cores.
import { type ChildProcessWithoutNullStreams, spawn, spawnSync } from "node:child_process";
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { join } from "node:path";
import { compiler, exe, windows, wine, workFolder } from "./system.ts";

if (wine) throw new Error("o Wine não diz em que núcleos e com que prioridade uma thread roda");
const folder = workFolder("scope");
let failures = 0;
const expect = (name: string, actual: unknown, wanted: unknown) => {
  const [a, b] = [JSON.stringify(actual), JSON.stringify(wanted)];
  if (a === b) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${b}\n  obtido:   ${a}`);
};
function build(name: string, source: string): string {
  const program = join(folder, name + exe);
  writeFileSync(join(folder, `${name}.ty`), source);
  const built = spawnSync(compiler, ["build", join(folder, `${name}.ty`), "-o", program], { encoding: "utf8" });
  if (built.status !== 0) throw new Error(built.stderr);
  return program;
}

if (process.argv.includes("--speed")) {
  const program = build("soma", `import { scope, Task, ThreadFailed } from "std/thread";
import { now } from "std/time";
function part(from: u64, to: u64): u64 { let all: u64 = 0; for (let i = from; i < to; i++) { all = (all * 3 + i) & 0xffffffffffff; } return all & 1023; }
function work(threads: u32): u64 throws ThreadFailed uses thread.start {
  return try scope((ref tasks) => {
    const all: Task<u64>[] = [];
    const size: u64 = 1_200_000_000 / u64(threads);
    for (let i: u64 = 0; i < u64(threads); i++) { const from = i * size; all.push(try tasks.spawn(() => part(from, from + size))); }
    let sum: u64 = 0;
    for (const t of all) { sum += t.join(); }
    return sum;
  });
}
export function main(): void uses io.out, thread.start, time.read {
  for (const threads of [u32(1), 4, 1, 4, 1, 4]) {
    const start = now();
    try { const s = try work(threads); print(\`\${threads} \${now() - start} \${s}\`); } catch (e) { switch (e.kind) { case "ThreadFailed": print("sem thread"); break; } }
  }
}
`);
  const times = spawnSync(program, [], { encoding: "utf8" }).stdout.trim().split("\n").map((line) => line.split(" ").map(Number));
  const best = (threads: number) => Math.min(...times.filter((one) => one[0] === threads).map((one) => one[1]!));
  console.log(`uma thread: ${best(1)} ms; quatro: ${best(4)} ms; ${(best(1) / best(4)).toFixed(2)} vezes`);
  rmSync(folder, { recursive: true });
  process.exit(best(1) >= 3 * best(4) ? 0 : 1);
}

// ---------------------------------------------------------------- what the system says of each thread

interface Thread { id: number; cores: string; level: number }
const script = `
Add-Type -TypeDefinition @"
using System; using System.Runtime.InteropServices;
public static class Look {
  [DllImport("kernel32.dll")] static extern IntPtr OpenThread(uint access, bool inherit, uint id);
  [DllImport("kernel32.dll")] static extern UIntPtr SetThreadAffinityMask(IntPtr thread, UIntPtr mask);
  [DllImport("kernel32.dll")] static extern int GetThreadPriority(IntPtr thread);
  public static string At(uint id, ulong all) {
    IntPtr thread = OpenThread(0x60, false, id);
    ulong mask = (ulong)SetThreadAffinityMask(thread, (UIntPtr)all);
    SetThreadAffinityMask(thread, (UIntPtr)mask);
    return id + " " + mask + " " + GetThreadPriority(thread);
  }
}
"@
while ($p = [Console]::ReadLine()) { foreach ($t in [Diagnostics.Process]::GetProcessById([int]$p).Threads) { [Look]::At($t.Id, ALL) }; "fim" }
`;
const allCores = cpus().map((_, i) => i);
// A single PowerShell, which answers each process number: starting it takes seconds.
let [shell, answer] = [null as ChildProcessWithoutNullStreams | null, ""];
async function threadsOf(pid: number): Promise<Thread[]> {
  if (windows) {
    if (shell === null) {
      const file = join(folder, "threads.ps1");
      writeFileSync(file, script.replace("ALL", String(allCores.reduce((mask, i) => mask + 2 ** i, 0))));
      shell = spawn("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", file]);
      shell.stdout.on("data", (more) => (answer += more));
      shell.stderr.on("data", (more) => process.stdout.write(more));
    }
    answer = "";
    shell.stdin.write(`${pid}\r\n`);
    for (let tries = 0; !answer.includes("fim") && tries < 12_000; tries++) await new Promise((done) => setTimeout(done, 10));
    return answer.trim().split(/\r?\n/).filter((line) => /^\d+ \d+ -?\d+$/.test(line)).map((line) => {
      const [id, mask, level] = line.split(" ").map(Number) as [number, number, number];
      return { id, cores: allCores.filter((i) => Math.floor(mask / 2 ** i) % 2 === 1).join(","), level };
    });
  }
  return readdirSync(`/proc/${pid}/task`).map(Number).sort((a, b) => a - b).map((id) => {
    const cores = /^Cpus_allowed_list:\s*(.*)$/m.exec(readFileSync(`/proc/${pid}/task/${id}/status`, "utf8"))![1]!;
    const list = cores.split(",").flatMap((part) => { const [from, to] = part.split("-").map(Number); return Array.from({ length: (to ?? from!) - from! + 1 }, (_, i) => from! + i); });
    return { id, cores: list.join(","), level: Number(readFileSync(`/proc/${pid}/task/${id}/stat`, "utf8").replace(/^.*\) /, "").split(" ")[16]) };
  });
}

// Three tasks wait, the system is looked at, a line of the input releases them, and it is looked at again.
async function look(name: string, options: string, errors: string[], ...command: string[]): Promise<[Thread[], Thread[], Thread[]]> {
  const program = build(name, `import { Atomic, scope, ThreadFailed${errors.map((one) => `, ${one}`).join("")} } from "std/thread";
import { sleep } from "std/time";
function wait(): void throws ReadFailed uses io.in { try readLine(); }
function work(): void throws ThreadFailed | ReadFailed${errors.map((one) => ` | ${one}`).join("")} uses thread.start, io.in, io.out, time.sleep {
  const isOpen = new Atomic<boolean>(false);
  const here = new Atomic<u32>(0);
  print("antes");
  try wait();
  try scope({ ${options} }, (ref tasks) => {
    for (let i: u32 = 0; i < 3; i++) { try tasks.spawn(() => { here.update((n) => n + 1); while (!isOpen.read()) { sleep(1); } }); }
    while (here.read() !== 3 && tasks.stats().waiting === 0) { sleep(1); }
    sleep(50);
    print("durante");
    try wait();
    isOpen.write(true);
  });
  print("depois");
  try wait();
}
export function main(): void uses thread.start, io.in, io.out, time.sleep {
  try { try work(); } catch (e) { switch (e.kind) { ${["ThreadFailed", "ReadFailed", ...errors].map((one) => `case "${one}": print("${one}"); break;`).join(" ")} } }
}
`);
  const child = spawn(command[0] ?? program, [...command.slice(1), ...(command.length > 0 ? [program] : [])]);
  let text = "";
  child.stdout.on("data", (more) => (text += more));
  const ended = new Promise((done) => child.on("close", done));
  const seen: Thread[][] = [];
  for (const moment of ["antes", "durante", "depois"]) {
    for (let tries = 0; !text.includes(moment) && tries < 2000; tries++) await new Promise((done) => setTimeout(done, 5));
    if (!text.includes(moment)) { failures++; console.log(`FALHOU ${name}: não chegou a "${moment}": ${text}`); break; }
    seen.push(await threadsOf(child.pid!));
    child.stdin.write("\n");
  }
  child.stdin.end();
  await ended;
  return [seen[0] ?? [], seen[1] ?? [], seen[2] ?? []];
}
// The threads that were not there before.
const added = (before: Thread[], now: Thread[]) => now.filter((one) => !before.some((other) => other.id === one.id));

const last = allCores.length - 1;
const cases: [string, string, string[], number, (one: Thread, base: Thread) => boolean][] = [
  ["nada", "", [], 3, (one, base) => one.cores === base.cores && one.level === base.level],
  ["threads", "threads: 2", [], 2, (one, base) => one.cores === base.cores && one.level === base.level],
  ["cores", `cores: [${last}]`, ["InvalidCores"], 3, (one, base) => one.cores === String(last) && one.level === base.level],
  ["baixa", 'priority: "low"', ["PermissionDenied"], 3, (one, base) => one.cores === base.cores && one.level === base.level + (windows ? -1 : 10)],
  ["normal", 'priority: "normal"', ["PermissionDenied"], 3, (one, base) => one.level === base.level],
  ["alta", 'priority: "high"', ["PermissionDenied"], 3, (one, base) => one.level === base.level + (windows ? 1 : -5)],
];
for (const [name, options, errors, count, isRight] of cases) {
  const [before, during, after] = await look(name, options, errors);
  const base = before[0]!;
  const ours = added(before, during);
  expect(`${name}: quantas threads`, ours.length, count);
  expect(`${name}: as do scope`, ours.filter((one) => !isRight(one, base)), []);
  expect(`${name}: a que o abriu não muda`, during.filter((one) => one.id === base.id), [base]);
  expect(`${name}: nenhuma sobra`, added(before, after), []);
}
if (!windows && process.getuid!() === 0) { // without the right, the high priority is refused, and never ignored
  const program = join(folder, `alta${exe}`);
  const refused = spawnSync("setpriv", ["--reuid", "65534", "--clear-groups", "--inh-caps=-all", "--bounding-set=-all", program], { input: "\n\n\n", encoding: "utf8" });
  if (refused.error === undefined && !/setpriv/.test(refused.stderr)) expect("alta sem o direito", refused.stdout, "antes\nPermissionDenied\n");
}

if (!windows) { // in a pinned task, a scope without the option goes back to the cores of the process
  const program = build("dentro", `import { FileFailed, readText } from "std/fs";
import { InvalidCores, scope, ThreadFailed } from "std/thread";
function cores(): string uses fs.read { try { const all = try readText("/proc/thread-self/status"); return all.split("Cpus_allowed_list:")[1].split("\\n")[0].trim(); } catch (e) { switch (e.kind) { case "FileFailed": return "?"; } } }
function inside(): string throws ThreadFailed uses thread.start, fs.read { return try scope((ref inner) => { const t = try inner.spawn(() => cores()); return t.join(); }); }
function work(): string throws ThreadFailed | InvalidCores uses thread.start, fs.read { return try scope({ cores: [${last}] }, (ref tasks) => { const t = try tasks.spawn(() => \`\${cores()} \${try inside()} \${cores()}\`); return t.join(); }); }
export function main(): void uses io.out, thread.start, fs.read { try { print(\`\${try work()} \${cores()}\`); } catch (e) { switch (e.kind) { case "ThreadFailed": print("sem thread"); break; case "InvalidCores": print("sem o núcleo"); break; } } }
`);
  const [pinned, inner, again, whole] = spawnSync(program, [], { encoding: "utf8" }).stdout.trim().split(" ");
  expect("dentro de uma tarefa presa", [pinned, inner, again], [String(last), whole, String(last)]);
}

// The stack: the same computation fits in a large one and not in a small one.
for (const [size, exit] of [[65_536, 101], [1_048_576, 101], [67_108_864, 0]] as const) {
  const program = build(`pilha${size}`, `import { scope, ThreadFailed } from "std/thread";
function deep(n: u64): u64 { return n === 0 ? 0 : deep(n - 1) + n % 3; }
function work(): u64 throws ThreadFailed uses thread.start { return try scope({ stackSize: ${size} }, (ref tasks) => { const t = try tasks.spawn(() => deep(1_000_000)); return t.join(); }); }
export function main(): void uses io.out, thread.start { try { print(try work()); } catch (e) { switch (e.kind) { case "ThreadFailed": print("sem thread"); break; } } }
`);
  const ran = spawnSync(program, [], { encoding: "utf8" });
  expect(`pilha de ${size}`, [ran.status, ran.stdout.trim(), /D\d{4}/.exec(ran.stderr)?.[0] ?? ""], exit === 0 ? [0, "1000000", ""] : [101, "", "D0007"]);
}
(shell as ChildProcessWithoutNullStreams | null)?.kill();
rmSync(folder, { recursive: true });
console.log(`${cases.length} opções e 3 pilhas, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
