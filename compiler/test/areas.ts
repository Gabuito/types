// Random programs with tasks, `region`, `Shared`, `copy`, `own` and errors, with collections in between. A model of the
// rules says which lines the compiler has to accept and refuse, and what each accepted program writes. The debug build
// also reports, at each collection, a reference that leaves its area.
// Usage: node compiler/test/areas.ts [--seed N] [--count PROGRAMS] [--every HOW MANY PER FILE] [--keep] [--wine]
// [--compiler FILE]
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { join } from "node:path";
import { compiler as built, exe, wine, workFolder } from "./system.ts";

const option = (name: string, other: number) => (process.argv.includes(name) ? Number(process.argv[process.argv.indexOf(name) + 1]) : other);
const [seed, count, every] = [option("--seed", 1), option("--count", 2000), option("--every", 200)];
const compiler = process.argv.includes("--compiler") ? process.argv[process.argv.indexOf("--compiler") + 1]! : built;
const folder = workFolder("areas");

let state = 0;
const rnd = (n: number): number => {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
};
const pick = <T>(list: T[]): T => list[rnd(list.length)]!;

// ---------------------------------------------------------------- what the programs have

interface Item { id: number; o: Item | null; r: Item | null; s: number | null; h: Item | null }
// "mutex" is a Mutex of an object, and "cells" and "cellh" are of a text and of a Shared, each with its value now.
type Kind = "obj" | "view" | "text" | "shared" | "own" | "mutex" | "cells" | "cellh";
type Value = Item | number | null;
interface Name { text: string; kind: Kind; value: Value; place: Place; changes: boolean; gone: boolean }
// A task, a region, the body of a scope or the whole function.
interface Place {
  kind: "main" | "scope" | "spawn" | "region" | "lock";
  outer: Place | null;
  names: Name[];
  at: number; // the line that opens it, which depends on what is inside: what it can throw
  open: (place: Place) => string;
  close: (place: Place) => string[];
  canFail: boolean; // throws ThreadFailed
  canMiss: boolean; // and OutOfMemory
}

const types: Record<Kind, string> = { obj: "Item | null", view: "readonly Item | null", text: "string | null", shared: "Shared<Item> | null", own: "own u8[]", mutex: "Mutex<Item>", cells: "Mutex<string>", cellh: "Mutex<Shared<Item>>" };
const fixed: Kind[] = ["own", "mutex", "cells", "cellh"];
const prelude = `import { Atomic, Channel, InvalidCores, Mutex, region, scope, Shared, Task, ThreadFailed } from "std/thread";
import { collectMemory } from "std/memory";

interface Item { readonly id: u32; o: Item | null; r: readonly Item | null; s: string | null; h: Shared<Item> | null; }
class Lost extends Error { readonly s: string | null; readonly h: Shared<Item> | null; }
function made(id: u32): Item { return { id, o: null, r: null, s: null, h: null }; }
function maybe(id: u32): Item | null { return id === 0 ? null : made(id); }
function orNew(item: readonly Item | null): readonly Item { return item ?? made(1); }
function same(item: Item | null): Item | null { return item; }
function orTwo(item: Item | null): Item { return item ?? made(2); }
function getO(item: Item | null): Item | null { return item === null ? null : item.o; }
function viewO(item: readonly Item | null): readonly Item | null { return item === null ? null : item.o; }
function getR(item: readonly Item | null): readonly Item | null { return item === null ? null : item.r; }
function getS(item: readonly Item | null): string | null { return item === null ? null : item.s; }
function getH(item: readonly Item | null): Shared<Item> | null { return item === null ? null : item.h; }
function viewOf(id: u32): readonly Item | null { return region(() => { const all = made(id); all.o = made(id + 1); all.s = textOf(id); return all; }).read(); }
function kept(h: Shared<Item>): Shared<Item> | null { return h; }
function read(h: Shared<Item> | null): readonly Item | null { return h === null ? null : h.read(); }
function textOf(n: u32): string | null { return \`\${n}0\${n}\`; }
function stamp(ref item: Item | null): string | null { if (item !== null) { item.s = textOf(77); } return textOf(78); }
function orText(s: string | null): string { return s ?? "101"; }
function orShared(h: Shared<Item> | null): Shared<Item> { const one = made(1); return h ?? new Shared(copy one); }
function sent(s: string | null): string | null {
  const c = new Channel<string>(2);
  try { try c.send(orText(s)); try c.send("x"); return try c.receive(); } catch (e) { switch (e.kind) { case "ChannelClosed": return "0"; } }
}
function handed(h: Shared<Item> | null): Shared<Item> | null {
  const c = new Channel<Shared<Item>>(1);
  try { try c.send(orShared(h)); collectMemory(); return try c.receive(); } catch (e) { switch (e.kind) { case "ChannelClosed": return null; } }
}
function no(): boolean { return cells().length === 0; }
function cells(): u32[] { return [1]; }
function textSum(s: string | null): u64 { return s === null ? 5 : (parse<u64>(s) ?? 999_999) % 1_000_003; }
function sumOf(item: readonly Item | null, depth: u32): u64 {
  if (item === null || depth === 0) { return 7; }
  let all: u64 = u64(item.id);
  all = (all * 31 + sumOf(item.o, depth - 1)) % 1_000_003;
  all = (all * 31 + sumOf(item.r, depth - 1)) % 1_000_003;
  all = (all * 31 + textSum(item.s)) % 1_000_003;
  const h = item.h;
  return (all * 31 + (h === null ? 3 : sumOf(h.read(), depth - 1))) % 1_000_003;
}
function add(total: Atomic<u64>, more: u64): void { total.update((n) => (n + more) % 1_000_003); }
`;
const lineCount = prelude.split("\n").length - 1;
const textSum = (s: number | null) => (s === null ? 5 : Number(`${s}0${s}`) % 1_000_003);
const sumOf = (item: Item | null, depth: number): number => {
  if (item === null || depth === 0) return 7;
  let all = item.id;
  all = (all * 31 + sumOf(item.o, depth - 1)) % 1_000_003;
  all = (all * 31 + sumOf(item.r, depth - 1)) % 1_000_003;
  all = (all * 31 + textSum(item.s)) % 1_000_003;
  return (all * 31 + (item.h === null ? 3 : sumOf(item.h, depth - 1))) % 1_000_003;
};
const copyOf = (value: Item | null, seen = new Map<Item, Item>()): Item | null => {
  if (value === null) return null;
  const known = seen.get(value);
  if (known) return known;
  const made: Item = { id: value.id, o: null, r: null, s: value.s, h: value.h };
  seen.set(value, made);
  made.o = copyOf(value.o, seen);
  made.r = copyOf(value.r, seen);
  return made;
};

// What orText, orShared and orNew give.
const orOne = (value: Value, kind: Kind): Value => value ?? (kind === "text" || kind === "cells" ? 1 : { id: 1, o: null, r: null, s: null, h: null });

// ---------------------------------------------------------------- as regras

// The literals between this variable and whoever uses it.
function borders(name: Name, place: Place): string[] {
  const found: string[] = [];
  for (let one: Place | null = place; one !== null && one !== name.place; one = one.outer) if (one.kind === "spawn" || one.kind === "region" || one.kind === "lock") found.push(one.kind);
  return found;
}
function canRead(name: Name, place: Place, copied = false): boolean {
  if (name.gone) return false;
  const between = borders(name, place);
  if (name.kind === "own") return name.place === place; // no literal sees it, except those of canTake
  if (between.length === 0) return true;
  if (between.includes("spawn") && name.changes) return false;
  return (name.kind !== "obj" && name.kind !== "view") || (copied && !between.includes("spawn"));
}
// A task keeps what belongs to whoever opened it, and the body of a scope what is of outside. It can go through several.
const canTake = (name: Name, place: Place | null): boolean => !name.gone && place !== null && (place === name.place || ((place.kind === "spawn" || place.kind === "scope") && canTake(name, place.outer)));
// Who has a Mutex, or is called by who has one, cannot wait.
const isHeld = (place: Place | null): boolean => place !== null && (place.kind === "lock" || isHeld(place.outer));
// Two tasks that use the same Mutex would make the sum depend on who runs first.
const isAlone = (name: Name, place: Place) => !name.gone && !borders(name, place).includes("spawn");
const canChange = (name: Name, place: Place) => !name.gone && borders(name, place).length === 0;

// ---------------------------------------------------------------- the programs

interface Program { lines: string[]; sum: number; refused: { lines: string[]; at: number; waits: boolean } | null; uses: Record<string, number> }

function program(number: number): Program {
  const lines = [`function p${number}(total: Atomic<u64>): void throws ThreadFailed | OutOfMemory uses thread.start, memory.collect {`];
  const uses: Record<string, number> = {};
  let [names, sum, tried, calls] = [0, 0, 0, 0];
  let refused: Program["refused"] = null;
  let place: Place = { kind: "main", outer: null, names: [], at: 0, open: () => lines[0]!.replace(/p\d+/, `r${number}`), close: () => ["}"], canFail: false, canMiss: false };
  const say = (line: string, what: string) => { lines.push(line); uses[what] = (uses[what] ?? 0) + 1; };
  const all = (): Name[] => { const found: Name[] = []; for (let one: Place | null = place; one; one = one.outer) found.push(...one.names); return found; };
  const some = (kind: Kind, ...others: Kind[]): Name | null => {
    // The name of what a task took is, inside it, what belongs to it.
    const left = all().filter((one, _, names) => !one.gone || !names.some((other) => other.text === one.text && !other.gone));
    const found = left.filter((one) => (one.kind === kind || others.includes(one.kind)) && (!one.gone || rnd(12) === 0));
    const here = found.filter((one) => one.place === place);
    return found.length === 0 ? null : here.length > 0 && rnd(3) > 0 ? pick(here) : pick(found);
  };
  // A line that the compiler has to refuse, at the end of what is already there: one stays per program, any of them.
  const refuse = (line: string, waits = false) => {
    if (rnd(++tried) !== 0) return;
    const all = [...lines, line];
    let inner = null as Place | null;
    for (let one: Place | null = place; one; one = one.outer) {
      inner = { ...one, canFail: one.canFail || (inner?.canFail ?? false), canMiss: one.canMiss || (inner?.canMiss ?? false) };
      // A scope cut before its tasks gets one, or its `try` and the `catch` around it would have nothing to do.
      all[one.at] = one.open(inner) + (one.kind === "scope" ? " try tasks.spawn(() => {});" : "");
      all.push(...one.close(inner));
    }
    refused = { lines: all, at: lines.length, waits };
  };
  const declare = (kind: Kind, code: string, value: Value, what: string): Name => {
    const name: Name = { text: `v${++names}`, kind, value, place, changes: !fixed.includes(kind) && rnd(6) === 0, gone: false };
    if (name.changes) say(`let ${name.text}: ${types[kind]} = null; ${name.text} = ${code};`, what);
    else say(fixed.includes(kind) ? `const ${name.text} = ${code};` : `const ${name.text}: ${types[kind]} = ${code};`, what);
    place.names.push(name);
    return name;
  };
  // Declares it if the rules allow, and if they do not, keeps the refused line.
  const attempt = (isRight: boolean, kind: Kind, code: string, value: () => Value, what: string) => {
    if (isRight) declare(kind, code, value(), what);
    else refuse(`const v0: ${types[kind]} = ${code};`);
  };
  const item = (name: Name) => name.value as Item | null;

  const fill = (size: number, depth: number) => {
    for (let i = 0; i < size; i++) step(depth);
    // What is left over counts.
    for (const one of place.names) {
      if (one.gone || rnd(3) === 0) continue;
      if (one.kind === "obj" || one.kind === "view") { say(`add(total, sumOf(${one.text}, 4));`, "sum"); sum += sumOf(item(one), 4); }
      else if (one.kind === "shared") { say(`add(total, sumOf(read(${one.text}), 4));`, "sum"); sum += sumOf(item(one), 4); }
      else if (fixed.slice(1).includes(one.kind)) {
        if (isHeld(place)) continue;
        if (one.kind === "mutex") { say(`add(total, sumOf(${one.text}.lock((ref q) => copy q), 4));`, "sum"); sum += sumOf(item(one), 4); }
        else if (one.kind === "cells") { say(`add(total, textSum(${one.text}.lock((ref q) => q)));`, "sum"); sum += textSum(one.value as number | null); }
        else { say(`add(total, ${one.text}.lock((ref q) => sumOf(read(q), 4)));`, "sum"); sum += sumOf(item(one), 4); }
      }
      else if (one.kind === "text") { say(`add(total, textSum(${one.text}));`, "sum"); sum += textSum(one.value as number | null); }
    }
  };
  const step = (depth: number): void => {
    const [a, b, s, h, v, o] = [some("obj"), some("obj"), some("text"), some("shared"), some("view"), some("own")];
    const x = a?.text, c = rnd(30);
    if (c < 3) { const id = 1 + rnd(50000); declare("obj", `maybe(${id})`, { id, o: null, r: null, s: null, h: null }, "new"); }
    else if (c === 3) { const n = 1 + rnd(99999); declare("text", `textOf(${n})`, n, "text"); }
    else if (c < 8) { // a field changes
      const at = c === 7 && v ? v : a;
      const [field, from] = pick<[keyof Item, Name | null]>([["o", b], ["s", s], ["h", h], ["r", v], ["r", a], ["o", v]]);
      if (!at || !from) return;
      const line = `{ const w = ${at.text}; if (w !== null) { w.${field} = ${from.text}; } }`;
      if (at.kind === "obj" && canRead(at, place) && canRead(from, place) && !(field === "o" && from.kind === "view")) {
        say(line, "set");
        const held = item(at);
        if (held) (held as unknown as Record<string, Value>)[field] = from.value;
      } else refuse(line);
    } else if (c < 11) { // a field is read
      const from = v && rnd(2) ? v : a;
      if (!from) return;
      if (a && rnd(4) === 0) { // two fields at once
        const [one, two] = [`v${++names}`, `v${++names}`];
        const line = `const { o: ${one}, s: ${two} } = orNew(${a.text});`;
        if (!canRead(a, place)) return refuse(line);
        say(line, "fields");
        place.names.push(
          { text: one, kind: "view", value: item(a)?.o ?? null, place, changes: false, gone: false },
          { text: two, kind: "text", value: item(a)?.s ?? null, place, changes: false, gone: false },
        );
        return;
      }
      const field = pick<"o" | "r" | "s" | "h">(["o", "r", "s", "h"]);
      const kind: Kind = field === "s" ? "text" : field === "h" ? "shared" : field === "r" || from.kind === "view" ? "view" : "obj";
      attempt(canRead(from, place), kind, `${kind === "view" && field === "o" ? "view" : "get"}${field.toUpperCase()}(${from.text})`, () => item(from)?.[field] ?? null, "get");
    } else if (c === 11) {
      const from = v && rnd(2) ? v : a;
      if (from) attempt(canRead(from, place, true), "obj", `copy ${from.text}`, () => copyOf(item(from)), "copy");
    } else if (c === 12 && rnd(3) === 0) { // only this reference holds the area
      const id = 1 + rnd(50000), none = { o: null, r: null, s: null, h: null };
      declare("view", `viewOf(${id})`, { ...none, id, o: { ...none, id: id + 1 }, s: id }, "view");
    } else if (c === 12) { if (h) attempt(canRead(h, place), "view", `read(${h.text})`, () => h.value, "read"); }
    else if (c === 13) {
      if (!a) return;
      const isCopied = rnd(4) > 0;
      attempt(isCopied && canRead(a, place), "shared", isCopied ? `kept(new Shared(copy orNew(${x})))` : `kept(new Shared(${x} ?? made(1)))`, () => copyOf(item(a) ?? { id: 1, o: null, r: null, s: null, h: null }), "share");
    } else if (c === 14) { place.canMiss = true; const n = 1 + rnd(40); declare("own", `try alloc<u8>(${n})`, n, "alloc"); }
    else if (c === 15) {
      if (!o) return;
      const line = `add(total, u64(${o.text}.length));`;
      if (!canRead(o, place) && !canTake(o, place)) return refuse(line);
      const [way, inside] = [isHeld(place) ? 3 : rnd(6), `(ref _inner) => { ${line}`];
      if (way === 0) { // through the body of a scope, and back
        o.gone = true;
        sum += o.value as number;
        declare("own", `scope(${inside} return ${o.text}; })`, o.value, "back");
      } else if (way === 1) { // the body never runs
        o.gone = true;
        say(`try { try scope({ cores: [60_000] }, ${inside} }); } catch (e) { switch (e.kind) { case "InvalidCores": break; } }`, "never");
      } else {
        say(line, "use");
        sum += o.value as number;
        if (o.place !== place) taken(o);
        if (way === 2) { say(`free(${o.text});`, "free"); (o.gone ? place.names.at(-1)! : o).gone = true; }
      }
    } else if (c === 16) say("collectMemory();", "collect");
    else if (c === 17) { // a variable, often from outside, changes
      const to = pick([...all().filter((one) => one.changes), null]);
      const other = to && pick([...all().filter((one) => one.changes && one.kind === to.kind && one !== to), null]);
      const from = other ?? (to && some(to.kind));
      if (!to || !from || from === to) return;
      if (from.changes && !(from.text + to.text).includes("q")) { // both change
        const line = `[${to.text}, ${from.text}] = [${from.text}, ${to.text}];`;
        if (!canChange(to, place) || !canChange(from, place) || !canRead(to, place) || !canRead(from, place)) return refuse(line);
        say(line, "exchange");
        [to.value, from.value] = [from.value, to.value];
        return;
      }
      const isHeldBy = to.text.startsWith("q"); // what a Mutex keeps is never null
      const line = `${to.text} = ${isHeldBy ? `${to.kind === "text" ? "orText" : "orShared"}(${from.text})` : from.text};`;
      if (canChange(to, place) && canRead(from, place)) { say(line, "assign"); to.value = isHeldBy ? orOne(from.value, to.kind) : from.value; } else refuse(line);
    } else if (c === 24) { // a Mutex is made
      const way = rnd(5);
      if (way === 0) { const n = 1 + rnd(99999); if (s && canRead(s, place)) declare("cells", `new Mutex<string>(orText(${s.text}))`, orOne(s.value, "text"), "mutex"); else declare("cells", `new Mutex<string>(orText(textOf(${n})))`, n, "mutex"); }
      else if (way === 1) { if (h) attempt(canRead(h, place), "cellh", `new Mutex<Shared<Item>>(orShared(${h.text}))`, () => orOne(h.value, "shared"), "mutex"); }
      else if (way === 2) { // an object written there
        const o = a && canRead(a, place, true) ? a : null;
        if (x) refuse(`const v0 = new Mutex<Item>({ id: 5, o: null, r: ${x}, s: null, h: null });`);
        declare("mutex", `new Mutex<Item>({ id: 5, o: null, r: ${o ? `copy ${o.text}` : "null"}, s: null, h: null })`, { id: 5, o: null, r: o && copyOf(item(o)), s: null, h: null }, "mutex");
      } else if (a) {
        const isCopied = rnd(4) > 0;
        attempt(isCopied && canRead(a, place), "mutex", `new Mutex<Item>(${isCopied ? "copy " : ""}orNew(${x}))`, () => copyOf(item(a) ?? { id: 1, o: null, r: null, s: null, h: null }), "mutex");
      }
    } else if (c === 25) { // through a Channel
      const from = rnd(2) ? s : h;
      if (from && isHeld(place)) { if (canRead(from, place)) refuse(`${from === s ? "sent" : "handed"}(${from.text});`, true); }
      else if (from) attempt(canRead(from, place), from.kind, `${from === s ? "sent" : "handed"}(${from.text})`, () => orOne(from.value, from.kind), "channel");
    } else if (depth < 4 && c > 25) inLock(depth);
    else if (depth < 4) {
      if (isHeld(place) && c < 21) refuse("scope((ref tasks) => {});", true);
      else if (c < 21) inScope(depth);
      else inRegion(depth);
    }
  };
  // What the task took belongs to it until the end, and to nobody else.
  const taken = (one: Name) => { one.gone = true; place.names.push({ ...one, place, gone: false }); };

  const enter = (kind: Place["kind"], open: Place["open"], close: Place["close"]) => {
    place = { kind, outer: place, names: [], at: lines.length, open, close, canFail: false, canMiss: false };
    lines.push("");
  };
  const leave = (...before: string[]) => {
    const inner = place;
    lines.push(...before);
    lines[inner.at] = inner.open(inner);
    place = inner.outer!;
    place.canFail ||= inner.canFail;
    place.canMiss ||= inner.canMiss;
    return inner;
  };
  const rest = (from: Place) => `${from.canFail ? ' case "ThreadFailed": throw e;' : ""}${from.canMiss ? ' case "OutOfMemory": throw e;' : ""}`;
  // The error that leaves another area carries a string and a Shared.
  const lose = () => {
    const [s, h] = [some("text"), some("shared")];
    const [text, shared] = [s && canRead(s, place) ? s : null, h && canRead(h, place) ? h : null];
    say(`if (!no()) { throw new Lost({ s: ${text?.text ?? "null"}, h: ${shared?.text ?? "null"} }); }`, "throw");
    return [text?.value ?? null, shared?.value ?? null] as const;
  };
  const lost = "if (!no()) { throw new Lost({ s: null, h: null }); }";
  const receive = (number: number, [text, shared]: readonly [Value, Value]) => {
    place.names.push({ text: `s${number}`, kind: "text", value: text, place, changes: true, gone: false }, { text: `h${number}`, kind: "shared", value: shared, place, changes: true, gone: false });
  };
  const caught = (number: number, from: Place) => `} catch (e) { switch (e.kind) { case "Lost": s${number} = e.s; h${number} = e.h; break;${rest(from)} } }`;

  const inScope = (depth: number) => {
    if (rnd(4) === 0) { // a task throws, and whoever is outside the scope receives it
      const number = ++calls;
      lines.push(`let s${number}: string | null = null; let h${number}: Shared<Item> | null = null;`, "try {");
      const end = (from: Place) => [`}); ${caught(number, from)}`];
      enter("scope", () => "try scope((ref tasks) => {", end);
      place.canFail = true;
      enter("spawn", () => `const z${number} = try tasks.spawn(() => {`, () => [lost, "});"]);
      fill(1 + rnd(5), depth + 1);
      const thrown = lose();
      leave("});");
      // Whoever waits for it, in another scope too, does not get past that point, not even with a catch around it.
      const after = `add(total, ${1 + rnd(1000)});`;
      const way = rnd(6);
      if (way === 1) lines.push(`z${number}.join();`, after);
      else if (way === 2) lines.push(`scope((ref inner) => { z${number}.join(); ${after} });`, after);
      else if (way === 3) lines.push(`add(total, sumOf(scope((ref inner) => { z${number}.join(); return made(4); }), 2));`);
      else if (way === 4) lines.push("try {", `try scope((ref inner) => { try inner.spawn(() => { collectMemory(); }); z${number}.join(); ${after} });`, after, '} catch (e) { switch (e.kind) { case "ThreadFailed": throw e; } }', after);
      else if (way === 5) lines.push(`scope((ref inner) => scope((ref other) => { z${number}.join(); }));`, after);
      if (way > 0) uses["late"] = (uses["late"] ?? 0) + 1;
      const scope = leave();
      lines.push(...end(scope));
      uses["spawn"] = (uses["spawn"] ?? 0) + 1;
      receive(number, thrown);
      return;
    }
    enter("scope", () => "try scope((ref tasks) => {", () => ["});"]);
    place.canFail = true;
    const waiting: { text: string; kind: Kind; value: Value }[] = [];
    const wait = (one: (typeof waiting)[number]) => { waiting.splice(waiting.indexOf(one), 1); declare(one.kind, rnd(4) ? `${one.text}.join()` : `scope((ref inner) => ${one.text}.join())`, one.value, "join"); };
    for (let left = 1 + rnd(3); left > 0; left--) {
      for (let i = rnd(3); i > 0; i--) step(depth + 1);
      const text = `t${++calls}`;
      if (rnd(4) === 0) refuse(pick(["try tasks.spawn(() => made(3));", "const same = tasks; try same.spawn(() => {});", "try tasks.spawn((): Item => ({ ...copy made(3), o: made(4) }));"]));
      let result: (typeof waiting)[number] | null = null;
      enter("spawn", () => `const ${text} = try tasks.spawn(()${result ? `: ${types[result.kind]}` : ""} => {`, () => ["});"]);
      fill(1 + rnd(5), depth + 1);
      const hidden = pick([...place.outer!.names.filter((one) => one.kind === "own"), null]);
      if (hidden) { say(`{ const ${hidden.text}: u64 = 9; add(total, ${hidden.text}); }`, "hide"); sum += 9; }
      const twice = some("obj");
      if (twice && canRead(twice, place) && rnd(4) === 0) { // two copies of the same thing, and it changes between them
        const x = twice.text;
        refuse(`return { id: 6, o: copy ${x}, r: ${x}, s: null, h: null };`);
        const o = copyOf(item(twice));
        if (item(twice)) item(twice)!.s = 77;
        lines.push(`return { id: 6, o: copy ${x}, s: stamp(ref ${x}), r: copy ${x}, h: null };`);
        result = { text, kind: "obj", value: { id: 6, o, r: copyOf(item(twice)), s: 78, h: null } };
        uses["twice"] = (uses["twice"] ?? 0) + 1;
      }
      const back = result ? null : some("obj", "view", "text", "shared");
      if (back && rnd(4) > 0) {
        const isManaged = back.kind === "obj" || back.kind === "view";
        if (!canRead(back, place)) refuse(`return ${isManaged ? "copy " : ""}${back.text};`);
        else if (isManaged && rnd(5) === 0) refuse(`return ${back.text};`);
        else {
          lines.push(`return ${isManaged ? "copy " : ""}${back.text};`);
          result = { text, kind: isManaged ? "obj" : back.kind, value: isManaged ? copyOf(item(back)) : back.value };
        }
      }
      leave("});");
      uses["spawn"] = (uses["spawn"] ?? 0) + 1;
      if (result) waiting.push(result);
      if (waiting.length > 0 && rnd(2)) wait(pick(waiting));
    }
    while (waiting.length > 0 && rnd(4) > 0) wait(pick(waiting));
    fill(rnd(3), depth + 1);
    leave("});");
  };
  const inLock = (depth: number) => {
    const m = pick([some("mutex"), some("cells", "cellh")]) ?? some("mutex", "cells", "cellh");
    if (!m || !isAlone(m, place)) return;
    const word = rnd(4) ? "lock" : "repair";
    if (isHeld(place)) return refuse(`${m.text}.${word}((ref q) => {});`, true);
    const number = ++calls;
    uses["lock"] = (uses["lock"] ?? 0) + 1;
    const kind: Kind = m.kind === "mutex" ? "obj" : m.kind === "cells" ? "text" : "shared";
    const inside: Name = { text: `q${number}`, kind, value: m.value, place, changes: kind !== "obj", gone: false };
    // A Mutex used in there makes its area be collected at the end, and has to change nothing.
    const asks = rnd(3) === 0 ? pick([m, some("mutex", "cells", "cellh")]) ?? m : null;
    const begin = () => { if (asks) { uses["settle"] = (uses["settle"] ?? 0) + 1; lines.push(`if (${asks.text}.isBroken()) { add(total, 1); }`); } inside.place = place; place.names.push(inside); if (kind === "obj") lines.push(`const q${number}: Item | null = same(p${number});`); };
    const open = `${m.text}.${word}((ref ${kind === "obj" ? "p" : "q"}${number})`;
    if (rnd(4) === 0) { // it throws, and what changed stays
      lines.push(`let s${number}: string | null = null; let h${number}: Shared<Item> | null = null;`, "try {");
      const end = (from: Place) => ["});", caught(number, from)];
      enter("lock", () => `try ${open} => {`, (from) => [lost, ...end(from)]);
      begin();
      fill(1 + rnd(5), depth + 1);
      const thrown = lose();
      lines.push(...end(leave()));
      m.value = inside.value;
      receive(number, thrown);
      return;
    }
    let result: Name | null = null;
    enter("lock", (from) => `${result ? `const t${number} = ` : ""}${rest(from) === "" ? "" : "try "}${open}${result ? `: ${types[result.kind]}` : ""} => {`, () => ["});"]);
    begin();
    fill(1 + rnd(6), depth + 1);
    const back = some("obj", "view", "text", "shared");
    const isManaged = back?.kind === "obj" || back?.kind === "view";
    if (back && !canRead(back, place, isManaged)) refuse(`return ${isManaged ? "copy " : ""}${back.text};`);
    else if (back) {
      if (isManaged) refuse(`return ${back.text};`);
      result = { ...back, kind: isManaged ? "obj" : back.kind, value: isManaged ? copyOf(item(back)) : back.value };
    }
    leave(result ? `return ${isManaged ? "copy " : ""}${back!.text};` : "", "});");
    m.value = inside.value;
    const found = result as Name | null;
    if (found) declare(found.kind, `t${number}`, found.value, "unlock");
  };
  const inRegion = (depth: number) => {
    const number = ++calls;
    uses["region"] = (uses["region"] ?? 0) + 1;
    if (rnd(4) === 0) {
      lines.push(`let s${number}: string | null = null; let h${number}: Shared<Item> | null = null;`, "try {");
      const end = (from: Place) => ["return made(0);", "});", `add(total, sumOf(k${number}.read(), 1));`, caught(number, from)];
      enter("region", () => `const k${number} = try region((): Item => {`, (from) => [lost, ...end(from)]);
      fill(1 + rnd(5), depth + 1);
      const thrown = lose();
      lines.push(...end(leave()));
      receive(number, thrown);
      return;
    }
    enter("region", (from) => `const k${number} = ${rest(from) === "" ? "" : "try "}region((): Item => {`, () => ["return made(0);", "});"]);
    fill(1 + rnd(5), depth + 1);
    const back = some("obj");
    const right = back !== null && canRead(back, place);
    if (back && !right) refuse(`return orTwo(${back.text});`);
    const value = (right ? item(back!) : null) ?? { id: 2, o: null, r: null, s: null, h: null };
    leave(right ? `return orTwo(${back!.text});` : "return made(2);", "});");
    declare("shared", `kept(k${number})`, value, "freeze");
  };
  fill(6 + rnd(10), 0);
  lines.push("}");
  return { lines, sum: sum % 1_000_003, refused, uses };
}

// ---------------------------------------------------------------- conferir

const run = (file: string, given: string[], env: Record<string, string> = {}) => new Promise<{ exit: number | null; stdout: string; stderr: string }>((done) => {
  const wished = Object.entries(env).map(([name, value]) => `${name}=${value}`);
  const [first, ...others] = [...(wine ? [...wine.prefix, ...wished, wine.loader] : []), file, ...given];
  const child = spawn(first!, others, { timeout: 300_000, env: { ...process.env, ...env } });
  let [stdout, stderr] = ["", ""];
  child.stdout.on("data", (text) => (stdout += text));
  child.stderr.on("data", (text) => (stderr += text));
  child.on("close", (exit) => done({ exit, stdout: stdout.replaceAll("\r", ""), stderr: stderr.replaceAll("\r", "") }));
});
const main = (names: string[], effects: string) => `export function main(): void uses io.out, ${effects} {
${names.map((name) => `  { const total = new Atomic<u64>(0); try { try ${name}(total); print(total.read()); } catch (e) { switch (e.kind) { case "ThreadFailed": print("sem thread"); break; case "OutOfMemory": print("sem memória"); break; } } }`).join("\n")}
}
`;
let [failures, refusedLines] = [0, 0];
const seen: Record<string, number> = {};
const fail = (text: string) => { failures++; if (failures <= 10) console.log(`FALHOU: ${text}`); };

async function batch(first: number, size: number): Promise<void> {
  const made = Array.from({ length: size }, (_, i) => { state = (seed * 1_000_003 + first + i) | 0; return program(first + i); });
  for (const one of made) for (const [what, times] of Object.entries(one.uses)) seen[what] = (seen[what] ?? 0) + times;
  const here = join(folder, String(first));
  mkdirSync(here);
  // The refused ones go together. The compiler shows a hundred errors, and here there is one per function.
  // A wait with a lock held is only looked for in a file without other errors, so those go in files of their own.
  const refusals = made.flatMap((one) => (one.refused ? [one.refused] : []));
  const files = [false, true].flatMap((waits) => { const rejected = refusals.filter((one) => one.waits === waits); return Array.from({ length: Math.ceil(rejected.length / 90) }, (_, i) => {
    const wanted = new Map<number, string>();
    let [source, line] = [prelude, lineCount];
    for (const { lines, at } of rejected.slice(i * 90, i * 90 + 90)) {
      wanted.set(line + at + 1, lines[at]!);
      source += lines.join("\n") + "\n";
      line += lines.length;
    }
    refusedLines += wanted.size;
    writeFileSync(join(here, `${waits ? "espera" : "recusado"}${i || ""}.ty`), `${source}export function main(): void {}\n`);
    return { file: join(here, `${waits ? "espera" : "recusado"}${i || ""}.ty`), wanted };
  }); });
  writeFileSync(join(here, "aceito.ty"), prelude + made.map((one) => one.lines.join("\n")).join("\n") + "\n" + main(made.map((_, i) => `p${first + i}`), "thread.start, memory.collect"));
  const checks = async (file: string, wanted: Map<number, string>) => {
    const { stderr } = await run(compiler, ["check", file]);
    const found = new Map(stderr.split("\n").filter(Boolean).map((text) => [Number(/\.ty:(\d+):/.exec(text)?.[1]), text]));
    for (const [at, text] of wanted) if (!found.has(at)) fail(`${file}:${at} foi aceita: ${text}`);
    for (const [at, text] of found) if (!wanted.has(at)) fail(`o modelo aceita: ${text}`);
  };
  const expected = made.map((one) => String(one.sum));
  const runs = async (name: string, flags: string[], env: Record<string, string>) => {
    const program = join(here, `${name}${exe}`);
    const built = await run(compiler, ["build", ...flags, join(here, "aceito.ty"), "-o", program]);
    if (built.exit !== 0) return fail(`o modelo aceita: ${built.stderr.split("\n").slice(0, 3).join(" | ")}`);
    const { exit, stdout, stderr } = await run(program, [], env);
    const found = stdout.trim().split("\n");
    const at = expected.findIndex((sum, i) => found[i] !== sum);
    if (exit !== 0 || at >= 0) fail(`${program} ${JSON.stringify(env)}: saiu com ${exit}, p${first + at} deu ${found[at]} em vez de ${expected[at]}; ${stderr.trim().slice(0, 300)}`);
    else if (flags.length > 0 && !stderr.includes("alloc live=0 ")) fail(`${program}: sobrou memória: ${stderr.trim()}`);
  };
  const before = failures;
  for (const { file, wanted } of files) await checks(file, wanted);
  await runs("rapido", [], {});
  await runs("depurado", ["--debug-alloc"], { TYPES_GC_STRESS: "1" });
  if (failures === before) rmSync(here, { recursive: true });
}

const starts = Array.from({ length: Math.ceil(count / every) }, (_, i) => i * every);
await Promise.all(Array.from({ length: Math.max(1, cpus().length - 1) }, async () => {
  for (let first = starts.shift(); first !== undefined && failures < 10; first = starts.shift()) await batch(first, Math.min(every, count - first));
}));
if (failures === 0 && !process.argv.includes("--keep")) rmSync(folder, { recursive: true });
console.log(`${count} programas aceitos e ${refusedLines} linhas recusadas, semente ${seed}, ${failures} falhas; ${JSON.stringify(seen)}`);
process.exitCode = failures === 0 ? 0 : 1;
