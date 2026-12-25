// Confere std/http com http.ty: as requisições contra http-model.ts, em simulate e em serve, inteiras, byte a byte e
// cortadas em pontos sorteados; os limites, os prazos e a memória cheia de serve; os arquivos; e o cliente.
// Uso: node compiler/test/http.ts [--wine] [--work PASTA] [--count N] [--seed N]
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { connect, createServer, type AddressInfo, type Socket } from "node:net";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { randomInt } from "node:crypto";
import { run } from "../../tools/lib/process.ts";
import { DEFAULTS, model, type Limits, type Step } from "./http-model.ts";
import { exe, root, windows, wine, workFolder } from "./system.ts";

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
const built = run([compiler, "build", join(import.meta.dirname, "http.ty"), "-o", file, "--target", target, "--debug-alloc"]);
if (built.exit !== 0) throw new Error(`não compilou: ${built.stderr}`);
const commandOf = (args: string[]) => wine ? [...wine.prefix, "LC_ALL=C.UTF-8", wine.loader, file, ...args] : [file, ...args];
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

// ---------------------------------------------------------------- casos escritos à mão, das RFCs

const HOST = "Host: a\r\n";
const get = (line: string, headers = HOST) => `${line}\r\n${headers}\r\n`;
const post = (headers: string, body = "") => `POST / HTTP/1.1\r\n${HOST}${headers}\r\n${body}`;
const chunked = (body: string) => post("Transfer-Encoding: chunked\r\n", body);
// O que cada um recebe: 100, 200 ou a recusa. Uma lista vazia é uma requisição que não terminou.
const cases: [string, string, number[]][] = [];
const add = (name: string, input: string, ...wanted: number[]) => cases.push([name, input, wanted]);
for (const method of ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]) add(`método ${method}`, get(`${method} / HTTP/1.1`), 200);
for (const method of ["CONNECT", "TRACE", "get", "Get", "PROPFIND", "G", "GETS", "GE", "M-SEARCH", "!#$%&'*+-.^_`|~", "X".repeat(32), "X".repeat(33)]) add(`método ${method}`, get(`${method} / HTTP/1.1`), 501);
for (const c of "()<>@,;:\\\"/[]?={}\t\x00\x01\x0b\x0c\x7f\x80\xff\r") add(`método com ${JSON.stringify(c)}`, get(`G${c}T / HTTP/1.1`), 400);
for (const line of ["", " GET / HTTP/1.1", "GET", "GET ", "GET /", "GET / ", "GET  / HTTP/1.1", "GET /  HTTP/1.1", "GET / HTTP/1.1 ", "GET\t/ HTTP/1.1", "GET /\tHTTP/1.1", "GET / HTTP/1.1\t", "GET / HTTP/1.1 x", "HTTP/1.1 200 OK"]) add(`linha ${JSON.stringify(line)}`, get(line), 400);
for (const version of ["HTTP/2.0", "HTTP/1.2", "HTTP/0.9", "HTTP/3.0", "HTTP/9.9"]) add(`versão ${version}`, get(`GET / ${version}`), 505);
for (const version of ["http/1.1", "HTTP/1", "HTTP/1.", "HTTP/11", "HTTP/1.10", "HTTP/01.1", "HTTP/1,1", "HTTP 1.1", "HTTPS/1.1", "HTTP/+1.1", "HTTP/1.1\0", "ICY/1.1"]) add(`versão ${JSON.stringify(version)}`, get(`GET / ${version}`), 400);
for (const target of ["/a", "/?", "/?a=b&c=%20", "/a%20b", "//", "/a//b/../c", "/%2F", "/a;b=c", "/~a!$&'()*+,;=:@", "/a|b", "/[x]", "/?{}^`\\|", "/%FF", "/?%ff"]) add(`alvo ${target}`, get(`GET ${target} HTTP/1.1`), 200);
for (const target of ["a", "?a", "*", "/%", "/%2", "/%zz", "/%2g", "/%00", "/?%00", "/?%", "/?%1", "/a#b", "/?a#b", "/a\"b", "/<a>", "/a\\b", "/a^b", "/a`b", "/{a}", "/a\x01", "/\x7f", "/é", "/?é", "/a\rb", "http:/a", "https://a/", "ftp://a/", "a:80", "//?a\x00"]) add(`alvo ${JSON.stringify(target)}`, get(`GET ${target} HTTP/1.1`), 400);
add("OPTIONS *", get("OPTIONS * HTTP/1.1"), 200);
add("OPTIONS *?", get("OPTIONS *? HTTP/1.1"), 400);
for (const target of ["http://a", "http://a/", "http://a:80/", "HTTP://A/x?y", "http://a:/", "http://a?x"]) add(`alvo ${target}`, get(`GET ${target} HTTP/1.1`), 200);
for (const target of ["http://b/", "http:///", "http://", "http://a:81/", "http://x@a/", "http://a:b/", "http://a%/"]) add(`alvo ${target} com outro Host`, get(`GET ${target} HTTP/1.1`), 400);
add("sem Host", get("GET / HTTP/1.1", ""), 400);
add("sem Host em 1.0", get("GET / HTTP/1.0", ""), 200);
add("dois Host", get("GET / HTTP/1.1", HOST + HOST), 400);
add("dois Host em 1.0", get("GET / HTTP/1.0", HOST + HOST), 400);
add("dois Host diferentes", get("GET / HTTP/1.1", HOST + "host: b\r\n"), 400);
for (const host of ["", "a.b", "a:80", "a:", "[::1]", "[::1]:80", "127.0.0.1:8080", "xn--a", "a_b", "%41"]) add(`Host ${host}`, get("GET / HTTP/1.1", `Host: ${host}\r\n`), 200);
for (const host of ["a b", "a/b", "a@b", "a:b", "a:80:80", "[::1", "::1", "[]", "[g]", "[::1]x", ":80", "a,\"b", "a?", "a#", "http://a", "é", "a\\b"]) add(`Host ${host}`, get("GET / HTTP/1.1", `Host: ${host}\r\n`), 400);
for (const field of ["A:b", "A: b", "A:\tb\t ", "A:", "A: ", "a!#$%&'*+-.^_`|~1: x", "A: \xe9\xff", "A: \"(,;:\\)\"", "A: b  c", ":".padStart(300, "a")]) add(`campo ${JSON.stringify(field)}`, get("GET / HTTP/1.1", `${HOST}${field}\r\n`), 200);
for (const field of ["A : b", "A\t: b", " A: b", "\tA: b", "A", ": b", "", "A b: c", "A(: b", "A\0: b", "\xe9: b", "A: b\0", "A: b\rc", "A: \x01", "A: \x7f", "A: \x0b", "A: b\r", "A\r: b", "A:b\r\n c: d", "A:b\r\n\tc", "{a}: b", "a,b: c", "a/b: c", "\"a\": c"]) {
  if (field !== "") add(`campo ${JSON.stringify(field)}`, get("GET / HTTP/1.1", `${HOST}${field}\r\n`), 400);
}
add("campo dobrado no primeiro", get("GET / HTTP/1.1", ` x: y\r\n${HOST}`), 400);
add("LF sem CR na primeira linha", `GET / HTTP/1.1\n${HOST}\r\n`, 400);
add("LF sem CR em um campo", `GET / HTTP/1.1\r\nHost: a\n\r\n`, 400);
add("LF sem CR no fim", `GET / HTTP/1.1\r\n${HOST}\n`, 400);
add("CR CR LF", `GET / HTTP/1.1\r\r\n${HOST}\r\n`, 400);
add("CR solto no fim", `GET / HTTP/1.1\r\n${HOST}\r\r\n`, 400);
add("linha vazia antes", `\r\n${get("GET / HTTP/1.1")}`, 400);
add("LF antes", `\n${get("GET / HTTP/1.1")}`, 400);
add("nada", "");
add("só o começo", "GET / HT");
add("sem a linha vazia", `GET / HTTP/1.1\r\n${HOST}`);
add("metade do CR LF", `GET / HTTP/1.1\r\n${HOST}\r`);
add("TLS", "\x16\x03\x01\x02\x00\x01\x00\x01\xfc\x03\x03\n", 400);
add("prefácio de HTTP/2", "PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n", 501);
// tamanho do corpo e contrabando
add("Content-Length: 0", post("Content-Length: 0\r\n"), 200);
add("Content-Length: 3", post("Content-Length: 3\r\n", "abc"), 200);
add("Content-Length: 003", post("Content-Length: 003\r\n", "abc"), 200);
add("corpo pela metade", post("Content-Length: 3\r\n", "ab"));
add("corpo em GET", `GET / HTTP/1.1\r\n${HOST}Content-Length: 3\r\n\r\nabc`, 200);
add("HEAD e depois uma malformada", "HEAD / HTTP/1.1\r\nHost: a\r\n\r\nGET / HTTP1\r\nHost: a\r\n\r\n", 200, 400);
for (const size of ["+3", "-3", "3,3", "3, 3", "3 3", "0x3", "3.0", "", "a", "3a", "18446744073709551616", "99999999999999999999999", "\xd9\xa3", "\"3\"", "3;", "1e1"]) add(`Content-Length: ${size}`, post(`Content-Length: ${size}\r\n`, "abc"), 400);
for (const size of ["1048577", "18446744073709551615", "9999999999"]) add(`Content-Length: ${size}`, post(`Content-Length: ${size}\r\n`, "abc"), 413);
add("Content-Length repetido", post("Content-Length: 3\r\nContent-Length: 3\r\n", "abc"), 400);
add("Content-Length diferente", post("Content-Length: 3\r\ncontent-length: 4\r\n", "abc"), 400);
add("CL e TE", post("Content-Length: 5\r\nTransfer-Encoding: chunked\r\n", "0\r\n\r\n"), 400);
add("TE e CL", post("Transfer-Encoding: chunked\r\nContent-Length: 5\r\n", "0\r\n\r\n"), 400);
add("TE repetido", post("Transfer-Encoding: chunked\r\nTransfer-Encoding: chunked\r\n", "0\r\n\r\n"), 400);
add("TE em 1.0", `POST / HTTP/1.0\r\nTransfer-Encoding: chunked\r\n\r\n0\r\n\r\n`, 400);
for (const coding of ["identity", "gzip", "gzip, chunked", "chunked, chunked", "chunked, identity", "chunked,", ",chunked", "xchunked", "chunkedx", "\"chunked\"", "chunked;q=1", "", "chunked\t,", "x"]) add(`Transfer-Encoding: ${coding}`, post(`Transfer-Encoding: ${coding}\r\n`, "0\r\n\r\n"), 400);
for (const line of ["Transfer-Encoding : chunked", "Transfer-Encoding: \x0bchunked", " Transfer-Encoding: chunked", "Transfer-Encoding\r\n : chunked"]) add(JSON.stringify(line), post(`${line}\r\n`, "0\r\n\r\n"), 400);
for (const coding of ["chunked", "Chunked", "CHUNKED", " \tchunked \t"]) add(`Transfer-Encoding:${coding}`, post(`Transfer-Encoding:${coding}\r\n`, "0\r\n\r\n"), 200);
add("blocos", chunked("3\r\nabc\r\n0A\r\n0123456789\r\n0\r\n\r\n"), 200);
add("blocos com maiúsculas", chunked("a\r\n0123456789\r\nA\r\n0123456789\r\n000\r\n\r\n"), 200);
for (const extra of [";a", ";a=b", ";a=\"b\"", " ;a", "\t; a = b", ";", ";;;", ";\xe9"]) add(`extensão ${JSON.stringify(extra)}`, chunked(`1${extra}\r\nx\r\n0${extra}\r\n\r\n`), 200);
for (const size of ["", " 1", "+1", "-1", "0x1", "1 ", "1\t", "g", "1g", "1 x", "1\r", "1;\x01", "1;\0", "1;a\r", "12345678901234567", "00000000000000001", "1,"]) add(`tamanho ${JSON.stringify(size)}`, chunked(`${size}\r\nx\r\n0\r\n\r\n`), 400);
for (const size of ["100001", "ffffffffffffffff", "7fffffffffffffff"]) add(`tamanho ${size}`, chunked(`${size}\r\nx`), 413);
add("blocos que somam demais", chunked(`fffff\r\n${"x".repeat(0xfffff)}\r\n2\r\nxx\r\n0\r\n\r\n`), 413);
add("tamanho com LF só", chunked("1\nx\r\n0\r\n\r\n"), 400);
add("bloco sem CR LF", chunked("1\r\nxx\r\n0\r\n\r\n"), 400);
add("bloco com LF só", chunked("1\r\nx\n0\r\n\r\n"), 400);
add("bloco com CR e outro", chunked("1\r\nx\rx0\r\n\r\n"), 400);
add("bloco pela metade", chunked("5\r\nabc"));
add("sem o último bloco", chunked("1\r\nx\r\n"));
add("sem o fim", chunked("0\r\n"));
add("campos no fim", chunked("0\r\nA: b\r\nContent-Length: 9\r\n\r\n"), 200);
for (const field of ["A : b", " A: b", "A", "A: \0", "A: b\n"]) add(`campo no fim ${JSON.stringify(field)}`, chunked(`0\r\n${field}\r\n\r\n`), 400);
// limites
add("alvo no limite", get(`GET /${"a".repeat(8191)} HTTP/1.1`), 200);
add("alvo acima", get(`GET /${"a".repeat(8192)} HTTP/1.1`), 414);
add("alvo sem fim", `GET /${"a".repeat(9000)}`, 414);
add("método sem fim", "G".repeat(9000), 501);
add("100 campos", get("GET / HTTP/1.1", HOST + "a:b\r\n".repeat(99)), 200);
add("101 campos", get("GET / HTTP/1.1", HOST + "a:b\r\n".repeat(100)), 431);
add("cabeçalhos no limite", get("GET / HTTP/1.1", `${HOST}a:${"b".repeat(16384 - 9 - 4 - 2)}\r\n`), 200);
add("cabeçalhos acima", get("GET / HTTP/1.1", `${HOST}a:${"b".repeat(16384 - 9 - 4 - 1)}\r\n`), 431);
add("campo sem fim", `GET / HTTP/1.1\r\n${HOST}a: ${"b".repeat(17000)}`, 431);
add("extensões demais", chunked(`1;${"a".repeat(16384)}\r\nx\r\n0\r\n\r\n`), 431);
add("extensões que somam demais", chunked(`1;${"a".repeat(999)}\r\nx\r\n`.repeat(17)), 431);
add("campos no fim demais", chunked(`0\r\na: ${"b".repeat(17000)}\r\n\r\n`), 431);
add("corpo no limite", post(`Content-Length: ${1 << 20}\r\n`, "x".repeat(1 << 20)), 200);
// conexão, sequência e 100
const again = get("GET /2 HTTP/1.1");
add("duas em sequência", get("GET /1 HTTP/1.1") + again, 200, 200);
add("com corpo e outra", post("Content-Length: 3\r\n", "abc") + again, 200, 200);
add("com blocos e outra", chunked("1\r\nx\r\n0\r\nA: b\r\n\r\n") + again, 200, 200);
add("sobra do corpo", post("Content-Length: 3\r\n", "abcX") + again, 200, 501);
add("depois de uma errada", get("GET  / HTTP/1.1") + again, 400);
add("depois de um tamanho errado", post("Content-Length: x\r\n", "") + again, 400);
add("Connection: close", get("GET / HTTP/1.1", `${HOST}Connection: close\r\n`) + again, 200);
add("Connection: Close em uma lista", get("GET / HTTP/1.1", `${HOST}Connection: x, Close\r\n`) + again, 200);
add("Connection: closed", get("GET / HTTP/1.1", `${HOST}Connection: closed\r\n`) + again, 200, 200);
add("1.0 fecha", get("GET / HTTP/1.0") + again, 200);
add("1.0 com keep-alive", get("GET / HTTP/1.0", "Connection: keep-alive\r\n") + again, 200, 200);
add("keep-alive e close", get("GET / HTTP/1.0", "Connection: keep-alive\r\nConnection: close\r\n") + again, 200);
const EXPECT = "Expect: 100-continue\r\n";
add("100", post(`${EXPECT}Content-Length: 1\r\n`, "x"), 100, 200);
add("100 sem o corpo", post(`${EXPECT}Content-Length: 1\r\n`), 100);
add("100 com blocos", post(`${EXPECT}Transfer-Encoding: chunked\r\n`, "0\r\n\r\n"), 100, 200);
add("100 sem corpo a esperar", post(EXPECT), 200);
add("100 com corpo grande", post(`${EXPECT}Content-Length: 1048577\r\n`), 413);
add("100 com tamanho errado", post(`${EXPECT}Content-Length: 1, 1\r\n`), 400);
add("100 em 1.0", `POST / HTTP/1.0\r\n${EXPECT}Content-Length: 1\r\n\r\nx`, 200);
add("outro Expect", post("Expect: x\r\nContent-Length: 1\r\n", "x"), 200);

// ---------------------------------------------------------------- o que sai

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

function simulated(inputs: string[], limits: Limits): string[] {
  const path = join(folder, "casos");
  writeFileSync(path, Buffer.concat(inputs.flatMap((one) => [Buffer.from(`${one.length}\n`), Buffer.from(one, "latin1")])));
  const [command, ...args] = commandOf(["simulate", native(path), "", "", "", "", "", "", "", `${limits.target}`, `${limits.head}`, `${limits.body}`]);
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
}
console.log(`${cases.length} casos escritos à mão`);

// ---------------------------------------------------------------- casos sorteados

const PIECES = ["GET", "POST", "HEAD", "OPTIONS", " ", "/", "*", "?", "%20", "%00", "%", "http://a", " HTTP/1.1", " HTTP/1.0", "\r\n", "\n", "\r", "Host: a\r\n", "Host: b:80\r\n", "Content-Length: 5\r\n", "Content-Length: ", "Transfer-Encoding: chunked\r\n", "Expect: 100-continue\r\n", "Connection: close\r\n", "Connection: keep-alive\r\n", ": ", ":", ";", ",", "0\r\n\r\n", "5\r\nabcde\r\n", "\t", "\0", "\x7f", "\xff", "x", "1", "a: b\r\n", "\"", "[::1]", "#", "+", "-"];
const START = cases.map((one) => one[1]).filter((one) => one.length < 600);
function mutated(): string {
  let text = pick(START);
  if (draw(3) === 0) text += pick(START);
  for (let i = draw(4); i > 0; i--) {
    const at = draw(text.length + 1);
    const kind = draw(6);
    text = kind === 0 ? text.slice(0, at) + text.slice(at + 1 + draw(4)) // tira
      : kind === 1 ? text.slice(0, at) + pick(PIECES) + text.slice(at) // põe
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
    some.forEach((input, i) => {
      const steps = model(input, limits);
      for (const one of statuses(steps)) seen[one] = (seen[one] ?? 0) + 1;
      expect(`sorteado com a semente ${seed}: ${JSON.stringify(input)}`, outputs[i], written(steps));
    });
  }
  console.log(`${drawn.length} sorteados, limites de ${limits.target}, ${limits.head} e ${limits.body}: ${JSON.stringify(seen)}`);
}

// ---------------------------------------------------------------- serve

type Serving = { port: number; stderr: () => string; stdout: () => string; stop: () => Promise<{ exit: number | null; stdout: string; stderr: string }>; pid: number; ended: Promise<unknown> };
const files = join(folder, "arquivos");
async function serving(options: (number | "")[] = [], host = "127.0.0.1"): Promise<Serving> {
  const command = commandOf(["serve", native(files), host, ...options.map(String)]);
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
// Envia as partes, uma por vez, encerra o envio e devolve tudo o que veio.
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
const timed = async (body: () => Promise<string>): Promise<[string, number]> => {
  const start = Date.now();
  const text = await body().catch((error) => String(error));
  return [text, Date.now() - start];
};
const line = (text: string) => text.split("\r\n", 1)[0];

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
  // Um byte por vez não renova o prazo dos cabeçalhos.
  const [text, ms] = await timed(() => talk(port, [..."GET / HTTP/1.1\r\nHost: abcdefghi"], { ends: false, pause: 50 }));
  expect("prazo: aos poucos", [line(text), late(ms, 500) || ms], ["HTTP/1.1 408 Request Timeout", true]);
  // Quem não lê: 600 ms e mais 1 s a cada 16 KiB de uma resposta que não cabe na rede.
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
  // Três do mesmo endereço, que não leem: a maior e mais antiga sai para dar lugar à última.
  const ended: string[] = [];
  const hog = (name: string, size: number) => new Promise<Socket>((resolve) => {
    const socket = connect({ port, host: "127.0.0.1" }, () => socket.write(get(`GET /size/${size} HTTP/1.1`)));
    socket.pause();
    const watch = setInterval(() => { // sem ler, o fim só aparece como erro ao escrever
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
}

async function control() {
  { // conexões que esperam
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
  { // o tempo de answer não conta para os outros
    const server = await serving([400, "", "", "", 3000]);
    const waiting = timed(() => talk(server.port, ["GET / HTTP/1.1\r\n", `${HOST}\r\n`], { pause: 700 }));
    await sleep(100);
    const sleeping = talk(server.port, [get("GET /sleep/600 HTTP/1.1")]);
    expect("answer demorada não gasta o prazo dos outros", line((await waiting)[0]), "HTTP/1.1 200 OK");
    await sleeping;
    // print sai antes de esperar, e uma resposta inválida é avisada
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
    // stop termina o que está em andamento, fecha quem está parado e recusa quem chega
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

// ---------------------------------------------------------------- arquivos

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
  const refused = async (path: string, reason: string) => expect(`o arquivo ${path}`, await ask(path), [404, "text/plain; charset=utf-8", reason]);
  await refused("nada", "notFound");
  await refused("", "notFile");
  await refused("sub", "notFile");
  for (const path of ["../segredo", "..%2fsegredo", "%2e%2e/segredo", "sub/../../segredo", "../arquivos-2/x", "../arquivos/a.txt", "..", "../../../../../../etc/passwd"]) await refused(path, "outside");
  for (const path of ["/etc/passwd", "%2fetc%2fpasswd", "//etc/passwd", "%252e%252e/segredo", "..%252fsegredo"]) await refused(path, path === "..%252fsegredo" ? "notFound" : "notFound");
  if (windows) {
    for (const path of ["..%5csegredo", "a.txt:x", "C:%5cwindows%5cwin.ini", "a.txt::$DATA", "C:/windows/win.ini"]) await refused(path, "outside");
  } else {
    expect("um atalho para dentro", await ask("dentro"), [200, "application/octet-stream", "texto"]);
    expect("um atalho completo", await ask("completo/b.HTML"), [200, "text/html; charset=utf-8", "<b>"]);
    await refused("fora", "outside");
    await refused("acima/segredo", "outside");
    await refused("acima/arquivos-2/x", "outside");
    await refused("acima", "outside");
    expect("sai e volta por um atalho", await ask("acima/arquivos/a.txt"), [200, "text/plain; charset=utf-8", "texto"]);
    await refused("quebrado", "notFound");
    await refused("la%C3%A7o", "other");
    await refused("tubo", "notFile");
    await refused("a.txt/b", "notDirectory");
    await refused("..%5csegredo", "notFound");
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
  const head = (...args: string[]) => run(commandOf(["header", ...args]), "", { cwd: folder }).stdout;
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
    server.closeAllConnections?.();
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
    ["prazo", [OK], "NetFailed timedOut 127.0.0.1:PORTA\n", { timeout: 300, keeps: true }], ["prazo, aos poucos", [`${OK}\r\n`, ..."x".repeat(200)], "NetFailed timedOut 127.0.0.1:PORTA\n", { timeout: 400, keeps: true }],
  ];
  for (const [name, answers, wanted, args] of [...good, ...bad]) expect(`cliente: ${name}`, (await ask(answers, args)).got, wanted);
  const empty = [`${OK}Content-Length: 0\r\n\r\n`];
  for (const [name, args, wanted] of [
    ["GET", { path: "/a?b=c#d" }, "GET /a?b=c HTTP/1.1\r\nHost: 127.0.0.1:PORTA\r\nConnection: close\r\n\r\n"], ["sem caminho", { path: "" }, "GET / HTTP/1.1\r\nHost: 127.0.0.1:PORTA\r\nConnection: close\r\n\r\n"],
    ["só a consulta", { path: "?x" }, "GET /?x HTTP/1.1\r\nHost: 127.0.0.1:PORTA\r\nConnection: close\r\n\r\n"], ["POST", { method: "POST", body: "corpo", headers: ["A", "b", "C", ""] }, "POST / HTTP/1.1\r\nHost: 127.0.0.1:PORTA\r\nConnection: close\r\nContent-Length: 5\r\nA: b\r\nC: \r\n\r\ncorpo"],
    ["POST vazio", { method: "POST" }, "POST / HTTP/1.1\r\nHost: 127.0.0.1:PORTA\r\nConnection: close\r\nContent-Length: 0\r\n\r\n"], ["por nome", { host: "localhost" }, "GET / HTTP/1.1\r\nHost: localhost:PORTA\r\nConnection: close\r\n\r\n"],
  ] as [string, Parameters<typeof ask>[1], string][]) expect(`o que o cliente envia: ${name}`, await ask(empty, args), { got: "200\ncontent-length=0\n\n", seen: wanted });
  const refused = (url: string, ...headers: string[]) => run(commandOf(["ask", "GET", url, "", "2000", "", "", ...headers]), "", { cwd: folder }).stdout;
  expect("https", refused("https://a/"), "InvalidResponse https is not supported\n");
  for (const url of ["", "a", "/a", "http://", "http:///a", "http://a b/", "http://a/b c", "http://x@a/", "http://a:0/", "http://a:99999/", "http://a:b/", "http://a/\n", "http://a/é", "http://[::1/", "ftp://a/"]) expect(`endereço ${JSON.stringify(url)}`, refused(url), "InvalidResponse the address is not valid\n");
  expect("cabeçalho com LF", refused("http://127.0.0.1/", "A", "b\r\nC: d"), "InvalidResponse the value of a header has a character that it cannot have\n");
  expect("Host", refused("http://127.0.0.1/", "host", "b"), "InvalidResponse the header Host comes from the address\n");
  // os dois juntos
  const server = await serving();
  const both = run(commandOf(["ask", "POST", `http://127.0.0.1:${server.port}/x?y`, "z".repeat(500), "", "", ""]), "", { cwd: folder }).stdout;
  holds("cliente e servidor", both.startsWith("200\n") && both.endsWith(`|127.0.0.1:${server.port}|${"z".repeat(500)}`), both);
  await server.stop();
}

parts();
for (const body of [folders, same, deadlines, memory, control, client]) await body().catch((error) => expect(`${body.name} chegou ao fim`, String(error.stack), ""));
console.log(`${checks} verificações com a semente ${seed}, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
