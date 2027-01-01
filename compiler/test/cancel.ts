// What a cancellation does: it ends each kind of wait, before and while the task waits there, without running any catch and
// freeing what has an owner. Then random tasks, in cancel.ty, which must lose no value and leave no memory.
// Use: node compiler/test/cancel.ts [--seed N] [--count N] [--collect] [--wine]
import { spawn } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { collect, compiler, exe, windows, wine, workFolder } from "./system.ts";

const option = (name: string, usual: number) => (process.argv.includes(name) ? Number(process.argv[process.argv.indexOf(name) + 1]) : usual);
const [seed, count] = [option("--seed", 1), option("--count", 2000)];
const folder = workFolder("cancel");
// Wine does not stop who reads a pipe: only Windows does
const input = wine === null;
const slow = windows ? `run("ping", ["-n", "60", "127.0.0.1"], {})` : `run("sleep", ["60"], {})`;

const waits = `import { Channel, Mutex, scope } from "std/thread";
import { elapsed, sleep } from "std/time";
import { connect, listen } from "std/net";
import { sendRequest, serve, textResponse } from "std/http";
import { run } from "std/process";

function work(kind: u32, c: Channel<u32>, full: Channel<u32>, port: u16): void uses io.out, io.in, io.err, time.sleep, net.connect, net.listen, process.run, thread.start {
  try {
    const a = try alloc<u64>(100);
    a[0] = 1;
    if (kind === 0) { sleep(60_000); }
    if (kind === 1) { print(try c.receive()); }
    if (kind === 2) { try full.send(7); }
    if (kind === 3) {
      const l = try listen({ port: 0 });
      const x = try l.accept();
      print(x.peer());
    }
    if (kind === 4) {
      const x = try connect({ host: "127.0.0.1", port });
      print(try x.read(10));
    }
    if (kind === 5) { print((try ${slow}).output); }
    if (kind === 6) { print((try sendRequest({ url: \`http://127.0.0.1:\${port}/\` })).body); }
    if (kind === 7) { const line = try readLine(); print(line ?? "end"); }
    if (kind === 8) {
      try scope((ref tasks) => {
        const t = try tasks.spawn(() => { sleep(60_000); print("no"); return u32(1); });
        print(t.join());
      });
    }
    if (kind === 9) { try serve(try listen({ port: 0 }), {}, (_r, _s) => textResponse(200, "")); }
    if (kind === 10) {
      const x = try connect({ host: "127.0.0.1", port });
      const big = "x".repeat(50_000_000);
      try x.write(big);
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
        try scope((ref tasks) => {
          const t = try tasks.spawn(() => { if (wait === 0) { const e = elapsed(); while (elapsed() - e < 5_000_000) {} } work(kind, c, full, port); });
          if (wait !== 0) { sleep(60); }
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

let failures = 0;
function run(file: string, given: string[]): Promise<{ exit: number | null; out: string; err: string }> {
  return new Promise((done) => {
    const [first, ...others] = [...(wine ? [...wine.prefix, wine.loader] : []), file, ...given];
    const child = spawn(first!, others, { timeout: 300_000, cwd: folder }); // the input stays open, with nothing in it
    let [out, err] = ["", ""];
    child.stdout.on("data", (text) => (out += text));
    child.stderr.on("data", (text) => (err += text));
    child.on("close", (exit) => {
      child.stdin.destroy();
      done({ exit, out: out.replaceAll("\r", "").trim(), err: err.replaceAll("\r", "").trim() });
    });
  });
}
async function check(name: string, file: string, given: string[], wanted: (out: string) => boolean): Promise<void> {
  for (const flags of collect ? [["--debug-alloc"]] : [[], ["--debug-alloc"]]) {
    const program = join(folder, `${name}${flags.length}${exe}`);
    const built = await run(compiler, ["build", ...flags, file, "-o", program]);
    if (built.exit !== 0) {
      failures++;
      console.log(`FAILED ${name}: ${built.err}`);
      return;
    }
    const { exit, out, err } = await run(program, given);
    if (exit === 0 && wanted(out) && (flags.length === 0 || err.includes("live=0 "))) continue;
    failures++;
    console.log(`FAILED ${name} ${flags.join(" ")}: exit ${exit}\n${out}\n${err}`);
  }
}
const kinds = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((kind) => input || kind !== 7);
const all = kinds.flatMap((kind) => [`${kind} 0 ok`, `${kind} 60 ok`]).join("\n");
writeFileSync(join(folder, "waits.ty"), waits);
writeFileSync(join(folder, "siblings.ty"), siblings);
const part = Math.ceil(count / 2);
await Promise.all([
  check("waits", join(folder, "waits.ty"), [], (out) => out === all),
  check("siblings", join(folder, "siblings.ty"), [], (out) => out === "seen\nBad\ntrue"),
  check("random", join(import.meta.dirname, "cancel.ty"), [String(seed * 1_000_000), String(part)], (out) => /^\d+ \d+ \d+$/.test(out)),
  check("random-more", join(import.meta.dirname, "cancel.ty"), [String(seed * 1_000_000 + part), String(part)], (out) => /^\d+ \d+ \d+$/.test(out)),
]);
if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${all.split("\n").length} cancelled waits and ${part * 2} random scopes, ${failures} failures`);
process.exit(failures === 0 ? 0 : 1);
