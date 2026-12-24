// Cada palavra que o compilador conhece, chamada com listas de argumentos que não são as dela, sozinha,
// com new, com <u32> e como método e campo de vários valores. O compilador aceita ou diz o que está errado:
// nunca para no meio. As formas vão juntas em um programa, cada uma na sua função.
// Uso: node compiler/test/words.ts
import { spawnSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { compiler, root, workFolder } from "./system.ts";

const texts = readFileSync(join(root, "compiler/src/01-defs.ty"), "utf8").match(/"[^"]*"/g)!.join(" ");
const names = [...new Set(texts.match(/[A-Za-z]\w+/g))];
const values = ["a", "t", "m", "s", "Math", "f", "o", "checked", "n"];
const lists = ["", "1", "t", "null", "[]", "{}", "(x) => x", "f", "1, 2", "a, 1, 2", "{}, {}", "...a", "ref a", "1, 2, 3, 4", "undefinedName"];
const forms: string[] = [];
for (const name of names) {
  for (const list of lists) forms.push(`${name}(${list})`, `new ${name}(${list})`, `${name}<u32>(${list})`, ...values.map((value) => `${value}.${name}(${list})`));
  for (const value of values) forms.push(`${value}.${name}`, `${value}.${name} = 1`);
}
const folder = workFolder("words");
const file = join(folder, "main.ty");
const accepts = (list: string[]) => {
  const bodies = list.map((form, i) => `function f${i}(ref a: u32[], t: string, m: Map<string, u32>, s: Set<u32>, f: (x: u32) => u32, o: O, n: u32): void {\n  const v = ${form};\n}\n`);
  writeFileSync(file, `interface O { a: u32; }\n${bodies.join("")}export function main(): void { }\n`);
  const result = spawnSync(compiler, ["check", file, "--json"], { encoding: "utf8", maxBuffer: 1 << 26 });
  return result.status === 0 || result.status === 1 ? "" : `${result.status ?? result.signal} ${result.stderr.slice(0, 300)}`;
};
let failures = 0;
const search = (list: string[]): void => {
  const message = accepts(list);
  if (message === "") return;
  if (list.length === 1) {
    if (++failures <= 20) console.log(`FALHOU ${list[0]}\n  ${message}`);
    return;
  }
  const middle = list.length >> 1;
  search(list.slice(0, middle));
  search(list.slice(middle));
};
for (let i = 0; i < forms.length; i += 90) search(forms.slice(i, i + 90)); // menos que os 100 erros que são mostrados
rmSync(folder, { recursive: true });
console.log(`${forms.length} formas de ${names.length} palavras, ${failures} falhas`);
process.exit(failures ? 1 : 0);
