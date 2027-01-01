// The index and the length that a D0001 shows, in each type of array and in `string`, with each type of index: in a
// read, a write, a borrow, a swap, in loops and when the array changes length in the middle of the statement.
// The test computes both numbers on its own. It also demands the line and the column, and the same whole output, with and
// without the optimizer. It draws nothing at random: these are all the combinations.
// Usage: node compiler/test/bounds.ts [--compiler FILE] [--work DIR]
import { spawn } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { compiler as built, exe, windows, workFolder } from "./system.ts";

const { values: options } = parseArgs({ options: { compiler: { type: "string", default: built }, work: { type: "string" } } });
const compiler = resolve(options.compiler);
const folder = workFolder("bounds");

function run(command: string, args: string[], stdout: "pipe" | "ignore" = "pipe"): Promise<{ status: number | null; text: string }> {
  return new Promise((done) => {
    const child = spawn(command, args, { stdio: ["ignore", stdout, "pipe"] });
    const parts: Buffer[] = [];
    child.stdout?.on("data", (part: Buffer) => parts.push(part));
    child.stderr!.on("data", (part: Buffer) => parts.push(part));
    child.on("close", (status) => done({ status, text: Buffer.concat(parts).toString() }));
  });
}

// The index and the length of the check that fails with n elements and index i, or null if none fails.
async function outputs(program: string, n: bigint, i: bigint, used: Shape[], most: bigint): Promise<string[]> {
  if (!windows) {
    const loop = `i=0; while [ $i -lt ${used.length} ]; do "$0" ${n} ${i} $i 2>&1 >/dev/null; echo "= $?"; i=$((i+1)); done`;
    return (await run("/bin/sh", ["-c", loop, program])).text.split(/(?<=^= \d+\n)/m);
  }
  const all: string[] = [];
  for (const [which, shape] of used.entries()) {
    const isTried = shape.when === undefined || shape.when(n, i, most);
    const one = isTried ? await run(program, [`${n}`, `${i}`, `${which}`], "ignore") : null;
    all.push(one === null ? "" : `${one.text.replaceAll("\r\n", "\n")}= ${one.status}\n`);
  }
  return all;
}

const kinds = ["T[]", "own T[]", "ref T[]", "[T; N]", "string"] as const;
type Kind = (typeof kinds)[number];
const elements: Record<string, { value: string; field: string }> = {
  u32: { value: "1", field: "" }, u8: { value: "1", field: "" }, f64: { value: "1.5", field: "" }, string: { value: '"t"', field: "" }, P: { value: "one()", field: ".x" },
};
const indexes = { u8: 8, u16: 16, u32: 32, u64: 64, usize: 64 } as const;
type Index = keyof typeof indexes;

// The index and the length of the check that fails with n elements and the index i, or null if none fails.
type Fails = (n: bigint, i: bigint) => [index: bigint, length: bigint] | null;
type Shape = { text: string; fails: Fails; only?: (kind: Kind, element: string) => boolean; when?: (n: bigint, i: bigint, most: bigint) => boolean };
const at = (index: bigint, length: bigint): [bigint, bigint] | null => (index < length ? null : [index, length]);
// The first index, among those the loop visits, that goes past the length.
const first = (from: bigint, to: bigint, step: bigint, n: bigint): [bigint, bigint] | null => {
  const reached = from >= n ? from : from + ((n - from + step - 1n) / step) * step;
  return from < to && reached < to ? [reached, n] : null;
};
const isWritten = (kind: Kind) => kind !== "string";
const isGrowing = (kind: Kind) => kind === "T[]";
const isShort = (_: bigint, i: bigint) => i < 250n; // so that the loop ends, and its arithmetic fits in the type
// `§` marks the bracket that fails. E is the type of the elements, I that of the index, V a value and .F the field of a struct.
const shapes: Shape[] = [
  { text: "print(a§[i].F);", fails: (n, i) => at(i, n) },
  { text: "if (i === i) { hits = same(a§[i].F, W) ? 1 : 2; }", fails: (n, i) => at(i, n) },
  { text: "a§[i] = V;", fails: (n, i) => at(i, n), only: isWritten },
  { text: "a§[i].F = W;", fails: (n, i) => at(i, n), only: (_, element) => element === "P" },
  { text: "a§[i] += V;", fails: (n, i) => at(i, n), only: (kind, element) => isWritten(kind) && element !== "P" },
  { text: "change(ref a§[i]);", fails: (n, i) => at(i, n), only: (kind, element) => isWritten(kind) && kind !== "T[]" && element === "u32" },
  { text: "[a[0], a§[i]] = [a[i], a[0]];", fails: (n, i) => at(i, n), only: isWritten, when: (n) => n > 0n },
  { text: "for (let x: I = 0; x < i; x++) { if (same(a§[x].F, W)) { hits++; } }", fails: (n, i) => first(0n, i, 1n, n), when: isShort },
  { text: "for (let x: I = 0; x < i; x++) { a§[x] = V; }", fails: (n, i) => first(0n, i, 1n, n), only: isWritten, when: isShort },
  { text: "for (let x: I = 0; x < i; x += 3) { if (same(a§[x].F, W)) { hits++; } }", fails: (n, i) => first(0n, i, 3n, n), when: isShort },
  { text: "for (let x: I = 0; x < i; x++) { if (same(a§[x + 1].F, W)) { hits++; } }", fails: (n, i) => first(1n, i + 1n, 1n, n), when: isShort },
  { text: "for (let x: I = i; x > 0; x--) { if (same(a§[x].F, W)) { hits++; } }", fails: (n, i) => (i > 0n ? at(i, n) : null), when: isShort },
  { text: "for (let k: u32 = 0; k < 3; k++) { hits += same(a§[i].F, W) ? 1 : 2; }", fails: (n, i) => at(i, n) },
  { text: "print(a§[a.length].F);", fails: (n) => [n, n] },
  { text: "print(a§[7].F);", fails: (n) => at(7n, n) },
  { text: "print(a§[18446744073709551615].F);", fails: (n) => [18446744073709551615n, n] },
  { text: "a§[i] = cut(ref a);", fails: (n, i) => at(i, n === 0n ? 0n : n - 1n), only: isGrowing },
  { text: "a§[i] = more(ref a);", fails: (n, i) => at(i, n + 1n), only: isGrowing },
  { text: "for (let x: I = 0; x < i; x++) { a.pop(); if (same(a§[x].F, W)) { hits++; } }", only: isGrowing, when: isShort,
    fails: (n, i) => { for (let x = 0n; x < i; x++) if (x >= (n > x ? n - x - 1n : 0n)) return [x, n > x ? n - x - 1n : 0n]; return null; } },
  { text: "const rows: E[][] = [a, []]; print(rows[0]§[i].F);", fails: (n, i) => at(i, n), only: isGrowing },
  { text: "const rows: E[][] = [a, []]; print(rows§[i].length);", fails: (_, i) => at(i, 2n), only: isGrowing },
];

let failures = 0;
let programs = 0;
let runs = 0;
const defects = new Map<Kind, number>();
async function check(kind: Kind, element: string, index: Index): Promise<void> {
  const { value, field } = elements[element]!;
  const most = (1n << BigInt(indexes[index])) - 1n;
  const used = shapes.filter((shape) => shape.only === undefined || shape.only(kind, element));
  const sizes = kind === "[T; N]" ? [1n, 3n, 200n] : kind === "string" ? [0n, 1n, 3n, 90n, 200n] : [0n, 1n, 3n, 200n];
  for (const fixed of kind === "[T; N]" ? sizes : [0n]) {
    const lines: string[] = [];
    const places = used.map((shape, which) => {
      const body = shape.text.replaceAll(".F", field).replace(/\bI\b/g, index).replace(/\bE\b/g, element).replace(/\bV\b/g, value).replace(/\bW\b/g, element === "P" ? "u32(1)" : value);
      const type = kind === "string" ? "a: string" : kind === "[T; N]" ? `ref a: [${element}; ${fixed}]` : kind === "T[]" ? `ref a: ${element}[]` : `a: ${kind.slice(0, 3)} ${element}[]`;
      const written = `function go${which}(${type}, i: ${index}): void uses io.out { let hits: u32 = 0; ${body} print(hits);${kind === "own T[]" ? " free(a);" : ""} }`;
      lines.push(written.replace("§", ""));
      return written.indexOf("§") + 1;
    });
    const calls = (given: string) => `switch (which) {\n${used.map((_, which) => `    case ${which}: go${which}(${given}, i); break;`).join("\n")}\n    default: ${given === "a" && kind !== "string" ? "free(a);" : 'print("nada");'}\n  }`;
    const make = kind === "string" ? `const a = "t".repeat(n);\n  ${calls("a")}`
      : kind === "T[]" ? `const a: ${element}[] = [];\n  for (let k: usize = 0; k < n; k++) { a.push(${value}); }\n  ${calls("ref a")}`
      : kind === "[T; N]" ? `let a: [${element}; ${fixed}] = new Array<${element}>(${fixed}).fill(${value});\n  ${calls("ref a")}`
      : `try {\n  const a = try alloc<${element}>(n);\n  a.fill(${value});\n  ${kind === "ref T[]" ? `${calls("ref a")}\n  free(a);` : calls("a")}\n  } catch (e) { switch (e.kind) { case "OutOfMemory": print("memória"); break; } }`;
    lines.push("struct P { x: u32; y: u8; }", "function one(): P { return { x: 1, y: 1 }; }", "function same<T extends Equal>(a: T, b: T): boolean { return a === b; }", "function change(ref x: u32): void { x += 1; }",
      ...(kind === "T[]" ? [`function cut(ref a: ${element}[]): ${element} { a.pop(); return ${value}; }`, `function more(ref a: ${element}[]): ${element} { a.push(${value}); return ${value}; }`] : []),
      `export function main(): 0 | 9 uses io.out, os.args {
  const given = args();
  const n = parse<usize>(given[0]);
  const i = parse<${index}>(given[1]);
  const which = parse<u32>(given[2]);
  if (n === null || i === null || which === null) { return 9; }
  ${make}
  return 0;
}`);
    const source = join(folder, `${kinds.indexOf(kind)}-${element}-${index}-${fixed}.ty`);
    writeFileSync(source, `${lines.join("\n")}\n`);
    const both: string[] = [];
    for (const how of ["--internal-plain", "--internal-did"]) {
      const made = await run(compiler, ["build", how, source, "-o", `${source}${how}${exe}`]);
      if (made.status !== 0) throw new Error(`${kind} de ${element}, ${index}: ${made.text.slice(0, 600)}`);
      both.push(`${source}${how}${exe}`);
    }
    programs++;
    for (const n of kind === "[T; N]" ? [fixed] : sizes) {
      for (const i of new Set([0n, 1n, n - 1n, n, n + 1n, 2n * n + 2n, most - 1n, most])) {
        if (i < 0n || i > most) continue;
        const [plain, optimized] = await Promise.all(both.map((program) => outputs(program, n, i, used, most)));
        used.forEach((shape, which) => {
          if (shape.when !== undefined && !shape.when(n, i, most)) return;
          runs++;
          const wanted = shape.fails(n, i);
          const start = wanted === null ? "= 0\n" : `defect D0001 index_out_of_bounds at ${source}:${which + 1}:${places[which]}\n  index ${wanted[0]}, length ${wanted[1]}\n  called by `;
          if (wanted !== null) defects.set(kind, (defects.get(kind) ?? 0) + 1);
          const [one, two] = [plain![which] ?? "", optimized![which] ?? ""];
          if (one === two && (wanted === null ? one === start : one.startsWith(start) && one.endsWith("\n= 101\n"))) return;
          failures++;
          if (failures <= 5) console.log(`FALHOU ${kind} de ${element}, n = ${n}, i: ${index} = ${i}: ${shape.text}\n  esperado: ${JSON.stringify(start)}\n  sem:      ${JSON.stringify(one)}\n  com:      ${JSON.stringify(two)}`);
        });
      }
    }
  }
}
const all = kinds.flatMap((kind) => (kind === "string" ? ["string"] : Object.keys(elements).filter((one) => kind === "T[]" || one !== "string")).flatMap((element) => (Object.keys(indexes) as Index[]).map((index) => [kind, element, index] as const)));
await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
  for (let one = all.shift(); one !== undefined; one = all.shift()) await check(...one);
}));
for (const kind of kinds) {
  if ((defects.get(kind) ?? 0) >= 1000) continue;
  failures++;
  console.log(`FALHOU: só ${defects.get(kind) ?? 0} defeitos em ${kind}`);
}
rmSync(folder, { recursive: true, force: true });
console.log(`${programs} programas, ${runs} vezes, defeitos ${JSON.stringify(Object.fromEntries(defects))}: ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
