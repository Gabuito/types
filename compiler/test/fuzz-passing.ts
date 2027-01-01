// Draws programs in which errors and effects pass from one function to another: functions that return
// functions, that receive them, and that store them in interfaces, arrays and Map, with generic throws and uses.
// This file knows, at each point, which errors and effects are possible, and writes the program with
// exactly those. It has to be accepted and give the same output as the JavaScript version. Then an
// error or effect is removed from one of the places that declare it, and the program has to be refused. It is
// also refused when an already created value, such as what a generic function returned, later receives a
// function that does more than its type says.
// Usage: node compiler/test/fuzz-passing.ts [--seed N] [--count N] [--wine] [--keep DIR] [--work DIR] [--compiler FILE]
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler as current, exe, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" },
    count: { type: "string", default: "500" },
    wine: { type: "boolean", default: false },
    keep: { type: "string" },
    work: { type: "string" },
    compiler: { type: "string" }, // to check that the random programs find the defects of another version
  },
});
const compiler = options.compiler ? resolve(options.compiler) : current;

// The errors and effects are names: those of the program, or type parameters of the enclosing function.
type Shape =
  | { k: "item" }
  | { k: "type"; name: string } // a type parameter
  | { k: "func"; params: Shape[]; errors: string[]; effects: string[]; of: Shape }
  | { k: "box" | "cell" | "maker" | "list" | "map"; of: Shape }
  | { k: "held"; name: string; of: Shape }; // an interface without parameters, only for this type
type Func = Shape & { k: "func" };
interface Value {
  name: string;
  shape: Shape;
}
interface Generic {
  name: string;
  types: { name: string; is: "Error" | "Effect" | "" }[];
  params: Shape[];
  errors: string[];
  effects: string[];
  result: Shape;
}
// The body being written.
interface Body {
  values: Value[];
  ty: string[];
  js: string[];
  errors: Set<string>;
  effects: Set<string>;
  depth: number;
}
type Bound = Map<string, string[] | Shape>;

const ITEM: Shape = { k: "item" };
const ERRORS = ["Late", "Lost", "Shut"];
const EFFECTS = ["io.out", "fs.read", "os.args"];
const union = (...lists: Iterable<string>[]) => [...new Set(lists.flatMap((list) => [...list]))].sort();
const sameSet = (a: string[], b: string[]) => union(a).join() === union(b).join();

class Generator {
  state: number;
  names = 0;
  sites = 0; // places from which an error or effect can be removed
  wrongs = 0; // statements that hand a function to a place that does not accept it
  generics: Generic[] = [];
  top: string[] = [];
  topJs: string[] = [];

  constructor(seed: number) {
    this.state = seed * 2654435761 + 12345;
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

  // -------- types

  // A list of throws, uses or case, where each name carries its number if it can be removed.
  atoms(word: string, list: string[], site: boolean): string {
    return `\u0001${word}|${list.map((x) => (site ? `${x}#${this.sites++}` : x)).join(",")}\u0002`;
  }
  does(errors: string[], effects: string[], site: boolean): string {
    return this.atoms("throws", errors, site) + this.atoms("uses", effects, site);
  }
  // What a function declares. With nothing written it would be inferred, so the last name is replaced by another.
  declares(errors: string[], effects: string[]): string {
    return this.atoms("throws-or-Spare", errors, true) + this.atoms("uses-or-fs.write", effects, true);
  }
  text(shape: Shape, site = false): string {
    switch (shape.k) {
      case "item": return "Item";
      case "type":
      case "held": return shape.name;
      case "box": return `Box<${this.text(shape.of, site)}>`;
      case "cell": return `Cell<${this.text(shape.of, site)}>`;
      case "maker": return `Maker<${this.text(shape.of, site)}>`;
      case "list": return `(${this.text(shape.of, site)})[]`;
      case "map": return `Map<string, ${this.text(shape.of, site)}>`;
      case "func": {
        const params = shape.params.map((p, i) => `g${i}: ${this.text(p, site)}`).join(", ");
        return `(${params}) => ${this.result(shape.of, site)}${this.does(shape.errors, shape.effects, site)}`;
      }
    }
  }
  result(shape: Shape, site: boolean) {
    return shape.k === "func" ? `(${this.text(shape, site)})` : this.text(shape, site);
  }
  key = (shape: Shape): string => JSON.stringify(shape);

  // A parameter type that accepts this value, with type parameters in place of parts of it.
  pattern(shape: Shape, types: Generic["types"]): Shape {
    if (shape.k === "item" || shape.k === "held") return shape;
    if (shape.k === "type" || this.chance(12)) return { k: "type", name: this.typeName("", types) };
    if (shape.k !== "func") return { ...shape, of: this.pattern(shape.of, types) };
    const part = (list: string[], is: "Error" | "Effect") =>
      this.chance(15) && !list.some((x) => /^[EF]\d/.test(x)) ? list : [this.typeName(is, types)];
    return {
      k: "func",
      params: shape.params.map((p) => this.pattern(p, types)),
      errors: part(shape.errors, "Error"),
      effects: part(shape.effects, "Effect"),
      of: this.pattern(shape.of, types),
    };
  }
  typeName(is: "Error" | "Effect" | "", types: Generic["types"]): string {
    const known = types.filter((t) => t.is === is);
    if (known.length && this.chance(40)) return this.pick(known).name;
    const name = this.name(is === "Error" ? "E" : is === "Effect" ? "F" : "T");
    types.push({ name, is });
    return name;
  }

  // What each type parameter is in this call, or null if the call is not valid.
  // The outermost function of an argument can do less than declared; those inside it cannot.
  bind(generic: Generic, args: Shape[]): Bound | null {
    const bound: Bound = new Map();
    const inside: [string, string[]][] = [];
    const part = (wanted: string[], found: string[], outer: boolean): boolean => {
      const name = wanted[0];
      if (wanted.length === 1 && generic.types.some((t) => t.name === name)) {
        bound.set(name!, union((bound.get(name!) as string[]) ?? [], found));
        if (!outer) inside.push([name!, found]);
        return true;
      }
      return outer ? found.every((x) => wanted.includes(x)) : sameSet(wanted, found);
    };
    const match = (wanted: Shape, found: Shape, outer: boolean): boolean => {
      if (wanted.k === "type") {
        if (!generic.types.some((t) => t.name === wanted.name)) return this.key(wanted) === this.key(found);
        const before = bound.get(wanted.name) as Shape | undefined;
        bound.set(wanted.name, found);
        return !before || this.key(before) === this.key(found);
      }
      if (wanted.k !== found.k) return false;
      if (wanted.k === "item") return true;
      if (wanted.k === "held") return wanted.name === (found as { name: string }).name;
      if (wanted.k === "func") {
        const f = found as Func;
        if (wanted.params.length !== f.params.length || !wanted.params.every((p, i) => match(p, f.params[i]!, false))) return false;
        if (!part(wanted.errors, f.errors, outer) || !part(wanted.effects, f.effects, outer)) return false;
      }
      return match(wanted.of, (found as { of: Shape }).of, false);
    };
    if (!generic.params.every((p, i) => match(p, args[i]!, true))) return null;
    if (!inside.every(([name, list]) => sameSet(bound.get(name) as string[], list))) return null;
    return generic.types.every((t) => bound.has(t.name)) ? bound : null;
  }
  put(list: string[], bound: Bound): string[] {
    return union(...list.map((x) => (bound.get(x) as string[]) ?? [x]));
  }
  substitute(shape: Shape, bound: Bound): Shape {
    if (shape.k === "type") return bound.get(shape.name) as Shape;
    if (shape.k === "item" || shape.k === "held") return shape;
    const of = this.substitute(shape.of, bound);
    if (shape.k !== "func") return { ...shape, of };
    return { k: "func", params: shape.params.map((p) => this.substitute(p, bound)), errors: this.put(shape.errors, bound), effects: this.put(shape.effects, bound), of };
  }

  // -------- statements: each one creates a value from those that already exist

  // written: the expression only works with the type written.
  keep(body: Body, shape: Shape, ty: string, js: string, written = false) {
    const name = this.name("v");
    const type = written || this.chance(35) ? `: ${this.text(shape, true)}` : "";
    body.ty.push(`  const ${name}${type} = ${ty};`);
    body.js.push(`  const ${name} = ${js};`);
    body.values.push({ name, shape });
  }
  some<K extends Shape["k"]>(body: Body, ...kinds: K[]): (Value & { shape: Shape & { k: K } }) | null {
    const found = body.values.filter((v) => (kinds as string[]).includes(v.shape.k));
    // the last ones, so that the chains get long
    return found.length ? (found[Math.max(this.below(found.length), this.below(found.length))] as Value & { shape: Shape & { k: K } }) : null;
  }
  size(shape: Shape): number {
    return "of" in shape ? 1 + this.size(shape.of) + (shape.k === "func" ? shape.params.reduce((sum, p) => sum + this.size(p), 0) : 0) : 1;
  }
  called(errors: string[], ty: string) {
    return errors.length ? `try ${ty}` : ty;
  }
  // The arguments to call the function, or null if no value works.
  args(body: Body, f: Func): Value[] | null {
    const args: Value[] = [];
    for (const param of f.params) {
      const found = body.values.filter((v) => this.bind({ name: "", types: [], params: [param], errors: [], effects: [], result: ITEM }, [v.shape]));
      if (!found.length) return null;
      args.push(this.pick(found));
    }
    return args;
  }

  // This place accepts the function. Without lists, it can accept one that does more, in it or inside it.
  takes(wanted: Shape, found: Shape, lists = true): boolean {
    if (lists) return this.bind({ name: "", types: [], params: [wanted], errors: [], effects: [], result: ITEM }, [found]) !== null;
    const bare = (shape: Shape): Shape => {
      const inner = "of" in shape ? { ...shape, of: bare(shape.of) } : shape;
      return inner.k === "func" ? { ...inner, params: inner.params.map(bare), errors: [], effects: [] } : inner;
    };
    return this.key(bare(wanted)) === this.key(bare(found));
  }
  // After being created, a value receives another function: stored in it or as its argument.
  give(body: Body) {
    if (this.chance(15)) { // only values of the same type can be compared
      const a = this.some(body, "box", "cell", "maker", "list", "map");
      const others = body.values.filter((v) => a && v !== a && v.shape.k === a.shape.k && this.takes(a.shape, v.shape, false));
      if (!a || !others.length) return;
      const b = this.pick(others);
      const line = `  const ${this.name("w")} = ${a.name} === ${b.name};`;
      body.ty.push(this.key(a.shape) === this.key(b.shape) ? line : `\u0003${this.wrongs++}|${line}\u0004`);
      return;
    }
    const holder = this.some(body, "cell", "list", "map", "func");
    if (!holder) return;
    const { shape } = holder;
    if (shape.k === "func") { // only the wrong one: the right one is already a common call
      const i = shape.params.length ? this.below(shape.params.length) : -1;
      const found = body.values.filter((v) => i >= 0 && !this.takes(shape.params[i]!, v.shape) && this.takes(shape.params[i]!, v.shape, false));
      const args = this.args(body, shape);
      if (!found.length || !args) return;
      args[i] = this.pick(found);
      const call = this.called(shape.errors, `${holder.name}(${args.map((a) => a.name).join(", ")})`);
      body.ty.push(`\u0003${this.wrongs++}|  const ${this.name("w")} = () => ${call};\u0004`);
      return;
    }
    const set = (name: string) => ({ cell: `.f = ${name}`, list: `.push(${name})`, map: `.set("a", ${name})` })[shape.k as "cell" | "list" | "map"];
    const right = body.values.filter((v) => this.takes(shape.of, v.shape));
    const wrong = body.values.filter((v) => !this.takes(shape.of, v.shape) && this.takes(shape.of, v.shape, false));
    if (right.length && this.chance(50)) {
      const { name } = this.pick(right);
      body.ty.push(`  ${holder.name}${set(name)};`);
      body.js.push(`  ${holder.name}${set(name)};`);
    }
    if (wrong.length) body.ty.push(`\u0003${this.wrongs++}|  ${holder.name}${set(this.pick(wrong).name)};\u0004`);
  }

  step(body: Body) {
    if (body.depth === 0 && this.chance(20)) this.give(body); // in a generic one, the values can come from a parameter without ref
    const v = this.pick(body.values);
    if (this.size(v.shape) > 9) return;
    const how = this.below(100);
    if (how < 20) {
      const f = this.some(body, "func");
      const args = f && this.args(body, f.shape);
      if (!f || !args) return;
      f.shape.errors.forEach((x) => body.errors.add(x));
      f.shape.effects.forEach((x) => body.effects.add(x));
      const call = `${f.name}(${args.map((a) => a.name).join(", ")})`;
      this.keep(body, f.shape.of, this.called(f.shape.errors, call), call);
    } else if (how < 27) {
      this.keep(body, { k: "func", params: [], errors: [], effects: [], of: v.shape }, `() => ${v.name}`, `() => ${v.name}`);
    } else if (how < 34) {
      const f = this.some(body, "func");
      const args = f && this.args(body, f.shape);
      if (!f || !args) return;
      const call = `${f.name}(${args.map((a) => a.name).join(", ")})`;
      this.keep(body, { ...f.shape, params: [] }, `() => ${this.called(f.shape.errors, call)}`, `() => ${call}`);
    } else if (how < 39) { // a function that receives another
      const f = this.some(body, "func");
      if (!f || f.shape.params.length) return;
      this.keep(body, { ...f.shape, params: [f.shape] }, `(g: ${this.text(f.shape)}) => ${this.called(f.shape.errors, "g()")}`, "(g) => g()");
    } else if (how < 45) {
      this.keep(body, { k: "box", of: v.shape }, `{ f: ${v.name} }`, `{ f: ${v.name} }`, true);
    } else if (how < 46) {
      this.keep(body, { k: "cell", of: v.shape }, `{ f: ${v.name} }`, `{ f: ${v.name} }`, true);
    } else if (how < 49) {
      this.keep(body, { k: "maker", of: v.shape }, `{ make: () => ${v.name} }`, `{ make: () => ${v.name} }`, true);
    } else if (how < 53) {
      this.keep(body, { k: "list", of: v.shape }, `[${v.name}]`, `[${v.name}]`, true);
    } else if (how < 57) {
      this.keep(body, { k: "map", of: v.shape }, `new Map<string, ${this.text(v.shape, true)}>().set("a", ${v.name})`, `new Map().set("a", ${v.name})`);
    } else if (how < 60 && body.depth === 0) {
      const name = this.name("Held");
      this.top.push(`interface ${name} { readonly f: ${this.text(v.shape, true)}; }`);
      this.keep(body, { k: "held", name, of: v.shape }, `{ f: ${v.name} }`, `{ f: ${v.name} }`, true);
    } else if (how < 70) {
      const holder = this.some(body, "box", "cell", "maker", "list", "map", "held");
      if (!holder) return;
      const [ty, js] = { box: [".f"], cell: [".f"], held: [".f"], maker: [".make()"], list: ["[0]"], map: ['.get("a")!', '.get("a")'] }[holder.shape.k] as [string, string?];
      this.keep(body, holder.shape.of, holder.name + ty, holder.name + (js ?? ty));
    } else if (how < 74) { // a type that allows more than the function does
      const f = this.some(body, "func");
      if (!f) return;
      const [errors, effects] = [union(f.shape.errors, [this.pick(ERRORS)]), union(f.shape.effects, [this.pick(EFFECTS)])];
      const name = this.name("v");
      const shape: Shape = { ...f.shape, errors, effects };
      body.ty.push(`  const ${name}: ${this.text(shape)} = ${f.name};`);
      body.js.push(`  const ${name} = ${f.name};`);
      body.values.push({ name, shape });
    } else if (how < 77) {
      const item = this.some(body, "item");
      if (!item) return;
      body.effects.add("io.out");
      body.ty.push(`  print(${item.name}.name);`);
      body.js.push(`  print(${item.name}.name);`);
    } else if (how < 81) { // the type of the result can only be inferred from the literal
      const f = this.some(body, "func");
      if (!f || f.shape.params.length) return;
      const [made, shape] = this.pick<[string, Shape]>([["[x]", { k: "list", of: f.shape }], ["x", f.shape], ["() => x", { k: "func", params: [], errors: [], effects: [], of: f.shape }]]);
      const call = `apply((x) => ${made}, ${f.name})`;
      this.keep(body, shape, call, call);
    } else this.generic(body);
  }

  // Calls a generic function: one of those that already exist or a new one, made for these values.
  generic(body: Body) {
    let generic: Generic;
    let args: Value[];
    let bound: Bound | null = null;
    if (this.generics.length && this.chance(40)) {
      generic = this.pick(this.generics);
      args = generic.params.map(() => this.pick(body.values));
      for (let tries = 0; tries < 20 && !(bound = this.bind(generic, args.map((a) => a.shape))); tries++) args = generic.params.map(() => this.pick(body.values));
      if (!bound) return;
    } else {
      if (body.depth > 1) return;
      const functional = body.values.filter((v) => v.shape.k !== "item");
      if (!functional.length) return;
      args = [this.pick(functional)];
      while (args.length < 3 && this.chance(45)) args.push(this.pick(body.values));
      const types: Generic["types"] = [];
      const params = args.map((a) => this.pattern(a.shape, types));
      generic = { name: this.name("pass"), types, params, errors: [], effects: [], result: ITEM };
      if (!types.length || !(bound = this.bind(generic, args.map((a) => a.shape)))) return;
      this.write(generic, body.depth + 1);
      this.generics.push(generic);
    }
    const errors = this.put(generic.errors, bound);
    errors.forEach((x) => body.errors.add(x));
    this.put(generic.effects, bound).forEach((x) => body.effects.add(x));
    // an argument can also be a literal, which does the same as the function
    const sides = args.map((a, i): [string, string] => {
      const p = generic.params[i]!;
      if (a.shape.k !== "func" || p.k !== "func" || a.shape.params.length || !this.chance(30)) return [a.name, a.name];
      return [`() => ${this.called(a.shape.errors, `${a.name}()`)}`, `() => ${a.name}()`];
    });
    const call = (side: 0 | 1) => `${generic.name}(${sides.map((s) => s[side]).join(", ")})`;
    this.keep(body, this.substitute(generic.result, bound), this.called(errors, call(0)), call(1));
  }
  write(generic: Generic, depth: number) {
    const values = generic.params.map((shape, i) => ({ name: `p${i}`, shape }));
    const body: Body = { values, ty: [], js: [], errors: new Set(), effects: new Set(), depth };
    for (let n = 1 + this.below(6); n > 0; n--) this.step(body);
    const result = body.values.length > values.length && this.chance(30) ? this.pick(body.values) : body.values.at(-1)!;
    generic.result = result.shape;
    generic.errors = union(body.errors);
    generic.effects = union(body.effects);
    const types = generic.types.map((t) => (t.is ? `${t.name} extends ${t.is}` : t.name)).join(", ");
    const params = generic.params.map((p, i) => `p${i}: ${this.text(p)}`).join(", ");
    this.top.push(`function ${generic.name}<${types}>(${params}): ${this.result(generic.result, true)}${this.declares(generic.errors, generic.effects)} {\n${body.ty.join("\n")}\n  return ${result.name};\n}`);
    this.topJs.push(`function ${generic.name}(${generic.params.map((_, i) => `p${i}`).join(", ")}) {\n${body.js.join("\n")}\n  return ${result.name};\n}`);
  }

  program(): [string, string] {
    this.top.push(...[...ERRORS, "Spare"].map((e) => `class ${e} extends Error {}`));
    this.top.push("interface Item { readonly name: string; }", "interface Box<T> { readonly f: T; }", "interface Cell<T> { f: T; }", "interface Maker<T> { readonly make: () => T; }");
    this.top.push("function apply<T, U, E extends Error, F extends Effect>(make: (x: () => U throws E uses F) => T, x: () => U throws E uses F): T { return make(x); }");
    this.topJs.push("function apply(make, x) { return make(x); }");
    const body: Body = { values: [], ty: [], js: [], errors: new Set(), effects: new Set(), depth: 0 };
    for (let n = 2 + this.below(3); n > 0; n--) {
      const name = this.name("leaf");
      const errors = ERRORS.filter(() => this.chance(35));
      const effects = EFFECTS.filter(() => this.chance(35));
      const speaks = effects.includes("io.out") ? ` print("${name}");` : "";
      const fails = errors.length > 0 && this.chance(20);
      this.top.push(`function ${name}(): Item${this.does(errors, effects, false)} {${speaks} ${fails ? `throw new ${errors[0]}();` : `return { name: "of ${name}" };`} }`);
      this.topJs.push(`function ${name}() {${speaks} ${fails ? `throw "${errors[0]}";` : `return { name: "of ${name}" };`} }`);
      body.values.push({ name, shape: { k: "func", params: [], errors: union(errors), effects: union(effects), of: ITEM } });
    }
    for (let n = 6 + this.below(12); n > 0; n--) this.step(body);
    const [errors, effects] = [union(body.errors), union(body.effects)];
    this.top.push(`function work(): void${this.declares(errors, effects)} {\n${body.ty.join("\n")}\n}`);
    this.topJs.push(`function work() {\n${body.js.join("\n")}\n}`);
    const start = errors.length
      ? `  try {\n    try work();\n  } catch (e) {\n    switch (e.kind) {${this.atoms("case", errors, true)}\n    }\n  }`
      : "  work();";
    this.top.push(`export function main(): void${this.declares([], union(effects, ["io.out"]))} {\n${start}\n  print("end");\n}`);
    this.topJs.push('try { work(); } catch (e) { if (typeof e !== "string") throw e; print(e); }\nprint("end");');
    return [this.top.join("\n") + "\n", this.topJs.join("\n")];
  }
}

// The program without the error or effect of number dropped and with the wrong statement of number wrong. -1: none.
function render(text: string, dropped: number, wrong = -1): string {
  text = text.replace(/\u0003(\d+)\|([^\u0004]*)\u0004\n?/g, (_, n: string, line: string) => (Number(n) === wrong ? `${line}\n` : ""));
  for (let before = ""; before !== text; ) {
    before = text;
    text = text.replace(/\u0001([\w.-]+)\|([^\u0001\u0002]*)\u0002/g, (_, words: string, list: string) => {
      const [word, other] = words.split("-or-") as [string, string?];
      const names = (list ? list.split(",") : []).filter((x) => x.split("#")[1] !== String(dropped)).map((x) => x.split("#")[0]!);
      if (list && !names.length && other) names.push(other);
      if (word === "case") return names.map((x) => `\n      case "${x}": print("${x}"); break;`).join("");
      return names.length ? ` ${word} ${names.join(word === "throws" ? " | " : ", ")}` : "";
    });
  }
  return text;
}

const folder = options.keep ? resolve(options.keep) : workFolder("fuzz-passing");
mkdirSync(folder, { recursive: true });
const launch = (command: string[]) => run(wine ? [...wine.prefix, wine.loader, ...command] : command, "", { timeoutMs: 60_000 });

const first = Number(options.seed);
const count = Number(options.count);
const refused: { [code: string]: number } = {};
let given = 0;
let failures = 0;
let ran = 0; // at the fifth failure, the test stops
for (let seed = first; seed < first + count && failures < 5; seed++, ran++) {
  const generator = new Generator(seed);
  const [marked, js] = generator.program();
  const file = join(folder, `${seed}.ty`);
  const binary = join(folder, `${seed}${exe}`);
  const output: string[] = [];
  writeFileSync(file, render(marked, -1));
  new Function("print", `"use strict";\n${js}`)((x: string) => output.push(`${x}\n`));

  let problem = "";
  const built = launch([compiler, "build", file, "-o", binary]);
  const result = built.exit === 0 ? launch([binary]) : built;
  if (result.exit !== 0 || result.stdout !== output.join("")) {
    problem = `esperado: saída ${JSON.stringify(output.join(""))}\n  obtido:   código ${result.exit ?? result.failure}, ${result.stderr.slice(0, 300)} ${JSON.stringify(result.stdout)}`;
  }
  for (let n = 0; n < 4 && !problem && generator.sites; n++) {
    const dropped = generator.below(generator.sites);
    writeFileSync(file, render(marked, dropped));
    const checked = launch([compiler, "check", file]);
    const code = checked.stderr.match(/ (T0302|T0501|T0502|T0504|T0601) /)?.[1];
    if (checked.exit !== 1 || !code) problem = `esperado: recusado, porque falta ${marked.match(new RegExp(`\\w[\\w.]*(?=#${dropped}\\b)`))} em uma declaração\n  obtido:   código ${checked.exit ?? checked.failure}, ${checked.stderr.slice(0, 300)}`;
    else refused[code] = (refused[code] ?? 0) + 1;
  }
  for (let n = 0; n < 3 && !problem && generator.wrongs; n++) {
    const wrong = generator.below(generator.wrongs);
    writeFileSync(file, render(marked, -1, wrong));
    const checked = launch([compiler, "check", file]);
    if (checked.exit !== 1 || !checked.stderr.includes(" T0302 ")) {
      const line = marked.match(new RegExp(`\\u0003${wrong}\\|([^\\u0004]*)`))![1]!.trim();
      problem = `esperado: T0302, por causa de ${line}\n  obtido:   código ${checked.exit ?? checked.failure}, ${checked.stderr.slice(0, 300)}`;
    } else given++;
  }
  if (problem) {
    failures++;
    console.log(`FALHOU semente ${seed}: ${file}\n  ${problem}`);
  } else if (!options.keep) {
    rmSync(file);
    rmSync(binary, { force: true });
  }
}
if (!failures && !options.keep) rmSync(folder, { recursive: true, force: true });
console.log(`${ran} programas a partir da semente ${first}: ${failures} falhas; recusados: ${JSON.stringify(refused)}, e ${given} por uma função entregue depois`);
process.exit(failures ? 1 : 0);
