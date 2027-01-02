// A name of the program can be that of a predefined function, or raw, own, ref, throws, uses, async, await or Promise. Replaces by them
// the names of a program that declares them in every way, in one file and split in two, and those of random programs of
// the other tests: the output, the exit code and the memory left over have to be those of the original.
// Usage: node compiler/test/names.ts [--seed N] [--count N] [--compiler FILE] [--work DIR]
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import { compiler as built, root, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "600" }, compiler: { type: "string", default: built }, work: { type: "string" } },
});
const folder = workFolder("names");
let state = Number(options.seed) * 7919 + 1;
function below(n: number): number {
  state = (state * 48271) % 2147483647;
  return Math.floor(state / 7) % n;
}

const functions = ["alloc", "wrap", "free", "print", "write", "readInput", "readInputPart", "bitsOf", "readArguments", "writeOutput", "writeError", "runProgram", "sendOutput"];
const placed = ["raw", "own", "ref", "throws", "uses"];
const waiting = ["async", "await", "Promise"]; // only words of the language where a function waits

type Files = Record<string, string>;
function outcome(files: Files): string {
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, name)), { recursive: true });
    writeFileSync(join(folder, name), text, "latin1");
  }
  const { status, signal, stdout, stderr } = spawnSync(options.compiler, ["run", "main.ty", "--debug-alloc"], { cwd: folder, encoding: "latin1", timeout: 60_000, input: "", maxBuffer: 1 << 28 });
  return JSON.stringify({ status, signal, stdout, stderr: stderr.replace(/:\d+:\d+/g, "") });
}
let checks = 0;
let failures = 0;
function same(title: string, files: Files, wanted: string): void {
  checks++;
  let got = outcome(files);
  if (got === wanted) { // with the style of format, it is the same program
    const { status, stdout, stderr } = spawnSync(options.compiler, ["format", ...Object.keys(files)], { cwd: folder, encoding: "latin1", timeout: 60_000 });
    files = Object.fromEntries(Object.keys(files).map((name) => [name, readFileSync(join(folder, name), "latin1")]));
    got = status === 0 && stderr === "" ? outcome(files) : `format: ${status} ${stdout}${stderr}`;
    title += ", depois de format";
  }
  if (got === wanted) return;
  failures++;
  if (failures <= 5) console.log(`FALHOU ${title}\n  esperado: ${wanted.slice(0, 500)}\n  obtido:   ${got.slice(0, 500)}\n${Object.values(files).join("\n----\n").slice(0, 3000)}`);
}

// ------------------------------------------------------------------ each place of a name

// NAME is the name. show, make and drop use the predefined ones that the program does not shadow.
const roles: Record<string, [lib: string, main: string]> = {
  "função": ["export function NAME(a: own u8[], ref n: u32[]): u32 { n.push(1); a[0] = 7; return u32(a[0]) + u32(n.length); }", "const n: u32[] = []; show(NAME(make(), ref n)); show(u32(n.length)); { const x = make(); show(NAME(x, ref n) + 1); }"],
  "função que recebe e lança": [`export class Odd extends Error {}\nexport function NAME(x: u32): u32 throws Odd { if (x === 3) { throw new Odd(); } return x * 2; }`, `for (let i: u32 = 0; i < 5; i++) { try { const kept = make(); show(try NAME(i)); show(u32(kept[0])); } catch (e) { switch (e.kind) { case "Odd": show(99); break; } } }`],
  "função que se chama": ["export function NAME(x: u32): u32 { if (x === 0) { return 0; } return x + NAME(x - 1); }", "show(NAME(4));"],
  "função genérica": ["export function NAME<T>(x: T): T[] { return [x, x]; }", `const l = NAME("z"); show(u32(l.length)); show(NAME<u32>(5)[1]);`],
  "função como valor": ["export function NAME(x: u32): u32 { return x + 1; }", "show(twice(NAME)); const f = NAME; show(f(8));"],
  "função que empresta": ["export function NAME(a: ref readonly u8[], b: ref u8[]): void { b[0] = a[0] + 1; }", "const a = make(); const b = make(); NAME(a, ref b); show(u32(b[0]));"],
  "constante do arquivo": ["export const NAME: u32 = 41;", "show(NAME); show(NAME + 1); const f = () => NAME * 2; show(f());"],
  "tabela do arquivo": ["export const NAME: readonly u32[] = [3, 4];", "show(NAME[1]); for (const x of NAME) { show(x); }"],
  "variável": ["", "let NAME: u32 = 3; NAME = NAME + 1; NAME++; NAME += 2; show(NAME); { const NAME: u32 = 9; show(NAME); } show(NAME);"],
  "variável que uma função guarda": ["", "let NAME: u32 = 3; const f = () => { NAME += 1; }; f(); f(); show(NAME);"],
  "variável com uma função": ["", "const NAME = (x: u32) => x * 3; show(NAME(4)); show(twice(NAME));"],
  "variável com um own": ["", "const NAME = make(); NAME[0] = 5; show(u32(NAME[0])); fill(ref NAME); show(u32(NAME[0])); { const NAME = make(); show(u32(NAME.length)); }"],
  "parâmetro": ["export function given(NAME: u32): u32 { const y = NAME + 1; return y * NAME; }", "show(given(3));"],
  "parâmetro com ref": ["export function given(ref NAME: u32[]): void { NAME.push(3); NAME[0] = 8; }", "const l: u32[] = [1]; given(ref l); show(u32(l.length)); show(l[0]);"],
  "parâmetro own": ["export function given(NAME: own u8[]): u32 { NAME[0] = 4; return u32(NAME[0]); }", "show(given(make()));"],
  "parâmetro de um literal": ["", "show(twice((NAME) => NAME + 5)); show(twice((NAME: u32): u32 => { return NAME * 2; }));"],
  "for of": ["", "const l: u32[] = [4, 5]; for (const NAME of l) { show(NAME); } for (const [NAME, x] of l.entries()) { show(u32(NAME) + x); } for (const [i, NAME] of l.entries()) { show(u32(i) + NAME); }"],
  "for": ["", "for (let NAME: u32 = 0; NAME < 3; NAME++) { show(NAME); }"],
  "catch": ["export class Bad extends Error { readonly n: u32; }\nexport function go(): void throws Bad { throw new Bad({ n: 6 }); }", `try { try go(); } catch (NAME) { switch (NAME.kind) { case "Bad": show(NAME.n); break; } }`],
  "campo e atalho": ["export interface Has { NAME: u32; other?: u32; }", "const NAME: u32 = 7; const h: Has = { NAME }; h.NAME += 1; show(h.NAME); { const { NAME: y } = h; show(y); } const g: Has = { NAME: 2 }; { const { NAME } = g; show(NAME); } show(g.NAME);"],
  "em um texto": ["", "const NAME: u32 = 7; showText(`${NAME} ${NAME + 1}`);"],
  "no meio de contas": ["", "const NAME: u32 = 7; const l: u32[] = [NAME, NAME * 2]; show(l[1]); show(NAME > 3 ? NAME : 1); show(l[usize(NAME - 6)]); if (NAME === 7 && NAME !== 8) { show(1); }"],
  "a predefinida, depois do bloco que a cobre": ["", "{ const NAME: u32 = 1; show(NAME); } AFTER { const f = (NAME: u32) => NAME + 1; show(f(2)); } AFTER for (const NAME of [u32(5)]) { show(NAME); } AFTER"],
  "a predefinida, onde nada a cobre": ["", "{ const NAME: u32 = 1; show(NAME); } const a = make(); a[0] = 3; show(u32(a[0])); drop(a); showText(`x`);"],
};
// The predefined function, called where the program's name no longer holds. The result does not depend on which one it is.
const after: Record<string, string> = {
  print: 'print("ok");', write: 'write("ok\\n");',
  free: '{ const a = make(); free(a); showText("ok"); }',
  alloc: 'try { const a = try alloc<u8>(3); showText(a.length === 3 ? "ok" : "erro"); } catch (e) { switch (e.kind) { case "OutOfMemory": break; } }',
  wrap: 'showText(wrap<u8>(u8(255) + 1) === 0 ? "ok" : "erro");',
  bitsOf: 'showText(bitsOf(1.0) !== 0 ? "ok" : "erro");',
};
function program(name: string, [lib, main]: [string, string], divided: boolean, like = name): Files {
  const covers = (word: string) => name === word;
  const line = covers("print") ? "write(`${x}\\n`);" : "print(x);";
  // If the program shadows alloc or free in the whole file, these functions live in another one.
  const helpers = [
    `export function showText(x: string): void uses io.out { ${line} }`,
    `export function show(x: u32): void uses io.out { ${line} }`,
    "export function make(): own u8[] { while (true) { try { return try alloc<u8>(2); } catch (e) { switch (e.kind) { case \"OutOfMemory\": break; } } } }",
    "export function drop(a: own u8[]): void { free(a); }",
    "export function fill(ref a: u8[]): void { a[0] = 9; }".replace("ref a: u8[]", "a: ref u8[]"),
    "export function twice(f: (x: u32) => u32): u32 { return f(f(1)); }",
  ].join("\n");
  const names = [...helpers.matchAll(/^export function (\w+)/gm)].map((one) => one[1]!);
  const set = (text: string) => text.replaceAll("AFTER", after[like] ?? 'showText("ok");').replaceAll("NAME", name);
  const body = `export function main(): void uses io.out { ${set(main)} }\n`;
  const uses = names.filter((one) => new RegExp(`\\b${one}\\b`).test(set(main)));
  const head = `import { ${uses.join(", ")} } from "./helpers.ty";\n`;
  const declared = [...set(lib).matchAll(/^export (?:function|const|class|interface) (\w+)/gm)].map((one) => one[1]!);
  if (!divided) return { "main.ty": `${head}${set(lib)}\n${body}`, "helpers.ty": helpers };
  const more = declared.length > 0 ? `import { ${declared.join(", ")} } from "./lib.ty";\n` : "";
  return { "main.ty": `${head}${more}${body}`, "helpers.ty": helpers, "lib.ty": `${set(lib)}\n` };
}
// Everything in a single file, with the helpers, if the name is not one that they use and the role shadows it in the file.
function alone(name: string, [lib, main]: [string, string]): Files | null {
  const files = program(name, [lib, main], false);
  const isGlobal = /^export (?:function|const) NAME/m.test(lib);
  if (isGlobal && new RegExp(`\\b${name}\\b`).test(files["helpers.ty"]!.replace(/\b(own|ref) u8/g, "").replace(/\buses io/g, ""))) return null;
  return { "main.ty": files["helpers.ty"]! + "\n" + files["main.ty"]!.replace(/^import .*\n/, "") };
}
for (const [role, texts] of Object.entries(roles)) {
  const common = outcome(program("plainName", texts, false));
  if (!/"status":0/.test(common)) {
    failures++;
    console.log(`FALHOU ${role}, com um nome comum: ${common}`);
    continue;
  }
  for (const name of [...functions, ...placed, ...waiting]) {
    const wanted = texts[1].includes("AFTER") ? outcome(program("plainName", texts, false, name)) : common;
    if (!/"status":0/.test(wanted)) failures++;
    same(`${role}: ${name}, com ajuda em outro arquivo`, program(name, texts, false), wanted);
    if (texts[0]) same(`${role}: ${name}, importado`, program(name, texts, true), wanted);
    const one = alone(name, texts);
    if (one !== null) same(`${role}: ${name}, em um arquivo só`, one, wanted);
  }
}

// ------------------------------------------------------------------ programs of the other tests

const sources = ["programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "programs-4.txt"].flatMap((file) =>
  readFileSync(join(import.meta.dirname, file), "latin1").replaceAll("\r\n", "\n").split(/^=== /m).slice(1).map((text) => {
    const end = text.indexOf("\n");
    return { name: `${file}: ${text.slice(0, end)}`, text: text.slice(end + 1).split(/^--- /m)[0]! };
  }),
);
// A name that also comes after a dot can be that of a method, and stays. The strings and comments stay as they are, except what is in ${ }, which is not replaced here: a program with the name there is skipped.
const pieces = /\/\/[^\n]*|\/\*[^]*?\*\/|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|[A-Za-z_$][\w$]*|[^]/g;
// An argument that starts with ref (...) and ends in a field or element. In if (ref(a).b), [1, ref(a).b] and others, it is not an argument.
function isMarked(text: string): boolean {
  for (const { index } of text.matchAll(/(?<=[(,]\s*)ref ?(?=\()/g)) {
    let depth = 0;
    let open = index - 1;
    for (; open >= 0 && (depth > 0 || !"([{".includes(text[open]!)); open--) depth += ")]}".includes(text[open]!) ? 1 : "([{".includes(text[open]!) ? -1 : 0;
    const before = text.slice(0, open);
    if (text[open] !== "(" || !/(?:\w|\w<[^;(){}]*>)\s*$/.test(before) || /\b(?:if|while|for|switch|return|of|case|try|throw|new)\s*$/.test(before)) continue;
    let at = text.indexOf("(", index);
    do {
      depth += "([{".includes(text[at]!) ? 1 : ")]}".includes(text[at]!) ? -1 : 0;
      at++;
    } while (depth > 0 && at < text.length);
    if (/^(?:\(\)|!|\??\.\w+|\[\w+\])*(?:\.\w+|\[\w+\])\s*[,)]/.test(text.slice(at))) return true;
  }
  return false;
}
let renamed = 0;
for (let i = 0; i < Number(options.count); i++) {
  const { name: title, text } = sources[below(sources.length)]!;
  const parts = text.match(pieces) ?? [];
  const templates = parts.filter((one) => one[0] === "`").join(" ");
  const present = new Set(parts);
  const free = [...functions.filter((word) => !present.has(word) && !templates.includes(word)), ...placed, ...waiting].sort(() => below(3) - 1);
  const declared = [...new Set([...text.matchAll(/\b(?:function|const|let) (\w+)|[(,] ?(\w+): /g)].map((one) => one[1] ?? one[2]!))]
    .filter((one) => !["main", "parse", "compare", "args", "checked"].includes(one) && !functions.includes(one) && !placed.includes(one) && !waiting.includes(one) && !new RegExp(`\\.${one}\\b`).test(text) && !new RegExp(`\\b${one}\\b`).test(templates));
  if (declared.length === 0 || /\b(?:function|const|let) (?:raw|own|ref|throws|uses)\b/.test(text) || /\braw x64|^import .* from/m.test(text)) continue;
  const swap = new Map<string, string>();
  for (let n = 1 + below(3); n > 0 && declared.length > 0; n--) swap.set(declared.splice(below(declared.length), 1)[0]!, free.pop()!);
  if ([...swap.values()].some((word) => placed.includes(word) && new RegExp(`"${word}"`).test(text))) continue;
  const before = outcome({ "main.ty": text });
  // In `copy b`, `copy` is the word of the language, and not the name that the program declared.
  const isWord = (at: number): boolean => parts[at] === "copy" && /^ +[A-Za-z_]/.test(parts.slice(at + 1, at + 9).join("")) && !/\b(?:const|let) +$/.test(parts.slice(Math.max(0, at - 9), at).join(""));
  const after = parts.map((one, at) => (isWord(at) ? one : swap.get(one) ?? one)).join("");
  // The name can appear in a message or in the text of a generic function: only those that run count.
  if (!/"status":(0|101)/.test(before)) continue;
  renamed++;
  // With a function called ref, f(ref(a).x) is the mark: the message has to say so.
  if ([...swap.values()].includes("ref") && isMarked(after)) {
    checks++;
    const told = outcome({ "main.ty": after });
    // If the program's ref is a variable, it may not be visible there, and then the mark holds.
    const isGlobal = /^(?:export )?(?:function|const) ref\b/m.test(after);
    if (!told.includes("this can be read in two ways") && (isGlobal || told !== before)) {
      failures++;
      console.log(`FALHOU ${title}, com a marca antes de ( \n${told}\n${after.slice(0, 2000)}`);
    }
    continue;
  }
  same(`${title}, com ${[...swap].map(([a, b]) => `${a} -> ${b}`).join(", ")}`, { "main.ty": after }, before);
}
if (failures === 0) rmSync(folder, { recursive: true, force: true });
console.log(`${checks} programas, ${renamed} deles dos outros testes: ${failures} falhas`);
process.exit(failures > 0 || renamed < Number(options.count) / 3 ? 1 : 0);
