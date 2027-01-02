// What a cancellation does: it ends each kind of wait, before and while the task waits there, without running any catch and
// freeing what has an owner. Then random tasks, in cancel.ty, which must lose no value and leave no memory.
// Use: node compiler/test/cancel.ts [--seed N] [--count N] [--collect] [--wine]
import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { collect, compiler, exe, windows, wine, workFolder } from "./system.ts";

const option = (name: string, usual: number) => (process.argv.includes(name) ? Number(process.argv[process.argv.indexOf(name) + 1]) : usual);
const [seed, count] = [option("--seed", 1), option("--count", 2000)];
const folder = workFolder("cancel");
// Wine does not stop who reads a pipe: only Windows does
const input = wine === null;
const slow = windows ? `run("ping", ["-n", "60", "127.0.0.1"], {})` : `run("sleep", ["60"], {})`;

// With `async` tasks, each has its await.
const waitsOf = (then: string, async: string) => `import { Channel, Mutex, scope } from "std/thread";
import { elapsed, sleep } from "std/time";
import { connect, listen } from "std/net";
import { sendRequest, serve, textResponse } from "std/http";
import { run } from "std/process";

${async}function work(kind: u32, c: Channel<u32>, full: Channel<u32>, port: u16): ${async === "" ? "void" : "Promise<void>"} uses io.out, io.in, io.err, time.sleep, net.connect, net.listen, process.run, thread.start {
  try {
    const a = try alloc<u64>(100);
    a[0] = 1;
    if (kind === 0) { ${then}sleep(60_000); }
    if (kind === 1) { print(try ${then}c.receive()); }
    if (kind === 2) { try ${then}full.send(7); }
    if (kind === 3) {
      const l = try ${then}listen({ port: 0 });
      const x = try ${then}l.accept();
      print(x.peer());
    }
    if (kind === 4) {
      const x = try ${then}connect({ host: "127.0.0.1", port });
      print(try ${then}x.read(10));
    }
    if (kind === 5) { print((try ${then}${slow}).output); }
    if (kind === 6) { print((try ${then}sendRequest({ url: \`http://127.0.0.1:\${port}/\` })).body); }
    if (kind === 7) { const line = try ${then}readLine(); print(line ?? "end"); }
    if (kind === 8) {
      try ${then}scope(${async}(ref tasks) => {
        const t = try tasks.spawn(() => { sleep(60_000); print("no"); return u32(1); });
        print(${then}t.join());
      });
    }
    if (kind === 9) { try ${then}serve(try ${then}listen({ port: 0 }), {}, (_r, _s) => textResponse(200, "")); }
    if (kind === 10) {
      const x = try ${then}connect({ host: "127.0.0.1", port });
      const big = "x".repeat(50_000_000);
      try ${then}x.write(big);
    }
    print("no end");
  } catch (e) {
    switch (e.kind) { case "OutOfMemory": case "ChannelClosed": case "NetFailed": case "ProcessFailed": case "InvalidResponse": case "ThreadFailed": case "ReadFailed": print("no catch"); break; }
  }
}

export function main(): void uses io.out, io.in, io.err, time.read, time.sleep, thread.start, net.connect, net.listen, process.run {
  const c = new Channel<u32>(1);
  const full = new Channel<u32>(1);
  try {
    try full.send(1);
    const l = try listen({ port: 0 });
    const port = l.port();
    for (let k: u32 = 0; k < 11; k++) {
      const kind = k;
      if (kind === 7 && !${input}) { continue; }
      const waits: u32[] = [0, 60];
      for (const wait of waits) {
        const start = elapsed();
        try scope(${async}(ref tasks) => {
          try tasks.spawn(() => {});
          const t = ${async === "" ? "try " : ""}tasks.spawn(${async}() => { if (wait === 0) { const e = elapsed(); while (elapsed() - e < 5_000_000) {} } ${then}work(kind, c, full, port); });
          if (wait !== 0) { ${then}sleep(60); }
          t.cancel();
        });
        const spent = (elapsed() - start) / 1_000_000;
        print(\`\${kind} \${wait} \${spent < 10_000 ? "ok" : \`\${spent} ms\`}\`);
      }
    }
  } catch (e) {
    switch (e.kind) { case "ChannelClosed": case "NetFailed": case "ThreadFailed": print("failed"); break; }
  }
}
`;

// Cancel.ty with `async` tasks: every wait gets its await, and what calls it is async. What is not there any more fails.
function inTurns(text: string, changes: [RegExp, string][]): string {
  return changes.reduce((all, [from, to]) => {
    if (all.search(from) < 0) throw new Error(`nothing is as ${from}`);
    return all.replace(from, to);
  }, text);
}
const randomInTurns = inTurns(readFileSync(join(import.meta.dirname, "cancel.ty"), "utf8"), [
  [/function (fall|dig|mend)\((.*)\): (\w+) \{/g, "async function $1($2): Promise<$3> {"],
  [/function work\((.*)\): void/, "async function work($1): Promise<void>"],
  [/\bm\.(lock|repair)\(/g, "await m.$1("],
  [/!await m\.lock\(\(ref box\) => box\.n ===/, "!m.lock((ref box) => box.n ==="],
  [/(default: |: )dig\(/g, "$1await dig("],
  [/\{ (sleep|fall)\(/g, "{ await $1("],
  [/^      mend\(m\);/m, "      await mend(m);"],
  [/^( {6}|.*const one = )try c\.(send|receive)/gm, "$1try await c.$2"],
  [/^( {8}const one = )try await c/m, "$1try c"],
  [/^      try scope\((.*) \(ref tasks\)/gm, "      try await scope($1 async (ref tasks)"],
  [/try await (scope\(\{ containDefects: falls, )/, "try $1"],
  [/const first = try tasks\.spawn\(\(\) => \{ try /, "const first = tasks.spawn(async () => { try await "],
  [/^ {8}(try tasks\.spawn\(\(\) => \{ try (work\(inner \+ 1.*?\);) \}\);)/m, "        if (inner % 3 === 0) { $1 } else { tasks.spawn(async () => { try await $2 }); }"],
  [/const t = (try tasks\.spawn\(\(\) => \{ try (work\(one.*?\);) \}\));/, "const t = i % 3 === 2 ? $1 : tasks.spawn(async () => { try await $2 });"],
]);

// An error of a task cancels the others and the body, and is the one that scope throws.
const siblings = `import { Channel, isCancelled, scope } from "std/thread";
import { elapsed, sleep } from "std/time";

class Bad extends Error {}

export function main(): void uses io.out, time.read, time.sleep, thread.start {
  const start = elapsed();
  const c = new Channel<u32>(1);
  try {
    try scope((ref tasks) => {
      try tasks.spawn(() => {
        try {
          const x = try c.receive();
          print(x);
        } catch (e) {
          switch (e.kind) { case "ChannelClosed": print("catch"); break; }
        }
        print("no");
      });
      try tasks.spawn(() => {
        sleep(100_000);
        print("no");
      });
      try tasks.spawn(() => {
        while (!isCancelled()) {}
        print("seen");
      });
      try tasks.spawn(() => {
        sleep(50);
        throw new Bad();
      });
      sleep(100_000);
      print("no body");
    });
  } catch (e) {
    switch (e.kind) {
      case "Bad": print("Bad"); break;
      case "ThreadFailed": print("TF"); break;
    }
  }
  print((elapsed() - start) / 1_000_000 < 20_000);
}
`;

// The program that run started ends with the task: it would print after a second, to the output that it shares with who looks.
const programs = `import { scope, ThreadFailed } from "std/thread";
import { sleep } from "std/time";
import { run } from "std/process";
import { readText } from "std/fs";

export function main(): void uses io.out, thread.start, time.sleep, process.run, fs.read {
  try {
    try scope((ref tasks) => {
      const t = try tasks.spawn(() => {
        try { const result = try ${windows ? `run("cmd", ["/c", "ping -n 2 127.0.0.1 >nul & echo alive> after.txt"], {})` : `run("sh", ["-c", "sleep 1; echo alive > after.txt"], {})`}; print(result.output); } catch (e) { switch (e.kind) { case "ProcessFailed": print("failed"); break; } }
      });
      sleep(300);
      t.cancel();
    });
  } catch (e) { switch (e.kind) { case "ThreadFailed": break; } }
  sleep(2000);
  try { print(try readText("after.txt")); } catch (e) { switch (e.kind) { case "FileFailed": print("ended"); break; } }
}
`;

// The process has no room for one more open file, so nothing can wake who waits: it looks many times.
const refused = `import { Channel, scope, ThreadFailed } from "std/thread";
import { sleep } from "std/time";
import { connect, Connection, listen, Listener } from "std/net";
import { serve, textResponse } from "std/http";

export function main(): void uses io.out, io.in, io.err, thread.start, time.sleep, net.listen, net.connect {
  const one = new Channel<own Connection>(1);
  const all = new Channel<own Listener>(1000);
  try {
    const first = try listen({ port: 0 });
    const connection = try connect({ host: "127.0.0.1", port: first.port() });
    try one.send(connection);
    try all.send(first);
    while (true) { const l = try listen({ port: 0 }); try all.send(l); }
  } catch (e) { switch (e.kind) { case "NetFailed": print(e.reason); break; case "ChannelClosed": break; } }
  for (let k: u32 = 0; k < 3; k++) {
    const kind = k;
    try {
      try scope((ref tasks) => {
        const t = try tasks.spawn(() => {
          try {
            if (kind === 1) { const x = try one.receive(); print(try x.read(10)); }
            if (kind === 0) { print(try readLine() ?? "end"); }
            if (kind === 2) { const l = try all.receive(); try serve(l, {}, (_r, _s) => textResponse(200, "")); }
            print("no end");
          } catch (e) { switch (e.kind) { case "ChannelClosed": case "NetFailed": case "ReadFailed": print("no catch"); break; } }
        });
        sleep(100);
        t.cancel();
      });
    } catch (e) { switch (e.kind) { case "ThreadFailed": break; } }
    print(kind);
  }
}
`;

// runProgram returns only if it was cancelled, and then the program that it started has ended.
const later = `import { sleep } from "std/time";
import { writeText } from "std/fs";

export function main(): void uses time.sleep, fs.write {
  sleep(1500);
  try { try writeText("later.txt", "alive"); } catch (e) { switch (e.kind) { case "FileFailed": break; } }
}
`;
const images = `import { scope, ThreadFailed } from "std/thread";
import { sleep } from "std/time";
import { readFile, readText } from "std/fs";

export function main(): void uses io.out, thread.start, time.sleep, process.run, fs.read {
  try {
    try scope((ref tasks) => {
      const t = try tasks.spawn(() => {
        try {
          const all = try alloc<u8>(4_000_000);
          const size = try readFile("later.exe", ref all);
          const image = try alloc<u8>(size);
          for (let i: usize = 0; i < size; i++) { image[i] = all[i]; }
          try runProgram(image);
        } catch (e) { switch (e.kind) { case "OutOfMemory": case "FileFailed": case "RunFailed": print("failed"); break; } }
      });
      sleep(700);
      t.cancel();
    });
  } catch (e) { switch (e.kind) { case "ThreadFailed": break; } }
  sleep(2500);
  try { print(try readText("later.txt")); } catch (e) { switch (e.kind) { case "FileFailed": print("ended"); break; } }
}
`;

// Who reads a console, and not a pipe. The program gets a new one, where nobody writes.
const consoles = `import { scope, ThreadFailed } from "std/thread";
import { sleep } from "std/time";
import { writeText } from "std/fs";

export function main(): void uses io.in, io.out, thread.start, time.sleep, fs.write {
  try {
    try scope((ref tasks) => {
      const t = try tasks.spawn(() => {
        try { print(try readLine() ?? "end"); try writeText("console.txt", "read"); } catch (e) { switch (e.kind) { case "ReadFailed": case "FileFailed": break; } }
      });
      sleep(500);
      t.cancel();
    });
    try writeText("console.txt", "cancelled");
  } catch (e) { switch (e.kind) { case "ThreadFailed": case "FileFailed": break; } }
}
`;

let failures = 0;
function run(file: string, given: string[], before: string[] = []): Promise<{ exit: number | null; out: string; err: string }> {
  return new Promise((done) => {
    const [first, ...others] = [...before, ...(wine ? [...wine.prefix, wine.loader] : []), file, ...given];
    const child = spawn(first!, others, { timeout: 300_000, cwd: folder }); // the input stays open, with nothing in it
    let [out, err] = ["", ""];
    child.stdout.on("data", (text) => (out += text));
    child.stderr.on("data", (text) => (err += text));
    child.on("close", (exit, signal) => {
      child.stdin.destroy();
      done({ exit, out: out.replaceAll("\r", "").trim(), err: `${err.replaceAll("\r", "").trim()}${signal === null ? "" : `\nended by ${signal}`}` });
    });
  });
}
async function check(name: string, file: string, given: string[], wanted: (out: string) => boolean, before: string[] = []): Promise<void> {
  for (const flags of collect ? [["--debug-alloc"]] : [[], ["--debug-alloc"]]) {
    const program = join(folder, `${name}${flags.length}${exe}`);
    const built = await run(compiler, ["build", ...flags, file, "-o", program]);
    if (built.exit !== 0) {
      failures++;
      console.log(`FAILED ${name}: ${built.err}`);
      return;
    }
    const { exit, out, err } = await run(program, given, before);
    if (exit === 0 && wanted(out) && (flags.length === 0 || err.includes("live=0 "))) continue;
    failures++;
    console.log(`FAILED ${name} ${flags.join(" ")}: exit ${exit}\n${out}\n${err}`);
  }
}
const kinds = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((kind) => input || kind !== 7);
const all = kinds.flatMap((kind) => [`${kind} 0 ok`, `${kind} 60 ok`]).join("\n");
writeFileSync(join(folder, "waits.ty"), waitsOf("", ""));
writeFileSync(join(folder, "waits-in-turns.ty"), waitsOf("await ", "async "));
writeFileSync(join(folder, "turns.ty"), randomInTurns);
writeFileSync(join(folder, "siblings.ty"), siblings);
writeFileSync(join(folder, "programs.ty"), programs);
writeFileSync(join(folder, "refused.ty"), refused);
writeFileSync(join(folder, "later.ty"), later);
writeFileSync(join(folder, "images.ty"), images);
writeFileSync(join(folder, "consoles.ty"), consoles);

async function checkImages(): Promise<void> {
  const built = await run(compiler, ["build", join(folder, "later.ty"), "-o", join(folder, "later.exe")]);
  if (built.exit !== 0) console.log(built.err);
  await check("images", join(folder, "images.ty"), [], (out) => out === "ended");
}

async function checkConsole(): Promise<void> {
  const program = join(folder, "consoles.exe");
  const built = await run(compiler, ["build", join(folder, "consoles.ty"), "-o", program]);
  const said = join(folder, "console.txt");
  spawn("cmd", ["/c", "start", "/wait", "consoles.exe"], { cwd: folder, stdio: "ignore" });
  for (let i = 0; i < 200 && !existsSync(said); i++) await new Promise((done) => setTimeout(done, 100));
  const text = existsSync(said) ? readFileSync(said, "utf8") : "nothing";
  if (text === "cancelled") return;
  failures++;
  console.log(`FAILED consoles: ${text} ${built.err}`);
}

const part = Math.ceil(count / 2);
const lost = (out: string) => /^\d+ \d+ \d+$/.test(out);
await Promise.all([
  check("waits", join(folder, "waits.ty"), [], (out) => out === all),
  check("waits-in-turns", join(folder, "waits-in-turns.ty"), [], (out) => out === all),
  check("siblings", join(folder, "siblings.ty"), [], (out) => out === "seen\nBad\ntrue"),
  check("programs", join(folder, "programs.ty"), [], (out) => out === "ended"),
  ...(windows ? [] : [check("refused", join(folder, "refused.ty"), [], (out) => out === "other\n0\n1\n2", ["sh", "-c", 'ulimit -n 40; exec "$0"'])]),
  ...(windows ? [checkImages()] : []),
  ...(windows && wine === null ? [checkConsole()] : []),
  ...["random", "random-more"].map((name, k) => check(name, join(import.meta.dirname, "cancel.ty"), [String(seed * 1_000_000 + k * part), String(part)], lost)),
  check("random-in-turns", join(folder, "turns.ty"), [String(seed * 1_000_000 + 2 * count), String(part)], lost),
  check("defects-in-turns", join(folder, "turns.ty"), [String(seed * 1_000_000 + 3 * count), String(Math.ceil(part / 4)), collect ? "128" : "1024"], lost),
  // and with defects that the scopes contain: each writes its report to the errors. A collection looks at the whole stack
  check("defects", join(import.meta.dirname, "cancel.ty"), [String(seed * 1_000_000 + count), String(part), collect ? "128" : "1024"], lost),
]);
if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${all.split("\n").length * 2} cancelled waits and ${part * 4 + Math.ceil(part / 4)} random scopes, ${failures} failures`);
process.exit(failures === 0 ? 0 : 1);
