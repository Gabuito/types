// types audit: each raw of a program, with the comment above it or in the reason, and the one of each std module, which always
// has a reason; the lines of the runtime; and what the compiler refuses inside std, with the position: for that, the text of
// std that is inside a copy of the compiler is replaced by another of the same size. On Linux, readText of a 100 MB file
// uses at most 1.1 times its size (types-4.md, criterion 15).
// Usage: node compiler/test/audit.ts [--wine] [--work DIR]
import { chmodSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, root, windows, wine, workFolder } from "./system.ts";

const folder = workFolder("audit");
const launch = (command: string[], cwd = folder) => run(wine ? [...wine.prefix, wine.loader, ...command] : command, "", { timeoutMs: 60_000, cwd });
let checks = 0;
let failures = 0;
function expect(name: string, actual: unknown, wanted: unknown): void {
  checks++;
  const [a, b] = [JSON.stringify(actual), JSON.stringify(wanted)];
  if (a === b) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${b?.slice(0, 1500)}\n  obtido:   ${a?.slice(0, 1500)}`);
}

// ---------------------------------------------------------------- a program

const runtime = join(root, "compiler/runtime");
const assembly = readdirSync(runtime).filter((name) => /\.(?:inc|asm)$/.test(name))
  .flatMap((name) => readFileSync(join(runtime, name), "utf8").split("\n")).filter((line) => /\S/.test(line.replace(/;.*/, ""))).length;
const last = `the runtime has ${assembly} lines of Assembly`;
const file = join(folder, "case.ty");
writeFileSync(file, `// Not of a function.

// Adds one, "quickly".
//   Nothing else.
export raw x64 function one(a: u32 in eax): u32 in eax {
  add eax, 1
}

raw x64 function two(a: u32 in eax): u32 in eax {
  add eax, 2
}

/* Adds
 * three. */
raw x64 function three(a: u32 in eax): u32 in eax {
  add eax, 3
}

// Of something else.

raw x64 function four(a: u32 in eax): u32 in eax {
  add eax, 4
}

export function main(): void uses io.out {
  const raw: u32 = 1;
  print(one(two(three(four(raw)))));
}
`);
const own = launch([compiler, "audit", file]);
const wanted = [["5:8", "one", 'Adds one, "quickly". Nothing else.'], ["9:1", "two", null], ["15:1", "three", "Adds three."], ["21:1", "four", null]] as const;
expect("um programa", [own.exit, own.stdout, own.stderr], [0, `${wanted.map(([at, name, reason]) => `${file}:${at} ${name}: ${reason ?? "no reason"}\n`).join("")}${last}\n`, ""]);
const json = launch([compiler, "audit", file, "--json"]);
expect("um programa (json)", json.stdout.split("\n").filter(Boolean).map((line) => JSON.parse(line)), [...wanted.map(([at, name, reason]) => ({ function: name, at: `${file}:${at}`, reason })), { runtimeLines: assembly }]);
writeFileSync(file, "export function main(): void { }\n");
expect("sem raw", launch([compiler, "audit", file]).stdout, `${last}\n`);
expect("uso errado", launch([compiler, "audit", file, "-o", "x"]).exit, 2);
writeFileSync(file, "export function main(): void { nothing(); }\n");
expect("recusado", launch([compiler, "audit", file]).exit, 1);

// ---------------------------------------------------------------- a std

const std = join(root, "compiler/std");
const modules = readdirSync(std).filter((name) => name.endsWith(".ty")).map((name) => name.slice(0, -3));
const names = modules.map((name) => [name, /^export (?:function|interface|class) (\w+)/m.exec(readFileSync(join(std, `${name}.ty`), "utf8"))![1]!] as const);
writeFileSync(file, `${names.map(([name, one], i) => `import { ${one} as Name${i} } from "std/${name}";\n`).join("")}export function main(): void { }\n`);
const all = launch([compiler, "audit", file, "--json"]);
expect("std: aceita", [all.exit, all.stderr], [0, ""]);
const told = all.stdout.split("\n").filter(Boolean).slice(0, -1).map((line) => JSON.parse(line) as { function: string; at: string; reason: string | null });
const systems = ["gate", "launch", "net", "stop", "system", "thread"].map((name) => `internal/${name}-${windows ? "windows" : "linux"}`);
const written = [...modules, "internal/address", "internal/bytes", "internal/contains", "internal/inside", "internal/test", "internal/waits-task", ...systems].flatMap((name) =>
  readFileSync(join(std, `${name}.ty`), "utf8").split("\n").flatMap((line, i) => /^ *raw \{$/.test(line) ? [`std/${name}:${i + 1}:${line.indexOf("raw") + 1}`] : []));
expect("std: cada raw está na lista", told.map((one) => one.at).sort(), written.sort());
expect("std: há bastante", told.length >= 40, true);
expect("std: cada raw tem o motivo", told.filter((one) => one.reason === null || one.reason.split(" ").length < 5), []);

// ---------------------------------------------------------------- what std may not do

// Each replacement has to exist in the text of the compiler and have the same size.
const text = readFileSync(compiler);
writeFileSync(file, 'import { readText } from "std/fs";\nexport function main(): void { }\n');
const place = (module: string, before: string, inside: string) => {
  const source = readFileSync(join(std, `${module}.ty`), "utf8");
  const at = source.indexOf(inside, source.indexOf(before));
  return `std/${module}:${source.slice(0, at).split("\n").length}:${at - source.lastIndexOf("\n", at - 1)}`;
};
const changes: [name: string, from: string, to: string, code: string, at: string][] = [
  ["#copy fora de raw", "raw {\n      #copy(longer", "{    \n      #copy(longer", "T0302", place("fs", "raw {\n      #copy(longer", "#copy")],
  ["ptr lido fora de raw", "raw {\n    return ptr<u8>(address).read();", "{    \n    return ptr<u8>(address).read();", "T0302", place("internal/bytes", "raw {\n    return ptr<u8>", "read")],
  ["raw sem memory.raw", "function byteAt(address: u64): u8 uses memory.raw {", "function byteAt(address: u64): u8                 {", "T0601", place("internal/bytes", "function byteAt", "byteAt")],
  ["#peek fora de raw", "raw {\n    return ptr<u8>(address).read();", "{    \n    return u8(#peek(address, 5))  ;", "T0302", place("internal/bytes", "raw {\n    return ptr<u8>", "return").replace(/\d+$/, (at) => String(Number(at) + 10))],
  ["raw em um teste", 'export function byteAt(address: u64): u8 uses memory.raw {\n  // Who calls', 'test("a", () => { raw { } });  export function byteAt(address: u64): u8 {', "T0601", place("internal/bytes", "export function byteAt", "export")],
  ["ptr de um texto", "return ptr<u8>(address).read();", "return ptr<string>(address)  ; ", "T0102", place("internal/bytes", "return ptr<u8>(address)", "u8>")],
  ["ptr de uma fração", "return ptr<u8>(address).read();", "return ptr<f64>(address)     ; ", "T0302", place("internal/bytes", "return ptr<u8>(address)", "ptr")],
  ["ptr sem esse método", "ptr<u8>(address).read()", "ptr<u8>(address).free()", "T0311", place("internal/bytes", "return ptr<u8>(address)", "read")],
];
for (const [name, from, to, code, at] of changes) {
  const start = text.indexOf(from);
  expect(`${name}: a troca cabe`, [start > 0, text.indexOf(from, start + 1), Buffer.byteLength(from)], [true, -1, Buffer.byteLength(to)]);
  const changed = Buffer.from(text);
  changed.write(to, start);
  const other = join(folder, `changed${exe}`);
  rmSync(other, { force: true });
  writeFileSync(other, changed);
  chmodSync(other, 0o755);
  const result = launch([other, "check", file]);
  expect(name, [result.exit, result.stderr.split("\n")[0]!.split(" ").slice(0, 2)], [1, [`${at}:`, code]]);
}

// ---------------------------------------------------------------- ptr of each type

// Writes and reads each width in the middle of eight bytes, which are checked one by one.
const types = ["i8", "i16", "i32", "i64", "u8", "u16", "u32", "u64", "usize"].map((name) => ({ name, signed: name[0] === "i", bits: name === "usize" ? 64 : Number(name.slice(1)) }));
const bytes = Array.from({ length: 24 }, (_, i) => (i * 37 + 129) % 256);
const memory = Buffer.from(bytes);
const said: string[] = [];
const lines: string[] = [];
for (const { name, signed, bits } of types) {
  const size = bits / 8;
  const get = (at: number) => (signed ? BigInt.asIntN : BigInt.asUintN)(bits, memory.readBigUInt64LE(at));
  for (const at of [0, 1]) {
    lines.push(`    print(ptr<${name}>(start).add(${at}).read());`);
    said.push(String(get(at * size)));
  }
  const value = signed ? -(2n ** BigInt(bits - 1)) + 5n : 2n ** BigInt(bits) - 3n;
  lines.push(`    ptr<${name}>(start).add(1).write(${value});`, `    print(ptr<${name}>(start + ${size}).read());`, '    print(bytes.map((byte) => `${byte}`).join(" "));');
  for (let i = 0; i < size; i++) memory[size + i] = Number(BigInt.asUintN(64, value) >> BigInt(8 * i) & 255n);
  said.push(String(value), [...memory].join(" "));
}
writeFileSync(file, `function run(bytes: u8[]): void uses io.out, memory.raw {
  // The array has 24 bytes, and only the first 16 are reached.
  raw {
    const start: u64 = ptr<u64>(#place(bytes) + 16).read() + 16;
${lines.join("\n")}
  }
}
export function main(): void uses io.out { run([${bytes.join(", ")}]); }
`);
const widths = join(folder, `widths${exe}`);
for (const how of [[], ["--internal-plain"]]) {
  expect(`ptr de cada tipo ${how}: compilar`, launch([compiler, "build", file, "-o", widths, "--internal", ...how]).stderr, "");
  expect(`ptr de cada tipo ${how}`, launch([widths]).stdout.trimEnd().split("\n"), said);
}

// ---------------------------------------------------------------- readText and 100 MB

if (!windows) {
  const size = 100_000_000;
  const large = join(folder, "large");
  writeFileSync(large, Buffer.alloc(size, "0123456789abcde\n"));
  mkdirSync(join(folder, "work"), { recursive: true });
  writeFileSync(file, `import { readText, FileFailed } from "std/fs";
export function main(): 0 | 1 uses io.out, fs.read {
  try {
    const text = try readText("large");
    print(text.length);
    print(text[99999999]);
    write(try readText("/proc/self/status"));
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "FileFailed":
        return 1;
    }
  }
}
`);
  const program = join(folder, "reader");
  expect("readText: compilar", launch([compiler, "build", file, "-o", program]).stderr, "");
  const result = launch([program]);
  const [length, byte] = result.stdout.split("\n");
  const peak = Number(/^VmHWM:\s*(\d+) kB$/m.exec(result.stdout)?.[1]) * 1024;
  expect("readText: o texto", [result.exit, length, byte], [0, String(size), String("0123456789abcde\n".charCodeAt((size - 1) % 16))]);
  expect(`readText: ${(peak / size).toFixed(3)} vez o tamanho`, peak > size && peak <= 1.1 * size, true);
  console.log(`readText de 100 MB: ${(peak / size).toFixed(3)} vez o tamanho dele`);
}

rmSync(folder, { recursive: true, force: true });
console.log(`${checks} verificações, ${failures} falhas; ${told.length} usos de raw na std`);
process.exit(failures === 0 ? 0 : 1);
