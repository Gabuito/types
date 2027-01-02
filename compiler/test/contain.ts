// What does not end the process: a defect, an overflow of the stack or missing memory in a task of a scope that contains
// them, or in an answer of serve; the locks that they break; and repair at the limit of the memory.
// Usage: node compiler/test/contain.ts [--wine] [--only NAME]
import { spawn, type ChildProcess } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { connect, type Socket } from "node:net";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, windows, wine, workFolder } from "./system.ts";

const value = (name: string, other: number) => process.argv.includes(name) ? Number(process.argv[process.argv.indexOf(name) + 1]) : other;
const seed = value("--seed", 1);
const count = value("--count", 40);
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1]! : null;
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

// What ended scopes leave, in ended.ty: after 80 more rounds, of two scopes each, the process grew less than a step. That is done
// three times, and the least counts, on every system: what grows forever does it each time, and a busy machine makes the memory go
// up once, by up to some 100 KiB, and stop there. Why it does was not proven. On Linux, 400 bytes that each scope left are noticed.
// What only grows at times can escape this, so the limit for all of it is close: the most seen there was 1,156 KiB, in rounds of 110
// measures on a busy machine, and 380 KiB are left. On Windows, the most seen in 528 processes was 6.94 MiB, and the limit leaves
// 1 MiB for the system of another machine. Wine itself takes some 8 MiB more.
const [step, most] = windows ? [512 * 1024, (wine === null ? 8 : 18) * 1024 * 1024] : [64 * 1024, 1536 * 1024];
for (const { file, debug } of build("ended").slice(0, 1)) jobs.push(["ended", async () => {
  const ended = await start([file], false).ended;
  const all = [...ended.out.matchAll(/^(\d+) (\d+)$/gm)].map(([, grown, last]) => [Number(grown) < step!, Number(last) < most!]);
  expect("memory of ended scopes", [ended.exit, all], [0, [[true, true], [true, true]]], ended.out + ended.err.slice(-500));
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
  if (limited !== null) wanted.push(["result", "7\nend\n", 0], ["error", "7\nend\n", 0], ["queued", "7\nend\n", 0], ["queued-own", "7\nend\n", 0], ["given", "true\nend\n", 0], ["given-async", "true\nend\n", 0], ["parked", "4\nend\n", 0], ["noted", "HTTP/1.1 200 OK true 0\nend\n", 0], ["region", "40000000\nend\n", 0],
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
function ask(port: number, path: string, size = 0, localAddress = "127.0.0.1"): Promise<string> {
  return new Promise((done) => {
    const socket = connect({ port, host: "127.0.0.1", localAddress });
    let text = "";
    socket.on("data", (data) => (text += data));
    socket.on("error", () => {});
    socket.on("close", () => done(text === "" ? "closed" : `${text.slice(9, 12)} ${text.split("\r\n\r\n")[1]}`));
    socket.write(`${size ? "POST" : "GET"} ${path} HTTP/1.1\r\nHost: a\r\nConnection: close\r\n${size ? `Content-Length: ${size}\r\n` : ""}\r\n`);
    if (size) socket.write(Buffer.alloc(size, 65));
  });
}
function serving(name: string, contains: boolean, isLimited: boolean, debug: boolean, act: (port: number) => Promise<void>, check: (ended: Ended) => void, command?: string[], more: Record<string, string> = {}): void {
  for (const isAsync of command === undefined ? [false, true] : [true]) jobs.push([isAsync ? `async ${name}` : name, async () => {
    let found: (port: number) => void = () => {};
    const port = new Promise<number>((done) => (found = done));
    const { child, ended } = start(command ?? [programs[debug ? 1 : 0]!.file, "serve", `${contains}`, `${isAsync}`], isLimited, (out) => {
      const seen = /port (\d+)\r?\n/.exec(out);
      if (seen !== null) found(Number(seen[1]));
    }, more);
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

// ---------------------------------------------------------------- what each answer keeps, in answers.ty
// /kept/form/garbage. Form 3 stores it in what the server has, and in form 4 an `async` task of the answer keeps half of it.
// Form 6 copies what it has, in form 7 it crosses to a Mutex and back, 8 is one large object, and 9 is one after the other.
const COSTS = [2.1, 1.1, 1.2, 0, 1.3, 0, 4.8, 6, 1, 1.5]; // what the memory of each form takes, by byte asked for
const answerers = build("answers");
let state = BigInt(seed) * 2654435761n + 1n;
const draw = (below: number) => {
  state = (state * 6364136223846793005n + 1442695040888963407n) & 0xffffffffffffffffn;
  return Number((state >> 33n) % BigInt(below));
};
for (let i = 0; i < count; i++) {
  const isAsync = draw(2) === 1;
  const limit = 300_000 + draw(3_000_000);
  const asked = Array.from({ length: 12 }, () => {
    const form = [0, 1, 2, 3, 6, 7, 8, 9, 4][draw(isAsync ? 9 : 8)]!;
    const isOver = draw(2) === 1;
    const kept = Math.floor(limit * (isOver ? 2.3 + draw(10) / 10 : draw(8) / 10) / (form === 3 ? 1 : COSTS[form]!));
    return { path: `/${kept}/${form}/${draw(3) * limit}`, wanted: isOver && form !== 3 ? "503" : "200" };
  });
  const { file, debug } = answerers[draw(8) === 0 ? 1 : 0]!;
  jobs.push(["kept", async () => {
    const ended = await start([file, "alone", `${limit}`, `${isAsync}`, asked.map((one) => one.path).join(",")], false).ended;
    expect(`kept ${i} ${isAsync} ${limit} ${asked.map((one) => one.path).join(",")}`, [ended.exit, ended.out.trim(), clean(debug, ended.err)], [0, asked.map((one) => one.wanted).join(" "), true], ended.err.slice(-300));
  }]);
}
// An answer that passes the limit with what comes out of a Mutex, or inside of a lock or a repair, leaves it whole for the next
for (const { file, debug } of answerers) for (const isAsync of [false, true]) for (const form of [0, 1, 2, 3, 4, 5, 6]) jobs.push(["locked", async () => {
  const ended = await start([file, "locked", "1000000", `${isAsync}`, `/2/${form},/40/${form},/2/${form},/1/0,/1/3`], false).ended;
  const wanted = `200 ${form === 2 ? "200" : "503."} 200 200 200`;
  expect(`locked ${form} ${isAsync} ${debug}`, [ended.exit, ended.out.trim(), clean(debug, ended.err)], [0, wanted, true], ended.err.slice(-300));
}]);
jobs.push(["zero", async () => {
  const ended = await start([answerers[0]!.file, "alone", "0", "true", "/0/0/0"], false).ended;
  expect("zero", [ended.exit, ended.err.includes("defect D0008 ")], [101, true], ended.err);
}]);
for (const { file, debug } of answerers) {
  // Many at a time, each one with its own count
  serving("together", true, false, debug, async (port) => {
    const paths = Array.from({ length: 60 }, () => {
      const isOver = draw(3) === 0;
      const form = [0, 1, 2, 4, 6, 7, 8, 9][draw(8)]!;
      return { path: `/${Math.floor((isOver ? 2_400_000 : draw(700_000)) / COSTS[form]!)}/${form}/${draw(3) * 1_000_000}`, isOver };
    });
    await Promise.all(paths.map(async ({ path, isOver }) => expect(`together ${path}`, (await ask(port, path)).slice(0, 3), isOver ? "503" : "200")));
    await ask(port, "/stop");
  }, ({ exit, out, err }) => expect(`end of together ${debug}`, [exit, out.endsWith("stopped\n"), clean(debug, err)], [0, true, true], err.slice(-500)), [file, "serve", "1000000", "true"]);
  // Without memory for all of them, the one that keeps the most ends, and the others go on.
  if (limited !== null) serving("most", true, true, debug, async (port) => {
    for (const how of ["hold", "holdin", "holdon"]) {
      const held = [4_000_000, 14_000_000, 6_000_000].map((bytes) => ask(port, `/${how}/${bytes}`));
      await pause(400);
      expect("asks for memory", (await ask(port, "/9000000/0/0")).slice(0, 3), "200");
      expect("the one that kept the most", (await Promise.all(held)).map((text) => text.slice(0, 3)).join(" "), "200 503 200");
    }
    await ask(port, "/stop");
  }, ({ exit, out, err }) => expect(`end of most ${debug}`, [exit, out.endsWith("stopped\n"), err.split("in the answer to GET /hold").length - 1, clean(debug, err)], [0, true, 3, true], err.slice(-500)), [file, "serve", "0", "true"]);
}
// The stack ends, or the limit comes first, or it is time to measure with almost no stack left: about the last, 1.15 to 1.75 MB
for (let i = 0; i < 4; i++) serving("ends", true, false, i === 3, async (port) => {
  const ends = [];
  for (let j = 0; j < 60; j++) ends.push(await ask(port, `/0/5/${draw(1_000_000)}`));
  expect("ends of the stack", ends.filter((text) => !/^50[03] /.test(text)), []);
  await ask(port, "/stop");
}, ({ exit, err }) => expect("end of ends", exit, 0, err), [answerers[i === 3 ? 1 : 0]!.file, "serve", `${1_150_000 + draw(600_000)}`, "true"]);
// What an answer that waits in a small function takes, with its stack and its request. Wine is not what is measured.
if (wine === null) serving("parked", true, false, false, async (port) => {
  const idle = await Promise.all(Array.from({ length: 1000 }, () => new Promise<Socket>((done) => { const socket = connect(port, "127.0.0.1", () => done(socket)).on("error", () => {}); })));
  await pause(500);
  const before = Number((await ask(port, "/bytes")).slice(4));
  for (const socket of idle) socket.write("GET /park HTTP/1.1\r\nHost: a\r\n\r\n");
  await pause(1500);
  const each = (Number((await ask(port, "/bytes")).slice(4)) - before) / idle.length;
  console.log(`${Math.round(each)} bytes for each answer that waits`);
  expect("parked", each > 0 && each < 16_384 || each, true);
  for (const socket of idle) socket.destroy();
  await ask(port, "/stop");
}, ({ exit, err }) => expect("end of parked", exit, 0, err), [answerers[0]!.file, "serve", "0", "true"]);
serving("over", false, false, false, async (port) => expect("without containing", await ask(port, "/2500000/0/0"), "closed"), ({ exit, err }) =>
  expect("exit without containing", [exit, err.includes("memory exhausted\n")], [105, true], err), [answerers[0]!.file, "serve", "1000000", "false"]);

// Servers with `async` answers that end, or that are full, in the middle of something: busy.ty
for (const { file, debug } of build("busy")) {
  const mib = 1024 * 1024;
  // Answers that wait, with a body of this size each, and what half of memoryLimit lets run at a time
  for (const [size, limit, most] of [[900_000, 4 * mib, 2], [50_000, mib, 10]] as const) serving("bodies", true, false, debug, async (port) => {
    const all = await Promise.all(Array.from({ length: most * 2 + 6 }, () => ask(port, "/wait", size)));
    const seen = Number((await ask(port, "/most")).slice(4));
    const good = all.filter((text) => text === `200 ${size}`).length;
    expect(`bodies ${size}`, [seen > most / 2 && seen <= most, good === seen, all.every((text) => /^(200|503) |^closed$/.test(text))], [true, true, true], `${seen} ${all.join(" ")}`);
    expect("after them", await ask(port, "/"), "200 ok");
    await ask(port, "/stop");
  }, ({ exit, out, err }) => expect("end of bodies", [exit, out.endsWith("stopped\n"), clean(debug, err)], [0, true, true], err), [file, "full", `${limit}`, "false"]);
  // The same, also if the clients leave meanwhile: their answers go on, with their bodies
  serving("bodies", true, false, debug, async (port) => {
    for (let round = 0; round < 4; round++) {
      await Promise.all(Array.from({ length: 6 }, () => new Promise<void>((done) => {
        const socket = connect(port, "127.0.0.1").on("error", () => {}).on("close", () => done());
        socket.write("POST /wait HTTP/1.1\r\nHost: a\r\nContent-Length: 900000\r\n\r\n");
        socket.write(Buffer.alloc(900_000, 65), () => setTimeout(() => socket.destroy(), 50));
      })));
    }
    await pause(2500);
    const seen = Number((await ask(port, "/most")).slice(4));
    expect("who leaves", seen > 0 && seen <= 2 || seen, true);
    expect("room again", await ask(port, "/wait", 900_000), "200 900000");
    await ask(port, "/stop");
  }, ({ exit, out, err }) => expect("end of who leaves", [exit, out.endsWith("stopped\n"), clean(debug, err)], [0, true, true], err), [file, "full", `${4 * mib}`, "false"]);
  // With that half full, and the other one with bodies that do not end, a response that is ready goes out, to any address
  serving("bodies", true, false, debug, async (port) => {
    for (let round = 0; round < 3; round++) {
      const held = [ask(port, "/wait", 900_000), ask(port, "/wait", 900_000)];
      await pause(200);
      expect("no more of them", (await ask(port, "/wait", 900_000, "127.0.0.2")).slice(0, 3), "503");
      const readers = [1, 2].map(() => {
        const socket = connect(port, "127.0.0.1").on("error", () => {});
        socket.write("POST /wait HTTP/1.1\r\nHost: a\r\nContent-Length: 1000000\r\n\r\n");
        socket.write(Buffer.alloc(900_000, 65));
        return socket;
      });
      await pause(200);
      for (const from of ["127.0.0.2", "127.0.0.1"]) expect(`ready for ${from}`, (await ask(port, "/large", 0, from)).length, 1_900_004);
      expect("the ones that wait", await Promise.all(held), ["200 900000", "200 900000"]);
      for (const socket of readers) socket.destroy();
    }
    await ask(port, "/stop");
  }, ({ exit, out, err }) => expect("end of ready", [exit, out.endsWith("stopped\n"), clean(debug, err)], [0, true, true], err), [file, "full", `${4 * mib}`, "false"]);
  // A small request has an answer also with a small memoryLimit
  serving("small", true, false, debug, async (port) => {
    for (let i = 0; i < 5; i++) expect("small", await ask(port, "/"), "200 ok");
    await ask(port, "/stop");
  }, ({ exit, out, err }) => expect("end of small", [exit, out.endsWith("stopped\n"), clean(debug, err)], [0, true, true], err), [file, "full", "100000", "false"]);
  // Many short ones in the same round take more than that half, but not if each one ends before the next ones start
  serving("short", true, false, debug, async (port) => {
    const texts: Promise<string>[] = [];
    const sockets = Array.from({ length: 200 }, () => {
      const socket = connect(port, "127.0.0.1").on("error", () => {});
      let text = "";
      texts.push(new Promise((done) => socket.on("data", (data) => (text += data)).on("close", () => done(text.slice(9, 12)))));
      return socket;
    });
    await pause(300); // the server has all of them
    const spin = ask(port, "/spin");
    await pause(50);
    for (const socket of sockets) socket.write(`GET /?${"q".repeat(8000)} HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n`);
    const all = await Promise.all(texts);
    expect("short", all.filter((text) => text !== "200"), []);
    expect("spin", await spin, "200 ");
    await ask(port, "/stop");
  }, ({ exit, out, err }) => expect("end of short", [exit, out.endsWith("stopped\n"), clean(debug, err)], [0, true, true], err), [file, "full", "300000", "false"]);
  // There is no memory to write the response of one, while the request of another waits for the answers that end to leave room.
  // Both are closed: the second one is not in any list any more. Nobody receives what is of others.
  if (debug) serving("behind", true, false, debug, async (port) => {
    for (let round = 0; round < 3; round++) {
      const held = Array.from({ length: 4 }, () => ask(port, "/wait", 980_000));
      await pause(200);
      const texts = ["", ""];
      const ends: number[] = [];
      const [giant, second] = [0, 1].map((i) => connect(port, "127.0.0.1").on("error", () => {}).on("data", (data) => (texts[i] = texts[i]! + data)).on("close", () => ends.push(i)));
      second!.write(`POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 90000\r\n\r\n${"b".repeat(89_999)}`);
      await pause(100);
      const spin = ask(port, "/spin");
      await pause(50);
      giant!.write("GET /giant HTTP/1.1\r\nHost: a\r\n\r\n");
      await pause(20);
      second!.write("bGET /mine HTTP/1.1\r\nHost: a\r\n"); // and the start of another one
      expect("spin", await spin, "200 ");
      for (let i = 0; i < 5; i++) expect("others", await ask(port, "/"), "200 ok");
      const early = [...ends].sort();
      second!.write("\r\n"); // who was forgotten would be read again here
      await pause(200);
      expect("behind", [early, texts.map((text) => text.slice(0, 100))], [[0, 1], ["", ""]]);
      for (const socket of [giant!, second!]) socket.destroy();
      expect("the ones that wait", await Promise.all(held), Array(4).fill("200 980000"));
    }
    await ask(port, "/stop");
  }, ({ exit, out, err }) => expect("end of behind", [exit, out.endsWith("stopped\n"), clean(debug, err)], [0, true, true], err), [file, "full", "8000000", "false"], { TYPES_HEAP_LIMIT: "14000000" });
  // stopTimeout also comes with an answer that always has something to do
  serving("forever", true, false, debug, async (port) => {
    const held = ask(port, "/forever");
    await pause(200);
    await ask(port, "/stop");
    expect("forever", await Promise.race([held, pause(4000).then(() => "still there")]), "closed");
  }, ({ exit, out, err }) => expect("end of forever", [exit, out.endsWith("stopped\n"), clean(debug, err)], [0, true, true], err), [file, "full", `${mib}`, "false"]);
  for (const contains of [true, false]) serving("cancelled", contains, false, debug, async (port) => {
    const held = ask(port, "/wait");
    await pause(100);
    await Promise.all([ask(port, "/"), ask(port, "/"), ask(port, "/"), held]);
  }, ({ exit, out, err }) => expect("end of cancelled", [exit, out.endsWith("broken\nstopped\n"), clean(debug, err)], [0, true, true], err), [file, "cancelled", `${contains}`]);
  for (const kind of ["late", "several"]) jobs.push(["servers", async () => {
    const ports: number[] = [];
    let slow = 0;
    const all: Promise<void>[] = [];
    const use = async (port: number) => {
      for (let i = 0; i < 40; i++) {
        const start = Date.now();
        expect(`${kind} ${i}`, await ask(port, i % 8 === 7 ? "/wait" : "/"), i % 8 === 7 ? "200 0" : "200 ok");
        if (i % 8 !== 7 && Date.now() - start > 80) slow++;
      }
      await ask(port, "/stop");
    };
    const { exit, out, err } = await start([file, kind], false, (text) => {
      const seen = [...text.matchAll(/port (\d+)\r?\n/g)].map((found) => Number(found[1]));
      for (const port of seen.slice(ports.length)) { ports.push(port); all.push(use(port)); }
    }).ended;
    await Promise.all(all);
    expect(`end of ${kind}`, [exit, ports.length, out.endsWith("stopped\n"), slow < 12, clean(debug, err)], [0, 3, true, true, true], `${slow} ${err}`);
  }]);
}

await Promise.all(Array.from({ length: 3 }, async () => {
  for (let job = jobs.shift(); job !== undefined; job = jobs.shift()) if (only === null || job[0].endsWith(only)) await job[1]();
}));
if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${checks} checks, ${failures} failures${limited === null ? "; without a limit of memory here" : ""}`);
process.exit(failures === 0 ? 0 : 1);
