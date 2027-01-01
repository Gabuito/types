// The model of the rule of `own` in branches, loops and `try`, and of the file that is not closed (T0420): section 6 of types-3.md. Also what is read
// beside a `ref` and the `catch` that undoes, from sections 3 and 8 of types-4.md.
// 1. Draws programs. 2. The model accepts or refuses them, and says where the compiler frees. 3. Runs the accepted ones, in the
// model, through all the short paths and some random ones, with a memory that reports use after free, double
// free, leaks and a lost write without an error. 4. Checks that the compiler accepts and refuses the same ones. 5. Compiles a
// part of the accepted ones, to run for real: at the end, no memory and no file stays open.
// The model was written before the rule in the compiler, from the document, and does not know how the compiler follows it.
// Usage: node compiler/test/own.ts [--wine] [--seed N] [--count N] [--work DIR]
//      node compiler/test/own.ts --broken, to check that the model reports each rule broken on purpose
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, reportsOf, windows, wine, workFolder } from "./system.ts";

const option = (name: string, otherwise: number) => {
  const at = process.argv.indexOf(name);
  return at < 0 ? otherwise : Number(process.argv[at + 1]);
};
const seed = option("--seed", 1);
const count = option("--count", 100_000);
let state = seed >>> 0;
function random(n: number): number {
  state = (state + 0x6d2b79f5) >>> 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
}
const pick = <T>(list: readonly T[]): T => list[random(list.length)]!;

// ---------------------------------------------------------------- programs

// The variables v are own u8[], and the w ones, own FileWriter. The errors are A, B, FileFailed and DivisionByZero.
// E is the parameter of a generic function: the errors of the function that it receives.
const ERRORS = ["A", "B", "FileFailed", "DivisionByZero", "E"];
const FILE = 2;
const DIVISION = 3;
const PASSED = 4;
const isFile = (name: string) => name[0] === "w";

// What a path takes to a point: the variables that the compiler frees in it, and which stay alive.
type Live = Record<string, boolean>;
interface Edge { release: string[]; live: Live; error?: number; pending?: string }
// dead: what comes after the end of the block, which no path reaches.
type Block = Step[] & { release?: string[]; dead?: Step[] };
interface Case { k: number; body: Block }
type Step = { edges?: Record<string, Edge> } & (
  | { t: "use" | "free" | "write" | "declare" | "returnIt" | "eatInCondition"; x: string }
  | { t: "call" | "throw"; k: number }
  | { t: "take" | "argument"; x: string; k: number } // argument: another argument of the same call can throw before it
  // try checked(...), with a division that can fail before the call that receives x, after it or in another argument, and
  // the call, which can also throw.
  | { t: "checked"; x: string; when: "before" | "after" | "argument"; k: number | null }
  | { t: "operator"; x: string; op: string }
  | { t: "choose"; x: string; y: string | null }
  | { t: "return" | "break" | "continue" }
  | { t: "if"; a: Block; b: Block }
  | { t: "switch"; cases: Block[] }
  | { t: "try"; body: Block; cases: Case[] }
  // x lent by ref, and in the other argument a read of it, or what frees it, changes it or lends it again.
  | { t: "beside"; x: string; how: "read" | "eat" | "touch" | "twice" }
  | { t: "undo"; body: Block; handler: Block } // a catch without switch, which ends in throw e
  | { t: "throwAgain" }
  | { t: "loop"; kind: string; condition: Step | null; step: Block; body: Block }
);
interface Program { returnsOwn: boolean; files: boolean; generic?: boolean; body: Block; end?: Edge | null }

function hasBreak(block: Block): boolean {
  return block.some((x) => x.t === "break" || (x.t === "if" && (hasBreak(x.a) || hasBreak(x.b))) || ((x.t === "try" || x.t === "undo") && hasBreak(x.body)));
}
const ends = (block: Block): boolean => block.some(endsAt);
function endsAt(x: Step): boolean {
  switch (x.t) {
    case "break": case "continue": case "throw": case "return": case "returnIt": case "throwAgain": return true;
    case "undo": return ends(x.body);
    case "if": return ends(x.a) && ends(x.b);
    case "loop": return x.kind === "true" && !hasBreak(x.body);
    case "switch": return x.cases.every(ends);
    case "try": return ends(x.body) && x.cases.every((one) => ends(one.body));
    default: return false;
  }
}
// The errors that can leave a block.
function errorsOf(block: Block, found = new Set<number>()): Set<number> {
  for (const x of [...block, ...(block.dead ?? [])]) {
    if (x.t === "call" || x.t === "throw" || x.t === "take" || x.t === "argument") found.add(x.k);
    if (x.t === "write") found.add(FILE);
    if (x.t === "undo") errorsOf(x.body, found); // what the catch throws is what it received
    if (x.t === "checked") { found.add(DIVISION); if (x.k !== null) found.add(x.k); }
    if (x.t === "if") { errorsOf(x.a, found); errorsOf(x.b, found); }
    if (x.t === "switch") for (const one of x.cases) errorsOf(one, found);
    if (x.t === "loop") { errorsOf([...(x.condition ? [x.condition] : []), ...x.step], found); errorsOf(x.body, found); }
    if (x.t === "try") for (const one of x.cases) errorsOf(one.body, found);
  }
  return found;
}

// Where we are: the variables in sight, whether there is a loop around, and whether `break` reaches it.
interface Place { returnsOwn: boolean; files: boolean; generic: boolean; names: string[]; depth: number; inLoop: boolean; breaks: boolean }
let next = 1;
function simple(at: Place, consumes = true): Step {
  const x = pick(at.names);
  const r = random(consumes ? 15 : 4);
  if (r === 14) return isFile(x) ? { t: "write", x } : { t: "beside", x, how: pick(["read", "read", "read", "read", "read", "eat", "touch", "twice"] as const) };
  if (r >= 12) return { t: "checked", x, when: pick(["before", "after", "argument"] as const), k: random(2) ? random(2) : null };
  if (r < 3) return { t: isFile(x) ? "write" : "use", x };
  if (r < 4) return { t: "call", k: random(2) };
  if (r < 8) return isFile(x) && random(3) ? { t: "take", x, k: FILE } : { t: "free", x };
  if (r < 10) return { t: "take", x, k: random(2) };
  if (r < 11) return { t: "argument", x, k: random(2) };
  if (random(2)) return { t: "choose", x, y: random(2) ? pick(at.names.filter((y) => isFile(y) === isFile(x))) : null };
  return { t: "operator", x, op: pick(["&&", "||", "??", "?."]) };
}
function drawBlock(at: Place, most = 4): Block {
  const block: Block = [];
  const names = [...at.names];
  const length = random(most) + (most > 2 ? 1 : 0);
  for (let i = 0; i < length; i++) {
    const x = drawStep({ ...at, names });
    block.push(x);
    if (x.t === "declare") names.push(x.x);
    if (endsAt(x)) {
      if (random(6) === 0) block.dead = [drawDead(at)];
      break;
    }
  }
  return block;
}
// Uses no variables: the document does not say with what state they are checked there.
function drawDead(at: Place): Step {
  const call: Step = { t: "call", k: random(2) };
  const end: Step = pick<Step>([{ t: "throw", k: random(2) }, at.returnsOwn ? { t: "call", k: random(2) } : { t: "return" }, at.inLoop ? { t: "continue" } : call]);
  return pick<Step>([call, { t: "try", body: [call], cases: [{ k: call.k, body: [end] }] }, { t: "loop", kind: "while", condition: null, step: [], body: [call, end] }]);
}
function drawStep(at: Place): Step {
  const r = random(20);
  const inside = { ...at, depth: at.depth - 1 };
  if (at.depth > 0) {
    if (r < 2) return { t: "switch", cases: Array.from({ length: 2 + random(2) }, () => drawBlock({ ...inside, breaks: false }, 3)) };
    if (r < 4) return { t: "if", a: drawBlock(inside), b: random(2) ? drawBlock(inside) : [] };
    if (r < 7) {
      const kind = pick(["while", "true", "for", "of"]);
      const step = kind === "for" && random(2) ? [simple(at, random(4) === 0)].filter((x) => x.t === "use" || x.t === "take") : [];
      const condition: Step | null = kind !== "true" && kind !== "of" && random(5) === 0 ? { t: "eatInCondition", x: pick(at.names) } : null;
      return { t: "loop", kind, condition, step, body: drawBlock({ ...inside, inLoop: true, breaks: true }) };
    }
    if (r < 10 && at.generic && random(2)) {
      const body = drawBlock(inside);
      const last = body.length > 0 && endsAt(body.at(-1)!) ? body.length - 1 : body.length;
      body.splice(random(last + 1), 0, { t: "call", k: PASSED });
      return { t: "undo", body, handler: drawHandler(at) };
    }
    if (r < 10) {
      inside.generic = false; // the error that only the caller knows has no case
      const body = drawBlock(inside);
      if (!errorsOf(body).size) body.unshift({ t: "call", k: random(2) });
      return { t: "try", body, cases: [...errorsOf(body)].sort().map((k) => ({ k, body: drawBlock({ ...inside, breaks: false, generic: at.generic }, 3) })) };
    }
  }
  if (r === 10 && next < 4) return { t: "declare", x: (at.files && random(2) ? "w" : "v") + next++ };
  if (r === 11 && at.inLoop && at.breaks) return { t: "break" };
  if (r === 12 && at.inLoop) return { t: "continue" };
  if (r === 13) return { t: "throw", k: random(2) };
  if (r === 16 && at.generic) return { t: "call", k: PASSED };
  if (r === 14) return at.returnsOwn ? { t: "returnIt", x: pick(at.names.filter((x) => !isFile(x))) } : { t: "return" };
  if (r === 15 && at.returnsOwn) return { t: "return" };
  return simple(at);
}
// What the catch calls and can throw has its own try. Every path ends in throw e.
function drawHandler(at: Place): Block {
  const quiet = (): Step => {
    for (;;) {
      const x = simple(at);
      if (errorsOf([x]).size === 0) return x;
    }
  };
  const some = (): Block => Array.from({ length: random(3) }, quiet);
  const maybeEnd = (): Block => [...some(), ...(random(3) === 0 ? [{ t: "throwAgain" } as const] : [])];
  const block: Block = [];
  for (let n = random(4); n > 0; n--) {
    const kind = random(5);
    if (kind === 0) block.push({ t: "if", a: maybeEnd(), b: random(2) ? some() : [] });
    else if (kind === 1) {
      const body: Block = [{ t: "call", k: random(2) }, simple(at)];
      block.push({ t: "try", body, cases: [...errorsOf(body)].sort().map((k) => ({ k, body: maybeEnd() })) });
    } else block.push(quiet());
  }
  block.push({ t: "throwAgain" });
  return block;
}
function drawProgram(): Program {
  next = 1;
  const generic = random(2) === 1;
  const returnsOwn = random(2) === 1;
  const files = random(3) > 0;
  return { returnsOwn, files, generic, body: drawBlock({ files, generic, names: files ? ["v0", "w0"] : ["v0"], depth: 3, inLoop: false, breaks: false, returnsOwn }, 5) };
}

// ---------------------------------------------------------------- a regra

// The broken rules of --broken. With each one, the run has to find a failure.
const BROKEN = ["sem liberar na junção", "o catch não junta", "a volta do laço não confere", "sem T0420", "um throw apanhado conta como saída", "ao lado de um ref, tudo é aceito", "o catch que desfaz não junta", "throw e não libera"] as const;
let broken: (typeof BROKEN)[number] | "" = "";

class Refused extends Error {}

// Every path that leaves this block is an error that leaves the function. outside: there is no other try around it.
function onlyThrows(block: Block, outside: boolean): boolean {
  const exits = new Set<string>();
  const list = (steps: Block, inTry: boolean) => steps.every((x) => one(x, inTry)); // stops at what does not go on
  const one = (x: Step, inTry: boolean): boolean => {
    if (x.t === "call" || x.t === "throw" || x.t === "take" || x.t === "argument" || x.t === "write" || x.t === "checked") exits.add(outside && !inTry ? "sai" : "é apanhado");
    switch (x.t) {
      case "throw": return false;
      case "throwAgain": exits.add(outside && !inTry ? "sai" : "é apanhado"); return false;
      case "return": case "returnIt": case "break": case "continue": exits.add(x.t); return false;
      case "if": return [list(x.a, inTry), list(x.b, inTry)].some(Boolean);
      case "switch": return x.cases.map((body) => list(body, inTry)).some(Boolean);
      case "try": case "undo": { // what undo catches leaves through the throw at its end
        const before = exits.delete("é apanhado");
        const goes = list(x.body, true);
        const isReached = exits.delete("é apanhado"); // through the cases themselves, which are checked here
        if (before) exits.add("é apanhado");
        // A catch that nothing reaches, like that of a try that starts with an endless loop, does not count.
        return [goes, ...(isReached ? (x.t === "undo" ? [x.handler] : x.cases.map((handler) => handler.body)).map((body) => list(body, inTry)) : [])].some(Boolean);
      }
      case "loop": {
        const before = new Set(exits);
        if (x.condition) one(x.condition, inTry);
        list(x.body, inTry);
        list(x.step, inTry);
        const breaks = exits.has("break");
        for (const exit of ["break", "continue"]) if (!before.has(exit)) exits.delete(exit);
        return x.kind !== "true" || breaks;
      }
      default: return true;
    }
  };
  if (list(block, false)) exits.add("segue");
  return [...exits].every((exit) => exit === "sai");
}

// caught: the errors that the catch around may have received.
interface Around { outside: boolean; caught: number[]; throws: Edge[]; catchNames: string[]; breaks: Edge[]; continues: Edge[]; loopNames: string[] }

// The code of the refusal, or null. Leaves in each step what the compiler frees on each path that leaves it.
function judge(program: Program): string | null {
  let lost = false; // T0420, which only counts if there is no other error
  const closes = (names: string[]) => { lost ||= names.some(isFile); };
  // A path that goes to a point where only these variables exist.
  const leave = (x: Step, key: string, live: Live, names: string[]): Edge => {
    const edge = { release: Object.keys(live).filter((name) => !names.includes(name) && live[name]), live: Object.fromEntries(names.map((name) => [name, live[name]!])) };
    if (!key.startsWith("throw")) closes(edge.release);
    (x.edges ??= {})[key] = edge;
    return edge;
  };
  // Consumed on a path that arrives, consumed on all.
  const join = (edges: Edge[], isCatch = false): Live | null => {
    if (!edges.length) return null;
    const live = { ...edges[0]!.live };
    for (const name in live) {
      if (edges.every((edge) => edge.live[name])) continue;
      live[name] = false;
      for (const edge of edges) {
        if (edge.live[name] && broken !== "sem liberar na junção") {
          edge.release.push(name);
          if (!isCatch) closes([name]);
        }
        edge.live[name] = false;
      }
    }
    return live;
  };
  const consume = (live: Live, name: string, code: string) => {
    if (!live[name]) throw new Refused(code);
    live[name] = false;
  };
  // What comes after a statement that no path leaves is only checked, with the state in which it started.
  const unreached = (block: Block, start: Live) => {
    const live = { ...start };
    for (const x of block) {
      if (x.t === "declare") live[x.x] = true;
      else if ("x" in x && !live[x.x]) throw new Refused("T0411");
      if (x.t === "choose" && x.y !== null && !live[x.y]) throw new Refused("T0411");
      if (x.t === "beside" && x.how !== "read") throw new Refused("T0415");
      if (x.t === "undo") for (const body of [x.body, x.handler]) unreached(body, live);
      if (x.t === "if") for (const body of [x.a, x.b]) unreached(body, live);
      if (x.t === "switch") for (const body of x.cases) unreached(body, live);
      if (x.t === "try") for (const body of [x.body, ...x.cases.map((handler) => handler.body)]) unreached(body, live);
      if (x.t === "loop") for (const body of [x.condition ? [x.condition] : [], x.body, x.step]) unreached(body, live);
    }
  };
  const list = (block: Block, start: Live, at: Around): Live | null => {
    const outer = Object.keys(start);
    let live: Live | null = start;
    for (const [i, x] of block.entries()) {
      const before: Live = live;
      live = one(x, before, at);
      if (!live) {
        unreached(block.slice(i + 1), before);
        return null;
      }
    }
    const last: Live = live;
    block.release = Object.keys(last).filter((name) => !outer.includes(name) && last[name]);
    closes(block.release);
    return Object.fromEntries(outer.map((name) => [name, last[name]!]));
  };
  const throws = (x: Step, live: Live, at: Around, error: number, pending: string | null = null, key = "throw") => {
    const edge = leave(x, key, live, at.catchNames);
    edge.error = error;
    if (pending !== null && isFile(pending)) edge.pending = pending;
    at.throws.push(edge);
  };
  const arrive = (x: Step, key: string, live: Live): Edge => (x.edges ??= {})[key] = { release: [], live };
  const one = (x: Step, before: Live, at: Around): Live | null => {
    const live = { ...before };
    switch (x.t) {
      case "use": case "write":
        if (!live[x.x]) throw new Refused("T0412");
        if (x.t === "write") throws(x, live, at, FILE);
        return live;
      case "call": throws(x, live, at, x.k); return live;
      case "beside":
        if (!live[x.x]) throw new Refused("T0412");
        if (x.how !== "read" && broken !== "ao lado de um ref, tudo é aceito") throw new Refused("T0415");
        if (x.how === "eat") live[x.x] = false;
        return live;
      case "throwAgain":
        for (const k of at.caught) throws(x, live, at, k, null, `throw${k}`);
        if (broken === "throw e não libera") for (const edge of Object.values(x.edges ?? {})) edge.release = [];
        return null;
      case "undo": {
        const inside: Around = { ...at, outside: false, throws: [], catchNames: Object.keys(live) };
        const end = list(x.body, live, inside);
        const start = broken === "o catch que desfaz não junta" ? { ...live } : join(inside.throws, true);
        for (const edge of inside.throws) {
          if ((edge.release.some(isFile) || edge.pending) && edge.error !== FILE) lost ||= !onlyThrows(x.handler, at.outside);
        }
        list(x.handler, start ?? live, { ...at, caught: [...errorsOf(x.body)], ...(start ? {} : { throws: [], continues: [] }) });
        return end ? join([arrive(x, "body", end)]) : null;
      }
      case "free": consume(live, x.x, "T0413"); return live;
      case "take": case "argument": consume(live, x.x, "T0411"); throws(x, live, at, x.k, x.t === "argument" ? x.x : null); return live;
      case "checked":
        if (x.when === "before") throws(x, live, at, DIVISION, null, "throw3");
        consume(live, x.x, "T0411");
        if (x.when === "argument") throws(x, live, at, DIVISION, x.x, "throw3");
        if (x.k !== null) throws(x, live, at, x.k);
        if (x.when === "after") throws(x, live, at, DIVISION, null, "throw3");
        return live;
      case "operator": case "eatInCondition": {
        const no = arrive(x, "no", { ...live });
        consume(live, x.x, "T0411");
        return join([no, arrive(x, "yes", live)]);
      }
      case "choose": {
        const other = { ...live };
        consume(live, x.x, "T0411");
        if (x.y !== null) consume(other, x.y, "T0411");
        return join([arrive(x, "yes", live), arrive(x, "no", other)]);
      }
      case "declare": live[x.x] = true; return live;
      case "throw": throws(x, live, at, x.k); return null;
      case "return": leave(x, "return", live, []); return null;
      case "returnIt": consume(live, x.x, "T0411"); leave(x, "return", live, []); return null;
      case "break": at.breaks.push(leave(x, "break", live, at.loopNames)); return null;
      case "continue": at.continues.push(leave(x, "continue", live, at.loopNames)); return null;
      case "if": case "switch": {
        const edges: Edge[] = [];
        for (const [i, body] of (x.t === "if" ? [x.a, x.b] : x.cases).entries()) {
          const end = list(body, live, at);
          if (end) edges.push(arrive(x, `${i}`, end));
        }
        return join(edges);
      }
      case "try": {
        const inside: Around = { ...at, outside: false, throws: [], catchNames: Object.keys(live) };
        const edges: Edge[] = [];
        const end = list(x.body, live, inside);
        if (end) edges.push(arrive(x, "body", end));
        const start = broken === "o catch não junta" ? { ...live } : join(inside.throws, true);
        for (const edge of inside.throws) {
          if ((edge.release.some(isFile) || edge.pending) && edge.error !== FILE) {
            const handler = x.cases.find((one) => one.k === edge.error)!;
            lost ||= !onlyThrows(handler.body, at.outside || broken === "um throw apanhado conta como saída");
          }
        }
        for (const [i, handler] of x.cases.entries()) {
          // A catch that nothing reaches is checked, but does not count for the rest.
          const end = list(handler.body, start ?? live, start ? at : { ...at, throws: [], continues: [] });
          if (start && end) edges.push(arrive(x, `case ${i}`, end));
        }
        return join(edges);
      }
      case "loop": {
        const inside: Around = { ...at, breaks: [], continues: [], loopNames: Object.keys(live) };
        let start = live;
        if (x.condition) {
          start = one(x.condition, live, inside)!;
          inside.breaks.push(arrive(x, "end", { ...start }));
        } else if (x.kind !== "true") {
          inside.breaks.push(arrive(x, "end", { ...live }));
        }
        const end = list(x.body, { ...start }, inside);
        if (end) inside.continues.push(arrive(x, "bottom", end));
        const bottom = join(inside.continues);
        // A step that nothing reaches is checked, but does not count for the rest.
        const again = bottom ? list(x.step, bottom, inside) : list(x.step, live, { ...inside, throws: [] });
        if (bottom && again && broken !== "a volta do laço não confere" && Object.keys(live).some((name) => live[name] && !again[name])) throw new Refused("T0414");
        // With a written break, the loop ends, even if no path reaches it.
        return join(inside.breaks) ?? (hasBreak(x.body) ? { ...live } : null);
      }
    }
  };
  try {
    const end = list(program.body, program.files ? { v0: true, w0: true } : { v0: true }, { outside: true, caught: [], throws: [], catchNames: [], breaks: [], continues: [], loopNames: [] });
    program.end = end ? { release: Object.keys(end).filter((name) => end[name]), live: {} } : null;
    if (program.end) closes(program.end.release);
    return lost && broken !== "sem T0420" ? "T0420" : null;
  } catch (e) {
    if (e instanceof Refused) return e.message;
    throw e;
  }
}

// ---------------------------------------------------------------- the run in the model

class Fault extends Error {}
class Jump {
  readonly to: string;
  readonly error: number | undefined;
  constructor(to: string, error?: number) {
    this.to = to;
    this.error = error;
  }
}
// Does not look at what the rule thought of each variable: only the steps and the frees that it placed. Returns whether it
// got tired: it may be a loop that does not end.
function execute(program: Program, choose: () => boolean): boolean {
  const live: boolean[] = [];
  const which: Record<string, number> = {};
  const declare = (name: string) => { which[name] = live.push(true) - 1; };
  let steps = 0;
  const caught: number[] = [];
  let dropped = false; // a file was closed without anyone knowing
  const use = (name: string) => { if (!live[which[name]!]) throw new Fault("uso depois de liberar"); };
  const release = (name: string) => {
    if (!live[which[name]!]) throw new Fault("liberação dupla");
    live[which[name]!] = false;
  };
  const go = (edge: { release?: string[] } | null | undefined, error?: number) => {
    for (const name of edge?.release ?? []) {
      release(name);
      dropped ||= isFile(name) && error !== FILE;
    }
  };
  const fail = (x: Step, error: number, key = "throw"): never => { go(x.edges![key], error); throw new Jump("throw", error); };
  const list = (block: Block) => { block.forEach(one); go(block); };
  const one = (x: Step): void => {
    if (++steps > 200) throw new Jump("cansou");
    switch (x.t) {
      case "use": use(x.x); return;
      case "write": use(x.x); if (choose()) fail(x, FILE); return;
      case "call": if (choose()) fail(x, x.k); return;
      case "beside":
        if (x.how === "eat") release(x.x);
        use(x.x);
        return;
      case "throwAgain": return fail(x, caught.at(-1)!, `throw${caught.at(-1)}`);
      case "undo":
        try {
          list(x.body);
        } catch (jump) {
          if (!(jump instanceof Jump) || jump.to !== "throw") throw jump;
          caught.push(jump.error!);
          try {
            list(x.handler);
          } finally {
            caught.pop();
          }
          throw new Fault("o catch que desfaz terminou sem lançar");
        }
        go(x.edges?.body);
        return;
      case "free": release(x.x); return;
      case "take": release(x.x); if (choose()) fail(x, x.k); return; // freed by whoever received it
      case "argument":
        use(x.x);
        if (choose()) { // freed by whoever was building the call
          release(x.x);
          dropped ||= isFile(x.x);
          fail(x, x.k);
        }
        release(x.x);
        return;
      case "checked":
        if (x.when === "before" && choose()) fail(x, DIVISION, "throw3");
        use(x.x);
        if (x.when === "argument" && choose()) { // freed by whoever was building the call
          release(x.x);
          dropped ||= isFile(x.x);
          fail(x, DIVISION, "throw3");
        }
        release(x.x);
        if (x.k !== null && choose()) fail(x, x.k);
        if (x.when === "after" && choose()) fail(x, DIVISION, "throw3");
        return;
      case "operator": case "eatInCondition": case "choose": {
        const yes = choose();
        if (yes) release(x.x);
        else if (x.t === "choose" && x.y !== null) release(x.y);
        go(x.edges![yes ? "yes" : "no"]);
        return;
      }
      case "declare": declare(x.x); return;
      case "throw": return fail(x, x.k);
      case "returnIt": release(x.x); // passes to the caller
      case "return": go(x.edges!.return); throw new Jump("return");
      case "break": case "continue": go(x.edges![x.t]); throw new Jump(x.t);
      case "if": case "switch": {
        const blocks = x.t === "if" ? [x.a, x.b] : x.cases;
        let i = 0;
        while (i < blocks.length - 1 && !choose()) i++;
        list(blocks[i]!);
        go(x.edges?.[i]);
        return;
      }
      case "try":
        try {
          list(x.body);
        } catch (jump) {
          if (!(jump instanceof Jump) || jump.to !== "throw") throw jump;
          const i = x.cases.findIndex((handler) => handler.k === jump.error);
          list(x.cases[i]!.body);
          go(x.edges?.[`case ${i}`]);
          return;
        }
        go(x.edges?.body);
        return;
      case "loop":
        while (true) {
          if (++steps > 200) throw new Jump("cansou");
          if (x.condition) { // coin() && eat(x): goes on if both are true
            const yes = choose();
            if (yes) release((x.condition as { x: string }).x);
            go(x.condition.edges![yes ? "yes" : "no"]);
            if (!yes || !choose()) {
              go(x.edges!.end);
              return;
            }
          } else if (x.kind !== "true" && !choose()) {
            go(x.edges!.end);
            return;
          }
          try {
            list(x.body);
            go(x.edges?.bottom);
          } catch (jump) {
            if (!(jump instanceof Jump) || (jump.to !== "break" && jump.to !== "continue")) throw jump;
            if (jump.to === "break") return;
          }
          list(x.step);
        }
    }
  };
  let failed = false;
  if (program.files) declare("w0");
  declare("v0");
  try {
    list(program.body);
    go(program.end);
  } catch (jump) {
    if (!(jump instanceof Jump)) throw jump;
    if (jump.to === "cansou") return true;
    failed = jump.to === "throw";
  }
  if (dropped && !failed) throw new Fault("gravação perdida");
  if (live.some(Boolean)) throw new Fault("vazamento");
  return false;
}
// All the paths of up to 10 decisions, and 30 random ones.
let paths = 0;
function explore(program: Program): boolean {
  let endless = false;
  for (let start: boolean[] = []; ;) {
    const taken: boolean[] = [];
    endless = execute(program, () => {
      const way = start[taken.length] ?? false;
      taken.push(way);
      return way;
    }) || endless;
    paths++;
    let last = Math.min(taken.length, 10) - 1;
    while (last >= 0 && taken[last]) last--;
    if (last < 0) break;
    start = [...taken.slice(0, last), true];
  }
  for (let i = 0; i < 30; i++, paths++) endless = execute(program, () => random(2) === 1) || endless;
  return endless;
}

// ---------------------------------------------------------------- the text

const thrown = (body: Block) => {
  const names = [...errorsOf(body)].sort().map((k) => ERRORS[k]!);
  return names.length ? ` throws ${names.join(" | ")}` : "";
};
function functionText(program: Program, name: string): string {
  const kind = (x: string) => isFile(x) ? "File" : "";
  const eat = (x: string) => `eat${kind(x)}(${x})`;
  const list = (block: Block): string => [...block, ...(block.dead ?? [])].map(one).join(" ");
  // The last group only ends the `switch`: half of them go without `break`.
  const closed = (block: Block, i: number, all: unknown[]) => `${list(block)}${ends(block) || (i === all.length - 1 && list(block).length % 2 === 1) ? "" : " break;"}`;
  const one = (x: Step): string => {
    switch (x.t) {
      case "use": return `${x.x}[0] = 1;`;
      case "call": return x.k === PASSED ? "try work(1);" : `try call${x.k}();`;
      case "beside": return x.how === "twice" ? `pair(ref ${x.x}, ref ${x.x});` : `look(ref ${x.x}, ${x.how === "read" ? pick([`${x.x}.length`, `usize(${x.x}[0])`, `sizeOf(${x.x})`]) : x.how === "eat" ? `eatSize(${x.x})` : `touch(ref ${x.x})`});`;
      case "undo": return `try { ${list(x.body)} } catch (u) { ${list(x.handler)} }`;
      case "throwAgain": return "throw u;";
      case "free": return `free(${x.x});`;
      case "write": return `try ${x.x}.write("x");`;
      case "take": return x.k === FILE ? `try closeFile(${x.x});` : `try take${x.k}${kind(x.x)}(${x.x});`;
      case "argument": return `both${kind(x.x)}(${x.x}, try number${x.k}());`;
      case "checked": {
        const call = (n: string) => `${x.k === null ? "" : "try "}last${x.k ?? ""}${kind(x.x)}(${x.x}, ${n})`;
        const divide = "u8(1) / divisor()";
        return `if (try checked(${x.when === "before" ? `(${divide}) | ${call("1")}` : x.when === "after" ? `${call("1")} | (${divide})` : call(divide)}) === 9) { }`;
      }
      case "operator": return x.op === "??" ? `if (maybe() ?? ${eat(x.x)}) { }` : x.op === "?." ? `if (box()?.pass(${eat(x.x)}) ?? false) { }` : `if (coin() ${x.op} ${eat(x.x)}) { }`;
      case "choose": return `if (coin() ? ${eat(x.x)} : ${x.y === null ? "coin()" : eat(x.y)}) { }`;
      case "switch": return `switch (key${x.cases.length}()) { ${x.cases.map((body, i, all) => `case "${"abc"[i]}": ${closed(body, i, all)}`).join(" ")} }`;
      case "declare": return `const ${x.x} = make${kind(x.x)}();`;
      case "throw": return `throw new ${ERRORS[x.k]}();`;
      case "return": return program.returnsOwn ? "return make();" : "return;";
      case "returnIt": return `return ${x.x};`;
      case "break": case "continue": return `${x.t};`;
      case "if": return `if (coin()) { ${list(x.a)} }${x.b.length ? ` else { ${list(x.b)} }` : ""}`;
      case "try": return `try { ${list(x.body)} } catch (e) { switch (e.kind) { ${x.cases.map((handler, i, all) => `case "${ERRORS[handler.k]}": ${closed(handler.body, i, all)}`).join(" ")} } }`;
      case "eatInCondition": return `coin() && ${eat(x.x)}`;
      case "loop": {
        const condition = x.condition ? one(x.condition) : x.kind === "true" ? "true" : "coin()";
        if (x.kind === "of") return `for (const one of numbers()) { ${list(x.body)} }`;
        if (x.kind !== "for") return `while (${condition}) { ${list(x.body)} }`;
        const step = x.step[0];
        const value = step?.t === "take" ? step.k === FILE ? `try costClose(${step.x})` : `try cost${step.k}${kind(step.x)}(${step.x})` : step?.t === "use" ? `u32(${step.x}[0])` : "1";
        return `for (let i: u32 = 0; ${condition}; i = ${value}) { ${list(x.body)} }`;
      }
    }
  };
  return `function ${name}${program.generic ? "<E extends Error, F extends Effect>" : ""}(v0: own u8[]${program.files ? ", w0: own FileWriter" : ""}${program.generic ? ", work: (n: u32) => void throws E uses F" : ""}): ${program.returnsOwn ? "own u8[]" : "void"}${thrown(program.body)} { ${list(program.body)}${program.returnsOwn && !ends(program.body) ? " return make();" : ""} }`;
}
// Each question is a byte of the input: whoever tests chooses the path.
const last = (kind: string, type: string) => [null, 0, 1].map((k) => `
function last${k ?? ""}${kind}(x: own ${type}, n: u8): u8${k === null ? "" : ` throws ${ERRORS[k]}`} { free(x); ${k === null ? "" : `if (coin()) { throw new ${ERRORS[k]}(); } `}return n; }`).join("");
const both = (kind: string, type: string, use: string, end: string) => [0, 1].map((k) => `
function take${k}${kind}(x: own ${type}): void throws ${ERRORS[k]} { ${use}if (coin()) { throw new ${ERRORS[k]}(); } ${end}}
function cost${k}${kind}(x: own ${type}): u32 throws ${ERRORS[k]} { ${use}if (coin()) { throw new ${ERRORS[k]}(); } ${end}return 1; }`).join("");
const HEAD = `import { closeFile, createFile, FileFailed, FileWriter, readDirectory } from "std/fs";
class A extends Error { }
class B extends Error { }
type Key2 = "a" | "b";
type Key3 = "a" | "b" | "c";
interface Box { pass: (x: boolean) => boolean; }
function look(a: ref u8[], n: usize): void { a[0] = u8(n & 1); }
function pair(a: ref u8[], b: ref u8[]): void { a[0] = b[0]; }
function touch(a: ref u8[]): usize { a[0] = 2; return 1; }
function sizeOf(a: ref readonly u8[]): usize { return a.length; }
function eatSize(x: own u8[]): usize { free(x); return 1; }
function coin(): boolean { const b = make(); try { return try readInputPart(ref b) === 0 ? b[7] === 0 : b[0] === 49; } catch (e) { switch (e.kind) { case "ReadFailed": return false; } } }
function maybe(): boolean | null { return coin() ? null : coin(); }
function box(): Box | null { return coin() ? null : { pass: (x) => x }; }
function key2(): Key2 { return coin() ? "a" : "b"; }
function key3(): Key3 { return coin() ? "a" : coin() ? "b" : "c"; }
function numbers(): u32[] { return [1, 2]; }
function make(): own u8[] { try { return try alloc<u8>(1); } catch (e) { switch (e.kind) { case "OutOfMemory": return make(); } } }
function makeFile(): own FileWriter { try { return try createFile("${windows ? "NUL" : "/dev/null"}"); } catch (e) { switch (e.kind) { case "FileFailed": return makeFile(); } } }
function call0(): void throws A { if (coin()) { throw new A(); } }
function call1(): void throws B { if (coin()) { throw new B(); } }
function number0(): u8 throws A { if (coin()) { throw new A(); } return 1; }
function number1(): u8 throws B { if (coin()) { throw new B(); } return 1; }
function both(x: own u8[], n: u8): void { x[0] = n; }
function bothFile(x: own FileWriter, n: u8): void { free(x); }
function eat(x: own u8[]): boolean { x[0] = 3; return coin(); }
function eatFile(x: own FileWriter): boolean { free(x); return coin(); }
function costClose(x: own FileWriter): u32 throws FileFailed { try closeFile(x); return 1; }${last("", "u8[]")}${last("File", "FileWriter")}
function divisor(): u8 { return coin() ? 0 : 1; }${both("", "u8[]", "x[0] = 2; ", "")}${both("File", "FileWriter", "", "free(x); ")}
`;

// ---------------------------------------------------------------- fixed cases: the table of the document and those of the review

const use = (): Step => ({ t: "use", x: "v0" });
const free = (x = "v0"): Step => ({ t: "free", x });
const call = (k = 0): Step => ({ t: "call", k });
const take = (): Step => ({ t: "take", x: "v0", k: 0 });
const argument = (x = "v0"): Step => ({ t: "argument", x, k: 0 });
const checked = (when: "before" | "after" | "argument", x = "v0", k: number | null = null): Step => ({ t: "checked", x, when, k });
const operator = (op: string, x = "v0"): Step => ({ t: "operator", x, op });
const choose = (y: string | null): Step => ({ t: "choose", x: "v0", y });
const write = (): Step => ({ t: "write", x: "w0" });
const close = (): Step => ({ t: "take", x: "w0", k: FILE });
const back = (): Step => ({ t: "return" });
const backIt = (): Step => ({ t: "returnIt", x: "v0" });
const leave = (): Step => ({ t: "break" });
const again = (): Step => ({ t: "continue" });
const raise = (k: number): Step => ({ t: "throw", k });
const when = (a: Block, b: Block = []): Step => ({ t: "if", a, b });
const each = (...cases: Block[]): Step => ({ t: "switch", cases });
const loop = (body: Block, kind = "while", step: Block = [], condition: Step | null = null): Step => ({ t: "loop", kind, condition, step, body });
const attempt = (body: Block, cases: Record<number, Block>): Step => ({ t: "try", body, cases: Object.entries(cases).map(([k, body]) => ({ k: Number(k), body })) });
const dead = (block: Block, step: Step): Block => Object.assign(block, { dead: [step] });
const eaten = (): Step => ({ t: "eatInCondition", x: "v0" });
// Name, code and body, and whether the function returns own u8[].
const beside = (how: "read" | "eat" | "touch" | "twice"): Step => ({ t: "beside", x: "v0", how });
const work = (): Step => ({ t: "call", k: PASSED });
const undo = (body: Block, handler: Block): Step => ({ t: "undo", body, handler: [...handler, { t: "throwAgain" }] });
const FIXED: [string, string | null, Block, boolean?][] = [
  ["try g, free; catch sem uso", null, [attempt([call(), free()], { 0: [] })]],
  ["sai do laço depois de consumir", null, [loop([when([free(), leave()]), use()], "true")]],
  ["N1, try no laço", null, [loop([attempt([use(), when([free(), leave()]), call()], { 0: [back()] })], "true")]],
  ["N1, laço no laço", null, [loop([use(), loop([when([free(), back()]), leave()])], "true")]],
  ["N2, return x no try", null, [attempt([when([backIt()]), call()], { 0: [] }), use(), backIt()], true],
  ["N2, return x no laço", null, [loop([when([backIt()])]), use(), backIt()], true],
  ["N3, free em um case", null, [attempt([when([call()], [call(1)])], { 0: [free(), back()], 1: [use(), back()] }), use()]],
  ["catch lê", "T0412", [attempt([free(), call()], { 0: [use()] })]],
  ["catch libera", "T0413", [attempt([free(), call()], { 0: [free()] })]],
  ["catch lê, falha da própria chamada", "T0412", [attempt([take()], { 0: [use()] })]],
  ["catch lê, falha de outro argumento", "T0412", [attempt([argument()], { 0: [use()] })]],
  ["catch de fora lê", "T0412", [attempt([attempt([free(), call()], { 0: [] }), call()], { 0: [use()] })]],
  ["lê depois do try", "T0412", [attempt([free(), call()], { 0: [] }), use()]],
  ["libera depois do try", "T0413", [attempt([free(), call()], { 0: [] }), free()]],
  ["laço", "T0414", [loop([free()])]],
  ["laço, break em um lado", "T0414", [loop([free(), when([leave()])])]],
  ["continue", "T0414", [loop([when([free(), again()]), leave()])]],
  ["laço de fora", "T0414", [loop([loop([free(), leave()])])]],
  ["um lado consome e o laço repete", "T0414", [loop([when([free()])])]],
  ["continue no catch", "T0414", [loop([attempt([take(), call(), leave()], { 0: [again()] })], "true")]],
  ["passo do for", "T0414", [loop([], "for", [take()])]],
  ["condição do laço", "T0414", [loop([], "while", [], eaten())]],
  ["condição consome, o corpo sai, e lê depois", "T0412", [loop([back()], "while", [], eaten()), use()]],
  ["for of consome e sai", null, [loop([when([free(), leave()])], "of")]],
  ["for of consome e volta", "T0414", [loop([free()], "of")]],
  ["um lado do ?: consome", "T0412", [choose(null), use()]],
  ["os dois lados do ?: consomem", null, [choose("v0")]],
  ["um lado do ?: no laço", "T0414", [loop([choose(null)])]],
  ["lê depois do laço", "T0412", [loop([free(), leave()]), use()]],
  ["switch, um lado consome", "T0412", [each([free()], []), use()]],
  ["switch, todos consomem", null, [each([free()], [free()], [take(), back()])]],
  ["switch, consome e volta ao laço", "T0414", [loop([each([free()], [leave()])], "true")]],
  ["?? consome", "T0412", [operator("??"), use()]],
  ["?. no laço", "T0414", [loop([operator("?.")])]],
  ["arquivo fechado", null, [write(), close()]],
  ["arquivo não fechado", "T0420", [write()]],
  ["arquivo, falta o else", "T0420", [when([close()])]],
  ["arquivo, um case não fecha", "T0420", [each([close()], [])]],
  ["arquivo, o operador", "T0420", [operator("??", "w0")]],
  ["arquivo, sai do laço sem fechar", "T0420", [loop([when([close(), leave()]), leave()], "true")]],
  ["arquivo, o erro sai da função", null, [write(), call(), close()]],
  ["arquivo, FileFailed tratado", null, [attempt([write(), close()], { 2: [] })]],
  ["arquivo, outro erro tratado", "T0420", [attempt([call(), close()], { 0: [], 2: [] })]],
  ["arquivo, outro erro que sai", null, [attempt([call(), close()], { 0: [raise(1)], 2: [] })]],
  ["arquivo, outro erro apanhado de novo", "T0420", [attempt([attempt([call(), close()], { 0: [raise(1)], 2: [] })], { 1: [] })]],
  ["arquivo, o case às vezes volta", "T0420", [attempt([call(), close()], { 0: [when([back()]), raise(1)], 2: [] })]],
  ["arquivo, falha de outro argumento tratada", "T0420", [attempt([argument("w0")], { 0: [] })]],
  ["arquivo, falha de outro argumento que sai", null, [argument("w0")]],
  ["arquivo, o case não tem fim", null, [attempt([call(), close()], { 0: [loop([again()], "true")], 2: [] })]],
  ["arquivo, no case, um catch a que nada chega", null, [attempt([call(), close()], { 0: [attempt([loop([again()], "true"), call()], { 0: [] })], 2: [] })]],
  ["arquivo, no case, um catch a que algo chega", "T0420", [attempt([call(), close()], { 0: [attempt([call()], { 0: [] })], 2: [] })]],
  ["arquivo devolvido em return", "T0420", [when([back()]), close()]],
  ["arquivo declarado no try", "T0420", [close(), attempt([{ t: "declare", x: "w1" }, call(), free("w1")], { 0: [] })]],
  ["arquivo descartado", null, [write(), free("w0")]],
  ["checked falha antes de consumir, e o catch lê", null, [attempt([checked("before"), back()], { 3: [use()] })]],
  ["checked falha depois de consumir, e o catch lê", "T0412", [attempt([checked("after")], { 3: [use()] })]],
  ["checked em outro argumento, e o catch lê", "T0412", [attempt([checked("argument")], { 3: [use()] })]],
  ["checked falha antes, e o laço repete", null, [loop([attempt([checked("before"), back()], { 3: [again()] })], "true")]],
  ["arquivo, checked falha antes de fechar", "T0420", [attempt([checked("before", "w0", 0)], { 0: [], 3: [] })]],
  ["arquivo, checked em outro argumento", "T0420", [attempt([checked("argument", "w0", 0)], { 0: [], 3: [] })]],
  ["arquivo, checked falha antes, e sai", null, [checked("before", "w0", 0)]],
  ["lê ao lado de um ref", null, [beside("read"), use()]],
  ["solta ao lado de um ref", "T0415", [beside("eat")]],
  ["muda ao lado de um ref", "T0415", [beside("touch")]],
  ["empresta duas vezes", "T0415", [beside("twice")]],
  ["o catch que desfaz libera", null, [undo([work(), use()], [free()]), use()]],
  ["o catch que desfaz lê o que o try soltou", "T0412", [undo([free(), work()], [use()])]],
  ["o try solta às vezes, e o catch que desfaz libera", "T0413", [undo([when([free()]), work()], [free()])]],
  ["o try solta às vezes antes do erro", null, [undo([when([free(), back()]), work()], [])]],
  ["um catch que desfaz dentro de outro", null, [undo([undo([work()], [use()]), take()], [])]],
  ["arquivo, o case só sai por um catch que desfaz", null, [attempt([argument("w0"), back()], { 0: [undo([work(), raise(1)], [use()])] })]],
  ["arquivo, o case às vezes não sai pelo catch que desfaz", "T0420", [attempt([argument("w0"), back()], { 0: [undo([work(), back()], [use()])] })]],
  ["arquivo, o catch que desfaz deixa o erro sair", null, [undo([work(), close()], []) ]],
  ["arquivo, um catch a que nada chega volta", null, [attempt([call(), close()], { 0: [loop([when(dead([leave()], attempt([call(1)], { 1: [back()] })), [leave()])], "true"), raise(1)], 2: [] })]],
];

const failures: string[] = [];
const fault = (program: Program): string | null => {
  try {
    explore(program);
    return null;
  } catch (e) {
    if (e instanceof Fault) return e.message;
    throw e;
  }
};

if (process.argv.includes("--broken")) {
  for (const rule of BROKEN) {
    broken = rule;
    let found: string | null = null;
    let drawn = 0;
    for (; found === null && drawn < 20_000; drawn++) { // the fixed cases first
      const fixed = FIXED[drawn];
      const program = fixed ? { returnsOwn: fixed[3] ?? false, files: fixed[0].startsWith("arquivo"), body: fixed[2], generic: true } : drawProgram();
      found = judge(program) === null ? fault(program) : null;
    }
    if (found === null) failures.push(`${rule}: nada foi achado em ${drawn} programas`);
    else console.log(`${rule}: ${found}, no programa ${drawn}`);
  }
  for (const failure of failures) console.log(`FALHOU ${failure}`);
  console.log(`${BROKEN.length} regras estragadas, ${failures.length} falhas`);
  process.exit(failures.length === 0 ? 0 : 1);
}

for (const [name, code, body, returnsOwn = false] of FIXED) {
  const program: Program = { returnsOwn, body, files: name.startsWith("arquivo"), generic: true };
  const found = judge(program) ?? fault(program);
  if (found !== code) failures.push(`caso fixo, ${name}: esperado ${code}, e veio ${found}: ${functionText(program, "f")}`);
}

// ---------------------------------------------------------------- the compiler

const folder = workFolder("own");
const launch = (command: string[], stdin = "", timeoutMs = 60_000) => run(wine ? [...wine.prefix, wine.loader, ...command] : command, stdin, { timeoutMs });
const TOGETHER = 40; // functions in each file: the compiler reports at most 100 errors
// T0411, T0412 and T0413 say how it was consumed before, which the model does not keep.
const alike = (code: string) => code.replace(/T041[123]/, "T0411, T0412 ou T0413");
const codes: Record<string, number> = {};
let ran = 0;

function compare(programs: Program[], wanted: (string | null)[], first: number) {
  const file = join(folder, "check.ty");
  writeFileSync(file, `${HEAD}${programs.map((program, i) => functionText(program, `run${i}`)).join("\n")}\nexport function main(): void { }\n`);
  const lines = HEAD.split("\n").length;
  const { stdout, stderr, exit, failure } = launch([compiler, "check", file, "--json"]);
  // A function can have more than one error, so 40 can go past the limit. Each half is checked whole.
  if (exit === 1 && programs.length > 1 && stdout.includes('"more":')) {
    const half = programs.length >> 1;
    compare(programs.slice(0, half), wanted.slice(0, half), first);
    compare(programs.slice(half), wanted.slice(half), first + half);
    return;
  }
  if ((exit !== 0 && exit !== 1) || stdout.includes('"more":')) {
    failures.push(`programas a partir do ${first}: ${exit ?? failure} ${stderr} ${stdout.slice(-200)}`);
    return;
  }
  const found: string[][] = programs.map(() => []);
  for (const report of reportsOf(stdout)) {
    const line = Number(report.at.split(":").at(-2));
    if (line < lines) failures.push(`erro fora dos programas: ${report.at} ${report.code} ${report.message}`);
    else found[line - lines]!.push(report.code);
  }
  for (const [i, program] of programs.entries()) {
    const code = wanted[i]!;
    // A program with T0420 and another error can have both reported, or only the one that comes first.
    const same = code === null ? found[i]!.length === 0 : found[i]!.some((one) => alike(one) === alike(code)) || (code !== "T0420" && found[i]!.includes("T0420"));
    if (!same) failures.push(`programa ${first + i}: o modelo diz ${code ?? "aceito"}, e o compilador, ${found[i]!.join(", ") || "aceito"}: ${functionText(program, "f")}`);
  }
}

// All in a single program, ten times each, with one random path at a time.
function execution(programs: Program[]) {
  const calls = programs.map((program, i) => {
    const passed = i % 2; // the error that the received function throws
    const errors = [...new Set([...errorsOf(program.body)].map((k) => (k === PASSED ? passed : k)))].sort();
    const call = `run${i}(make()${program.files ? ", makeFile()" : ""}${program.generic ? `, (n) => { try call${passed}(); }` : ""});`;
    const held = program.returnsOwn ? `const r = ${errors.length ? "try " : ""}${call} r[0] = 1;` : `${errors.length ? "try " : ""}${call}`;
    return errors.length ? `try { ${held} } catch (e) { switch (e.kind) { ${errors.map((k) => `case "${ERRORS[k]}": break;`).join(" ")} } }` : `if (true) { ${held} }`;
  });
  const file = join(folder, "run.ty");
  const program = join(folder, `run${exe}`);
  const open = windows ? "" : `const opened = (try readDirectory("/proc/self/fd")).length;`;
  const count = windows ? "" : ` try { ${open} print(opened); } catch (e) { switch (e.kind) { case "FileFailed": break; } }`;
  writeFileSync(file, `${HEAD}${programs.map((program, i) => functionText(program, `run${i}`)).join("\n")}
function all(): void {\n${calls.join("\n")}\n}
export function main(): void uses io.in, io.out, fs.read, fs.write {${count} for (let i: u32 = 0; i < 10; i++) { all(); }${count} print("fim"); }\n`);
  const built = launch([compiler, "build", file, "-o", program, "--debug-alloc"]);
  if (built.exit !== 0) {
    failures.push(`não compilou para rodar: ${built.stderr.slice(0, 500)}`);
    return;
  }
  const input = Array.from({ length: 200_000 }, () => random(2)).join("");
  const result = launch([program], input);
  const lines = result.stdout.split("\n");
  const same = lines.length === (windows ? 2 : 4) && lines.at(-1) === "" && lines.at(-2) === "fim" && (windows || lines[0] === lines[1]);
  if (result.exit !== 0 || !same || !result.stderr.startsWith("alloc live=0 ")) failures.push(`ao rodar: ${result.exit ?? result.failure} ${result.stdout} ${result.stderr}, em ${file}`);
  ran += programs.length;
}

let group: Program[] = [];
let expected: (string | null)[] = [];
let accepted: Program[] = [];
for (let i = 0; i < count && failures.length < 10; i++) {
  const program = drawProgram();
  const code = judge(program);
  codes[code ?? "aceito"] = (codes[code ?? "aceito"] ?? 0) + 1;
  if (code === null) {
    try {
      const endless = explore(program);
      if (!endless && i % 10 === 0) accepted.push(program);
    } catch (e) {
      if (!(e instanceof Fault)) throw e;
      failures.push(`programa ${i}, no modelo: ${e.message}: ${functionText(program, "f")}`);
    }
  }
  group.push(program);
  expected.push(code);
  if (group.length === TOGETHER || i === count - 1) {
    compare(group, expected, i + 1 - group.length);
    [group, expected] = [[], []];
  }
  if (accepted.length === TOGETHER || (i === count - 1 && accepted.length > 0)) {
    execution(accepted);
    accepted = [];
  }
}
if (failures.length === 0) rmSync(folder, { recursive: true, force: true });
for (const failure of failures.slice(0, 10)) console.log(`FALHOU ${failure}`);
console.log(`${FIXED.length} casos fixos e ${count} programas a partir da semente ${seed}: ${JSON.stringify(codes)}; ${paths} caminhos no modelo, ${ran} programas executados de verdade, 10 vezes cada um; ${failures.length} falhas`);
process.exit(failures.length === 0 ? 0 : 1);
