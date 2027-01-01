// Each word that the compiler knows, called with argument lists that are not its own, alone,
// with new, with <u32> and as a method and field of several values. The compiler accepts or says what is wrong:
// it never stops midway. The forms go together in one program, each in its own function.
// Before that, the number of each constant of defs.ty that is a word (W_, L_, V_, KW_) or the type with the name of one (TY_)
// has to be the place of that word in the list: a new word in the middle changes that of all the following ones.
// Usage: node compiler/test/words.ts
import { spawnSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { compiler, root, workFolder } from "./system.ts";

const definitions = readFileSync(join(root, "compiler/src/defs.ty"), "utf8");
let failures = 0;
const known = /"(i8 i16 [^"]*)"/.exec(definitions)![1]!.trim().split(" ");
const plain = (text: string) => text.replace(/\W|_/g, "").toLowerCase();
const KEYWORD = Number(/^export const KEYWORD: u64 = (\d+);/m.exec(definitions)![1]);
const LAST_TYPE = known.indexOf("string") + 1;
const OTHER: Record<string, string> = { W_ARRAY_TYPE: "Array", W_MAP_TYPE: "Map", W_SET_TYPE: "Set", L_TABLE: "#Map", V_TEXT: "#name" }; // have another name
let constants = 0;
for (const [, kind, name, number] of definitions.matchAll(/^export const (W|L|V|KW|TY)_(\w+): u64 = (\d+);/gm)) {
  const at = Number(number) - (kind === "KW" ? KEYWORD : 0);
  if (kind === "TY" && (at === 0 || at > LAST_TYPE)) continue; // without one word
  constants++;
  const word = known[at - 1] ?? "nenhuma palavra";
  if (OTHER[`${kind}_${name}`] === word || plain(word) === plain(name!)) continue;
  failures++;
  console.log(`FALHOU ${kind}_${name} em defs.ty é ${number}, que é o lugar de ${word}`);
}
if (constants < 300) throw new Error(`só ${constants} constantes achadas em defs.ty`);
if (failures > 0) process.exit(1);

const texts = definitions.match(/"[^"]*"/g)!.join(" ");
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
for (let i = 0; i < forms.length; i += 90) search(forms.slice(i, i + 90)); // fewer than the 100 errors that are shown
rmSync(folder, { recursive: true });
console.log(`${forms.length} formas de ${names.length} palavras, ${constants} constantes, ${failures} falhas`);
process.exit(failures ? 1 : 0);
