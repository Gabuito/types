// What does not end the process: a defect, an overflow of the stack or missing memory in a task of a scope that contains
// them, or in an answer of serve; the locks that they break; and repair at the limit of the memory.
// Usage: node compiler/test/contain.ts [--wine] [--only NAME]
import { spawn, type ChildProcess } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { connect } from "node:net";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, windows, wine, workFolder } from "./system.ts";

const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : null;
const folder = workFolder("contain");
let [checks, failures] = [0, 0];
function expect(name: string, actual: unknown, wanted: unknown, more = "") {
  checks++;
  if (JSON.stringify(actual) === JSON.stringify(wanted)) return;
  failures++;
  console.log(`FAILED ${name}\n  expected: ${JSON.stringify(wanted)?.slice(0, 600)}\n  found:    ${JSON.stringify(actual)?.slice(0, 600)}\n${more.slice(-1500)}`);
}
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

const build = (name: string) => ["", "--debug-alloc"].map((flag) => {
  const file = join(folder, `${name}${flag}${exe}`);
  const command = [compiler, "build", ...(flag ? [flag] : []), join(import.meta.dirname, `${name}.ty`), "-o", file];
  const built = run(wine ? [...wine.prefix, wine.loader, ...command] : command);
  if (built.exit !== 0) throw new Error(built.stderr);
  return { file, debug: flag !== "" };
});
const programs = build("contain");

// ---------------------------------------------------------------- with a limit of memory
const LIMIT = 64 * 1024 * 1024;
const HEAP = 400_000;
let limited: ((command: string[]) => string[]) | null = null;
if (!windows) {
  mkdirSync(join(folder, "group/a"), { recursive: true });
  writeFileSync(join(folder, "group/a/memory.max"), `${LIMIT}\n`);
  writeFileSync(join(folder, "own.txt"), "0::/a\n");
  if (run(["unshare", "-m", "true"]).exit === 0) limited = (command) => ["unshare", "-m", "sh", "-c",
    `mount --bind "$0/group" /sys/fs/cgroup && mount --bind "$0/own.txt" /proc/$$/cgroup && exec "$@"`, folder, ...command];
} else if (wine === null && process.env.TYPES_TEST_JOB !== undefined && existsSync(process.env.TYPES_TEST_JOB)) {
  const holder = join(folder, "job.exe");
  copyFileSync(process.env.TYPES_TEST_JOB, holder);
  limited = (command) => [holder, "processo", `${LIMIT}`, ...command];
}

interface Ended { exit: number | null; out: string; err: string }
function start(command: string[], isLimited: boolean, seen?: (out: string) => void, more: Record<string, string> = {}): { child: ChildProcess; ended: Promise<Ended> } {
  const own = isLimited ? limited!(command) : wine ? [...wine.prefix, ...Object.entries(more).map(([name, value]) => `${name}=${value}`), wine.loader, ...command] : command;
  const child = spawn(own[0]!, own.slice(1), { cwd: folder, env: { ...process.env, ...more }, timeout: 110_000, killSignal: "SIGKILL" });
  let [out, err] = ["", ""];
  child.stdout.on("data", (text) => { out += text; seen?.(out); });
  child.stderr.on("data", (text) => (err += text));
  return { child, ended: new Promise((done) => child.on("close", (exit) => done({ exit, out: out.replaceAll("\r", ""), err: err.replaceAll("\r", "") }))) };
}
const jobs: [string, () => Promise<void>][] = [];
const clean = (debug: boolean, err: string) => !debug || / live=0 /.test(err);

// ---------------------------------------------------------------- tasks
for (const { file, debug } of programs) {
  jobs.push([`kinds`, async () => {
    const ended = await start([file, "kinds"], false).ended;
    const one = [0, 1, 2, 3, 4, 5, 6, 7].map((kind) => `${kind} true true ${[2, 3, 7].includes(kind)}\n${[2, 3, 7].includes(kind) ? `false 0\n` : ""}`).join("");
    expect(`kinds ${debug}`, [ended.exit, ended.out, clean(debug, ended.err)], [0, one.repeat(3), true], ended.err);
    const messages = (text: string) => ended.err.split(text).length - 1;
    expect(`messages ${debug}`, [messages("defect D0001 "), messages("defect D0007 ")].every((n) => n > 0) || ended.err.slice(0, 3000), true);
  }]);
  if (limited !== null) jobs.push(["memories", async () => {
    const ended = await start([file, "memories"], true).ended;
    const one = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((kind) => `${kind} 0 ${kind === 1} ${[4, 5, 8].includes(kind)}\n${[1, 4, 5, 8].includes(kind) ? "false 0\n" : ""}true\ntrue\n`).join("");
    expect(`memories ${debug}`, [ended.exit, ended.out, clean(debug, ended.err)], [0, one.repeat(3), true], ended.err);
  }]);
}
// Kind 4 has the 50,000 Shared that the norm promises. The collection of the 100,000 of kind 5 needs a table larger than
// the reserve: it only passes on Linux, where the limit of this test is a file that the system does not enforce
if (limited !== null) for (const kind of windows ? [0, 1, 3, 4] : [0, 1, 3, 4, 5]) jobs.push(["repair", async () => {
  const ended = await start([programs[0]!.file, "repair", `${kind}`], true).ended;
  expect(`repair ${kind}`, [ended.exit, ended.out], [0, `${kind === 3 ? "0\n" : ""}${kind} true\n`], ended.err);
}]);

// Each operation of an array, a Map or a Set is whole, in whole.ty. Nine of ten rounds have to end in what it repeats. With no
// memory that holds in a new process, of 12 rounds. In a long one, what the rounds before kept can make one end before the lock.
const parts = [["stack", 0, 924, 832], ...Array.from({ length: 8 }, (_, i) => ["memory", i * 12, 12, 11] as const), ["memory", 0, 132, 87]] as const;
for (const { file, debug } of build("whole")) for (const [kind, first, count, least] of parts) {
  if (kind === "memory" && limited === null) continue;
  jobs.push(["whole", async () => {
    const ended = await start([file, kind, `${first}`, `${count}`], kind === "memory").ended;
    const [, all, wrong, other] = /^(\d+) ended, \d+ before the operation, (\d+) wrong; not counted: \d+ before the lock, \d+ preparing, (\d+) other\n$/.exec(ended.out)?.map(Number) ?? [];
    expect(`whole ${kind} ${first} ${count} ${debug}`, [ended.exit, all! >= least, wrong, other, clean(debug, ended.err)], [0, true, 0, 0, true], ended.out.slice(0, 1000) + ended.err.slice(-500));
    console.log(`whole ${kind} ${first} ${count} ${debug}: ${ended.out.trimEnd().split("\n").at(-1)}`);
  }]);
}

// What std/thread does, where the stack or the memory ends, in edges.ty: its own locks are never left held.
for (const { file, debug } of build("edges")) for (const [kind, count] of [["stack", 8], ["memory", 8]] as const) {
  if (kind === "memory" && limited === null) continue;
  jobs.push(["edges", async () => {
    const ended = await start([file, kind, `${count}`], kind === "memory").ended;
    expect(`edges ${kind} ${debug}`, [ended.exit, ended.out, clean(debug, ended.err)], [0, `${count * 14} ended\n`, true], ended.err.slice(-500));
  }]);
}

// What ended scopes leave, in ended.ty: 80 more of them do not make the process grow.
for (const { file, debug } of build("ended").slice(0, 1)) jobs.push(["ended", async () => {
  const ended = await start([file], false).ended;
  const grown = ended.out.trimEnd().split("\n").map(Number);
  expect("memory of ended scopes", [ended.exit, grown.length, grown.every((bytes) => bytes < 2 * 1024 * 1024)], [0, 2, true], ended.out + ended.err.slice(-500));
}]);

// Large results, in results.ty: right, and nothing of them stays
for (const { file, debug } of build("results")) jobs.push(["results", async () => {
  const ended = await start([file], false).ended;
  const wanted = "2\n0 0 true true\n60000 another a text beside 2\n60000 a text that is shared another\ntrue\ntrue true 0\n0\ntrue\n";
  expect(`results ${debug}`, [ended.exit, ended.out, ended.err.split("defect D0001 ").length - 1, clean(debug, ended.err)], [0, wanted, 1, true], ended.out + ended.err.slice(-500));
}]);

// The heaps of main and of the thread take what there is of these addresses, in powers of two, and leave too few for another one, or
// enough, in KiB.
if (process.platform === "linux" && !wine) for (const { file, debug } of build("results")) for (const few of [250_000, 500_000, 700_000]) jobs.push(["results", async () => {
  const ended = await start(["/bin/sh", "-c", `ulimit -v ${few}; exec "$0" few`, file], false).ended;
  const wanted = "2\n0 0 true true\n60000 another a text beside 2\n60000 a text that is shared another\n14000000\n";
  expect(`results ${few} ${debug}`, [ended.exit, ended.out, clean(debug, ended.err)], [0, wanted, true], ended.out + ended.err.slice(-500));
}]);

// The stacks of several tasks end at the same moment, in together.ty: none of them ends the process.
for (const { file, debug } of build("together")) jobs.push(["together", async () => {
  const ended = await start([file], false).ended;
  expect(`together ${debug}`, [ended.exit, ended.out, ended.err.split("defect D0007 ").length - 1, clean(debug, ended.err)], [0, "all ended\n", 1200, true], ended.err.slice(-500));
}]);

// What a task or the body of a scope takes, in taken.ty: the heap of main ends at each step before they start, or after it.
for (const { file, debug } of build("taken")) if (debug) jobs.push(["taken", async () => {
  const ended = await start([file, `${HEAP}`], false, undefined, { TYPES_HEAP_LIMIT: `${HEAP}` }).ended;
  const kinds = [...ended.out.matchAll(/^\d+ \d+ (\d+) (\d+)$/gm)].map(([, stopped, lost]) => [Number(stopped) > 50, lost]);
  expect("taken", [ended.exit, kinds, clean(debug, ended.err)], [0, Array(12).fill([true, "0"]), true], ended.out + ended.err.slice(-500));
}]);

// The steps around what a program writes, in scarce.ty: a result, an error, a region, a Mutex and a repair with no memory for it.
for (const { file, debug } of build("scarce")) {
  const isLeft = (err: string) => / live=0 /.test(err);
  const wanted: [string, string, number][] = [["contained", "HTTP/1.1 500\nend\n", 0], ["plain", "", 101]];
  if (limited !== null) wanted.push(["result", "7\nend\n", 0], ["error", "7\nend\n", 0], ["queued", "7\nend\n", 0], ["queued-own", "7\nend\n", 0], ["given", "true\nend\n", 0], ["given-async", "true\nend\n", 0], ["parked", "4\nend\n", 0], ["noted", "HTTP/1.1 200 OK true 0\nend\n", 0], ["region", "40000000\nend\n", 0], ["large", "true true 30\nend\n", 0],
    ["mutex", "40000000\nend\n", 0], ["thrown", "1500000\nend\n", 0], ["fallen", "1500000\nend\n", 0]);
  for (const [kind, out, exit] of wanted) jobs.push(["scarce", async () => {
    const ended = await start([file, kind], limited !== null).ended;
    if (kind.startsWith("given")) { // it says how the memory ended, and the defect is that of its result
      const left = /^(one|none) left\n/.exec(ended.out)?.[1];
      console.log(`scarce ${kind} ${debug}: ${left} left`);
      ended.out = left !== undefined && ended.err.includes("memory exhausted") ? ended.out.slice(left.length + 6) : `not tested: ${ended.out}`;
    }
    expect(`scarce ${kind} ${debug}`, [ended.exit, ended.out, exit !== 0 || !debug || isLeft(ended.err)], [exit, out, true], ended.err);
  }]);
  // What a task takes and returns with an owner, with a few blocks left: the memory ends before the task, as it opens, or not at all.
  if (limited !== null) jobs.push(["scarce", async () => {
    const found = { 200: 0, 503: 0 };
    for (const way of ["plain", "broken", "cancelled", "untaken", "many"]) for (const left of [0, 2, 3, 4, 25010]) {
      const ended = await start([file, "handed", way, `${left}`], true).ended;
      const status = /^(200|503) 0 true\nend\n$/.exec(ended.out)?.[1] as "200" | "503" | undefined;
      expect(`scarce handed ${way} ${left} ${debug}`, [ended.exit, status !== undefined, !debug || isLeft(ended.err)], [0, true, true], ended.out + ended.err);
      if (status !== undefined) found[status]++;
    }
    console.log(`scarce handed ${debug}: ${found[200]} started, ${found[503]} did not`);
    expect(`scarce handed, both ends ${debug}`, found[200] > 0 && found[503] > 0, true);
  }]);
}

// ---------------------------------------------------------------- answers
const over = (port: number) => new Promise<boolean>((done) => {
  const socket = connect(port, "127.0.0.1", () => { socket.destroy(); done(false); }).on("error", () => done(true));
});
function ask(port: number, path: string, size = 0): Promise<string> {
  return new Promise((done) => {
    const socket = connect(port, "127.0.0.1");
    let text = "";
    socket.on("data", (data) => (text += data));
    socket.on("error", () => {});
    socket.on("close", () => done(text === "" ? "closed" : `${text.slice(9, 12)} ${text.split("\r\n\r\n")[1]}`));
    socket.write(`${size ? "POST" : "GET"} ${path} HTTP/1.1\r\nHost: a\r\nConnection: close\r\n${size ? `Content-Length: ${size}\r\n` : ""}\r\n`);
    if (size) socket.write(Buffer.alloc(size, 65));
  });
}
function serving(name: string, contains: boolean, isLimited: boolean, debug: boolean, act: (port: number) => Promise<void>, check: (ended: Ended) => void): void {
  jobs.push([name, async () => {
    let found: (port: number) => void = () => {};
    const port = new Promise<number>((done) => (found = done));
    const { child, ended } = start([programs[debug ? 1 : 0]!.file, "serve", `${contains}`], isLimited, (out) => {
      const seen = /port (\d+)\r?\n/.exec(out);
      if (seen !== null) found(Number(seen[1]));
    });
    const first = await Promise.race([port, ended]);
    if (typeof first === "number") await act(first);
    await Promise.race([ended, pause(5000)]);
    child.kill("SIGKILL");
    check(await ended);
  }]);
}
for (const debug of [false, true]) serving("answers", true, false, debug, async (port) => {
  for (let i = 0; i < 3; i++) {
    expect("index", await ask(port, "/index?secret=1"), "500 500 Internal Server Error\n");
    expect("deep", await ask(port, "/deep"), "500 500 Internal Server Error\n");
    expect("after them", await ask(port, "/"), "200 ok");
  }
  await ask(port, "/stop");
}, ({ exit, out, err }) => {
  expect(`answers ${debug}`, [exit, out.endsWith("stopped\n"), err.includes("  in the answer to GET /index\n"), err.includes("secret"), clean(debug, err)], [0, true, true, false, true], err);
});
serving("stops", false, false, false, async (port) => expect("without containing", await ask(port, "/index"), "closed"), ({ exit, err }) =>
  expect("exit without containing", [exit, err.includes("in the answer to")], [101, false], err));
if (limited !== null) {
  for (const debug of [false, true]) serving("full", true, true, debug, async (port) => {
    for (let i = 0; i < 3; i++) {
      expect("memory", (await ask(port, "/memory")).slice(0, 3), "503");
      expect("after it", await ask(port, "/"), "200 ok");
    }
    // No memory for a copy out of a Mutex: after it, the area of the thread still collects by itself
    await ask(port, "/fill");
    expect("copy", (await ask(port, "/out")).slice(0, 3), "503");
    await ask(port, "/repair");
    const churned = Number((await ask(port, "/churn")).slice(4));
    expect("collects after a copy", churned > 0 && churned < 30_000_000 || churned, true);
    // Bodies that never end, which together are larger than the memory
    const closed: number[] = [];
    const all = Array.from({ length: 120 }, (_, i) => {
      const socket = connect(port, "127.0.0.1");
      socket.on("error", () => {}).on("close", () => closed.push(i));
      socket.write("POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 1048576\r\n\r\n");
      socket.write(Buffer.alloc(1_000_000, 65));
      return socket;
    });
    await pause(3000);
    expect("connections", closed.length > 0 && closed.length < 120 || closed.length, true);
    expect("with them", await ask(port, "/"), "200 ok");
    for (const socket of all) socket.destroy();
    await ask(port, "/stop");
  }, ({ exit, out, err }) => expect(`full ${debug}`, [exit, out.endsWith("stopped\n"), /^types: no memory in serve: connections closed: \d+$/m.test(err), clean(debug, err)], [0, true, true, true], err));
  // The data of the server fills the memory. What asks for little is still answered. What does not fit closes, and after ten
  // seconds without an answer, the process ends.
  serving("dust", true, true, false, async (port) => {
    await ask(port, "/dust");
    for (let i = 0; i < 3; i++) expect("little", await ask(port, "/"), "200 ok");
    const began = Date.now();
    for (let i = 0; i < 30 && !(await over(port)); i++) {
      expect("much", await ask(port, "/", 1_000_000), "closed");
      await pause(700);
    }
    const took = Date.now() - began;
    expect("ten seconds", took > 9_500 && took < 15_000 || took, true);
  }, ({ exit, err }) => expect("end of dust", [exit, err.includes("memory exhausted\n")], [105, true], err));
  // Bodies that never end fill the memory twice, with more than ten seconds and no answer between them. To close them was enough
  // both times, so the process goes on.
  serving("again", true, true, false, async (port) => {
    for (let round = 0; round < 2; round++) {
      let closed = 0;
      const all = Array.from({ length: 100 }, () => {
        const socket = connect(port, "127.0.0.1");
        socket.on("error", () => {}).on("close", () => closed++);
        socket.write("POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 1048576\r\n\r\n");
        socket.write(Buffer.alloc(1_000_000, 65));
        return socket;
      });
      await pause(round === 0 ? 11_000 : 2_000);
      expect("some closed", closed > 0, true);
      for (const socket of all) socket.destroy();
      await pause(200);
    }
    expect("after both", await ask(port, "/"), "200 ok");
    await ask(port, "/stop");
  }, ({ exit, err }) => expect("end of again", exit, 0, err));
}

await Promise.all(Array.from({ length: 3 }, async () => {
  for (let job = jobs.shift(); job !== undefined; job = jobs.shift()) if (only === null || job[0] === only) await job[1]();
}));
if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${checks} checks, ${failures} failures${limited === null ? "; without a limit of memory here" : ""}`);
process.exit(failures === 0 ? 0 : 1);
