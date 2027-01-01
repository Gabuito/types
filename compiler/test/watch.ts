// Swapping functions with the program running (types-4.md, section 11 and criterion 14).
//   1. Cases: each row of section 11, with what the command says and what the program comes to do.
//   2. Random swaps of several functions during the calls (--count): each call has a single version from start to
//      end, and every call that starts after the first with the new version already uses the new one.
//   3. The memory: no view of the code can be written, nor the file it came from.
//   4. The time of a swap in a hundred thousand lines (--speed).
// Usage: node compiler/test/watch.ts [--seed N] [--count N] [--jobs N] [--only TEXT] [--speed] [--compiler FILE] [--probe FILE] [--wine] [--collect]
// On real Windows, --probe says where the already compiled watch.c is.
import { type ChildProcess, execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, readlinkSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { writeLarge } from "../../tools/lib/large.ts";
import { collect, compiler as built, exe, windows, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: {
    seed: { type: "string", default: "1" }, count: { type: "string", default: "1000" }, jobs: { type: "string", default: "4" },
    only: { type: "string", default: "" }, speed: { type: "boolean" }, collect: { type: "boolean" }, compiler: { type: "string", default: built }, probe: { type: "string" }, wine: { type: "boolean" },
  },
});
const compiler = resolve(options.compiler);
const folder = workFolder("watch");
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
let failed = 0, passed = 0;
const fail = (name: string, text: string) => {
  failed++;
  console.error(`FALHOU ${name}: ${text}`);
};

// ---------------------------------------------------------------- a program and the command that follows it

// The names of the saved files and what they have. null removes the file.
type Files = Record<string, string | null>;

// On Windows, an open file cannot be replaced by another, and the command opens each one to read the text after a
// change: whoever saves at that instant tries again, as the editors do. The count goes in the output.
let retries = 0;
function replace(from: string, to: string): void {
  for (let left = 100; ; left--) {
    try {
      return renameSync(from, to);
    } catch (error) {
      if (!windows || left === 0 || (error as NodeJS.ErrnoException).code !== "EPERM") throw error;
      retries++;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10);
    }
  }
}

// The lines of the program start with ">" and go to the error output, which does not wait for a full block. The others are the command's.
class Session {
  readonly folder: string;
  readonly child: ChildProcess;
  readonly said: string[] = []; // what the command said and nobody read
  readonly told: string[] = []; // what the program said
  readonly lines: string[] = []; // and what it wrote on the output, only in the random ones
  exit: number | string | null = null;
  #rest = "";
  #wake = () => {};

  constructor(name: string, files: Files, args = ["main.ty"]) {
    this.folder = join(folder, name.replace(/[^a-z0-9]+/gi, "-"));
    this.save(files);
    const command = wine === null ? [compiler] : [...wine.prefix, wine.loader, compiler];
    this.child = spawn(command[0]!, [...command.slice(1), "run", ...args, "--watch", ...(collect ? ["--debug-alloc"] : [])], { cwd: this.folder, stdio: ["pipe", "pipe", "pipe"] });
    this.child.stdin!.on("error", () => {});
    this.child.stderr!.on("data", (bytes) => {
      const lines = (this.#rest + bytes).split(/\r?\n/);
      this.#rest = lines.pop()!;
      for (const line of lines) (line.startsWith(">") ? this.told : this.said).push(line);
      this.#wake();
    });
    let left = "";
    this.child.stdout!.on("data", (bytes) => {
      const lines = (left + bytes).split(/\r?\n/);
      left = lines.pop()!;
      for (const line of lines) this.lines.push(line);
      this.#wake();
    });
    this.child.on("close", (code, signal) => {
      this.exit = code ?? signal;
      this.#wake();
    });
  }
  // All at once, and none by halves: with the machine busy, 20 ms can go by in the middle, and they would be two changes, the
  // first one of an empty file. The time measurement writes directly, like most editors.
  save(files: Files): void {
    const places = Object.entries(files).map(([path, text]) => [join(this.folder, path), text] as const);
    for (const [place, text] of places) {
      mkdirSync(dirname(place), { recursive: true });
      if (text !== null) writeFileSync(`${place}.new`, text);
    }
    for (const [place, text] of places) {
      if (text === null) rmSync(place);
      else replace(`${place}.new`, place);
    }
  }
  async until(isDone: () => boolean, what: string, ms = windows ? 30_000 : 10_000): Promise<void> {
    const end = Date.now() + ms;
    while (!isDone()) {
      const left = end - Date.now();
      if (left <= 0) throw new Error(`esperou por ${what}; comando: ${JSON.stringify(this.said)}; programa: ${JSON.stringify(this.told.slice(-5))}; fim: ${this.exit}`);
      await new Promise<void>((done) => {
        const timer = setTimeout(done, left);
        this.#wake = () => { clearTimeout(timer); done(); };
      });
    }
  }
  // What the command says of a change: the first line and those that come right after.
  async answer(): Promise<string> {
    await this.until(() => this.said.length > 0 || this.exit !== null, "o comando");
    await sleep(windows ? 80 : 25);
    return this.said.splice(0).join("\n");
  }
  // Without a line, it only waits for the answer.
  async ask(line: string | null): Promise<string> {
    if (line !== null) this.child.stdin!.write(`${line}\n`);
    await this.until(() => this.told.length > 0 || this.exit !== null, `a resposta de "${line}"`);
    return this.told.shift() ?? `terminou com ${this.exit}${this.exit === 103 ? this.said.join("\n") : ""}`;
  }
  async end(): Promise<void> {
    this.child.stdin!.end();
    if (this.exit === null) await this.until(() => this.exit !== null, "o fim");
  }
}
const running = new Set<Session>();
process.on("exit", () => {
  for (const one of running) one.child.kill("SIGKILL");
  // On Windows, the folder of a process that was just killed may still be in use.
  rmSync(folder, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
});

// ---------------------------------------------------------------- cases

// A step replaces one text by another in a file ("file: before => after"), and the command says something without the time; or
// it asks the program ("? line") and waits for the answer; "! line" does not wait, and "?" waits afterwards.
type Step = [does: string | Files, gives: string | RegExp];
interface Case { name: string; files: Files; steps: Step[]; args?: string[]; exit?: number }

// The program reads a line, and answers with what its functions give.
const loop = (answer: string, before = "", head = "") => `${head}
function next(): string | null {
  try {
    return try readLine();
  } catch (e) {
    switch (e.kind) {
      case "ReadFailed":
        return null;
    }
  }
}
export function main(): void uses io.in, io.err {
${before}  while (true) {
    const line = next();
    if (line === null) {
      return;
    }
    writeError(\`>\${${answer}}\\n\`);
  }
}
`;
const replaced = (count: number, names: string, rest = "") => `replaced ${count} function${count === 1 ? "" : "s"} in N ms${names === "" ? "" : `: ${names}`}${rest}`;
const refused = (why: string) => `types: nothing was replaced: ${why}: start the program again`;

const literals = (body: string): Files => ({ "main.ty": `function f(x: u32, y: u32): u32 {\n  ${body}\n}\n${loop("f(1, 10)")}` });

const cases: Case[] = [
  {
    name: "BOM que o editor põe no início",
    files: { "main.ty": `function f(line: string): string {\n  return \`um \${line}\`;\n}\n${loop("f(line)")}` },
    steps: [
      ["? a", "um a"],
      ["function f => \ufefffunction f", "no function changed"],
      ["um $ => dois $", replaced(1, "f")],
      ["? a", "dois a"],
      ["\ufefffunction f => function f", "no function changed"],
    ],
  },
  {
    name: "corpo, comentário e função que volta",
    files: { "main.ty": `function f(line: string): string {\n  return \`um \${line}\`;\n}\n${loop("f(line)")}` },
    steps: [
      ["? a", "um a"],
      ["um $ => dois $", replaced(1, "f")],
      ["? a", "dois a"],
      ["function f => // uma linha\n\nfunction f", "no function changed"],
      ["return `dois => return   `dois", "no function changed"],
      ["dois $ => um $", replaced(1, "f")],
      ["? a", "um a"],
    ],
  },
  {
    name: "constante usada por duas funções",
    files: { "main.ty": `const N: u32 = 3;\nconst M: readonly u32[] = [4, 9];\nfunction f(): u32 {\n  return N;\n}\nfunction g(): u32 {\n  return M[0] + (N - N);\n}\nfunction h(): u32 {\n  return 7;\n}\n${loop("f()} ${g()} ${h()")}` },
    steps: [
      ["? a", "3 4 7"],
      ["N: u32 = 3 => N: u32 = 30", replaced(2, "f, g")],
      ["? a", "30 4 7"],
      ["[4, 9] => [5, 9]", replaced(1, "g")],
      ["? a", "30 5 7"],
    ],
  },
  {
    name: "função nova, e uma que ninguém chama mais",
    files: { "main.ty": `function f(x: u32): u32 {\n  return x + 1;\n}\nfunction old(x: u32): u32 {\n  return x * 2;\n}\nfunction g(x: u32): u32 {\n  return old(x);\n}\n${loop("f(1)} ${g(5)")}` },
    steps: [
      ["? a", "2 10"],
      ["return x + 1;\n} => return extra(x) + 1;\n}\nfunction extra(x: u32): u32 {\n  return x * 100;\n}", replaced(1, "f", "; added: extra")],
      ["? a", "101 10"],
      ["x * 100 => x * 200", replaced(1, "extra")],
      ["? a", "201 10"],
      ["return old(x) => return x", replaced(1, "g")],
      ["function old(x: u32): u32 {\n  return x * 2;\n} => ", "no function changed"],
      ["? a", "201 5"],
      ["function g => function old(x: u32): u32 {\n  return x * 3;\n}\nfunction g", replaced(1, "old")],
      ["return x; => return old(x);", replaced(1, "g")],
      ["? a", "201 15"],
    ],
  },
  {
    name: "erros não param o programa",
    files: { "main.ty": `function f(x: u32): u32 {\n  return x + 1;\n}\n${loop("f(1)")}` },
    steps: [
      ["? a", "2"],
      ["x + 1 => x + true", /^main\.ty:2:12: T0302 /],
      ["? a", "2"],
      ["x + true => x +", /T0102/],
      ["? a", "2"],
      ["x + => x + 5", replaced(1, "f")],
      ["? a", "6"],
    ],
  },
  {
    name: "assinatura escrita, erros e efeitos achados pelo compilador",
    files: {
      "main.ty": `class Bad extends Error {}\nfunction f(x: u32): u32 {\n  return x + 1;\n}\nfunction t(x: u32): u32 {\n  if (x > 5) {\n    throw new Bad();\n  }\n  return x;\n}\nfunction g(x: u32): u32 {\n  try {\n    return try t(x);\n  } catch (e) {\n    switch (e.kind) {\n      case "Bad":\n        return 99;\n    }\n  }\n}\n${loop("f(1)} ${g(6)")}`,
    },
    steps: [
      ["? a", "2 99"],
      ["f(x: u32): u32 => f(y: u32, x: u32 = 2): u32", /T0/],
      ["f(y: u32, x: u32 = 2): u32 => f(y: u32): u32", /T0201/],
      ["return x + 1 => return y + 1", refused("the signature of `f` changed")],
      ["f(y: u32): u32 => f(x: u32): u32", /T0201/],
      ["return y + 1 => return x + 1", "no function changed"],
      ["return x + 1; => writeError(\"\");\n  return x + 1;", refused("the signature of `f` changed")],
      ["writeError(\"\");\n  return x + 1; => return x + 1;", "no function changed"],
      ["? a", "2 99"],
      ["x > 5 => x > 6", replaced(1, "t")],
      ["? a", "2 6"],
    ],
  },
  {
    name: "tipos",
    files: {
      "main.ty": `const N: usize = 3;\ninterface Box {\n  a: u32;\n}\ntype Kind = "x" | "y";\nfunction f(): usize {\n  let row: [u32; N] = [0, 0, 0];\n  row[0] = 1;\n  return row.length;\n}\nfunction b(): u32 {\n  const box: Box = { a: 4 };\n  return box.a;\n}\nfunction k(): Kind {\n  return "x";\n}\n${loop("f()} ${b()} ${k()")}`,
    },
    steps: [
      ["? a", "3 4 x"],
      ["[0, 0, 0] => [0, 0, 5]", replaced(1, "f")],
      ["  a: u32; =>   a: u32;\n  c?: u32;", refused("the type `Box` changed")],
      ["\n  c?: u32; => ", "no function changed"],
      ["\"x\" | \"y\"; => \"x\" | \"y\" | \"z\";", refused("the type `Kind` changed")],
      ["\"x\" | \"y\" | \"z\"; => \"x\" | \"y\";", "no function changed"],
      ["return \"x\" => return \"y\"", replaced(1, "k")],
      ["? a", "3 4 y"],
    ],
  },
  {
    name: "N de um campo",
    files: { "main.ty": `const N: usize = 3;\nstruct Row {\n  cells: [u32; N];\n}\nfunction f(): usize {\n  const row: Row = { cells: [0, 0, 0] };\n  return row.cells.length;\n}\n${loop("f()")}` },
    steps: [["? a", "3"], [{ "main.ty": `const N: usize = 4;\nstruct Row {\n  cells: [u32; N];\n}\nfunction f(): usize {\n  const row: Row = { cells: [0, 0, 0, 0] };\n  return row.cells.length;\n}\n${loop("f()")}` }, refused("the type `Row` changed")], ["? a", "3"]],
  },
  {
    name: "o que um literal captura, e o que ele guarda",
    files: {
      "main.ty": `function make(x: u32): () => u32 {\n  const y = x * 10;\n  const z = x * 100;\n  return () => y + 1;\n}\n${loop("old()} ${make(2)()} ${f(3)()", "  const old = make(1);\n  const f = make;\n")}`,
    },
    steps: [
      ["? a", "11 21 31"],
      ["y + 1 => y + 2", replaced(1, "make")],
      ["? a", "11 22 32"],
      ["=> y + 2 => => y + z", refused("what a function in `make` captures changed")],
      ["? a", "11 22 32"],
      ["=> y + z => => y + 3", replaced(1, "make")],
      ["? a", "11 23 33"],
    ],
  },
  {
    name: "função guardada pelo nome",
    files: {
      "main.ty": `function load(x: u32): u32 {\n  return x;\n}\nconst TABLE_SIZE: u32 = 1;\nfunction twice(f: (x: u32) => u32): u32 {\n  return f(f(1));\n}\n${loop("f(1)} ${kept[0](2)} ${twice(load)} ${line", "  const f = load;\n  const kept: ((x: u32) => u32)[] = [load];\n")}`,
    },
    steps: [
      ["? a", "1 2 1 a"],
      ["return x; => return x + 5;", replaced(1, "load")],
      ["? a", "6 7 11 a"],
      ["f(f(1)) => f(f(2)) + 1", replaced(1, "twice")],
      ["? a", "6 7 13 a"],
    ],
  },
  {
    name: "a função que está rodando",
    files: { "main.ty": `function f(): u32 {\n  return 1;\n}\n${loop("f()} v1 ${line")}` },
    steps: [
      ["? a", "1 v1 a"],
      ["v1 => v2", `${replaced(1, "main")}\nmain is running: its new code is only used in the next call`],
      ["? a", "1 v1 a"],
      ["return 1 => return 2", replaced(1, "f")],
      ["? a", "2 v1 a"],
    ],
  },
  {
    name: "arquivos que entram e saem, e dois juntos",
    files: {
      "main.ty": `import { f } from "./a.ty";\nimport { g } from "./b.ty";\n${loop("f()} ${g()")}`,
      "a.ty": `export function f(): u32 {\n  return 1;\n}\n`,
      "b.ty": `export function g(): u32 {\n  return 1;\n}\n`,
      "c.ty": `export function h(): u32 {\n  return 1;\n}\n`,
    },
    steps: [
      ["? a", "1 1"],
      [{ "a.ty": "export function f(): u32 {\n  return 2;\n}\n", "b.ty": "export function g(): u32 {\n  return 3;\n}\n" }, replaced(2, "f, g")],
      ["? a", "2 3"],
      ["b.ty: return 3 => return 4", replaced(1, "g")],
      ["? a", "2 4"],
      ["a.ty: export => import { h } from \"./c.ty\";\nexport", refused("`c.ty` joined the program")],
      ["a.ty: import { h } from \"./c.ty\";\nexport => export", "no function changed"],
      [{ "main.ty": loop("line") }, refused("`a.ty` left the program, `b.ty` left the program")],
      ["? a", "2 4"],
      [{ "main.ty": `import { f } from "./a.ty";\nimport { g } from "./b.ty";\n${loop("f()} ${g()")}` }, "no function changed"],
      ["a.ty: return 2 => return 5", replaced(1, "f")],
      ["? a", "5 4"],
    ],
  },
  {
    name: "o lugar de um defeito é o do texto de onde o código veio",
    exit: 101,
    files: {
      "main.ty": `function late(x: u32[], i: usize): u32 {\n  return x[i];\n}\nfunction f(line: string, x: u32[]): u32 {\n  return late(x, line.length);\n}\n${loop("f(line, [1, 2])")}`,
    },
    steps: [
      ["? a", "2"],
      ["function late => // uma\n// duas\n// três\nfunction late", "no function changed"],
      ["return late(x, line.length) => const n = line.length;\n  return late(x, n)", replaced(1, "f")],
      ["? a", "2"],
      ["? abc", "terminou com 101"],
      ["", "defect D0001 index_out_of_bounds at main.ty:2:11\n  index 3, length 2\n  called by f at main.ty:9:10\n  called by main at main.ty:24:20"],
    ],
  },
  {
    name: "biblioteca que o programa não usava",
    files: {
      "main.ty": `import { sleep } from "std/time";\nfunction f(line: string): string {\n  return line;\n}\nfunction g(x: f64): string {\n  return "";\n}\n${loop("f(line)} ${g(2.0)")}`,
    },
    steps: [
      ["? a", "a "],
      [`return line; => const seen = new Map<string, u32>();\n  for (const part of line.split(",")) {\n    seen.set(part, (seen.get(part) ?? 0) + 1);\n  }\n  const names = seen.keys().sort().map((one) => \`\${one}\${seen.get(one) ?? 0}\`);\n  return names.join("/").toUpperCase();`, replaced(1, "f")],
      ["? b,a,b", "A1/B2 "],
      ["return \"\" => return `${Math.sqrt(x).toFixed(3)} ${Math.sin(x)} ${x / 3}`", replaced(1, "g")],
      ["? b", `B1 1.414 ${Math.sin(2)} ${2 / 3}`],
      [".toUpperCase() => .padStart(9, \"-\")", replaced(1, "f")],
      ["? b,b", `-------b2 1.414 ${Math.sin(2)} ${2 / 3}`],
    ],
  },
  {
    name: "genéricas",
    files: {
      "main.ty": `function largest<T extends Ordered>(list: readonly T[], first: T): T {\n  let most: T = first;\n  for (const one of list) {\n    most = one > most ? one : most;\n  }\n  return most;\n}\nfunction f(): u32 {\n  return largest([1, 5, 2], u32(0));\n}\nfunction g(): string {\n  return "";\n}\n${loop("f()} ${g()")}`,
    },
    steps: [
      ["? a", "5 "],
      ["return \"\" => return largest([\"b\", \"c\", \"a\"], \"\")", replaced(1, "g", "; added: largest")],
      ["? a", "5 c"],
      ["one > most => one < most", replaced(1, "largest")],
      ["? a", "0 "],
      ["[1, 5, 2], u32(0) => [7, 5, 6], u32(9)", replaced(1, "f")],
      ["? a", "5 "],
    ],
  },
  {
    name: "função em Assembly",
    files: {
      "main.ty": `raw x64 function add(a: u64 in rcx, b: u64 in rdx): u64 in rax {\n  mov rax, rcx\n  add rax, rdx\n  add rax, 0\n}\nfunction f(x: u64): u64 {\n  return add(x, 2) + add(3, x);\n}\n${loop("f(10)")}`,
    },
    steps: [["? a", "25"], ["add rax, rdx => add rax, rdx\n  add rax, rdx", replaced(1, "add")], ["? a", "37"], ["add(x, 2) => add(x, 1)", replaced(1, "f")], ["? a", "35"]],
  },
  {
    name: "erros novos e tipos novos",
    files: {
      "main.ty": `class A extends Error {}\nfunction low(n: usize): u32 throws A {\n  if (n === 1) {\n    throw new A();\n  }\n  return 1;\n}\nfunction f(line: string): string {\n  try {\n    return \`\${try low(line.length)}\`;\n  } catch (e) {\n    switch (e.kind) {\n      case "A":\n        return "A";\n    }\n  }\n}\n${loop("f(line)")}`,
    },
    steps: [
      ["? a", "A"],
      ["? aa", "1"],
      [`function f(line => class B extends Error {\n  readonly size: usize;\n}\nfunction high(n: usize): u32 {\n  if (n === 2) {\n    throw new B({ size: n });\n  }\n  return try low(n);\n}\nfunction f(line`, replaced(0, "", "; added: high")],
      ["${try low(line.length)}`;\n  } catch (e) {\n    switch (e.kind) { => ${try high(line.length)}`;\n  } catch (e) {\n    switch (e.kind) {\n      case \"B\":\n        return `B ${e.size}`;", replaced(1, "f")],
      ["? aa", "B 2"],
      ["? a", "A"],
      ["return \"A\"; => return \"é A\";", replaced(1, "f")],
      ["? aa", "B 2"],
      ["? a", "é A"],
    ],
  },
  {
    name: "recursão entre funções com erros",
    files: {
      "main.ty": `class A extends Error {}\nfunction even(n: u32): boolean {\n  if (n > 100) {\n    throw new A();\n  }\n  return n === 0 ? true : try odd(n - 1);\n}\nfunction odd(n: u32): boolean {\n  return n === 0 ? false : try even(n - 1);\n}\nfunction f(n: u32): string {\n  try {\n    return \`\${try even(n)}\`;\n  } catch (e) {\n    switch (e.kind) {\n      case "A":\n        return "A";\n    }\n  }\n}\n${loop("f(4)} ${f(5)} ${f(101)")}`,
    },
    steps: [
      ["? a", "true false A"],
      ["n > 100 => n > 200", replaced(1, "even")],
      ["? a", "true false false"],
      ["if (n > 200) {\n    throw new A();\n  }\n => ", /T0503/],
      ["? a", "true false false"],
    ],
  },
  {
    name: "um efeito que só voltaria por uma instância nova",
    files: { "main.ty": `function f(n: u32): u32 {\n  if (n === 0) {\n    return 0;\n  }\n  writeError("");\n  return 1;\n}\nfunction h<T>(x: T, n: u32): u32 {\n  return n === 0 ? 0 : f(n - 1);\n}\nfunction g(): u32 {\n  return h(true, 2);\n}\n${loop("f(2)} ${g()")}` },
    steps: [
      ["? a", "1 1"],
      ["if (n === 0) {\n    return 0;\n  }\n  writeError(\"\");\n  return 1; => return n === 0 ? 0 : h(u8(0), n - 1);", refused("the signature of `f` changed, the signature of `h` changed, the signature of `g` changed")],
      ["? a", "1 1"],
    ],
  },
  {
    name: "literais a mais, a menos e com outra captura",
    files: literals("const one = (): u32 => x + 1;\n  return one() + y;"),
    steps: [
      ["? a", "12"],
      [literals("const one = (): u32 => x + 1;\n  const two = (): u32 => y + 1;\n  return one() + two();"), replaced(1, "f")],
      ["? a", "13"],
      [literals("const two = (): u32 => y + 2;\n  return two();"), replaced(1, "f")],
      ["? a", "12"],
      [literals("const one = (): u32 => x + 2;\n  const two = (): u32 => x + y;\n  return one() + two();"), refused("what a function in `f` captures changed")],
      ["? a", "12"],
    ],
  },
  {
    name: "instância que o texto novo não usa",
    files: { "main.ty": `function id<T>(x: T): T {\n  return x;\n}\nfunction f(): u32 {\n  return id(u32(5));\n}\n${loop("f()} ${id(u32(5))")}` },
    steps: [
      ["? a", "5 5"],
      ["${f()} ${id(u32(5))} => ${f()}", /^replaced 1 function in N ms: main\nmain is running/],
      ["return id(u32(5)); => return 6;", replaced(1, "f")],
      ["return x; => const y = x;\n  return y;", "no function changed"], // main still runs the old text, and so does the instance
      ["? a", "6 5"],
      ["return 6; => return id(u32(7));", replaced(2, "f, id")],
      ["? a", "7 5"],
    ],
  },
  {
    name: "testes no mesmo arquivo",
    files: { "main.ty": `function f(): u32 {\n  return 1;\n}\nfunction id<T>(x: T): T {\n  return x;\n}\ntest("um", () => {\n  if (id(f()) !== 1) {\n    f();\n  }\n});\nfunction g(): u32 {\n  return 2;\n}\n${loop("f()} ${g()")}` },
    steps: [["? a", "1 2"], ["!== 1 => !== 3", "no function changed"], ["return 2 => return id(u32(3))", replaced(1, "g", "; added: id")], ["? a", "1 3"], ["return 1 => return 4", replaced(1, "f")], ["? a", "4 3"]],
  },
  {
    name: "JSON, struct e vetores",
    files: {
      "main.ty": `import { parseJson } from "std/json";\ninterface Item {\n  name: string;\n  sizes: u32[];\n}\nstruct Point {\n  x: f32;\n  y: f32;\n}\nfunction f(line: string): string {\n  return line;\n}\nfunction g(): f32 {\n  const p: Point = { x: 1, y: 2 };\n  return p.x;\n}\n${loop("f(line)} ${g()")}`,
    },
    steps: [
      ["? a", "a 1"],
      [{ "main.ty": `import { parseJson } from "std/json";\ninterface Item {\n  name: string;\n  sizes: u32[];\n}\nstruct Point {\n  x: f32;\n  y: f32;\n}\nfunction f(line: string): string {\n  try {\n    const item = try parseJson<Item>(line);\n    return \`\${item.name} \${item.sizes.length}\`;\n  } catch (e) {\n    switch (e.kind) {\n      case "InvalidJson":\n        return "?";\n    }\n  }\n}\nfunction g(): f32 {\n  const p: Point = { x: 1, y: 2 };\n  return p.y * 2;\n}\n${loop("f(line)} ${g()")}` }, /^replaced 2 functions in N ms: f, g(; added: .*)?$/],
      ['? {"name":"n","sizes":[1,2,3]}', "n 3 4"],
      ["? nada", "? 4"],
    ],
  },
  {
    name: "laço sem chamadas",
    files: {
      "main.ty": `function f(): u32 {\n  return 1;\n}\nfunction spin(): u32 {\n  let x: u32 = 1;\n  for (let i: u64 = 0; i < 1500000000; i++) {\n    x = (x ^ u32(i & 1023)) % 65521 + 1;\n  }\n  return x;\n}\n${loop("f()} ${spin()} ${f()")}`,
    },
    steps: [["! a", ""], ["return 1; => return 2;", replaced(1, "f")], ["?", /^1 \d+ 2$/]],
  },
  {
    name: "o código com que o programa termina",
    exit: 7,
    files: { "main.ty": `export function main(): 0 | 7 uses io.in {\n  const line = readAny();\n  return line === null ? 0 : 7;\n}\nfunction readAny(): string | null {\n  try {\n    return try readLine();\n  } catch (e) {\n    switch (e.kind) {\n      case "ReadFailed":\n        return null;\n    }\n  }\n}\n` },
    steps: [["? a", "terminou com 7"]],
  },
  {
    name: "erro antes de o programa começar",
    exit: 103,
    files: { "main.ty": "export function main(): void {\n  const x: u32 = true;\n}\n" },
    steps: [["", /^main\.ty:2:18: T0302 /]],
  },
  {
    name: "projeto",
    args: [],
    files: { "types.json": '{ "name": "p", "version": "1.0.0", "main": "src/main.ty", "effects": ["io.in", "io.err"] }\n', "src/main.ty": `function f(): u32 {\n  return 1;\n}\n${loop("f()")}` },
    steps: [["? a", "1"], ["src/main.ty: return 1 => return 2", replaced(1, "f")], ["? a", "2"]],
  },
];

async function runCase(one: Case): Promise<void> {
  const files = { ...one.files };
  const session = new Session(one.name, files, one.args);
  running.add(session);
  try {
    for (const [does, gives] of one.steps) {
      let got: string;
      if (does === "?") got = (await session.ask(null)).replace(/^>/, "");
      else if (typeof does === "string" && does.startsWith("? ")) got = (await session.ask(does.slice(2))).replace(/^>/, "");
      else if (typeof does === "string" && does.startsWith("! ")) {
        await sleep(500); // the program has already started
        session.child.stdin!.write(`${does.slice(2)}\n`);
        await sleep(200);
        got = "";
      }
      else {
        let changes: Files = {};
        if (typeof does !== "string") changes = does;
        else if (does !== "") {
          const [, path = "main.ty", text] = /^(?:([\w/]+\.ty): )?([^]*)$/.exec(does)!;
          // The last " => " separates, except when the new text starts with "=>".
          const at = text!.startsWith("=> ") ? text!.indexOf(" => => ") : text!.indexOf(" => ");
          const [from, to] = [text!.slice(0, at), text!.slice(at + 4)];
          if (at < 0 || files[path]!.split(from).length !== 2) throw new Error(`o caso não diz o que mudar: ${does}`);
          changes = { [path]: files[path]!.replace(from, () => to) };
        }
        Object.assign(files, changes);
        if (does !== "" && session.said.length > 0) throw new Error(`o comando disse sozinho: ${session.said.join("\n")}`);
        session.save(changes);
        got = (await session.answer()).replace(/ in \d+ ms/g, " in N ms");
        if (session.told.length > 0) throw new Error(`o programa respondeu antes da hora: ${session.told}`);
      }
      if (typeof gives === "string" ? got !== gives : !gives.test(got)) throw new Error(`${JSON.stringify(does)}\n  esperado: ${gives}\n  obtido:   ${got}`);
    }
    await session.end();
    if (session.exit !== (one.exit ?? 0)) throw new Error(`terminou com ${session.exit}, e não ${one.exit ?? 0}: ${session.said.join("\n")}`);
    passed++;
  } catch (error) {
    fail(one.name, (error as Error).message);
    session.child.kill("SIGKILL");
  }
  running.delete(session);
}

async function inParallel<T>(list: T[], jobs: number, work: (one: T) => Promise<void>): Promise<void> {
  const left = [...list];
  await Promise.all(Array.from({ length: jobs }, async () => {
    while (left.length > 0) await work(left.shift()!);
  }));
}

// ---------------------------------------------------------------- trocas sorteadas

// Each function of the program has its version, the number of the change that last wrote it, and says it when it starts and when
// it ends, through three different strings in the body. What it does in between is drawn again at each change.
const FUNCTIONS = 14;
interface Drawn { version: number; name: string; key: string; body: (version: number) => string; kind: "common" | "generic" | "maker" | "extra"; constant: number }

async function runDrawn(seed: number, count: number): Promise<void> {
  let state = seed * 104_729;
  const below = (n: number) => { // mulberry32
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
  const constants = [0, 0, 0]; // the version that each constant has: it changes all the functions that use it
  const functions: Drawn[] = [];
  let version = 0;
  let extras = 0;

  // The body of a function: it only calls those with a larger number, and goes down one level of d when it calls any.
  const drawBody = (index: number, isGeneric: boolean): string => {
    const lines: string[] = [];
    const call = () => {
      const to = functions.length === 0 ? null : functions[below(functions.length)]!;
      if (to === null || to === functions[index]) return "sum += d;";
      if (to.kind === "generic") return `if (d > 0) {\n    sum += ${to.name}<${["u32", "string", "u8[]"][below(3)]}>(d - 1${""}, null);\n  }`;
      if (to.kind === "maker") return below(2) === 0 ? `if (d > 0) {\n    sum += ${to.name}(d - 1)(1);\n  }` : `if (d > 0) {\n    keep(ref kept, ${to.name}(d - 1));\n  }`;
      return below(3) === 0 ? `if (d > 0) {\n    const other = ${to.name};\n    sum += other(ref kept, d - 1);\n  }` : `if (d > 0) {\n    sum += ${to.name}(ref kept, d - 1);\n  }`;
    };
    for (let i = below(4); i >= 0; i--) {
      const which = below(12);
      lines.push(
        which < 5 && !isGeneric ? call()
          : which === 5 ? `for (let i: u32 = 0; i < ${1 + below(30)}; i++) {\n    sum = sum * 3 % 1009 + i;\n  }`
          : which === 6 ? `const seen${i} = new Map<string, u32>();\n  seen${i}.set(\`k\${sum}\`, ${below(9)});\n  sum += seen${i}.get("k1") ?? ${below(9)};`
          : which === 7 ? `const list${i}: u32[] = [${below(9)}, ${below(9)}, sum % 7];\n  list${i}.sort();\n  sum += list${i}[1];`
          : which === 8 ? `// ${"x".repeat(below(20))}\n${"\n".repeat(below(4))}  sum += ${below(100)};`
          : which === 9 ? `sleep(${below(3)});`
          : which === 10 ? `sum += u32(\`\${f64(sum) / ${2 + below(5)}}\`.length);`
          : `sum = sum % ${1 + below(50)} + ${below(50)};`,
      );
    }
    return lines.join("\n  ");
  };
  const textOf = (one: Drawn): string => one.body(one.version);
  const draw = (index: number, kind: Drawn["kind"], name: string): Pick<Drawn, "body" | "constant"> => {
    const constant = kind === "common" && below(4) === 0 ? below(3) : -1;
    const inside = kind === "maker" ? "" : drawBody(index, kind === "generic");
    const say = (sign: string, v: number) => `write(\`${sign}${name} \${${constant < 0 ? `u32(${v})` : `C${constant}`}}\\n\`);`;
    const start = kind === "generic" ? `function ${name}<T>(d: u32, x: T | null): u32 uses io.out, time.sleep {`
      : kind === "maker" ? `function ${name}(d: u32): (x: u32) => u32 uses io.out {`
      : `function ${name}(ref kept: ((x: u32) => u32 uses io.out)[], d: u32): u32 uses io.out, time.sleep {`;
    return {
      constant,
      body: (v) => kind === "maker"
        ? `${start}\n  ${say("+", v)}\n  const seen = u32(${v});\n  const made = d;\n  ${say("-", v)}\n  return (x) => {\n    write(\`*${name} \${seen} \${u32(${v})}\\n\`);\n    return x + made;\n  };\n}\n`
        : `${start}\n  let sum: u32 = d;\n  ${say("+", v)}\n  sum += ${v};\n  ${inside}\n  ${say("-", v)}\n  return sum % 1000;\n}\n`,
    };
  };
  for (let i = 0; i < FUNCTIONS; i++) {
    const kind = i === 3 ? "generic" : i === 5 || i === 6 ? "maker" : "common";
    functions.push({ version: 0, name: `f${i}`, key: `f${i}`, kind, constant: -1, body: () => "" });
  }
  functions.forEach((one, i) => Object.assign(one, draw(i, one.kind, one.name)));
  const roots = functions.filter((one) => one.kind === "common").slice(0, 4);
  const program = (): Files => {
    const parts = functions.map(textOf);
    return {
      "main.ty": `import { sleep } from "std/time";
const C0: u32 = ${constants[0]};
const C1: u32 = ${constants[1]};
const C2: u32 = ${constants[2]};
${parts.join("\n")}
function keep(ref kept: ((x: u32) => u32 uses io.out)[], f: (x: u32) => u32 uses io.out): void {
  if (kept.length < 40) {
    kept.push(f);
  }
}
export function main(): void uses io.out, time.sleep {
  const kept: ((x: u32) => u32 uses io.out)[] = [];
  while (true) {
${roots.map((one) => `    ${one.name}(ref kept, 3);`).join("\n")}
    for (const one of kept) {
      one(1);
    }
    if (kept.length > 30) {
      kept.splice(0, 20);
    }
    sleep(1);
  }
}
`,
    };
  };
  const name = `sorteio ${seed}`;
  const session = new Session(name, program(), ["main.ty"]);
  running.add(session);
  // What each change replaced: the versions of all the functions, by change.
  const versions: Map<string, number>[] = [];
  const known = () => new Map(functions.map((one) => [one.key, one.constant < 0 ? one.version : constants[one.constant]!]));
  // And the instances of the generic one that the text of each function uses, by change.
  const used: Map<string, string[]>[] = [];
  const instances = () => new Map(functions.map((one) => [one.key, [...textOf(one).matchAll(/\bf3<(.+?)>(?=[(;])/g)].map((all) => all[1]!).filter((type) => type !== "T")]));
  try {
    await session.until(() => session.lines.length > 20, "o programa", windows ? 180_000 : 10_000); // the output comes in blocks, and there sleep(1) takes 16 ms
    versions.push(known());
    used.push(instances());
    for (let i = 0; i < count; i++) {
      version++;
      const changed = new Set<Drawn>();
      const added: string[] = [];
      if (below(5) === 0) {
        const which = below(3);
        constants[which] = version;
        for (const one of functions) if (one.constant === which) changed.add(one);
      }
      for (let n = below(3) + (changed.size === 0 ? 1 : 0); n > 0; n--) {
        const index = below(functions.length);
        const one = functions[index]!;
        Object.assign(one, draw(index, one.kind, one.name), { version });
        changed.add(one);
      }
      if (below(12) === 0 && extras < 60) {
        const fresh: Drawn = { version, name: `g${++extras}`, key: `g${extras}`, kind: "extra", constant: -1, body: () => "" };
        functions.push(fresh);
        Object.assign(fresh, draw(functions.length - 1, "extra", fresh.name));
        added.push(fresh.name);
      }
      // A function that uses a constant says its number, so that has to be new too. That of the function is in a sum: without
      // it, the random draw could repeat the body that it already had.
      session.save(program());
      const said = await session.answer();
      const [, names = ""] = /^replaced \d+ functions? in \d+ ms(?:: ([^;\n]*))?/.exec(said) ?? [];
      // The generic one only counts in the instances that the program has: it may have none, or come to have an old one again.
      const without = (list: string[]) => list.filter((one) => one !== "" && one !== "f3").sort().join();
      const expected = without([...changed].map((one) => one.name));
      if (!said.startsWith("replaced ") && !(said === "no function changed" && expected === "")) throw new Error(`mudança ${version}: ${said}`);
      if (without(names.split(", ")) !== expected) throw new Error(`mudança ${version}: trocou ${names}, e não ${expected}`);
      versions.push(known());
      used.push(instances());
    }
    await sleep(60);
    if (session.exit !== null) throw new Error(`o programa terminou com ${session.exit}: ${session.said.join("\n")}`);
    checkDrawn(session.lines.slice(0, -1), versions, used);
    passed++;
    drawn.changes += count;
  } catch (error) {
    fail(name, (error as Error).message);
  }
  session.child.kill("SIGKILL");
  running.delete(session);
}

const drawn = { changes: 0, calls: 0, crossed: 0, old: 0, left: 0 };

// What the program wrote, in order: "+f v" when a call starts, "-f v" when it ends, "*f a b" when a literal
// stored by f runs.
function checkDrawn(lines: string[], versions: Map<string, number>[], used: Map<string, string[]>[]): void {
  let now = 0; // the newest change that some call has already shown
  const open: [name: string, version: number, since: number][] = [];
  for (const [i, line] of lines.entries()) {
    const [, sign, name, first, second] = /^([+*-])(\w+) (\d+)(?: (\d+))?$/.exec(line) ?? [];
    if (sign === undefined) throw new Error(`linha ${i}: ${line}`);
    const version = Number(first);
    if (sign === "*") {
      if (first !== second) throw new Error(`linha ${i}: o literal misturou textos: ${line}`);
      drawn.old += versions[now]!.get(name!) === version ? 0 : 1;
      continue;
    }
    if (sign === "-") {
      const last = open.pop();
      if (last === undefined || last[0] !== name || last[1] !== version) throw new Error(`linha ${i}: ${line} termina a chamada ${last}`);
      drawn.crossed += last[2] === now ? 0 : 1;
      continue;
    }
    drawn.calls++;
    // The call has to be of the current text, or of a change that nobody had seen yet.
    if (versions[now]!.get(name!) !== version) {
      let next = versions.findIndex((all, at) => at > now && all.get(name!) === version);
      // An instance that the new text does not use stays as it was (types-4.md), and whoever was running the old text still calls it.
      const caller = open.at(-1);
      if (next < 0 && name === "f3" && caller !== undefined) {
        const last = (type: string, at: number) => used.findLastIndex((all, one) => one <= at && [...all.values()].some((types) => types.includes(type)));
        const isLeft = (type: string, at: number) => { const one = last(type, at); return one >= 0 && one < at && versions[one]!.get(name) === version; };
        next = versions.findIndex((_, at) => at >= now && used[caller[2]]!.get(caller[0])!.some((type) => isLeft(type, at)));
        if (next >= 0) drawn.left++;
      }
      if (next < 0) throw new Error(`linha ${i}: ${line} não é o texto da mudança ${now}, em que ${name} tem ${versions[now]!.get(name!)}`);
      now = next;
    }
    open.push([name!, version, now]);
  }
}

const isWanted = (name: string) => name.includes(options.only);
await inParallel(cases.filter((one) => isWanted(one.name)), Number(options.jobs), runCase);
const total = Number(options.count);
const each = Math.min(total, 125); // changes of each program
const seeds = Array.from({ length: Math.ceil(total / each) }, (_, i) => Number(options.seed) * 1000 + i);
if (isWanted("sorteio")) {
  await inParallel(seeds, Number(options.jobs), (seed) => runDrawn(seed, each));
  console.log(`${drawn.changes} mudanças sorteadas, ${drawn.calls} chamadas, ${drawn.crossed} atravessadas por uma mudança, ${drawn.old} usos de um literal antigo, ${drawn.left} de uma instância que o texto novo não usa`);
  if (failed === 0 && (drawn.crossed === 0 || drawn.old === 0)) fail("sorteio", "nenhuma chamada foi atravessada, ou nenhum literal ficou antigo");
}
// ---------------------------------------------------------------- the memory

// After three swaps, the program has four pieces of code, each with its constants. Nobody can write
// through any of these views, nor through the file it came from.
async function runViews(): Promise<void> {
  const name = "vistas da memória";
  const probe = options.probe === undefined ? join(folder, `probe${exe}`) : resolve(options.probe);
  if (options.probe === undefined) execFileSync(windows ? "x86_64-w64-mingw32-gcc" : "clang", ["-O1", "-w", "-o", probe, join(import.meta.dirname, "watch.c")], { stdio: "inherit" });
  const start = wine === null ? [probe] : [...wine.prefix, wine.loader, probe];
  const text = (n: number) => `function f(): u32 {\n  return ${n};\n}\n${loop("f()")}`;
  const look = async (chosen: string[]): Promise<{ lines: string[]; session: Session }> => {
    const session = new Session(name, { "main.ty": text(0) });
    running.add(session);
    await session.ask("a");
    for (let i = 1; i <= 3; i++) {
      session.save({ "main.ty": text(i) });
      const said = await session.answer();
      if (!said.startsWith("replaced 1 function ")) throw new Error(said);
    }
    const [command, ...args] = windows ? [...start, ...chosen] : [probe, String(programOf(session))];
    const { stdout } = spawnSync(command!, args, { encoding: "utf8", timeout: 30_000 });
    return { lines: stdout.split(/\r?\n/).filter(Boolean), session };
  };
  const stop = (session: Session) => {
    session.child.kill("SIGKILL");
    running.delete(session);
  };
  try {
    // A program ended by force, as in the other cases, leaves files in the temporary directory.
    const left = new Set(!windows ? [] : spawnSync(start[0]!, [...start.slice(1), "arquivos"], { encoding: "utf8", timeout: 30_000 }).stdout.split(/\r?\n/).map((line) => line.split(" ")[1]));
    const { lines, session } = await look([]);
    const all = lines.join("\n");
    const views = lines.filter((line) => line.startsWith("view "));
    const files = lines.filter((line) => line.startsWith("file ") && !left.has(line.split(" ")[1]));
    if (lines.some((line) => line.startsWith("both "))) throw new Error(`código que pode ser escrito, ou que veio de outro lugar:\n${all}`);
    if (views.filter((line) => / x /.test(line)).length !== 4) throw new Error(`não são quatro pedaços de código:\n${all}`);
    // The image that is running does not even open. The other Linux files open, but are sealed.
    if (files.length < 3 || files.some((line) => / escreveu/.test(line)) || files.filter((line) => / recusou/.test(line)).length < 3) throw new Error(`o arquivo:\n${all}`);
    if (!windows) {
      if (views.some((line) => !line.endsWith(" recusou"))) throw new Error(`a memória:\n${all}`);
      const own = readFileSync(`/proc/${session.child.pid}/maps`, "utf8") + readdirSync(`/proc/${session.child.pid}/fd`).map((one) => {
        try { return readlinkSync(`/proc/${session.child.pid}/fd/${one}`); } catch { return ""; }
      }).join("\n");
      if (own.includes("memfd:")) throw new Error("o comando ainda tem o código do programa");
    }
    if (await session.ask("a") !== ">3") throw new Error("o programa mudou");
    stop(session);
    for (let i = 0; windows && i < views.length; i++) { // the write that is refused ends the program
      const again = await look([String(i)]);
      if (!again.lines.at(-1)!.startsWith("recusou")) throw new Error(`a vista ${i}:\n${again.lines.join("\n")}`);
      stop(again.session);
    }
    passed++;
    console.log(`${views.length} vistas do código e das constantes, nenhuma aceita escrita`);
  } catch (error) {
    fail(name, (error as Error).message);
  }
}

// The process that the command started.
const programOf = (session: Session): number =>
  Number(readFileSync(`/proc/${session.child.pid}/task/${session.child.pid}/children`, "utf8").trim().split(" ")[0]);

// ---------------------------------------------------------------- the time

// A project of a hundred thousand lines: from saving the file to the program using the new text, in a hundred changes.
async function runSpeed(): Promise<void> {
  const name = "tempo";
  const place = join(folder, name);
  writeLarge(place);
  const main = join(place, "main.ty");
  const text = readFileSync(main, "utf8");
  const calls = [...text.matchAll(/print\(try (run\d+)\(\)\);/g)].map(([, one]) => one!);
  writeFileSync(main, text.replace('import { Missing }', 'import { sleep } from "std/time";\nimport { Missing }').replace("uses io.out {", "uses io.err, time.sleep {")
    .replace(/  try \{\n[^]*?\n  \} catch/, `  try {\n    while (true) {\n      let sum: u64 = 0;\n${calls.map((one) => `      sum += u64(try ${one}());\n`).join("")}      writeError(\`>\${sum}\\n\`);\n      sleep(1);\n    }\n  } catch`));
  const session = new Session(name, {});
  running.add(session);
  const times: number[] = [];
  try {
    await session.until(() => session.told.length > 0, "o programa");
    for (let i = 0; i < 100; i++) {
      const path = `part${(i * 37) % calls.length}.ty`;
      const old = readFileSync(join(place, path), "utf8");
      const found = [...old.matchAll(/shape\.height \+ (\d+);/g)];
      const one = found[(i * 7) % found.length]!;
      const next = `${old.slice(0, one.index)}shape.height + ${Number(one[1]) + 100 + i};${old.slice(one.index + one[0].length)}`;
      const before = session.told.at(-1);
      const start = performance.now();
      writeFileSync(join(session.folder, path), next);
      await session.until(() => session.told.at(-1) !== before, "a função nova");
      times.push(performance.now() - start);
      await session.until(() => session.said.length > 0, "o comando");
      const said = session.said.splice(0).join("\n");
      if (!/^replaced 1 function in \d+ ms: area\d+$/.test(said)) throw new Error(said);
      session.told.splice(0, session.told.length - 1);
    }
    times.sort((a, b) => a - b);
    const median = (times[49]! + times[50]!) / 2;
    console.log(`cem mil linhas: ${median.toFixed(1)} ms na mediana de 100 mudanças, e ${times[94]!.toFixed(1)} ms em 95 delas`);
    if (!windows && median > 100) throw new Error(`${median.toFixed(1)} ms, e o critério é 100`);
    passed++;
  } catch (error) {
    fail(name, (error as Error).message);
  }
  session.child.kill("SIGKILL");
  running.delete(session);
}

// ---------------------------------------------------------------- what has none of this, and the end

async function runRest(): Promise<void> {
  const name = "sem --watch, e o fim do comando";
  const text = `function f(): u32 {\n  return 1;\n}\n${loop("f()")}`;
  const session = new Session(name, { "main.ty": text });
  running.add(session);
  try {
    const start = wine === null ? [compiler] : [...wine.prefix, wine.loader, compiler];
    const use = (...args: string[]) => spawnSync(start[0]!, [...start.slice(1), ...args], { cwd: session.folder, encoding: "latin1", timeout: 60_000 });
    // An instruction of the swap runtime: the clone numbers on Linux, and those of whoever opens the code on Windows.
    const note = !windows ? "\xbf\x00\x0f\x05\x00" : "\xba\x00\x00\x00\xa0";
    if (!readFileSync(compiler, "latin1").includes(note)) throw new Error("o runtime mudou");
    if (use("build", "main.ty", "-o", `plain${exe}`).status !== 0) throw new Error("types build falhou");
    if (readFileSync(join(session.folder, `plain${exe}`), "latin1").includes(note)) throw new Error("types build deixou a troca no programa");
    for (const args of [["build", "main.ty", "-o", `plain${exe}`, "--watch"], ["check", "main.ty", "--watch"]]) {
      if (use(...args).status !== 2) throw new Error(`${args.join(" ")} não é um erro de uso`);
    }
    if (await session.ask("a") !== ">1") throw new Error("o programa não respondeu");
    if (!windows) { // the program does not stay alone
      const id = programOf(session);
      session.child.kill("SIGKILL");
      await session.until(() => session.exit !== null, "o fim do comando");
      await sleep(200);
      if (existsSync(`/proc/${id}`) && !/^State:\s+Z/m.test(readFileSync(`/proc/${id}/status`, "utf8"))) throw new Error("o programa continuou sem o comando");
    }
    passed++;
  } catch (error) {
    fail(name, (error as Error).message);
  }
  session.child.kill("SIGKILL");
  running.delete(session);
}

// With little room for the new code, its end arrives fast: the swap is refused whole, and the program goes on with the code
// that it already had, also after another attempt.
async function runFull(): Promise<void> {
  const name = "espaço";
  const text = (n: number) => `function f(): u32 {\n  return ${n};\n}\nfunction g(): u32 {\n  return ${n + 5};\n}\n${loop("f()} ${g()")}`;
  const session = new Session(name, { "main.ty": text(0) }, ["main.ty", "--internal-small"]);
  running.add(session);
  try {
    let last = 0, refusals = 0;
    for (let n = 1; refusals < 3; n++) {
      if (n > 400) throw new Error("o espaço não acabou");
      if (await session.ask("a") !== `>${last} ${last + 5}`) throw new Error(`antes da mudança ${n}, o programa não usa a ${last}`);
      session.save({ "main.ty": text(n) });
      const said = (await session.answer()).replace(/in \d+ ms/, "in N ms");
      if (said === refused("the program has no room for the new code")) refusals++;
      else if (said === replaced(2, "f, g") && refusals === 0) last = n;
      else throw new Error(`mudança ${n}: ${said}`);
    }
    if (last === 0) throw new Error("nenhuma mudança coube");
    if (await session.ask("a") !== `>${last} ${last + 5}`) throw new Error("depois da recusa, o programa mudou");
    session.save({ "main.ty": `${text(9)}+` }); // and the command goes on too
    if (!(await session.answer()).includes("T0")) throw new Error("depois da recusa, um erro não foi mostrado");
    await session.end();
    if (session.exit !== 0) throw new Error(`fim ${session.exit}`);
    passed++;
    console.log(`o espaço acabou depois de ${last} mudanças`);
  } catch (error) {
    fail(name, (error as Error).message);
  }
  session.child.kill("SIGKILL");
  running.delete(session);
}

// The same with the list of the calls in progress, which has a place for each function that the program has ever had.
async function runMany(): Promise<void> {
  const name = "muitas funções";
  const text = (n: number) => `${Array.from({ length: 4 }, (_, i) => `function new${n}x${i}(): u32 {\n  return ${n};\n}\n`).join("")}function f(): u32 {\n  return new${n}x0() + new${n}x1() + new${n}x2() + new${n}x3();\n}\n${loop("f()")}`;
  const session = new Session(name, { "main.ty": text(0) }, ["main.ty", "--internal-small"]);
  running.add(session);
  try {
    if (await session.ask("a") !== ">0") throw new Error("o programa não respondeu"); // before that, a change would be just the first text
    let last = 0;
    for (let n = 1; ; n++) {
      if (n > 10) throw new Error("a lista não acabou");
      session.save({ "main.ty": text(n) });
      const said = await session.answer();
      if (said === refused("the program has no room for the new code")) break;
      if (!said.startsWith("replaced 1 function in ")) throw new Error(`mudança ${n}: ${said}`);
      last = n;
      if (await session.ask("a") !== `>${n * 4}`) throw new Error(`o programa não usa a mudança ${n}`);
    }
    if (last === 0) throw new Error("nenhuma mudança coube");
    if (await session.ask("a") !== `>${last * 4}`) throw new Error("depois da recusa, o programa mudou");
    session.save({ "main.ty": text(last).replace("return new", "return 1 + new") });
    if (!(await session.answer()).startsWith("replaced 1 function in ")) throw new Error("depois da recusa, uma mudança que cabe não entrou");
    if (await session.ask("a") !== `>${last * 4 + 1}`) throw new Error("a mudança que cabe não corre");
    passed++;
  } catch (error) {
    fail(name, (error as Error).message);
  }
  session.child.kill("SIGKILL");
  running.delete(session);
}

// A file saved while the command still reads the others, before the program starts: the program gets the new text.
async function runEarly(): Promise<void> {
  const name = "salvo durante a leitura";
  const files: Files = {};
  const count = 300;
  for (let i = 0; i < count; i++) files[`p${i}.ty`] = `export function p${i}(): u32 {\n  return 0;\n}\n`;
  files["main.ty"] = `${Array.from({ length: count }, (_, i) => `import { p${i} } from "./p${i}.ty";\n`).join("")}${loop(Array.from({ length: count }, (_, i) => `p${i}()`).join(" + "))}`;
  try {
    for (let i = 0; i < 24; i++) {
      const session = new Session(name, files);
      running.add(session);
      await sleep(i * (windows ? 25 : 1));
      session.save({ "p0.ty": "export function p0(): u32 {\n  return 1;\n}\n" });
      const end = Date.now() + 5000;
      let got = "";
      while (got !== ">1") {
        if (Date.now() > end) throw new Error(`salvo depois de ${i} esperas, o programa ainda diz ${got}`);
        got = await session.ask("a");
        await sleep(20);
      }
      session.child.kill("SIGKILL");
      running.delete(session);
    }
    passed++;
  } catch (error) {
    fail(name, (error as Error).message);
  }
}

// While nothing changes, the command does not open the files: replacing one by another, calmly, is never refused. Only real
// Windows refuses. Before the fix, it was 6 in 80.
async function runReplaced(): Promise<void> {
  const name = "salvo por troca de arquivo";
  const text = (n: number) => `function f(): u32 {\n  return ${n};\n}\n${loop("f()")}`;
  const session = new Session(name, { "main.ty": text(0) });
  running.add(session);
  const main = join(session.folder, "main.ty");
  try {
    if (await session.ask("a") !== ">0") throw new Error("o programa não respondeu");
    for (let n = 1; n <= 100; n++) {
      await sleep(200);
      writeFileSync(`${main}.new`, text(n));
      // The system's sleep wakes up with the command's: without this wait, the swap would always fall at the same point of its round.
      for (const end = performance.now() + n * 7 % 20; performance.now() < end;);
      renameSync(`${main}.new`, main);
      const said = await session.answer();
      if (!said.startsWith("replaced 1 function in ")) throw new Error(`mudança ${n}: ${said}`);
    }
    if (await session.ask("a") !== ">100") throw new Error("o programa não usa a última");
    passed++;
  } catch (error) {
    fail(name, (error as Error).message);
  }
  session.child.kill("SIGKILL");
  running.delete(session);
}

if (isWanted("espaço")) await runFull();
if (windows && wine === null && isWanted("troca de arquivo")) await runReplaced();
if (isWanted("muitas")) await runMany();
if (isWanted("salvo")) await runEarly();
if (isWanted("fim")) await runRest();
if (isWanted("vistas")) await runViews();
if (options.speed) await runSpeed();
console.log(`${passed} de ${passed + failed} casos da troca${retries === 0 ? "" : `; ${retries} gravações tentadas de novo`}`);
process.exit(failed === 0 ? 0 : 1);
