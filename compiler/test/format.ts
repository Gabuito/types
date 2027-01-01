// `types format` and `types pack`, with the texts of the other tests, those of the random ones, the files of the compiler
// and of the library, and all of them again with random comments and spaces between the words. In each one: only spaces,
// line breaks and the trailing comma change; formatting again changes nothing; format of pack is equal to format; the
// three forms give the same binary, except for the positions; and the style is that of section 13 of the specification.
// The one that reads the words here is another reader, written for this test.
// --every 5 only uses one in every five texts.
// Usage: node compiler/test/format.ts [--seed N] [--count N] [--every N] [--wine] [--keep DIR] [--compiler FILE] [--work DIR]
import { Pe, elfSections, elfSymbols, frameEntries } from "./image.ts";
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { compiler as built, root, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" }, count: { type: "string", default: "400" }, every: { type: "string", default: "1" }, wine: { type: "boolean", default: false },
    keep: { type: "string" }, compiler: { type: "string", default: built }, work: { type: "string" },
  },
});
const { compiler } = options;
const folder = workFolder("format");

type Outcome = { exit: number | string; stdout: string; stderr: string };
function start(command: string[], cwd: string): Promise<Outcome> {
  const [file, ...args] = wine ? [...wine.prefix, wine.loader, ...command] : command;
  return new Promise((resolve) => {
    const child = spawn(file!, args, { cwd, timeout: 120_000, stdio: ["ignore", "pipe", "pipe"] });
    const parts: [Buffer[], Buffer[]] = [[], []];
    child.stdout.on("data", (part) => parts[0].push(part));
    child.stderr.on("data", (part) => parts[1].push(part));
    child.on("close", (code, signal) => {
      const [stdout, stderr] = parts.map((list) => Buffer.concat(list).toString("latin1"));
      resolve({ exit: code ?? signal ?? "?", stdout: stdout!, stderr: stderr! });
    });
  });
}

let state = Number(options.seed);
function below(n: number): number { // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
}

let checks = 0;
let failures = 0;
// --keep keeps the texts that fail.
function fail(name: string, what: string, text: string) {
  failures++;
  if (failures <= 20) console.log(`FALHOU ${name}: ${what}\n${text.slice(0, 1500)}`);
}
function differ(name: string, what: string, a: string, b: string) {
  checks++;
  if (a === b) return;
  const [x, y] = [a.split("\n"), b.split("\n")];
  let i = 0;
  while (x[i] === y[i]) i++;
  const near = (list: string[]) => list.slice(Math.max(0, i - 2), i + 3).map((line) => `  ${line}`).join("\n");
  fail(name, `${what}, linha ${i + 1}`, `${near(x)}\n  ----\n${near(y)}`);
}

// ---------------------------------------------------------------- the words of a text

type Token = { text: string; at: number; line: number; column: number; space: string };
const SHAPE = /\/\/[^\n]*|\/\*[^]*?\*\/|"(?:\\.|[^"\\\n])*"|0x[0-9a-fA-F_]+|\d[\d_]*(?:\.[\d_]+)?(?:[eE][+-]?\d+)?|#?[A-Za-z_$][\w$]*|<<=|>>=|===|!==|\.\.\.|&&=|\|\|=|=>|<=|>=|\+\+|--|&&|\|\||\?\?|\?\.(?!\d)|<<|[-+*/%&|^]=|[^]/y;
// Comments stay in space, and are not words. >> stays as two: in a type, they are two.
function read(source: string): Token[] | null {
  const tokens: Token[] = [];
  const holes: number[] = []; // open braces in each ${ }
  let [at, line, from, space] = [0, 1, 0, 0];
  const pass = (text: string) => {
    for (let i = text.indexOf("\n"); i >= 0; i = text.indexOf("\n", i + 1)) [line, from] = [line + 1, at + i + 1];
    at += text.length;
  };
  const template = (): string => { // up to ${ or the closing backtick
    let end = at + 1;
    while (end < source.length && source[end] !== "`" && !source.startsWith("${", end)) end += source[end] === "\\" ? 2 : 1;
    return source.slice(at, source[end] === "`" ? end + 1 : end + 2);
  };
  while (at < source.length) {
    if (/\s/.test(source[at]!)) {
      pass(source[at]!);
      continue;
    }
    let text: string;
    const here = { at, line, column: at - from + 1 };
    if (source[at] === "`" || (source[at] === "}" && holes.at(-1) === 0)) {
      if (source[at] === "}") holes.pop();
      text = template();
      if (text.endsWith("${")) holes.push(0);
      else if (!text.endsWith("`") || text.length === 1) return null;
    } else {
      SHAPE.lastIndex = at;
      text = SHAPE.exec(source)![0];
      if (text === '"') return null;
      if (holes.length > 0) holes[holes.length - 1]! += text === "{" ? 1 : text === "}" ? -1 : 0;
    }
    if (!/^\/[/*]/.test(text)) {
      tokens.push({ text, ...here, space: source.slice(space, at) });
      space = at + text.length;
    }
    pass(text);
  }
  tokens.push({ text: "", at, line, column: at - from + 1, space: source.slice(space) });
  return tokens;
}
// Without the comma at the end of a list.
const plain = (tokens: Token[]) => tokens.filter((one, i) => one.text !== "," || !/^[)\]}>]/.test(tokens[i + 1]!.text));
const comments = (tokens: Token[]) => tokens.map((one) => (one.space.match(/\/\/[^\n]*|\/\*[^]*?\*\//g) ?? []).map((text) => text.replaceAll("\r", "").trimEnd()).join("\n")).filter(Boolean).join("\n");

// ---------------------------------------------------------------- texts

type Source = { name: string; text: string };
const sources: Source[] = [];
const cases = (name: string) => readFileSync(join(import.meta.dirname, name), "latin1").replaceAll("\r\n", "\n").split(/^=== /m).slice(1).map((text) => {
  const [first, ...rest] = text.split(/^--- /m)[0]!.split("\n");
  return { name: `${name} ${first}`, text: rest.join("\n").replaceAll("\xc2\xa7", "") };
});
for (const name of ["programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "programs-4.txt", "rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "rejected-4.txt"]) sources.push(...cases(name));
for (const [place, name] of ["compiler/src", "compiler/std", "compiler/std/internal", "compiler/lib", "compiler/test"].flatMap((place) => readdirSync(join(root, place)).map((name) => [place, name] as const))) {
  if (!name.endsWith(".ty") || (place.includes("std") && /^(json|test)\.ty$/.test(name))) continue; // these two are templates, with parts that are not of the language
  sources.push({ name, text: readFileSync(join(root, place, name), "latin1") });
}
for (const name of readdirSync(join(root, "tests/programs"))) sources.push({ name, text: readFileSync(join(root, "tests/programs", name, "main.ty"), "latin1") });
await Promise.all(["fuzz", "fuzz-managed", "fuzz-passing"].map(async (name) => {
  const at = join(folder, name);
  mkdirSync(at);
  await start([process.execPath, join(import.meta.dirname, `${name}.ts`), "--seed", options.seed, "--count", "60", "--keep", at], root);
}));
// A text with random comments and spaces between the words. In a raw function, the lines count.
let mark = 0;
function mangled(source: string): string | null {
  const tokens = read(source);
  if (tokens === null) return null;
  const rate = [2, 10, 40][below(3)]!;
  const kinds = below(4);
  let raw = false;
  const parts: string[] = [];
  tokens.forEach(({ text, space }, i) => {
    raw = raw ? tokens[i - 1]!.text !== "}" : text === "raw" && tokens[i + 1]!.text === "x64";
    const half = text === ">" && space === "" && tokens[i - 1]?.text === ">"; // of a >>
    if (raw || half || below(100) >= rate) {
      parts.push(space);
    } else {
      const before = parts.at(-1) ?? "";
      const line = () => `${[" ", ""][below(2)]}//${[" ", ""][below(2)]}c${++mark}${["", "  ", "\r"][below(3)]}\n${" ".repeat(below(5))}`;
      const block = () => `/* c${++mark}${["", "\n * x\n ", "\r\n"][Math.max(0, below(6) - 3)]} */`;
      const gap = () => ["\n", "\n\n", "\n\n\n", "\t ", "\r\n"][below(5)]!;
      const kind = [[gap], [line], [block], [gap, line, block]][kinds]!;
      const extra = Array.from({ length: 1 + below(3) }, () => kind[below(kind.length)]!()).join("");
      const after = before !== "" && below(2) === 0;
      // A `/` next to `/* */` would be `//`.
      parts.push(before === "" ? extra : after || before === "/" ? (space || " ") + extra : extra + space);
    }
    parts.push(text);
  });
  return parts.join("");
}

// ---------------------------------------------------------------- checking

const SPLITS = /[ \t\r\n]/;
function checkStyle(name: string, text: string) {
  checks++;
  const tokens = read(text)!;
  const inside = new Set<number>(); // lines that start inside a string or comment
  for (const { text: one, line, space } of tokens) {
    if (one.startsWith("`") || one.startsWith("}")) for (let i = 1; i < one.split("\n").length; i++) inside.add(line + i);
    let at = line - (space.split("\n").length - 1);
    for (const [part] of space.matchAll(/\/\*[^]*?\*\/|\n/g)) for (let i = 0; i < part.split("\n").length - 1; i++) {
      at++;
      if (part !== "\n") inside.add(at);
    }
  }
  const lines = text.split("\n");
  const wrong = lines.findIndex((line, i) => !inside.has(i + 1) && (/^ *\t|^(?:  )* \S/.test(line) || line.endsWith("\r"))
    || (!inside.has(i + 2) && /[ \t]$/.test(line)) || (line === "" && lines[i + 1] === "" && !inside.has(i + 2)));
  if (wrong >= 0) fail(name, "estilo", `linha ${wrong + 1}: ${JSON.stringify(lines[wrong])}`);
  if (text !== "" && (!text.endsWith("\n") || text.startsWith("\n") || text.endsWith("\n\n"))) fail(name, "começo ou fim", JSON.stringify([text.slice(0, 40), text.slice(-40)]));
  // A line only goes past 100 columns because of something that does not split: a string, a template with ${ }, a huge number or a comment.
  lines.forEach((line, i) => {
    if (Buffer.from(line, "latin1").toString("utf8").length <= 100 || inside.has(i + 1)) return;
    const own = tokens.filter((one) => one.line === i + 1);
    const long = own.some((one) => (one.text.length > 40 && /^["`}\d]/.test(one.text)) || one.text.startsWith("}") && one.text.length > 1 || one.text.endsWith("${")) || /\/[/*]/.test(line);
    if (!long) fail(name, "linha longa", `linha ${i + 1}: ${line}`);
  });
}
// The list of callers (runtime/calls.inc) changes size with the lines and columns. `place` says the word that is at a
// position. What comes out is the file without it, up to the end of the constants, and it read, with words for positions.
function takeCalls(all: Buffer, place: (line: number, column: number) => number | undefined): { rest: Buffer[]; start: number; list: string } {
  const isWindows = all.toString("latin1", 0, 2) === "MZ";
  const constants = isWindows ? 0x400 : 0x1000;
  const inFile = (offset: number): number => { // where in the file is what the compiler put at this distance from the start of the code
    if (!isWindows) return 0x2000 + offset;
    const header = all.readUInt32LE(60), rva = 0x22000 + offset;
    for (let i = 0; i < all.readUInt16LE(header + 6); i++) {
      const section = header + 264 + i * 40, start = all.readUInt32LE(section + 12);
      if (rva >= start && rva < start + all.readUInt32LE(section + 8)) return all.readUInt32LE(section + 20) + rva - start;
    }
    throw new Error(`nenhuma seção tem ${offset}`);
  };
  const frames = inFile(all.readUInt32LE(constants + 0xc40)), files = inFile(all.readUInt32LE(constants + 0xc10));
  const count = all.readUInt32LE(frames), list: unknown[] = [];
  let start = frames, end = 0;
  for (let i = 0; i < count; i++) {
    const at = frames + 8 + i * 24, where = Number(all.readBigUInt64LE(at + 8)), shown = all.readUInt32LE(at + 16), calls = all.readUInt32LE(at + 20);
    const isLibrary = all.readUInt32LE(at + 4) % 2 === 1;
    let line = Math.floor(where / 2 ** 23) % 2 ** 23, next = 0;
    const own: unknown[] = [all.readUInt32LE(at), all.readUInt32LE(at + 4), isLibrary ? where : place(line, where % 2 ** 23)];
    if (shown !== 0) {
      const name = inFile(shown);
      start = Math.min(start, name);
      own.push(all.toString("latin1", name + 4, name + 4 + all.readUInt32LE(name)));
      next = inFile(calls);
      const number = (): number => { let value = 0, shift = 1, byte = 0; do { byte = all[next++]!; value += byte % 128 * shift; shift *= 128; } while (byte >= 128); return value; };
      // Odd: the line number of a call in the code of a function that is part of this one, and those that come after it.
      for (let returns = calls === 0 ? 0 : number(); returns !== 0; returns = number()) {
        const lines = number();
        if (returns % 2 === 1) {
          own.push(returns);
          for (let one = lines; one !== 0;) {
            const row = inFile(all.readUInt32LE(frames + 4)) + one * 16, where = Number(all.readBigUInt64LE(row + 8)), name = inFile(all.readUInt32LE(row));
            start = Math.min(start, row, name);
            const word = place(Math.floor(where / 2 ** 23) % 2 ** 23, where % 2 ** 23);
            own.push(all.toString("latin1", name + 4, name + 4 + all.readUInt32LE(name)), word ?? `nada em ${Math.floor(where / 2 ** 23) % 2 ** 23}`);
            one = all.readUInt32LE(row + 4);
          }
          continue;
        }
        line += lines % 2 === 0 ? lines / 2 : -(lines + 1) / 2;
        const word = place(line, number());
        if (word === undefined) own.push(`nada em ${line}`);
        own.push(returns, word);
      }
    }
    list.push(own);
    end = at + 24;
  }
  list.push(all.readUInt32LE(end));
  const constantsEnd = (isWindows ? new Pe(all).sections : elfSections(all)).find((one) => one.name === (isWindows ? ".rdata" : ".rodata"))!;
  const tail = all.subarray(files, constantsEnd.offset + constantsEnd.size);
  let size = tail.length; // zeros up to the end of the section
  while (size > 0 && tail[size - 1] === 0) size--;
  return { rest: [all.subarray(0, start), tail.subarray(0, size)], start, list: JSON.stringify(list) };
}
// What the debuggers and Windows read has no positions, only file offsets, which change with the size of what comes before.
function readTables(all: Buffer): string {
  if (all.toString("latin1", 0, 2) !== "MZ") {
    return JSON.stringify([elfSymbols(all), ...elfSections(all).filter((one) => one.name === ".eh_frame").map((one) => all.toString("latin1", one.offset, one.offset + one.size))]);
  }
  const pe = new Pe(all), entries = frameEntries(pe);
  const [moved, shapes] = [".reloc", ".xdata"].map((name) => pe.sections.find((one) => one.name === name)!);
  return JSON.stringify([pe.symbols(), entries.map((one) => [one.start, one.end, one.info - shapes!.address]), all.toString("latin1", moved!.offset, moved!.offset + moved!.size), shapes!.size]);
}
// From the constants of the runtime to the end of what is read-only, as the header says.
function imageSize(file: Buffer): number {
  if (file.toString("latin1", 0, 2) === "MZ") {
    const pe = file.readUInt32LE(60);
    const first = pe + 24 + file.readUInt16LE(pe + 20);
    for (let at = first; at < first + 40 * file.readUInt16LE(pe + 6); at += 40) {
      if (file.toString("latin1", at, at + 7) === ".rdata\0") return file.readUInt32LE(at + 12) + file.readUInt32LE(at + 8) - 0x1000;
    }
    return -1;
  }
  const loads = Array.from({ length: file.readUInt16LE(56) }, (_, i) => 64 + 56 * i).filter((at) => file.readUInt32LE(at) === 1);
  const start = Math.min(...loads.map((at) => Number(file.readBigUInt64LE(at + 16))));
  return Math.max(...loads.map((at) => Number(file.readBigUInt64LE(at + 16) + file.readBigUInt64LE(at + 40)))) - start;
}
// The two binaries only differ in positions: those of the same word in each text.
function sameBinary(name: string, what: string, one: Buffer, other: Buffer, from: string, to: string) {
  checks++;
  const places = (text: string) => new Map(plain(read(text)!).map((one, i) => [one.line * 2 ** 23 + one.column, i]));
  const [first, second] = [places(from), places(to)];
  const [left, right] = [takeCalls(one, (line, column) => first.get(line * 2 ** 23 + column)), takeCalls(other, (line, column) => second.get(line * 2 ** 23 + column))];
  if (left.list !== right.list || left.list.includes("nada em")) return fail(name, `binário de ${what}`, `quem chamou: ${left.list.slice(0, 300)} e ${right.list.slice(0, 300)}`);
  const [tables, others] = [readTables(one), readTables(other)];
  if (tables !== others) {
    let at = 0;
    while (tables[at] === others[at]) at++;
    return fail(name, `binário de ${what}`, `os símbolos ou os quadros: ${tables.slice(Math.max(0, at - 150), at + 60)} e ${others.slice(at, at + 60)}`);
  }
  if (left.start !== right.start || !left.rest[1]!.equals(right.rest[1]!)) return fail(name, `binário de ${what}`, `o que está em volta da lista de quem chamou`);
  const [a, b] = [Buffer.from(left.rest[0]!), Buffer.from(right.rest[0]!)];
  // The image size includes the list, and the rest of it already has to be equal: in each one, it is what the header says, no more.
  for (const [all, mine] of [[one, a], [other, b]] as const) {
    const at = (all.toString("latin1", 0, 2) === "MZ" ? 0x400 : 0x1000) + 0xc88;
    if (Number(all.readBigUInt64LE(at)) !== imageSize(all)) return fail(name, `binário de ${what}`, `o tamanho da imagem: ${all.readBigUInt64LE(at)} e ${imageSize(all)}`);
    mine.fill(0, at, at + 8);
  }
  for (const all of [a, b]) {
    const isWindows = all.toString("latin1", 0, 2) === "MZ", constants = isWindows ? 0x400 : 0x1000;
    if (isWindows) all.writeUInt32LE(0, all.readUInt32LE(60) + 88); // the sum of the whole file
    if (one.length === other.length && one.readUInt32LE(constants + 0xc40) === other.readUInt32LE(constants + 0xc40) && one.readUInt32LE(constants + 0xc10) === other.readUInt32LE(constants + 0xc10)) continue;
    // With the list of another size, the sizes in the header also change, and where it and the file names start.
    all.fill(0, 0, constants);
    all.fill(0, constants + 0xc40, constants + 0xc44);
    all.fill(0, constants + 0xc10, constants + 0xc14);
  }
  let done = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i] || i < done) continue;
    // A position is in `mov edx, line; mov ecx, column`, in 10 bytes, or in the 8 bytes of a single number.
    const same = (x: number, y: number) => first.has(x) && first.get(x) === second.get(y);
    const inCode = (start: number) => [a, b].every((one) => one[start] === 0xba && one[start + 5] === 0xb9)
      && same(a.readUInt32LE(start + 1) * 2 ** 23 + a.readUInt32LE(start + 6), b.readUInt32LE(start + 1) * 2 ** 23 + b.readUInt32LE(start + 6));
    // Or in two `mov dword [thread state + place], half`: 12 bytes each on Linux, through fs, and 10 on Windows, through rcx.
    const [store, long] = one.toString("latin1", 0, 2) === "MZ" ? ["c781", 10] : ["64c70425", 12];
    const half = (one: Buffer, start: number) => one.readUInt32LE(start + long - 4);
    const inStore = (start: number) => [a, b].every((all) => [start, start + long].every((from) => all.toString("hex", from, from + store.length / 2) === store))
      && same(half(a, start) + half(a, start + long) * 2 ** 32, half(b, start) + half(b, start + long) * 2 ** 32);
    const inData = (start: number) => same(Number(a.readBigUInt64LE(start)), Number(b.readBigUInt64LE(start)));
    const backs = Array.from({ length: 24 }, (_, back) => i - back);
    const place = backs.slice(0, 10).find(inCode) ?? backs.find(inStore) ?? backs.slice(0, 8).find(inData);
    if (place === undefined) return fail(name, `binário de ${what}`, `byte ${i}: ${a.subarray(i - 8, i + 8).toString("hex")} ${b.subarray(i - 8, i + 8).toString("hex")}`);
    done = place + (inCode(place) ? 10 : inStore(place) ? 2 * long : 8);
  }
}

let built3 = 0;
let refused = 0;
let limited = 0;
async function check({ name, text }: Source, index: number, builds: boolean): Promise<void> {
  const at = join(folder, `${index}`);
  const names = ["original", "format", "pack", "other"];
  for (const one of names) mkdirSync(join(at, one), { recursive: true });
  const file = (one: string) => join(at, one, "x.ty");
  for (const one of names) writeFileSync(file(one), text, "latin1");
  const run = (command: string, one: string, ...more: string[]) => start([compiler, command, "x.ty", "--internal", ...more], join(at, one));
  const styled = async (text: string) => { // another text, in another directory
    writeFileSync(file("other"), text, "latin1");
    const { stderr } = await run("format", "other");
    return stderr + readFileSync(file("other"), "latin1");
  };
  const checked = await run("check", "original", "--json");
  // A comment can end with \r, which `.` does not match.
  const afterRef = (line: string) => {
    const [row, column] = (JSON.parse(line) as { at: string }).at.split(":").slice(-2).map(Number) as [number, number];
    return /\bref(?:\s|\/\/[^\n]*\n|\/\*[^]*?\*\/)*$/.test([...text.split("\n").slice(0, row - 1), text.split("\n")[row - 1]!.slice(0, column - 1)].join("\n"));
  };
  // A catch without switch, in a text with E extends Error. With another word before `(e.kind) {`, or none, it is a
  // misspelled switch, and format refuses it too.
  const undoes = (line: string) => {
    const [row, column] = (JSON.parse(line) as { at: string }).at.split(":").slice(-2).map(Number) as [number, number];
    const plain = (part: string) => part.replace(/\/\/[^\n]*|\/\*[^]*?\*\//g, " ").replace(/\s+/g, " ");
    const rest = plain([text.split("\n")[row - 1]!.slice(column - 1), ...text.split("\n").slice(row)].join("\n"));
    return / extends Error\b/.test(plain(text)) && !/^(?:\w+ ?)?\( ?\w+ ?\. ?kind ?\) ?\{/.test(rest);
  };
  // f(ref (a)) is the call of a function named ref, and only its declaration is missing: for format, it is right.
  // And in a function with E extends Error, a catch without switch depends on the errors that the try can throw, which format does not look for.
  const syntax = checked.stdout.split("\n").some((line) => /"code":"T01/.test(line) && !(/"found `\(`, expected the name of a variable"/.test(line) && afterRef(line)) && !(/expected `switch`: a `catch` chooses by/.test(line) && undoes(line)));
  const formatted = await run("format", "format");
  const now = readFileSync(file("format"), "latin1");
  if (![0, 1, 3].includes(checked.exit as number)) return fail(name, "check", `${checked.exit} ${checked.stderr}`);
  if (checked.exit === 3) {
    limited++;
    return void rmSync(at, { recursive: true });
  }
  checks++;
  if (syntax) {
    refused++;
    if (formatted.exit !== 1 || now !== text) fail(name, "aceitou um erro de sintaxe", `${checked.stdout}\n${formatted.exit} ${formatted.stdout}`);
    return void rmSync(at, { recursive: true });
  }
  if (formatted.exit !== 0 || formatted.stderr !== "" || formatted.stdout !== (now === text ? "" : "x.ty\n")) {
    return fail(name, "format recusou", `${formatted.exit} ${formatted.stdout}${formatted.stderr}\n${text}`);
  }
  const packed = await run("pack", "original");
  if (packed.exit !== 0) return fail(name, "pack recusou", `${packed.exit} ${packed.stderr}`);
  writeFileSync(file("pack"), packed.stdout, "latin1");
  differ(name, "format de pack", now, await styled(packed.stdout));
  differ(name, "pack de format", packed.stdout, (await run("pack", "format")).stdout);
  differ(name, "pack de pack", packed.stdout, (await run("pack", "pack")).stdout);
  const again = await run("format", "format", "--check");
  if (again.exit !== 0) differ(name, "formatar de novo", now, await styled(now));
  // A comment above a declaration or a statement does not change where its lines end.
  const lines = now.split("\n");
  const said = lines.flatMap((line, i) => i > 0 && /;$/.test(lines[i - 1]!) && /^ *[^ })\]]/.test(line) ? [`${/^ */.exec(line)![0]}// ${"what it does ".repeat(i % 2 * 12)}`.trimEnd(), line] : [line]).join("\n");
  if (said !== now) {
    differ(name, "com comentários acima dos comandos", said, await styled(said));
  }
  const tokens = [text, now, packed.stdout].map((one) => read(one)!);
  const words = tokens.map((one) => plain(one).map((token) => token.text).join("\n"));
  differ(name, "palavras de format", words[0]!, words[1]!);
  differ(name, "palavras de pack", words[0]!, words[2]!);
  differ(name, "comentários de format", comments(tokens[0]!), comments(tokens[1]!));
  differ(name, "comentários de pack", comments(tokens[0]!), comments(tokens[2]!));
  checkStyle(name, now);
  checks++;
  if (packed.stdout.length > now.length) fail(name, "pack é maior que format", packed.stdout);
  // Removing any space from pack joins two words, except before a comment or in a raw function.
  const wasted = tokens[2]!.find((one, i) => / /.test(one.space) && !(/^\d/.test(tokens[2]![i - 1]?.text ?? "") && /^\w/.test(one.text)) && !/\/[/*]/.test(one.space) && !SPLITS.test(tokens[2]![i - 1]?.text ?? "") && read(`${tokens[2]![i - 1]?.text ?? ""}${one.text}`)?.map((part) => part.text).join(" ") === `${tokens[2]![i - 1]?.text} ${one.text} `);
  if (wasted !== undefined && !/\braw x64\b/.test(text)) fail(name, "espaço a mais em pack", `linha ${wasted.line}, antes de ${wasted.text}: ${packed.stdout.split("\n")[wasted.line - 1]}`);
  if (builds && checked.exit === 0) {
    const results = await Promise.all(names.map((one) => run("build", one, "-o", "x")));
    if (results.every((one) => one.exit === 0)) {
      built3++;
      const [a, b, c] = names.map((one) => readFileSync(join(at, one, "x")));
      sameBinary(name, "format", a!, b!, text, now);
      sameBinary(name, "pack", a!, c!, text, packed.stdout);
    } else if (results.some((one) => one.exit !== results[0]!.exit || typeof one.exit === "string")) {
      fail(name, "build", results.map((one) => one.stderr).join("\n"));
    }
  }
  rmSync(at, { recursive: true });
}

for (const name of ["fuzz", "fuzz-managed", "fuzz-passing"]) {
  for (const file of readdirSync(join(folder, name))) if (file.endsWith(".ty")) sources.push({ name: `${name} ${file}`, text: readFileSync(join(folder, name, file), "latin1") });
}
const every = Number(options.every);
const all: [Source, boolean][] = sources.filter((_, i) => i % every === 0).map((one) => [one, true]);
for (let i = 0; i < Number(options.count); i++) {
  const { name, text } = sources[below(sources.length)]!;
  const other = mangled(text);
  if (other !== null) all.push([{ name: `${name}, sorteado ${i}`, text: other }, i % 4 === 0]);
}
let next = 0;
await Promise.all(Array.from({ length: Math.max(2, availableParallelism()) }, async () => {
  while (next < all.length) {
    const index = next++;
    const before = failures;
    await check(all[index]![0], index, all[index]![1]);
    if (options.keep !== undefined && failures > before) writeFileSync(join(options.keep, `${index}.ty`), all[index]![0].text, "latin1"); // to look at later
  }
}));

// ---------------------------------------------------------------- the command

{
  const at = join(folder, "projeto");
  mkdirSync(join(at, "src", "dentro"), { recursive: true });
  mkdirSync(join(at, ".oculta"));
  const ugly = "export function f( ):u32{return 1;}\n";
  const good = "export function f(): u32 {\n  return 1;\n}\n";
  const put = (name: string, text: string) => writeFileSync(join(at, name), text, "latin1");
  const get = (name: string) => readFileSync(join(at, name), "latin1");
  const reset = () => {
    put("types.json", '{ "main": "src/main.ty" }\n');
    put("src/main.ty", 'import{f}from"./dentro/a.ty";\r\nexport function main():void uses io.out{print(`${f()}\r\n`);}');
    put("src/dentro/a.ty", ugly);
    put("src/pronto.ty", good);
    put(".oculta/b.ty", ugly);
  };
  const main = 'import { f } from "./dentro/a.ty";\nexport function main(): void uses io.out {\n  print(`${f()}\n`);\n}\n';
  const expect = (what: string, got: Outcome, exit: number, stdout: string, stderr: RegExp) => {
    checks++;
    if (got.exit !== exit || got.stdout !== stdout || !stderr.test(got.stderr)) fail("comando", what, JSON.stringify(got));
  };
  const run = (...args: string[]) => start([compiler, ...args], at);
  reset();
  const before = ["src/main.ty", "src/dentro/a.ty"].map(get);
  expect("--check diz o que mudaria", await run("format", "--check"), 1, "src/dentro/a.ty\nsrc/main.ty\n", /^$/);
  differ("comando", "--check não grava", before.join("\n"), ["src/main.ty", "src/dentro/a.ty"].map(get).join("\n"));
  expect("o projeto inteiro", await run("format"), 0, "src/dentro/a.ty\nsrc/main.ty\n", /^$/);
  differ("comando", "arquivos do projeto", main + good + good + ugly, get("src/main.ty") + get("src/dentro/a.ty") + get("src/pronto.ty") + get(".oculta/b.ty"));
  expect("nada mais a fazer", await run("format", "--check"), 0, "", /^$/);
  reset();
  put("src/errado.ty", "function ( {");
  expect("um arquivo com erro não impede os outros", await run("format"), 1, "src/dentro/a.ty\nsrc/main.ty\n", /^src\/errado\.ty:1:10: T0102 /);
  differ("comando", "o arquivo com erro não muda", "function ( {", get("src/errado.ty"));
  reset();
  expect("só os arquivos pedidos", await run("format", "src/dentro/a.ty", "src/pronto.ty"), 0, "src/dentro/a.ty\n", /^$/);
  differ("comando", "o que não foi pedido não muda", before[0]!, get("src/main.ty"));
  put("tipos.ty", 'import { g } from "./nada.ty";\nfunction f(a: string): u32 { return a + g(1, 2); }\n');
  expect("erro que não é de sintaxe", await run("format", "tipos.ty"), 0, "tipos.ty\n", /^$/);
  differ("comando", "erro que não é de sintaxe", 'import { g } from "./nada.ty";\nfunction f(a: string): u32 {\n  return a + g(1, 2);\n}\n', get("tipos.ty"));
  const remarks = "// a\nconst A: u64 = 0;\nfunction g(a: u32, b: u32): u32 {\n  const r = g(\n    // b\n    a + b,\n    b,\n  );\n  // c\n  return r > 1 ? g(a + b, r) : b;\n}\n";
  put("comentarios.ty", remarks);
  expect("um comentário acima não quebra a linha de baixo", await run("format", "comentarios.ty"), 0, "", /^$/);
  differ("comando", "um comentário acima não quebra a linha de baixo", remarks, get("comentarios.ty"));
  // What comes after a comment of several lines also has to fit, with or without another comment further on.
  const first = 'type A =\n  { readonly kind: "ok"; /* a\n */ readonly value: u32 }\n';
  for (const [name, text] of [
    ["sem", `${first}  | { readonly kind: "failed"; readonly explanation: string; readonly more: string };\n`],
    ["com", `${first}  | {\n    readonly kind: "failed";\n    // b\n    readonly explanation: string;\n    readonly more: string\n  };\n`],
  ] as const) {
    put("uniao.ty", text.replaceAll(/\n +(?=[|{])/g, " "));
    expect(`união ${name} outro comentário`, await run("format", "uniao.ty"), 0, "uniao.ty\n", /^$/);
    differ("comando", `união ${name} outro comentário`, text, get("uniao.ty"));
  }
  // In pack, a comment that ends the line does not swap places with the `;` or the `)` that comes after it.
  for (const [name, inside, small] of [
    ["for", "  for ( //\n    ;;\n    f()\n  ) {\n    f();\n  }\n", "for(//\n;;f()){\nf();\n}\n"],
    ["função no fim", "  g(\n    () => 1, // c\n  );\n", "g(()=>1// c\n);\n"],
  ] as const) {
    const text = `function f(): void {\n${inside}}\n`;
    put("resto.ty", text);
    expect(`${name}: já no estilo`, await run("format", "resto.ty"), 0, "", /^$/);
    expect(`${name}: pack`, await run("pack", "resto.ty"), 0, `function f():void{\n${small}}\n`, /^$/);
    put("resto.ty", `function f():void{\n${small}}\n`);
    expect(`${name}: de volta`, await run("format", "resto.ty"), 0, "resto.ty\n", /^$/);
    differ("comando", `${name}: de volta`, text, get("resto.ty"));
  }
  expect("pack", await run("pack", "src/dentro/a.ty"), 0, "export function f():u32{\nreturn 1;\n}\n", /^$/);
  expect("arquivo que não existe", await run("format", "src/pronto.ty", "nada.ty"), 2, "", /^types: cannot read nada\.ty\n$/);
  for (const args of [["pack"], ["pack", "a.ty", "b.ty"], ["pack", "a.ty", "--check"], ["view", "a.ty"], ["format", "--json"]]) expect(args.join(" "), await run(...args), 2, "", /^types check /);
  for (const [name, body] of [["parênteses", `print(${"(".repeat(3000)}1${")".repeat(3000)});`], ["blocos", `${"{ if (true) ".repeat(3000)}{ }${"}".repeat(3000)}`], ["vetores", `const a = ${"[".repeat(3000)}${"]".repeat(3000)};`]]) {
    put("fundo.ty", `export function main(): void { ${body} }\n`);
    const got = await run("format", "fundo.ty");
    checks++;
    if (got.exit !== 0 && got.exit !== 1 && !(got.exit === 3 && /nested too deeply|too complex/.test(got.stderr))) fail("comando", `muito fundo: ${name}`, JSON.stringify(got).slice(0, 500));
  }
}
rmSync(folder, { recursive: true, force: true });
console.log(`${all.length} textos, ${limited} que passam de um limite do compilador, ${refused} com erro de sintaxe, ${built3} binários em três formas, ${checks} conferências, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
