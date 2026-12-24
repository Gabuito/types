// Teste diferencial de Types-1: sorteia programas com textos, objetos, vetores e null. Cada um é
// escrito ao mesmo tempo em Types e em JavaScript, com as contas, os textos em bytes e os
// defeitos feitos por este arquivo. As duas versões precisam dar a mesma saída e o mesmo defeito
// na mesma posição, também com uma coleta de lixo a cada alocação.
// Uso: node compiler/test/fuzz-managed.ts [--seed N] [--count N] [--wine] [--keep PASTA] [--work PASTA]
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" },
    count: { type: "string", default: "500" },
    wine: { type: "boolean", default: false },
    keep: { type: "string" },
    work: { type: "string" },
  },
});

// ------------------------------------------------------------------ tipos

type Int = "i8" | "i16" | "i32" | "i64" | "u8" | "u16" | "u32" | "u64" | "usize";
interface Record {
  name: string;
  fields: { name: string; type: Type; readonly: boolean }[];
}
type Type =
  | { k: "int"; name: Int }
  | { k: "f64" }
  | { k: "boolean" }
  | { k: "string" }
  | { k: "object"; record: Record }
  | { k: "array"; of: Type }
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
    case "array": return type.of.k === "maybe" ? `(${named(type.of)})[]` : `${named(type.of)}[]`;
    case "maybe": return `${named(type.of)} | null`;
    default: return type.k;
  }
}
const same = (a: Type, b: Type) => named(a) === named(b);
const isScalar = (type: Type) => type.k === "int" || type.k === "f64" || type.k === "boolean";
const sortable = (type: Type) => type.k === "int" || type.k === "f64" || type.k === "string";
const signed = (type: Int) => type.startsWith("i");
const bits = (type: Int) => (type === "usize" ? 64 : Number(type.slice(1)));
const low = (type: Int) => (signed(type) ? -(1n << BigInt(bits(type) - 1)) : 0n);
const high = (type: Int) => (1n << BigInt(bits(type) - (signed(type) ? 1 : 0))) - 1n;
const wraps = (type: Int, value: bigint) => (signed(type) ? BigInt.asIntN(bits(type), value) : BigInt.asUintN(bits(type), value));

// ------------------------------------------------------------------ o que a versão em JavaScript usa

class Defect {
  code: string;
  mark: number;
  final: boolean; // checked não o transforma em erro
  constructor(code: string, mark: number, final = false) {
    this.code = code;
    this.mark = mark;
    this.final = final;
  }
}
class Thrown {
  name: string;
  constructor(name: string) {
    this.name = name;
  }
}
class TooLong {}

const LIMIT = 20_000;
let steps = 0;
let output: string[] = [];

// Um texto é uma sequência de bytes: um caractere de 0 a 255 para cada um.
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
  // O que falha dentro de uma função não é das contas escritas em checked.
  inside(work: () => unknown) {
    H.step();
    try {
      return work();
    } catch (error) {
      if (error instanceof Defect) error.final = true;
      throw error;
    }
  },
  text: (value: unknown) => String(value),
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
    const at = list.indexOf(value); // compara com ===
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
  sort(list: any[]) {
    return list.sort((a, b) =>
      typeof a === "number" && (a !== a || b !== b || (a === 0 && b === 0))
        ? zeroes(a) - zeroes(b) || (a === 0 && b === 0 ? Number(Object.is(b, -0)) - Number(Object.is(a, -0)) : 0)
        : a < b ? -1 : a > b ? 1 : 0,
    );
  },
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

// ------------------------------------------------------------------ geração

interface Variable {
  name: string;
  type: Type;
  frozen: boolean; // só de leitura: chegou por um parâmetro sem ref
  writable: boolean; // let
}
// Na versão em Types, \u0001N\u0002 marca a posição do defeito de número N.
interface Expr {
  ty: string;
  js: string;
  fails: string; // erros que daria dentro de checked: O, Z, R
}
interface Func {
  name: string;
  params: { name: string; type: Type; ref: boolean }[];
  result: Type | null;
}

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
  name(prefix: string) {
    return `${prefix}${this.names++}`;
  }
  mark(): [string, number] {
    const id = this.marks++;
    return [`\u0001${id}\u0002`, id];
  }

  // -------- tipos

  scalar(): Type {
    const roll = this.below(10);
    return roll < 6 ? int(this.pick(ints)) : roll < 8 ? F64 : BOOLEAN;
  }
  type(depth: number): Type {
    const roll = this.below(100);
    if (roll < 25) return this.scalar();
    if (roll < 50 || depth <= 0) return STRING;
    if (roll < 65 && this.records.length) return { k: "object", record: this.pick(this.records) };
    if (roll < 85) return array(this.type(depth - 1));
    const of = this.type(depth - 1);
    return of.k === "maybe" ? of : maybe(of);
  }

  // -------- expressões

  literal(type: Type, typed: boolean): Expr {
    const plain = (ty: string, js = ty): Expr => ({ ty, js, fails: "" });
    if (type.k === "boolean") return plain(this.pick(["true", "false"]));
    if (type.k === "string") return this.text();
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
  // Uma variável, um campo ou um elemento do tipo pedido, ou null se não houver.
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
  // Um campo ou elemento desse tipo.
  member(base: Expr, owner: Type, type: Type): Expr {
    if (owner.k === "object") {
      const f = this.pick(owner.record.fields.filter((x) => same(x.type, type)));
      return { ty: `${base.ty}.${f.name}`, js: `${base.js}.${f.name}`, fails: base.fails };
    }
    const index = this.index(base);
    const [m, id] = this.mark();
    return { ty: `${base.ty}${m}[${index.ty}]`, js: `H.item(${base.js}, ${index.js}, ${id})`, fails: join2(base, index) };
  }
  // Um índice que quase sempre existe, se o vetor ou texto não estiver vazio.
  index(base: Expr): Expr {
    if (this.chance(25)) return this.literal(USIZE, true);
    if (this.chance(10)) return this.expr(int(this.pick(["u8", "u16", "u32", "u64", "usize"])), 1, false);
    const a = this.expr(USIZE, 1, false);
    const [m, id] = this.mark();
    return { ty: `${a.ty} ${m}% ${base.ty}.length`, js: `H.math("%", "usize", ${a.js}, H.length(${base.js}), ${id})`, fails: [...new Set(`${join2(a, base)}Z`)].join("") };
  }
  // Uma expressão cujo tipo é mesmo T | null, que serve para ?? e !.
  source(of: Type, mutable: boolean, depth: number): Expr | null {
    const roll = this.below(10);
    if (of.k === "int" && of.name === "usize" && roll < 5) {
      if (this.chance(60)) {
        const [a, b] = [this.expr(STRING, depth - 1, false), this.expr(STRING, depth - 1, false)];
        if (this.chance(50)) return { ty: `${this.receiver(a)}.indexOf(${b.ty})`, js: `H.indexOf(${a.js}, ${b.js})`, fails: join2(a, b) };
        const from = this.expr(USIZE, 1, true);
        return { ty: `${this.receiver(a)}.indexOf(${b.ty}, ${from.ty})`, js: `H.indexOf(${a.js}, ${b.js}, ${from.js})`, fails: join2(a, b, from) };
      }
      const element = this.chance(50) ? STRING : this.scalar();
      const list = this.place(array(element), false, 1);
      if (list) {
        const value = this.expr(element, 1, true);
        return { ty: `${list.ty}.indexOf(${value.ty})`, js: `H.find(${list.js}, ${value.js})`, fails: join2(list, value) };
      }
    }
    if ((of.k === "int" || of.k === "f64") && roll < 8) {
      const s = this.expr(STRING, depth - 1, true);
      const type = of.k === "int" ? of.name : "f64";
      return { ty: `parse<${type}>(${s.ty})`, js: `H.parse("${type}", ${s.js})`, fails: s.fails };
    }
    return this.call(maybe(of), depth) ?? this.place(maybe(of), mutable, depth);
  }
  // Uma chamada de função sem parâmetro ref, que por isso não altera nada.
  call(type: Type, depth: number): Expr | null {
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
  receiver(e: Expr) {
    return /^[\w."]*$/.test(e.ty) ? e.ty : `(${e.ty})`;
  }

  // typed: o contexto dá o tipo. mutable: o valor precisa poder ser alterado por quem o recebe.
  expr(type: Type, depth: number, typed: boolean, mutable = false): Expr {
    const inner = this.make(type, depth, typed, mutable);
    return /^[\w.]*$/.test(inner.ty) || /^[\w]+\([^()]*\)$/.test(inner.ty) || typed ? inner : { ...inner, ty: `(${inner.ty})` };
  }
  make(type: Type, depth: number, typed: boolean, mutable: boolean): Expr {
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
    }
  }
  integer(type: Type & { k: "int" }, depth: number, typed: boolean): Expr {
    const t = type.name;
    const roll = this.below(100);
    if (depth <= 0 || roll < 15) return this.literal(type, typed);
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
      if (from.k === "int" && this.chance(85)) return { ty: `wrap<${t}>(${a.ty})`, js: `H.wrap("${t}", ${a.js})`, fails: a.fails };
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
    return { ty: `${a.ty} ${m}${op} ${b.ty}`, js: `H.math("${op}", "${t}", ${a.js}, ${b.js}, ${id})`, fails: join2(a, b, { ty: "", js: "", fails: own }) };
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
    if (roll < 40) {
      const [a, b] = [this.expr(STRING, depth - 1, false), this.expr(STRING, depth - 1, false)];
      const [ty, js] = this.pick([["includes", "includes"], ["startsWith", "startsWith"], ["endsWith", "endsWith"]]);
      return { ty: `${this.receiver(a)}.${ty}(${b.ty})`, js: `${a.js}.${js}(${b.js})`, fails: join2(a, b) };
    }
    if (roll < 48) {
      const element = this.chance(50) ? STRING : this.scalar();
      const list = this.place(array(element), false, 1);
      if (list) {
        const value = this.expr(element, 1, true);
        return { ty: `${list.ty}.includes(${value.ty})`, js: `H.has(${list.js}, ${value.js})`, fails: join2(list, value) };
      }
    }
    if (roll < 65) {
      const nullable = this.scope.filter((v) => v.type.k === "maybe");
      if (nullable.length) {
        const v = this.pick(nullable);
        const op = this.pick(["===", "!=="]);
        const of = (v.type as Type & { k: "maybe" }).of;
        const b = this.chance(60) ? { ty: "null", js: "null", fails: "" } : (this.place(v.type, false, 1) ?? (isScalar(of) || of.k === "string" ? this.expr(of, 1, false) : { ty: "null", js: "null", fails: "" }));
        // a comparação com true esconde do compilador que ela diz algo sobre a variável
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
    return { ty: `${a.ty} ${op} ${b.ty}`, js: `(${a.js} ${op} ${b.js})`, fails: join2(a, b) };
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
      if (!/^\(?\[/.test(list.ty)) return { ty: `${this.receiver(list)}.join(${by.ty})`, js: `small(${list.js}.join(${by.js}))`, fails: join2(list, by) };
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
        ? { ty: `${on}.slice(${a.ty})`, js: `H.slice(${s.js}, ${a.js})`, fails: join2(s, a) }
        : { ty: `${on}.slice(${a.ty}, ${b.ty})`, js: `H.slice(${s.js}, ${a.js}, ${b.js})`, fails: join2(s, a, b) };
    }
    if (roll < 81) {
      const [ty, js] = this.pick([["trim", "trim"], ["toUpperCase", "upper"], ["toLowerCase", "lower"]]);
      return { ty: `${on}.${ty}()`, js: `H.${js}(${s.js})`, fails: s.fails };
    }
    if (roll < 86) {
      const n = count(5);
      return { ty: `${on}.repeat(${n.ty})`, js: `H.repeat(${s.js}, ${n.js})`, fails: join2(s, n) };
    }
    if (roll < 94) {
      const start = this.chance(50);
      const n = count(12);
      const by = this.chance(50) ? this.expr(STRING, 0, true) : null;
      return { ty: `${on}.${start ? "padStart" : "padEnd"}(${n.ty}${by ? `, ${by.ty}` : ""})`, js: `H.pad(${s.js}, ${n.js}, ${by ? by.js : '" "'}, ${start})`, fails: join2(s, n, ...(by ? [by] : [])) };
    }
    const [a, b] = [this.expr(STRING, 0, true), this.expr(STRING, depth - 1, true)];
    return { ty: `${on}.replaceAll(${a.ty}, ${b.ty})`, js: `H.replace(${s.js}, ${a.js}, ${b.js})`, fails: join2(s, a, b) };
  }
  object(type: Type & { k: "object" }, depth: number, typed: boolean): Expr {
    // sem contexto, só por uma função que o cria
    const fields = type.record.fields.map((f) => ({ f, value: this.expr(f.type, depth - 1, true, true) }));
    if (this.chance(30)) fields.reverse();
    const ty = `{ ${fields.map((x) => `${x.f.name}: ${x.value.ty}`).join(", ")} }`;
    const js = `{ ${fields.map((x) => `${x.f.name}: ${x.value.js}`).join(", ")} }`;
    return { ty: typed ? ty : `new${type.record.name}(${ty})`, js: `(${js})`, fails: join2(...fields.map((x) => x.value)) };
  }
  array(type: Type & { k: "array" }, depth: number, typed: boolean, mutable: boolean): Expr {
    if (depth <= 0 && typed) return { ty: "[]", js: "[]", fails: "" };
    const roll = this.below(100);
    if (depth > 0 && type.of.k === "string" && roll < 30) {
      const [s, by] = [this.expr(STRING, depth - 1, false), this.expr(STRING, 0, true)];
      return { ty: `${this.receiver(s)}.split(${by.ty})`, js: `H.split(${s.js}, ${by.js})`, fails: join2(s, by) };
    }
    if (roll < 45) {
      const list = this.place(type, mutable, 1);
      if (list) {
        const [a, b] = [this.below(4), this.below(9)];
        return { ty: `${list.ty}.slice(${a}, ${b})`, js: `H.slice(${list.js}, ${a}n, ${b}n)`, fails: list.fails };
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

  // -------- instruções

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
  // O valor inicial de uma variável. Um T | null não pode ser só um T, que criaria um fato.
  initial(type: Type, mutable: boolean): Expr {
    if (type.k !== "maybe") return this.expr(type, 3, true, mutable);
    const found = this.chance(50) ? this.source(type.of, mutable, 2) : null;
    if (found) return found;
    const [a, b] = [this.expr(BOOLEAN, 1, false), this.expr(type.of, 2, true, mutable)];
    return { ty: `${a.ty} ? ${b.ty} : null`, js: `(${a.js} ? ${b.js} : null)`, fails: join2(a, b) };
  }
  declare(type: Type): Variable {
    const frozen = !isScalar(type) && type.k !== "string" && this.chance(25);
    const value = this.initial(type, !frozen);
    const v: Variable = { name: this.name("v"), type, frozen, writable: this.chance(60) };
    const word = v.writable ? "let" : "const";
    this.put(`${word} ${v.name}: ${named(type)} = ${value.ty};`, `${word} ${v.name} = ${value.js};`);
    this.scope.push(v);
    return v;
  }
  assign(v: Variable) {
    const value = this.initial(v.type, !v.frozen);
    if (value.fails && this.chance(50)) {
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
        this.put(`if (${v.name}.length > 0) { ${v.name}${m}[${index.ty}] = ${value.ty}; }`, `if (${v.name}.length > 0) { const ${place} = ${index.js}, x = ${value.js}; ${v.name}[H.at(${v.name}, ${place}, ${id})] = x; }`);
      }
      return;
    }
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
    if (roll < 87) {
      const nullable = this.scope.filter((v) => v.type.k === "maybe");
      if (nullable.length && this.chance(60)) {
        const v = this.pick(nullable);
        this.put(`if (${v.name} !== null) {`);
        // no lugar dela, a mesma variável sem null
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
        this.put(`for (const ${name} of ${v.name}) {`, `for (const ${name} of ${v.name}) { H.step();`);
        this.block(4, depth - 1, [{ name, type: (v.type as { of: Type }).of, frozen: v.frozen, writable: false }]);
      } else {
        const name = this.name("n");
        const limit = 1 + this.below(this.chance(90) ? 5 : 60);
        this.put(`for (let ${name}: usize = 0; ${name} < ${limit}; ${name}++) {`, `for (let ${name} = 0n; ${name} < ${limit}n; ${name}++) { H.step();`);
        this.block(4, depth - 1, [{ name, type: USIZE, frozen: false, writable: false }]);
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
    // uma saída antecipada, com o resto da função depois dela
    const test = this.expr(BOOLEAN, 2, true);
    const value = this.result ? this.expr(this.result, 2, true) : { ty: "", js: "" };
    this.put(`if (${test.ty}) { return ${value.ty}; }`, `if (${test.js}) { return ${value.js}; }`);
  }

  // -------- mostrar

  // O nome da função que transforma em texto um valor deste tipo, até certa profundidade.
  shower(type: Type): string {
    const key = named(type);
    const known = this.shown.get(key);
    if (known) return known;
    const name = `show${this.shown.size}`;
    this.shown.set(key, name);
    const head = `function ${name}(x: ${key}, d: u32): string {`;
    const cut = `if (d === 0) { return "~"; }`;
    if (type.k === "object") {
      const parts = type.record.fields.map((f) => `${f.name}=\${${this.shower(f.type)}(x.${f.name}, d - 1)}`);
      this.shows.push(`${head} ${cut} return \`{${parts.join(" ")}}\`; }`);
    } else if (type.k === "array") {
      const inside = this.shower(type.of);
      this.shows.push(`${head} ${cut} const parts: string[] = []; for (const e of x) { parts.push(${inside}(e, d - 1)); if (parts.length === 6) { break; } } return \`\${x.length}[\${parts.join(",")}]\`; }`);
    } else if (type.k === "maybe") {
      this.shows.push(`${head} return x === null ? "null" : ${this.shower(type.of)}(x, d); }`);
    } else this.shows.push(`${head} return ${type.k === "string" ? "`'${x}'`" : "`${x}`"}; }`);
    return name;
  }
  show() {
    if (this.scope.length && this.chance(65)) {
      const v = this.pick(this.scope);
      this.put(`print(${this.shower(v.type)}(${v.name}, 4));`, `H.print(show(${v.name}, 4), true);`);
      return;
    }
    const line = this.chance(85);
    const value = this.expr(this.chance(60) ? STRING : this.scalar(), 3, false);
    this.put(`${line ? "print" : "write"}(${value.ty});`, `H.print(${value.js}, ${line});`);
  }

  // -------- programa

  func(main: boolean) {
    const params: Func["params"] = [];
    if (!main) {
      for (let n = this.below(5); n > 0; n--) {
        const type = this.type(2);
        params.push({ name: this.name("p"), type, ref: (type.k === "object" || type.k === "array") && this.chance(50) });
      }
    }
    this.result = main || this.chance(30) ? null : this.type(2);
    const f: Func = { name: main ? "main" : this.name("go"), params, result: this.result };
    this.scope = params.map((p) => ({ name: p.name, type: p.type, frozen: !p.ref && !isScalar(p.type) && p.type.k !== "string", writable: false }));
    this.put(
      `${main ? "export " : ""}function ${f.name}(${params.map((p) => `${p.ref ? "ref " : ""}${p.name}: ${named(p.type)}`).join(", ")}): ${f.result ? named(f.result) : "void"}${main ? " uses io.out" : ""} {`,
      `function ${f.name}(${params.map((p) => p.name).join(", ")}) { return H.inside(() => {`,
    );
    this.indent = 1;
    for (let n = (main ? 10 : 3) + this.below(main ? 15 : 9); n > 0; n--) this.statement(2);
    for (const v of this.scope) if (this.chance(main ? 70 : 20)) this.put(`print(${this.shower(v.type)}(${v.name}, 4));`, `H.print(show(${v.name}, 4), true);`);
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
    for (const record of this.records) {
      for (let n = 1 + this.below(5); n > 0; n--) {
        let type = this.type(2);
        // um objeto dentro de outro só com null, ou não haveria como criar o primeiro
        if (type.k === "object") type = maybe(type);
        record.fields.push({ name: this.name("f"), type, readonly: this.chance(20) });
      }
      this.ty.push(`interface ${record.name} { ${record.fields.map((f) => `${f.readonly ? "readonly " : ""}${f.name}: ${named(f.type)};`).join(" ")} }`);
      this.ty.push(`function new${record.name}(x: ${record.name}): ${record.name} { return x; }`);
      this.js.push(`const new${record.name} = (x) => x;`);
    }
    for (let n = 2 + this.below(5); n > 0; n--) this.func(false);
    this.func(true);
    this.ty.push(...this.shows);
  }
}

// Mostra um valor como as funções que o gerador escreve em Types.
function showAs(record: Record[]) {
  const fields = new Map(record.flatMap((r) => r.fields.map((f) => [f.name, f.type] as const)));
  const show = (value: any, depth: number, type?: Type): string => {
    H.step();
    if (value === null) return "null";
    if (typeof value === "string") return `'${value}'`;
    if (typeof value !== "object") return String(value);
    if (depth === 0) return "~";
    if (Array.isArray(value)) return `${value.length}[${value.slice(0, 6).map((x) => show(x, depth - 1)).join(",")}]`;
    const names = record.find((r) => Object.keys(value).every((name) => r.fields.some((f) => f.name === name)))!.fields;
    return `{${names.map((f) => `${f.name}=${show(value[f.name], depth - 1, fields.get(f.name))}`).join(" ")}}`;
  };
  return show;
}

// ------------------------------------------------------------------ comparação

const names: { [code: string]: string } = {
  D0001: "index_out_of_bounds", D0002: "integer_overflow", D0003: "division_by_zero",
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
    if (error instanceof TooLong) continue; // sorteia outro no lugar
    if (!(error instanceof Defect)) {
      writeFileSync(file, `${marked}\n${generator.js.join("\n")}`);
      throw error;
    }
    const before = marked.slice(0, marked.indexOf(`\u0001${error.mark}\u0002`)).replace(/\u0001\d+\u0002/g, "");
    const line = before.lastIndexOf("\n") + 1;
    exit = 101;
    ending = error.code;
    stderr = `defect ${error.code} ${names[error.code]} at ${file}:${before.split("\n").length}:${Buffer.byteLength(before.slice(line)) + 1}\n`;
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
    if (result.exit === exit && result.stdout === stdout && result.stderr === stderr) continue;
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
console.log(`${done} programas a partir da semente ${first}: ${failures} falhas; finais: ${JSON.stringify(seen)}`);
process.exit(failures ? 1 : 0);
