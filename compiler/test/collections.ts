// Compares Map and Set with Node's: a million random sequences of operations, also
// during the `for`. They are the same as those of collections.ty, which is the program in Types;
// there the values are sometimes numbers, sometimes a `struct`, sometimes `[u8; 3]`.
// With --collect, there is a collection at each allocation, which erases what nobody reaches.
// Usage: node compiler/test/collections.ts [--wine] [--thousands THOUSANDS] [--seed SEED] [--collect]
import { spawn, spawnSync } from "node:child_process";
import { availableParallelism } from "node:os";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { compiler, exe, wine, workFolder } from "./system.ts";

type State = { seed: number; digest: number };

function next(state: State, below: number): number {
  state.seed = state.seed * 48271 % 2147483647;
  return Math.floor(state.seed / 7) % below;
}

function note(state: State, x: number): void {
  state.digest = (state.digest * 31 + x + 1) % 1000000007;
}

function sequence<K>(state: State, keyOf: (n: number) => K, numberOf: (k: K) => number): void {
  const map = new Map<K, number>();
  const set = new Set<K>();
  const range = 1 + next(state, next(state, 4) === 0 ? 100 : 10);
  const steps = next(state, next(state, 8) === 0 ? 120 : 24);
  for (let i = 0; i < steps; i++) {
    const what = next(state, 24);
    if (what < 22) {
      change(state, map, set, what, range, i, keyOf);
      continue;
    }
    let left = 3 * range;
    if (what === 22) {
      for (const [k, v] of map) {
        note(state, numberOf(k) * 7 + v);
        if (next(state, 3) === 0) change(state, map, set, next(state, 22), range, i, keyOf);
        left--;
        if (left === 0) break;
      }
    } else {
      for (const k of set) {
        note(state, numberOf(k));
        change(state, map, set, next(state, 22), range, i, keyOf);
        for (const other of set) note(state, numberOf(other));
        left--;
        if (left === 0) break;
      }
    }
  }
  for (const k of [...map.keys()]) note(state, numberOf(k));
  for (const v of [...map.values()]) note(state, v);
  for (const k of [...set.values()]) note(state, numberOf(k));
  note(state, map.size * 1000 + set.size);
}

function change<K>(state: State, map: Map<K, number>, set: Set<K>, what: number, range: number, i: number, keyOf: (n: number) => K): void {
  const k = keyOf(next(state, range));
  if (what < 7) map.set(k, i);
  else if (what < 11) note(state, map.delete(k) ? 1 : 0);
  else if (what < 13) note(state, map.get(k) ?? 1000);
  else if (what === 13) note(state, map.has(k) ? 1 : 0);
  else if (what < 18) set.add(k);
  else if (what < 21) note(state, set.delete(k) ? 1 : 0);
  else if (next(state, 5) === 0) {
    map.clear();
    set.clear();
  } else note(state, set.has(k) ? 1 : 0);
}

const floatOf = (n: number) => n === 0 ? 0 : n === 1 ? -0 : n === 2 ? NaN : n === 3 ? Infinity : n / 4;
const numberOfFloat = (x: number) => x !== x ? 5 : 1 / x < 0 ? 6 : x > 1e9 ? 7 : x * 4 + 10;

function* digests(seed: number, thousands: number): Generator<number> {
  const state = { seed, digest: 0 };
  for (let batch = 0; batch < thousands; batch++) {
    for (let i = 0; i < 250; i++) {
      sequence(state, (n) => n * 0x100000001, (k) => k % 0x100000000);
      sequence(state, (n) => `chave ${n}`, (k) => k.length * 1000 + k.charCodeAt(k.length - 1));
      sequence(state, floatOf, numberOfFloat);
      sequence(state, (n) => n - 50, (k) => k + 50);
    }
    yield state.digest;
  }
}

const option = (name: string, otherwise: number) => {
  const at = process.argv.indexOf(name);
  return at < 0 ? otherwise : Number(process.argv[at + 1]);
};
const part = option("--part", -1);
const seed = option("--seed", 20261224);
const thousands = option("--thousands", 1000);
const collect = process.argv.includes("--collect");
if (part >= 0) { // one of the processes that share the work
  const wanted = [...digests(seed + part, thousands)];
  const command: string[] = JSON.parse(process.argv[process.argv.indexOf("--command") + 1]!);
  const result = spawnSync(command[0]!, [...command.slice(1), String(seed + part), String(thousands)], { encoding: "utf8", maxBuffer: 1 << 26,
    env: collect && !wine ? { TYPES_GC_STRESS: "1" } : process.env });
  const found = result.stdout.split(/\r?\n/).filter(Boolean).map(Number);
  const wrong = wanted.findIndex((x, i) => x !== found[i]);
  if (result.status !== 0 || wrong >= 0 || found.length !== thousands) {
    console.log(`FALHOU: semente ${seed + part}, milhar ${wrong}, código ${result.status} ${result.stderr}`);
    process.exit(1);
  }
  process.exit(0);
}
const folder = workFolder("collections");
const program = join(folder, `collections${exe}`);
const command = wine ? [...wine.prefix, ...(collect ? ["TYPES_GC_STRESS=1"] : []), wine.loader] : [];
const tool = [...command, compiler, "build", join(import.meta.dirname, "collections.ty"), "-o", program, ...(collect ? ["--debug-alloc"] : [])];
const built = spawnSync(tool[0]!, tool.slice(1), { encoding: "utf8" });
if (built.status !== 0) {
  console.log(built.stderr);
  process.exit(1);
}
const parts = Math.min(availableParallelism(), thousands);
const codes = await Promise.all(Array.from({ length: parts }, (_, i) => new Promise<number>((done) => {
  const size = Math.floor(thousands / parts) + (i < thousands % parts ? 1 : 0);
  spawn(process.execPath, [import.meta.filename, "--part", String(i), "--command", JSON.stringify([...command, program]),
    "--seed", String(seed), "--thousands", String(size), ...(collect ? ["--collect"] : []), ...(wine ? ["--wine"] : [])], { stdio: "inherit" }).on("close", (code) => done(code ?? 1));
})));
rmSync(folder, { recursive: true });
console.log(`${thousands * 1000} sequências, ${codes.filter((code) => code !== 0).length} falhas`);
process.exit(codes.some((code) => code !== 0) ? 1 : 0);
