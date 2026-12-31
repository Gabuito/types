// Confere std/memory e a memória que volta ao sistema: os números, uma coleta pedida, cada espera longa depois de um
// pico, um servidor sem pedidos e o limite do contêiner. No Linux, o limite é o de grupos de mentira, montados com
// `unshare` em um espaço próprio, e o de um grupo de verdade, onde se pode criar um; no Windows, o de um job, que o
// Wine aceita e não guarda.
// Uso: node compiler/test/memory.ts [--wine] [--work PASTA]
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, rmdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { exe, root, windows, wine, workFolder } from "./system.ts";

const folder = workFolder("memory");
const MIB = 1024 * 1024;
let checks = 0;
let failures = 0;
const notes: string[] = [];
function expect(name: string, actual: unknown, wanted: unknown, more = ""): void {
  checks++;
  if (JSON.stringify(actual) === JSON.stringify(wanted)) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${JSON.stringify(wanted)}\n  obtido:   ${JSON.stringify(actual)}\n${more}`);
}

const target = windows ? "windows-x64" : "linux-x64";
const compiler = join(root, process.platform === "win32" ? "build/windows-x64/types.exe" : "build/linux-x64/types");
const program = join(folder, `memory${exe}`);
copyFileSync(join(import.meta.dirname, "memory.ty"), join(folder, "memory.ty"));
const built = run([compiler, "build", join(folder, "memory.ty"), "-o", program, "--target", target]);
if (built.exit !== 0) throw new Error(built.stderr);

interface Ended { code: number | string | null; out: string; errors: string }
// Começa o programa. feed recebe quem o começou e o que ele já escreveu, a cada pedaço.
function start(command: string[], feed?: (child: ReturnType<typeof spawn>, soFar: string) => void): Promise<Ended> {
  const whole = wine === null ? command : [...wine.prefix, wine.loader, ...command];
  return new Promise((done) => {
    const child = spawn(whole[0]!, whole.slice(1), { cwd: folder, stdio: "pipe", timeout: 100_000, killSignal: "SIGKILL" });
    let [out, errors] = ["", ""];
    child.stdout.on("data", (data) => { out += data; feed?.(child, out + errors); });
    child.stderr.on("data", (data) => { errors += data; feed?.(child, out + errors); });
    child.stdin.on("error", () => {});
    if (feed === undefined) child.stdin.end();
    child.on("close", (code, signal) => done({ code: signal ?? code, out: out.replaceAll("\r", ""), errors: errors.replaceAll("\r", "") }));
  });
}
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
const processOf = (text: string, name: string) => Number(new RegExp(`^${name} .*process=(\\d+)$`, "m").exec(text)?.[1] ?? NaN);
// O pico passou de 300 MiB e o fim ficou abaixo de 32 MiB.
function lowered(name: string, ended: Ended) {
  const [peak, end] = [processOf(ended.out, "peak"), processOf(ended.out, "end")];
  expect(name, [ended.code, peak >= 300 * MIB, end < 32 * MIB], [0, true, true], `${ended.out}${ended.errors}`);
}

// ---------------------------------------------------------------- cada caso
const jobs: (() => Promise<void>)[] = [];
jobs.push(async () => {
  const ended = await start([program, "stats"]);
  expect("os números", [ended.code, ended.out, ended.errors], [0, "true\n".repeat(6), ""]);
});
// "seen": uma coleta viu o pico ainda vivo. "no": foi embora sem ser visto.
for (const seen of ["seen", "no"]) {
  jobs.push(async () => lowered(`collectMemory, ${seen}`, await start([program, "collect", seen])));
  jobs.push(async () => lowered(`sleep, ${seen}`, await start([program, "idle", "sleep", program, seen])));
  jobs.push(async () => lowered(`run, ${seen}`, await start([program, "idle", "run", program, seen])));
  jobs.push(async () => {
    let waited: Promise<void> | null = null;
    lowered(`accept, ${seen}`, await start([program, "idle", "accept", program, seen], (_, soFar) => {
      const port = /port (\d+)/.exec(soFar);
      if (port === null || waited !== null) return;
      waited = pause(2000).then(() => fetch(`http://127.0.0.1:${port[1]}/`)).then(() => {}, () => {});
    }));
  });
  // No Windows, esperar pela entrada não coleta.
  if (!windows) jobs.push(async () => {
    let step = 0;
    lowered(`readLine, ${seen}`, await start([program, "idle", "line", program, seen], (child, soFar) => {
      if (step === 0 && soFar.includes("b")) { step = 1; void pause(2000).then(() => child.stdin!.end("fim\n")); }
    }));
  });
  jobs.push(async () => {
    let asked: Promise<void> | null = null;
    let sizes: number[] = [];
    await start([program, "serve"], (child, soFar) => {
      const port = /port (\d+)/.exec(soFar);
      if (port === null || asked !== null) return;
      const ask = async (path: string) => Number(await (await fetch(`http://127.0.0.1:${port[1]}${path}`, { headers: { connection: "close" } })).text());
      asked = (async () => {
        for (let i = 0; i < 2; i++) { // o segundo pico usa o que voltou ao sistema
          const during = await ask(seen === "seen" ? "/seen" : "/peak");
          await pause(2000);
          sizes.push(during, await ask("/now"));
        }
      })().catch(() => { sizes = []; }).finally(() => ask("/stop").catch(() => {}));
    });
    expect(`servidor sem pedidos, ${seen}`, sizes.map((one, i) => (i % 2 === 0 ? one >= 300 * MIB : one < 32 * MIB)), [true, true, true, true], `${sizes}`);
  });
}

// Depois de devolver, um servidor não coleta de novo se nada recebeu, nem em quase toda espera se tem muito vivo e pouca
// carga: seis esperas de mais de um segundo, com um pedido pequeno, ou um que cria 1 MiB, entre elas.
for (const [first, path] of [["/peak", "/count"], ["/cache", "/count"], ["/cache", "/little"]] as const) {
  jobs.push(async () => {
    let asked: Promise<void> | null = null;
    let counts: number[] = [];
    await start([program, "serve"], (_, soFar) => {
      const port = /port (\d+)/.exec(soFar);
      if (port === null || asked !== null) return;
      const ask = async (path: string) => Number(await (await fetch(`http://127.0.0.1:${port[1]}${path}`, { headers: { connection: "close" } })).text());
      asked = (async () => {
        const before = await ask("/count");
        await ask(first);
        const built = await ask("/count");
        await pause(4000);
        counts.push(built - before, await ask("/count") - built);
        const settled = built + counts[1]!;
        for (let i = 0; i < 6; i++) { await ask(path); await pause(1500); }
        counts.push(await ask("/count") - settled);
      })().catch(() => { counts = []; }).finally(() => ask("/stop").catch(() => {}));
    });
    expect(`${first} e depois ${path}: coletas na primeira espera e nas seis seguintes`, counts.slice(1), [1, 0], `${counts}`);
  });
}

// ---------------------------------------------------------------- o limite
// O que cada um faz com 200 MiB: juntar termina com 105 perto dele, criar sem guardar segue, alloc é recusado, e uma
// cópia grande usa o que está livre em pedaços menores.
async function limited(name: string, limit: number, command: (...args: string[]) => string[]) {
  const [hoard, churn, manual, holes] = await Promise.all(["hoard", "churn", "manual", "holes"].map((one) => start(command(program, one))));
  const near = (value: number) => value > limit * 0.75 && value < limit;
  const last = (text: string) => Number(text.trimEnd().split("\n").at(-1));
  expect(`${name}: juntar`, [hoard!.code, hoard!.errors.startsWith("memory exhausted\n"), near(last(hoard!.out))], [105, true, true], hoard!.out.slice(-60) + hoard!.errors);
  const [total, most] = churn!.out.trimEnd().split(" ").map(Number);
  expect(`${name}: criar sem guardar`, [churn!.code, total, most! < limit], [0, 20000, true], churn!.out + churn!.errors);
  expect(`${name}: copiar com a memória em pedaços`, [holes!.code, holes!.out], [0, `${80 * MIB + 120}\n`], holes!.errors);
  const lines = manual!.out.trimEnd().split("\n");
  expect(`${name}: alloc`, [manual!.code, lines.at(-1), near(Number(lines.at(-2)))], [0, "recusada", true], manual!.out.slice(-60) + manual!.errors);
}
const quoted = (text: string) => `'${text.replaceAll("'", "'\\''")}'`;
let fakes = 0;
// Um /sys/fs/cgroup com estes arquivos, e um /proc/self/cgroup com este texto.
function faked(name: string, own: string, files: Record<string, string>, limit: number) {
  const place = join(folder, `grupos-${fakes++}`);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(place, path, ".."), { recursive: true });
    writeFileSync(join(place, path), text);
  }
  writeFileSync(`${place}.txt`, own);
  return () => limited(name, limit, (...args) => ["unshare", "-m", "sh", "-c",
    `mount --bind ${quoted(place)} /sys/fs/cgroup && mount --bind ${quoted(`${place}.txt`)} /proc/$$/cgroup && exec ${args.map(quoted).join(" ")}`]);
}
if (!windows) {
  const can = run(["unshare", "-m", "true"]).exit === 0;
  if (!can) notes.push("sem unshare: os grupos de mentira não foram conferidos");
  const limit = 200 * MIB;
  if (can) {
    jobs.push(faked("segunda versão", "0::/a/b\n", { "a/b/memory.max": `${limit}\n`, "a/memory.max": "max\n" }, limit));
    jobs.push(faked("grupo de fora menor", "0::/a/b\n", { "a/b/memory.max": "max\n", "a/memory.max": `${limit}\n` }, limit));
    jobs.push(faked("dentro de um contêiner", "0::/../longe\n", { "memory.max": `${limit}\n` }, limit));
    jobs.push(faked("primeira versão", "5:cpu:/x\n4:memory:/a\n1:name=systemd:/\n", { "memory/a/memory.limit_in_bytes": `${limit}\n`, "memory/memory.limit_in_bytes": "9223372036854771712\n" }, limit));
  }
  if (can) {
    // Mais que os 4095 bytes lidos, e o corte cai antes do primeiro `:` de uma linha, ou dentro de `memory`.
    const line = "4:memory:/a\n";
    for (const [name, cut] of [["no número", "123456789:cpu:/x\n"], ["no nome", "7:memory:/x\n"]] as const) {
      const long = `${line}9:pids:/${"p".repeat(4095 - line.length - 9 - 4)}\n`;
      jobs.push(faked(`arquivo cortado ${name}`, long + cut.repeat(300), { "memory/a/memory.limit_in_bytes": `${limit}\n` }, limit));
    }
  }
  // Um grupo de verdade: o sistema encerra quem passa do limite.
  const real = `/sys/fs/cgroup/memory/types-memory-${process.pid}`;
  let made = false;
  try { mkdirSync(real); writeFileSync(join(real, "memory.limit_in_bytes"), `${limit}`); made = true; } catch { notes.push("sem um grupo de verdade para criar"); }
  if (made) jobs.push(async () => {
    // Um por vez, porque os três dividiriam o mesmo limite.
    for (const one of ["hoard", "churn", "manual"]) {
      const ended = await start(["sh", "-c", `echo $$ > ${real}/cgroup.procs && exec ${quoted(program)} ${one}`]);
      expect(`grupo de verdade: ${one}`, ended.code, one === "hoard" ? 105 : 0, ended.out.slice(-60) + ended.errors);
    }
    try { rmdirSync(real); } catch { notes.push(`${real} ficou`); }
  });
} else {
  const holder = join(folder, "job.exe");
  if (wine !== null) run(["x86_64-w64-mingw32-gcc", "-O1", "-Wall", "-Werror", "-o", holder, join(import.meta.dirname, "memory.c")]);
  else if (process.env.TYPES_TEST_JOB !== undefined) copyFileSync(process.env.TYPES_TEST_JOB, holder);
  const kept = existsSync(holder) ? (await start([holder, "conjunto", `${200 * MIB}`, program, "wait"])).code : null;
  if (kept !== 0) notes.push(kept === 6 ? "o Wine não guarda o limite de um job, que não foi conferido" : `job.exe terminou com ${kept}: o limite não foi conferido`);
  if (kept !== 0 && kept !== 6 && wine !== null) failures++;
  if (kept === 0) for (const kind of ["processo", "conjunto"]) jobs.push(() => limited(`job, ${kind}`, 200 * MIB, (...args) => [holder, kind, `${200 * MIB}`, ...args]));
}

await Promise.all(Array.from({ length: 3 }, async () => {
  for (let job = jobs.shift(); job !== undefined; job = jobs.shift()) await job();
}));
console.log(`${checks} verificações, ${failures} falhas${notes.map((one) => `; ${one}`).join("")}`);
process.exit(failures ? 1 : 0);
