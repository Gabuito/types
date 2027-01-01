// The speed of the server in Types, with the loads of docs/marco-http.md, against Express and against the
// minimal server in C. The result is intermediate: the milestone only counts with several threads.
// Usage: node http/speed.ts [--only LOAD,LOAD] [--connections 64,1024] [--rounds 10] [--seconds 30]
//   [--warm 10] [--seed 1] [--node FILE] [--oha FILE] [--out FILE.json]
// Needs oha 1.17.0, taskset and 4 cores, with nothing else running. Linux only.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { cpus, release, tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const here = import.meta.dirname;
const root = join(here, "..");
const option = (name: string, otherwise: string) => process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1]! : otherwise;
const rounds = Number(option("--rounds", "10"));
const seconds = Number(option("--seconds", "30"));
const warm = Number(option("--warm", "10"));
const node = option("--node", process.execPath);
const oha = option("--oha", "oha");
const [forServer, forLoad] = ["0,1", "2,3"];

let state = BigInt(option("--seed", "1"));
function draw(limit: number): number {
  state = BigInt.asUintN(64, state + 0x9e3779b97f4a7c15n);
  let x = state;
  x = BigInt.asUintN(64, (x ^ (x >> 30n)) * 0xbf58476d1ce4e5b9n);
  x = BigInt.asUintN(64, (x ^ (x >> 27n)) * 0x94d049bb133111ebn);
  return Number((x ^ (x >> 31n)) % BigInt(limit));
}
function shuffled<T>(list: T[]): T[] {
  const all = [...list];
  for (let i = all.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return all;
}

const folder = mkdtempSync(join(tmpdir(), "types-velocidade-"));
const files = join(folder, "arquivos");
mkdirSync(files);
const bytes = Buffer.from(Array.from({ length: 65536 }, () => draw(256)));
writeFileSync(join(files, "a.bin"), bytes);

const order = JSON.stringify({
  id: "ord-000042", customer: "Example Customer", currency: "BRL",
  items: Array.from({ length: 18 }, (_, i) => ({ sku: `SKU-${10000 + i}`, quantity: i + 1, cents: 1999 + i * 100 })),
  note: "Deliver in the morning, please.",
});
interface Load { name: string; method: "GET" | "POST"; path: string; body?: string; answer: Buffer; type: string; closes?: boolean }
const user = { id: 42, name: "User 42", email: "user42@example.com", roles: ["reader", "writer"], active: true, balance: 1234.5, address: { street: "12 Example Street", city: "Porto Alegre", country: "BR" } };
const total = { id: "ord-000042", items: 171, cents: Array.from({ length: 18 }, (_, i) => (i + 1) * (1999 + i * 100)).reduce((a, b) => a + b) };
const all: Load[] = [
  { name: "texto", method: "GET", path: "/", answer: Buffer.from("Hello, World!"), type: "text/plain" },
  { name: "json", method: "GET", path: "/users/42", answer: Buffer.from(JSON.stringify(user)), type: "application/json" },
  { name: "validacao", method: "POST", path: "/orders", body: order, answer: Buffer.from(JSON.stringify(total)), type: "application/json" },
  { name: "arquivo", method: "GET", path: "/files/a.bin", answer: bytes, type: "application/octet-stream" },
  { name: "conexao", method: "GET", path: "/", answer: Buffer.from("Hello, World!"), type: "text/plain", closes: true },
];
const only = option("--only", all.map((one) => one.name).join(",")).split(",");
const loads = all.filter((one) => only.includes(one.name));
const connections = option("--connections", "64,1024").split(",").map(Number);

function must(command: string, args: string[], cwd = root) {
  const done = spawnSync(command, args, { cwd, stdio: ["ignore", "inherit", "inherit"] });
  if (done.status !== 0) throw new Error(`${command} ${args.join(" ")}: ${done.status} ${done.error ?? ""}`);
}
const types = join(folder, "types");
must(join(root, "build/linux-x64/types"), ["build", join(here, "servers/types/main.ty"), "-o", types]);
const minimal = join(folder, "minimal");
must("gcc", ["-O2", "-pthread", join(here, "servers/minimal/server.c"), "-o", minimal]);
const express = join(here, "servers/express");
if (!existsSync(join(express, "node_modules"))) must("npm", ["ci", "--silent", "--no-audit", "--no-fund"], express);

// The minimal server only knows the response of one load.
function minimalArgs(load: Load): string[] {
  const file = join(folder, `resposta-${load.name}`);
  const head = `HTTP/1.1 200 OK\r\nDate: ${new Date().toUTCString()}\r\nContent-Type: ${load.type}\r\nContent-Length: ${load.answer.length}\r\n${load.closes ? "Connection: close\r\n" : ""}\r\n`;
  writeFileSync(file, head + (load.name === "arquivo" ? `arquivo:${join(files, "a.bin")}\n` : load.answer.toString("latin1")), "latin1");
  return ["0", file, "1", ...(load.closes ? ["fecha"] : [])];
}
const servers: Record<string, (load: Load) => string[]> = {
  types: () => [types, "0", files],
  express: () => [node, join(express, "server.js"), "0", files],
  minimal: (load) => [minimal, ...minimalArgs(load)],
};

const running = new Set<ChildProcess>();
process.on("exit", () => {
  for (const one of running) one.kill("SIGKILL");
  rmSync(folder, { recursive: true, force: true });
});
async function start(command: string[]): Promise<{ child: ChildProcess; port: number }> {
  const child = spawn("taskset", ["-c", forServer, ...command], { stdio: ["ignore", "ignore", "pipe"], env: { ...process.env, NODE_ENV: "production" } });
  running.add(child);
  let stderr = "";
  const port = await new Promise<number>((resolve, reject) => {
    child.stderr!.on("data", (text) => {
      stderr += text;
      if (/^\d+\n/.test(stderr)) resolve(Number.parseInt(stderr));
    });
    child.on("close", (exit) => reject(new Error(`${command[0]} terminou: ${exit} ${stderr}`)));
  });
  return { child, port };
}
async function stop(child: ChildProcess) {
  running.delete(child);
  const ended = new Promise((done) => child.once("close", done));
  child.kill("SIGKILL");
  await ended;
}

interface Result { rate: number; p50: number; p99: number; wrong: string; load: number; memory: number }
// CPU time of a process, in seconds.
function cpuOf(pid: number): number {
  const parts = readFileSync(`/proc/${pid}/stat`, "latin1").replace(/^.*\) /, "").split(" ");
  return (Number(parts[11]) + Number(parts[12])) / 100;
}
// The proportional memory of the process and its children, in bytes.
function memoryOf(pid: number): number {
  const own = Number(/^Pss:\s+(\d+)/m.exec(readFileSync(`/proc/${pid}/smaps_rollup`, "latin1"))![1]) * 1024;
  const children = readdirSync(`/proc/${pid}/task`).flatMap((task) => readFileSync(`/proc/${pid}/task/${task}/children`, "latin1").trim().split(" ").filter(Boolean));
  return children.reduce((sum, one) => sum + memoryOf(Number(one)), own);
}
async function measure(server: { child: ChildProcess; port: number }, load: Load, many: number, time: number, rhythm?: number): Promise<Result> {
  const args = ["-c", forLoad, oha, "--no-tui", "--output-format", "json", "-z", `${time}s`, "-c", String(many), "-m", load.method, "--redirect", "0"];
  if (load.body !== undefined) args.push("-H", "Content-Type: application/json", "-d", load.body);
  if (load.closes) args.push("--disable-keepalive");
  if (rhythm !== undefined) args.push("-q", String(Math.max(1, Math.round(rhythm))), "--latency-correction");
  const child = spawn("taskset", [...args, `http://127.0.0.1:${server.port}${load.path}`], { stdio: ["ignore", "pipe", "pipe"] });
  running.add(child);
  let [stdout, stderr, memory, busy] = ["", "", 0, 0];
  child.stdout.on("data", (text) => stdout += text);
  child.stderr.on("data", (text) => stderr += text);
  const watching = setInterval(() => {
    try {
      busy = cpuOf(child.pid!);
      memory = Math.max(memory, memoryOf(server.child.pid!));
    } catch {} // ended between one read and another
  }, 500);
  const exit = await new Promise((done) => child.once("close", done));
  clearInterval(watching);
  running.delete(child);
  if (exit !== 0) throw new Error(`oha: ${exit} ${stderr}`);
  const seen = JSON.parse(stdout);
  const good = seen.statusCodeDistribution["200"] ?? 0;
  const wrong: Record<string, number> = { ...seen.statusCodeDistribution, ...seen.errorDistribution };
  delete wrong["200"];
  delete wrong["aborted due to deadline"]; // the end of the round
  // All the responses have the same size; the contents are checked before and after.
  if (good > 0 && seen.summary.sizePerRequest !== load.answer.length) wrong[`corpo de ${seen.summary.sizePerRequest} bytes`] = 1;
  if (good === 0) wrong["nenhuma resposta"] = 1;
  const { p50, p99 } = seen.latencyPercentiles;
  return { rate: good / seen.summary.total, p50: p50 * 1000, p99: p99 * 1000, wrong: Object.entries(wrong).map((one) => one.join(": ")).join("; "), load: busy / time / 2, memory };
}
async function check(name: string, port: number, load: Load) {
  const response = await fetch(`http://127.0.0.1:${port}${load.path}`, { method: load.method, body: load.body, headers: load.body ? { "Content-Type": "application/json", Connection: "close" } : { Connection: "close" } });
  const body = Buffer.from(await response.arrayBuffer());
  const type = response.headers.get("content-type") ?? "";
  if (response.status !== 200 || !body.equals(load.answer) || !type.startsWith(load.type) || response.headers.get("content-length") !== String(body.length) || !response.headers.has("date")) {
    throw new Error(`${name} responde outra coisa em ${load.name}: ${response.status} ${type} ${body.subarray(0, 200)}`);
  }
}

const middle = (list: number[]) => [...list].sort((a, b) => a - b)[list.length >> 1]!;
interface Row { load: string; connections: number; server: string; rates: number[]; same: Result[]; own: Result[]; memory: number; busiest: number; wrong: string[] }
const rows: Row[] = [];
for (const load of loads) {
  for (const many of connections) {
    const here = Object.keys(servers).map((server): Row => ({ load: load.name, connections: many, server, rates: [], same: [], own: [], memory: 0, busiest: 0, wrong: [] }));
    const round = async (row: Row, rhythm?: number) => {
      const server = await start(servers[row.server]!(load));
      await check(row.server, server.port, load);
      await measure(server, load, many, warm, rhythm);
      const result = await measure(server, load, many, seconds, rhythm);
      await check(row.server, server.port, load);
      await stop(server.child);
      row.memory = Math.max(row.memory, result.memory);
      if (rhythm === undefined) row.busiest = Math.max(row.busiest, result.load);
      if (result.wrong !== "") row.wrong.push(result.wrong);
      await sleep(200);
      return result;
    };
    for (let i = 0; i < rounds; i++) for (const row of shuffled(here)) row.rates.push((await round(row)).rate);
    // The minimal server only gives the ceiling of the throughput.
    const compared = here.filter((row) => row.server !== "minimal");
    const slowest = Math.min(...compared.map((row) => middle(row.rates)));
    for (let i = 0; i < rounds; i++) {
      for (const row of shuffled(compared)) {
        row.same.push(await round(row, slowest * 0.7));
        row.own.push(await round(row, middle(row.rates) * 0.7));
      }
    }
    for (const row of here) {
      const text = (list: Result[]) => list.length === 0 ? "" : ` ${middle(list.map((one) => one.p50)).toFixed(2)}/${middle(list.map((one) => one.p99)).toFixed(2)} ms`;
      console.log(`${row.load} ${many} ${row.server}: ${Math.round(middle(row.rates))}/s,${text(row.same)} no ritmo do mais lento,${text(row.own)} no próprio, ${(row.memory / 1048576).toFixed(1)} MiB, gerador ${Math.round(row.busiest * 100)}%${row.wrong.length > 0 ? ` FALHAS: ${row.wrong.join(" | ")}` : ""}`);
    }
    rows.push(...here);
  }
}

// The geometric mean of the ratios over the combinations, with the 95% interval from drawing the rounds with replacement.
function compare(name: string, a: string, b: string, take: (row: Row) => number[], times = 100_000) {
  const pairs = rows.filter((row) => row.server === a).map((row) => [take(row), take(rows.find((one) => one.server === b && one.load === row.load && one.connections === row.connections)!)] as const);
  const mean = (list: number[]) => list.reduce((x, y) => x + y) / list.length;
  const ratio = (choose: (list: number[]) => number[]) => Math.exp(mean(pairs.map(([x, y]) => Math.log(mean(choose(x)) / mean(choose(y))))));
  const drawn = Float64Array.from({ length: times }, () => ratio((list) => list.map(() => list[Math.floor(Math.random() * list.length)]!))).sort();
  const seen = { name, ratio: ratio((list) => list), from: drawn[Math.floor(times * 0.025)]!, to: drawn[Math.floor(times * 0.975)]! };
  console.log(`${name}: ${seen.ratio.toFixed(2)} (${seen.from.toFixed(2)} a ${seen.to.toFixed(2)})`);
  return seen;
}
const comparisons = [
  compare("vazão, Types / Express", "types", "express", (row) => row.rates),
  compare("vazão, Types / mínimo", "types", "minimal", (row) => row.rates),
  compare("p99 no mesmo ritmo, Types / Express", "types", "express", (row) => row.same.map((one) => one.p99)),
  compare("memória, Types / Express", "types", "express", (row) => [row.memory], 1),
];
const version = (command: string, args: string[]) => spawnSync(command, args, { encoding: "utf8" }).stdout.trim().split("\n")[0];
const about = { date: new Date().toISOString(), rounds, seconds, warm, cpu: cpus()[0]!.model, kernel: release(), node: version(node, ["--version"]), oha: version(oha, ["--version"]), express: JSON.parse(readFileSync(join(express, "node_modules/express/package.json"), "utf8")).version, commit: version("git", ["-C", root, "rev-parse", "HEAD"]) };
if (process.argv.includes("--out")) writeFileSync(option("--out", ""), `${JSON.stringify({ about, comparisons, rows }, null, 1)}\n`);
if (rows.some((row) => row.wrong.length > 0)) process.exitCode = 1;
