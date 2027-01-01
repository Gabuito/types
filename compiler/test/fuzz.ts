// Differential test: generates valid Types-0 programs at random, computes the result here and
// demands from the compiler the same output, the same exit code, the same defect at the same position and
// the same memory counts.
// Usage: node compiler/test/fuzz.ts [--seed N] [--count N] [--wine] [--keep DIR] [--work DIR]
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, wine, withoutCalls, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" },
    count: { type: "string", default: "500" },
    wine: { type: "boolean", default: false },
    keep: { type: "string" },
    work: { type: "string" },
  },
});

// ------------------------------------------------------------------ types

type Int = "i8" | "i16" | "i32" | "i64" | "u8" | "u16" | "u32" | "u64" | "usize";
type Scalar = Int | "f64" | "boolean";
type Value = bigint | number | boolean;

const ints: Int[] = ["i8", "i16", "i32", "i64", "u8", "u16", "u32", "u64", "usize"];
const scalars: Scalar[] = [...ints, "f64", "boolean"];
const isInt = (type: Scalar): type is Int => type !== "f64" && type !== "boolean";
const signed = (type: Scalar) => type.startsWith("i");
const bits = (type: Scalar) => (type === "usize" || type === "f64" ? 64 : type === "boolean" ? 8 : Number(type.slice(1)));
const low = (type: Int) => (signed(type) ? -(1n << BigInt(bits(type) - 1)) : 0n);
const high = (type: Int) => (1n << BigInt(bits(type) - (signed(type) ? 1 : 0))) - 1n;
const fits = (type: Int, value: bigint) => value >= low(type) && value <= high(type);
const wrap = (type: Int, value: bigint) =>
  signed(type) ? BigInt.asIntN(bits(type), value) : BigInt.asUintN(bits(type), value);

// ------------------------------------------------------------------ program

interface Vector {
  type: Scalar;
  data: Value[];
}
type Mode = "own" | "ref" | "ro";

interface Variable {
  name: string;
  type: Scalar;
  mode: Mode | null; // null for a scalar
  writable: boolean;
  region: number; // loops and try blocks around the declaration
}

type Expr = { type: Scalar; at?: number } & (
  | { k: "literal"; value: Value; text: string }
  | { k: "local"; v: Variable }
  | { k: "binary"; op: string; a: Expr; b: Expr }
  | { k: "logic"; op: "&&" | "||"; a: Expr; b: Expr }
  | { k: "choose"; a: Expr; b: Expr; c: Expr }
  | { k: "unary"; op: "-" | "!" | "~"; a: Expr }
  | { k: "convert"; a: Expr }
  | { k: "wrap"; a: Expr }
  | { k: "index"; v: Variable; a: Expr }
  | { k: "length"; v: Variable }
  | { k: "text"; text: string; a: Expr } // character of a string
  | { k: "call"; f: Func; args: Arg[] }
);
type Arg = Expr | Variable | { text: string } | Create;
type Create = { k: "alloc"; type: Scalar; size: Expr } | { k: "make"; f: Func; args: Arg[] };

type Statement =
  | { k: "declare"; v: Variable; init: Expr; typed: boolean }
  | { k: "create"; v: Variable; init: Create; typed: boolean }
  | { k: "assign"; v: Variable; index: Expr | null; op: string; value: Expr | null; at?: number; bracket?: number }
  | { k: "if"; test: Expr; then: Statement[]; other: Statement[] | null; freeThen: Variable[]; freeOther: Variable[] }
  | { k: "for"; v: Variable; limit: bigint; body: Statement[]; down: boolean }
  | { k: "while"; v: Variable; limit: bigint; body: Statement[] }
  | { k: "block"; body: Statement[] }
  | { k: "try"; body: Statement[]; cases: { names: string[]; body: Statement[]; exit: Statement; free: Variable[] }[]; free: Variable[] }
  | { k: "throw"; name: string }
  | { k: "return"; value: Expr | Variable | Create | null }
  | { k: "jump"; word: "break" | "continue" }
  | { k: "print"; value: Expr | { text: string }; line: boolean }
  | { k: "call"; f: Func; args: Arg[] }
  | { k: "free"; v: Variable };

interface Func {
  name: string;
  params: Variable[];
  result: { type: Scalar; own: boolean } | null;
  body: Statement[];
  throws: Set<string>;
  declare: boolean;
}

// ------------------------------------------------------------------ generation

class Generator {
  state: number;
  functions: Func[] = [];
  names = 0;
  scope: Variable[] = [];
  used = new Set<Variable>(); // own ones already consumed
  banned = new Map<Variable, "all" | "write" | "consume">();
  throws = new Set<string>();
  region = 0;
  loops = 0;
  current: Func | null = null;
  constants: { v: Variable; init: Expr }[] = [];

  constructor(seed: number) {
    this.state = seed * 2654435761 + 12345;
  }
  below(n: number): number {
    // mulberry32
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  }
  chance(percent: number) {
    return this.below(100) < percent;
  }
  pick<T>(list: readonly T[]): T {
    return list[this.below(list.length)]!;
  }
  name(prefix: string) {
    return `${prefix}${this.names++}`;
  }

  // -------- expressions

  readable(v: Variable) {
    return !this.used.has(v) && this.banned.get(v) !== "all";
  }
  visible(test: (v: Variable) => boolean) {
    return this.scope.filter((v) => this.readable(v) && test(v));
  }

  literal(type: Scalar, typed: boolean): Expr {
    if (type === "boolean") {
      const value = this.chance(50);
      return { k: "literal", type, value, text: String(value) };
    }
    if (type === "f64") {
      let value: number;
      const kind = this.below(10);
      if (kind < 5) value = this.below(2000) / 8 - 100;
      else if (kind < 7) value = this.below(1000) - 500;
      else {
        const view = new DataView(new ArrayBuffer(8));
        view.setUint32(0, this.below(0x100000000));
        view.setUint32(4, this.below(0x100000000));
        value = view.getFloat64(0);
        if (!Number.isFinite(value)) value = 5e-324;
      }
      if (Object.is(value, -0)) value = 0;
      let text = String(value).replace("e+", "e");
      if (!typed && !/[.e]/.test(text)) text += ".0";
      if (!typed) return { k: "convert", type, a: { k: "literal", type, value, text } };
      return { k: "literal", type, value, text };
    }
    const kind = this.below(10);
    let value: bigint;
    if (kind < 6) value = BigInt(this.below(12));
    else if (kind < 8) value = BigInt(this.below(120)) * (signed(type) ? (this.chance(50) ? -1n : 1n) : 1n);
    else if (kind < 9) value = this.chance(50) ? high(type) - BigInt(this.below(3)) : low(type) + BigInt(this.below(3));
    else value = wrap(type, (BigInt(this.below(0x100000000)) << 32n) | BigInt(this.below(0x100000000)));
    const magnitude = value < 0n ? -value : value;
    let digits = this.chance(20) ? `0x${magnitude.toString(16)}` : String(magnitude);
    if (this.chance(10) && digits.length > 3 && !digits.startsWith("0x")) digits = `${digits.slice(0, -3)}_${digits.slice(-3)}`;
    const node: Expr = { k: "literal", type, value, text: (value < 0n ? "-" : "") + digits };
    return typed ? node : { k: "convert", type, a: node };
  }

  // "typed": the context gives the literals their type.
  expr(type: Scalar, depth: number, typed: boolean): Expr {
    if (depth <= 0 || this.chance(15)) return this.leaf(type, typed);
    const roll = this.below(100);
    if (roll < 8) return this.leaf(type, typed);
    if (roll < 14) {
      const left = this.chance(50);
      return {
        k: "choose",
        type,
        a: this.expr("boolean", depth - 1, true),
        b: this.expr(type, depth - 1, typed || !left),
        c: this.expr(type, depth - 1, typed || left),
      };
    }
    if (roll < 26) {
      const found = this.functions.filter((f) => f.result && !f.result.own && f.result.type === type);
      if (found.length) {
        const call = this.call(this.pick(found), depth);
        if (call) return { k: "call", type, ...call };
      }
    }
    if (type === "boolean") {
      if (roll < 45) return { k: "logic", type, op: this.chance(50) ? "&&" : "||", a: this.expr(type, depth - 1, true), b: this.expr(type, depth - 1, true) };
      if (roll < 52) return { k: "unary", type, op: "!", a: this.expr(type, depth - 1, true) };
      const side = this.chance(85) ? this.pick(scalars.slice(0, -1)) : "boolean";
      const op = this.pick(side === "boolean" ? ["===", "!=="] : ["===", "!==", "<", "<=", ">", ">="]);
      return this.binary(op, type, side, depth, false);
    }
    if (type === "f64") {
      if (roll < 45) {
        const from = this.pick(ints);
        return { k: "convert", type, a: this.expr(from, depth - 1, false) };
      }
      if (roll < 52) return { k: "unary", type, op: "-", a: this.expr(type, depth - 1, typed) };
      return this.binary(this.pick(["+", "-", "*", "/"]), type, type, depth, typed);
    }
    if (roll < 50) {
      const from = this.pick(ints);
      const a = this.expr(from, depth - 1, false);
      if (this.chance(96)) return { k: "wrap", type, a };
      return { k: "convert", type, a };
    }
    if (roll < 51) return { k: "convert", type, a: this.expr("f64", depth - 1, false) };
    if (roll < 56) return { k: "unary", type, op: "~", a: this.expr(type, depth - 1, typed) };
    if (roll < 59 && signed(type)) return { k: "unary", type, op: "-", a: this.expr(type, depth - 1, typed) };
    if (roll < 72) {
      // shifts and divisions that are almost always valid
      const op = this.pick(["<<", ">>", "/", "%"]);
      const shift = op === "<<" || op === ">>";
      const small = this.chance(98) ? BigInt(this.below(shift ? bits(type) : 9) + (shift ? 0 : 1)) : BigInt(this.below(70));
      const b: Expr = { k: "literal", type, value: small, text: String(small) };
      if (this.chance(94)) return { k: "binary", type, op, a: this.expr(type, depth - 1, typed), b };
      return this.binary(op, type, type, depth, typed);
    }
    return this.binary(this.pick(["+", "-", "*", "&", "|", "^", "&", "|", "^", "&", "^", "|"]), type, type, depth, typed);
  }
  binary(op: string, type: Scalar, side: Scalar, depth: number, typed: boolean): Expr {
    const left = this.chance(50);
    const a = this.expr(side, depth - 1, typed || !left);
    return { k: "binary", type, op, a, b: this.expr(side, depth - 1, typed || left) };
  }
  leaf(type: Scalar, typed: boolean): Expr {
    if (this.chance(25)) return this.literal(type, typed);
    if (type === "usize" && this.chance(20)) {
      const arrays = this.visible((v) => v.mode !== null);
      if (arrays.length) return { k: "length", type, v: this.pick(arrays) };
    }
    if (type === "u8" && this.chance(10)) {
      const text = this.text();
      if (text.length) return { k: "text", type, text, a: this.index(BigInt(text.length), 1) };
    }
    if (this.chance(35)) {
      const arrays = this.visible((v) => v.mode !== null && v.type === type);
      if (arrays.length) {
        const v = this.pick(arrays);
        return { k: "index", type, v, a: this.indexOf(v) };
      }
    }
    const locals = this.visible((v) => v.mode === null && v.type === type);
    return locals.length ? { k: "local", type, v: this.pick(locals) } : this.literal(type, typed);
  }
  index(length: bigint, depth: number): Expr {
    const type = this.pick(["u8", "u16", "u32", "u64", "usize"] as Int[]);
    if (this.chance(60)) return { k: "literal", type: "usize", value: BigInt(this.below(Number(length))), text: "" };
    const b: Expr = { k: "literal", type, value: length, text: String(length) };
    return { k: "binary", type, op: "%", a: this.expr(type, depth, false), b };
  }
  // The array is used after the index, which therefore cannot consume it.
  indexOf(v: Variable): Expr {
    const before = this.banned.get(v);
    if (!before) this.banned.set(v, "consume");
    const index = this.indexFor(v);
    if (!before) this.banned.delete(v);
    return index;
  }
  indexFor(v: Variable): Expr {
    if (this.chance(40)) return this.index(BigInt(1 + this.below(4)), 1);
    const counters = this.visible((x) => x.mode === null && x.type === "usize");
    if (counters.length && this.chance(40)) return { k: "local", type: "usize", v: this.pick(counters) };
    return { k: "binary", type: "usize", op: "%", a: this.expr("usize", 1, true), b: { k: "length", type: "usize", v } };
  }
  text() {
    let text = "";
    for (let n = this.below(8); n > 0; n--) text += this.pick(["a", "Z", " ", "é", "\n", '"', "\\", "\0", "\t", "0"]);
    return text;
  }

  // Chooses the arrays first, so that the other arguments respect the borrows.
  call(f: Func, depth: number): { f: Func; args: Arg[] } | null {
    if (depth <= 0) return null;
    const args: Arg[] = [];
    const saved = new Map(this.banned);
    const consumed: Variable[] = [];
    let good = true;
    let allocates = false;
    for (const [i, p] of f.params.entries()) {
      if (p.mode === null) continue;
      if (p.mode === "ro" && p.type === "u8" && this.chance(20)) {
        args[i] = { text: this.text() };
        continue;
      }
      const list = this.visible(
        (v) =>
          v.mode !== null && v.type === p.type && !consumed.includes(v) &&
          (p.mode === "ro" || (p.mode === "ref" ? v.mode !== "ro" && (this.banned.get(v) ?? "consume") === "consume" : v.mode === "own" && v.region === this.region && !this.banned.has(v))),
      );
      if (p.mode === "own" && (!list.length || this.chance(40))) {
        const size: Expr = { k: "literal", type: "usize", value: BigInt(this.below(6)), text: "" };
        args[i] = { k: "alloc", type: p.type, size };
        allocates = true;
        continue;
      }
      if (!list.length) {
        good = false;
        break;
      }
      const v = this.pick(list);
      args[i] = v;
      if (p.mode === "own") consumed.push(v);
      this.banned.set(v, p.mode === "ro" ? "write" : "all");
    }
    if (good) {
      for (const [i, p] of f.params.entries()) if (p.mode === null) args[i] = this.expr(p.type, depth - 1, true);
      for (const name of f.throws) this.throws.add(name);
      if (allocates) this.throws.add("OutOfMemory");
      for (const v of consumed) this.used.add(v);
    }
    this.banned = saved;
    return good ? { f, args } : null;
  }
  create(type: Scalar): Create {
    const makers = this.functions.filter((f) => f.result?.own && f.result.type === type);
    if (makers.length && this.chance(50)) {
      const call = this.call(this.pick(makers), 2);
      if (call) return { k: "make", ...call };
    }
    this.throws.add("OutOfMemory");
    const size = this.pick(["u8", "u32", "usize"] as Int[]);
    if (this.chance(70)) return { k: "alloc", type, size: { k: "literal", type: "usize", value: BigInt(this.below(9)), text: "" } };
    return { k: "alloc", type, size: { k: "binary", type: size, op: "%", a: this.expr(size, 1, false), b: { k: "literal", type: size, value: 9n, text: "9" } } };
  }

  // -------- statements

  // Returns whether the path goes on after the list.
  block(size: number, depth: number, out: Statement[]): boolean {
    const start = this.scope.length;
    let alive = true;
    for (let n = 1 + this.below(size); n > 0 && alive; n--) alive = this.statement(depth, out);
    for (const v of this.scope.splice(start)) this.used.delete(v);
    return alive;
  }
  declare(prefix: string, type: Scalar, mode: Mode | null, writable: boolean): Variable {
    const v: Variable = { name: this.name(prefix), type, mode, writable, region: this.region };
    this.scope.push(v);
    return v;
  }
  exit(out: Statement[]) {
    if (this.loops && this.chance(50)) {
      out.push({ k: "jump", word: this.chance(50) ? "break" : "continue" });
      return;
    }
    if (this.chance(25)) {
      const name = this.pick(["Odd", "Bad"]);
      this.throws.add(name);
      out.push({ k: "throw", name });
      return;
    }
    const result = this.current!.result;
    if (!result) out.push({ k: "return", value: null });
    else if (!result.own) out.push({ k: "return", value: this.expr(result.type, 2, true) });
    else {
      const mine = this.visible((v) => v.mode === "own" && v.type === result.type);
      out.push({ k: "return", value: mine.length ? this.pick(mine) : this.create(result.type) });
    }
  }
  // Frees, at the end of each path, what only the others consumed.
  join(ends: (Set<Variable> | null)[]): Variable[][] {
    const all = new Set<Variable>();
    for (const end of ends) for (const v of end ?? []) all.add(v);
    this.used = all;
    return ends.map((end) => (end ? this.scope.filter((v) => all.has(v) && !end.has(v)) : []));
  }
  statement(depth: number, out: Statement[]): boolean {
    const roll = this.below(100);
    if (roll < 20) {
      const type = this.pick(scalars);
      const typed = this.chance(60);
      const init = this.expr(type, 3, typed);
      const writable = this.chance(75);
      out.push({ k: "declare", v: this.declare("v", type, null, writable), init, typed });
      return true;
    }
    if (roll < 28) {
      const type = this.pick(scalars);
      const init = this.create(type);
      out.push({ k: "create", v: this.declare("a", type, "own", true), init, typed: this.chance(60) });
      return true;
    }
    if (roll < 50) {
      const targets = this.visible((v) => v.writable && (v.mode === null || !this.banned.has(v)));
      if (!targets.length) return true;
      const v = this.pick(targets);
      this.banned.set(v, "consume"); // the array is still used after the value
      const index = v.mode === null ? null : this.indexOf(v);
      let op = "=";
      if (v.type !== "boolean" && this.chance(50)) {
        const list = v.type === "f64" ? ["+=", "-=", "*=", "/="] : ["+=", "-=", "*=", "&=", "|=", "^=", "^=", "&=", "<<=", ">>=", "/=", "%="];
        op = this.chance(20) ? this.pick(["++", "--"]) : this.pick(list);
      }
      let value: Expr | null = null;
      if (op === "<<=" || op === ">>=") {
        const amount = BigInt(this.below(Number(bits(v.type))));
        value = { k: "literal", type: v.type, value: amount, text: String(amount) };
      } else if (!op.includes("++") && op !== "--") value = this.expr(v.type, 3, true);
      this.banned.delete(v);
      out.push({ k: "assign", v, index, op, value });
      return true;
    }
    if (roll < 62) {
      if (this.chance(15)) out.push({ k: "print", value: { text: this.text() }, line: this.chance(70) });
      else out.push({ k: "print", value: this.expr(this.pick(scalars), 3, false), line: this.chance(90) });
      return true;
    }
    if (roll < 68) {
      const found = this.functions.filter((f) => !f.result || !f.result.own);
      const call = found.length ? this.call(this.pick(found), 3) : null;
      if (call) out.push({ k: "call", ...call });
      return true;
    }
    if (roll < 72) {
      const mine = this.visible((v) => v.mode === "own" && v.region === this.region && !this.banned.has(v));
      if (!mine.length) return true;
      const v = this.pick(mine);
      this.used.add(v);
      out.push({ k: "free", v });
      return true;
    }
    if (depth <= 0) return true;
    if (roll < 84) {
      const test = this.expr("boolean", 3, true);
      const before = new Set(this.used);
      const then: Statement[] = [];
      let first: Set<Variable> | null = null;
      if (this.chance(25)) {
        const start = this.scope.length;
        this.exit(then);
        this.scope.length = start;
      } else if (this.block(4, depth - 1, then)) first = this.used;
      this.used = new Set(before);
      let other: Statement[] | null = null;
      let second: Set<Variable> | null = this.used;
      if (this.chance(50)) {
        other = [];
        if (!this.block(4, depth - 1, other)) second = null;
        else second = this.used;
      }
      const [freeThen, freeOther] = this.join([first, second]);
      out.push({ k: "if", test, then, other, freeThen: freeThen!, freeOther: freeOther! });
      return first !== null || second !== null;
    }
    if (roll < 92) {
      const kind = this.below(4);
      const limit = BigInt(1 + this.below(6));
      const start = this.scope.length;
      const v = this.declare("n", this.pick(["usize", "u8", "i32", "u32"] as Int[]), null, false);
      const body: Statement[] = [];
      this.region++;
      this.loops++;
      const saved = new Set(this.used);
      this.block(4, depth - 1, body);
      this.used = saved;
      this.loops--;
      this.region--;
      this.scope.length = start;
      if (kind === 0) out.push({ k: "while", v, limit, body });
      else out.push({ k: "for", v, limit, body, down: kind === 1 });
      return true;
    }
    if (roll < 95) {
      const body: Statement[] = [];
      const alive = this.block(4, depth - 1, body);
      out.push({ k: "block", body });
      return alive;
    }
    const outer = this.throws;
    this.throws = new Set();
    const before = new Set(this.used);
    const body: Statement[] = [];
    this.region++;
    const alive = this.block(5, depth - 1, body);
    this.region--;
    const names = [...this.throws];
    this.throws = outer;
    const ends: (Set<Variable> | null)[] = [alive ? new Set(before) : null];
    const cases: { names: string[]; body: Statement[]; exit: Statement; free: Variable[] }[] = [];
    while (names.length) {
      const labels = names.splice(0, this.chance(30) ? 2 : 1);
      this.used = new Set(before);
      const inside: Statement[] = [];
      const start = this.scope.length;
      const loops = this.loops;
      this.loops = 0; // inside the switch, "break" leaves it
      const live = this.chance(60) ? this.block(3, depth - 1, inside) : true;
      this.loops = loops;
      let exit: Statement = { k: "jump", word: "break" };
      if (live && this.chance(25)) {
        const tail: Statement[] = [];
        this.loops = 0;
        this.exit(tail);
        this.loops = loops;
        exit = tail[0]!;
      } else if (live && loops && this.chance(20)) exit = { k: "jump", word: "continue" };
      this.scope.length = start;
      ends.push(live && exit.k === "jump" && exit.word === "break" ? this.used : null);
      cases.push({ names: labels, body: inside, exit: live ? exit : { k: "block", body: [] }, free: [] });
    }
    const frees = this.join(ends);
    cases.forEach((c, i) => (c.free = frees[i + 1]!));
    out.push({ k: "try", body, cases, free: frees[0]! });
    return ends.some((end) => end !== null);
  }

  func(): Func {
    const params: Variable[] = [];
    this.scope = this.constants.map((c) => c.v);
    this.used = new Set();
    this.throws = new Set();
    this.region = 0;
    this.loops = 0;
    for (let n = this.below(this.chance(15) ? 14 : 6); n > 0; n--) {
      const mode = this.chance(30) ? this.pick(["own", "ref", "ro"] as Mode[]) : null;
      params.push(this.declare("p", this.pick(scalars), mode, mode !== "ro" && this.chance(80) || mode === "own" || mode === "ref"));
    }
    // A scalar parameter can also be changed.
    for (const p of params) if (p.mode === null) p.writable = true;
    const f: Func = {
      name: this.name("go"),
      params,
      result: this.chance(20) ? null : { type: this.pick(scalars), own: this.chance(15) },
      body: [],
      throws: new Set(),
      declare: this.chance(30),
    };
    this.current = f;
    let alive = true;
    for (let n = 2 + this.below(this.chance(10) ? 40 : 9); n > 0 && alive; n--) alive = this.statement(3, f.body);
    if (alive && f.result) {
      const type = f.result.type;
      const mine = f.result.own ? this.visible((v) => v.mode === "own" && v.type === type) : [];
      f.body.push({
        k: "return",
        value: f.result.own ? (mine.length ? this.pick(mine) : this.create(type)) : this.expr(type, 3, true),
      });
    }
    f.throws = this.throws;
    return f;
  }
  program(): Func[] {
    for (let n = this.below(4); n > 0; n--) {
      const type = this.pick(scalars);
      const v: Variable = { name: this.name("k"), type, mode: null, writable: false, region: 0 };
      this.constants.push({ v, init: this.literal(type, true) });
    }
    for (let n = 2 + this.below(6); n > 0; n--) this.functions.push(this.func());
    const main: Func = { name: "main", params: [], result: null, body: [], throws: new Set(), declare: false };
    this.current = main;
    this.scope = this.constants.map((c) => c.v);
    this.used = new Set();
    // Each call sits in its own try, so that one error does not hide the following ones.
    for (let n = 3 + this.below(6); n > 0; n--) {
      const start = this.scope.length;
      this.throws = new Set();
      this.region = 1;
      const body: Statement[] = [];
      const type = this.pick(scalars);
      const other = this.pick(scalars);
      for (const t of [type, other]) body.push({ k: "create", v: this.declare("a", t, "own", true), init: { k: "alloc", type: t, size: { k: "literal", type: "usize", value: BigInt(1 + this.below(6)), text: "" } }, typed: true });
      this.throws.add("OutOfMemory");
      for (let m = 1 + this.below(3); m > 0; m--) {
        const f = this.pick(this.functions);
        const call = this.call(f, 2);
        if (!call) continue;
        if (!f.result) body.push({ k: "call", ...call });
        else if (f.result.own) body.push({ k: "create", v: this.declare("a", f.result.type, "own", true), init: { k: "make", ...call }, typed: true });
        else body.push({ k: "print", value: { k: "call", type: f.result.type, ...call }, line: true });
      }
      for (const v of this.scope.splice(start)) this.used.delete(v);
      const cases = [...this.throws].map((name) => ({ names: [name], body: [{ k: "print", value: { text: name }, line: true }] as Statement[], exit: { k: "jump", word: "break" } as Statement, free: [] }));
      main.body.push({ k: "try", body, cases, free: [] });
    }
    main.throws = new Set();
    this.functions.push(main);
    return this.functions;
  }
}

// ------------------------------------------------------------------ text

const levels: Record<string, number> = {
  "?": 1, "||": 2, "&&": 3, "|": 4, "^": 5, "&": 6, "===": 7, "!==": 7, "<": 8, "<=": 8, ">": 8, ">=": 8,
  "<<": 9, ">>": 9, "+": 10, "-": 10, "*": 11, "/": 11, "%": 11,
};

class Printer {
  text = "";
  indent = 0;
  dry: boolean;
  constructor(dry: boolean) {
    this.dry = dry;
  }
  // Position in bytes: outside strings there is only ASCII, and each string takes one short line.
  put(text: string) {
    this.text += text;
  }
  quote(text: string) {
    let out = '"';
    for (const c of text) {
      if (c === "\n") out += "\\n";
      else if (c === "\t") out += "\\x09";
      else if (c === "\0") out += "\\0";
      else if (c === '"' || c === "\\") out += `\\${c}`;
      else out += c;
    }
    this.put(`${out}"`);
  }
  level(e: Expr) {
    if (e.k === "choose") return 1;
    if (e.k === "binary" || e.k === "logic") return levels[e.op]!;
    return e.k === "unary" ? 12 : 13;
  }
  inner(e: Expr, minimum: number): void {
    if (this.level(e) >= minimum) return this.expr(e);
    this.put("(");
    this.expr(e);
    this.put(")");
  }
  callee(f: Func) {
    if (f.throws.size) this.put("try ");
    this.put(f.name);
  }
  args(f: Func, args: Arg[]) {
    this.put("(");
    args.forEach((arg, i) => {
      if (i) this.put(", ");
      if (f.params[i]!.mode === "ref") this.put("ref ");
      if ("name" in arg) this.put(arg.name);
      else if (!("k" in arg)) this.quote(arg.text);
      else if (arg.k === "alloc" || arg.k === "make") this.create(arg);
      else if (i + 1 < args.length && this.seemsGeneric(arg)) this.inner(arg, 14);
      else this.expr(arg);
    });
    this.put(")");
  }
  // Before another argument, a < b, c > (d) would be the call a<b, c>(d), which the language refuses.
  seemsGeneric(e: Expr): boolean {
    if (e.k === "choose") return this.seemsGeneric(e.c);
    if (e.k !== "binary" && e.k !== "logic") return false;
    return e.op === "<" && e.b.k === "local" ? true : this.seemsGeneric(e.b);
  }
  create(c: Create) {
    if (c.k === "make") {
      this.callee(c.f);
      return this.args(c.f, c.args);
    }
    this.put(`try alloc<${c.type}>(`);
    this.expr(c.size);
    this.put(")");
  }
  expr(e: Expr): void {
    switch (e.k) {
      case "literal":
        return this.put(e.text || String(e.value));
      case "local":
        return this.put(e.v.name);
      case "binary":
      case "logic": {
        const level = levels[e.op]!;
        this.inner(e.a, level);
        this.put(" ");
        e.at = this.text.length;
        this.put(`${e.op} `);
        return this.inner(e.b, level + 1);
      }
      case "choose":
        this.inner(e.a, 2);
        this.put(" ? ");
        this.expr(e.b);
        this.put(" : ");
        return this.expr(e.c);
      case "unary":
        e.at = this.text.length;
        this.put(e.op);
        // "-" next to a literal would be part of it
        if (e.op === "-" && (e.a.k === "literal" || e.a.k === "unary")) {
          this.put("(");
          this.expr(e.a);
          return this.put(")");
        }
        return this.inner(e.a, 12);
      case "convert":
      case "wrap":
        e.at = this.text.length;
        this.put(e.k === "wrap" ? `wrap<${e.type}>(` : `${e.type}(`);
        this.expr(e.a);
        return this.put(")");
      case "index":
      case "text":
        if (e.k === "text") this.quote(e.text);
        else this.put(e.v.name);
        e.at = this.text.length;
        this.put("[");
        this.expr(e.a);
        return this.put("]");
      case "length":
        return this.put(`${e.v.name}.length`);
      case "call":
        // "try" covers only the call; the parentheses make the text clear
        this.callee(e.f);
        return this.args(e.f, e.args);
    }
  }
  type(v: { type: Scalar; mode: Mode | null }) {
    if (v.mode === null) return v.type;
    return `${v.mode === "ro" ? "ref readonly" : v.mode} ${v.type}[]`;
  }
  line() {
    this.put(this.dry ? "" : `\n${"  ".repeat(this.indent)}`);
  }
  body(list: Statement[], tail?: Statement) {
    this.put("{");
    this.indent++;
    for (const s of tail ? [...list, tail] : list) {
      this.line();
      this.statement(s);
    }
    this.indent--;
    this.line();
    this.put("}");
  }
  statement(s: Statement) {
    switch (s.k) {
      case "declare":
      case "create":
        this.put(`${s.k === "declare" && s.v.writable ? "let" : "const"} ${s.v.name}${s.typed ? `: ${this.type(s.v)}` : ""} = `);
        if (s.k === "declare") this.expr(s.init);
        else this.create(s.init);
        return this.put(";");
      case "assign":
        this.put(s.v.name);
        if (s.index) {
          s.bracket = this.text.length;
          this.put("[");
          this.expr(s.index);
          this.put("]");
        }
        if (s.value) this.put(" ");
        s.at = this.text.length;
        this.put(s.op);
        if (s.value) {
          this.put(" ");
          this.expr(s.value);
        }
        return this.put(";");
      case "if":
        this.put("if (");
        this.expr(s.test);
        this.put(") ");
        this.body(s.then);
        if (s.other) {
          this.put(" else ");
          this.body(s.other);
        }
        return;
      case "for": {
        const [from, test, step] = s.down ? [s.limit, "> 0", "--"] : [0n, `< ${s.limit}`, "++"];
        this.put(`for (let ${s.v.name}: ${s.v.type} = ${from}; ${s.v.name} ${test}; ${s.v.name}${step}) `);
        return this.body(s.body);
      }
      case "while":
        this.put(`let ${s.v.name}: ${s.v.type} = 0; while (${s.v.name} < ${s.limit}) `);
        this.put("{ ");
        this.put(`${s.v.name} += 1; `);
        this.body(s.body);
        return this.put(" }");
      case "block":
        return this.body(s.body);
      case "try":
        this.put("try ");
        this.body(s.body);
        this.put(" catch (e) { switch (e.kind) {");
        for (const c of s.cases) {
          this.line();
          for (const name of c.names) this.put(`case "${name}": `);
          for (const x of [...c.body, c.exit]) this.statement(x);
        }
        this.line();
        return this.put("} }");
      case "throw":
        return this.put(`throw new ${s.name}();`);
      case "return":
        this.put("return");
        if (s.value) {
          this.put(" ");
          if ("name" in s.value) this.put(s.value.name);
          else if (s.value.k === "alloc" || s.value.k === "make") this.create(s.value);
          else this.expr(s.value);
        }
        return this.put(";");
      case "jump":
        return this.put(`${s.word};`);
      case "print":
        if ("text" in s.value && !("k" in s.value)) {
          this.put(s.line ? "print(" : "write(");
          this.quote(s.value.text);
          return this.put(");");
        }
        if ((s.value as Expr).type === "f64") this.put(s.line ? "show(" : "show(");
        else this.put(s.line ? "print(" : "write(");
        this.expr(s.value as Expr);
        return this.put(");");
      case "call":
        this.callee(s.f);
        this.args(s.f, s.args);
        return this.put(";");
      case "free":
        return this.put(`free(${s.v.name});`);
    }
  }
  program(functions: Func[], constants: { v: Variable; init: Expr }[]) {
    this.put("class Odd extends Error {}\nclass Bad extends Error {}\n");
    this.put('function show(x: f64): void { if (x === x) { print(bitsOf(x)); } else { print("nan"); } }\n');
    for (const f of functions) {
      if (f.name === "main") this.put("export ");
      this.put(`function ${f.name}(${f.params.map((p) => `${p.name}: ${this.type(p)}`).join(", ")}): `);
      this.put(f.result ? this.type({ type: f.result.type, mode: f.result.own ? "own" : null }) : "void");
      if (f.declare && f.throws.size) this.put(` throws ${[...f.throws].join(" | ")}`);
      this.put(f.name === "main" ? " uses io.out " : " ");
      this.body(f.body);
      this.put("\n");
    }
    for (const { v, init } of constants) {
      this.put(`const ${v.name}: ${v.type} = `);
      this.expr(init);
      this.put(";\n");
    }
  }
  // Line and column, in bytes, of a position in the text.
  place(at: number) {
    const before = this.text.slice(0, at);
    const start = before.lastIndexOf("\n") + 1;
    return `${before.split("\n").length}:${Buffer.byteLength(before.slice(start)) + 1}`;
  }
}

// ------------------------------------------------------------------ interpretation

class Defect {
  code: string;
  at: number;
  constructor(code: string, at: number) {
    this.code = code;
    this.at = at;
  }
}
class Thrown {
  name: string;
  constructor(name: string) {
    this.name = name;
  }
}
class TooLong {}
type Signal = null | "break" | "continue" | { value: Value | Vector | null };

const defects: Record<string, string> = {
  D0001: "index_out_of_bounds", D0002: "integer_overflow", D0003: "division_by_zero",
  D0004: "conversion_out_of_range", D0005: "shift_out_of_range",
};

function arithmetic(op: string, type: Scalar, a: Value, b: Value, at: number): Value {
  if (type === "f64") {
    const [x, y] = [a as number, b as number];
    return op === "+" ? x + y : op === "-" ? x - y : op === "*" ? x * y : x / y;
  }
  const t = type as Int;
  const [x, y] = [a as bigint, b as bigint];
  let value: bigint;
  switch (op) {
    case "&": return x & y;
    case "|": return x | y;
    case "^": return x ^ y;
    case "<<":
    case ">>":
      if (y < 0n || y >= BigInt(bits(t))) throw new Defect("D0005", at);
      return op === "<<" ? wrap(t, x << y) : x >> y;
    case "/":
    case "%":
      if (y === 0n) throw new Defect("D0003", at);
      if (!fits(t, x / y)) throw new Defect("D0002", at);
      return op === "/" ? x / y : x % y;
    case "+": value = x + y; break;
    case "-": value = x - y; break;
    default: value = x * y;
  }
  if (!fits(t, value)) throw new Defect("D0002", at);
  return value;
}

class Machine {
  output: Buffer[] = [];
  live = 0;
  peak = 0;
  count = 0;
  steps = 0;
  depth = 0;
  failAt: number;
  constructor(failAt: number) {
    this.failAt = failAt;
  }

  step() {
    if (++this.steps > 200_000) throw new TooLong();
  }
  alloc(type: Scalar, size: Value): Vector {
    this.count++;
    if (this.count === this.failAt) throw new Thrown("OutOfMemory");
    const length = Number(size);
    this.live += (length * bits(type)) / 8;
    this.peak = Math.max(this.peak, this.live);
    const zero: Value = type === "f64" ? 0 : type === "boolean" ? false : 0n;
    return { type, data: new Array<Value>(length).fill(zero) };
  }
  free(vector: Vector) {
    this.live -= (vector.data.length * bits(vector.type)) / 8;
  }
  at(vector: Value[], index: Value, at: number): number {
    if ((index as bigint) >= BigInt(vector.length)) throw new Defect("D0001", at);
    return Number(index);
  }

  // With free, the width of the wrap that the result reaches only through + - * & | ^ ~, unary - and the left side of
  // <<: in a type at least that wide, + - and * are not checked and have no limit.
  eval(e: Expr, env: Env, free = 0): Value {
    this.step();
    switch (e.k) {
      case "literal":
        return e.value;
      case "local":
        return env.get(e.v) as Value;
      case "logic": {
        const a = this.eval(e.a, env);
        return e.op === "&&" ? a && this.eval(e.b, env) : a || this.eval(e.b, env);
      }
      case "choose":
        return this.eval(this.eval(e.a, env) ? e.b : e.c, env);
      case "unary": {
        const unchecked = e.type !== "f64" && e.type !== "boolean" && free !== 0 && bits(e.type) >= free;
        const a = this.eval(e.a, env, e.op === "~" ? free : unchecked ? free : 0);
        if (e.op === "!") return !a;
        if (e.type === "f64") return -(a as number);
        if (e.op === "~") return wrap(e.type as Int, ~(a as bigint));
        if (!unchecked && !fits(e.type as Int, -(a as bigint))) throw new Defect("D0002", e.at!);
        return -(a as bigint);
      }
      case "binary": {
        const unchecked = free !== 0 && "+-*".includes(e.op) && bits(e.type) >= free;
        const isBits = "&|^".includes(e.op);
        const a = this.eval(e.a, env, unchecked || isBits || e.op === "<<" ? free : 0);
        const b = this.eval(e.b, env, unchecked || isBits ? free : 0);
        if (unchecked) {
          const [x, y] = [a as bigint, b as bigint];
          return e.op === "+" ? x + y : e.op === "-" ? x - y : x * y;
        }
        switch (e.op) {
          case "===": return a === b;
          case "!==": return a !== b;
          case "<": return a < b;
          case "<=": return a <= b;
          case ">": return a > b;
          case ">=": return a >= b;
        }
        return arithmetic(e.op, e.type, a, b, e.at!);
      }
      case "wrap":
        return wrap(e.type as Int, this.eval(e.a, env, bits(e.type)) as bigint);
      case "convert": {
        const a = this.eval(e.a, env);
        if (e.type === "f64") return Number(a);
        const type = e.type as Int;
        if (typeof a === "number" && !Number.isFinite(a)) throw new Defect("D0004", e.at!);
        const value = typeof a === "number" ? BigInt(Math.trunc(a)) : (a as bigint);
        if (!fits(type, value)) throw new Defect("D0004", e.at!);
        return value;
      }
      case "index": {
        const index = this.eval(e.a, env);
        const { data } = env.get(e.v) as Vector;
        return data[this.at(data, index, e.at!)]!;
      }
      case "text": {
        const data = [...Buffer.from(e.text)].map(BigInt);
        return data[this.at(data, this.eval(e.a, env), e.at!)]!;
      }
      case "length":
        return BigInt((env.get(e.v) as Vector).data.length);
      case "call":
        return this.call(e.f, e.args, env) as Value;
    }
  }
  create(c: Create, env: Env): Vector {
    if (c.k === "make") return this.call(c.f, c.args, env) as Vector;
    return this.alloc(c.type, this.eval(c.size, env));
  }
  call(f: Func, args: Arg[], env: Env): Value | Vector | null {
    this.step();
    const inside: Env = new Map(env.constants ?? []);
    inside.constants = env.constants;
    const values: (Value | Vector)[] = [];
    try {
      for (const [i, arg] of args.entries()) {
        if ("name" in arg) {
          values.push(env.get(arg)!);
          if (f.params[i]!.mode === "own") env.delete(arg);
        } else if (!("k" in arg)) values.push({ type: "u8", data: [...Buffer.from(arg.text)].map(BigInt) });
        else if (arg.k === "alloc" || arg.k === "make") values.push(this.create(arg, env));
        else values.push(this.eval(arg, env));
      }
    } catch (error) {
      if (error instanceof Thrown) values.forEach((v, i) => f.params[i]!.mode === "own" && this.free(v as Vector));
      throw error;
    }
    f.params.forEach((p, i) => inside.set(p, values[i]!));
    let result: Signal;
    try {
      result = this.list(f.body, inside);
    } finally {
      this.release(f.params, inside);
    }
    return result && typeof result === "object" ? result.value : null;
  }
  release(list: Variable[], env: Env) {
    for (const v of list.toReversed()) {
      if (v.mode === "own" && env.has(v)) this.free(env.get(v) as Vector);
      env.delete(v);
    }
  }
  list(list: Statement[], env: Env): Signal {
    const declared: Variable[] = [];
    try {
      for (const s of list) {
        const signal = this.exec(s, env);
        if (s.k === "declare" || s.k === "create") declared.push(s.v);
        if (signal) return signal;
      }
      return null;
    } finally {
      this.release(declared, env);
    }
  }
  exec(s: Statement, env: Env): Signal {
    this.step();
    switch (s.k) {
      case "declare":
        env.set(s.v, this.eval(s.init, env));
        return null;
      case "create":
        env.set(s.v, this.create(s.init, env));
        return null;
      case "assign": {
        const one: Value = s.v.type === "f64" ? 1 : 1n;
        const op = s.op === "++" ? "+" : s.op === "--" ? "-" : s.op.slice(0, -1);
        if (!s.index) {
          const value = s.value ? this.eval(s.value, env) : one;
          env.set(s.v, op ? arithmetic(op, s.v.type, env.get(s.v) as Value, value, s.at!) : value);
          return null;
        }
        const index = this.eval(s.index, env);
        const { data } = env.get(s.v) as Vector;
        if (!op) {
          const value = this.eval(s.value!, env);
          data[this.at(data, index, s.bracket!)] = value;
          return null;
        }
        const place = this.at(data, index, s.bracket!);
        const old = data[place]!;
        const value = s.value ? this.eval(s.value, env) : one;
        data[place] = arithmetic(op, s.v.type, old, value, s.at!);
        return null;
      }
      case "if": {
        const first = this.eval(s.test, env);
        const signal = first ? this.list(s.then, env) : s.other ? this.list(s.other, env) : null;
        if (!signal) this.release(first ? s.freeThen : s.freeOther, env);
        return signal;
      }
      case "for":
      case "while": {
        const down = s.k === "for" && s.down;
        for (let i = 0n; i < s.limit; i++) {
          env.set(s.v, s.k === "while" ? i + 1n : down ? s.limit - i : i);
          const signal = this.list(s.body, env);
          if (signal === "break") break;
          if (signal && signal !== "continue") return signal;
        }
        return null;
      }
      case "block":
        return this.list(s.body, env);
      case "try": {
        let signal: Signal;
        try {
          signal = this.list(s.body, env);
        } catch (error) {
          if (!(error instanceof Thrown)) throw error;
          const chosen = s.cases.find((c) => c.names.includes(error.name))!;
          signal = this.list([...chosen.body, chosen.exit], env);
          if (signal === "break") {
            this.release(chosen.free, env);
            return null;
          }
          return signal;
        }
        if (!signal) this.release(s.free, env);
        return signal;
      }
      case "throw":
        throw new Thrown(s.name);
      case "return": {
        if (!s.value) return { value: null };
        if ("name" in s.value) {
          const value = env.get(s.value)!;
          env.delete(s.value);
          return { value };
        }
        if (s.value.k === "alloc" || s.value.k === "make") return { value: this.create(s.value, env) };
        return { value: this.eval(s.value, env) };
      }
      case "jump":
        return s.word;
      case "print": {
        let text: string;
        if ("k" in s.value) {
          const value = this.eval(s.value, env);
          if (typeof value === "number") {
            const view = new DataView(new ArrayBuffer(8));
            view.setFloat64(0, value);
            text = Number.isNaN(value) ? "nan" : String(view.getBigUint64(0));
            text += "\n";
          } else text = String(value) + (s.line ? "\n" : "");
        } else text = s.value.text + (s.line ? "\n" : "");
        this.output.push(Buffer.from(text));
        return null;
      }
      case "call":
        this.call(s.f, s.args, env);
        return null;
      case "free":
        this.free(env.get(s.v) as Vector);
        env.delete(s.v);
        return null;
    }
  }
}
type Env = Map<Variable, Value | Vector> & { constants?: Map<Variable, Value | Vector> };

// ------------------------------------------------------------------ comparison

const folder = options.keep ? resolve(options.keep) : workFolder("fuzz");
mkdirSync(folder, { recursive: true });
const launch = (command: string[], fail: number) => {
  const env = fail ? [`TYPES_FAIL_ALLOC=${fail}`] : [];
  if (wine) return run([...wine.prefix, ...env, wine.loader, ...command], "", { timeoutMs: 20_000 });
  return run(command, "", { timeoutMs: 20_000, env: fail ? { TYPES_FAIL_ALLOC: String(fail) } : {} });
};

const first = Number(options.seed);
const count = Number(options.count);
let failures = 0;
let ran = 0; // without the ones that are too long, and the test stops at the fifth failure
const seen: Record<string, number> = {};
for (let seed = first; seed < first + count && failures < 5; seed++) {
  const generator = new Generator(seed);
  const functions = generator.program();
  const printer = new Printer(seed % 4 === 0);
  printer.program(functions, generator.constants);

  const machine = new Machine(seed % 3 === 0 ? 1 + (seed % 7) : 0);
  let exit = 0;
  let stderr = "";
  const file = join(folder, `${seed}.ty`);
  const main = functions.at(-1)!;
  const constants: Env = new Map(generator.constants.map(({ v, init }) => [v, (init as { value: Value }).value]));
  const env: Env = new Map(constants);
  env.constants = constants;
  let ending = "ok";
  try {
    machine.list(main.body, env);
    stderr = `alloc live=0 peak=${machine.peak} count=${machine.count}\n`;
    if (machine.live !== 0) throw new Error(`semente ${seed}: o interpretador deixou ${machine.live} bytes vivos`);
  } catch (error) {
    if (error instanceof TooLong) continue;
    if (!(error instanceof Defect)) throw error;
    exit = 101;
    ending = error.code;
    stderr = `defect ${error.code} ${defects[error.code]} at ${file}:${printer.place(error.at)}\n`;
  }
  seen[ending] = (seen[ending] ?? 0) + 1;
  ran++;
  const stdout = Buffer.concat(machine.output).toString();

  writeFileSync(file, printer.text);
  const binary = join(folder, `${seed}${exe}`);
  const built = launch([compiler, "build", file, "-o", binary, "--debug-alloc"], 0);
  const results: [string, ReturnType<typeof run>][] = [["build", built]];
  if (built.exit === 0) results[0] = ["binário", launch([binary], machine.failAt)];
  results.push(["run", launch([compiler, "run", file, "--debug-alloc"], machine.failAt)]);
  let bad = false;
  for (const [name, result] of results) {
    if (result.exit === exit && result.stdout === stdout && withoutCalls(result.stderr, printer.text) === stderr) continue;
    bad = true;
    let at = 0;
    while (at < stdout.length && stdout[at] === result.stdout[at]) at++;
    console.log(`FALHOU semente ${seed} (${name}): ${file}`);
    console.log(`  esperado: código ${exit}, ${stderr.trim()}, saída ${JSON.stringify(stdout.slice(Math.max(0, at - 20), at + 40))}`);
    console.log(`  obtido:   código ${result.exit ?? result.failure}, ${result.stderr.trim().slice(0, 300)}, saída ${JSON.stringify(result.stdout.slice(Math.max(0, at - 20), at + 40))}`);
    break;
  }
  if (bad) failures++;
  else if (!options.keep) {
    rmSync(file);
    rmSync(binary, { force: true });
  }
}
if (!failures && !options.keep) rmSync(folder, { recursive: true, force: true });
console.log(`${ran} programas a partir da semente ${first}: ${failures} falhas; finais: ${JSON.stringify(seen)}`);
process.exit(failures ? 1 : 0);
