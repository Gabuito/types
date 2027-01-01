// Checks std/net with net.ty, against servers and clients of Node: the round trip, the timeouts, each reason of failure,
// what stays open and, on Linux, the name lookup in a DNS server of its own.
// Usage: node compiler/test/net.ts [--wine] [--work DIR] [--partial]
import { spawn } from "node:child_process";
import { createSocket } from "node:dgram";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { connect, createServer, type AddressInfo, type Server, type Socket } from "node:net";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { run } from "../../tools/lib/process.ts";
import { exe, root, windows, wine, workFolder } from "./system.ts";

const target = windows ? "windows-x64" : "linux-x64";
const compiler = join(root, process.platform === "win32" ? "build/windows-x64/types.exe" : "build/linux-x64/types");
const folder = workFolder("net");
const file = join(folder, `net${exe}`);
let checks = 0;
let failures = 0;
function expect(name: string, actual: unknown, wanted: unknown) {
  checks++;
  const [a, b] = [JSON.stringify(actual), JSON.stringify(wanted)];
  if (a === b) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${b?.slice(0, 400)}\n  obtido:   ${a?.slice(0, 400)}`);
}
const built = run([compiler, "build", join(import.meta.dirname, "net.ty"), "-o", file, "--target", target, "--debug-alloc"]);
if (built.exit !== 0) throw new Error(`não compilou: ${built.stderr}`);

type Running = { ended: Promise<{ exit: number | null; stdout: string; stderr: string; ms: number }>; port: Promise<number> };
function start(args: string[], before: string[] = []): Running {
  const command = wine ? [...wine.prefix, "LC_ALL=C.UTF-8", wine.loader, file, ...args] : [...before, file, ...args];
  const begin = Date.now(); // before creating the process, which can start running before spawn returns
  const child = spawn(command[0]!, command.slice(1), { cwd: folder, stdio: ["ignore", "pipe", "pipe"], timeout: 60_000 });
  let [stdout, stderr] = ["", ""];
  child.stdout.setEncoding("utf8").on("data", (text) => stdout += text);
  const port = new Promise<number>((resolve) => child.stderr.setEncoding("utf8").on("data", (text) => {
    stderr += text;
    if (/^\d+\n/.test(stderr)) resolve(Number.parseInt(stderr));
  }));
  const ended = new Promise<Awaited<Running["ended"]>>((resolve) => child.on("close", (exit) => {
    resolve({ exit, stdout, stderr, ms: Date.now() - begin });
  }));
  return { ended, port };
}
// What the program writes, without what is equal in all: exit code 0 and no block alive at the end.
async function said(args: string[], before: string[] = []): Promise<string> {
  const { exit, stdout, stderr } = await start(args, before).ended;
  return exit === 0 && /^alloc live=0 peak=\d+ count=\d+\n$/.test(stderr) ? stdout.slice(0, -1) : `${exit} ${stdout} ${stderr}`;
}
async function serving<T>(host: string, handler: (socket: Socket) => void, body: (port: number) => Promise<T>): Promise<T> {
  const open = new Set<Socket>();
  const server: Server = createServer({ allowHalfOpen: true }, (socket) => {
    open.add(socket);
    socket.on("error", () => {}).on("close", () => open.delete(socket));
    handler(socket);
  });
  await new Promise<void>((resolve, reject) => server.on("error", reject).listen(0, host, resolve));
  try {
    return await body((server.address() as AddressInfo).port);
  } finally {
    for (const socket of open) socket.destroy();
    server.close();
  }
}
const hasSix = await serving("::1", () => {}, async () => true).catch(() => false);
if (!hasSix) console.log("NÃO RODOU o IPv6: este computador não tem ::1");

// ---------------------------------------------------------------- who connects

const upper = (socket: Socket) => socket.on("data", (data) => socket.write(String(data).toUpperCase())).on("end", () => socket.end());
for (const text of ["a", "linha\noutra", "x".repeat(30_000)]) {
  await serving("127.0.0.1", upper, async (port) => {
    const back = text.replace(/[a-z]/g, (c) => c.toUpperCase());
    expect(`${text.length} bytes`, await said(["call", "127.0.0.1", `${port}`, "5000", text]), `${back}|127.0.0.1:${port}`);
    expect(`${text.length} bytes por localhost`, await said(["call", "localhost", `${port}`, "5000", text]), `${back}|127.0.0.1:${port}`);
  });
}
// Whoever writes one letter at a time, with pauses shorter than the timeout, does not use it up.
await serving("127.0.0.1", async (socket) => {
  for (const c of "devagar") {
    await sleep(200);
    socket.write(c);
  }
  socket.end();
}, async (port) => expect("aos poucos", await said(["call", "127.0.0.1", `${port}`, "900", "x"]), `devagar|127.0.0.1:${port}`));

let taken = 0;
await serving("127.0.0.1", (socket) => socket.on("data", (data) => taken += data.length).on("end", () => socket.end()), async (port) => {
  expect("20 MB", await said(["push", "127.0.0.1", `${port}`, "5000", "20000000"]), "enviado");
  for (let i = 0; i < 50 && taken < 20_000_000; i++) await sleep(20);
  expect("os 20 MB chegaram", taken, 20_000_000);
});

// With the number that the system gave, or 0 if the error did not come from it.
const failed = (reason: string, address: string, linux = 0, other = 0) => `falhou: ${reason}/${windows ? other : linux} em ${address}`;
await serving("127.0.0.1", () => {}, async (port) => {
  const { stdout, ms } = await start(["wait", "127.0.0.1", `${port}`, "700"]).ended;
  expect("ninguém escreve", stdout, `${failed("timedOut", `127.0.0.1:${port}`)}\n`);
  expect("o prazo", ms >= 700 && ms < 700 + 5000 || ms, true);
});
await serving("127.0.0.1", (socket) => socket.pause(), async (port) => {
  expect("ninguém lê", await said(["push", "127.0.0.1", `${port}`, "700", "100000000"]), failed("timedOut", `127.0.0.1:${port}`));
});
await serving("127.0.0.1", (socket) => socket.once("data", () => socket.resetAndDestroy()), async (port) => {
  expect("interrompida", await said(["push", "127.0.0.1", `${port}`, "5000", "100000000"]), failed("closed", `127.0.0.1:${port}`, 104, 10054));
});
await serving("127.0.0.1", (socket) => socket.end("0123456789abc"), async (port) => {
  expect("ler aos pedaços", await said(["wait", "127.0.0.1", `${port}`, "5000"]), "0123456789\nabc");
});
const free = await serving("127.0.0.1", () => {}, async (port) => port);
expect("ninguém na porta", await said(["call", "127.0.0.1", `${free}`, "5000", "x"]), failed("refused", `127.0.0.1:${free}`, 111, 10061));
expect("ninguém em localhost", await said(["call", "localhost", `${free}`, "5000", "x"]), failed("refused", `localhost:${free}`, 111, 10061));
expect("um nome que não pode existir", await said(["call", "não existe", "80", "5000", "x"]), failed("nameNotFound", "não existe:80"));
expect("um nome vazio", await said(["call", "", "80", "5000", "x"]), failed("nameNotFound", ":80"));
for (const host of ["1.2.3", "127.1", "2130706433", "0x7f.1", "127.0x1", "0x", "a.1", "1.2.3.256", "01.2.3.4", "1.2.3.4.5", "::1::", ":::", "1:2:3:4:5:6:7", "1:2:3:4:5:6:7:8:9", "::g", "12345::", "1.2.3.4::"]) {
  const shown = host.includes(":") ? `[${host}]:80` : `${host}:80`;
  const text = await said(["call", host, "80", "300", "x"]);
  expect(`o endereço errado ${host}`, text.startsWith("falhou: ") && text.endsWith(` em ${shown}`) || text, true);
}
{
  const { exit, stderr } = await start(["call", "127.0.0.1", "80", "0", "x"]).ended;
  expect("prazo zero", [exit, /D0008/.test(stderr)], [101, true]);
}
await serving("127.0.0.1", () => {}, async (port) => {
  const { exit, stderr } = await start(["zero", "127.0.0.1", `${port}`]).ended;
  expect("ler zero bytes", [exit, /D0008/.test(stderr)], [101, true]);
});

// ---------------------------------------------------------------- who waits

async function calling(host: string, port: number, parts: string[]): Promise<{ text: string; local: number }> {
  return await new Promise((resolve, reject) => {
    let text = "";
    let local = 0;
    const socket = connect({ host, port, allowHalfOpen: true }, async () => {
      local = socket.localPort!;
      for (const part of parts) {
        socket.write(part);
        await sleep(5);
      }
      socket.end();
    });
    socket.setEncoding("utf8").on("data", (data) => text += data).on("error", reject).on("end", () => resolve({ text, local }));
  });
}
for (const [host, peers] of [["127.0.0.1", ["127.0.0.1"]], ["0.0.0.0", ["127.0.0.1"]], ...(hasSix ? [["::1", ["::1"]], ["::", ["::1", "127.0.0.1"]]] : [])] as [string, string[]][]) {
  const echo = start(["echo", host, `${peers.length * 3}`, "5000"]);
  const port = await echo.port;
  const lines = [`${port}`];
  for (const peer of peers) {
    for (const parts of [["abc"], ["um", "dois", "três"], ["x".repeat(200_000)]]) {
      const { text, local } = await calling(peer, port, parts);
      expect(`${host}, de ${peer}`, text, parts.join("").replace(/[a-z]/g, (c) => c.toUpperCase()));
      lines.push(`${peer.includes(":") ? `[${peer}]` : peer}:${local}`);
    }
  }
  const { exit, stderr } = await echo.ended;
  expect(`${host}: quem ligou`, [exit, stderr.split("\n").slice(0, -2)], [0, lines]);
}
await serving("127.0.0.1", () => {}, async (port) => {
  expect("porta em uso", await said(["take", "127.0.0.1", `${port}`]), failed("addressInUse", `127.0.0.1:${port}`, 98, 10048));
});
{ // The port of a server that has just finished serving can be used again.
  const echo = start(["echo", "127.0.0.1", "1", "5000"]);
  const port = await echo.port;
  await calling("127.0.0.1", port, ["x"]);
  await echo.ended;
  expect("porta usada há pouco", await said(["take", "127.0.0.1", `${port}`]), `${port}`);
}
expect("endereço de outra máquina", await said(["take", "203.0.113.7", "0"]), failed("unreachable", "203.0.113.7:0", 99, 10049));

// ---------------------------------------------------------------- names, on Linux

if (!windows) await names();
async function names() {
  const place = join(folder, "nomes");
  mkdirSync(place);
  writeFileSync(join(place, "hosts"), "# nada\n127.0.0.1 localhost\n127.0.0.1\tEscrito.exemplo outro # x\n");
  writeFileSync(join(place, "resolv.conf"), "# servidores\nsearch dentro.exemplo\nnameserver 127.0.0.77\n");
  const inside = ["unshare", "-m", "sh", "-c", 'mount --bind "$0/hosts" /etc/hosts && mount --bind "$0/resolv.conf" /etc/resolv.conf && exec "$@"', place];
  const dns = createSocket("udp4");
  const stream = createServer();
  const ready = await new Promise<boolean>((resolve) => dns.on("error", () => resolve(false)).bind(53, "127.0.0.77", () => resolve(true)))
    && await new Promise<boolean>((resolve) => stream.on("error", () => resolve(false)).listen(53, "127.0.0.77", () => resolve(true)));
  if (!ready || run([...inside, "true"], "").exit !== 0) {
    console.log("NÃO RODOU a busca de nomes: precisa da porta 53 e de unshare");
    failures += process.argv.includes("--partial") ? 0 : 1;
    dns.close();
    stream.close();
    return;
  }
  const asked: string[] = [];
  const four = (...numbers: number[]) => record(1, numbers);
  const six = (last: number) => record(28, [...Array<number>(15).fill(0), last]);
  const record = (type: number, data: number[]) => Buffer.from([0xc0, 12, 0, type, 0, 1, 0, 0, 0, 9, data.length >> 8, data.length & 255, ...data]);
  const answer = (question: Buffer, code: number, records: Buffer[], flags = 0x80) => {
    const head = Buffer.from(question.subarray(0, 12));
    head[2] = head[2]! | flags;
    head[3] = 0x80 | code;
    head[7] = records.length;
    return Buffer.concat([head, question.subarray(12), ...records]);
  };
  // The name that each question brings and what the server answers. null: nothing.
  const reply = (question: Buffer, byStream: boolean): Buffer[] => {
    let name = "";
    let at = 12;
    while (question[at] !== 0) {
      name += `${question.toString("latin1", at + 1, at + 1 + question[at]!)}.`;
      at += question[at]! + 1;
    }
    const type = question.readUInt16BE(at + 1);
    asked.push(`${byStream ? "tcp " : ""}${name}${type}`);
    const isFour = type === 1;
    switch (name) {
      case "um.exemplo.": return [answer(question, 0, isFour ? [four(127, 0, 0, 1)] : [])];
      case "curto.dentro.exemplo.": return [answer(question, 0, isFour ? [four(127, 0, 0, 1)] : [])];
      case "apelido.exemplo.": return [answer(question, 0, isFour ? [record(5, [1, 97, 0]), four(127, 0, 0, 1)] : [record(5, [1, 97, 0])])];
      case "segundo.exemplo.": return [answer(question, 0, isFour ? [four(127, 0, 0, 78), four(127, 0, 0, 1)] : [])];
      case "seis.exemplo.": return [answer(question, 0, isFour ? [] : [six(1)])];
      case "surdo.exemplo.": return isFour ? [answer(question, 0, [four(127, 0, 0, 1)])] : []; // nothing for IPv6
      case "meio.dentro.exemplo.": return [answer(question, 2, [])];
      case "meio.": return [answer(question, 0, isFour ? [four(127, 0, 0, 1)] : [])];
      case "pior.dentro.exemplo.": return [answer(question, 2, [])];
      case "recusado.exemplo.": return [answer(question, 0, isFour ? [four(224, 0, 0, 1), four(127, 0, 0, 78)] : [])]; // does not connect to 224.0.0.1
      case "longe.exemplo.": return [answer(question, 0, isFour ? [four(224, 0, 0, 1)] : [])];
      case "vazio.exemplo.": return [answer(question, 0, [])];
      case "quebrado.exemplo.": return [answer(question, 2, [])];
      case "cortado.exemplo.": return [answer(question, 0, [four(127, 0, 0, 1)]).subarray(0, question.length + 14)];
      case "mudo.exemplo.": return [];
      case "falso.exemplo.": { // answers that are not to this question come first
        const other = answer(question, 0, [four(127, 0, 0, 79)]);
        other[0] = other[0]! ^ 1;
        const wrong = answer(question, 0, [four(127, 0, 0, 79)]);
        wrong[13] = 120;
        return [Buffer.from([1]), other, wrong, question, answer(question, 0, isFour ? [four(127, 0, 0, 1)] : [])];
      }
      case "grande.exemplo.": return [byStream ? answer(question, 0, isFour ? [four(127, 0, 0, 1)] : []) : answer(question, 0, [], 0x82)];
      default: return [answer(question, 3, [])];
    }
  };
  dns.on("message", (question, from) => {
    for (const one of reply(question, false)) dns.send(one, from.port, from.address);
  });
  stream.on("connection", (socket) => socket.on("error", () => {}).once("data", (data: Buffer) => {
    for (const one of reply(data.subarray(2), true)) {
      const all = Buffer.concat([Buffer.from([one.length >> 8, one.length & 255]), one]);
      socket.write(all.subarray(0, 1));
      setTimeout(() => socket.end(all.subarray(1)), 20);
    }
  }));
  await serving("127.0.0.1", upper, async (port) => {
    const good = `A|127.0.0.1:${port}`;
    const of = async (name: string, wanted: string, questions: string[] | null, timeout = "3000") => {
      asked.length = 0;
      expect(`o nome ${name}`, await said(["call", name, `${port}`, timeout, "a"], inside), wanted);
      if (questions !== null) expect(`o que ${name} pergunta`, asked, questions);
    };
    await of("escrito.EXEMPLO", good, []);
    await of("outro", good, []);
    await of("um.exemplo", good, ["um.exemplo.1", "um.exemplo.28"]);
    await of("UM.exemplo.", good, ["um.exemplo.1", "um.exemplo.28"]);
    await of("curto", good, ["curto.dentro.exemplo.1", "curto.dentro.exemplo.28"]);
    await of("curto.", failed("nameNotFound", `curto.:${port}`), ["curto.1", "curto.28"]);
    await of("apelido.exemplo", good, null);
    await of("segundo.exemplo", good, null);
    await of("falso.exemplo", good, null);
    await of("grande.exemplo", good, ["grande.exemplo.1", "tcp grande.exemplo.1", "grande.exemplo.28", "tcp grande.exemplo.28"]);
    await of("surdo.exemplo", good, null);
    await of("surdo.exemplo", good, null, "600");
    await of("meio", good, null);
    await of("pior", failed("other", `pior:${port}`), null);
    await of("recusado.exemplo", failed("refused", `recusado.exemplo:${port}`, 111), null);
    await of("longe.exemplo", failed("unreachable", `longe.exemplo:${port}`, 101), null);
    await of("vazio.exemplo", failed("nameNotFound", `vazio.exemplo:${port}`), null);
    await of("cortado.exemplo", failed("nameNotFound", `cortado.exemplo:${port}`), null);
    await of("quebrado.exemplo", failed("other", `quebrado.exemplo:${port}`), null);
    await of("nenhum.exemplo", failed("nameNotFound", `nenhum.exemplo:${port}`), ["nenhum.exemplo.1", "nenhum.exemplo.28", "nenhum.exemplo.dentro.exemplo.1", "nenhum.exemplo.dentro.exemplo.28"]);
    await of("mudo.exemplo", failed("timedOut", `mudo.exemplo:${port}`), null, "600");
    // A server with a zone, fe80::1%eth0. strace says that there is IPv6 and shows whom the program asks.
    if (run(["strace", "-V"], "").exit === 0) {
      const other = join(folder, "nomes-zona");
      mkdirSync(other);
      writeFileSync(join(other, "hosts"), "");
      const log = join(folder, "zona.txt");
      for (const [server, wanted] of [
        ["fe80::1%lo", 'inet_pton(AF_INET6, "fe80::1", &sin6_addr), sin6_scope_id=if_nametoindex("lo")'], ["fe80::1%1", 'inet_pton(AF_INET6, "fe80::1", &sin6_addr), sin6_scope_id=if_nametoindex("lo")'],
        ["fe80::1", 'inet_pton(AF_INET6, "fe80::1", &sin6_addr), sin6_scope_id=0'], ...["fe80::1%", "fe80::1%nada", "fe80::1%../lo", "fe80::1%lo%lo", "127.0.0.9%lo"].map((one) => [one, 'sin_addr=inet_addr("127.0.0.1")'] as const),
      ] as const) {
        writeFileSync(join(other, "resolv.conf"), `nameserver ${server}\n`);
        await said(["call", "um.exemplo", `${port}`, "500", "a"], [...inside.slice(0, -1), other, "strace", "-o", log, "-e", "trace=connect,socket", "-e", "inject=socket:retval=99"]);
        const asked = readFileSync(log, "utf8").split("\n").filter((line) => line.startsWith("connect("));
        expect(`o servidor de nomes ${server}`, asked.length > 0 && asked.every((line) => line.includes(wanted)) || asked[0], true);
      }
    }
  });
  dns.close();
  stream.close();
}

// ---------------------------------------------------------------- each system call that fails, on Linux

if (!windows) {
  const log = join(folder, "strace.txt");
  if (run(["strace", "-V"], "").exit !== 0) {
    console.log("NÃO RODOU a falha de cada chamada ao sistema: precisa do strace");
    failures += process.argv.includes("--partial") ? 0 : 1;
  } else {
    const reasons: [string, string, string, number][] = [
      ["socket", "EMFILE", "other", 24], ["connect", "EACCES", "denied", 13], ["connect", "ENETUNREACH", "unreachable", 101], ["connect", "ETIMEDOUT", "timedOut", 110],
      ["sendto", "EPIPE", "closed", 32], ["sendto", "ENOBUFS", "other", 105], ["recvfrom", "ECONNRESET", "closed", 104], ["recvfrom", "EIO", "other", 5],
      ["shutdown", "ENOTCONN", "closed", 107], ["getsockopt", "EIO", "other", 5], ["poll", "ENOMEM", "other", 12],
    ];
    for (const [call, error, reason, code] of reasons) {
      await serving("127.0.0.1", upper, async (port) => {
        const text = await said(["call", "127.0.0.1", `${port}`, "3000", "a"], ["strace", "-o", log, "-e", `inject=${call}:error=${error}:when=1`]);
        expect(`${call} com ${error}`, text, failed(reason, `127.0.0.1:${port}`, code));
        const lines = readFileSync(log, "utf8");
        const opened = [...lines.matchAll(/^socket\(.* = (\d+)$/gm)].map((one) => one[1]!);
        expect(`${call} com ${error}: fecha`, opened.every((one) => lines.includes(`close(${one})`)), true);
      });
    }
    for (const call of ["poll", "connect", "sendto", "recvfrom"]) { // a signal interrupts the call, and it is repeated
      await serving("127.0.0.1", upper, async (port) => {
        expect(`${call} interrompida`, await said(["call", "127.0.0.1", `${port}`, "3000", "a"], ["strace", "-o", log, "-e", `inject=${call}:error=EINTR:when=1`]), `A|127.0.0.1:${port}`);
      });
    }
    for (const [call, error, reason, code] of [["bind", "EACCES", "denied", 13], ["listen", "EADDRINUSE", "addressInUse", 98], ["socket", "EMFILE", "other", 24]] as const) {
      expect(`${call} com ${error}`, await said(["take", "127.0.0.1", "0"], ["strace", "-o", log, "-e", `inject=${call}:error=${error}:when=1`]), failed(reason, "127.0.0.1:0", code));
    }
    { // the system refuses the wait, always: whoever waits without a timeout ends with the failure, instead of asking forever
      const { exit, stdout } = await start(["echo", "127.0.0.1", "1", "3000"], ["strace", "-o", log, "-e", "inject=poll:error=ENOMEM"]).ended;
      expect("accept com poll que falha", [exit, stdout.startsWith("falhou: other/12 em 127.0.0.1:"), readFileSync(log, "utf8").split("\n").filter((line) => line.startsWith("poll(")).length], [0, true, 1]);
    }
  }
}
console.log(`${checks} verificações, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
