// The lock, Mutex and Channel of std/thread.
// 1. A model of lock, unlock, rest, pushPack, takePack and #closeChannel, one step for each thing that another thread can
//    see, tries all the orders of up to three threads and four operations. It says if somebody waits for what already
//    happened, if two threads have the lock, and if a value is lost, comes twice or out of order. Each part taken away on
//    purpose has to be noticed.
// 2. Random functions given to lock, which reach others by calls and by values: the compiler accepts those that cannot wait.
// 3. Programs with real threads make random operations on the same Mutex and Channel, and count what went in and came out.
// Usage: node compiler/test/locks.ts [--seconds N] [--count N] [--seed N] [--model | --waits | --real] [--wine]
import { spawn } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { compiler, exe, wine, workFolder } from "./system.ts";

let failures = 0;
const fail = (text: string) => { failures++; if (failures <= 10) console.log(`FAILED: ${text}`); };

// ---------------------------------------------------------------- the model

type Flaw = "" | "no wake" | "late look" | "no count" | "no tell" | "one at close" | "no waiting";
interface Shared {
  lock: number; owner: number; closed: boolean; items: string[]; taken: number; sent: number; senders: number; receivers: number;
  asleep: (string | null)[]; // the word on which each thread sleeps
  got: string[]; put: string[]; inside: number; wrong: string;
}
type Step = Generator<string, void, void>;
type Kind = "lock" | "send" | "receive" | "sendWithin" | "receiveWithin" | "close";
const capacity = 1;

function* take(s: Shared, me: number): Step {
  yield "try";
  if (s.lock === 0) { s.lock = 1; s.owner = me; return; }
  while (true) {
    yield "swap";
    const old = s.lock;
    s.lock = 2;
    if (old === 0) { s.owner = me; return; }
    yield "sleep";
    if (s.lock === 2) { s.asleep[me] = "lock"; yield "asleep"; }
  }
}
function* leave(s: Shared, me: number, flaw: Flaw): Step {
  yield "free";
  if (s.owner !== me) s.wrong = "somebody else has the lock";
  const old = s.lock;
  s.lock = 0;
  s.owner = -1;
  if (old === 2 && flaw !== "no wake") { yield "wake"; wake(s, "lock", false); }
}
function wake(s: Shared, word: string, all: boolean): void { // the first one that sleeps there, as the systems do
  for (let i = 0; i < s.asleep.length; i++) if (s.asleep[i] === word) { s.asleep[i] = null; if (!all) return; }
}
function* rest(s: Shared, me: number, event: "taken" | "sent", waiting: "senders" | "receivers", flaw: Flaw): Step {
  if (flaw !== "no waiting") s[waiting]++;
  let seen = s[event];
  yield* leave(s, me, flaw);
  if (flaw === "late look") { yield "look"; seen = s[event]; }
  yield `rest ${seen}`;
  if (s[event] === seen) { s.asleep[me] = event; yield "asleep"; }
  yield* take(s, me);
  if (flaw !== "no waiting") s[waiting]--;
}
function* tellOne(s: Shared, event: "taken" | "sent", waiting: "senders" | "receivers", flaw: Flaw): Step {
  if (s[waiting] === 0 || flaw === "no tell") return;
  if (flaw !== "no count") s[event]++;
  yield "tell";
  wake(s, event, false);
}
function* operation(s: Shared, me: number, kind: Kind, name: string, flaw: Flaw): Step {
  yield* take(s, me);
  if (kind === "lock") {
    s.inside++;
    yield "inside";
    if (s.inside !== 1) s.wrong = "two threads have the lock";
    s.inside--;
  } else if (kind === "close") {
    s.closed = true;
    for (const event of ["taken", "sent"] as const) { s[event]++; yield "tell all"; wake(s, event, flaw !== "one at close"); }
  } else if (kind.startsWith("send")) {
    let late = false;
    while (!s.closed && s.items.length >= capacity && !late) {
      if (kind === "sendWithin") late = yield* restUntil(s, me, "taken", "senders", flaw);
      else yield* rest(s, me, "taken", "senders", flaw);
    }
    // As in pushPack: who is late looks at the channel once more before it gives up.
    if (!s.closed && s.items.length < capacity) { s.items.push(name); s.put.push(name); yield* tellOne(s, "sent", "receivers", flaw); }
  } else {
    while (true) {
      const item = s.items.shift();
      if (item !== undefined) { s.got.push(item); yield* tellOne(s, "taken", "senders", flaw); break; }
      if (s.closed) break;
      if (kind === "receiveWithin") { if (yield* restUntil(s, me, "sent", "receivers", flaw)) { const last = s.items.shift(); if (last !== undefined) { s.got.push(last); yield* tellOne(s, "taken", "senders", flaw); } break; } }
      else yield* rest(s, me, "sent", "receivers", flaw);
    }
  }
  yield* leave(s, me, flaw);
}
// Waits with a time, which can pass at any moment: a thread asleep on "late" wakes by itself. Then it looks again.
function* restUntil(s: Shared, me: number, event: "taken" | "sent", waiting: "senders" | "receivers", flaw: Flaw): Generator<string, boolean, void> {
  s[waiting]++;
  const seen = s[event];
  yield* leave(s, me, flaw);
  yield `rest ${seen}`;
  let passed = false;
  if (s[event] === seen) { s.asleep[me] = event; yield "asleep with a time"; passed = s.asleep[me] !== null; s.asleep[me] = null; }
  yield* take(s, me);
  s[waiting]--;
  return passed;
}

interface Run { shared: Shared; steps: (Step | null)[]; labels: string[] }
function replay(threads: Kind[][], path: number[], flaw: Flaw): Run {
  const shared: Shared = { lock: 0, owner: -1, closed: false, items: [], taken: 0, sent: 0, senders: 0, receivers: 0, asleep: threads.map(() => null), got: [], put: [], inside: 0, wrong: "" };
  const made: Run = { shared, steps: threads.map((kinds, me) => (function* () { let n = 0; for (const kind of kinds) { n++; for (const label of operation(shared, me, kind, `${me}${n}`, flaw)) yield `${n} ${label}`; } })()), labels: threads.map(() => "") };
  for (const me of [...threads.keys(), ...path]) go(made, me);
  return made;
}
function go(run: Run, me: number): void {
  const { value, done } = run.steps[me]!.next();
  run.labels[me] = done ? "end" : (value as string);
  if (done) run.steps[me] = null;
}
const canGo = (run: Run, me: number) => run.steps[me] !== null && (run.shared.asleep[me] === null || run.labels[me]!.endsWith("with a time"));

function explore(threads: Kind[][], flaw: Flaw): { wrong: string | null; states: number } {
  const seen = new Set<string>();
  const left: number[][] = [[]];
  while (left.length > 0) {
    const path = left.pop()!;
    const run = replay(threads, path, flaw);
    const { shared } = run;
    const key = JSON.stringify([shared, run.labels]);
    if (seen.has(key)) continue;
    seen.add(key);
    const found = (text: string) => ({ wrong: `${JSON.stringify(threads)}, order ${path.join("")}: ${text}`, states: seen.size });
    if (shared.wrong) return found(shared.wrong);
    const ready = threads.map((_, me) => me).filter((me) => canGo(run, me));
    if (ready.length > 0) { for (const me of ready) left.push([...path, me]); continue; }
    // Nobody goes on: each one that did not end waits for what did not happen.
    for (const me of threads.keys()) {
      if (run.steps[me] === null) continue;
      const word = shared.asleep[me];
      if (word === "lock" || shared.closed || (word === "sent" ? shared.items.length > 0 : shared.items.length < capacity)) return found(`thread ${me} waits forever for ${word}`);
    }
    if (shared.senders < 0 || shared.receivers < 0) return found("the count of who waits is wrong");
    if ([...shared.got, ...shared.items].join() !== shared.put.join()) return found(`${shared.put} went in, and ${shared.got} came out`);
  }
  return { wrong: null, states: seen.size };
}

// All the ways of giving up to four operations to up to three threads, without those that only change the order of the threads.
function* shares(): Generator<Kind[][]> {
  const kinds: Kind[] = ["lock", "send", "receive", "sendWithin", "receiveWithin", "close"];
  for (const sizes of [[1, 1], [2, 1], [2, 2], [3, 1], [1, 1, 1], [2, 1, 1]]) {
    const total = sizes.reduce((a, b) => a + b);
    const seen = new Set<string>();
    for (let code = 0; code < kinds.length ** total; code++) {
      let rest = code;
      const all = sizes.map((size) => Array.from({ length: size }, () => { const kind = kinds[rest % kinds.length]!; rest = Math.floor(rest / kinds.length); return kind; }));
      const key = all.map((one) => one.join()).sort().join(";");
      if (seen.has(key)) continue;
      seen.add(key);
      yield all;
    }
  }
}

const does = (part: string) => process.argv.includes(part) || !["--model", "--waits", "--real"].some((one) => process.argv.includes(one));
if (does("--model")) {
  let [programs, states] = [0, 0];
  for (const threads of shares()) {
    const { wrong, states: more } = explore(threads, "");
    programs++;
    states += more;
    if (wrong) fail(wrong);
  }
  console.log(`model: ${programs} programs of up to three threads and four operations, ${states} states`);
  for (const flaw of ["no wake", "late look", "no count", "no tell", "one at close", "no waiting"] as const) {
    let noticed = false;
    for (const threads of shares()) if (explore(threads, flaw).wrong) { noticed = true; break; }
    if (!noticed) fail(`the model does not notice: ${flaw}`);
  }
}

const option = (name: string, other: number) => (process.argv.includes(name) ? Number(process.argv[process.argv.indexOf(name) + 1]) : other);
const [seconds, seed, count] = [option("--seconds", 5), option("--seed", 1), option("--count", 9000)];
const run = (file: string, given: string[], env: Record<string, string> = {}) => new Promise<{ exit: number | null; out: string; err: string }>((done) => {
  const wished = Object.entries(env).map(([name, value]) => `${name}=${value}`);
  const [first, ...others] = [...(wine ? [...wine.prefix, ...wished, wine.loader] : []), file, ...given];
  const child = spawn(first!, others, { timeout: (seconds + 120) * 1000, env: { ...process.env, ...env } });
  let [out, err] = ["", ""];
  child.stdout.on("data", (text) => (out += text));
  child.stderr.on("data", (text) => (err += text));
  child.on("close", (exit) => done({ exit, out: out.replaceAll("\r", "").trim(), err: err.trim() }));
});

// ---------------------------------------------------------------- who can wait

const LOCKS = 90; // in each file: the compiler shows a hundred errors
if (does("--waits")) {
  const folder = workFolder("waits");
  let [accepted, refused] = [0, 0];
  const one = async (file: number) => {
    let state = (seed * 1_000_003 + file) | 0;
    const rnd = (n: number): number => {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) % n;
    };
    const size = 60;
    const reaches: number[][] = [];
    const waits: boolean[] = [];
    const ways = (j: number) => [`n += g${j}(c, n);`, `{ const f = () => g${j}(c, 1); n += f(); }`, `n += [n].map((x) => g${j}(c, x))[0];`, `n += apply((x) => g${j}(c, x));`, `n += same<u32>(g${j}(c, 2), c);`,
      `if (n > 5) { const f = (x: u32) => { const h = () => g${j}(c, x); return h(); }; n += f(3); }`, `{ const f = made${j}(c); n += f(1); }`];
    const lines = ['import { Channel, ChannelClosed, Mutex } from "std/thread";', "function apply(f: (x: u32) => u32): u32 { return f(1); }", "function same<T extends Key>(value: T, c: Channel<u32>): T { return value; }",
      "function get<T extends Key>(c: Channel<T>, other: T): T { try { return try c.receive(); } catch (e) { switch (e.kind) { case \"ChannelClosed\": return other; } } }"];
    const stops = ['{ const m = new Mutex<string>("a"); m.lock((ref t) => { t += "b"; }); }', "n += get(c, 1);", "try { try c.send(n); } catch (e) { switch (e.kind) { case \"ChannelClosed\": break; } }"];
    for (let i = 0; i < size; i++) {
      const body: string[] = [];
      reaches.push([]);
      waits.push(rnd(12) === 0);
      for (let k = rnd(3); k > 0; k--) { const j = rnd(size); reaches[i]!.push(j); body.push(ways(j)[rnd(7)]!); }
      if (waits[i]) body.splice(rnd(body.length + 1), 0, stops[rnd(3)]!);
      lines.push(`function g${i}(c: Channel<u32>, start: u32): u32 { let n = start; ${body.join(" ")} return n; }`, `function made${i}(c: Channel<u32>): (x: u32) => u32 { return (x) => g${i}(c, x); }`);
    }
    for (let changed = true; changed; ) {
      changed = false;
      for (let i = 0; i < size; i++) if (!waits[i] && reaches[i]!.some((j) => waits[j])) { waits[i] = true; changed = true; }
    }
    const wanted = new Set<number>();
    const first = lines.length + 1;
    for (let i = 0; i < LOCKS; i++) {
      const used = Array.from({ length: 1 + rnd(2) }, () => rnd(size));
      if (used.some((j) => waits[j])) wanted.add(lines.length + 1);
      lines.push(`function lock${i}(m: Mutex<u32[]>, c: Channel<u32>): void { m.lock((ref all) => { let n: u32 = 1; ${used.map((j) => ways(j)[rnd(7)]!).join(" ")} all.push(n); }); }`);
    }
    lines.push("export function main(): void {}");
    const source = join(folder, `waits${file}.ty`);
    writeFileSync(source, lines.join("\n") + "\n");
    const { err } = await run(compiler, ["check", source]);
    const found = new Map(err.split("\n").filter(Boolean).map((text) => [Number(/\.ty:(\d+):/.exec(text)?.[1]), text]));
    const before = failures;
    for (const [at, text] of found) if (!wanted.has(at) || !text.includes("T0514")) fail(`${source}: ${text}`);
    for (const at of wanted) if (!found.has(at)) fail(`${source}:${at} was accepted`);
    refused += wanted.size;
    accepted += lines.length - first - wanted.size;
    if (failures === before) rmSync(source);
  };
  const files = Array.from({ length: Math.ceil(count / LOCKS) }, (_, i) => i);
  await Promise.all([0, 1, 2, 3].map(async () => { for (let file = files.shift(); file !== undefined && failures < 10; file = files.shift()) await one(file); }));
  if (failures === 0) rmSync(folder, { recursive: true });
  console.log(`waits: ${accepted} functions accepted in lock and ${refused} refused, seed ${seed}`);
}

// ---------------------------------------------------------------- real threads

const program = `import { Atomic, Channel, ChannelClosed, Mutex, Shared, ThreadFailed, TimedOut, scope } from "std/thread";
import { elapsed } from "std/time";

interface Bank { readonly accounts: Map<u32, u64>; names: string[]; moves: u64; }
class Short extends Error { readonly who: string; readonly needed: u64; }

function next(seed: u64): u64 { return wrap<u64>(seed * 6364136223846793005 + 1442695040888963407); }
function fall(seed: u64, n: u64): u64 { return (seed >> 33) % n; }

function newBank(): Mutex<Bank> {
  const all = new Mutex<Bank>({ accounts: new Map(), names: [], moves: 0 });
  all.lock((ref b) => { for (let i: u32 = 0; i < 16; i++) { b.accounts.set(i, 1000); } });
  return all;
}

function move(bank: Mutex<Bank>, from: u32, to: u32, n: u64): void throws Short {
  try bank.lock((ref b) => {
    b.names.push(\`\${from} \${to} \${n}\`);
    if (b.names.length > 50) { b.names = []; }
    const has = b.accounts.get(from) ?? 0;
    if (has < n) { throw new Short({ who: \`\${from}\`, needed: n - has }); }
    b.accounts.set(from, has - n);
    b.accounts.set(to, (b.accounts.get(to) ?? 0) + n);
    b.moves += 1;
  });
}

function round(seed: u64): void throws ThreadFailed | OutOfMemory uses io.out, thread.start {
  const bank = newBank();
  const text = new Mutex<string>("");
  const own = new Mutex<own u64[]>(try alloc<u64>(4));
  const moved = new Atomic<u64>(0);
  const numbers = new Channel<u64>(usize(1 + fall(next(seed), 3)));
  const buffers = new Channel<own u64[]>(2);
  const words = new Channel<string>(1);
  const sent = new Atomic<u64>(0);
  const got = new Atomic<u64>(0);
  const left = new Atomic<u32>(3);
  try scope((ref tasks) => {
    for (let t: u64 = 0; t < 3; t++) {
      const me = t;
      try tasks.spawn(() => { // these send
        let s = next(seed + me);
        for (let i: u32 = 0; i < 300; i++) {
          s = next(s);
          const from = u32(fall(s, 16));
          const n = fall(next(s), 400);
          try { try move(bank, from, u32(fall(next(next(s)), 16)), n); moved.update((x) => x + 1); }
          catch (e) { switch (e.kind) { case "Short": if (e.who !== \`\${from}\` || e.needed > n) { print("another error"); } break; } }
          text.lock((ref t) => { t = t.length > 100 ? "a" : t + "a"; });
          own.lock((all: ref u64[]) => { all[0] += 1; all[3] += 1; });
          try {
            if (fall(s, 4) === 0) {
              try { try numbers.send(s >> 8, { timeout: 1 }); sent.update((x) => wrap<u64>(x + (s >> 8))); } catch (e) { switch (e.kind) { case "TimedOut": break; case "ChannelClosed": throw e; } }
            } else { try numbers.send(s >> 8); sent.update((x) => wrap<u64>(x + (s >> 8))); }
            if (i % 8 === 0) {
              try { const b = try alloc<u64>(3); b[2] = s >> 8; try buffers.send(b); sent.update((x) => wrap<u64>(x + (s >> 8))); } catch (e) { switch (e.kind) { case "OutOfMemory": print("memory"); break; case "ChannelClosed": throw e; } }
              try words.send(\`\${s >> 8}\`);
              sent.update((x) => wrap<u64>(x + (s >> 8)));
            }
          } catch (e) { switch (e.kind) { case "ChannelClosed": print("closed early"); break; } }
        }
        if (left.update((x) => x - 1) === 1) { numbers.close(); buffers.close(); words.close(); }
      });
    }
    for (let t: u64 = 0; t < 2; t++) {
      try tasks.spawn(() => { // and these receive
        let more: boolean = true;
        while (more) {
          try { const n = try numbers.receive({ timeout: 1 }); got.update((x) => wrap<u64>(x + n)); }
          catch (e) { switch (e.kind) { case "ChannelClosed": more = false; break; case "TimedOut": break; } }
          const sum = bank.lock((ref b) => { let all: u64 = 0; for (const [id, n] of b.accounts) { all += n; } return all; });
          if (sum !== 16000) { print(\`the bank has \${sum}\`); }
        }
      });
    }
    try tasks.spawn(() => {
      let more: boolean = true;
      while (more) { try { const b = try buffers.receive(); const n = b[2]; got.update((x) => wrap<u64>(x + n)); } catch (e) { switch (e.kind) { case "ChannelClosed": more = false; break; } } }
    });
    try tasks.spawn(() => {
      let more: boolean = true;
      while (more) { try { const n = parse<u64>(try words.receive()) ?? 0; got.update((x) => wrap<u64>(x + n)); } catch (e) { switch (e.kind) { case "ChannelClosed": more = false; break; } } }
    });
  });
  if (sent.read() !== got.read()) { print("something was lost"); }
  if (bank.lock((ref b) => b.moves) !== moved.read()) { print("a move was lost"); }
  if (own.lock((all: ref u64[]) => all[0] + all[3]) !== 1800) { print("a step was lost"); }
  try scope((ref tasks) => { // the last one that has it lets it go, while nobody received what is there
    const last = new Channel<own u64[]>(8);
    const kept = new Mutex<u64[]>([1, 2, 3]);
    for (let t: u32 = 0; t < 4; t++) {
      try tasks.spawn(() => {
        try { try last.send(try alloc<u64>(8)); } catch (e) { switch (e.kind) { case "OutOfMemory": case "ChannelClosed": print("no"); break; } }
        kept.lock((ref all) => { all.push(4); });
      });
    }
  });
}

export function main(): void uses io.out, thread.start, time.read {
  const start = elapsed();
  let seed: u64 = SEED;
  let rounds: u64 = 0;
  while (rounds === 0 || elapsed() - start < NANOSECONDS) {
    try { try round(seed); } catch (e) { switch (e.kind) { case "ThreadFailed": case "OutOfMemory": print(e.kind); break; } }
    seed = next(seed);
    rounds++;
  }
  print(rounds > 0 ? "done" : "");
}
`;
if (does("--real")) {
  const folder = workFolder("locks");
  await Promise.all([[], ["--debug-alloc"], ["--debug-alloc", "stress"]].map(async (flags, i) => {
    const source = join(folder, `locks${i}.ty`);
    writeFileSync(source, program.replace("SEED", String(seed + i)).replace("NANOSECONDS", String(seconds * 1e9)));
    const made = join(folder, `locks${i}${exe}`);
    const built = await run(compiler, ["build", ...flags.slice(0, 1), source, "-o", made]);
    if (built.exit !== 0) return fail(built.err);
    const { exit, out, err } = await run(made, [], flags.length > 1 ? { TYPES_GC_STRESS: "1" } : {});
    if (exit !== 0 || out !== "done") fail(`${made} ended with ${exit}: ${out.slice(0, 300)} ${err.slice(0, 500)}`);
    else if (flags.length > 0 && !err.includes("live=0 ")) fail(`${made} left memory: ${err}`);
  }));
  if (failures === 0) rmSync(folder, { recursive: true });
  console.log(`real threads: ${seconds} seconds in each of three programs, seed ${seed}`);
}
console.log(`${failures} failures`);
process.exitCode = failures === 0 ? 0 : 1;
