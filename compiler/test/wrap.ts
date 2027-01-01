// wrap<T> with arithmetic inside: draws expressions and compares with a separate computation, of unlimited integers, in which
// only << and ~ cut at the width of their type. What does not reach the wrap only through + - * & | ^ ~, unary - and the
// left side of << is still checked, and each defect is looked for in a program of its own.
// Usage: node compiler/test/wrap.ts [--wine] [--seed N] [--count N] [--defects N] [--work DIR]
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" }, count: { type: "string", default: "100000" }, defects: { type: "string", default: "150" },
    wine: { type: "boolean" }, work: { type: "string" },
  },
});
let state = Number(options.seed);
const below = (n: number) => {
  state = (state + 0x6d2b79f5) | 0;
  let x = Math.imul(state ^ (state >>> 15), 1 | state);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) % n;
};
const pick = <T>(list: readonly T[]): T => list[below(list.length)]!;

type Type = { name: string; bits: number; signed: boolean };
const types: Type[] = ["i8", "i16", "i32", "i64", "u8", "u16", "u32", "u64", "usize"].map((name) => ({
  name, bits: name === "usize" ? 64 : Number(name.slice(1)), signed: name[0] === "i",
}));
const cut = (value: bigint, { bits, signed }: Type) => (signed ? BigInt.asIntN(bits, value) : BigInt.asUintN(bits, value));
const lowest = ({ bits, signed }: Type) => (signed ? -(1n << BigInt(bits - 1)) : 0n);
const highest = ({ bits, signed }: Type) => (1n << BigInt(signed ? bits - 1 : bits)) - 1n;
class Defect extends Error {
  code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

// The text and the value. With low, only the low bits of the result reach the wrap, and the arithmetic has no limit.
// bare: there are only literals in it, and nothing says its type.
type Expression = { text: string; bare?: boolean; value: (low: boolean) => bigint };
type Variables = Map<string, { type: Type; value: bigint }>;

function valueOf(type: Type): bigint {
  const near = pick([lowest(type), highest(type), 0n, 1n, highest(type) / 2n, 1n << BigInt(below(type.bits - 1))]) + BigInt(below(5) - 2);
  const any = cut((BigInt(below(2 ** 32)) << 32n) | BigInt(below(2 ** 32)), type);
  const value = below(3) === 0 ? any : near;
  return value < lowest(type) || value > highest(type) ? 1n : value;
}

function make(type: Type, target: Type, depth: number, variables: Variables): Expression {
  const variable = (wanted?: bigint): Expression => {
    const name = `${type.name}_${wanted === undefined ? below(6) : "bits"}`;
    if (!variables.has(name)) variables.set(name, { type, value: wanted ?? valueOf(type) });
    const { value } = variables.get(name)!;
    return { text: name, value: () => value };
  };
  const inner = () => make(type, target, depth - 1, variables);
  const one = () => {
    const a = inner();
    return a.bare ? variable() : a;
  };
  const two = () => {
    const [a, b] = [inner(), inner()];
    return a.bare && b.bare ? [a, variable()] as const : [a, b] as const;
  };
  const wide = type.bits >= target.bits;
  const checked = (value: bigint) => {
    if (value < lowest(type) || value > highest(type)) throw new Defect("D0002");
    return value;
  };
  const kind = depth <= 0 ? below(4) : below(22);
  if (kind < 3) return variable();
  if (kind === 3) {
    const value = valueOf(type);
    if (value === lowest(type) && type.signed) return { text: "1", bare: true, value: () => 1n };
    return { text: value < 0n ? `(${value})` : `${value}`, bare: true, value: () => value };
  }
  if (kind < 13) {
    const operator = pick(["+", "-", "*"] as const);
    const [a, b] = two();
    return {
      text: `(${a.text} ${operator} ${b.text})`,
      value: (low) => {
        const free = low && wide;
        const [x, y] = [a.value(free), b.value(free)];
        const result = operator === "+" ? x + y : operator === "-" ? x - y : x * y;
        return free ? result : checked(result);
      },
    };
  }
  if (kind < 15) {
    const operator = pick(["&", "|", "^"] as const);
    const [a, b] = two();
    return {
      text: `(${a.text} ${operator} ${b.text})`,
      value: (low) => {
        const [x, y] = [a.value(low), b.value(low)];
        return operator === "&" ? x & y : operator === "|" ? x | y : x ^ y;
      },
    };
  }
  if (kind === 15) {
    const a = one();
    return { text: `(~${a.text})`, value: (low) => cut(~a.value(low), type) };
  }
  if (kind === 16 && type.signed) {
    const a = one();
    return { text: `(-(${a.text}))`, value: (low) => (low && wide ? -a.value(true) : checked(-a.value(false))) };
  }
  if (kind <= 18) {
    const [a, left] = [one(), kind !== 17];
    const amount = below(12) === 0 ? variable(BigInt(type.bits)) : pick([null, one()]);
    const by = amount ?? { text: `${below(type.bits)}`, value: () => 0n };
    const count = amount === null ? BigInt(by.text) : null;
    return {
      text: `(${a.text} ${left ? "<<" : ">>"} ${by.text})`,
      value: (low) => {
        const x = a.value(left && low);
        const y = count ?? by.value(false);
        if (y < 0n || y >= BigInt(type.bits)) throw new Defect("D0005");
        return left ? cut(x << y, type) : x >> y;
      },
    };
  }
  if (kind === 19) {
    const [a, b] = two();
    const operator = pick(["/", "%"] as const);
    return {
      text: `(${a.text} ${operator} ${b.text})`,
      value: () => {
        const [x, y] = [a.value(false), b.value(false)];
        if (y === 0n) throw new Defect("D0003");
        if (type.signed && y === -1n && x === lowest(type)) throw new Defect("D0002");
        return operator === "/" ? x / y : x % y;
      },
    };
  }
  if (kind === 20) {
    const [[a, b], [c, d]] = [two(), two()];
    return { text: `(${a.text} < ${b.text} ? ${c.text} : ${d.text})`, value: () => (a.value(false) < b.value(false) ? c : d).value(false) };
  }
  const from = pick(types);
  let a = make(from, type, depth - 1, variables);
  if (a.bare) a = make(from, type, 0, variables);
  if (a.bare) return one();
  return { text: `wrap<${type.name}>(${a.text})`, value: () => cut(a.value(true), type) };
}

type Case = { text: string; variables: Variables; wanted: string; target: Type };
function sample(): Case | null {
  const [type, target] = [pick(types), pick(types)];
  const variables: Variables = new Map();
  const expression = make(type, target, 1 + below(4), variables);
  if (expression.bare) return null;
  let wanted: string;
  try {
    wanted = `${cut(expression.value(true), target)}`;
  } catch (error) {
    if (!(error instanceof Defect)) throw error;
    wanted = error.code;
  }
  return { text: expression.text, variables, wanted, target };
}
// The variables are parameters, so that the value is not known at compile time.
const program = (cases: Case[]) =>
  cases.map(({ text, variables, target }, i) => {
    const list = [...variables].map(([name, { type }]) => `${name}: ${type.name}`).join(", ");
    return `function go${i}(${list}): ${target.name} { return wrap<${target.name}>(${text}); }\n`;
  }).join("")
  + `export function main(): void uses io.out {\n${
    cases.map(({ variables }, i) => `  print(go${i}(${[...variables.values()].map(({ value }) => value).join(", ")}));\n`).join("")
  }}\n`;

const folder = workFolder("wrap");
const file = join(folder, "case.ty");
const launch = (command: string[]) => run(wine ? [...wine.prefix, wine.loader, ...command] : command, "", { timeoutMs: 120_000 });
let failures = 0;
const fail = (what: string, one: Case, found: string) => {
  failures++;
  if (failures <= 10) console.log(`FALHOU ${what}\n${program([one])}  esperado: ${one.wanted}\n  obtido:   ${found}`);
};
const runs = (cases: Case[]) => {
  writeFileSync(file, program(cases));
  return launch([compiler, "run", file]);
};
const isDefect = (one: Case) => one.wanted.startsWith("D");
const count = Number(options.count);
const most = Number(options.defects);
let right = 0;
let defects = 0;
let batch: Case[] = [];
const flush = () => {
  const result = runs(batch);
  const lines = result.stdout.split("\n");
  if (result.exit !== 0 || lines.length !== batch.length + 1 || lines.at(-1) !== "") {
    failures++;
    console.log(`FALHOU ${batch.length} expressões juntas: ${result.exit ?? result.failure}, ${lines.length - 1} linhas ${result.stderr.slice(0, 600)}`);
  } else {
    batch.forEach((one, i) => {
      if (lines[i] !== one.wanted) fail("valor", one, lines[i]!);
    });
  }
  right += batch.length;
  batch = [];
};
while (right + batch.length < count && failures < 10) {
  const one = sample();
  if (one === null) continue;
  if (!isDefect(one)) {
    batch.push(one);
    if (batch.length === 1000 || right + batch.length === count) flush();
  } else if (defects < most) {
    defects++;
    const { exit, stderr } = runs([one]);
    if (exit !== 101 || !stderr.startsWith(`defect ${one.wanted} `)) fail("defeito", one, `${exit} ${stderr}`);
  }
}
console.log(`${right} expressões a partir da semente ${options.seed} e ${defects} defeitos: ${failures} falhas`);
rmSync(folder, { recursive: true, force: true });
process.exit(failures ? 1 : 0);
