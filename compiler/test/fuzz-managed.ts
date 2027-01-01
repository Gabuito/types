// Differential test of Types-1 and Types-2: draws programs with strings, objects, arrays, null,
// unions, literal types, functions, generics, Map, Set and errors with fields. Each one is
// written at the same time in Types and in JavaScript, with the arithmetic, the strings in bytes and the
// defects made by this file. Both versions have to give the same output and the same defect
// at the same position, also with a garbage collection at each allocation.
// Usage: node compiler/test/fuzz-managed.ts [--seed N] [--count N] [--wine] [--keep DIR] [--work DIR]
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, grew, wine, withoutCalls, workFolder } from "./system.ts";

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
interface Record {
  name: string;
  fields: { name: string; type: Type; readonly: boolean }[];
  tag?: string; // the case of a union: the text of kind
}
type Type =
  | { k: "int"; name: Int }
  | { k: "f64" }
  | { k: "boolean" }
  | { k: "string" }
  | { k: "object"; record: Record }
  | { k: "array"; of: Type }
  | { k: "texts"; name: string; texts: string[] }
  | { k: "union"; name: string; cases: Record[] }
  | { k: "map"; key: Type; value: Type }
  | { k: "set"; key: Type }
  | { k: "func"; params: Type[]; result: Type }
  | { k: "maybe"; of: Type };

const ints: Int[] = ["i8", "i16", "i32", "i64", "u8", "u16", "u32", "u64", "usize"];
const int = (name: Int): Type => ({ k: "int", name });
const USIZE = int("usize");
const U8 = int("u8");
const F64: Type = { k: "f64" };
const BOOLEAN: Type = { k: "boolean" };
const STRING: Type = { k: "string" };
const array = (of: Type): Type => ({ k: "array", of });
const maybe = (of: Type): Type => ({ k: "maybe", of });

function named(type: Type): string {
  switch (type.k) {
    case "int": return type.name;
    case "object": return type.record.name;
    case "array": return type.of.k === "maybe" || type.of.k === "func" ? `(${named(type.of)})[]` : `${named(type.of)}[]`;
    case "maybe": return type.of.k === "func" ? `(${named(type.of)}) | null` : `${named(type.of)} | null`;
    case "texts":
    case "union": return type.name;
    case "map": return `Map<${named(type.key)}, ${named(type.value)}>`;
    case "set": return `Set<${named(type.key)}>`;
    case "func": return `(${type.params.map((x, i) => `a${i}: ${named(x)}`).join(", ")}) => ${named(type.result)} uses io.out`;
    default: return type.k;
  }
}
const same = (a: Type, b: Type) => named(a) === named(b);
const plainType = (type: Type) => type.k === "string" || isScalar(type) || type.k === "texts" || type.k === "func"; // there is nothing to change inside
// To create a value, there has to be an object of this type or of another one before it.
const needsObject = (type: Type): boolean =>
  type.k === "union" || (type.k === "object" && (!type.record.name.startsWith("Box<") || type.record.fields.some((f) => needsObject(f.type)))) || (type.k === "func" && needsObject(type.result));
const isScalar = (type: Type) => type.k === "int" || type.k === "f64" || type.k === "boolean";
const sortable = (type: Type) => type.k === "int" || type.k === "f64" || type.k === "string";
const signed = (type: Int) => type.startsWith("i");
const bits = (type: Int) => (type === "usize" ? 64 : Number(type.slice(1)));
const low = (type: Int) => (signed(type) ? -(1n << BigInt(bits(type) - 1)) : 0n);
const high = (type: Int) => (1n << BigInt(bits(type) - (signed(type) ? 1 : 0))) - 1n;
const wraps = (type: Int, value: bigint) => (signed(type) ? BigInt.asIntN(bits(type), value) : BigInt.asUintN(bits(type), value));

// ------------------------------------------------------------------ what the JavaScript version uses

class Defect {
  code: string;
  mark: number;
  final: boolean; // checked does not turn it into an error
  said: string;
  constructor(code: string, mark: number, final = false, said = "") {
    this.said = said;
    this.code = code;
    this.mark = mark;
    this.final = final;
  }
}
class Thrown {
  name: string;
  constructor(name: string, fields: object = {}) {
    this.name = name;
    Object.assign(this, fields);
  }
}
class TooLong {}

const LIMIT = 20_000;
let steps = 0;
let level = 0;
let output: string[] = [];

// A string is a sequence of bytes: one character from 0 to 255 for each.
const bytes = (text: string) => Buffer.from(text).toString("latin1");
const small = <T extends { length: number }>(value: T): T => {
  if (value.length > LIMIT) throw new TooLong();
  return value;
};
const zeroes = (x: number) => (Number.isNaN(x) ? 2 : 0);

const H = {
  step() {
    if (++steps > 30_000) throw new TooLong();
  },
  fit(type: Int, value: bigint, code: string, mark: number) {
    if (value < low(type) || value > high(type)) throw new Defect(code, mark);
    return value;
  },
  math(op: string, type: Int, a: bigint, b: bigint, mark: number) {
    switch (op) {
      case "&": return a & b;
      case "|": return a | b;
      case "^": return a ^ b;
      case "<<":
      case ">>":
        if (b < 0n || b >= BigInt(bits(type))) throw new Defect("D0005", mark);
        return op === "<<" ? wraps(type, a << b) : a >> b;
      case "/":
      case "%":
        if (b === 0n) throw new Defect("D0003", mark);
        H.fit(type, a / b, "D0002", mark);
        return op === "/" ? a / b : a % b;
      default:
        return H.fit(type, op === "+" ? a + b : op === "-" ? a - b : a * b, "D0002", mark);
    }
  },
  wrap: wraps,
  convert(type: Int, a: bigint | number, mark: number) {
    if (typeof a === "number") {
      if (!Number.isFinite(a)) throw new Defect("D0004", mark);
      a = BigInt(Math.trunc(a));
    }
    return H.fit(type, a, "D0004", mark);
  },
  at(list: ArrayLike<unknown>, index: bigint, mark: number) {
    if (index >= BigInt(list.length)) throw new Defect("D0001", mark);
    return Number(index);
  },
  item(list: unknown[], index: bigint, mark: number) {
    return list[H.at(list, index, mark)];
  },
  byte(text: string, index: bigint, mark: number) {
    return BigInt(text.charCodeAt(H.at(text, index, mark)));
  },
  length: (list: ArrayLike<unknown>) => BigInt(list.length),
  sure(value: unknown, mark: number) {
    if (value === null) throw new Defect("D0006", mark);
    return value;
  },
  checked(work: () => unknown) {
    try {
      return work();
    } catch (error) {
      if (error instanceof Defect && !error.final) {
        if (error.code === "D0002") throw new Thrown("Overflow");
        if (error.code === "D0003") throw new Thrown("DivisionByZero");
        if (error.code === "D0004" || error.code === "D0005") throw new Thrown("OutOfRange");
      }
      throw error;
    }
  },
  // What fails inside a function is not part of the arithmetic written in checked.
  inside(work: () => unknown) {
    H.step();
    if (++level > 400) throw new TooLong(); // a variable can hold a function that calls the variable itself
    try {
      return work();
    } catch (error) {
      if (error instanceof Defect) error.final = true;
      throw error;
    } finally {
      level--;
    }
  },
  made: (kind: string, list?: any[]) => (kind === "map" ? new Map() : new Set(list)),
  same: (value: unknown) => value,
  size: (value: { size: number }) => BigInt(value.size),
  get: (map: Map<unknown, unknown>, key: unknown) => (map.has(key) ? map.get(key) : null),
  order(a: any, b: any): number {
    if (typeof a === "number" && (a !== a || b !== b || (a === 0 && b === 0))) {
      return zeroes(a) - zeroes(b) || (a === 0 && b === 0 ? Number(Object.is(b, -0)) - Number(Object.is(a, -0)) : 0);
    }
    return a < b ? -1 : a > b ? 1 : 0;
  },
  compare: (a: any, b: any) => BigInt(Math.sign(H.order(a, b))),
  sortBy(list: any[], mark: number, f: (a: any, b: any) => unknown) {
    const size = list.length;
    const sorted = [...list].sort((a, b) => Number(f(a, b)));
    if (list.length > size) throw new Defect("D0010", mark, true, `: ${grew("sort")}`);
    list.splice(0, list.length, ...sorted);
    return list;
  },
  splice: (list: unknown[], from: bigint, count: bigint) => list.splice(Number(from), Number(count)),
  // As in the specification, with a defect where JavaScript does not visit the elements that f added.
  visit(list: unknown[], name: string, mark: number, f: (x: any, i: bigint) => unknown) {
    const size = list.length;
    for (let i = 0; i < list.length; i++) {
      if (i === size) throw new Defect("D0010", mark, true, `: ${grew(name)}`);
      H.step();
      if (f(list[i], BigInt(i)) === H) return;
    }
  },
  map(list: unknown[], mark: number, f: (x: any, i: bigint) => unknown) {
    const made: unknown[] = [];
    H.visit(list, "map", mark, (x, i) => void made.push(f(x, i)));
    return made;
  },
  filter(list: unknown[], mark: number, f: (x: any) => boolean) {
    const kept: unknown[] = [];
    H.visit(list, "filter", mark, (x) => void (f(x) && kept.push(x)));
    return kept;
  },
  first(list: unknown[], mark: number, f: (x: any, i: bigint) => boolean, name = "find", other: unknown = null) {
    let found = other;
    H.visit(list, name, mark, (x, i) => (f(x, i) ? ((found = x), H) : 0));
    return found;
  },
  some: (list: unknown[], mark: number, f: (x: any) => boolean) => H.first(list, mark, f, "some", H) !== H,
  every: (list: unknown[], mark: number, f: (x: any) => boolean) => H.first(list, mark, (x) => !f(x), "every", H) === H,
  reduce(list: unknown[], mark: number, f: (total: any, x: any) => unknown, start: unknown) {
    let total = start;
    H.visit(list, "reduce", mark, (x) => void (total = f(total, x)));
    return total;
  },
  startsWith: (text: string, wanted: string, at: bigint) => at <= BigInt(text.length) && text.startsWith(wanted, Number(at)),
  print(value: unknown, line: boolean) {
    output.push(String(value) + (line ? "\n" : ""));
  },
  concat: (...parts: unknown[]) => small(parts.map(String).join("")),
  fixed(x: number, digits: bigint, mark: number) {
    if (digits > 100n) throw new Defect("D0004", mark, true);
    return x.toFixed(Number(digits));
  },
  slice: (list: string | unknown[], from: bigint, to?: bigint) => list.slice(Number(from), to === undefined ? undefined : Number(to)),
  indexOf(text: string, wanted: string, from = 0n) {
    if (from > BigInt(text.length)) return null;
    const at = text.indexOf(wanted, Number(from));
    return at < 0 ? null : BigInt(at);
  },
  find(list: unknown[], value: unknown) {
    const at = list.indexOf(value); // compares with ===
    return at < 0 ? null : BigInt(at);
  },
  has: (list: unknown[], value: unknown) => list.indexOf(value) >= 0,
  split: (text: string, by: string) => text.split(by),
  trim: (text: string) => text.replace(/^[ \t\r\n]+/, "").replace(/[ \t\r\n]+$/, ""),
  upper: (text: string) => text.replace(/[a-z]/g, (c) => c.toUpperCase()),
  lower: (text: string) => text.replace(/[A-Z]/g, (c) => c.toLowerCase()),
  repeat(text: string, count: bigint) {
    if (BigInt(text.length) * count > BigInt(LIMIT)) throw new TooLong();
    return text.length ? text.repeat(Number(count)) : "";
  },
  pad(text: string, size: bigint, by: string, start: boolean) {
    if (size > BigInt(LIMIT)) throw new TooLong();
    return start ? text.padStart(Number(size), by) : text.padEnd(Number(size), by);
  },
  replace: (text: string, from: string, to: string) => (from === "" ? text : small(text.split(from).join(to))),
  filled(count: bigint, value: unknown) {
    if (count > BigInt(LIMIT)) throw new TooLong();
    return new Array(Number(count)).fill(value);
  },
  push(list: unknown[], value: unknown) {
    list.push(value);
    return BigInt(small(list).length);
  },
  pop: (list: unknown[]) => (list.length ? list.pop() : null),
  sort: (list: any[]) => list.sort(H.order),
  parse(type: Int | "f64", text: string) {
    if (type === "f64") {
      if (!/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(text)) return null;
      return Number.isFinite(Number(text)) ? Number(text) : null;
    }
    if (!/^-?\d+$/.test(text)) return null;
    const value = BigInt(text);
    return value < low(type) || value > high(type) ? null : value;
  },
  abs(type: Int | "f64", x: bigint | number, mark: number) {
    return type === "f64" ? Math.abs(x as number) : H.fit(type, (x as bigint) < 0n ? -(x as bigint) : (x as bigint), "D0002", mark);
  },
  least: (a: any, b: any) => (typeof a === "number" ? Math.min(a, b) : a < b ? a : b),
  most: (a: any, b: any) => (typeof a === "number" ? Math.max(a, b) : a > b ? a : b),
};

// ------------------------------------------------------------------ generation

interface Variable {
  name: string;
  type: Type;
  frozen: boolean; // read-only: it came through a parameter without ref
  writable: boolean; // let
  shy?: boolean; // let with facts, which would be lost if a literal used it
}
// In the Types version, \u0001N\u0002 marks the position of defect number N.
interface Expr {
  ty: string;
  js: string;
  // The errors it would give inside checked: O, Z, R. L: has a function literal, and W, a wrap with modular arithmetic, which cannot be there.
  fails: string;
  // The same in JavaScript, when the result only reaches, through + - * & | ^ and the left side of <<, a wrap of that many
  // bits: in a type at least that wide, + - and * are not checked.
  free?: (width: number) => string;
}
interface Func {
  name: string;
  params: { name: string; type: Type; ref: boolean }[];
  result: Type | null;
}

const functionType = (f: Func): Type => ({ k: "func", params: f.params.map((p) => p.type), result: f.result! });
let passed = 0; // function names used as a value
let chained = 0; // methods called with ?.

// In place of a variable that cannot be used in a fragment.
const HIDDEN: Variable = { name: "", type: { k: "texts", name: "?", texts: [] }, frozen: true, writable: false };
const join2 = (...list: Expr[]) => [...new Set(list.map((e) => e.fails).join(""))].join("");

class Generator {
  state: number;
  names = 0;
  marks = 0;
  records: Record[] = [];
  functions: Func[] = [];
  scope: Variable[] = [];
  ty: string[] = [];
  js: string[] = [];
  indent = 0;
  loops = 0;
  result: Type | null = null;
  shown = new Map<string, string>();
  shows: string[] = [];
  texts: (Type & { k: "texts" })[] = [];
  unions: (Type & { k: "union" })[] = [];
  boxes = new Map<string, Record>();
  errors: Record[] = [];
  tables: { name: string; type: Type & { k: "array" } }[] = []; // constantes globais
  literals = 0; // function literals around it
  size = 0; // statements

  constructor(seed: number) {
    this.state = seed * 2654435761 + 54321;
  }
  below(n: number): number {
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
  name(prefix: string): string {
    const name = `${prefix}${this.names++}`;
    return name === "f64" || name === "f32" || (ints as string[]).includes(name) ? this.name(prefix) : name;
  }
  mark(): [string, number] {
    const id = this.marks++;
    return [`\u0001${id}\u0002`, id];
  }

  // -------- types

  scalar(): Type {
    const roll = this.below(10);
    return roll < 6 ? int(this.pick(ints)) : roll < 8 ? F64 : BOOLEAN;
  }
  type(depth: number): Type {
    const roll = this.below(100);
    if (roll < 25) return this.scalar();
    if (roll < 50 || depth <= 0) return STRING;
    if (roll < 58 && this.records.length) return { k: "object", record: this.pick(this.records) };
    if (roll < 72) {
      const kind = this.below(7);
      if (kind === 0) return this.pick(this.texts);
      if (kind < 3 && this.unions.length) return this.pick(this.unions);
      if (kind === 3) return { k: "map", key: this.key(), value: this.sure(this.type(depth - 1)) };
      if (kind === 4) return { k: "set", key: this.key() };
      if (kind === 5) return this.func2(depth);
      return this.box(this.sure(this.type(depth - 1)));
    }
    if (roll < 85) return array(this.type(depth - 1));
    const of = this.type(depth - 1);
    return of.k === "maybe" ? of : maybe(of);
  }

  key(): Type {
    const roll = this.below(10);
    return roll < 4 ? STRING : roll < 7 ? int(this.pick(ints)) : roll < 8 ? F64 : roll < 9 ? BOOLEAN : this.pick(this.texts);
  }
  sure(type: Type): Type {
    return type.k === "maybe" ? type.of : type;
  }
  func2(depth: number): Type {
    const known = this.functions.filter((f) => f.result && !f.params.some((p) => p.ref));
    if (known.length && this.chance(50)) { // that of a function of the program, so that its name can serve as a value
      return functionType(this.pick(known));
    }
    const params: Type[] = [];
    for (let n = this.below(3); n > 0; n--) params.push(this.type(depth - 1));
    return { k: "func", params, result: this.type(depth - 1) };
  }
  box(of: Type): Type {
    const name = `Box<${named(of)}>`;
    let record = this.boxes.get(name);
    if (!record) {
      record = { name, fields: [{ name: "value", type: of, readonly: false }, { name: "more", type: array(of), readonly: false }] };
      this.boxes.set(name, record);
    }
    return { k: "object", record };
  }

  // -------- expressions

  // A function literal. The body is an expression or a block with statements.
  lambda(params: Type[], result: Type, depth: number, written = true): Expr {
    const list = params.map((type) => ({ name: this.name("x"), type }));
    const outer = this.scope;
    // only what has no facts: those of a let would be lost in the whole program
    this.scope = [
      ...outer.filter((v) => !v.shy),
      ...list.map((p): Variable => ({ ...p, frozen: !plainType(p.type), writable: false })),
    ];
    this.literals++;
    const head = `(${list.map((p) => (written ? `${p.name}: ${named(p.type)}` : p.name)).join(", ")})${written ? `: ${named(result)}` : ""}`;
    const names = list.map((p) => p.name).join(", ");
    let made: Expr;
    if (this.chance(75) || this.literals > 1) {
      const body = this.expr(result, depth - 1, written);
      const text = body.ty.startsWith("{") ? `(${body.ty})` : body.ty;
      made = { ty: `${head} => ${text}`, js: `((${names}) => H.inside(() => ${body.js}))`, fails: "L" };
    } else {
      const before = [this.ty, this.js, this.indent, this.result, this.loops] as const;
      [this.ty, this.js, this.indent, this.result, this.loops] = [[], [], 0, result, 0];
      this.block(3, 1);
      const value = this.expr(result, depth - 1, written);
      made = { ty: `${head} => {\n${this.ty.join("\n")}\nreturn ${value.ty}; }`, js: `((${names}) => H.inside(() => {\n${this.js.join("\n")}\nreturn ${value.js}; }))`, fails: "L" };
      [this.ty, this.js, this.indent, this.result, this.loops] = before as any;
    }
    this.literals--;
    this.scope = outer;
    return made;
  }
  // An array that is somewhere, with any element.
  someArray(mutable: boolean): [Expr, Type] | null {
    const lists = this.scope.filter((v) => v.type.k === "array" && !(mutable && v.frozen));
    if (!lists.length) return null;
    const v = this.pick(lists);
    return [{ ty: v.name, js: v.name, fails: "" }, (v.type as { of: Type }).of];
  }

  literal(type: Type, typed: boolean): Expr {
    const plain = (ty: string, js = ty): Expr => ({ ty, js, fails: "" });
    if (type.k === "boolean") return plain(this.pick(["true", "false"]));
    if (type.k === "string") return this.text();
    if (type.k === "texts") {
      const text = `"${this.pick(type.texts)}"`;
      return plain(typed ? text : `same<${type.name}>(${text})`, bytes(text));
    }
    if (type.k === "f64") {
      const value = this.pick([0, 1, -1, 0.5, -2.25, 1e21, 1e-7, 123456.789, 3, 100, 0.1, 5e-324, 1.7976931348623157e308, this.below(100000) / 64, this.below(1000)]);
      let text = String(value).replace("e+", "e");
      if (!/[.e]/.test(text)) text += ".0";
      return plain(typed ? text : `f64(${text})`, `(${value})`);
    }
    if (type.k === "int") {
      const roll = this.below(12);
      let value = BigInt(this.below(10));
      if (roll < 2) value = BigInt(this.below(100));
      else if (roll < 3) value = this.chance(50) ? high(type.name) : low(type.name);
      else if (roll < 4 && signed(type.name)) value = -value;
      return plain(typed ? String(value) : `${type.name}(${value})`, `(${value}n)`);
    }
    throw new Error("sem literal");
  }
  text(): Expr {
    let ty = "";
    let raw = "";
    for (let n = this.below(this.chance(85) ? 6 : 20); n > 0; n--) {
      const [t, r] = this.pick([["a", "a"], ["b", "b"], ["Z", "Z"], [" ", " "], ["é", "é"], ["\\n", "\n"], ["\\t", "\t"], ['\\"', '"'], ["\\\\", "\\"], ["0", "0"], ["7", "7"], [",", ","], ["-", "-"], [".", "."], ["€", "€"]]);
      ty += t;
      raw += r;
    }
    return { ty: `"${ty}"`, js: JSON.stringify(bytes(raw)), fails: "" };
  }

  visible(type: Type, mutable: boolean): Variable[] {
    return this.scope.filter((v) => same(v.type, type) && !(mutable && v.frozen));
  }
  // A variable, a field or an element of the requested type, or null if there is none.
  place(type: Type, mutable: boolean, depth: number): Expr | null {
    const found = this.visible(type, mutable);
    if (found.length && (depth <= 0 || this.chance(50))) {
      const v = this.pick(found);
      return { ty: v.name, js: v.name, fails: "" };
    }
    if (depth <= 0) return null;
    const roots = this.scope.filter(
      (v) => !(mutable && v.frozen) && ((v.type.k === "object" && v.type.record.fields.some((f) => same(f.type, type))) || (v.type.k === "array" && same(v.type.of, type))),
    );
    if (roots.length) {
      const v = this.pick(roots);
      return this.member({ ty: v.name, js: v.name, fails: "" }, v.type, type);
    }
    const record = this.records.filter((r) => r.fields.some((f) => same(f.type, type)));
    if (record.length && this.chance(50)) {
      const owner: Type = { k: "object", record: this.pick(record) };
      const base = this.place(owner, mutable, depth - 1);
      if (base) return this.member(base, owner, type);
    }
    return found.length ? { ty: found[0]!.name, js: found[0]!.name, fails: "" } : null;
  }
  // A field or element of that type.
  member(base: Expr, owner: Type, type: Type): Expr {
    if (owner.k === "object") {
      const f = this.pick(owner.record.fields.filter((x) => same(x.type, type)));
      return { ty: `${base.ty}.${f.name}`, js: `${base.js}.${f.name}`, fails: base.fails };
    }
    const index = this.index(base);
    const [m, id] = this.mark();
    return { ty: `${base.ty}${m}[${index.ty}]`, js: `H.item(${base.js}, ${index.js}, ${id})`, fails: join2(base, index) };
  }
  // An index that almost always exists, if the array or string is not empty.
  index(base: Expr): Expr {
    if (this.chance(25)) return this.literal(USIZE, true);
    if (this.chance(10)) return this.expr(int(this.pick(["u8", "u16", "u32", "u64", "usize"])), 1, false);
    const a = this.expr(USIZE, 1, false);
    const [m, id] = this.mark();
    return { ty: `${a.ty} ${m}% ${base.ty}.length`, js: `H.math("%", "usize", ${a.js}, H.length(${base.js}), ${id})`, fails: [...new Set(`${join2(a, base)}Z`)].join("") };
  }
  // An expression whose type really is T | null, which serves for ?? and !.
  source(of: Type, mutable: boolean, depth: number): Expr | null {
    const roll = this.below(10);
    if (of.k === "int" && of.name === "usize" && roll < 5) {
      if (this.chance(60)) {
        const [a, b] = [this.expr(STRING, depth - 1, false), this.expr(STRING, depth - 1, false)];
        if (this.chance(50)) return { ty: this.method(this.receiver(a), `indexOf(${b.ty})`, true), js: `H.indexOf(${a.js}, ${b.js})`, fails: join2(a, b) };
        const from = this.expr(USIZE, 1, true);
        return { ty: this.method(this.receiver(a), `indexOf(${b.ty}, ${from.ty})`, true), js: `H.indexOf(${a.js}, ${b.js}, ${from.js})`, fails: join2(a, b, from) };
      }
      const element = this.chance(50) ? STRING : this.scalar();
      const list = this.place(array(element), false, 1);
      if (list) {
        const value = this.expr(element, 1, true);
        return { ty: this.method(list.ty, `indexOf(${value.ty})`, true), js: `H.find(${list.js}, ${value.js})`, fails: join2(list, value) };
      }
    }
    if (roll > 6 && this.chance(60)) {
      const maps = this.scope.filter((v) => v.type.k === "map" && same(v.type.value, of) && !(mutable && v.frozen));
      if (maps.length) {
        const v = this.pick(maps);
        const key = this.expr((v.type as { key: Type }).key, 1, true);
        return { ty: this.method(v.name, `get(${key.ty})`, true), js: `H.get(${v.name}, ${key.js})`, fails: key.fails };
      }
      const list = this.place(array(of), mutable, 1);
      if (list) {
        const f = this.lambda(this.chance(70) ? [of] : [of, USIZE], BOOLEAN, 2, this.chance(50));
        const [m, id] = this.mark();
        return { ty: this.method(this.receiver(list), `${m}find(${f.ty})`, true), js: `H.first(${list.js}, ${id}, ${f.js})`, fails: join2(list, f) };
      }
    }
    if (roll > 5 && this.chance(60)) { // ?.
      const owners = this.scope.filter((v) => v.type.k === "maybe" && !(mutable && v.frozen)
        && ((v.type.of.k === "object" && v.type.of.record.fields.some((f) => same(this.sure(f.type), of))) || (v.type.of.k === "array" && same(this.sure(v.type.of.of), of))));
      if (owners.length) {
        const v = this.pick(owners);
        const inner = (v.type as { of: Type }).of;
        if (inner.k === "object") {
          const f = this.pick(inner.record.fields.filter((x) => same(this.sure(x.type), of)));
          return { ty: `${v.name}?.${f.name}`, js: `(${v.name}?.${f.name} ?? null)`, fails: "" };
        }
        const at = this.literal(USIZE, true);
        const [m, id] = this.mark();
        return { ty: `${v.name}?.${m}[${at.ty}]`, js: `(${v.name} === null ? null : H.item(${v.name}, ${at.js}, ${id}))`, fails: "" };
      }
    }
    if ((of.k === "int" || of.k === "f64") && roll < 8) {
      const s = this.expr(STRING, depth - 1, true);
      const type = of.k === "int" ? of.name : "f64";
      return { ty: `parse<${type}>(${s.ty})`, js: `H.parse("${type}", ${s.js})`, fails: s.fails };
    }
    return this.call(maybe(of), depth) ?? this.place(maybe(of), mutable, depth);
  }
  // A call of a function without a ref parameter, which therefore changes nothing.
  call(type: Type, depth: number): Expr | null {
    const values = this.scope.filter((v) => v.type.k === "func" && same(v.type.result, type));
    if (values.length && depth > 0 && this.chance(60)) {
      const v = this.pick(values);
      const args = (v.type as { params: Type[] }).params.map((x) => this.expr(x, depth - 1, true));
      return { ty: `${v.name}(${args.map((a) => a.ty).join(", ")})`, js: `${v.name}(${args.map((a) => a.js).join(", ")})`, fails: join2(...args) };
    }
    const found = this.functions.filter((f) => f.result && same(f.result, type) && !f.params.some((p) => p.ref));
    if (!found.length || depth <= 0 || this.chance(50)) return null;
    return this.callOf(this.pick(found), depth);
  }
  callOf(f: Func, depth: number): Expr {
    const args = f.params.map((p) => {
      const value = p.ref ? this.place(p.type, true, 1)! : this.expr(p.type, depth - 1, true);
      return p.ref ? { ...value, ty: `ref ${value.ty}` } : value;
    });
    return { ty: `${f.name}(${args.map((a) => a.ty).join(", ")})`, js: `${f.name}(${args.map((a) => a.js).join(", ")})`, fails: join2(...args) };
  }
  // Sometimes through ?., of a value that only the type says can be null.
  method(receiver: string, call: string, mayBeNull = false) {
    if (!this.chance(12)) return `${receiver}.${call}`;
    chained++;
    return `maybe(${receiver})?.${call}${mayBeNull ? "" : "!"}`;
  }
  receiver(e: Expr) {
    return /^[\w."]*$/.test(e.ty) ? e.ty : `(${e.ty})`;
  }

  // typed: the context gives the type. mutable: whoever receives the value has to be able to change it.
  expr(type: Type, depth: number, typed: boolean, mutable = false): Expr {
    const inner = this.make(type, depth, typed, mutable);
    return /^[\w.]*$/.test(inner.ty) || /^[\w]+\([^()]*\)$/.test(inner.ty) || typed ? inner : { ...inner, ty: `(${inner.ty})` };
  }
  // An element of a global constant, or a copy of it.
  table(type: Type): Expr | null {
    const { name, type: whole } = this.pick(this.tables);
    let base: Expr = { ty: name, js: name, fails: "" };
    let at: Type & { k: "array" } = whole;
    if (at.of.k === "array" && !same(at, type)) {
      base = this.member(base, at, at.of);
      at = at.of;
    }
    if (same(at.of, type)) return this.member(base, at, type);
    if (!same(at, type) || at.of.k === "array") return null; // the rows of a table cannot change
    const [a, b] = [this.below(4), this.below(9)];
    return { ty: this.method(base.ty, `slice(${a}, ${b})`), js: `H.slice(${base.js}, ${a}n, ${b}n)`, fails: base.fails };
  }
  addTable() {
    const of = this.chance(20) ? this.pick(this.texts) : this.chance(30) ? STRING : this.scalar();
    const line = () => Array.from({ length: this.below(6) }, () => this.literal(of, true));
    const name = this.name("K");
    const list = (items: Expr[], part: "ty" | "js") => `[${items.map((e) => e[part]).join(", ")}${part === "ty" && items.length && this.chance(20) ? "," : ""}]`;
    if (this.chance(70)) {
      const items = line();
      this.ty.push(`const ${name}: readonly ${named(of)}[] = ${list(items, "ty")};`);
      this.js.push(`const ${name} = ${list(items, "js")};`);
      this.tables.push({ name, type: { k: "array", of } });
    } else {
      const rows = Array.from({ length: this.below(4) }, line);
      this.ty.push(`const ${name}: readonly (readonly ${named(of)}[])[] = [${rows.map((row) => list(row, "ty")).join(", ")}];`);
      this.js.push(`const ${name} = [${rows.map((row) => list(row, "js")).join(", ")}];`);
      this.tables.push({ name, type: { k: "array", of: { k: "array", of } } });
    }
  }
  make(type: Type, depth: number, typed: boolean, mutable: boolean): Expr {
    if (depth > 0 && this.tables.length && this.chance(8)) {
      const found = this.table(type);
      if (found) return found;
    }
    if (this.chance(depth <= 0 ? 70 : 25)) {
      const found = this.place(type, mutable, depth);
      if (found) return found;
    }
    const value = this.call(type, depth);
    if (value) return value;
    if (type.k === "maybe") {
      if (!typed) throw new Error("null sem contexto");
      if (depth < 0 || this.chance(depth === 0 ? 80 : 25)) return { ty: "null", js: "null", fails: "" };
      const found = this.chance(40) ? this.source(type.of, mutable, depth) : null;
      return found ?? this.make(type.of, depth - 1, true, mutable);
    }
    if (depth > 0) {
      const roll = this.below(100);
      if (roll < 3 && typed && type.k !== "func") {
        const [a, b, c] = [this.expr(type, depth - 1, true, mutable), this.expr(type, depth - 1, true, mutable), this.expr(BOOLEAN, depth - 1, true)];
        return { ty: `choose<${named(type)}>(${a.ty}, ${b.ty}, ${c.ty})`, js: `choose(${a.js}, ${b.js}, ${c.js})`, fails: join2(a, b, c) };
      }
      if (roll < 10) {
        const [a, b, c] = [this.expr(BOOLEAN, depth - 1, false), this.expr(type, depth - 1, typed, mutable), this.expr(type, depth - 1, typed, mutable)];
        return { ty: `${a.ty} ? ${b.ty} : ${c.ty}`, js: `(${a.js} ? ${b.js} : ${c.js})`, fails: join2(a, b, c) };
      }
      if (roll < 20) {
        const a = this.source(type, mutable, depth);
        if (a) {
          if (this.chance(8)) {
            const [m, id] = this.mark();
            return { ty: `${this.receiver(a)}${m}!`, js: `H.sure(${a.js}, ${id})`, fails: a.fails };
          }
          const b = this.expr(type, depth - 1, typed || isScalar(type), mutable);
          return { ty: `${a.ty} ?? (${b.ty})`, js: `(${a.js} ?? ${b.js})`, fails: join2(a, b) };
        }
      }
    }
    switch (type.k) {
      case "int": return this.integer(type, depth, typed);
      case "f64": return this.float(depth, typed);
      case "boolean": return this.boolean(depth);
      case "string": return this.string(depth);
      case "object": return this.object(type, depth, typed);
      case "array": return this.array(type, depth, typed, mutable);
      case "texts": return this.literal(type, typed);
      case "union": {
        const value = this.object({ k: "object", record: this.pick(type.cases) }, depth, true);
        return typed ? value : { ...value, ty: `same<${type.name}>(${value.ty})` };
      }
      case "map": {
        const list = typed ? null : this.place(array(type.key), false, 1);
        if (!list || depth <= 0) return { ty: `new ${named(type)}()`, js: `H.made("map")`, fails: "" };
        const value = this.expr(type.value, depth - 1, true, true);
        return { ty: `group<${named(type.key)}, ${named(type.value)}>(${list.ty}, ${value.ty})`, js: `group(${list.js}, ${value.js})`, fails: join2(list, value) };
      }
      case "set": {
        const list = this.expr(array(type.key), depth - 1, true);
        return { ty: `new ${named(type)}(${list.ty})`, js: `H.made("set", ${list.js})`, fails: list.fails };
      }
      case "func": {
        const known = this.functions.filter((f) => f.result && same(functionType(f), type) && !f.params.some((p) => p.ref));
        if (known.length && this.chance(60)) {
          const { name } = this.pick(known);
          passed++;
          return { ty: typed ? name : `same<${named(type)}>(${name})`, js: name, fails: "L" };
        }
        const value = this.lambda(type.params, type.result, depth, true);
        return typed ? { ...value, ty: `(${value.ty})` } : { ...value, ty: `same<${named(type)}>(${value.ty})` };
      }
    }
  }
  integer(type: Type & { k: "int" }, depth: number, typed: boolean): Expr {
    const t = type.name;
    const roll = this.below(100);
    if (depth <= 0 || roll < 15) return this.literal(type, typed);
    if (t === "usize" && roll < 25) {
      const found = this.scope.filter((v) => v.type.k === "map" || v.type.k === "set");
      if (found.length) {
        const v = this.pick(found);
        return { ty: `${v.name}.size`, js: `H.size(${v.name})`, fails: "" };
      }
      const list = this.someArray(false);
      if (list && this.literals < 2) {
        const f = this.lambda([list[1]], BOOLEAN, 2, true);
        if (list[1].k !== "maybe") return { ty: `count(${list[0].ty}, ${f.ty})`, js: `count(${list[0].js}, ${f.js})`, fails: "L" };
      }
    }
    if (roll > 94 && this.literals < 2) {
      const list = this.someArray(false);
      if (list) {
        const start = this.expr(type, 1, false);
        const f = this.lambda([type, list[1]], type, 2, this.chance(50));
        const [m, id] = this.mark();
        return { ty: this.method(list[0].ty, `${m}reduce(${f.ty}, ${start.ty})`), js: `H.reduce(${list[0].js}, ${id}, ${f.js}, ${start.js})`, fails: join2(start, f) };
      }
    }
    if (t === "i32" && roll < 25) {
      const by = this.pick([STRING, F64, int(this.pick(ints))]);
      const [a, b] = [this.expr(by, depth - 1, false), this.expr(by, depth - 1, false)];
      return { ty: `compare(${a.ty}, ${b.ty})`, js: `H.compare(${a.js}, ${b.js})`, fails: join2(a, b) };
    }
    if (t === "usize" && roll < 45) {
      const base = this.chance(50) ? this.expr(STRING, depth - 1, false) : (this.place(array(this.pick([STRING, U8, F64, ...this.scope.flatMap((v) => (v.type.k === "array" ? [v.type.of] : []))])), false, 1) ?? this.expr(STRING, depth - 1, false));
      return { ty: `${this.receiver(base)}.length`, js: `H.length(${base.js})`, fails: base.fails };
    }
    if (t === "u8" && roll < 45) {
      const s = this.place(STRING, false, 1);
      if (s) {
        const index = this.index(s);
        const [m, id] = this.mark();
        return { ty: `${s.ty}${m}[${index.ty}]`, js: `H.byte(${s.js}, ${index.js}, ${id})`, fails: join2(s, index) };
      }
    }
    if (roll < 55) {
      const from = this.chance(90) ? int(this.pick(ints)) : F64;
      const a = this.expr(from, depth - 1, false);
      const inner = a.free?.(bits(t)) ?? a.js;
      if (from.k === "int" && this.chance(85)) return { ty: `wrap<${t}>(${a.ty})`, js: `H.wrap("${t}", ${inner})`, fails: join2(a, { ty: "", js: "", fails: inner === a.js ? "" : "W" }) };
      const [m, id] = this.mark();
      const mayFail = from.k !== "int" || low(from.name) < low(t) || high(from.name) > high(t);
      return { ty: `${m}${t}(${a.ty})`, js: `H.convert("${t}", ${a.js}, ${id})`, fails: mayFail ? join2(a, { ty: "", js: "", fails: "R" }) : a.fails };
    }
    if (roll < 62) {
      const [a, b] = [this.expr(type, depth - 1, false), this.expr(type, depth - 1, typed)];
      const f = this.pick(["min", "max"]);
      return { ty: `Math.${f}(${a.ty}, ${b.ty})`, js: `H.${f === "min" ? "least" : "most"}(${a.js}, ${b.js})`, fails: join2(a, b) };
    }
    if (roll < 66) {
      const a = this.expr(type, depth - 1, false);
      const [m, id] = this.mark();
      return { ty: `${m}Math.abs(${a.ty})`, js: `H.abs("${t}", ${a.js}, ${id})`, fails: signed(t) ? join2(a, { ty: "", js: "", fails: "O" }) : a.fails };
    }
    const op = this.pick(["+", "-", "*", "&", "|", "^", "&", "|", "^", "+", "/", "%", ">>", "<<"]);
    const a = this.expr(type, depth - 1, false);
    const b = "/%<>".includes(op[0]!) && this.chance(90) ? { ty: String(1 + this.below(7)), js: "", fails: "" } : this.expr(type, depth - 1, false);
    if (b.js === "") b.js = `${b.ty}n`;
    const [m, id] = this.mark();
    const own = "&|^".includes(op) ? "" : op === "<<" || op === ">>" ? "R" : op === "/" || op === "%" ? (signed(t) ? "OZ" : "Z") : "O";
    const js = `H.math("${op}", "${t}", ${a.js}, ${b.js}, ${id})`;
    const free = (width: number) => {
      const [x, y] = [a, b].map((e) => (e.free ? e.free(width) : e.js));
      if ("+-*".includes(op)) return bits(t) >= width ? `(${x} ${op} ${y})` : js;
      return "&|^".includes(op) || op === "<<" ? `H.math("${op}", "${t}", ${x}, ${op === "<<" ? b.js : y}, ${id})` : js;
    };
    return { ty: `${a.ty} ${m}${op} ${b.ty}`, js, free, fails: join2(a, b, { ty: "", js: "", fails: own }) };
  }
  float(depth: number, typed: boolean): Expr {
    const roll = this.below(100);
    if (depth <= 0 || roll < 15) return this.literal(F64, typed);
    if (roll < 30) {
      const a = this.expr(int(this.pick(ints)), depth - 1, false);
      return { ty: `f64(${a.ty})`, js: `Number(${a.js})`, fails: a.fails };
    }
    const a = this.expr(F64, depth - 1, false);
    if (roll < 50) {
      const f = this.pick(["sqrt", "floor", "ceil", "trunc", "abs"]);
      return { ty: `Math.${f}(${a.ty})`, js: `Math.${f}(${a.js})`, fails: a.fails };
    }
    const b = this.expr(F64, depth - 1, false);
    if (roll < 60) {
      const f = this.pick(["min", "max"]);
      return { ty: `Math.${f}(${a.ty}, ${b.ty})`, js: `Math.${f}(${a.js}, ${b.js})`, fails: join2(a, b) };
    }
    const op = this.pick(["+", "-", "*", "/"]);
    return { ty: `${a.ty} ${op} ${b.ty}`, js: `(${a.js} ${op} ${b.js})`, fails: join2(a, b) };
  }
  boolean(depth: number): Expr {
    const roll = this.below(100);
    if (depth <= 0 || roll < 5) return this.literal(BOOLEAN, true);
    if (roll < 20) {
      const [a, b] = [this.expr(BOOLEAN, depth - 1, false), this.expr(BOOLEAN, depth - 1, false)];
      const op = this.pick(["&&", "||"]);
      return { ty: `${a.ty} ${op} ${b.ty}`, js: `(${a.js} ${op} ${b.js})`, fails: join2(a, b) };
    }
    if (roll < 25) {
      const a = this.expr(BOOLEAN, depth - 1, false);
      return { ty: `!(${a.ty})`, js: `!(${a.js})`, fails: a.fails };
    }
    if (roll < 28) {
      const found = this.scope.filter((v) => v.type.k === "map" || v.type.k === "set");
      if (found.length) {
        const v = this.pick(found);
        const key = this.expr((v.type as { key: Type }).key, 1, true);
        return { ty: this.method(v.name, `has(${key.ty})`), js: `${v.name}.has(${key.js})`, fails: key.fails };
      }
    }
    if (roll < 33 && this.literals < 2) {
      const list = this.someArray(false);
      if (list) {
        const f = this.lambda([list[1]], BOOLEAN, 2, this.chance(50));
        const how = this.pick(["some", "every"]);
        const [m, id] = this.mark();
        return { ty: this.method(list[0].ty, `${m}${how}(${f.ty})`), js: `H.${how}(${list[0].js}, ${id}, ${f.js})`, fails: "L" };
      }
    }
    if (roll < 36) {
      const type = this.pick(this.texts);
      const found = this.place(type, false, 1);
      if (found) {
        const other = this.place(type, false, 0);
        const text = `"${this.pick(type.texts)}"`;
        const b = other && this.chance(30) ? other : { ty: text, js: bytes(text), fails: "" };
        // same, because a fact could make the text impossible
        return { ty: `same(${found.ty}) === ${b.ty}`, js: `(${found.js} === ${b.js})`, fails: join2(found, b) };
      }
    }
    if (roll < 40) {
      const [a, b] = [this.expr(STRING, depth - 1, false), this.expr(STRING, depth - 1, false)];
      if (this.chance(25)) {
        const at = this.expr(USIZE, 1, true);
        return { ty: this.method(this.receiver(a), `startsWith(${b.ty}, ${at.ty})`), js: `H.startsWith(${a.js}, ${b.js}, ${at.js})`, fails: join2(a, b, at) };
      }
      const [ty, js] = this.pick([["includes", "includes"], ["startsWith", "startsWith"], ["endsWith", "endsWith"]]);
      return { ty: this.method(this.receiver(a), `${ty}(${b.ty})`), js: `${a.js}.${js}(${b.js})`, fails: join2(a, b) };
    }
    if (roll < 48) {
      const element = this.chance(50) ? STRING : this.scalar();
      const list = this.place(array(element), false, 1);
      if (list) {
        const value = this.expr(element, 1, true);
        return { ty: this.method(list.ty, `includes(${value.ty})`), js: `H.has(${list.js}, ${value.js})`, fails: join2(list, value) };
      }
    }
    if (roll < 65) {
      const nullable = this.scope.filter((v) => v.type.k === "maybe");
      if (nullable.length) {
        const v = this.pick(nullable);
        const op = this.pick(["===", "!=="]);
        const of = (v.type as Type & { k: "maybe" }).of;
        const b = this.chance(60) || of.k === "func" ? { ty: "null", js: "null", fails: "" } : (this.place(v.type, false, 1) ?? (isScalar(of) || of.k === "string" ? this.expr(of, 1, false) : { ty: "null", js: "null", fails: "" }));
        // the comparison with true hides from the compiler that it says something about the variable
        return { ty: b.ty === "null" ? `(${v.name} ${op} null) === true` : `${v.name} ${op} ${b.ty}`, js: `(${v.name} ${op} ${b.js})`, fails: b.fails };
      }
    }
    if (roll < 72) {
      const managed = this.scope.filter((v) => v.type.k === "object" || v.type.k === "array");
      if (managed.length) {
        const v = this.pick(managed);
        const b = this.place(v.type, false, 1)!;
        return { ty: `${v.name} === ${b.ty}`, js: `(${v.name} === ${b.js})`, fails: b.fails };
      }
    }
    const type = this.chance(35) ? STRING : this.chance(75) ? int(this.pick(ints)) : F64;
    const op = this.pick(["===", "!==", "<", "<=", ">", ">="]);
    const [a, b] = [this.expr(type, depth - 1, false), this.expr(type, depth - 1, false)];
    // Before another argument, a < b, c > (d) would be the call a<b, c>(d), which the language refuses.
    const isType = op === "<" && /^("(\\.|[^"\\])*"|[\w.]+)$/.test(b.ty);
    const ty = `${a.ty} ${op} ${b.ty}`;
    return { ty: isType ? `(${ty})` : ty, js: `(${a.js} ${op} ${b.js})`, fails: join2(a, b) };
  }
  string(depth: number): Expr {
    const roll = this.below(100);
    if (depth <= 0 || roll < 12) return this.text();
    if (roll < 30) {
      const [a, b] = [this.expr(STRING, depth - 1, false), this.expr(STRING, depth - 1, false)];
      return { ty: `${a.ty} + ${b.ty}`, js: `H.concat(${a.js}, ${b.js})`, fails: join2(a, b) };
    }
    if (roll < 52) {
      let ty = "";
      const js: string[] = [];
      const parts: Expr[] = [];
      for (let n = 1 + this.below(4); n > 0; n--) {
        if (this.chance(40)) {
          ty += "x: ";
          js.push('"x: "');
        }
        const part = this.expr(this.chance(40) ? STRING : this.scalar(), depth - 1, false);
        parts.push(part);
        ty += `\${${part.ty}}`;
        js.push(part.js);
      }
      return { ty: `\`${ty}\``, js: `H.concat(${js.join(", ")})`, fails: join2(...parts) };
    }
    if (roll < 57) {
      const a = this.expr(F64, depth - 1, false);
      const n = this.chance(95) ? { ty: String(this.below(8)), js: "", fails: "" } : this.expr(USIZE, 1, true);
      const [m, id] = this.mark();
      return { ty: `${this.receiver(a)}.${m}toFixed(${n.ty})`, js: `H.fixed(${a.js}, ${n.js || `${n.ty}n`}, ${id})`, fails: join2(a, n) };
    }
    if (roll < 63) {
      const list = this.expr(array(STRING), depth - 1, false);
      const by = this.expr(STRING, 0, false);
      if (!/^\(?\[/.test(list.ty)) return { ty: this.method(this.receiver(list), `join(${by.ty})`), js: `small(${list.js}.join(${by.js}))`, fails: join2(list, by) };
    }
    const s = this.expr(STRING, depth - 1, false);
    const on = this.receiver(s);
    const count = (limit: number): Expr => {
      const n = String(this.below(limit));
      return this.chance(80) ? { ty: n, js: `${n}n`, fails: "" } : this.expr(USIZE, 1, true);
    };
    if (roll < 73) {
      const [a, b] = [count(6), count(12)];
      return this.chance(50)
        ? { ty: this.method(on, `slice(${a.ty})`), js: `H.slice(${s.js}, ${a.js})`, fails: join2(s, a) }
        : { ty: this.method(on, `slice(${a.ty}, ${b.ty})`), js: `H.slice(${s.js}, ${a.js}, ${b.js})`, fails: join2(s, a, b) };
    }
    if (roll < 81) {
      const [ty, js] = this.pick([["trim", "trim"], ["toUpperCase", "upper"], ["toLowerCase", "lower"]]);
      return { ty: this.method(on, `${ty}()`), js: `H.${js}(${s.js})`, fails: s.fails };
    }
    if (roll < 86) {
      const n = count(5);
      return { ty: this.method(on, `repeat(${n.ty})`), js: `H.repeat(${s.js}, ${n.js})`, fails: join2(s, n) };
    }
    if (roll < 94) {
      const start = this.chance(50);
      const n = count(12);
      const by = this.chance(50) ? this.expr(STRING, 0, true) : null;
      return { ty: `${on}.${start ? "padStart" : "padEnd"}(${n.ty}${by ? `, ${by.ty}` : ""})`, js: `H.pad(${s.js}, ${n.js}, ${by ? by.js : '" "'}, ${start})`, fails: join2(s, n, ...(by ? [by] : [])) };
    }
    const [a, b] = [this.expr(STRING, 0, true), this.expr(STRING, depth - 1, true)];
    return { ty: this.method(on, `replaceAll(${a.ty}, ${b.ty})`), js: `H.replace(${s.js}, ${a.js}, ${b.js})`, fails: join2(s, a, b) };
  }
  object(type: Type & { k: "object" }, depth: number, typed: boolean): Expr {
    // without context, only through a function that creates it
    const fields = type.record.fields.map((f) => ({ f, value: this.expr(f.type, depth - 1, true, true) }));
    if (this.chance(30)) fields.reverse();
    const tag = type.record.tag ? [`kind: "${type.record.tag}"`] : [];
    const base = depth > 0 && this.chance(25) ? this.place(type, true, 1) : null; // { ...base, fields }
    const kept = base ? fields.filter(() => this.chance(40)) : fields;
    const [open, openJs] = base ? [[`...${base.ty}`], [`...${base.js}`]] : [tag, tag];
    const ty = `{ ${[...open, ...kept.map((x) => `${x.f.name}: ${x.value.ty}`)].join(", ")} }`;
    const js = `{ ${[...openJs, ...kept.map((x) => `${x.f.name}: ${x.value.js}`)].join(", ")} }`;
    if (base) return { ty: typed ? ty : `same<${type.record.name}>(${ty})`, js: `(${js})`, fails: join2(base, ...kept.map((x) => x.value)) };
    return { ty: typed ? ty : `same<${type.record.name}>(${ty})`, js: `(${js})`, fails: join2(...fields.map((x) => x.value)) };
  }
  array(type: Type & { k: "array" }, depth: number, typed: boolean, mutable: boolean): Expr {
    if (depth <= 0 && typed) return { ty: "[]", js: "[]", fails: "" };
    const roll = this.below(100);
    if (depth > 0 && type.of.k === "string" && roll < 30) {
      const [s, by] = [this.expr(STRING, depth - 1, false), this.expr(STRING, 0, true)];
      return { ty: this.method(this.receiver(s), `split(${by.ty})`), js: `H.split(${s.js}, ${by.js})`, fails: join2(s, by) };
    }
    if (depth > 0 && roll > 60 && this.chance(50) && this.literals < 2) {
      const kind = this.below(4);
      const source = this.someArray(false);
      if (kind === 0 && source) {
        const f = this.lambda(this.chance(70) ? [source[1]] : [source[1], USIZE], type.of, depth, true);
        const [m, id] = this.mark();
        return { ty: this.method(source[0].ty, `${m}map(${f.ty})`), js: `H.map(${source[0].js}, ${id}, ${f.js})`, fails: "L" };
      }
      const list = this.place(type, mutable, 1);
      if (kind === 1 && list) {
        const f = this.lambda([type.of], BOOLEAN, 2, this.chance(50));
        const [m, id] = this.mark();
        return { ty: this.method(list.ty, `${m}filter(${f.ty})`), js: `H.filter(${list.js}, ${id}, ${f.js})`, fails: join2(list, f) };
      }
      const colls = this.scope.filter((v) => !(mutable && v.frozen) && ((v.type.k === "map" && (same(v.type.key, type.of) || same(v.type.value, type.of))) || (v.type.k === "set" && same(v.type.key, type.of))));
      if (kind === 2 && colls.length) {
        const v = this.pick(colls);
        const how = v.type.k === "map" && same(v.type.key, type.of) ? "keys" : "values";
        return { ty: this.method(v.name, `${how}()`), js: `[...${v.name}.${how}()]`, fails: "" };
      }
      if (list && typed) {
        const more = this.expr(type.of, depth - 1, true, true);
        const other = this.chance(50) ? this.place(type, mutable, 1) : null;
        return { ty: `[...${list.ty}, ${more.ty}${other ? `, ...${other.ty}` : ""}]`, js: `small([...${list.js}, ${more.js}${other ? `, ...${other.js}` : ""}])`, fails: join2(list, more, ...(other ? [other] : [])) };
      }
    }
    if (roll < 45) {
      const list = this.place(type, mutable, 1);
      if (list) {
        const [a, b] = [this.below(4), this.below(9)];
        return { ty: this.method(list.ty, `slice(${a}, ${b})`), js: `H.slice(${list.js}, ${a}n, ${b}n)`, fails: list.fails };
      }
    }
    if (roll < 60 || !typed) {
      const n = this.below(6);
      const value = this.expr(type.of, depth - 1, true, true);
      return { ty: `new Array<${named(type.of)}>(${n}).fill(${value.ty})`, js: `H.filled(${n}n, ${value.js})`, fails: value.fails };
    }
    const items: Expr[] = [];
    for (let n = this.below(5); n > 0; n--) items.push(this.expr(type.of, depth - 1, true, true));
    return { ty: `[${items.map((e) => e.ty).join(", ")}]`, js: `[${items.map((e) => e.js).join(", ")}]`, fails: join2(...items) };
  }

  // -------- statements

  put(ty: string, js = ty) {
    const space = "  ".repeat(this.indent);
    this.ty.push(space + ty);
    this.js.push(space + js);
  }
  block(size: number, depth: number, extra: Variable[] = []) {
    const start = this.scope.length;
    this.scope.push(...extra);
    this.indent++;
    for (let n = 1 + this.below(size); n > 0; n--) this.statement(depth);
    this.indent--;
    this.scope.length = start;
  }
  // The initial value of a variable. A T | null cannot be just a T, which would create a fact.
  initial(type: Type, mutable: boolean): Expr {
    if (type.k === "union" || type.k === "texts") { // same, because the compiler would know the case
      const value = this.expr(type, 3, true, mutable);
      return { ...value, ty: `same<${type.name}>(${value.ty})` };
    }
    if (type.k !== "maybe") return this.expr(type, 3, true, mutable);
    const found = this.chance(50) ? this.source(type.of, mutable, 2) : null;
    if (found) return found;
    const [a, b] = [this.expr(BOOLEAN, 1, false), this.expr(type.of, 2, true, mutable)];
    return { ty: `${a.ty} ? ${b.ty} : null`, js: `(${a.js} ? ${b.js} : null)`, fails: join2(a, b) };
  }
  declare(type: Type): Variable {
    const frozen = !plainType(this.sure(type)) && this.chance(25);
    const value = this.initial(type, !frozen);
    const v: Variable = { name: this.name("v"), type, frozen, writable: this.chance(60) };
    const base = this.sure(type).k;
    v.shy = v.writable && (type.k === "maybe" || base === "union" || base === "texts");
    const word = v.writable ? "let" : "const";
    this.put(`${word} ${v.name}: ${named(type)} = ${value.ty};`, `${word} ${v.name} = ${value.js};`);
    this.scope.push(v);
    return v;
  }
  assign(v: Variable) {
    const value = this.initial(v.type, !v.frozen);
    if (value.fails && !/[LW]/.test(value.fails) && this.chance(50)) {
      const cases = [["O", "Overflow"], ["Z", "DivisionByZero"], ["R", "OutOfRange"]].filter(([c]) => value.fails.includes(c!)).map(([, name]) => name!);
      this.put("try {");
      this.put(`  ${v.name} = try checked(${value.ty});`, `  ${v.name} = H.checked(() => ${value.js});`);
      this.put("} catch (e) {", "} catch (e) {\n if (!(e instanceof Thrown)) throw e;");
      this.put("  switch (e.kind) {", "  switch (e.name) {");
      for (const name of cases) this.put(`    case "${name}": print("${name}"); break;`, `    case "${name}": H.print("${name}", true); break;`);
      this.put("  }");
      this.put("}");
      return;
    }
    this.put(`${v.name} = ${value.ty};`, `${v.name} = ${value.js};`);
  }
  statement(depth: number): void {
    if (++this.size > 400) return;
    const roll = this.below(100);
    if (roll < 18) {
      this.declare(this.type(2));
      return;
    }
    if (roll < 30) {
      const found = this.scope.filter((v) => v.writable);
      if (found.length) this.assign(this.pick(found));
      return;
    }
    if (roll < 36) {
      const found = this.scope.filter((v) => v.writable && (v.type.k === "string" || v.type.k === "int"));
      if (!found.length) return;
      const v = this.pick(found);
      const value = this.expr(v.type, 2, true);
      if (v.type.k === "string") this.put(`${v.name} += ${value.ty};`, `${v.name} = H.concat(${v.name}, ${value.js});`);
      else {
        const [m, id] = this.mark();
        const op = this.pick(["+", "^", "|", "&", "-"]);
        this.put(`${v.name} ${m}${op}= ${value.ty};`, `${v.name} = H.math("${op}", "${(v.type as { name: Int }).name}", ${v.name}, ${value.js}, ${id});`);
      }
      return;
    }
    if (roll < 47) {
      const found = this.scope.filter((v) => v.type.k === "object" && !v.frozen && v.type.record.fields.some((f) => !f.readonly));
      if (!found.length) return;
      const v = this.pick(found);
      const f = this.pick((v.type as { record: Record }).record.fields.filter((x) => !x.readonly));
      const value = this.expr(f.type, 2, true, true);
      if (f.type.k === "string" && this.chance(40)) this.put(`${v.name}.${f.name} += ${value.ty};`, `${v.name}.${f.name} = H.concat(${v.name}.${f.name}, ${value.js});`);
      else this.put(`${v.name}.${f.name} = ${value.ty};`, `${v.name}.${f.name} = ${value.js};`);
      return;
    }
    if (roll < 64) {
      const found = this.scope.filter((v) => v.type.k === "array" && !v.frozen);
      if (!found.length) return;
      const v = this.pick(found);
      const of = (v.type as { of: Type }).of;
      const what = this.below(10);
      if (what < 4) {
        const value = this.expr(of, 2, true, true);
        this.put(`${v.name}.push(${value.ty});`, `H.push(${v.name}, ${value.js});`);
      } else if (what < 6) {
        const name = this.name("v");
        const type = of.k === "maybe" ? of : maybe(of);
        this.put(`const ${name} = ${v.name}.pop();`, `const ${name} = H.pop(${v.name});`);
        this.scope.push({ name, type, frozen: false, writable: false });
      } else if (what < 7) this.put(`${v.name}.reverse();`);
      else if (what < 8 && sortable(of)) this.put(`${v.name}.sort();`, `H.sort(${v.name});`);
      else {
        const index = this.index({ ty: v.name, js: v.name, fails: "" });
        const value = this.expr(of, 2, true, true);
        const [m, id] = this.mark();
        const place = this.name("i");
        this.put(`if (${v.name}.length > 0) { ${v.name}${m}[${index.ty}] = ${value.ty}; }`, `if (${v.name}.length > 0) { const list = ${v.name}, ${place} = ${index.js}, x = ${value.js}; list[H.at(list, ${place}, ${id})] = x; }`);
      }
      return;
    }
    if (roll < 69 && this.collect()) return;
    if (roll < 74) {
      this.show();
      return;
    }
    if (roll < 80) {
      const f = this.functions.length ? this.pick(this.functions) : null;
      if (!f || f.params.some((p) => p.ref && !this.visible(p.type, true).length)) return;
      const call = this.callOf(f, 2);
      this.put(`${call.ty};`, `${call.js};`);
      return;
    }
    if (depth <= 0) return;
    if (this.chance(35) && this.walkOrCatch(depth)) return;
    if (roll < 87) {
      const nullable = this.scope.filter((v) => v.type.k === "maybe");
      if (nullable.length && this.chance(60)) {
        const v = this.pick(nullable);
        this.put(`if (${v.name} !== null) {`);
        // in its place, the same variable without null
        const at = this.scope.indexOf(v);
        const type = (v.type as { of: Type }).of;
        this.scope[at] = { ...v, type, writable: false };
        this.block(4, depth - 1);
        this.scope[at] = v;
      } else {
        const test = this.expr(BOOLEAN, 2, true);
        this.put(`if (${test.ty}) {`, `if (${test.js}) {`);
        this.block(3, depth - 1);
      }
      if (this.chance(40)) {
        this.put("} else {");
        this.block(3, depth - 1);
      }
      this.put("}");
      return;
    }
    if (roll < 93) {
      const lists = this.scope.filter((v) => v.type.k === "array");
      this.loops++;
      if (lists.length && this.chance(60)) {
        const v = this.pick(lists);
        const name = this.name("e");
        const element: Variable = { name, type: (v.type as { of: Type }).of, frozen: v.frozen, writable: false };
        if (this.chance(40)) {
          const index = this.name("n");
          this.put(`for (const [${index}, ${name}] of ${v.name}.entries()) {`, `for (const [${index}Raw, ${name}] of ${v.name}.entries()) { const ${index} = BigInt(${index}Raw); H.step();`);
          this.block(4, depth - 1, [{ name: index, type: USIZE, frozen: false, writable: false }, element]);
        } else {
          this.put(`for (const ${name} of ${v.name}) {`, `for (const ${name} of ${v.name}) { H.step();`);
          this.block(4, depth - 1, [element]);
        }
      } else {
        const name = this.name("n");
        const limit = 1 + this.below(this.chance(90) ? 5 : 60);
        const step = this.chance(70); // without it, a while, where all the rounds have the same variable
        if (step) this.put(`for (let ${name}: usize = 0; ${name} < ${limit}; ${name}++) {`, `for (let ${name} = 0n; ${name} < ${limit}n; ${name}++) { H.step();`);
        else {
          this.put(`let ${name}: usize = 0;`, `let ${name} = 0n;`);
          this.put(`while (${name} < ${limit}) {`, `while (${name} < ${limit}n) { H.step();`);
        }
        this.block(4, depth - 1, [{ name, type: USIZE, frozen: false, writable: false }]);
        if (!step) this.put(`  ${name}++;`);
      }
      if (this.chance(15)) {
        const test = this.expr(BOOLEAN, 1, true);
        this.put(`  if (${test.ty}) { break; }`, `  if (${test.js}) { break; }`);
      }
      this.loops--;
      this.put("}");
      return;
    }
    if (roll < 97) {
      const type = this.chance(50) ? STRING : int(this.pick(ints));
      const value = this.expr(type, 2, false);
      this.put(`switch (${value.ty}) {`, `switch (${value.js}) {`);
      const seen = new Set<string>();
      for (let n = this.below(4); n > 0; n--) {
        const label = this.literal(type, true);
        if (seen.has(label.js)) continue;
        seen.add(label.js);
        this.put(`case ${label.ty}: {`, `case ${label.js}: {`);
        this.block(2, depth - 1);
        this.put("break; }");
      }
      this.put("default: {");
      this.block(2, depth - 1);
      this.put("break; }");
      this.put("}");
      return;
    }
    // an early exit, with the rest of the function after it
    const test = this.expr(BOOLEAN, 2, true);
    const value = this.result ? this.expr(this.result, 2, true) : { ty: "", js: "" };
    this.put(`if (${test.ty}) { return ${value.ty}; }`, `if (${test.js}) { return ${value.js}; }`);
  }

  // Changes a Map, a Set or an array with the methods of Types-2, or takes the fields of an object apart.
  collect(): boolean {
    const found = this.scope.filter((v) => (!v.frozen && (v.type.k === "map" || v.type.k === "set" || v.type.k === "array")) || v.type.k === "object");
    if (!found.length) return false;
    const v = this.pick(found);
    const what = this.below(10);
    if (v.type.k === "object") {
      if (!v.type.record.fields.length) return false;
      const taken = v.type.record.fields.filter(() => this.chance(60));
      if (!taken.length) return false;
      const made = taken.map((f): Variable => ({ name: this.name("d"), type: f.type, frozen: v.frozen && !plainType(this.sure(f.type)), writable: false }));
      this.put(`const { ${taken.map((f, i) => `${f.name}: ${made[i]!.name}`).join(", ")} } = ${v.name};`);
      this.scope.push(...made);
    } else if (v.type.k === "array") {
      const of = v.type.of;
      if (what < 4) {
        const name = this.name("v");
        this.put(`const ${name} = ${v.name}.shift();`, `const ${name} = ${v.name}.length ? ${v.name}.shift() : null;`);
        this.scope.push({ name, type: of.k === "maybe" ? of : maybe(of), frozen: false, writable: false });
      } else if (what < 7) {
        const name = this.name("v");
        const [a, b] = [this.below(5), this.below(4)];
        this.put(`const ${name} = ${v.name}.splice(${a}, ${b});`, `const ${name} = H.splice(${v.name}, ${a}n, ${b}n);`);
        this.scope.push({ name, type: v.type, frozen: false, writable: false });
      } else {
        const by = of.k === "object" ? of.record.fields.filter((f) => sortable(f.type)) : [];
        if (!by.length && !sortable(of)) return false;
        const field = by.length ? `.${this.pick(by).name}` : "";
        const [a, b] = this.chance(50) ? ["a", "b"] : ["b", "a"];
        const [m, id] = this.mark();
        this.put(`${v.name}.${m}sort((a, b) => compare(${a}${field}, ${b}${field}));`, `H.sortBy(${v.name}, ${id}, (a, b) => H.compare(${a}${field}, ${b}${field}));`);
      }
    } else {
      const { key: type } = v.type as { key: Type };
      const key = this.expr(type, 2, true);
      if (what < 7 && v.type.k === "map") {
        const value = this.expr(v.type.value, 2, true, true);
        this.put(`${v.name}.set(${key.ty}, ${value.ty});`, `${v.name}.set(${key.js}, ${value.js});`);
      } else if (what < 7) this.put(`${v.name}.add(${key.ty});`, `${v.name}.add(${key.js});`);
      else if (what < 9) this.put(`print(${v.name}.delete(${key.ty}));`, `H.print(${v.name}.delete(${key.js}), true);`);
      else this.put(`${v.name}.clear();`);
    }
    return true;
  }
  // Goes through a Map or Set, separates the cases of a union or catches errors with fields.
  walkOrCatch(depth: number): boolean {
    const found = this.scope.filter((v) => v.type.k === "map" || v.type.k === "set" || ((v.type.k === "union" || v.type.k === "texts") && v !== HIDDEN));
    if (!found.length || this.chance(30)) return this.catches(depth);
    const v = this.pick(found);
    if (v.type.k === "map" || v.type.k === "set") {
      const key: Variable = { name: this.name("e"), type: v.type.key, frozen: false, writable: false };
      const value: Variable = { name: this.name("e"), type: v.type.k === "map" ? v.type.value : STRING, frozen: v.frozen, writable: false };
      const isMap = v.type.k === "map";
      if (isMap) this.put(`for (const [${key.name}, ${value.name}] of ${v.name}) {`, `for (const [${key.name}, ${value.name}] of ${v.name}) { H.step();`);
      else this.put(`for (const ${key.name} of ${v.name}) {`, `for (const ${key.name} of ${v.name}) { H.step();`);
      this.loops++;
      this.block(4, depth - 1, isMap ? [key, { ...value, frozen: v.frozen && !plainType(value.type) }] : [key]);
      this.loops--;
      this.put("}");
      return true;
    }
    const union = v.type.k === "union";
    this.put(`switch (${v.name}${union ? ".kind" : ""}) {`);
    const at = this.scope.indexOf(v);
    const cases = v.type.k === "union" ? v.type.cases.map((c) => [c.tag!, c] as const) : (v.type as { texts: string[] }).texts.map((t) => [t, null] as const);
    let i = 0;
    while (i < cases.length) {
      const both = i + 1 < cases.length && this.chance(25); // two cases in the same group
      const [tag, record] = cases[i]!;
      if (both) this.put(`case "${tag}":`, bytes(`case "${tag}":`));
      const last = `case "${both ? cases[i + 1]![0] : tag}": {`;
      this.put(last, bytes(last));
      // in its place, the case, or nothing if there is still more than one
      this.scope[at] = record && !both ? { ...v, type: { k: "object", record }, writable: false } : HIDDEN;
      this.block(3, depth - 1);
      this.scope[at] = v;
      this.put("break; }");
      i += both ? 2 : 1;
    }
    this.put("}");
    return true;
  }
  catches(depth: number): boolean {
    const error = this.pick(this.errors);
    const other = this.errors.length > 1 && this.chance(50) ? this.errors.find((e) => e !== error)! : null;
    const throws = (e: Record) => {
      const test = this.expr(BOOLEAN, 2, true);
      const values = e.fields.map((f) => ({ f, value: this.expr(f.type, 2, true, true) }));
      if (this.chance(40)) { // through a function
        const args = values.map((x) => x.value);
        this.put(`try raise${e.name}(${[test, ...args].map((x) => x.ty).join(", ")});`, `raise${e.name}(${[test, ...args].map((x) => x.js).join(", ")});`);
        return;
      }
      const list = (side: "ty" | "js") => (values.length ? `{ ${values.map((x) => `${x.f.name}: ${x.value[side]}`).join(", ")} }` : "");
      this.put(`if (${test.ty}) { throw new ${e.name}(${list("ty")}); }`, `if (${test.js}) { throw new Thrown("${e.name}", ${list("js") || "{}"}); }`);
    };
    const handle = (name: string, again: boolean) => {
      for (const e of other ? [error, other] : [error]) {
        this.put(`case "${e.name}": {`);
        if (again && this.chance(60)) {
          this.put(`throw ${name}; }`);
          continue;
        }
        const fields = e.fields.map((f): [string, Variable] => [f.name, { name: this.name("q"), type: f.type, frozen: false, writable: false }]);
        for (const [field, v] of fields) this.put(`const ${v.name} = ${name}.${field};`);
        this.put(`print(${name}.kind);`, `H.print(${name}.name, true);`);
        this.block(3, depth - 1, fields.map(([, v]) => v));
        this.put("break; }");
      }
    };
    const open = (name: string) => {
      this.put(`} catch (${name}) { switch (${name}.kind) {`, `} catch (${name}) { if (!(${name} instanceof Thrown)) throw ${name}; switch (${name}.name) {`);
    };
    const twice = this.chance(35);
    const body = () => {
      this.put("try {");
      this.block(2, depth - 1);
      throws(error);
      if (other) throws(other);
      this.block(2, depth - 1);
    };
    const name = this.name("e");
    if (twice) {
      this.put("try {");
      body();
      open(name);
      handle(name, true);
      this.put("} }");
      throws(error); // so that the outer one always has something to catch
      if (other) throws(other);
    } else body();
    const outer = this.name("e");
    open(outer);
    handle(outer, false);
    this.put("} }");
    return true;
  }

  // -------- mostrar

  // The name of the function that turns a value of this type into text, down to a certain depth.
  shower(type: Type): string {
    const key = named(type);
    const known = this.shown.get(key);
    if (known) return known;
    const name = `show${this.shown.size}`;
    this.shown.set(key, name);
    const head = `function ${name}(x: ${key}, d: u32): string {`;
    const cut = `if (d === 0) { return "~"; }`;
    if (type.k === "func") this.shows.push(`${head} return "f"; }`);
    else if (type.k === "union") {
      const cases = type.cases.map((c) => `case "${c.tag}": return ${this.shower({ k: "object", record: c })}(x, d);`);
      this.shows.push(`${head} switch (x.kind) { ${cases.join(" ")} } }`);
    } else if (type.k === "map") {
      const [k, v] = [this.shower(type.key), this.shower(type.value)];
      this.shows.push(`${head} ${cut} const parts: string[] = []; for (const [k, v] of x) { parts.push(\`\${${k}(k, d - 1)}>\${${v}(v, d - 1)}\`); if (parts.length === 6) { break; } } return \`\${x.size}<\${parts.join(",")}>\`; }`);
    } else if (type.k === "set") {
      this.shows.push(`${head} ${cut} const parts: string[] = []; for (const k of x) { parts.push(${this.shower(type.key)}(k, d - 1)); if (parts.length === 6) { break; } } return \`\${x.size}<\${parts.join(",")}>\`; }`);
    } else if (type.k === "object") {
      const tag = type.record.tag ? ["kind=${x.kind}"] : [];
      const parts = [...tag, ...type.record.fields.map((f) => `${f.name}=\${${this.shower(f.type)}(x.${f.name}, d - 1)}`)];
      this.shows.push(`${head} ${cut} return \`{${parts.join(" ")}}\`; }`);
    } else if (type.k === "array") {
      const inside = this.shower(type.of);
      this.shows.push(`${head} ${cut} const parts: string[] = []; for (const e of x) { parts.push(${inside}(e, d - 1)); if (parts.length === 6) { break; } } return \`\${x.length}[\${parts.join(",")}]\`; }`);
    } else if (type.k === "maybe") {
      this.shows.push(`${head} return x === null ? "null" : ${this.shower(type.of)}(x, d); }`);
    } else this.shows.push(`${head} return ${ type.k === "string" || type.k === "texts" ? "`'${x}'`" : "`${x}`"}; }`);
    return name;
  }
  show() {
    if (this.scope.some((v) => v !== HIDDEN) && this.chance(65)) {
      const v = this.pick(this.scope.filter((x) => x !== HIDDEN));
      this.put(`print(${this.shower(v.type)}(${v.name}, 4));`, `H.print(show(${v.name}, 4), true);`);
      return;
    }
    const line = this.chance(85);
    const value = this.expr(this.chance(60) ? STRING : this.scalar(), 3, false);
    this.put(`${line ? "print" : "write"}(${value.ty});`, `H.print(${value.js}, ${line});`);
  }

  // -------- program

  func(main: boolean) {
    const params: Func["params"] = [];
    if (!main) {
      for (let n = this.below(5); n > 0; n--) {
        const type = this.type(2);
        params.push({ name: this.name("p"), type, ref: (type.k === "object" || type.k === "array" || type.k === "map" || type.k === "set") && this.chance(50) });
      }
    }
    this.result = main || this.chance(30) ? null : this.type(2);
    const f: Func = { name: main ? "main" : this.name("go"), params, result: this.result };
    this.scope = params.map((p) => ({ name: p.name, type: p.type, frozen: !p.ref && !plainType(this.sure(p.type)), writable: false }));
    this.put(
      `${main ? "export " : ""}function ${f.name}(${params.map((p) => `${p.ref ? "ref " : ""}${p.name}: ${named(p.type)}`).join(", ")}): ${f.result ? named(f.result) : "void"}${main ? " uses io.out" : ""} {`,
      `function ${f.name}(${params.map((p) => p.name).join(", ")}) { return H.inside(() => {`,
    );
    this.indent = 1;
    for (let n = (main ? 10 : 3) + this.below(main ? 15 : 9); n > 0; n--) this.statement(2);
    for (const v of this.scope) if (this.chance(main ? 70 : 20)) this.put(`print(${this.shower(v.type)}(${v.name}, 4));`, `H.print(show(${v.name}, 4), true);`);
    if (main) for (const { name, type } of this.tables) {
      const [row, item] = [this.name("v"), this.name("v")];
      const nested = type.of.k === "array";
      const shown = this.shower(nested ? (type.of as { of: Type }).of : type.of);
      this.put(`for (const ${row} of ${name}) { ${nested ? `for (const ${item} of ${row}) { write(${shown}(${item}, 2)); }` : `write(${shown}(${row}, 2));`} }`,
        `for (const ${row} of ${name}) { ${nested ? `for (const ${item} of ${row}) { H.print(show(${item}, 2), false); }` : `H.print(show(${row}, 2), false);`} }`);
    }
    if (f.result) {
      const value = this.expr(f.result, 3, true);
      this.put(`return ${value.ty};`, `return ${value.js};`);
    }
    this.indent = 0;
    this.put("}", "}); }");
    this.functions.push(f);
  }
  program() {
    for (let n = 1 + this.below(3); n > 0; n--) this.records.push({ name: this.name("T"), fields: [] });
    for (let n = 1 + this.below(2); n > 0; n--) {
      const texts = ["red", "blue", "é", "a b", "x1"].filter(() => this.chance(60));
      this.texts.push({ k: "texts", name: this.name("C"), texts: texts.length > 1 ? texts : ["on", "off"] });
    }
    for (let n = this.below(3); n > 0; n--) {
      const cases: Record[] = [];
      for (let m = 2 + this.below(3); m > 0; m--) cases.push({ name: this.name("T"), fields: [], tag: this.name("k") });
      this.unions.push({ k: "union", name: this.name("U"), cases });
      this.records.push(...cases);
    }
    for (const record of this.records) {
      for (let n = (record.tag ? 0 : 1) + this.below(5); n > 0; n--) {
        let type = this.type(2);
        // one object inside another only with null, or there would be no way to create the first one
        if (needsObject(type)) type = maybe(type);
        record.fields.push({ name: this.name("f"), type, readonly: this.chance(20) });
      }
      const tag = record.tag ? `readonly kind: "${record.tag}"; ` : "";
      this.ty.push(`interface ${record.name} { ${tag}${record.fields.map((f) => `${f.readonly ? "readonly " : ""}${f.name}: ${named(f.type)};`).join(" ")} }`);
    }
    for (const texts of this.texts) this.ty.push(`type ${texts.name} = ${texts.texts.map((t) => `"${t}"`).join(" | ")};`);
    for (const union of this.unions) this.ty.push(`type ${union.name} = ${union.cases.map((c) => c.name).join(" | ")};`);
    for (let n = this.below(4); n > 0; n--) this.addTable();
    this.ty.push("interface Box<T> { value: T; more: T[]; }");
    this.ty.push("function same<T extends Nullable>(x: T): T { return x; }");
    this.ty.push("function maybe<T>(x: T): T | null { return x; }");
    this.ty.push("function choose<T extends Nullable>(a: T, b: T, first: boolean): T { return first ? a : b; }");
    this.ty.push("function count<T>(list: readonly T[], f: (x: T) => boolean uses io.out): usize { let n: usize = 0; for (const x of list) { if (f(x)) { n++; } } return n; }");
    this.ty.push("function group<K extends Key, V>(keys: readonly K[], value: V): Map<K, V> { const made = new Map<K, V>(); for (const key of keys) { made.set(key, value); } return made; }");
    this.js.push("const choose = (a, b, first) => (first ? a : b);");
    this.js.push("const count = (list, f) => H.inside(() => { let n = 0n; for (const x of list) { H.step(); if (f(x)) n++; } return n; });");
    this.js.push("const group = (keys, value) => { const made = new Map(); for (const key of keys) made.set(key, value); return made; };");
    for (let n = 1 + this.below(3); n > 0; n--) {
      const error: Record = { name: this.name("Bad"), fields: [] };
      for (let m = this.below(4); m > 0; m--) error.fields.push({ name: this.name("f"), type: this.type(2), readonly: true });
      this.errors.push(error);
      const list = error.fields.map((f) => f.name).join(", ");
      this.ty.push(`class ${error.name} extends Error { ${error.fields.map((f) => `readonly ${f.name}: ${named(f.type)};`).join(" ")} }`);
      this.ty.push(`function raise${error.name}(${["go: boolean", ...error.fields.map((f) => `${f.name}: ${named(f.type)}`)].join(", ")}): void throws ${error.name} { if (go) { throw new ${error.name}(${list ? `{ ${list} }` : ""}); } }`);
      this.js.push(`const raise${error.name} = (${["go", ...error.fields.map((f) => f.name)].join(", ")}) => { if (go) throw new Thrown("${error.name}", { ${list} }); };`);
    }
    for (let n = 2 + this.below(5); n > 0; n--) this.func(false);
    this.func(true);
    this.ty.push(...this.shows);
  }
}

// Shows a value the way the functions that the generator writes in Types do.
function showAs(records: Record[]) {
  const box: Record = { name: "Box", fields: [{ name: "value", type: STRING, readonly: false }, { name: "more", type: STRING, readonly: false }] };
  const record = [...records, box];
  const fields = new Map(record.flatMap((r) => r.fields.map((f) => [f.name, f.type] as const)));
  const show = (value: any, depth: number, type?: Type): string => {
    H.step();
    if (value === null) return "null";
    if (typeof value === "string") return `'${value}'`;
    if (typeof value === "function") return "f";
    if (typeof value !== "object") return String(value);
    if (depth === 0) return "~";
    if (Array.isArray(value)) return `${value.length}[${value.slice(0, 6).map((x) => show(x, depth - 1)).join(",")}]`;
    if (value instanceof Map) return `${value.size}<${[...value].slice(0, 6).map(([k, v]) => `${show(k, depth - 1)}>${show(v, depth - 1)}`).join(",")}>`;
    if (value instanceof Set) return `${value.size}<${[...value].slice(0, 6).map((k) => show(k, depth - 1)).join(",")}>`;
    const names = record.find((r) => (value.kind !== undefined ? r.tag === value.kind : r.tag === undefined && Object.keys(value).every((name) => r.fields.some((f) => f.name === name))))!.fields;
    return `{${value.kind !== undefined ? `kind=${value.kind}${names.length ? " " : ""}` : ""}${names.map((f) => `${f.name}=${show(value[f.name], depth - 1, fields.get(f.name))}`).join(" ")}}`;
  };
  return show;
}

// ------------------------------------------------------------------ comparison

const names: { [code: string]: string } = {
  D0001: "index_out_of_bounds", D0002: "integer_overflow", D0003: "division_by_zero", D0010: "array_grew",
  D0004: "conversion_out_of_range", D0005: "shift_out_of_range", D0006: "null_value",
};
const folder = options.keep ? resolve(options.keep) : workFolder("fuzz-managed");
mkdirSync(folder, { recursive: true });
const launch = (command: string[], stress: boolean) => {
  if (wine) return run([...wine.prefix, ...(stress ? ["TYPES_GC_STRESS=1"] : []), wine.loader, ...command], "", { timeoutMs: 60_000 });
  return run(command, "", { timeoutMs: 60_000, env: stress ? { TYPES_GC_STRESS: "1" } : {} });
};

const first = Number(options.seed);
const count = Number(options.count);
let failures = 0;
let done = 0;
const seen: { [ending: string]: number } = {};
for (let seed = first; done < count && failures < 5; seed++) {
  const generator = new Generator(seed);
  generator.program();
  steps = 0;
  level = 0;
  output = [];
  let exit = 0;
  let ending = "ok";
  let stderr = "alloc live=0 peak=0 count=0\n";
  const file = join(folder, `${seed}.ty`);
  const marked = generator.ty.join("\n") + "\n";
  const text = marked.replace(/\u0001\d+\u0002/g, "");
  try {
    new Function("H", "Thrown", "show", "small", `"use strict";\n${generator.js.join("\n")}\nmain();`)(H, Thrown, showAs(generator.records), small);
  } catch (error) {
    if (error instanceof TooLong) continue; // draws another in its place
    if (!(error instanceof Defect)) {
      writeFileSync(file, `${marked}\n${generator.js.join("\n")}`);
      throw error;
    }
    const before = marked.slice(0, marked.indexOf(`\u0001${error.mark}\u0002`)).replace(/\u0001\d+\u0002/g, "");
    const line = before.lastIndexOf("\n") + 1;
    exit = 101;
    ending = error.code;
    stderr = `defect ${error.code} ${names[error.code]} at ${file}:${before.split("\n").length}:${Buffer.byteLength(before.slice(line)) + 1}${error.said}\n`;
  }
  done++;
  seen[ending] = (seen[ending] ?? 0) + 1;
  const stdout = Buffer.from(output.join(""), "latin1").toString();

  writeFileSync(file, text);
  const binary = join(folder, `${seed}${exe}`);
  const built = launch([compiler, "build", file, "-o", binary, "--debug-alloc"], false);
  const results: [string, ReturnType<typeof run>][] = [["build", built]];
  if (built.exit === 0) results.splice(0, 1, ["binário", launch([binary], false)], ["binário, coletando sempre", launch([binary], true)]);
  let bad = false;
  for (const [name, result] of results) {
    if (result.exit === exit && result.stdout === stdout && withoutCalls(result.stderr, text) === stderr) continue;
    bad = true;
    let at = 0;
    while (at < stdout.length && stdout[at] === result.stdout[at]) at++;
    console.log(`FALHOU semente ${seed} (${name}): ${file}`);
    console.log(`  esperado: código ${exit}, ${stderr.trim()}, saída ${JSON.stringify(stdout.slice(Math.max(0, at - 30), at + 60))}`);
    console.log(`  obtido:   código ${result.exit ?? result.failure}, ${result.stderr.trim().slice(0, 300)}, saída ${JSON.stringify(result.stdout.slice(Math.max(0, at - 30), at + 60))}`);
    break;
  }
  if (bad) failures++;
  else if (!options.keep) {
    rmSync(file);
    rmSync(binary, { force: true });
  }
}
if (!failures && !options.keep) rmSync(folder, { recursive: true, force: true });
console.log(`${done} programas a partir da semente ${first}: ${failures} falhas; ${passed} nomes de função como valor; ${chained} métodos com ?.; finais: ${JSON.stringify(seen)}`);
process.exit(failures ? 1 : 0);
