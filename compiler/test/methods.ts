// Cada método predefinido, em um programa em que só ele precisa da biblioteca: com ".", com "?."
// sobre um valor que existe e com "?." sobre null, que não avalia os argumentos. A lista de
// métodos vem do compilador, e um método sem caso aqui reprova.
// Uso: node compiler/test/methods.ts [--wine] [--compiler ARQUIVO] [--work PASTA]
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler as built, exe, root, wine, workFolder } from "./system.ts";

const at = process.argv.indexOf("--compiler");
const compiler = at < 0 ? built : resolve(process.argv[at + 1]!);

const TEXT = ["string", '" aXa "'] as const;
const LIST = ["u32[]", "[3, 1, 2]"] as const;
const TEXTS = ["string[]", '["b", "a"]'] as const;
const MAP = ["Map<string, u32>", 'new Map<string, u32>()'] as const;
const SET = ["Set<u32>", "new Set<u32>()"] as const;
// receptor, chamada, como mostrar o resultado r, saída; sem mostrar, o método não devolve nada
const SHOW = "print(r);";
const EACH = "for (const x of r) { print(x); }";
const cases: [string, readonly [string, string], string, string | null, string][] = [
  ["slice", TEXT, "slice(note(1), 3)", SHOW, "aX"],
  ["slice", LIST, "slice(note(1))", EACH, "1\n2"],
  ["indexOf", TEXT, 'indexOf("X")', "print(r ?? 9);", "2"],
  ["indexOf", LIST, "indexOf(2)", "print(r ?? 9);", "2"],
  ["indexOf", TEXTS, 'indexOf("a")', "print(r ?? 9);", "1"],
  ["includes", TEXT, 'includes("X")', SHOW, "true"],
  ["includes", LIST, "includes(7)", SHOW, "false"],
  ["startsWith", TEXT, 'startsWith("X", note(2))', SHOW, "true"],
  ["endsWith", TEXT, 'endsWith("X")', SHOW, "false"],
  ["split", TEXT, 'split("X")', EACH, " a\na "],
  ["trim", TEXT, "trim()", SHOW, "aXa"],
  ["toUpperCase", TEXT, "toUpperCase()", SHOW, " AXA "],
  ["toLowerCase", TEXT, "toLowerCase()", SHOW, " axa "],
  ["repeat", TEXT, "repeat(note(2))", SHOW, " aXa  aXa "],
  ["padStart", TEXT, 'padStart(note(7), "-")', SHOW, "-- aXa "],
  ["padEnd", TEXT, 'padEnd(note(7), "-")', SHOW, " aXa --"],
  ["replaceAll", TEXT, 'replaceAll("a", "bc")', SHOW, " bcXbc "],
  ["push", LIST, "push(5)", null, "4"],
  ["pop", LIST, "pop()", "print(r ?? 9);", "2"],
  ["reverse", LIST, "reverse()", null, "3"],
  ["fill", LIST, "fill(8)", null, "3"],
  ["sort", LIST, "sort()", null, "3"],
  ["sort", LIST, "sort((a, b) => compare(b, a))", null, "3"],
  ["join", TEXTS, 'join("+")', SHOW, "b+a"],
  ["toFixed", ["f64", "2.345"], "toFixed(1)", SHOW, "2.3"],
  ["map", LIST, "map((x) => x + 1)", EACH, "4\n2\n3"],
  ["filter", LIST, "filter((x) => x > 1)", EACH, "3\n2"],
  ["find", LIST, "find((x) => x < 3)", "print(r ?? 9);", "1"],
  ["findIndex", LIST, "findIndex((x) => x < 3)", "print(r ?? 9);", "1"],
  ["some", LIST, "some((x) => x > 5)", SHOW, "false"],
  ["every", LIST, "every((x) => x > 0)", SHOW, "true"],
  ["forEach", LIST, "forEach((x) => print(x))", null, "3\n1\n2\n3"],
  ["reduce", LIST, "reduce((a, x) => a + x, u32(0))", SHOW, "6"],
  ["shift", LIST, "shift()", "print(r ?? 9);", "3"],
  ["splice", LIST, "splice(0, 2)", EACH, "3\n1"],
  ["get", MAP, 'get("k")', "print(r ?? 9);", "9"],
  ["has", MAP, 'has("k")', SHOW, "false"],
  ["has", SET, "has(1)", SHOW, "false"],
  ["set", MAP, 'set("k", 4)', null, "1"],
  ["add", SET, "add(4)", null, "1"],
  ["delete", MAP, 'delete("k")', SHOW, "false"],
  ["delete", SET, "delete(1)", SHOW, "false"],
  ["clear", MAP, "clear()", null, "0"],
  ["clear", SET, "clear()", null, "0"],
  ["keys", MAP, "keys()", "print(r.length);", "0"],
  ["values", MAP, "values()", "print(r.length);", "0"],
  ["values", SET, "values()", "print(r.length);", "0"],
];

// Os nomes entre duas palavras da lista do compilador, com elas.
const words = /const WORDS: string = "([^"]*)"/.exec(readFileSync(join(root, "compiler/src/01-defs.ty"), "utf8"))![1]!.split(" ");
const between = (first: string, last: string) => words.slice(words.indexOf(first), words.indexOf(last) + 1);
const others = ["size", "add"]; // size é um campo; add é também uma instrução de x64
const known = [...between("slice", "toFixed"), ...between("map", "values").filter((name) => !others.includes(name)), "add"];
const missing = known.filter((name) => !cases.some((one) => one[0] === name));
const folder = workFolder("methods");
let failures = missing.length;
let checks = 0;
if (missing.length) console.log(`sem caso: ${missing.join(", ")}`);

for (const [name, [type, value], call, show, output] of cases) {
  const size = type.startsWith("Map") || type.startsWith("Set") ? "size" : "length";
  // note escreve quando é avaliada
  const note = `function note(n: usize): usize uses io.out { print("arg"); return n; }\n`;
  const args = call.includes("note(") ? "arg\n" : "";
  const plain = show === null
    ? `const v: ${type} = ${value};\n  v.${call};\n  print(v.${size});`
    : `const v: ${type} = ${value};\n  const r = v.${call};\n  ${show}`;
  const chain = (from: string) => `function get0(): (${type}) | null { return ${from}; }\n${note}export function main(): void uses io.out {
  const v = get0();\n  ${show === null
    ? `v?.${call};\n  if (v !== null) { print(v.${size}); } else { print("null"); }`
    : `const r = v?.${call};\n  if (r !== null) { ${show.replace("r ?? 9", "r")} } else { print("null"); }`}\n}\n`;
  const empty = show !== null && /\?\?/.test(show); // o resultado já pode ser null
  for (const [what, source, expected] of [
    [".", `${note}export function main(): void uses io.out {\n  ${plain}\n}\n`, args + output],
    ["?.", chain(value), args + (empty && output === "9" ? "null" : output)],
    ["?. de null", chain("null"), "null"],
  ] as const) {
    checks++;
    const file = join(folder, "m.ty");
    const program = join(folder, `m${exe}`);
    writeFileSync(file, source);
    const start = wine ? [...wine.prefix, wine.loader] : [];
    const made = run([...start, compiler, "build", file, "-o", program]);
    const ran = made.exit === 0 ? run([...start, program]) : null;
    const found = ran ? ran.stdout + ran.stderr : made.stderr;
    if (ran?.exit !== 0 || found !== `${expected}\n`) {
      failures++;
      console.log(`${name} em ${type}, ${what}: esperado ${JSON.stringify(expected)}, obtido ${JSON.stringify(found)} (código ${(ran ?? made).exit})\n${source}`);
    }
  }
}
console.log(`${checks} programas, ${known.length} métodos, ${failures} falhas`);
rmSync(folder, { recursive: true, force: true });
process.exit(failures ? 1 : 0);
