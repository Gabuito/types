// Checks std/http with http.ty: the requests against http-model.ts, in simulate and in serve, whole, byte by byte and
// cut at random points; the limits, the timeouts and the full memory of serve; the files; and the client.
// Usage: node compiler/test/http.ts [--wine] [--work DIR] [--count N] [--seed N] [--async] [--only same,memory...]
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { connect, createServer, type AddressInfo, type Socket } from "node:net";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { randomInt } from "node:crypto";
import { run } from "../../tools/lib/process.ts";
import { again, cases, get, HOST, PIECES, post, chunked, START } from "./http-cases.ts";
import { cutProject } from "./http-cut.ts";
import { DEFAULTS, model, type Limits, type Step } from "./http-model.ts";
import { exe, root, windows, wine, workFolder, written as output } from "./system.ts";

const number = (name: string, usual: number) => {
  const at = process.argv.indexOf(name);
  return at < 0 ? usual : Number(process.argv[at + 1]);
};
const COUNT = number("--count", 20_000);
const seed = number("--seed", randomInt(2 ** 31));
const target = windows ? "windows-x64" : "linux-x64";
const compiler = join(root, process.platform === "win32" ? "build/windows-x64/types.exe" : "build/linux-x64/types");
const folder = workFolder("http");
const file = join(folder, `http${exe}`);
const native = (path: string) => wine ? `Z:${path}` : path;
let checks = 0;
let failures = 0;
function expect(name: string, actual: unknown, wanted: unknown) {
  checks++;
  const [a, b] = [JSON.stringify(actual), JSON.stringify(wanted)];
  if (a === b) return;
  failures++;
  if (failures <= 20) console.log(`FALHOU ${name}\n  esperado: ${b?.slice(0, 700)}\n  obtido:   ${a?.slice(0, 700)}`);
}
const holds = (name: string, value: boolean, shown: unknown) => expect(name, value || shown, true);
// With --async, the same answers, which the server runs at the same time.
const isAsync = process.argv.includes("--async");
const source = join(folder, "http.ty");
writeFileSync(source, isAsync ? asAsync(readFileSync(join(import.meta.dirname, "http.ty"), "utf8")) : readFileSync(join(import.meta.dirname, "http.ty")));
function asAsync(text: string): string {
  const changes: [string, string, number][] = [
    ["(request, server) => answer(", "async (request, server) => await answer(", 2],
    ["function answer(", "async function answer(", 1],
    ["root: string): Response uses", "root: string): Promise<Response> uses", 1],
    ["      sleep(", "      await sleep(", 1],
  ];
  return changes.reduce((all, [from, to, count]) => {
    if (all.split(from).length !== count + 1) throw new Error(`http.ty tem outro número de: ${from}`);
    return all.replaceAll(from, to);
  }, text);
}
const built = run([compiler, "build", source, "-o", file, "--target", target, "--debug-alloc"]);
if (built.exit !== 0) throw new Error(`não compilou: ${built.stderr}`);
const cutsFile = join(folder, `http-cuts${exe}`);
cutProject(join(folder, "cuts"), join(import.meta.dirname, "http-cuts.ty"), target);
const cutsBuilt = run([compiler, "build", "--internal", join(folder, "cuts/main.ty"), "-o", cutsFile, "--target", target, "--debug-alloc"]);
if (cutsBuilt.exit !== 0) throw new Error(`não compilou o servidor com cortes: ${cutsBuilt.stderr}`);
const commandOf = (args: string[], program = file) => wine ? [...wine.prefix, "LC_ALL=C.UTF-8", wine.loader, program, ...args] : [program, ...args];
const LIVE = /alloc live=0 peak=\d+ count=\d+\n$/;

// ---------------------------------------------------------------- sorteio

let state = BigInt(seed);
function draw(limit: number): number {
  state = BigInt.asUintN(64, state + 0x9e3779b97f4a7c15n);
  let z = state;
  z = BigInt.asUintN(64, (z ^ z >> 30n) * 0xbf58476d1ce4e5b9n);
  z = BigInt.asUintN(64, (z ^ z >> 27n) * 0x94d049bb133111ebn);
  return Number((z ^ z >> 31n) % BigInt(limit));
}
const pick = <T>(list: readonly T[]): T => list[draw(list.length)]!;

const REASONS: Record<number, string> = { 400: "Bad Request", 408: "Request Timeout", 413: "Content Too Large", 414: "URI Too Long", 431: "Request Header Fields Too Large", 500: "Internal Server Error", 501: "Not Implemented", 503: "Service Unavailable", 505: "HTTP Version Not Supported" };
const EPOCH = "Thu, 01 Jan 1970 00:00:00 GMT";
function refusal(status: number): string {
  const text = `${status} ${REASONS[status]}\n`;
  return `HTTP/1.1 ${status} ${REASONS[status]}\r\nDate: ${EPOCH}\r\nConnection: close\r\nContent-Length: ${text.length}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n${text}`;
}
function written(steps: Step[]): string {
  return steps.map((step) => {
    if ("continue" in step) return "HTTP/1.1 100 Continue\r\n\r\n";
    if ("refuse" in step) return refusal(step.refuse);
    const { method, path, query, headers, body } = step.request;
    const text = `${method}|${path}|${query}|${headers.map(([name, value]) => `${name}=${value}`).join(";")}|${headers.find((one) => one[0] === "host")?.[1] ?? "sem"}|${body}`;
    return `HTTP/1.1 200 OK\r\nDate: ${EPOCH}\r\nConnection: ${step.stays ? "keep-alive" : "close"}\r\nContent-Length: ${text.length}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n${step.isHead ? "" : text}`;
  }).join("");
}
const statuses = (steps: Step[]) => steps.map((step) => "continue" in step ? 100 : "refuse" in step ? step.refuse : 200);
const undated = (text: string) => text.replace(/^Date: \w{3}, \d\d \w{3} \d{4} \d\d:\d\d:\d\d GMT\r$/gm, `Date: ${EPOCH}\r`);

// With a seed, through the whole server, with random cuts.
function simulated(inputs: string[], limits: Limits, cuts: number | null = null): string[] {
  const path = join(folder, "casos");
  writeFileSync(path, Buffer.concat(inputs.flatMap((one) => [Buffer.from(`${one.length}\n`), Buffer.from(one, "latin1")])));
  const three = [limits.target, limits.head, limits.body].map(String);
  const [command, ...args] = cuts === null ? commandOf(["simulate", native(path), "", "", "", "", "", "", "", ...three]) : commandOf([native(path), String(cuts), ...three], cutsFile);
  const { status, signal, stdout, stderr } = spawnSync(command!, args, { cwd: folder, encoding: "latin1", maxBuffer: 1 << 29, timeout: 300_000 });
  if (status !== 0 || !LIVE.test(stderr)) {
    expect("simulate terminou", [status, signal, stderr.slice(-300)], [0]);
    return [];
  }
  const outputs: string[] = [];
  let pos = 0;
  while (pos < stdout.length) {
    const end = stdout.indexOf("\n", pos);
    const size = Number(stdout.slice(pos, end));
    outputs.push(stdout.slice(end + 1, end + 1 + size));
    pos = end + 1 + size;
  }
  return outputs;
}

for (const [name, input, wanted] of cases) expect(`o modelo: ${name}`, statuses(model(input)), wanted);
{
  const outputs = simulated(cases.map((one) => one[1]), DEFAULTS);
  expect("casos respondidos", outputs.length, cases.length);
  cases.forEach(([name, input], i) => expect(name, outputs[i], written(model(input))));
  for (let turn = 0; turn < (wine ? 2 : 10); turn++) {
    const cut = simulated(cases.map((one) => one[1]), DEFAULTS, seed + turn * 1000);
    cases.forEach(([name, input], i) => expect(`${name}, com os cortes de ${seed + turn * 1000 + i}`, cut[i], written(model(input))));
  }
}
{ // what is left of a request, in the middle of what was already read, makes room for what arrives
  const inputs = Array.from({ length: wine ? 4000 : 40_000 }, (_, i) => post(`Expect: 100-continue\r\na: ${"b".repeat(i % 64)}\r\nContent-Length: 1\r\n`, "x") + again);
  const outputs = simulated(inputs, DEFAULTS, 1);
  inputs.forEach((input, i) => expect(`um 100 e outra requisição, com os cortes de ${i + 1}`, outputs[i], written(model(input))));
}
console.log(`${cases.length} casos escritos à mão`);

// ---------------------------------------------------------------- random cases

function mutated(): string {
  let text = pick(START);
  if (draw(3) === 0) text += pick(START);
  for (let i = draw(4); i > 0; i--) {
    const at = draw(text.length + 1);
    const kind = draw(6);
    text = kind === 0 ? text.slice(0, at) + text.slice(at + 1 + draw(4)) // removes
      : kind === 1 ? text.slice(0, at) + pick(PIECES) + text.slice(at) // puts
      : kind === 2 ? text.slice(0, at) + String.fromCharCode(draw(256)) + text.slice(at + 1) // troca
      : kind === 3 ? text.slice(0, at) + text.slice(draw(text.length + 1)) // junta partes
      : kind === 4 ? text.slice(0, at) // corta
      : text.slice(0, at) + text.slice(at, at + draw(30)).repeat(1 + draw(6)) + text.slice(at); // repete
  }
  return text;
}
const SMALL: Limits = { target: 20, head: 60, body: 12 };
const drawn = Array.from({ length: COUNT }, mutated);
for (const limits of [DEFAULTS, SMALL]) {
  const seen: Record<string, number> = {};
  for (let start = 0; start < drawn.length; start += 5000) {
    const some = drawn.slice(start, start + 5000);
    const outputs = simulated(some, limits);
    const cut = simulated(some, limits, seed + start);
    some.forEach((input, i) => {
      const steps = model(input, limits);
      for (const one of statuses(steps)) seen[one] = (seen[one] ?? 0) + 1;
      expect(`sorteado com a semente ${seed}: ${JSON.stringify(input)}`, outputs[i], written(steps));
      expect(`sorteado com a semente ${seed} e os cortes de ${seed + start + i}: ${JSON.stringify(input)}`, cut[i], written(steps));
    });
  }
  console.log(`${drawn.length} sorteados, limites de ${limits.target}, ${limits.head} e ${limits.body}: ${JSON.stringify(seen)}`);
}

// ---------------------------------------------------------------- serve

type Serving = { port: number; stderr: () => string; stdout: () => string; stop: () => Promise<{ exit: number | null; stdout: string; stderr: string }>; pid: number; ended: Promise<unknown> };
const files = join(folder, "arquivos");
async function serving(options: (number | "")[] = [], host = "127.0.0.1", before: string[] = []): Promise<Serving> {
  const command = [...before, ...commandOf(["serve", native(files), host, ...options.map(String)])];
  const child = spawn(command[0]!, command.slice(1), { cwd: folder, stdio: ["ignore", "pipe", "pipe"] });
  let [stdout, stderr] = ["", ""];
  child.stdout.setEncoding("latin1").on("data", (text) => stdout += text);
  const port = await new Promise<number>((resolve, reject) => {
    child.stderr.setEncoding("latin1").on("data", (text) => {
      stderr += text;
      if (/^\d+\n/.test(stderr)) resolve(Number.parseInt(stderr));
    });
    child.on("close", (exit, signal) => {
      reject(new Error(`serve não começou: ${exit} ${signal} ${stdout} ${stderr}`));
    });
  });
  const ended = new Promise<{ exit: number | null; stdout: string; stderr: string }>((resolve) => child.on("close", (exit) => resolve({ exit, stdout, stderr: stderr.replace(/^\d+\n/, "") })));
  return {
    port, pid: child.pid!, ended, stdout: () => stdout, stderr: () => stderr,
    stop: async () => {
      await talk(port, [get("GET /stop HTTP/1.1")]).catch(() => {});
      return await ended;
    },
  };
}
// Sends the parts, one at a time, closes the sending side and returns everything that came.
function talk(port: number, parts: string[], { ends = true, pause = 0 } = {}): Promise<string> {
  return new Promise((resolve, reject) => {
    let text = "";
    const socket = connect({ host: "127.0.0.1", port, allowHalfOpen: true, noDelay: true }, async () => {
      for (const part of parts) {
        if (socket.destroyed || !socket.writable) break;
        await new Promise<void>((done) => socket.write(part, "latin1", () => done()));
        if (pause > 0) await sleep(pause);
      }
      if (ends) socket.end();
    });
    socket.setEncoding("latin1").on("data", (data) => text += data).on("error", (error) => text === "" ? reject(error) : resolve(text)).on("end", () => {
      socket.destroy();
      resolve(text);
    });
    socket.setTimeout(60_000, () => socket.destroy(new Error("nada por 60 s")));
  });
}
async function each<T>(list: T[], many: number, body: (one: T) => Promise<void>) {
  let next = 0;
  await Promise.all(Array.from({ length: many }, async () => {
    while (next < list.length) await body(list[next++]!);
  }));
}
function cut(text: string): string[] {
  const parts: string[] = [];
  for (let at = 0; at < text.length;) {
    const size = 1 + draw(draw(3) === 0 ? 3 : text.length);
    parts.push(text.slice(at, at + size));
    at += size;
  }
  return parts;
}

async function same() {
  const server = await serving();
  const some = [...cases.map((one) => one[1]), ...drawn.slice(0, wine ? 200 : 2000)];
  await each(some, 16, async (input) => {
    const wanted = written(model(input));
    for (const [how, parts] of [["inteiro", [input]], ["cortado", cut(input)], ["byte a byte", input.length < 200 ? [...input] : null]] as const) {
      if (parts === null || input === "") continue;
      const got = await talk(server.port, [...parts], { pause: how === "cortado" ? 1 : 0 }).catch((error) => String(error));
      expect(`serve, ${how}: ${JSON.stringify(input.slice(0, 300))}`, undated(got), wanted);
    }
  });
  const { exit, stdout, stderr } = await server.stop();
  expect("serve terminou", [exit, stdout, LIVE.test(stderr) || stderr.slice(0, 300)], [0, "fim\n", true]);
  console.log(`${some.length} requisições em serve`);
}
// A chunked body that goes past the end of a 65,536-byte read at each point. What waited while the server
// slept arrives all at once. The chunk carries something that looks like another request: reading a wrong size would show it.
async function fullReads() {
  const server = await serving();
  const inner = "\r\nGET /b HTTP/1.1\r\nHost: x\r\n\r\n";
  const end = `\r\n0${inner.length.toString(16)}\r\n${inner}\r\n0\r\n\r\n${get("GET /fim HTTP/1.1")}`;
  const start = (size: number) => chunked(`${size.toString(16).padStart(5, "0")}\r\n`);
  const cuts = Array.from({ length: end.length + 3 }, (_, i) => i - 1);
  for (const after of [end.length, 1, 8, 15, 16]) {
    const sleeping = talk(server.port, [get("GET /sleep/500 HTTP/1.1")]);
    await sleep(100);
    await each(cuts, cuts.length, async (at) => {
      const text = start(65536 - at - start(0).length);
      const input = text + "x".repeat(65536 - at - text.length) + end;
      const parts = [input.slice(0, 65536 + after), input.slice(65536 + after)].filter((one) => one !== "");
      const got = await talk(server.port, parts, { pause: 600 }).catch((error) => String(error));
      const wanted = written(model(input));
      if (got.length < wanted.length || undated(got) !== wanted) expect(`leitura cheia, cortada em ${at} e com mais ${after}`, undated(got).replace(/x{20,}/g, "x..."), wanted.replace(/x{20,}/g, "x..."));
      else checks++;
    });
    await sleeping;
  }
  expect("leituras cheias: terminou", (await server.stop()).exit, 0);
}
const timed = async (body: () => Promise<string>): Promise<[string, number]> => {
  const start = Date.now();
  const text = await body().catch((error) => String(error));
  return [text, Date.now() - start];
};
const line = (text: string) => text.split("\r\n", 1)[0]!;

async function deadlines() {
  const server = await serving([500, 700, 900, 600, 1000]);
  const port = server.port;
  const late = (ms: number, low: number) => ms >= low - 5 && ms < low + 2000;
  const tasks: [string, string, string, number][] = [
    ["cabeçalhos", "GET / HT", "HTTP/1.1 408 Request Timeout", 500], ["cabeçalhos pela metade", `GET / HTTP/1.1\r\n${HOST}`, "HTTP/1.1 408 Request Timeout", 500],
    ["corpo", post("Content-Length: 5\r\n", "abc"), "HTTP/1.1 408 Request Timeout", 700], ["blocos", chunked("5\r\nabc"), "HTTP/1.1 408 Request Timeout", 700],
    ["parada", "", "", 900], ["parada depois de uma", get("GET / HTTP/1.1"), "HTTP/1.1 200 OK", 900],
  ];
  await Promise.all(tasks.map(async ([name, input, wanted, least]) => {
    const [text, ms] = await timed(() => talk(port, [input], { ends: false }));
    expect(`prazo: ${name}`, [line(text), late(ms, least) || ms], [wanted, true]);
  }));
  // One byte at a time does not renew the timeout of the headers.
  const [text, ms] = await timed(() => talk(port, [..."GET / HTTP/1.1\r\nHost: abcdefghi"], { ends: false, pause: 50 }));
  expect("prazo: aos poucos", [line(text), late(ms, 500) || ms], ["HTTP/1.1 408 Request Timeout", true]);
  // Whoever does not read: 600 ms plus 1 s for every 16 KiB of a response that does not fit in the network.
  const { exit } = await server.stop();
  expect("prazos: terminou", exit, 0);
  const slow = await serving(["", "", "", 1000, "", "", "", "", "", ""]);
  const size = 16_000_000;
  const [closed, took] = await timed(() => new Promise<string>((resolve) => {
    const socket = connect(slow.port, "127.0.0.1", () => socket.write(get(`GET /size/${size} HTTP/1.1`)));
    socket.pause();
    setTimeout(() => {
      socket.destroy();
      resolve("segue");
    }, 3000);
    socket.on("error", () => resolve("fechou"));
  }));
  expect("quem não lê uma resposta grande tem o tempo dela", [closed, took >= 2900], ["segue", true]);
  expect("e o servidor segue", line(await talk(slow.port, [get("GET / HTTP/1.1")])), "HTTP/1.1 200 OK");
  await slow.stop();
}

async function memory() {
  const server = await serving(["", "", "", "", "", "", 30_000_000]);
  const port = server.port;
  // Three from the same address, which do not read: the largest and oldest leaves to make room for the last one.
  const ended: string[] = [];
  const hog = (name: string, size: number) => new Promise<Socket>((resolve) => {
    const socket = connect({ port, host: "127.0.0.1" }, () => socket.write(get(`GET /size/${size} HTTP/1.1`)));
    socket.pause();
    const watch = setInterval(() => { // without reading, the end only shows up as an error when writing
      if (!socket.destroyed) socket.write("\r");
    }, 20);
    socket.on("error", () => {}).on("close", () => {
      clearInterval(watch);
      ended.push(name);
    });
    setTimeout(() => resolve(socket), 300);
  });
  const open = [await hog("a", 14_000_000), await hog("b", 13_000_000)];
  expect("cabem duas", ended, []);
  expect("uma pequena cabe", line(await talk(port, [get("GET / HTTP/1.1")])), "HTTP/1.1 200 OK");
  open.push(await hog("c", 12_000_000));
  await sleep(300);
  expect("a maior e mais antiga saiu", ended, ["a"]);
  expect("uma que não cabe sozinha", line(await talk(port, [get("GET /size/30000001 HTTP/1.1")])), "HTTP/1.1 500 Internal Server Error");
  for (const socket of open) socket.destroy();
  await sleep(50);
  expect("uma no limite", (await talk(port, [get("GET /size/29900000 HTTP/1.1")])).length > 29_900_000, true);
  const { exit, stderr } = await server.stop();
  expect("memória: terminou", [exit, LIVE.test(stderr)], [0, true]);
  { // the path and the query count while the headers have not ended, and not after the response
    const server = await serving(["", "", "", "", "", "", 1_000_000]);
    let ended = 0;
    const long = async (text: string) => {
      const open = await Promise.all(Array.from({ length: 200 }, () => new Promise<Socket>((resolve) => {
        const socket = connect({ port: server.port, host: "127.0.0.1" }, () => socket.write(text, () => resolve(socket)));
        socket.on("error", () => {}).on("close", () => ended++).resume();
      })));
      await sleep(500);
      const count = ended;
      for (const socket of open) socket.destroy();
      await sleep(100);
      ended = 0;
      return count;
    };
    const target = `/size/1/${"a".repeat(4000)}?${"b".repeat(4000)}`;
    const cut = await long(`GET ${target} HTTP/1.1\r\nHost: a`);
    holds("caminho e consulta contam em memoryLimit", cut >= 70 && cut < 100, cut);
    expect("e saem da conta depois da resposta", await long(get(`GET ${target} HTTP/1.1`)), 0);
    expect("conta do alvo: terminou", (await server.stop()).exit, 0);
  }
}

async function control() {
  { // connections that wait
    const server = await serving(["", "", 1000, "", "", 2]);
    const first = connect(server.port, "127.0.0.1").on("error", () => {});
    const second = connect(server.port, "127.0.0.1").on("error", () => {});
    await sleep(200);
    const third = timed(() => talk(server.port, [get("GET / HTTP/1.1")]));
    await sleep(300);
    first.destroy();
    const [text, ms] = await third;
    expect("a terceira conexão espera", [line(text), ms >= 290 && ms < 900 || ms], ["HTTP/1.1 200 OK", true]);
    second.destroy();
    expect("terminou", (await server.stop()).exit, 0);
  }
  { // the time of answer does not count for the others, unless it is an async one, which only waits
    const server = await serving([400, "", "", "", 3000]);
    const waiting = timed(() => talk(server.port, ["GET / HTTP/1.1\r\n", `${HOST}\r\n`], { pause: 700 }));
    await sleep(100);
    const sleeping = talk(server.port, [get("GET /sleep/600 HTTP/1.1")]);
    expect("answer demorada não gasta o prazo dos outros", line((await waiting)[0]), isAsync ? "HTTP/1.1 408 Request Timeout" : "HTTP/1.1 200 OK");
    await sleeping;
    // print comes out before waiting, and an invalid response is reported
    await talk(server.port, [get("GET /print HTTP/1.1")]);
    await sleep(50);
    expect("print sai logo", server.stdout(), "/print\n");
    const bad: [string, string][] = [
      ["/header/A?x(LF)y", "the value of a header has a character that it cannot have"], ["/header/A%20b?x", ""], ["/header/A:b?x", "the name of a header has a character that it cannot have"],
      ["/header/Content-Length?1", "the header Content-Length belongs to the server"], ["/status/199", "the status 199 is not one from 200 to 599"], ["/status/600", "the status 600 is not one from 200 to 599"],
      ["/status/204?x", "a response with the status 204 has no body"], ["/status/304?x", "a response with the status 304 has no body"],
    ];
    for (const [path, reason] of bad) {
      if (reason === "") continue;
      const before = server.stderr().length;
      const got = await talk(server.port, [get(`GET ${path} HTTP/1.1`) + again]);
      expect(`resposta inválida ${path}`, [line(got), got.match(/^HTTP\/1.1 200 OK/m) !== null], ["HTTP/1.1 500 Internal Server Error", true]);
      await sleep(20);
      expect(`o aviso de ${path}`, server.stderr().slice(before), `types: the response to GET ${path.split("?")[0]} cannot be sent: ${reason}\n`);
    }
    expect("204", undated(await talk(server.port, [get("GET /status/204 HTTP/1.1")])), `HTTP/1.1 204 No Content\r\nDate: ${EPOCH}\r\nConnection: keep-alive\r\n\r\n`);
    expect("304", undated(await talk(server.port, [get("GET /status/304 HTTP/1.1")])), `HTTP/1.1 304 Not Modified\r\nDate: ${EPOCH}\r\nConnection: keep-alive\r\n\r\n`);
    expect("sem nome", undated(await talk(server.port, [get("GET /status/299?x HTTP/1.1")])), `HTTP/1.1 299 \r\nDate: ${EPOCH}\r\nConnection: keep-alive\r\nContent-Length: 1\r\n\r\nx`);
    expect("HEAD grande", undated(await talk(server.port, [get("HEAD /size/100000 HTTP/1.1")])), `HTTP/1.1 200 OK\r\nDate: ${EPOCH}\r\nConnection: keep-alive\r\nContent-Length: 100000\r\n\r\n`);
    expect("JSON", (await talk(server.port, [get("GET /json HTTP/1.1")])).endsWith(`Content-Type: application/json\r\n\r\n{"x":1,"name":"\xc3\xa9"}`), true);
    holds("quem ligou", /\r\n\r\n127\.0\.0\.1:\d+$/.test(await talk(server.port, [get("GET /peer HTTP/1.1")])), "peer");
    const date = /Date: (.*)\r/.exec(await talk(server.port, [get("GET / HTTP/1.1")]))![1]!;
    holds("a data", Math.abs(Date.parse(date) - Date.now()) < 2000 && new Date(date).toUTCString() === date, date);
    // stop finishes what is in progress, closes whoever is idle and refuses whoever arrives
    const idle = connect(server.port, "127.0.0.1");
    const idleEnd = new Promise((resolve) => idle.on("close", () => resolve("fechou")).on("error", () => {}));
    idle.resume();
    const half = talk(server.port, ["GET / HTTP/1.1\r\n", `${HOST}\r\n`], { pause: 300 });
    await sleep(100);
    await talk(server.port, [get("GET /stop HTTP/1.1")]);
    expect("quem está parado", await idleEnd, "fechou");
    expect("quem chega", await talk(server.port, [get("GET / HTTP/1.1")]).then(() => "atendido", () => "recusado"), "recusado");
    holds("quem estava no meio", /^HTTP\/1.1 200 OK\r\n[^]*Connection: close\r\n/.test(await half), await half);
    expect("fim", ((await server.stop())).exit, 0);
  }
  { // stopTimeout
    const server = await serving(["", "", "", "", 500]);
    const half = timed(() => talk(server.port, ["GET / HTTP/1.1\r\n"], { ends: false }));
    await sleep(100);
    const [{ exit }, ms] = await (async () => {
      const start = Date.now();
      return [await server.stop(), Date.now() - start] as const;
    })();
    expect("stopTimeout", [exit, ms >= 480 && ms < 2500 || ms], [0, true]);
    await half;
  }
  { // whoever was receiving a keep-alive response does not hold up the end, and waiting for it does not use the CPU
    const server = await serving(["", "", "", "", 10_000, 2]);
    const size = 30_000_000;
    let came = 0;
    const slow = connect(server.port, "127.0.0.1", () => slow.write(get(`GET /size/${size} HTTP/1.1`)));
    const closed = new Promise<number>((resolve) => slow.on("close", () => resolve(Date.now())));
    slow.on("data", (data) => came += data.length).on("error", () => {});
    slow.pause();
    await sleep(300);
    const idle = connect(server.port, "127.0.0.1").on("error", () => {}); // the second, which is the limit
    idle.resume();
    await sleep(100);
    idle.write(get("GET /stop HTTP/1.1"));
    await sleep(300);
    const ticks = () => windows ? 0 : Number(readFileSync(`/proc/${server.pid}/stat`, "utf8").split(") ")[1]!.split(" ").slice(11, 13).reduce((sum, one) => String(Number(sum) + Number(one)))); // of 10 ms
    const before = ticks();
    await sleep(1000);
    const spent = ticks() - before;
    expect("parar com o limite de conexões cheio não gasta a CPU", spent < 20 || spent, true);
    const start = Date.now();
    slow.resume();
    const took = await closed - start;
    expect("parar entrega a resposta que saía", came > size, true);
    expect("e fecha a conexão logo depois", took < 5000 || took, true);
    expect("parar no meio de uma resposta: terminou", ((await server.ended) as { exit: number }).exit, 0);
  }
  if (!windows) {
    for (const signal of ["SIGINT", "SIGTERM"] as const) {
      const server = await serving(["", "", "", "", 1000]);
      const half = talk(server.port, ["GET / HTTP/1.1\r\n", `${HOST}\r\n`], { pause: 200 });
      await sleep(100);
      process.kill(server.pid, signal);
      expect(`${signal}: termina o que começou`, line(await half), "HTTP/1.1 200 OK");
      expect(`${signal}: código`, ((await server.ended) as { exit: number }).exit, 0);
      const other = await serving();
      const child = talk(other.port, [get("GET /sleep/5000 HTTP/1.1")]).catch(() => "caiu");
      await sleep(100);
      const start = Date.now();
      process.kill(other.pid, "SIGINT");
      await sleep(50);
      process.kill(other.pid, signal);
      expect(`${signal} duas vezes`, [((await other.ended) as { exit: number | null }).exit, Date.now() - start < 1000], [null, true]);
      await child;
    }
  }
}

// ---------------------------------------------------------------- files

async function folders() {
  mkdirSync(join(files, "sub"), { recursive: true });
  mkdirSync(join(folder, "arquivos-2"));
  writeFileSync(join(files, "a.txt"), "texto");
  writeFileSync(join(files, "sub", "b.HTML"), "<b>");
  writeFileSync(join(files, "grande"), Buffer.alloc(3_000_001, "ab"));
  writeFileSync(join(files, "vazio.json"), "");
  writeFileSync(join(folder, "segredo"), "segredo");
  writeFileSync(join(folder, "arquivos-2", "x"), "segredo");
  if (!windows) {
    symlinkSync("../segredo", join(files, "fora"));
    symlinkSync("a.txt", join(files, "dentro"));
    symlinkSync("..", join(files, "acima"));
    symlinkSync(join(files, "sub"), join(files, "completo"));
    symlinkSync("nada", join(files, "quebrado"));
    symlinkSync("laço", join(files, "laço"));
    run(["mkfifo", join(files, "tubo")], "");
  }
  const server = await serving();
  const ask = async (path: string) => {
    const got = await talk(server.port, [get(`GET /file/${path} HTTP/1.1`, `${HOST}Connection: close\r\n`)]);
    const at = got.indexOf("\r\n\r\n");
    return [Number(got.slice(9, 12)), /Content-Type: (.*)\r/.exec(got)?.[1], got.slice(at + 4)];
  };
  expect("um arquivo", await ask("a.txt"), [200, "text/plain; charset=utf-8", "texto"]);
  expect("em uma pasta", await ask("sub/b.HTML"), [200, "text/html; charset=utf-8", "<b>"]);
  expect("vazio", await ask("vazio.json"), [200, "application/json", ""]);
  const big = await ask("grande");
  expect("grande", [big[0], big[1], big[2] === readFileSync(join(files, "grande"), "latin1")], [200, "application/octet-stream", true]);
  // The number is what the system gave, or 0 in what the server refuses by itself.
  const refused = async (path: string, reason: string, linux = 0, other = 0) => expect(`o arquivo ${path}`, await ask(path), [404, "text/plain; charset=utf-8", `${reason}/${windows ? other : linux}`]);
  await refused("nada", "notFound", 2, 2);
  await refused("", "notFile");
  await refused("sub", "notFile");
  for (const path of ["a.txt/", "a.txt/.", "nada/", "nada/.."]) await refused(path, "notFile"); // only through the text, since 0.4.0
  expect("o que .. tira do texto", await ask("nada/../a.txt"), [200, "text/plain; charset=utf-8", "texto"]);
  for (const path of ["../segredo", "..%2fsegredo", "%2e%2e/segredo", "sub/../../segredo", "../arquivos-2/x", "../arquivos/a.txt", "..", "../../../../../../etc/passwd"]) await refused(path, "outside");
  for (const path of ["/etc/passwd", "%2fetc%2fpasswd", "//etc/passwd", "%252e%252e/segredo", "..%252fsegredo"]) await refused(path, "notFound", 2, path.includes("..%") ? 2 : 3);
  if (windows) {
    for (const path of ["..%5csegredo", "a.txt:x", "C:%5cwindows%5cwin.ini", "a.txt::$DATA", "C:/windows/win.ini"]) await refused(path, "outside");
    for (const path of ["a.txt.", "a.txt%20", "NUL", "nul.txt"]) await refused(path, "invalidPath");
  } else {
    expect("um atalho para dentro", await ask("dentro"), [200, "application/octet-stream", "texto"]);
    expect("o vizinho de um atalho, pelo texto", await ask("acima/../a.txt"), [200, "text/plain; charset=utf-8", "texto"]);
    expect("um atalho completo", await ask("completo/b.HTML"), [200, "text/html; charset=utf-8", "<b>"]);
    await refused("fora", "outside");
    await refused("acima/segredo", "outside");
    await refused("acima/arquivos-2/x", "outside");
    await refused("acima", "outside");
    expect("sai e volta por um atalho", await ask("acima/arquivos/a.txt"), [200, "text/plain; charset=utf-8", "texto"]);
    await refused("quebrado", "notFound", 2);
    await refused("la%C3%A7o", "other", 40);
    await refused("tubo", "notFile");
    await refused("a.txt/b", "notDirectory", 20);
    await refused("..%5csegredo", "notFound", 2);
  }
  const { exit, stderr } = await server.stop();
  expect("arquivos: terminou", [exit, LIVE.test(stderr)], [0, true]);
}

// ---------------------------------------------------------------- partes puras

function parts() {
  const said = (...args: string[]) => {
    const { exit, stdout, stderr } = run(commandOf(["parts", ...args]), "", { cwd: folder });
    return exit === 0 ? stdout : `${exit} ${/D\d{4}/.exec(stderr)?.[0]}`;
  };
  for (const [pattern, path, wanted] of [
    ["/", "/", ""], ["/", "/a", "null"], ["/a", "/a", ""], ["/a", "/a/", "null"], ["/a", "/A", "null"], ["/a b", "/a%20b", ""], ["/:x", "/a%2Fb", "<a/b>"], ["/:x", "/", "null"], ["/:x/:y", "/1/2", "<1><2>"],
    ["/:x/c", "/1/c", "<1>"], ["/:x/c", "/1/d", "null"], ["/f/*", "/f/", "<>"], ["/f/*", "/f", "null"], ["/f/*", "/f/a/b%20c", "<a/b c>"], ["/*", "/", "<>"], ["/:x/*", "/a//b", "<a></b>"], ["/a/b", "/a%2Fb", "null"], ["/:x", "/+", "<+>"],
    ["a", "/a", "101 D0008"], ["", "/", "101 D0008"], ["/*/a", "/b/a", "101 D0008"], ["/a*", "/ab", "101 D0008"], ["/:", "/a", "101 D0008"],
  ] as const) expect(`matchPath ${pattern} ${path}`, said("path", pattern, path), wanted);
  for (const [query, name, wanted] of [["a=1&b=2&a=3", "a", "<1><3>"], ["a", "a", "<>"], ["a=", "a", "<>"], ["", "a", ""], ["", "", ""], ["a=b+c%2B%26", "a", "<b c+&>"], ["a%20b=1", "a b", "<1>"], ["a+b=1", "a b", "<1>"], ["a=b=c", "a", "<b=c>"], ["&&a=1&", "a", "<1>"], ["=x", "", "<x>"], ["A=1", "a", ""]] as const) {
    expect(`queryValues ${query} ${name}`, said("query", query, name), wanted);
  }
  const head = (...args: string[]) => output(run(commandOf(["header", ...args]), "", { cwd: folder }));
  expect("header", head("Location", "/a?b"), "Location: /a?b");
  expect("header com LF", head("Location", "/a\nB: c"), "InvalidHeader Location: the value of a header has a character that it cannot have\n");
  expect("header do servidor", head("content-length", "1"), "InvalidHeader content-length: the header content-length belongs to the server\n");
  expect("header sem nome", head("", "1"), "InvalidHeader : the name of a header has a character that it cannot have\n");
}

// ---------------------------------------------------------------- cliente

async function client() {
  type Asked = { got: string; seen: string };
  async function ask(answers: string[], args: { method?: string; path?: string; body?: string; timeout?: number; bodyLimit?: number; headerLimit?: number; headers?: string[]; keeps?: boolean; host?: string } = {}): Promise<Asked> {
    let seen = "";
    const server = createServer({ allowHalfOpen: true }, (socket) => {
      socket.on("error", () => {}).setEncoding("latin1").on("data", async (data) => {
        const first = !seen.includes("\r\n\r\n");
        seen += data;
        if (!first || !seen.includes("\r\n\r\n")) return;
        for (const one of answers) {
          socket.write(one, "latin1");
          await sleep(5);
        }
        if (args.keeps !== true) socket.end();
      });
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const port = (server.address() as AddressInfo).port;
    const command = commandOf(["ask", args.method ?? "GET", `http://${args.host ?? "127.0.0.1"}:${port}${args.path ?? "/"}`, args.body ?? "", `${args.timeout ?? ""}`, `${args.bodyLimit ?? ""}`, `${args.headerLimit ?? ""}`, ...(args.headers ?? [])]);
    const child = spawn(command[0]!, command.slice(1), { cwd: folder, stdio: ["ignore", "pipe", "pipe"] });
    let [stdout, stderr] = ["", ""];
    child.stdout.setEncoding("latin1").on("data", (text) => stdout += text);
    child.stderr.setEncoding("latin1").on("data", (text) => stderr += text);
    const exit = await new Promise((resolve) => child.on("close", resolve));
    server.close();
    if (exit !== 0 || !LIVE.test(stderr)) stdout = `${exit} ${stdout} ${stderr}`;
    return { got: stdout.replaceAll(`:${port}`, ":PORTA"), seen: seen.replaceAll(`:${port}`, ":PORTA") };
  }
  const OK = "HTTP/1.1 200 OK\r\n";
  const good: [string, string[], string, Parameters<typeof ask>[1]?][] = [
    ["com tamanho", [`${OK}Content-Length: 3\r\nA: b\r\n\r\nabc`], "200\ncontent-length=3\na=b\n\nabc"],
    ["em pedaços", [..."HTTP/1.1 200 OK\r\nContent-Length: 3\r\n\r\nabc"], "200\ncontent-length=3\n\nabc"],
    ["sem fechar", [`${OK}Content-Length: 3\r\n\r\nabc`], "200\ncontent-length=3\n\nabc", { keeps: true }],
    ["com sobra", [`${OK}Content-Length: 3\r\n\r\nabcdef`], "200\ncontent-length=3\n\nabc"],
    ["até fechar", [`${OK}\r\nabc`, "def"], "200\n\n\nabcdef"],
    ["até fechar, vazio", [`${OK}\r\n`], "200\n\n\n"],
    ["1.0", ["HTTP/1.0 404 Not Found\r\n\r\nx"], "404\n\n\nx"],
    ["blocos", [`${OK}Transfer-Encoding: chunked\r\n\r\n3\r\nabc\r\n2;x\r\nde\r\n0\r\nT: u\r\n\r\n`], "200\ntransfer-encoding=chunked\n\nabcde", { keeps: true }],
    ["100 antes", ["HTTP/1.1 100 Continue\r\n\r\n", "HTTP/1.1 103 Early Hints\r\nLink: x\r\n\r\n", `${OK}Content-Length: 0\r\n\r\n`], "200\ncontent-length=0\n\n", { keeps: true }],
    ["204 com tamanho", ["HTTP/1.1 204 No Content\r\nContent-Length: 5\r\n\r\n"], "204\ncontent-length=5\n\n", { keeps: true }],
    ["304", ["HTTP/1.1 304 Not Modified\r\nContent-Length: 5\r\n\r\n"], "304\ncontent-length=5\n\n", { keeps: true }],
    ["HEAD", [`${OK}Content-Length: 5\r\n\r\n`], "200\ncontent-length=5\n\n", { method: "HEAD", keeps: true }],
    ["301 é devolvida", ["HTTP/1.1 301 Moved\r\nLocation: http://b/\r\nContent-Length: 0\r\n\r\n"], "301\nlocation=http://b/\ncontent-length=0\n\n"],
    ["sem nome do status", ["HTTP/1.1 200 \r\nContent-Length: 0\r\n\r\n"], "200\ncontent-length=0\n\n"],
    ["corpo no limite", [`${OK}\r\nabc`], "200\n\n\nabc", { bodyLimit: 3 }],
  ];
  const RULES = "InvalidResponse the answer does not follow the rules of HTTP\n";
  const END = "InvalidResponse the connection ended before the end of the answer\n";
  const BODY = "InvalidResponse the body of the answer passes bodyLimit\n";
  const HEADS = "InvalidResponse the headers of the answer pass headerLimit\n";
  const bad: typeof good = [
    ["nada", [], END], ["linha pela metade", ["HTTP/1.1 20"], END], ["corpo pela metade", [`${OK}Content-Length: 5\r\n\r\nabc`], END], ["blocos pela metade", [`${OK}Transfer-Encoding: chunked\r\n\r\n3\r\nabc\r\n`], END],
    ...["HTTP/1.1 200 OK\n\r\n", "HTTP/2.0 200 OK\r\n\r\n", "HTTP/1.1 20 OK\r\n\r\n", "HTTP/1.1  200 OK\r\n\r\n", "HTTP/1.1 2000 OK\r\n\r\n", "HTTP/1.1 600 OK\r\n\r\n", "HTTP/1.1 099 OK\r\n\r\n", "HTTP/1.1 101 Switching\r\n\r\n", "HTTP/1.1 200\x01OK\r\n\r\n", "HTTP/1.1 200 a\x01\r\n\r\n", "ICY 200 OK\r\n\r\n", "\r\nHTTP/1.1 200 OK\r\n\r\n"].map((one): (typeof good)[number] => [JSON.stringify(one), [one], RULES]),
    ...["Content-Length: 3\r\nContent-Length: 3", "Content-Length: +3", "Content-Length: 3\r\nTransfer-Encoding: chunked", "Transfer-Encoding: gzip, chunked", "Transfer-Encoding: chunked\r\nTransfer-Encoding: chunked", "A : b", " A: b", "A: b\0", "A"].map((one): (typeof good)[number] => [JSON.stringify(one), [`${OK}${one}\r\n\r\nabc`], RULES]),
    ["bloco errado", [`${OK}Transfer-Encoding: chunked\r\n\r\nx\r\n`], RULES],
    ["corpo acima, com tamanho", [`${OK}Content-Length: 4\r\n\r\nabcd`], BODY, { bodyLimit: 3 }], ["corpo acima, em blocos", [`${OK}Transfer-Encoding: chunked\r\n\r\n4\r\nabcd\r\n0\r\n\r\n`], BODY, { bodyLimit: 3 }], ["corpo acima, até fechar", [`${OK}\r\nabcd`], BODY, { bodyLimit: 3 }],
    ["cabeçalhos acima", [`${OK}A: ${"b".repeat(100)}\r\n\r\n`], HEADS, { headerLimit: 100 }], ["1xx sem fim", ["HTTP/1.1 100 Continue\r\n\r\n".repeat(50)], HEADS, { headerLimit: 200 }],
    ["prazo", [OK], "NetFailed timedOut/0 127.0.0.1:PORTA\n", { timeout: 300, keeps: true }], ["prazo, aos poucos", [`${OK}\r\n`, ..."x".repeat(200)], "NetFailed timedOut/0 127.0.0.1:PORTA\n", { timeout: 400, keeps: true }],
  ];
  for (const [name, answers, wanted, args] of [...good, ...bad]) expect(`cliente: ${name}`, (await ask(answers, args)).got, wanted);
  const empty = [`${OK}Content-Length: 0\r\n\r\n`];
  for (const [name, args, wanted] of [
    ["GET", { path: "/a?b=c#d" }, "GET /a?b=c HTTP/1.1\r\nHost: 127.0.0.1:PORTA\r\nConnection: close\r\n\r\n"], ["sem caminho", { path: "" }, "GET / HTTP/1.1\r\nHost: 127.0.0.1:PORTA\r\nConnection: close\r\n\r\n"],
    ["só a consulta", { path: "?x" }, "GET /?x HTTP/1.1\r\nHost: 127.0.0.1:PORTA\r\nConnection: close\r\n\r\n"], ["GET com corpo", { body: "corpo" }, "GET / HTTP/1.1\r\nHost: 127.0.0.1:PORTA\r\nConnection: close\r\nContent-Length: 5\r\n\r\ncorpo"],
    ["POST", { method: "POST", body: "corpo", headers: ["A", "b", "C", ""] }, "POST / HTTP/1.1\r\nHost: 127.0.0.1:PORTA\r\nConnection: close\r\nContent-Length: 5\r\nA: b\r\nC: \r\n\r\ncorpo"],
    ["POST vazio", { method: "POST" }, "POST / HTTP/1.1\r\nHost: 127.0.0.1:PORTA\r\nConnection: close\r\nContent-Length: 0\r\n\r\n"], ["um método que ninguém conhece", { method: "Quem-Sabe" }, "Quem-Sabe / HTTP/1.1\r\nHost: 127.0.0.1:PORTA\r\nConnection: close\r\n\r\n"], ["por nome", { host: "localhost" }, "GET / HTTP/1.1\r\nHost: localhost:PORTA\r\nConnection: close\r\n\r\n"],
  ] as [string, Parameters<typeof ask>[1], string][]) expect(`o que o cliente envia: ${name}`, await ask(empty, args), { got: "200\ncontent-length=0\n\n", seen: wanted });
  const refused = (url: string, ...headers: string[]) => output(run(commandOf(["ask", "GET", url, "", "2000", "", "", ...headers]), "", { cwd: folder }));
  expect("https", refused("https://a/"), "InvalidResponse https is not supported\n");
  for (const url of ["", "a", "/a", "http://", "http:///a", "http://a b/", "http://a/b c", "http://x@a/", "http://a:0/", "http://a:99999/", "http://a:b/", "http://a/\n", "http://a/é", "http://[::1/", "ftp://a/"]) expect(`endereço ${JSON.stringify(url)}`, refused(url), "InvalidResponse the address is not valid\n");
  const asking = (method: string) => output(run(commandOf(["ask", method, "http://127.0.0.1/", "", "2000", "", ""]), "", { cwd: folder }));
  for (const method of ["", "A B", "GET ", "A\r\nB", "é", "A:", "X".repeat(33)]) expect(`método ${JSON.stringify(method)}`, asking(method), "InvalidResponse the method is not valid\n");
  for (const method of ["CONNECT", "connect", "Connect"]) expect(method, asking(method), "InvalidResponse CONNECT is not supported\n");
  expect("cabeçalho com LF", refused("http://127.0.0.1/", "A", "b\r\nC: d"), "InvalidResponse the value of a header has a character that it cannot have\n");
  expect("Host", refused("http://127.0.0.1/", "host", "b"), "InvalidResponse the header Host comes from the address\n");
  { // whoever closes without reading everything: the number is that of the failed send, not of the later read
    const rude = createServer((socket) => {
      socket.pause().on("error", () => {});
      setTimeout(() => socket.resetAndDestroy(), 200);
    });
    await new Promise<void>((resolve) => rude.listen(0, "127.0.0.1", resolve));
    const { port } = rude.address() as AddressInfo;
    const command = commandOf(["ask", "POST", `http://127.0.0.1:${port}/`, "#50000000", "", "", ""]);
    const said = await new Promise<string>((resolve) => {
      let text = "";
      spawn(command[0]!, command.slice(1), { cwd: folder }).on("close", (code, signal) => resolve(code === 0 ? text : `${signal ?? code} ${text}`)).stdout.on("data", (part) => text += part);
    });
    rude.close();
    expect("quem fecha sem ler", said.replace("\r", ""), `NetFailed closed/${windows ? 10054 : 104} 127.0.0.1:${port}\n`);
  }
  // the two together
  const server = await serving();
  const both = output(run(commandOf(["ask", "POST", `http://127.0.0.1:${server.port}/x?y`, "z".repeat(500), "", "", ""]), "", { cwd: folder }));
  holds("cliente e servidor", both.startsWith("200\n") && both.endsWith(`|127.0.0.1:${server.port}|${"z".repeat(500)}`), both);
  await server.stop();
}

// Each system call of the server fails, one at a time. It keeps serving, or `serve` throws NetFailed, and nothing
// stays open. Only on Linux. `close` is left out: the system closes even when it fails, and strace does not let it close.
async function broken() {
  if (windows) return;
  if (run(["strace", "-V"], "").exit !== 0) {
    console.log("NÃO RODOU a falha de cada chamada ao sistema do servidor: precisa do strace");
    checks++;
    failures += process.argv.includes("--partial") ? 0 : 1;
    return;
  }
  const CALLS = ["socket", "setsockopt", "bind", "listen", "getsockname", "epoll_create1", "eventfd2", "epoll_ctl", "epoll_wait", "accept4", "recvfrom", "sendto", "shutdown", "openat", "read", "fstat"];
  const log = join(folder, "strace-serve");
  writeFileSync(join(files, "grande.bin"), "x".repeat(3_000_000));
  const load = async (port: number) => {
    const quiet = (parts: string[], how = {}) => talk(port, parts, how).catch(() => "");
    await quiet([get("GET / HTTP/1.1"), get("GET /2 HTTP/1.1")], { pause: 5 });
    await Promise.all([
      quiet([post("Content-Length: 200000\r\n", "x".repeat(200_000))]), quiet([chunked("3\r\nabc\r\n0\r\n\r\n")]), quiet(["GET / HT"]), quiet(["x\r\n\r\n"]),
      quiet([get("GET /file/grande.bin HTTP/1.1")]),
    ]);
  };
  // The call `call` of number `count`, those that passed and what stayed open.
  const read = (file: string) => {
    const seen: Record<string, number> = {};
    const open = new Set<string>();
    for (const line of readFileSync(file, "latin1").split("\n")) {
      const [, call, args, result] = /^(\w+)\((.*)\) += (-?\w+)/.exec(line) ?? [];
      if (call === undefined) continue;
      seen[call] = (seen[call] ?? 0) + 1;
      if (["socket", "accept4", "epoll_create1", "eventfd2", "openat"].includes(call) && Number(result) >= 0) open.add(result!);
      if (call === "close") open.delete(args!);
    }
    return { seen, open: [...open] };
  };
  const plain = await serving([], "127.0.0.1", ["strace", "-o", log]);
  await load(plain.port);
  expect("serve com o strace", (await plain.stop()).exit, 0);
  const { seen, open } = read(log);
  expect("o que serve deixa aberto", open, []);
  // The second getsockname is that of `port`, which without it gives 0, and the test would have nobody to connect to.
  const all = CALLS.flatMap((call) => Array.from({ length: Math.min(seen[call] ?? 0, call === "getsockname" ? 1 : 5) }, (_, i) => [call, i + 1, "EIO"] as const));
  for (const [call, error] of [["accept4", "EMFILE"], ["accept4", "ECONNABORTED"], ["epoll_wait", "EINTR"], ["accept4", "EINTR"], ["recvfrom", "EINTR"], ["sendto", "EINTR"], ["sendto", "EAGAIN"], ["recvfrom", "EAGAIN"]] as const) all.push([call as string, 1, error] as never);
  await each(all, 4, async ([call, count, error]) => {
    const name = `${call} número ${count} com ${error}`;
    const file = `${log}-${call}-${count}-${error}`;
    const before = ["strace", "-o", file, "-e", `inject=${call}:error=${error}:when=${count}`];
    const server = await serving([], "127.0.0.1", before).catch((reason) => String(reason.message));
    if (typeof server === "string") { // did not even start: listen throws
      holds(`${name}: não começa`, /^serve não começou: 0 null NetFailed \w+\/5 127\.0\.0\.1:0\n alloc live=0 /.test(server), server);
    } else {
      await load(server.port);
      const text = await talk(server.port, [get("GET / HTTP/1.1")]).catch((reason) => String(reason.code));
      const { exit, stdout, stderr } = await server.stop();
      const right = /^NetFailed \w+\/5 /.test(stdout) ? !line(text).includes("200") : line(text) === "HTTP/1.1 200 OK" && stdout === "fim\n";
      holds(`${name}: continua ou lança`, exit === 0 && right && LIVE.test(stderr), `${exit} ${line(text)} ${stdout} ${stderr}`);
    }
    expect(`${name}: fecha tudo`, read(file).open, []);
  });
  console.log(`${all.length} falhas forçadas no servidor`);
}

parts();
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1]!.split(",") : null;
for (const body of [folders, same, fullReads, deadlines, memory, control, broken, client]) if (only?.includes(body.name) ?? true) await body().catch((error) => expect(`${body.name} chegou ao fim`, String(error.stack), ""));
console.log(`${checks} verificações com a semente ${seed}, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
