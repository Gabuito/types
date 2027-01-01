// Random splitting: a program split at random into up to eight modules, with cycles, `as` and
// re-export, gives the same output, the same defects and the same signatures as the single file, and
// a wrong program, the same error at the same position. The programs are those of the other tests and the
// random ones. Before the splitting, every function comes to declare what it throws and uses, because one that goes to
// another module is exported. An `as` can give what is imported the name of a field, of a shorthand field,
// of a variable or of a parameter of the file, which does not change with that. A wrong program is one of these with a word replaced, or one of the
// cases of rejected*.txt.
// Usage: node compiler/test/split.ts [--seed N] [--count N] [--wine] [--compiler FILE] [--work DIR]
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { FUNCTIONS } from "./covered.ts";
import { compiler as built, exe, root, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" }, count: { type: "string", default: "1000" }, wine: { type: "boolean", default: false },
    compiler: { type: "string", default: built }, work: { type: "string" },
  },
});
const { compiler } = options;
const folder = workFolder("split");
const wanted = Number(options.count);

type Outcome = { exit: number | string; stdout: string; stderr: string; came?: Buffer[] };
function start(command: string[], cwd: string): Promise<Outcome> {
  const [file, ...args] = wine ? [...wine.prefix, wine.loader, ...command] : command;
  return new Promise((resolve) => {
    const child = spawn(file!, args, { cwd, timeout: 60_000, stdio: ["pipe", "pipe", "pipe"] });
    const parts: [Buffer[], Buffer[]] = [[], []];
    child.stdout.on("data", (part) => parts[0].push(part));
    child.stderr.on("data", (part) => parts[1].push(part));
    child.stdin.on("error", () => {}); // ended without reading
    child.stdin.end("um\ndois 3\n");
    child.on("close", (code, signal) => {
      const [stdout, stderr] = parts.map((list) => Buffer.concat(list).toString("latin1").replaceAll("\r\n", "\n"));
      resolve({ exit: code ?? signal ?? "?", stdout: stdout!, stderr: stderr!, came: parts[0] });
    });
  });
}

class Random {
  state: number;
  constructor(seed: number) {
    this.state = seed;
  }
  below(n: number): number { // mulberry32
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  }
  chance(percent: number): boolean {
    return this.below(100) < percent;
  }
  pick<T>(list: readonly T[]): T {
    return list[this.below(list.length)]!;
  }
}

// ------------------------------------------------------------------ reading the program
// The texts are read byte by byte (latin1), because the columns count bytes.

type Token = { text: string; at: number };
// Words, numbers and signs, also those inside `${}`. Strings and comments are left out.
function tokensOf(text: string): Token[] {
  const tokens: Token[] = [];
  const braces: boolean[] = []; // whether the brace opened a ${
  let at = 0;
  const template = () => { // after ` or }
    while (at < text.length && text[at] !== "`") {
      if (text[at] === "\\") at++;
      else if (text.startsWith("${", at)) {
        at += 2;
        braces.push(true);
        return;
      }
      at++;
    }
    at++;
  };
  while (at < text.length) {
    const rest = text.slice(at, at + 4096);
    const skip = rest.match(/^(?:\s+|\/\/[^\n]*)/);
    if (skip) at += skip[0].length;
    else if (rest.startsWith("/*")) at = text.includes("*/", at + 2) ? text.indexOf("*/", at + 2) + 2 : text.length;
    else if (rest[0] === '"') at += rest.match(/^"(?:\\[^]|[^"\\])*"?/)![0].length;
    else if (rest[0] === "`") {
      at++;
      template();
    } else {
      const word = rest.match(/^(?:[A-Za-z_]\w*|\d[\w.]*|=>|===|!==|<=|>=|&&|\|\||\?\?|\?\.|\.\.\.|\+\+|--|[-+*/%&|^]=|[^])/)![0];
      if (word === "{") braces.push(false);
      if (word === "}" && braces.pop()) {
        at++;
        template();
        continue;
      }
      tokens.push({ text: word, at });
      at += word.length;
    }
  }
  return tokens;
}

type Declaration = { name: string; kind: string; exported: boolean; text: string; line: number; column: number; tokens: Token[]; std: Map<string, string> };
// std: the names that the file imports from the standard library, and from where.
function declarationsOf(text: string): Declaration[] | null {
  const tokens = tokensOf(text);
  const found: Declaration[] = [];
  const std = new Map<string, string>();
  for (const [, names, from] of text.matchAll(/^import \{ ([\w, ]+) \} from ("std\/\w+");/gm)) {
    for (const name of names!.split(", ")) std.set(name, from!);
  }
  let i = 0;
  while (i < tokens.length) {
    if (tokens[i]!.text === "import" && std.has(tokens[i + 2]?.text ?? "")) {
      while (tokens[i]!.text !== ";") i++;
      i++;
      continue;
    }
    const first = i;
    while (["export", "raw"].includes(tokens[i]?.text ?? "")) i++;
    const kind = tokens[i]?.text ?? "";
    if (!["function", "class", "interface", "type", "const"].includes(kind)) return null;
    const name = tokens[i + 1]?.text ?? "";
    if (!/^[A-Za-z_]/.test(name)) return null;
    let depth = 0;
    const closes = kind === "type" || kind === "const" ? ";" : "}";
    for (; i < tokens.length; i++) {
      const word = tokens[i]!.text;
      if ("([{".includes(word)) depth++;
      if (")]}".includes(word)) depth--;
      if (depth === 0 && word === closes) break;
    }
    if (i === tokens.length) return null;
    i++;
    const at = tokens[first]!.at;
    const start = text.lastIndexOf("\n", at - 1) + 1;
    found.push({
      name, kind, exported: tokens[first]!.text === "export", text: text.slice(at, tokens[i - 1]!.at + 1),
      line: text.slice(0, at).split("\n").length, column: at - start, tokens: tokens.slice(first, i).map((token) => ({ text: token.text, at: token.at - at })), std,
    });
  }
  return new Set(found.map((one) => one.name)).size === found.length ? found : null;
}

// ------------------------------------------------------------------ splitting

type Module = { path: string; text: string; lines: number[] }; // lines: the line of the single file, or 0
// declarations: those of the single file, in the order in which the compiler reads them in the split, because out of
// several errors it shows the first.
// isShifted: a shorthand field became `field: Name`, or a name changed length; the columns are not compared.
type Division = { modules: Module[]; aliases: Map<string, string>; declarations: Declaration[]; isShifted: boolean; renamed: number; collisions: number };

type Use = "field" | "short" | "bound" | "free";
// What each word is where it is written: a field, a shorthand field, a name declared there or the use of a name.
const usesOf = new WeakMap<Declaration, Use[]>();
function uses(one: Declaration): Use[] {
  const known = usesOf.get(one);
  if (known) return known;
  const { tokens } = one;
  const open: string[] = [];
  const list = tokens.map(({ text }, i): Use => {
    const [before, after] = [tokens[i - 1]?.text ?? "", tokens[i + 1]?.text ?? ""];
    if ("([{".includes(text)) open.push(text);
    if (")]}".includes(text)) open.pop();
    const isColon = after === ":" || (after === "?" && tokens[i + 2]?.text === ":");
    if (before === "." || before === "?.") return "field";
    if (text === "copy" && /^copy +[A-Za-z_]/.test(one.text.slice(tokens[i]!.at)) && !["const", "let"].includes(before)) return "field"; // copy b, and not a name
    if (before === ":" && after === "=>") return "free"; // the type that a literal returns
    if (open.at(-1) === "{" && isColon && ["{", ",", ";", "}", "readonly"].includes(before)) return "field";
    if (tokens[0]!.text === "interface" && open.join("") === "{" && ["{", ";"].includes(before === "readonly" ? tokens[i - 2]!.text : before)) return "field"; // even without its :, and not the type in `a: readonly Box`
    if (open.at(-1) === "{" && ["{", ","].includes(before) && [",", "}"].includes(after)) return "short";
    if (["const", "let", "function", "class", "interface", "type"].includes(before) || (before === "<" && i === 3)) return "bound";
    if (isColon && open.at(-1) === "(" && ["(", ",", "ref"].includes(before)) return "bound";
    if (after === "=>" || (before === "(" && tokens[i - 2]?.text === "catch")) return "bound";
    return "free";
  });
  usesOf.set(one, list);
  return list;
}

const RESERVED = new Set("OutOfMemory ReadFailed readFile writeFile WriteFailed RunFailed InputTooLong Error any unknown string boolean number u8 u16 u32 u64 usize i8 i16 i32 i64 isize f32 f64 own uses throws readonly extends break case catch class const continue default else export extends false finally for function if import in interface let new null raw ref return switch throw true try type typeof undefined void while main".split(" "));
// The words that the file can give to an imported name and that are already, in it, fields, shorthand fields, variables
// or parameters: none of this is a use of the imported name.
function collisionsWith(mine: Declaration[], name: string, isTaken: (word: string) => boolean): string[] {
  const words = new Set<string>();
  const refused = new Set<string>();
  for (const one of mine) {
    const list = uses(one);
    const has = one.tokens.some((token, i) => token.text === name && list[i] !== "field");
    if (one.tokens.some((token, i) => token.text === name && list[i] === "bound")) return [];
    const bound = new Set(one.tokens.filter((_, i) => list[i] === "bound").map((token) => token.text));
    one.tokens.forEach(({ text }, i) => {
      if (!/^[A-Za-z_]/.test(text)) return;
      if (list[i] === "field" || (!has && bound.has(text))) words.add(text);
      else refused.add(text);
    });
  }
  return [...words].filter((word) => word !== name && !refused.has(word) && !RESERVED.has(word) && !isTaken(word)).sort();
}

// A name that only appears where it is that of the declaration can have another one in the file.
function canRename(declarations: Declaration[], name: string): boolean {
  return declarations.every(({ tokens }) => tokens.every(({ text }, i) => {
    const before = tokens[i - 1]?.text ?? "";
    const after = tokens[i + 1]?.text ?? "";
    return text !== name || !([".", "?.", "const", "let", "{"].includes(before) || [":", "?"].includes(after) || (before === "," && [",", "}"].includes(after)));
  }));
}

// A name of the same length, which the program does not have anywhere. Null if the random draw finds none.
function unused(name: string, random: Random, taken: Set<string>): string | null {
  for (let i = 0; i < 20; i++) {
    const other = `${"QZXWKJ"[random.below(6)]}${"qzxwkj"[random.below(6)]}${name.slice(2)}`.slice(0, name.length);
    if (!taken.has(other) && !RESERVED.has(other)) return other;
  }
  return null;
}

function divide(declarations: Declaration[], random: Random, isExact: boolean): Division {
  const count = Math.min(declarations.length, 2 + random.below(7));
  const paths = ["main.ty", ...Array.from({ length: count - 1 }, (_, i) => random.pick([`m${i}.ty`, `lib/m${i}.ty`, `lib/deep/m${i}.ty`]))];
  const home = new Map(declarations.map((one) => [one.name, one.name === "main" ? 0 : random.below(count)]));
  const all = new Set(declarations.map((one) => one.name));
  const std = declarations[0]!.std;
  const taken = new Set([...declarations.flatMap((one) => one.tokens.map((token) => token.text)), ...std.keys()]);
  const aliases = new Map<string, string>();
  // Two files can give the same name to different things: all the names linked this way count as one.
  const alias = (as: string, name: string) => {
    const root = (word: string): string => (aliases.has(word) ? root(aliases.get(word)!) : word);
    if (root(as) !== root(name)) aliases.set(root(as), root(name));
  };
  let isShifted = false;
  let collisions = 0;
  const exported: Map<string, number>[] = paths.map(() => new Map()); // re-exports: name and from where
  const imports: Map<string, { from: number; as: string }>[] = [];

  for (let here = 0; here < count; here++) {
    const mine = declarations.filter((one) => home.get(one.name) === here);
    const needs = new Set(mine.flatMap((one) => one.tokens.map((token) => token.text)).filter((word) => all.has(word) && home.get(word) !== here && word !== "main"));
    const list = new Map<string, { from: number; as: string }>();
    for (const name of needs) {
      let from = home.get(name)!;
      for (let step = 0; step < 3 && random.chance(20); step++) { // through another module, which exports it again
        const through = random.below(count);
        if (through === home.get(name) || through === from || exported[through]!.has(name)) break;
        exported[through]!.set(name, from);
        from = through;
      }
      let as = name;
      // What changes names stops hiding the predefined one: the message of parse and the Overflow error are different.
      if ((isExact && name === "parse") || (name === "Overflow" && declarations.some((one) => one.name === name && one.kind === "const"))) {
        list.set(name, { from, as });
        continue;
      }
      const isShort = mine.some((one) => one.tokens.some((token, i) => token.text === name && uses(one)[i] === "short"));
      if (isExact) { // of a single length, so that the columns do not change, and not in the program: see the note in checkWrong
        const other = isShort || !random.chance(50) ? null : unused(name, random, taken);
        if (other !== null) {
          as = other;
          taken.add(other);
          alias(other, name);
        }
        list.set(name, { from, as });
        continue;
      }
      // A type cannot have the name of a predefined function. Those of std start with a capital letter.
      const kind = declarations.find((one) => one.name === name)?.kind ?? (/^[A-Z]/.test(name) ? "interface" : "function");
      const isType = kind !== "function" && kind !== "const";
      const others = random.chance(40) ? collisionsWith(mine, name, (word) => (isType && FUNCTIONS.includes(word)) || std.has(word) || mine.some((one) => one.name === word) || needs.has(word) || [...list.values()].some((one) => one.as === word)) : [];
      if (others.length) {
        as = random.pick(others);
        alias(as, name);
        collisions++;
        if (isShort || as.length !== name.length) isShifted = true;
      } else if (name.length > 2 && random.chance(25) && canRename(mine, name)) { // of the same length, so that the columns do not change
        const other = `${"QZXWKJ"[random.below(6)]}${"qzxwkj"[random.below(6)]}${name.slice(2)}`;
        if (!taken.has(other)) {
          as = other;
          taken.add(other);
          alias(other, name);
        }
      }
      list.set(name, { from, as });
    }
    imports.push(list);
  }

  // What is imported has to be reached from the main file; otherwise, it is not part of the program.
  const links: number[][] = paths.map(() => []);
  const drafts = paths.map((path, here) => {
    const lines: [Declaration, number][] = []; // of each line: the declaration and its line
    const text: string[] = [];
    const add = (part: string, one?: Declaration) => part.split("\n").forEach((piece, i) => {
      if (one) lines[text.length] = [one, i];
      text.push(piece);
    });
    const to = (other: number) => {
      links[here]!.push(other);
      const up = "../".repeat(path.split("/").length - 1);
      return JSON.stringify(`${up || "./"}${paths[other]}`);
    };
    for (const [name, { from, as }] of imports[here]!) add(`import { ${name}${as === name ? "" : ` as ${as}`} } from ${to(from)};`);
    for (const [name, from] of std) {
      if (declarations.some((one) => home.get(one.name) === here && one.tokens.some((token) => token.text === name))) add(`import { ${name} } from ${from};`);
    }
    if (here === 0) { // a module that nobody names is imported by the main one
      const reached = new Set([0]);
      const reach = (from: number) => [...imports[from]!.values()].map((one) => one.from).concat([...exported[from]!.values()]).forEach((other) => {
        if (reached.has(other)) return;
        reached.add(other);
        reach(other);
      });
      reach(0);
      paths.forEach((_, other) => {
        const some = declarations.find((one) => home.get(one.name) === other && one.name !== "main");
        if (reached.has(other) || !some) return;
        add(`export { ${some.name} } from ${to(other)};`);
        reached.add(other);
        reach(other);
      });
    }
    for (const [name, from] of exported[here]!) add(`export { ${name} } from ${to(from)};`);
    for (const one of declarations) {
      if (home.get(one.name) !== here) continue;
      if (!one.exported) add("export", one);
      let part = one.text;
      const list = uses(one);
      for (let i = one.tokens.length - 1; i >= 0; i--) {
        const { text: word, at } = one.tokens[i]!;
        const as = imports[here]!.get(word)?.as;
        if (as === undefined || as === word || list[i] === "field") continue;
        part = part.slice(0, at) + (list[i] === "short" ? `${word}: ${as}` : as) + part.slice(at + word.length);
      }
      add(" ".repeat(one.column) + part, one);
    }
    return { path, text: `${text.join("\n")}\n`, lines };
  });
  const order = [0];
  for (const here of order) for (const other of links[here]!) if (!order.includes(other)) order.push(other);
  const places = new Map<Declaration, number>();
  let line = std.size ? 2 : 1;
  const ordered = order.flatMap((here) => declarations.filter((one) => home.get(one.name) === here)).map((one) => {
    places.set(one, line);
    line += one.text.split("\n").length;
    return { ...one, line: places.get(one)! };
  });
  const modules = drafts.map(({ path, text, lines }): Module => ({ path, text, lines: Array.from(lines, (one) => (one ? places.get(one[0])! + one[1] : 0)) }));
  return { modules, aliases, declarations: ordered, isShifted, renamed: imports.reduce((sum, list) => sum + [...list].filter(([name, { as }]) => as !== name).length, 0), collisions };
}

function write(at: string, modules: { path: string; text: string }[]): void {
  mkdirSync(join(at, "lib/deep"), { recursive: true });
  for (const { path, text } of modules) writeFileSync(join(at, path), text, "latin1");
}

// The positions of the split program, as those of the single file.
function whole(text: string, { modules }: Division): string {
  const lines = text.replace(/^((?:lib\/)?(?:deep\/)?\w+\.ty):.*$/gm, (all, here: string) => all.replace(/on line (\d+)(?: of ([\w/]+\.ty))?/g, (same, line: string, path?: string) => {
    const there = modules.find((one) => one.path === (path ?? here))?.lines[Number(line) - 1];
    return there ? `on line ${there}` : same;
  }));
  const places = lines.replace(/((?:lib\/)?(?:deep\/)?\w+\.ty):(\d+):(\d+)/g, (all, path: string, line: string, column: string) => {
    const there = modules.find((one) => one.path === path)?.lines[Number(line) - 1];
    return there ? `main.ty:${there}:${column}` : all;
  });
  return places;
}

// What changes with the splitting is made equal on both sides: a name and its others, and, if they changed, the columns.
function plain(text: string, { aliases, isShifted }: Division): string {
  const root = (word: string): string => {
    const other = aliases.get(word);
    return other === undefined ? word : root(other);
  };
  return text.replace(/(main\.ty:\d+):\d+/g, isShifted ? "$1" : "$&").replace(/[A-Za-z_]\w*/g, root);
}

// One per line. That of a function exported in the splitting starts on the line above.
function signatures(text: string, division: Division): string[] {
  const { declarations } = division;
  const starts = new Map(declarations.map((one) => [`main.ty:${one.line}:1`, `main.ty:${one.line}:${one.column + 1}`]));
  return text.split("\n").filter(Boolean).map((line) => {
    const { from: _, ...one } = JSON.parse(line);
    one.signature = one.signature.replace(/^export /, "");
    one.at = one.literal ? one.at : starts.get(one.at) ?? one.at;
    const text = plain(JSON.stringify(one), division);
    return text.replace(/"alters":\[(.*)\]/, (_, list: string) => `"alters":[${list.split(",").sort()}]`); // in the order of the names
  }).sort();
}

// ------------------------------------------------------------------ programs

const sources: { name: string; text: string }[] = [];
const wrongs: { name: string; text: string }[] = [];
const cases = (name: string) => readFileSync(join(import.meta.dirname, name), "latin1").split(/^=== /m).slice(1).map((text) => {
  const end = text.indexOf("\n");
  const clean = text.slice(end + 1).replace(/^--- [^]*/m, "").replace("\xc2\xa7", "");
  return { name: `${name}: ${text.slice(0, end)}`, text: clean.includes("function main") ? clean : `${clean}\nexport function main(): void { }\n` };
});
for (const name of readdirSync(join(root, "tests/programs"))) sources.push({ name, text: readFileSync(join(root, "tests/programs", name, "main.ty"), "latin1") });
// A function called `any`, which is not valid, would give another error in its `import`, which the single file does not have.
// Here the mark `ref` is not told apart from a function `ref`, nor are the other four words: names.ts imports them.
const divides = (text: string) => !text.startsWith("#nomain") && !/\bfunction (?:any|raw|own|ref|throws|uses)\(/.test(text);
for (const name of ["programs.txt", "programs-1.txt", "programs-2.txt", "programs-3.txt", "programs-4.txt"]) sources.push(...cases(name).filter((one) => divides(one.text)));
for (const name of ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "rejected-3.txt", "rejected-4.txt"]) wrongs.push(...cases(name).filter((one) => divides(one.text)));
const each = String(Math.ceil(wanted / 5));
await Promise.all(["fuzz", "fuzz-managed", "fuzz-passing"].map(async (name) => {
  const at = join(folder, name);
  const drawn = await new Promise<number | null>((resolve) => spawn(process.execPath, [join(import.meta.dirname, name + import.meta.filename.slice(-3)), "--seed", String(Number(options.seed) * 10_000), "--count", each, "--keep", at], { stdio: "ignore" }).on("close", resolve));
  if (drawn !== 0) throw new Error(`${name}.ts falhou`);
  for (const file of readdirSync(at)) if (file.endsWith(".ty")) sources.push({ name: `${name} ${file}`, text: readFileSync(join(at, file), "latin1") });
}));

// ------------------------------------------------------------------ checking

let failures = 0;
const counts = { divided: 0, wrong: 0, undeclared: 0, alone: 0, unwritten: 0, defects: 0, modules: 0, aliases: 0, collisions: 0 };
function fail(name: string, detail: string, division: Division): void {
  failures++;
  if (failures > 5) return;
  const kept = workFolder("split-failure");
  write(kept, division.modules);
  console.log(`FALHOU ${name}: ${kept}\n${detail}`);
}
const inOrder = (text: string) => text.split("\n").sort().join("\n"); // that of the files changes that of the errors
// A signal or the timeout fail the test, even if both end that way.
const same = (a: Outcome, b: Outcome, division: Division) => typeof a.exit === "number" && a.exit === b.exit && a.stdout === b.stdout && inOrder(plain(a.stderr, division)) === inOrder(plain(whole(b.stderr, division), division));
const show = (one: Outcome, division?: Division) => `${one.exit} ${(division ? whole(one.stderr, division) : one.stderr).trim().slice(0, 400)} ${JSON.stringify(one.stdout.slice(0, 300))}`;

// The program with what each function throws and uses written in it, if it can be written.
async function declared(text: string, at: string): Promise<Declaration[] | null> {
  if (declarationsOf(text) === null) return null;
  write(at, [{ path: "main.ty", text }]);
  const result = await start([compiler, "signatures", "main.ty"], at);
  if (result.exit !== 0) return null;
  // Without this, an output lost by the system would show up later, as an error of the splitting.
  const told = new Set(Array.from(result.stdout.matchAll(/^main\.ty:(\d+):1: /gm), (one) => Number(one[1])));
  const missing = declarationsOf(text)!.filter((one) => one.kind === "function" && one.column === 0 && !told.has(one.line));
  // The bytes as they arrived, the size of each piece and what the same command says again.
  const wrong = async (what: string) => {
    const again = await start([compiler, "signatures", "main.ty"], at);
    const raw = (one: Outcome) => `${one.exit} em pedaços de ${one.came?.map((part) => part.length).join(", ")}: ${Buffer.concat(one.came ?? []).toString("base64")} ${JSON.stringify(one.stderr)}`;
    return new Error(`${what}\nprimeira: ${raw(result)}\nsegunda: ${raw(again)}\n${text}`);
  };
  if (missing.length > 0 || !result.stdout.endsWith("\n")) throw await wrong(`signatures não listou ${missing.map((one) => one.name).join(", ")}`);
  const lines = text.split("\n");
  let applied = 0;
  for (const [, line, signature] of result.stdout.replace(/ waits(?= \/\/|$)/gm, "").matchAll(/^main\.ty:(\d+):1: ((?!\().*)$/gm)) {
    applied++;
    const first = Number(line) - 1;
    let last = first;
    while (!lines[last]!.includes("{")) last++;
    const open = lines[last]!.indexOf("{");
    for (let i = first; i < last; i++) lines[i] = "";
    lines[last] = `${signature} ${lines[last]!.slice(open)}`;
  }
  // Counted another way, to also report a line that the search does not see.
  const there = result.stdout.split("\n").filter((one) => {
    const [name, line, column, ...rest] = one.split(":");
    return name === "main.ty" && line !== "" && !Number.isNaN(Number(line)) && column === "1" && rest.join(":").startsWith(" ") && !rest.join(":").startsWith(" (");
  }).length;
  if (applied !== there) throw await wrong(`aplicou ${applied} assinaturas de ${there}`);
  // A name that the program hides, such as that of a predefined error, cannot be written there.
  const found = declarationsOf(lines.join("\n"));
  if (found !== null) write(at, [{ path: "main.ty", text: joined(found) }]);
  if (found !== null && (await start([compiler, "check", "main.ty"], at)).exit === 0) return found;
  counts.unwritten++;
  return null;
}

// The single file with the declarations in the same places.
function joined(declarations: Declaration[]): string {
  let text = Array.from(declarations[0]?.std ?? [], ([name, from]) => `import { ${name} } from ${from};`).join(" "); // only on the first line
  let line = 1;
  let column = 0;
  for (const one of declarations) {
    if (one.line > line) column = 0;
    text += "\n".repeat(one.line - line) + " ".repeat(one.column - column) + one.text;
    const parts = one.text.split("\n");
    line = one.line + parts.length - 1;
    column = parts.length === 1 ? one.column + one.text.length : parts.at(-1)!.length;
  }
  return `${text}\n`;
}

async function checkGood(name: string, declarations: Declaration[], random: Random, at: string): Promise<void> {
  const division = divide(declarations, random, false);
  declarations = division.declarations;
  write(join(at, "one"), [{ path: "main.ty", text: joined(declarations) }]);
  write(join(at, "many"), division.modules);
  const [one, many] = [join(at, "one"), join(at, "many")];
  const build = (where: string) => start([compiler, "build", "main.ty", "--debug-alloc", "-o", `main${exe}`], where);
  const list = (where: string) => start([compiler, "signatures", "main.ty", "--json"], where);
  const [a, b, c, d] = await Promise.all([build(one), build(many), list(one), list(many)]);
  if (a.exit !== 0) throw new Error(`${name}: ${a.stderr}`);
  counts.divided++;
  counts.modules += division.modules.length;
  counts.aliases += division.renamed;
  counts.collisions += division.collisions;
  if (!same(a, b, division)) return fail(name, `  esperado: ${show(a)}\n  obtido:   ${show(b, division)}`, division);
  if (c.exit !== 0 || d.exit !== 0) return fail(name, `  signatures terminou com ${c.exit} e ${d.exit}`, division);
  const [x, y] = [signatures(c.stdout, division), signatures(whole(d.stdout, division), division)];
  const other = x.findIndex((line, i) => line !== y[i]);
  if (other >= 0 || x.length !== y.length) return fail(name, `  assinatura: ${x[other]}\n  obtida:     ${y[other]}`, division);
  const [e, f] = await Promise.all([start([join(one, `main${exe}`)], one), start([join(many, `main${exe}`)], many)]);
  if (e.exit === 101) counts.defects++;
  if (!same(e, f, division)) fail(name, `  esperado: ${show(e)}\n  obtido:   ${show(f, division)}`, division);
}

// The error stays in the same place, with the same code, and, if no name changed, the same message. The new names
// are not in the program: in a wrong one, a variable can be read as a type, and the split file would find a
// type with that name, which the single file does not have. Names equal to those of fields and variables are in checkGood.
async function checkWrong(name: string, declarations: Declaration[], random: Random, at: string, isDeclared: boolean): Promise<void> {
  const division = divide(declarations, random, true);
  write(join(at, "one"), [{ path: "main.ty", text: joined(division.declarations) }]);
  const a = await start([compiler, "check", "main.ty"], join(at, "one"));
  if (a.exit === 0) return;
  write(join(at, "many"), division.modules);
  const b = await start([compiler, "check", "main.ty"], join(at, "many"));
  // The name of main and those that no program can declare cannot be imported either.
  const alone = declarations.some((one) => one.name !== "main" && one.tokens.some((token) => token.text === "main")) || declarations.some((one) => /^(?:[iu](?:8|16|32|64)|usize|f32|f64|boolean|string|void)$/.test(one.name)) || /is predefined, so it cannot be declared|cannot be a name|will be a type|expected a name/.test(a.stderr);
  if (same(a, b, division)) counts.wrong++;
  else if (alone) counts.alone++;
  else if (!isDeclared && /T0502|T0601/.test(b.stderr)) counts.undeclared++;
  else fail(name, `  esperado: ${show(a)}\n  obtido:   ${show(b, division)}`, division);
}

// Replaces a word of the body of a declaration by another one of the program.
function broken(declarations: Declaration[], random: Random): Declaration[] {
  const words = declarations.flatMap((one) => one.tokens.map((token) => token.text)).filter((word) => /^\w/.test(word));
  const which = random.below(declarations.length);
  const one = declarations[which]!;
  const isOpen = (text: string) => /^[()[\]{};,`]$/.test(text);
  const from = one.tokens.findIndex((token) => token.text === one.name) + 1;
  const places = one.tokens.map((_, i) => i).filter((i) => i >= from && !isOpen(one.tokens[i]!.text));
  if (!places.length) return declarations;
  const token = one.tokens[random.pick(places)]!;
  const other = /^\w/.test(token.text) ? (random.chance(25) ? "" : random.pick(words)) : random.pick(["+", "-", "===", "<", "&&", ".", ":", "="]);
  const text = one.text.slice(0, token.at) + other + one.text.slice(token.at + token.text.length);
  return declarations.map((each, i) => i === which ? { ...one, text, tokens: tokensOf(text) } : each);
}

// This one split badly when the new name of Graph was that of a variable, which the error makes be read as a type.
const misread = `interface Graph { names: string[]; }
function firstOf(colors: usize[]): usize {
  const taken: boolean[] = [true];
  return colors.filter((color) => usize < taken.length).length;
}
function sizeOf(graph: Graph): usize { return graph.names.length + firstOf([1]); }
export function main(): void uses io.out { print(sizeOf({ names: [] })); }
`;

const ready: { name: string; declarations: Declaration[] }[] = [];
async function worker(jobs: (() => Promise<void>)[]): Promise<void> {
  for (let job = jobs.pop(); job !== undefined && failures < 5; job = jobs.pop()) await job();
}
const spread = (jobs: (() => Promise<void>)[]) => Promise.all([1, 2, 3, 4].map(() => worker(jobs)));
let work = 0;
const place = () => {
  const at = join(folder, `case${work++}`);
  mkdirSync(at);
  return at;
};
const inPlace = async (action: (at: string) => Promise<void>) => {
  const at = place();
  await action(at);
  rmSync(at, { recursive: true });
};
await spread(sources.map((source) => () => inPlace(async (at) => {
  const declarations = await declared(source.text, at);
  if (declarations !== null && declarations.length > 1) ready.push({ name: source.name, declarations });
})));
ready.sort((a, b) => (a.name < b.name ? -1 : 1));
if (failures === 0) {
  const base = Number(options.seed) * 1_000_000;
  await spread(Array.from({ length: wanted }, (_, i) => () => inPlace((at) => {
    const { name, declarations } = ready[i % ready.length]!;
    return checkGood(`${name} (${i})`, declarations, new Random(base + i), at);
  })));
  const listed = wrongs.flatMap(({ name, text }, i) => {
    const declarations = declarationsOf(text);
    return declarations === null || declarations.length < 2 ? [] : [() => inPlace((at) => checkWrong(name, declarations, new Random(base + i), at, false))];
  });
  const again = Array.from({ length: 100 }, (_, i) => () => inPlace((at) => checkWrong(`uma variável lida como tipo (${i})`, declarationsOf(misread)!, new Random(i), at, true)));
  await spread([...listed, ...again]);
  for (let i = 0; counts.wrong < wanted && failures < 5; i += 100) {
    await spread(Array.from({ length: 100 }, (_, j) => () => inPlace((at) => {
      const random = new Random(-base - i - j);
      const { name, declarations } = random.pick(ready);
      return checkWrong(`${name} (errado ${i + j})`, broken(declarations, random), random, at, true);
    })));
  }
}
rmSync(folder, { recursive: true, force: true });
console.log(`${counts.divided} divisões de ${ready.length} programas (de ${counts.unwritten} outros, as assinaturas não puderam ser escritas), em média ${(counts.modules / counts.divided).toFixed(1)} módulos, ${counts.aliases} nomes com \`as\` (${counts.collisions} iguais a campos ou variáveis do arquivo), ${counts.defects} defeitos; ${counts.wrong} programas errados, e ${counts.undeclared} em que a função exportada precisava declarar mais, ou ${counts.alone} com um nome que não se importa; ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
