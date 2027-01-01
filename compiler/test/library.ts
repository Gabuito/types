// The compiler only reads the declarations of compiler/lib that the program can use, and decides this before
// knowing the types. Here each function that the compiler calls on its own is used alone,
// in a program that asks for nothing else: if the reading forgets it, or something that it needs,
// the compilation breaks. A new function of lib/ without a case here is a failure.
// Usage: node compiler/test/library.ts [--wine]
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, root, wine, workFolder } from "./system.ts";

type Case = [name: string, body: string, output: string, around?: string];
const parsed = (type: string, text: string) => `const n = parse<${type}>("${text}"); if (n !== null) { write("sim"); }`;
const cases: Case[] = [
  ["#map", `const a: u32[] = [1, 2]; write(a.map((x) => x > 1 ? "b" : "a")[1]);`, "b"],
  ["#filter", `write(["a", "b"].filter((x) => x === "b")[0]);`, "b"],
  ["#findOne", `write(["a", "b"].find((x) => x === "b") ?? "-");`, "b"],
  ["#findIndex", `if (["a", "b"].findIndex((x) => x === "b") === 1) { write("b"); }`, "b"],
  ["#some", `if (["a", "b"].some((x) => x === "b")) { write("b"); }`, "b"],
  ["#every", `if (!["a", "b"].every((x) => x === "b")) { write("b"); }`, "b"],
  ["#reduce", `write(["a", "b"].reduce((sum, x) => sum + x, ""));`, "ab"],
  ["#sortBy", `const a = ["b", "a"]; a.sort((x, y) => i64(y[0]) - i64(x[0])); write(a[0]); write(a[1]);`, "ba"],
  ["#shift", `const a = ["b", "a"]; write(a.shift() ?? "-");`, "b"],
  ["#splice", `const a = ["b", "a"]; write(a.splice(1, 1)[0]);`, "a"],
  ["#filled", `const p: P = { x: 1, y: 2 }; if (new Array<P>(3).fill(p)[2].y === 2) { write("sim"); }`, "sim", "struct P { x: u32; y: u8; }\n"],
  ["#reverseAll", `const a: P[] = [{ x: 1, y: 2 }, { x: 3, y: 4 }]; a.reverse(); if (a[0].x === 3) { write("sim"); }`, "sim", "struct P { x: u32; y: u8; }\n"],
  ["#fillAll", `const a: P[] = [{ x: 1, y: 2 }]; const p: P = { x: 3, y: 4 }; a.fill(p); if (a[0].x === 3) { write("sim"); }`, "sim", "struct P { x: u32; y: u8; }\n"],
  ["#append", `const a = ["b", "a"]; const b = ["c", ...a]; write(b[2]);`, "a"],
  ["#compare", `if (compare("a", "b") < 0) { write("sim"); }`, "sim"],
  ["#compareFloat", `if (compare(Math.sqrt(4), Math.sqrt(9)) < 0) { write("sim"); }`, "sim"],
  ["#Map", `const m: Map<string, u32> | null = null; if (m === null) { write("sim"); }`, "sim"],
  ["#newMap", `const m = new Map<string, u32>(); if (m.size === 0) { write("sim"); }`, "sim"],
  ["#setOf", `const s = new Set(["a", "a"]); if (s.size === 1) { write("sim"); }`, "sim"],
  ["#setOfFloats", `const s = new Set<f64>([1.5, 1.5]); if (s.size === 1) { write("sim"); }`, "sim"],
  ["#setOfFloats", `const s = new Set([Math.sqrt(4), Math.sqrt(4)]); if (s.size === 1) { write("sim"); }`, "sim"],
  ["#setOfSingles", `const s = new Set<f32>([1.5, 1.5]); if (s.size === 1) { write("sim"); }`, "sim"],
  ["#mapGet", `const m = new Map<string, string>(); write(m.get("a") ?? "-");`, "-"],
  ["#mapHas", `const m = new Map<string, string>(); if (!m.has("a")) { write("sim"); }`, "sim"],
  ["#mapSet", `const m = new Map<string, string>(); m.set("a", "b"); if (m.size === 1) { write("sim"); }`, "sim"],
  ["#mapDelete", `const m = new Map<string, string>(); if (!m.delete("a")) { write("sim"); }`, "sim"],
  ["#mapClear", `const m = new Map<string, string>(); m.clear(); if (m.size === 0) { write("sim"); }`, "sim"],
  ["#mapKeys", `const s = new Set(["a"]); write(s.values()[0]);`, "a"],
  ["#mapKeys", `const m = new Map<string, u8>(); if (m.keys().length === 0) { write("sim"); }`, "sim"],
  ["#mapValues", `const m = new Map<string, string>(); if (m.values().length === 0) { write("sim"); }`, "sim"],
  ["#setAdd", `const s = new Set<string>(); s.add("a"); if (s.size === 1) { write("sim"); }`, "sim"],
  ["#keyBits", `const s = new Set<f64>(); if (!s.has(1)) { write("sim"); }`, "sim"],
  ["#keyBitsSingle", `const s = new Set<f32>(); if (!s.has(1)) { write("sim"); }`, "sim"],
  ["#walk", `for (const x of new Set(["a", "b"])) { write(x); }`, "ab"],
  ["#advance", `for (const x of new Set(["a", "b"])) { if (x === "b") { write(x); } }`, "b"],
  ["#keyAt", `const s = new Set<f64>([1.5]); for (const x of s) { if (x === 1.5) { write("sim"); } }`, "sim"],
  ["#valueAt", `const m = new Map<string, string>(); m.set("a", "b"); for (const [k, v] of m) { write(k); write(v); }`, "ab"],
  ["#indexOf", `if ("ab".indexOf("b") === 1) { write("sim"); }`, "sim"],
  ["#indexOfSingle", `const a: f32[] = [1.5, 2.5]; if (a.indexOf(2.5) === 1) { write("sim"); }`, "sim"],
  ["#includes", `if ("ab".includes("b")) { write("sim"); }`, "sim"],
  ["#startsWith", `if ("ab".startsWith("a")) { write("sim"); }`, "sim"],
  ["#endsWith", `if ("ab".endsWith("b")) { write("sim"); }`, "sim"],
  ["#split", `write("a b".split(" ")[1]);`, "b"],
  ["#trim", `write(" a ".trim());`, "a"],
  ["#toUpperCase", `write("a".toUpperCase());`, "A"],
  ["#toLowerCase", `write("A".toLowerCase());`, "a"],
  ["#repeat", `write("a".repeat(3));`, "aaa"],
  ["#padStart", `write("a".padStart(3, "-"));`, "--a"],
  ["#padEnd", `write("a".padEnd(3, "-"));`, "a--"],
  ["#replaceAll", `write("aba".replaceAll("a", "c"));`, "cbc"],
  ["#join", `write(["a", "b"].join(", "));`, "a, b"],
  ["#toFixed", `write(Math.sqrt(2).toFixed(2));`, "1.41"],
  ["#textFloat", "write(`${Math.sqrt(2)}`);", "1.4142135623730951"],
  ["#textFloat", "write(`${f64(1e300)}`);", "1e+300"],
  ["#textFloat", "print(Math.sqrt(4));", "2\n"],
  ["#textFloat", "write(`${half(3)}`);", "1.5", "function half(x: f64): f64 { return x / 2; }"],
  ["#textFloat", "const t = `${Math.sqrt(4)}`; const a = [t]; if (t !== \"2\") { a[1] = t; }", ""],
  ["#textSingle", "write(`${f32(0.1)}`);", "0.1"],
  ["#sortNumbers", `const a: u8[] = [98, 97]; a.sort(); if (a[0] === 97) { write("sim"); }`, "sim"],
  ["#sortNumbers", `const a = [Math.sqrt(9), Math.sqrt(4)]; a.sort(); if (a[0] < 3) { write("sim"); }`, "sim"],
  ["#sortTexts", `const a = ["b", "a"]; a.sort(); write(a[0]);`, "a"],
  ["#readAll", `write(try readAll());`, "um\ndois"],
  ["#readLine", `write(try readLine() ?? "-");`, "um"],
  ["#args", `if (args().length === 0) { write("sim"); }`, "sim"],
  ...["I8", "I16", "I32", "I64", "U8", "U16", "U32", "U64", "Usize"].map((type): Case => [`#parse${type}`, parsed(type.toLowerCase(), "7"), "sim"]),
  ["#parseF64", parsed("f64", "1.5"), "sim"],
  // The number is too small for the short computation: it needs the arithmetic with many digits.
  ["#parseF64", parsed("f64", `0.${"0".repeat(300)}${"123456789".repeat(9)}`), "sim"],
  ["#parseSingle", parsed("f32", "1.5"), "sim"],
  ...["exp", "log", "sin", "cos"].flatMap((name): Case[] => [
    [`#${name}`, `if (Math.${name}(f64(1)) < 3) { write("sim"); }`, "sim"],
    [`#${name}Single`, `if (Math.${name}(f32(1)) < 3) { write("sim"); }`, "sim"],
  ]),
  ["#pow", `if (Math.pow(f64(3), 2) === 9) { write("sim"); }`, "sim"],
  ["#powSingle", `if (Math.pow(f32(3), 2) === 9) { write("sim"); }`, "sim"],
];

const folder = workFolder("library");
let failures = 0;
const fail = (text: string) => {
  failures++;
  console.log(`FALHOU ${text}`);
};
cases.forEach(([name, body, output, around = ""], i) => {
  const [before, after] = body.includes("try ") ? ["try {", `} catch (e) { switch (e.kind) { case "ReadFailed": write("erro"); break; } }`] : ["", ""];
  writeFileSync(join(folder, `${i}.ty`), `${around}
export function main(): void uses io.in, io.out, os.args, fs.read, fs.write {
  ${before} ${body} ${after}
}
`);
  const got = run([...(wine ? [...wine.prefix, wine.loader] : []), compiler, "run", `${i}.ty`], "um\ndois", { cwd: folder });
  if (got.exit !== 0 || got.stdout !== output) fail(`${name}: ${body}\n${got.failure ?? got.exit} ${got.stdout}${got.stderr}`);
});

// Those that the compiler calls have a number in defs.ty (L_...), which is the place of the name in WORDS; the others only
// serve those of the library. std/json also has parts called #signed and #unsigned.
const defs = readFileSync(join(root, "compiler/src/defs.ty"), "utf8");
const numbered = defs.match(/^export const WORDS: string =\s+"(.*)";/m)![1]!.split(" ");
const known = new Set([...defs.matchAll(/^(?:export )?const L_\w+: u64 = (\d+);/gm)].map((found) => numbered[Number(found[1]) - 1]!));
const lib = join(root, "compiler/lib");
const declared = readdirSync(lib).flatMap((file) => [...readFileSync(join(lib, file), "utf8").matchAll(/^(?:function|interface|const|struct) (#\w+)/gm)].map((found) => found[1]!));
const tested = new Set(cases.map(([name]) => name));
for (const name of declared) if (known.has(name) && !tested.has(name)) fail(`${name} não tem um caso`);
for (const name of tested) if (!known.has(name) || !declared.includes(name)) fail(`${name} não é uma função de lib/ que o compilador chama`);

// What the program declares does not change what the library does, even with a name that it uses. What
// cannot be declared is refused right there, on the first line.
const words = new Set(readdirSync(lib).flatMap((file) => [...readFileSync(join(lib, file), "utf8").replace(/\/\/.*/g, "").matchAll(/(?<![#\w])[A-Za-z_]\w*/g)].map((found) => found[0])));
const everything = `export function main(): void uses io.out {
  const a: string[] = ["b", "a"]; a.sort(); a.sort((q1, q2) => compare(q1, q2)); const s7 = new Set(a); const m7 = new Map<string, f64>(); m7.set("a", 1.5);
  for (const [k7, v7] of m7) { print(\`\${k7} \${v7} \${v7.toFixed(1)}\`); }
  for (const z7 of s7) { print(z7.trim().split(" ").join("-").padStart(3, "x").padEnd(4, "y").replaceAll("a", "b").toUpperCase()); }
  print(a.map((q3) => q3.repeat(2)).filter((q4) => q4.includes("a")).join(",")); const b7: string[] = [...a, "z"]; b7.splice(0, 1); b7.shift();
  print(\`\${parse<f64>("1.25") ?? f64(0)} \${parse<i32>("-3") ?? 0} \${b7[0]} \${"abc".indexOf("c") ?? 9}\`); m7.delete("a"); s7.delete("a");
  const n7: u32[] = [3, 1]; n7.sort(); print(\`\${n7[0]} \${s7.values().length} \${n7.reduce((q5, q6) => q5 + q6, u32(0))}\`);
}
`;
const outcome = (declaration: string) => {
  writeFileSync(join(folder, "nome.ty"), `${declaration}\n${everything}`);
  const got = run([...(wine ? [...wine.prefix, wine.loader] : []), compiler, "run", "nome.ty"], "", { cwd: folder });
  return `${got.exit} ${got.stdout}${got.stderr}`;
};
const normal = outcome("");
if (normal !== "0 a 1.5 1.5\nXXBY\nXXBY\naa\n1.25 -3 z 2\n1 1 4\n") fail(`o programa sem outra declaração: ${normal}`);
// On Wine, a sample: the compiler is the same, and each run takes much longer.
for (const word of wine ? ["Math", "list"] : words) {
  for (const declaration of [`function ${word}(a9: u32): u32 { return a9; }`, `const ${word}: u32 = 1;`, `interface ${word} { a9: u32; }`, `type ${word} = u32;`, `class ${word} extends Error { a9: u32; }`]) {
    const got = outcome(declaration);
    if (got !== normal && !got.includes("nome.ty:1:")) fail(`com ${declaration}\n${got}`);
  }
}
rmSync(folder, { recursive: true, force: true });
console.log(`${cases.length} programas, ${declared.length} declarações, ${failures} falhas`);
if (failures > 0) process.exitCode = 1;
