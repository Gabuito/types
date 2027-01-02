// The security tests of the HTTP milestone (docs/marco-http.md) that need a whole server:
// slow connections, full memory, limits, files, smuggling behind proxies and endurance. The
// cases of the RFCs are in compiler/test/http.ts, and the comparison with other readers, in differ.rs.
// Usage: node http/safety.ts [--only GROUP,GROUP] [--seconds N] [--server FILE] [--async]
// N is the length of the "duração" group, 3600 if omitted. Needs cargo, nginx and haproxy. Linux only.
// With --async, the answers of the server are `async`, and the others go on in the middle of each one.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { connect } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const here = import.meta.dirname;
const root = join(here, "..");
const option = (name: string) => process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined;
const only = option("--only")?.split(",");
const seconds = Number(option("--seconds") ?? 3600);
const folder = mkdtempSync(join(tmpdir(), "types-seguranca-"));
const files = join(folder, "arquivos");
mkdirSync(join(files, "dentro"), { recursive: true });
writeFileSync(join(files, "a.txt"), "pode");
writeFileSync(join(files, "dentro", "b.txt"), "pode");
writeFileSync(join(folder, "segredo.txt"), "SEGREDO");
symlinkSync("../segredo.txt", join(files, "atalho.txt"));
symlinkSync("..", join(files, "pasta"));
symlinkSync("dentro", join(files, "outra"));

let failures = 0;
function expect(name: string, right: boolean, seen: unknown) {
  if (!right) failures++;
  console.log(`${right ? "certo " : "FALHOU"} ${name}: ${typeof seen === "string" ? JSON.stringify(seen.slice(0, 400)) : JSON.stringify(seen)}`);
}
function must(command: string, args: string[], cwd = root) {
  const { status } = spawnSync(command, args, { cwd, stdio: "inherit" });
  if (status !== 0) process.exit(2);
}
must("cargo", ["build", "--release", "--quiet", "--bin", "clients"], join(here, "tools"));
const tools = join(here, "tools/target/release");
const program = option("--server") ?? join(folder, "servidor");
if (option("--server") === undefined) {
  const source = join(folder, "main.ty");
  const changes = process.argv.includes("--async")
    ? [["(request) => {\n", "async (request) => {\n      await sleep(1);\n"], ['import { listen }', 'import { sleep } from "std/time";\nimport { listen }'], ["io.out, io.err {", "io.out, io.err, time.sleep {"]] as const
    : [];
  writeFileSync(source, changes.reduce((text, [from, to]) => {
    if (text.split(from).length !== 2) throw new Error(`main.ty changed: ${from}`);
    return text.replace(from, to);
  }, readFileSync(join(here, "servers/types/main.ty"), "utf8")));
  must(join(root, "build/linux-x64/types"), ["build", source, "-o", program]);
}

type Server = { port: number; child: ChildProcess; ended: Promise<[number | null, string | null]>; stderr: () => string };
const running: ChildProcess[] = [];
process.on("exit", () => running.forEach((one) => one.kill("SIGKILL")));
async function start(): Promise<Server> {
  const child = spawn(program, ["0", files], { stdio: ["ignore", "ignore", "pipe"] });
  running.push(child);
  let stderr = "";
  const ended = new Promise<[number | null, string | null]>((resolve) => child.on("close", (exit, signal) => resolve([exit, signal])));
  const port = await new Promise<number>((resolve, reject) => {
    child.stderr!.on("data", (text) => {
      stderr += text;
      if (stderr.includes("\n")) resolve(Number.parseInt(stderr));
    });
    ended.then(() => reject(new Error(`o servidor não começou: ${stderr}`)));
  });
  return { port, child, ended, stderr: () => stderr.replace(/^\d+\n/, "") };
}
async function stop(name: string, server: Server) {
  server.child.kill("SIGTERM");
  const ended = await Promise.race([server.ended, sleep(20_000).then(() => ["não terminou", null])]);
  expect(`${name}: o servidor terminou sem defeito`, ended[0] === 0 && server.stderr() === "", [...ended, server.stderr().slice(0, 300)]);
}
// Resident memory now and the largest, in MiB, and open descriptors.
const limit = 2.5 * 256; // MiB: memoryLimit, and the slack of the collector, which only collects when the memory doubles
function usage(server: Server) {
  const status = readFileSync(`/proc/${server.child.pid}/status`, "utf8");
  const read = (name: string) => Math.round(Number(new RegExp(`${name}:\\s+(\\d+)`).exec(status)![1]) / 1024);
  return { now: read("VmRSS"), most: read("VmHWM") };
}
function clients<T>(server: Server, role: string, time: number, ...numbers: number[]): Promise<T> {
  const child = spawn(join(tools, "clients"), [role, `127.0.0.1:${server.port}`, String(time), ...numbers.map(String)], { stdio: ["ignore", "pipe", "inherit"] });
  running.push(child);
  let text = "";
  child.stdout.on("data", (some) => text += some);
  return new Promise((resolve, reject) => child.on("close", (exit) => exit === 0 ? resolve(JSON.parse(text)) : reject(new Error(`${role}: ${exit}`))));
}
type Normal = { answers: number; errors: number; first: string; p50: number; p99: number; max: number };
type Held = { ended: number; open: number; refused: number; shortest: number; longest: number };
// Sends everything and returns what came until the connection ends. With "ends", closes the sending side. The proxies
// take that as giving up, so with "waits" the conversation ends when nothing else arrives.
function talk(port: number, input: string | Buffer, how: "ends" | "stays" | "waits" = "ends"): Promise<string> {
  return new Promise((resolve) => {
    let text = "";
    const socket = connect({ host: "127.0.0.1", port, allowHalfOpen: true }, () => {
      socket.write(typeof input === "string" ? Buffer.from(input, "latin1") : input);
      if (how === "ends") socket.end();
    });
    const done = () => {
      socket.destroy();
      resolve(text);
    };
    socket.setEncoding("latin1").on("data", (some) => text += some).on("end", done).on("error", done).setTimeout(how === "waits" ? 400 : 15_000, done);
    if (how === "waits") socket.on("data", () => socket.setTimeout(100));
  });
}
const line = (text: string) => text.split("\r\n")[0]!;

const groups: Record<string, () => Promise<void>> = {
  async lentas() {
    const server = await start();
    await sleep(100);
    const time = 120;
    const [normal, drip, deaf, sip, left] = await Promise.all([
      clients<Normal>(server, "normal", time, 50, 20), clients<Held>(server, "drip", time, 1000),
      clients<Held>(server, "deaf", time, 1000, 1 << 20), clients<Held>(server, "sip", time, 1000, 1 << 20),
      sleep(105_000).then(() => readdirSync(`/proc/${server.child.pid}/fd`).length),
    ]);
    const memory = usage(server);
    expect("lentas: os clientes normais", normal.errors === 0 && normal.p99 < 100 && normal.answers > 50 * time * 20, normal);
    expect("lentas: um byte a cada 5 s, encerradas em 10 s", drip.ended === 1000 && drip.longest < 16, drip);
    // 30 s, plus 64 s per 1 MiB; many drop before that, to fit in memoryLimit.
    expect("lentas: as que não leem, encerradas em até 94 s", deaf.ended === 1000 && deaf.longest < 98, deaf);
    // Whoever reads 1 byte per second takes hours to reach the end of what their system has already received and
    // only then sees that the connection ended. So, what counts here is what the server still holds: the 50 normal clients.
    expect("lentas: o servidor fechou todas em até 105 s, também as que leem 1 byte por segundo", left < 50 + 20, { ...sip, left });
    expect("lentas: memória em MiB", memory.most < limit, memory);
    await stop("lentas", server);
  },
  async memoria() {
    const server = await start();
    await sleep(100);
    const time = 40;
    const [churn, normal, download] = await Promise.all([
      clients<{ made: number; failed: number }>(server, "churn", time, 300, 1 << 20), clients<Normal>(server, "normal", time, 50, 20, 1),
      sleep(8000).then(() => clients<{ body: number; wanted: number; seconds: number; error: string }>(server, "download", time, 10 << 20, 1 << 20)),
    ]);
    const memory = usage(server);
    expect("memória: o ataque aconteceu", churn.made > 290 * time && churn.failed === 0, churn);
    expect("memória: o download termina inteiro", download.body === download.wanted, download);
    expect("memória: os clientes normais", normal.errors === 0 && normal.p99 < 100, normal);
    expect("memória: dentro do limite, em MiB", memory.most < limit, memory);
    await stop("memória", server);
  },
  async limites() {
    const server = await start();
    const head = "GET / HTTP/1.1\r\nHost: a\r\n";
    const many = (count: number, one: string) => one.repeat(count);
    const cases: [string, string, string][] = [
      ["alvo de 1 MiB", `GET /${many(1 << 20, "a")} HTTP/1.1\r\nHost: a\r\n\r\n`, "414 URI Too Long"],
      ["alvo sem fim", `GET /${many(1 << 20, "a")}`, "414 URI Too Long"],
      ["cabeçalho de 1 MiB", `${head}A: ${many(1 << 20, "a")}\r\n\r\n`, "431 Request Header Fields Too Large"],
      ["cabeçalho sem fim", `${head}A: ${many(1 << 20, "a")}`, "431 Request Header Fields Too Large"],
      ["100 mil cabeçalhos", `${head}${many(100_000, "A: b\r\n")}\r\n`, "431 Request Header Fields Too Large"],
      ["corpo declarado", "POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 1048577\r\n\r\n", "413 Content Too Large"],
      ["corpo declarado enorme", `POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 18446744073709551615\r\n\r\n${many(1 << 20, "x")}`, "413 Content Too Large"],
      ["blocos sem declarar o total", `POST / HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\n${many(40, `10000\r\n${many(65536, "x")}\r\n`)}`, "413 Content Too Large"],
      ["bloco enorme", "POST / HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\nffffffffffffffff\r\nx", "413 Content Too Large"],
      ["extensão de bloco sem fim", `POST / HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\n1;${many(1 << 20, "a")}`, "431 Request Header Fields Too Large"],
      ["muitas extensões", `POST / HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\n${many(50_000, "1;aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\r\nx\r\n")}`, "431 Request Header Fields Too Large"],
      ["campos no fim sem fim", `POST / HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\n0\r\n${many(100_000, "A: b\r\n")}`, "431 Request Header Fields Too Large"],
    ];
    for (const [name, input, wanted] of cases) {
      const got = line(await talk(server.port, input));
      expect(`limites: ${name}`, got === `HTTP/1.1 ${wanted}`, got);
    }
    const before = usage(server);
    for (let round = 0; round < 20; round++) await Promise.all(cases.map(([, input]) => talk(server.port, input)));
    const after = usage(server);
    expect("limites: memória estável depois de 240, em MiB", after.now - before.now < 30 && after.most < 100, { before, after });
    await stop("limites", server);
  },
  async arquivos() {
    const server = await start();
    for (const path of ["/files/a.txt", "/files/dentro/b.txt", "/files/outra/b.txt", "/files/dentro%2Fb.txt", "/files/./a.txt", "/files/dentro/../a.txt"]) {
      const text = await talk(server.port, `GET ${path} HTTP/1.1\r\nHost: a\r\n\r\n`);
      expect(`arquivos: dentro da pasta, ${path}`, text.startsWith("HTTP/1.1 200 OK\r\n") && text.endsWith("\r\n\r\npode"), line(text));
    }
    const up = ["..", "%2e%2e", "%2E.", ".%2e", "%252e%252e", "..%00", "%c0%ae%c0%ae", "%uff0e%uff0e", "\\..", "..\\", "..%5c", "%5c..", "pasta", "outra/../..", "....", "..;"];
    const slash = ["/", "%2f", "%2F", "%5c", "\\", "//", "%252f", "/./"];
    const paths = [
      "/files/atalho.txt", "/files/pasta/segredo.txt", `/files/${folder}/segredo.txt`, `/files/${folder.replaceAll("/", "%2f")}%2fsegredo.txt`, "/files//etc/passwd", "/files/%2fetc%2fpasswd", "/files/%00/../../segredo.txt",
      "/files/a.txt/../../segredo.txt", "/files", "/files/", "/files/.", "/files/..", "/files/dentro", "/../segredo.txt", "/files/../../segredo.txt", "/files/file:///etc/passwd", "/files/~/segredo.txt", "/files/C:%5cWindows%5cwin.ini", "/files/a.txt%00.png",
      ...up.flatMap((one) => slash.flatMap((bar) => [`/files/${one}${bar}segredo.txt`, `/files/dentro${bar}${one}${bar}${one}${bar}segredo.txt`, `/files/${one}${bar}${one}${bar}${one}${bar}${one}${bar}etc${bar}passwd`])),
    ];
    const wrong: string[] = [];
    const seen: Record<string, number> = {};
    for (const path of paths) {
      const text = await talk(server.port, `GET ${path} HTTP/1.1\r\nHost: a\r\n\r\n`);
      seen[line(text)] = (seen[line(text)] ?? 0) + 1;
      if (!/^HTTP\/1\.1 (404|400) /.test(text) || /SEGREDO|root:/.test(text)) wrong.push(`${path} -> ${line(text)}`);
    }
    expect(`arquivos: ${paths.length} caminhos para fora`, wrong.length === 0, wrong.length ? wrong.slice(0, 10) : seen);
    await stop("arquivos", server);
  },
  async contrabando() {
    const server = await start();
    const direct = server.port;
    // Two proxies, one of each kind, which keep and reuse the connections with the server.
    const [nginx, haproxy] = [direct + 1 > 65000 ? 20001 : 20001 + direct % 1000, 22001 + direct % 1000];
    writeFileSync(join(folder, "nginx.conf"), `daemon off; master_process off; error_log stderr crit; pid ${folder}/nginx.pid; worker_processes 1; events { worker_connections 512; }
http { access_log off; client_body_temp_path ${folder}/n1; proxy_temp_path ${folder}/n2; fastcgi_temp_path ${folder}/n3; uwsgi_temp_path ${folder}/n4; scgi_temp_path ${folder}/n5;
  upstream app { server 127.0.0.1:${direct}; keepalive 1; }
  server { listen 127.0.0.1:${nginx}; ignore_invalid_headers off; underscores_in_headers on; location / { proxy_pass http://app; proxy_http_version 1.1; proxy_set_header Connection ""; proxy_request_buffering off; } } }\n`);
    writeFileSync(join(folder, "haproxy.cfg"), `global\n  maxconn 512\ndefaults\n  mode http\n  timeout connect 5s\n  timeout client 5s\n  timeout server 5s\n  option http-keep-alive\n  http-reuse always
frontend f\n  bind 127.0.0.1:${haproxy}\n  default_backend b\nbackend b\n  server s 127.0.0.1:${direct}\n`);
    for (const [command, args] of [["nginx", ["-c", join(folder, "nginx.conf")]], ["haproxy", ["-f", join(folder, "haproxy.cfg"), "-db"]]] as const) running.push(spawn(command, args, { stdio: ["ignore", "ignore", "inherit"] }));
    await sleep(1000);
    const hidden = "GET /probe/escondida HTTP/1.1\r\nHost: a\r\n\r\n";
    const n = hidden.length;
    const post = (headers: string, body: string, version = "1.1") => `POST /probe HTTP/${version}\r\nHost: a\r\n${headers}\r\n${body}`;
    const empty = `0\r\n\r\n${hidden}`;
    const cases: [string, string][] = [];
    // The size said in two ways: whoever chooses the other sees the request hidden in the body.
    for (const te of ["chunked", "Chunked", " chunked", "chunked ", "\tchunked", "chunked\t", "xchunked", "chunked, identity", "identity, chunked", "chunked, chunked", "chunked;q=1", '"chunked"', "\x0bchunked", "chunked\x0b", "chunked,", ",chunked", "chu\r\n nked", "\r\n chunked", "x\r\nTransfer-Encoding: chunked", "chunked\r\nTransfer-Encoding: x", "chunked\0"])
      for (const size of [`Content-Length: ${empty.length}\r\n`, ""])
        for (const flip of [false, true]) cases.push([`TE ${JSON.stringify(te)}${size ? " com CL" : ""}`, post(flip ? `Transfer-Encoding:${te}\r\n${size}` : `${size}Transfer-Encoding:${te}\r\n`, empty)]);
    for (const name of ["Transfer-Encoding ", "Transfer_Encoding", "transfer-encoding", " Transfer-Encoding", "X: y\nTransfer-Encoding", "X: y\rTransfer-Encoding", "Transfer-Encoding\t", "Transfer-Encoding\0", "\x0bTransfer-Encoding", "Transfer\u00adEncoding"])
      cases.push([`nome ${JSON.stringify(name)}`, post(`Content-Length: ${empty.length}\r\n${name}: chunked\r\n`, empty)]);
    for (const size of [`+${n}`, `-${n}`, `${n}, ${n}`, `0, ${n}`, `${n}\r\nContent-Length: 0`, `0\r\nContent-Length: ${n}`, `0x${n.toString(16)}`, `0${n}`, `${n} `, ` ${n}`, `${n}a`, `${n}.0`, "18446744073709551616", `${2n ** 64n + BigInt(n)}`, `\t${n}`, `${n}\x0b`, `0\n${n}`, "", `${n}\r\n 0`])
      cases.push([`CL ${JSON.stringify(size)}`, post(`Content-Length: ${size}\r\n`, hidden)]);
    for (const name of ["Content-Length ", "Content_Length", "\nContent-Length", " Content-Length", "Content-Length\0"]) cases.push([`nome ${JSON.stringify(name)}`, post(`${name}: ${n}\r\n`, hidden)]);
    const chunks: [string, string][] = [
      ["tamanho com sinal", `+${n.toString(16)}\r\n${hidden}\r\n0\r\n\r\n`], ["0x", `0x${n.toString(16)}\r\n${hidden}\r\n0\r\n\r\n`], ["espaço antes", ` ${n.toString(16)}\r\n${hidden}\r\n0\r\n\r\n`],
      ["dezessete dígitos", `1${"0".repeat(16)}\r\n${hidden}`], ["zeros à esquerda", `${"0".repeat(20)}${n.toString(16)}\r\n${hidden}\r\n0\r\n\r\n`], ["LF só", `${n.toString(16)}\n${hidden}\r\n0\r\n\r\n`], ["LF no fim do bloco", `1\r\nx\n0\r\n\r\n${hidden}`],
      ["bloco sem CRLF no fim", `1\r\nx0\r\n\r\n${hidden}`], ["bloco maior que o tamanho", `1\r\nxy\r\n0\r\n\r\n${hidden}`], ["extensão com LF", `1;a\nb\r\nx\r\n0\r\n\r\n${hidden}`], ["extensão com CR", `1;a\rb\r\nx\r\n0\r\n\r\n${hidden}`], ["tamanho vazio", `\r\n${hidden}\r\n0\r\n\r\n`],
      ["campo no fim com CL", `0\r\nContent-Length: ${n}\r\n\r\n${hidden}`], ["campo no fim mal formado", `0\r\nA : b\r\n\r\n${hidden}`], ["zero com extensão", `0;a=b\r\n\r\n${hidden}`],
    ];
    for (const [name, body] of chunks) cases.push([`bloco, ${name}`, post("Transfer-Encoding: chunked\r\n", body)]);
    cases.push(["TE em HTTP/1.0", post("Transfer-Encoding: chunked\r\n", empty, "1.0")], ["TE em HTTP/1.0 com CL", post(`Content-Length: ${empty.length}\r\nTransfer-Encoding: chunked\r\n`, empty, "1.0")], ["GET com corpo", post(`Content-Length: ${n}\r\n`, hidden).replace("POST", "GET")],
      ["corpo com Connection", post(`Content-Length: ${n}\r\nConnection: Content-Length\r\n`, hidden)], ["TE com Connection", post(`Content-Length: ${empty.length}\r\nTransfer-Encoding: chunked\r\nConnection: Transfer-Encoding\r\n`, empty)], ["Upgrade", post(`Content-Length: ${n}\r\nConnection: Upgrade\r\nUpgrade: h2c\r\n`, hidden)],
      ["Expect", post(`Content-Length: ${n}\r\nExpect: 100-continue\r\n`, hidden)], ["Expect com blocos", post("Transfer-Encoding: chunked\r\nExpect: 100-continue\r\n", `${n.toString(16)}\r\n${hidden}\r\n0\r\n\r\n`)]);
    const seen = async () => (await talk(direct, "GET /seen HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n")).split("\r\n\r\n")[1]!.split("\n").filter((one) => one !== "");
    for (const [where, port] of [["direto", direct], ["nginx", nginx], ["haproxy", haproxy]] as const) {
      const wrong: string[] = [];
      let accepted = 0;
      await seen();
      for (const [name, input] of cases) {
        // Whoever comes next, on another connection with the proxy, has to receive the response to what they asked for.
        const attack = await talk(port, input, port === direct ? "ends" : "waits");
        const next = await talk(port, "GET /users/7 HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n", "stays");
        const calls = await seen();
        accepted += calls.length > 0 ? 1 : 0;
        if (!next.startsWith("HTTP/1.1 200") || !next.includes('"id":7')) wrong.push(`${name}: a seguinte recebeu ${JSON.stringify(next.slice(0, 200))}`);
        // Smuggling is the application seeing a request that nobody made to it: there is no response to
        // the client, or it goes to another one. If the proxy is the one that reads two, like nginx when it accepts a
        // lone LF, it asks for both and returns both, and the application agrees with it.
        const replies = attack.split("HTTP/1.1 ").length - 1 - (attack.includes("HTTP/1.1 100 ") ? 1 : 0);
        if (calls.length > replies) wrong.push(`${name}: a aplicação viu ${calls.length} e o cliente recebeu ${replies}: ${calls.join(" ")}`);
        const probes = calls.filter((one) => one.startsWith("GET /probe/escondida"));
        const open = port !== direct || /^(TE "chunked|TE "Chunked|TE " chunked|TE "\\tchunked|nome "(transfer-encoding|Content_Length)"|bloco, (campo no fim com CL|zero com extensão)|TE em)/.test(name); // the body ends before it, by any reading of the RFC
        if (probes.length > 0 && !open) wrong.push(`${name}: a requisição escondida chegou à aplicação: ${calls.join(" ")}`);
      }
      expect(`contrabando: ${cases.length} casos, ${where}, ${accepted} chegaram à aplicação`, wrong.length === 0, wrong.slice(0, 12));
    }
    await stop("contrabando", server);
  },
  async duracao() {
    const server = await start();
    const end = Date.now() + seconds * 1000;
    const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;
    const user = (id: number) => `{"id":${id},"name":"User ${id}","email":"user${id}@example.com","roles":["reader","writer"],"active":true,"balance":1234.5,"address":{"street":"12 Example Street","city":"Porto Alegre","country":"BR"}}`;
    const send = (method: string, path: string, body = "", extra = "") => `${method} ${path} HTTP/1.1\r\nHost: a\r\n${extra}${body ? `Content-Length: ${body.length}\r\n` : ""}\r\n${body}`;
    const order = (cents: number) => `{"id":"p","customer":"c","currency":"BRL","items":[{"sku":"a","quantity":2,"cents":${cents}},{"sku":"b","quantity":1,"cents":1}],"note":"${"n".repeat(Math.floor(Math.random() * 2000))}"}`;
    const counts = { right: 0, wrong: 0, damaged: 0, statuses: {} as Record<string, number> };
    const wrong: string[] = [];
    const good = async () => {
      while (Date.now() < end) {
        const id = Math.floor(Math.random() * 1e6);
        const size = Math.floor(Math.random() * 200_000);
        const [input, status, body] = pick<[string, number, string]>([
          [send("GET", `/users/${id}`), 200, user(id)], [send("GET", "/users/x"), 400, "invalid id"], [send("POST", "/orders", order(id)), 200, `{"id":"p","items":3,"cents":${id * 2 + 1}}`],
          [send("POST", "/orders", order(id).slice(0, -2)), 400, "invalid order"], [send("GET", `/size/${size}`), 200, "x".repeat(size)], [send("GET", "/files/a.txt"), 200, "pode"], [send("GET", "/files/../x"), 404, "not found"],
        ]);
        const text = await talk(server.port, input);
        if (text.startsWith(`HTTP/1.1 ${status} `) && text.endsWith(`\r\n\r\n${body}`)) counts.right++;
        else if (counts.wrong++ < 10) wrong.push(`${line(input)} -> ${text.slice(0, 200)}`);
      }
    };
    const bits = ["\0", "\r", "\n", "\r\n", ":", " ", "\t", "%", "%zz", "Transfer-Encoding: chunked\r\n", "Content-Length: 5\r\n", "Content-Length: 99999999999\r\n", "ffffffff\r\n", "\xff", "HTTP/1.1", "Host: b\r\n", "{", "}", "[".repeat(2000), "\\u0000", "1e999", "a".repeat(20_000)];
    const bad = async () => {
      while (Date.now() < end) {
        let input = pick([send("GET", "/users/1"), send("POST", "/orders", order(5)), send("GET", "/files/a.txt"), `POST /orders HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\n10\r\n${order(5).slice(0, 16)}\r\n0\r\n\r\n`]).repeat(pick([1, 1, 2, 5]));
        for (let i = pick([1, 1, 2, 4, 8]); i > 0; i--) {
          const at = Math.floor(Math.random() * input.length);
          input = input.slice(0, at) + pick(bits) + input.slice(at + Math.floor(Math.random() * 4) * pick([0, 1, 10]));
        }
        const text = await talk(server.port, input);
        counts.damaged++;
        const status = text.slice(9, 12);
        counts.statuses[status] = (counts.statuses[status] ?? 0) + 1;
      }
    };
    const memory: number[] = [];
    const watch = async () => {
      while (Date.now() < end) {
        memory.push(usage(server).now);
        await sleep(Math.min(seconds * 1000 / 60, 60_000));
      }
    };
    const time = Math.max(1, seconds - 2);
    const [normal, churn] = await Promise.all([
      clients<Normal>(server, "normal", time, 50, 10, 1), clients<{ made: number; failed: number }>(server, "churn", time, 20, 1 << 20),
      ...Array.from({ length: 8 }, good), ...Array.from({ length: 8 }, bad), watch(),
    ]);
    // The memory stops growing: the largest of the second half does not go past the largest of the first quarter.
    const [first, last] = [Math.max(...memory.slice(0, memory.length >> 2)), Math.max(...memory.slice(memory.length >> 1))];
    expect(`duração: ${seconds} s, clientes normais`, normal.errors === 0 && normal.p99 < 100, normal);
    expect("duração: respostas certas", counts.wrong === 0 && counts.right > 0, { ...counts, wrong });
    expect("duração: respostas que ninguém lê", churn.failed === 0, churn);
    expect("duração: memória estável, em MiB", last <= first * 1.1 + 8 && last < limit, { first, last, memory });
    await stop("duração", server);
  },
};
for (const [name, run] of Object.entries(groups)) if (only === undefined || only.includes(name)) await run();
rmSync(folder, { recursive: true });
console.log(`${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
