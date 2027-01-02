// Random async tasks, criterion 8 of types-5.md: one stops and another goes on only at an await, each gets the values that it
// should, and a wait without await, other than for a lock, is D0011, which ends only the task where it is. Each program has
// many scopes, and each scope writes what its tasks do, in order. A model that knows what each task has to do reads that.
// The model itself is tried with orders that cannot be.
// Usage: node compiler/test/turns.ts [--count N] [--seed N] [--collect] [--wine]
import { spawn } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { collect, compiler, exe, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({ options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "3000" }, collect: { type: "boolean" }, wine: { type: "boolean" } } });
const folder = workFolder("turns");
const SCOPES = 50; // in each program

// What a task does. Say writes the variable that all of them share; the others can let another task go on, or not.
type Step =
  | { kind: "say"; add: number }
  | { kind: "turn" | "lock" | "common lock" | "held" }
  | { kind: "send"; to: number; value: number }
  | { kind: "receive"; from: number }
  | { kind: "join"; task: number }
  | { kind: "call"; depth: number }
  | { kind: "scope"; count: number };
interface Plan { tasks: Step[][] }
const MAY_TURN = new Set(["turn", "lock", "send", "receive", "join", "call", "scope"]);

function planOf(seed: number): Plan {
  let state = seed | 0;
  const below = (n: number): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
  const count = 3 + below(4); // the last one is the body of the scope, which starts first, and the only one that joins
  const tasks: Step[][] = [];
  const sent = new Map<number, number>(); // through the channel from one task to another, how many
  const joined = new Set<number>();
  const falls = new Set<number>(); // what these send may never come, and nobody can join them
  for (let t = 0; t < count; t++) {
    const steps: Step[] = [{ kind: "say", add: 1 }];
    for (let k = 2 + below(8); k > 0; k--) {
      const what = below(13);
      if (what <= 3) steps.push({ kind: "say", add: below(50) });
      else if (what === 4) steps.push({ kind: "turn" });
      else if (what === 5) steps.push({ kind: "lock" });
      else if (what === 6) steps.push({ kind: "common lock" });
      else if (what === 7 && t + 1 < count) { // always to a later one, and there is room for all: nobody waits for ever
        const to = t + 1 + below(count - t - 1);
        steps.push({ kind: "send", to, value: below(1000) });
        sent.set(t * 10 + to, (sent.get(t * 10 + to) ?? 0) + 1);
      } else if (what === 8 && t > 0) {
        const from = below(t);
        const left = sent.get(from * 10 + t) ?? 0;
        if (left > 0 && !falls.has(from)) { steps.push({ kind: "receive", from }); sent.set(from * 10 + t, left - 1); }
      } else if (what === 9 && t === count - 1) {
        const task = below(t);
        if (!joined.has(task) && !falls.has(task)) { joined.add(task); steps.push({ kind: "join", task }); }
      } else if (what === 10) steps.push({ kind: "call", depth: below(3) });
      else if (what === 11) steps.push({ kind: "scope", count: 1 + below(3) });
      else if (what === 12 && t < count - 1 && below(3) === 0) { steps.push({ kind: "held" }); falls.add(t); }
    }
    steps.push({ kind: "say", add: 1 });
    tasks.push(steps);
  }
  return { tasks };
}

// The function of the scope number n, and the lines where a wait without await is.
function textOf(plan: Plan, n: number): string {
  const lines = [`async function scope${n}(): Promise<void> uses io.out, time.sleep {`, "  const out: string[] = []; let x: u32 = 0; const m = new Mutex<u32[]>([0]); const wait = hidden(); const locks = locked(m);"];
  const channels = new Set<string>();
  for (const [t, steps] of plan.tasks.entries()) for (const step of steps) if (step.kind === "send") channels.add(`${t}_${step.to}`);
  for (const name of channels) lines.push(`  const c${name} = new Channel<u32>(20);`);
  lines.push("  await scope({ containDefects: true }, async (ref tasks) => {");
  for (const [t, steps] of plan.tasks.entries()) {
    const isBody = t === plan.tasks.length - 1;
    if (!isBody) lines.push(`    const t${t} = tasks.spawn(async () => {`);
    for (const [i, step] of steps.entries()) {
      const at = `${t}.${i}`;
      lines.push("      " + (
        step.kind === "say" ? `{ const y = x + ${step.add}; x = y; out.push(\`${at}=\${x}\`); }`
        : step.kind === "turn" ? "await sleep(0);"
        : step.kind === "lock" ? "await m.lock((ref v) => { v[0] += 1; });"
        : step.kind === "common lock" ? "locks();"
        : step.kind === "held" ? "wait();"
        : step.kind === "send" ? `try { try await c${t}_${step.to}.send(${step.value}); } catch (e) { switch (e.kind) { case "ChannelClosed": out.push("closed"); break; } }`
        : step.kind === "receive" ? `try { const got = try await c${step.from}_${t}.receive(); out.push(\`${at}=\${got}\`); } catch (e) { switch (e.kind) { case "ChannelClosed": out.push("closed"); break; } }`
        : step.kind === "join" ? `{ const got = await t${step.task}.join(); out.push(\`${at}=\${got}\`); }`
        : step.kind === "call" ? `{ const got = await deep(${step.depth}, ${i}); out.push(\`${at}=\${got}\`); }`
        : step.kind === "scope" ? `{ const got = await inner(${step.count}); out.push(\`${at}=\${got}\`); }` : ""));
    }
    if (!isBody) lines.push(`      return u32(${t * 7 + 1});`, "    });");
  }
  lines.push("  });", `  const locked = await m.lock((ref v) => v[0]);`, `  print(\`${n}: \${out.join(" ")} | \${locked}\`);`, "}");
  return lines.join("\n");
}

const START = `import { Channel, Mutex, scope } from "std/thread";
import { sleep } from "std/time";
function rest(): void uses time.sleep { sleep(0); }
function hidden(): () => void uses time.sleep { const f: () => void uses time.sleep = rest; return f; }
function locked(m: Mutex<u32[]>): () => void { return () => { m.lock((ref v) => { v[0] += 1; }); }; }
async function deep(n: u32, x: u32): Promise<u32> uses time.sleep { if (n === 0) { await sleep(0); return x; } return 1 + await deep(n - 1, x); }
async function inner(count: u32): Promise<u32> uses time.sleep {
  return await scope(async (ref tasks) => {
    let sum: u32 = 0;
    for (let i: u32 = 0; i < count; i++) { const k = i; tasks.spawn(async () => { await sleep(0); sum += k + 1; }); }
    await sleep(0);
    const last = tasks.spawn(async () => { await sleep(0); return u32(100); });
    const more = await last.join();
    return more + count;
  });
}
`;

// What is wrong with what this scope wrote, or "".
function wrongIn(plan: Plan, written: string): string {
  const [said = "", locks] = written.split(" | ");
  const next = plan.tasks.map(() => 0); // the step where each one is
  const last = (t: number) => { const at = plan.tasks[t]!.findIndex((step) => step.kind === "held"); return at < 0 ? plan.tasks[t]!.length : at; };
  const silent = new Set(["turn", "lock", "common lock", "send", "held"]);
  const sent = new Map<string, number[]>();
  for (const [t, steps] of plan.tasks.entries()) for (const step of steps.slice(0, last(t))) if (step.kind === "send") sent.set(`${t}_${step.to}`, [...(sent.get(`${t}_${step.to}`) ?? []), step.value]);
  let x = 0;
  let running = -1;
  for (const word of said.split(" ").filter(Boolean)) {
    const [, task, step, value] = /^(\d+)\.(\d+)=(\d+)$/.exec(word) ?? [];
    if (task === undefined) return `found ${word}`;
    const [t, i, got] = [Number(task), Number(step), Number(value)];
    const steps = plan.tasks[t]!;
    // The one that ran before has to be at a step where it can stop, and so has this one.
    if (running >= 0 && running !== t) {
      let at = next[running]!;
      while (at < last(running) && silent.has(plan.tasks[running]![at]!.kind) && !MAY_TURN.has(plan.tasks[running]![at]!.kind)) at++;
      if (at < last(running) && !MAY_TURN.has(plan.tasks[running]![at]!.kind)) return `${word} comes before ${running} waits`;
      const from = next[t]!;
      if (from > 0 && !steps.slice(from, i + 1).some((one) => MAY_TURN.has(one.kind))) return `${word} goes on without having waited`;
    }
    for (let k = next[t]!; k < i; k++) if (!silent.has(steps[k]!.kind)) return `${word} comes without ${t}.${k}`;
    if (i < next[t]! || i >= last(t)) return `${word} comes again, or after the end`;
    next[t] = i + 1;
    running = t;
    const one = steps[i]!;
    const wanted = one.kind === "say" ? (x += one.add)
      : one.kind === "receive" ? sent.get(`${one.from}_${t}`)!.shift()
      : one.kind === "join" ? one.task * 7 + 1
      : one.kind === "call" ? one.depth + i
      : one.kind === "scope" ? 100 + one.count : -1;
    if (one.kind === "join" && next[one.task]! < plan.tasks[one.task]!.length) return `${word} comes before the end of ${one.task}`;
    if (got !== wanted) return `${word} is not ${wanted}`;
  }
  for (const [t, steps] of plan.tasks.entries()) for (let k = next[t]!; k < last(t); k++) if (!silent.has(steps[k]!.kind)) return `${t}.${k} is missing`;
  const all = plan.tasks.flatMap((steps, t) => steps.slice(0, last(t))).filter((step) => step.kind === "lock" || step.kind === "common lock").length;
  return Number(locks) === all ? "" : `${locks} locks, and not ${all}`;
}

const run = (file: string, given: string[]) => new Promise<{ exit: number | null; out: string; err: string }>((done) => {
  const [first, ...others] = [...(wine ? [...wine.prefix, wine.loader] : []), file, ...given];
  const child = spawn(first!, others, { timeout: 60_000, cwd: folder, env: collect && file !== compiler ? { ...process.env, TYPES_GC_STRESS: "1" } : process.env });
  let [out, err] = ["", ""];
  child.stdout.on("data", (text) => (out += text));
  child.stderr.on("data", (text) => (err += text));
  child.on("close", (exit) => done({ exit, out: out.replaceAll("\r", ""), err: err.replaceAll("\r", "") }));
});

let failures = 0;

// ---------------------------------------------------------------- all the orders of a lock

// A model of lock, lockInTurn, unlock, park, rouseParked, choose and waitAll, one step for each thing that another thread can
// see: two threads, with up to three tasks, each with one or two locks, with await or without. In every order all of them
// end, and two never have the lock. Each part taken away on purpose has to be noticed.
type Flaw = "" | "no rouse" | "one kind" | "late count" | "no look" | "no bell" | "late sleep";
interface Task { thread: number; todo: string; at: string; isParked: boolean } // at: where it goes on
interface Thread { runs: number; at: string; ready: number[]; remote: number[]; asleep: number; rests: "" | "lock" | "loop"; rouses: number }
interface World { lock: number; place: number; count: number; parked: number[]; tasks: Task[]; threads: Thread[]; inside: number }

const copyOf = (w: World): World => ({ ...w, parked: [...w.parked], tasks: w.tasks.map((one) => ({ ...one })), threads: w.threads.map((one) => ({ ...one, ready: [...one.ready], remote: [...one.remote] })) });
function stepsOf(w: World, me: number, flaw: Flaw): World[] {
  const t = w.threads[me]!;
  if (t.rests !== "" || t.at === "end") return [];
  const next = copyOf(w);
  const n = next.threads[me]!;
  const mine = t.runs < 0 ? null : next.tasks[t.runs]!;
  const go = (at: string): World[] => { n.at = at; return [next]; };
  const hold = (): boolean => w.place < 0;
  switch (t.at) {
    case "lock": // the next of what the task does, or its end
      if (mine!.todo === "") { n.runs = -1; return go("choose"); }
      if (w.lock === 0) { next.lock = 1; next.inside++; return go("unlock"); }
      return go("swap");
    case "swap":
      next.lock = 2;
      if (w.lock === 0) { next.inside++; return go("unlock"); }
      return go(mine!.todo[0] === "a" ? "count" : "rest");
    case "rest": // without await, the whole thread
      if (w.lock !== 2) return go("swap");
      n.rests = "lock";
      return go("swap");
    case "count":
      if (flaw !== "late count") next.count++;
      return go("enter");
    case "enter":
      if (!hold()) return [];
      if (w.lock !== 2 && flaw !== "no look") { if (flaw !== "late count") next.count--; return go("swap"); }
      next.parked.push(t.runs);
      mine!.isParked = true;
      if (flaw === "late count") return go("late");
      n.runs = -1;
      return go("choose");
    case "late":
      next.count++;
      n.runs = -1;
      return go("choose");
    case "leave":
      if (!hold()) return [];
      next.count--;
      return go("swap");
    case "unlock":
      next.inside--;
      next.lock = 0;
      mine!.todo = mine!.todo.slice(1);
      return go(w.lock !== 2 ? "lock" : flaw === "one kind" && w.parked.length > 0 ? "rouse" : "wake");
    case "wake": { // one that waits in a thread, any of them
      const asleep = w.threads.flatMap((one, i) => (one.rests === "lock" ? [i] : []));
      if (asleep.length === 0) return go("rouse");
      return asleep.map((i) => { const one = copyOf(w); one.threads[i]!.rests = ""; one.threads[me]!.at = "rouse"; return one; });
    }
    case "rouse": // and the first that waits in turn
      if (w.count === 0 || flaw === "no rouse") return go("lock");
      if (!hold()) return [];
      if (w.parked.length === 0) return go("lock");
      n.rouses = next.parked.shift()!;
      next.tasks[n.rouses]!.isParked = false;
      if (w.tasks[n.rouses]!.thread === me) { n.ready.push(n.rouses); return go("lock"); }
      next.place = me;
      return go("send");
    case "send":
      next.threads[w.tasks[t.rouses]!.thread]!.remote.push(t.rouses);
      return go("bell");
    case "bell": {
      const other = next.threads[w.tasks[t.rouses]!.thread]!;
      const was = other.asleep;
      other.asleep = 0;
      if (was === 1 && other.rests === "loop" && flaw !== "no bell") other.rests = "";
      next.place = -1;
      return go("lock");
    }
    case "choose":
      n.ready.push(...n.remote);
      n.remote = [];
      if (n.ready.length > 0) { n.runs = n.ready.shift()!; return go(next.tasks[n.runs]!.at === "" ? "lock" : "leave"); }
      if (w.tasks.every((one) => one.thread !== me || one.todo === "")) return go("end");
      return go(flaw === "late sleep" ? "look" : "sleep");
    case "sleep":
      n.asleep = 1;
      return go("look");
    case "look":
      if (w.threads[me]!.remote.length > 0) { n.asleep = 0; return go("choose"); }
      return go(flaw === "late sleep" ? "mark" : "fall");
    case "mark":
      n.asleep = 1;
      return go("fall");
    case "fall":
      if (w.threads[me]!.asleep === 1) n.rests = "loop";
      return go("awake");
    case "awake":
      n.asleep = 0;
      return go("choose");
    default:
      throw new Error(t.at);
  }
}

function explore(todo: string[][], flaw: Flaw): { states: number; wrong: string } {
  const tasks = todo.flatMap((list, thread) => list.map((one): Task => ({ thread, todo: one, at: "", isParked: false })));
  const first: World = { lock: 0, place: -1, count: 0, parked: [], tasks, inside: 0, threads: todo.map((_, me) => ({ runs: -1, at: "choose", ready: tasks.flatMap((one, i) => (one.thread === me ? [i] : [])), remote: [], asleep: 0, rests: "", rouses: -1 })) };
  const seen = new Set([JSON.stringify(first)]);
  const left = [first];
  while (left.length > 0) {
    const w = left.pop()!;
    if (w.inside > 1) return { states: seen.size, wrong: "two have the lock" };
    const all = w.threads.flatMap((_, me) => stepsOf(w, me, flaw));
    if (all.length === 0 && w.threads.some((one) => one.at !== "end")) return { states: seen.size, wrong: "nobody goes on" };
    for (const one of all) {
      for (const task of one.tasks) if (task.isParked) task.at = "leave";
      const key = JSON.stringify(one);
      if (!seen.has(key)) { seen.add(key); left.push(one); }
    }
  }
  return { states: seen.size, wrong: "" };
}

{
  const kinds = ["a", "c", "aa", "ac", "ca", "cc"]; // with await, or common
  const shares: string[][][] = [];
  for (const one of kinds) for (const two of kinds) { shares.push([[one], [two]]); for (const three of kinds) shares.push([[one, two], [three]]); }
  let states = 0;
  for (const todo of shares) {
    const result = explore(todo, "");
    states += result.states;
    if (result.wrong !== "") { failures++; console.log(`FAILED: the lock of ${JSON.stringify(todo)}: ${result.wrong}`); }
  }
  console.log(`model of the lock: ${shares.length} ways to share it, ${states} states`);
  for (const flaw of ["no rouse", "one kind", "late count", "no look", "no bell", "late sleep"] as const) {
    if (!shares.some((todo) => explore(todo, flaw).wrong !== "")) { failures++; console.log(`FAILED: the model does not notice: ${flaw}`); }
  }
}

// ---------------------------------------------------------------- random programs

const counts = { scopes: 0, changes: 0, held: 0, tried: 0, noticed: 0 };
async function one(first: number): Promise<void> {
  const name = `p${first}`;
  const fail = (what: string) => { failures++; if (failures <= 5) console.log(`FAILED: ${join(folder, name)}.ty: ${what}`); };
  const plans = Array.from({ length: SCOPES }, (_, k) => planOf(first + k));
  writeFileSync(join(folder, `${name}.ty`), `${START}${plans.map(textOf).join("\n")}\nexport function main(): void uses io.out, time.sleep {\n${plans.map((_, k) => `  scope${k}();`).join("\n")}\n}\n`);
  const file = join(folder, `${name}${exe}`);
  const built = await run(compiler, ["build", `${name}.ty`, "-o", file]);
  if (built.exit !== 0) return fail(built.err.slice(0, 500));
  const ran = await run(file, []);
  if (ran.exit !== 0) return fail(`ended with ${ran.exit}: ${ran.err.slice(-500)}`);
  const lines = ran.out.split("\n").filter(Boolean);
  for (const [k, plan] of plans.entries()) {
    const written = (lines[k] ?? "").replace(/^\d+: /, "");
    const wrong = wrongIn(plan, written);
    if (wrong !== "") return fail(`scope${k}, ${wrong}: ${written}`);
    counts.scopes++;
    const words = written.split(" ");
    counts.changes += words.filter((word, i) => i > 0 && word.split(".")[0] !== words[i - 1]!.split(".")[0]).length;
    const i = 1 + (first + k) % Math.max(1, words.length - 3); // two words in the other order cannot be
    if (words.length > 4 && words[i + 1] !== "|") {
      counts.tried++;
      [words[i], words[i + 1]] = [words[i + 1]!, words[i]!];
      if (wrongIn(plan, words.join(" ")) !== "") counts.noticed++;
    }
  }
  const held = plans.flatMap((plan) => plan.tasks).filter((steps) => steps.some((step) => step.kind === "held")).length;
  const told = ran.err.split("\n").filter((line) => line.startsWith("defect "));
  if (told.length !== held || told.some((line) => !line.includes("D0011 held_thread") || !line.endsWith(".ty:3:41"))) return fail(`${held} waits without await, and told ${told.length}: ${told.find((line) => !line.includes("D0011")) ?? ""}`);
  counts.held += held;
  rmSync(join(folder, `${name}.ty`));
  rmSync(file, { force: true });
}

const firsts = Array.from({ length: Math.ceil(Number(options.count) / SCOPES) }, (_, i) => Math.round(Number(options.seed) * 1_000_000) + i * SCOPES);
await Promise.all([0, 1, 2, 3].map(async () => { for (let next = firsts.shift(); next !== undefined && failures < 5; next = firsts.shift()) await one(next); }));
if (counts.noticed < counts.tried * 0.6) { failures++; console.log("FAILED: the model accepts orders that cannot be"); }
if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${counts.scopes} scopes, ${counts.changes} changes of task, ${counts.held} waits without await, ${counts.noticed} of ${counts.tried} wrong orders noticed, ${failures} failures`);
process.exit(failures > 0 ? 1 : 0);
