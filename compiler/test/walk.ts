// What the debuggers of the systems read in a program (types-4.md, section 10): the name and the size of each function, how
// to go back through the stack from any instruction, and the addresses that Windows changes when it puts the program elsewhere.
// Each program is run one instruction at a time, in gdb (walk.py) and on Windows, with RtlVirtualUnwind (walk.c).
// Usage: node compiler/test/walk.ts [--seed N] [--count N] [--limit N] [--work DIR]
//      node compiler/test/walk.ts --walker FILE, on a real Windows, with walk.c already compiled: there is no gdb there, and ten
//      copies of a program must also land at different addresses
//      node compiler/test/walk.ts --save DIR, which leaves there the programs for Windows, to run elsewhere
import { type ChildProcess, spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { startWine } from "../../tools/lib/wine.ts";
import { type Symbol, Pe, elfSections, elfSymbols, frameEntries } from "./image.ts";
import { compiler, root, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "24" }, limit: { type: "string", default: "4000" }, save: { type: "string" }, walker: { type: "string" }, work: { type: "string" } },
});
const folder = workFolder("walk");
let checks = 0;
let failures = 0;
function expect(name: string, actual: unknown, wanted: unknown) {
  checks++;
  const [a, b] = [JSON.stringify(actual), JSON.stringify(wanted)];
  if (a === b) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${b?.slice(0, 1500)}\n  obtido:   ${a?.slice(0, 1500)}`);
}

// ---------------------------------------------------------------- the programs
// Those of tests/programs, the random ones of called.ts and some with what they lack: large frames, including one that goes
// past a byte in the prologue size, functions that answer before having a frame and runtime parts that call the system.
const main = (uses: string, body: string) => `export function main(): void uses ${uses} { ${body} }\n`;
const own: Record<string, string> = {
  quadros: [100, 130, 4000, 4088, 4096, 4104, 8192, 20000].map((size, i) =>
    `function f${i}(x: u32): u32 { let big: [u8; ${size}] = new Array<u8>(${size}).fill(1); big[3] = u8(x); return ${i === 0 ? "x" : `f${i - 1}(x + 1)`} + u32(big[3]); }`).join("\n") + `
function wide(x: u32): u32 { let sum: u32 = x; ${Array.from({ length: 9 }, (_, i) => `let a${i}: [u8; 60000] = new Array<u8>(60000).fill(1); a${i}[x] = 2; sum += u32(a${i}[3]);`).join(" ")} sum += f7(sum); return sum; }
${main("io.out", "print(wide(1));")}`,
  registradores: `function f(a: f64, b: f64, n: u32, s: string): f64 { if (n === 0) { return a; } let c: f64 = a * b; let d: f64 = a + b; let e: f64 = a - b; let i: u32 = n - 1; let j: u32 = n + 2; let k: u32 = n * 3; let l: u32 = i + j;
  for (let o: u32 = 0; o < 2; o++) { c += d * e; d += e; e += f64(i + j + k + l); i += 1; j += k; k += l; l += o + u32(s.length); } const g = f(c, d, n - 1, s); return g + c + d + e + f64(i + j + k + l); }\n${main("io.out", 'print(f(1.5, 2.5, 3, "abc"));')}`,
  copia: `interface Node { value: u32; next: Node | null; names: string[]; }\n${main("io.out", 'let list: Node | null = null; for (let i: u32 = 0; i < 40; i++) { list = { value: i, next: list, names: [`${i}`, "b"] }; } const other = copy list; print(other!.names[0]);')}`,
  arquivos: `import { readText, writeText } from "std/fs"; ${main("fs.read, fs.write, io.out", 'try { try writeText("texto.txt", "a\\nb\\n"); print(try readText("texto.txt")); print(try readText("nada")); } catch (e) { switch (e.kind) { case "FileFailed": print(e.reason); break; } }')}`,
  valores: `import { now, sleep } from "std/time";\n${main("io.out, time.read, time.sleep", 'const m = new Map<string, f64>(); for (let i: u32 = 0; i < 30; i++) { m.set(`${i * 7919}`, f64(i) / 3); } const k = m.keys(); k.sort((a, b) => compare(b, a)); print(k.map((x) => x.padStart(6, "0")).join(",")); print(parse<f64>("1.25e3") ?? 0); sleep(1); print(now() > 0);')}`,
  manual: main("io.out", 'try { const a = try alloc<u8>(5000); a.fill(7); const b = try alloc<u8>(70000); b.set(a, 9); print(b[10]); } catch (e) { switch (e.kind) { case "OutOfMemory": print(e.kind); break; } }'),
};
interface Program { name: string; source: string; input: string }
const programs: Program[] = [];
const empty = join(folder, "vazio");
writeFileSync(empty, "3 4 +\nabc 12\n[1, 2]\n");
for (const [name, source] of Object.entries(own)) {
  const file = join(folder, `${name}.ty`);
  writeFileSync(file, source);
  programs.push({ name, source: file, input: empty });
}
for (const name of readdirSync(join(root, "tests/programs"))) programs.push({ name, source: join(root, "tests/programs", name, "main.ty"), input: empty });
const drawn = join(folder, "sorteados");
mkdirSync(drawn);
const made = run(["node", join(import.meta.dirname, "called.ts"), "--seed", options.seed, "--count", options.count, "--save", drawn]);
expect("sortear", [made.exit, made.stderr], [0, ""]);
for (let i = 0; i < Number(options.count); i++) programs.push({ name: `sorteado ${i}`, source: join(drawn, `case${i}.ty`), input: empty });

// ---------------------------------------------------------------- what is in the file
// The functions in sequence: between them there are only int3 and the runtime parts that the program lacks.
function checkSymbols(name: string, code: Buffer, symbols: Symbol[], source: string): Symbol[] {
  let end = 0;
  const wrong: string[] = [];
  for (const one of symbols) {
    if (one.address < end || one.size <= 0 || one.name === "" || code.subarray(end, one.address).some((byte) => byte !== 0xcc && byte !== 0x90 && byte !== 0)) wrong.push(`${one.name} ${one.address} ${one.size} depois de ${end}`);
    end = one.address + one.size;
  }
  expect(`${name}: funções seguidas até o fim do código`, [wrong, end], [[], code.length]);
  const names = new Set(symbols.map((one) => one.name));
  const written = [...source.matchAll(/^(?:export )?function (\w+)(?!.*\bT\b)/gm)].map((match) => match[1]!);
  const placed = written.filter((one) => names.has(one)); // one that nobody calls is in the file too
  expect(`${name}: as funções escritas têm nome`, placed, written);
  return symbols;
}
// On Windows the file does not say where a routine of the runtime ends, so a missing one would look like a part of the one before
// it. The listing of nasm, which build.sh leaves, says which ones there are: of each part, a program has all or none.
const listing = join(root, "build/seed/runtime.lst");
const parts: string[][] = []; // of each part, the names of each place
if (existsSync(listing)) {
  let isText = false;
  let isNew = true;
  for (const line of readFileSync(listing, "latin1").split("\n")) {
    const source = line.slice(40).trim();
    const section = /^\[section (\.\w+)/.exec(source);
    if (section !== null) isText = section[1] === ".text";
    if (!isText) continue;
    const label = /^([a-z]\w*):/i.exec(source)?.[1];
    if (label === undefined) {
      if (/^ *\d+ [0-9A-F]{8} /.test(line)) isNew = true;
    } else if (label.startsWith("part_")) {
      parts.push([]);
      isNew = true;
    } else if (parts.length > 0) {
      if (isNew) parts.at(-1)!.push(label);
      else parts.at(-1)!.push(`${parts.at(-1)!.pop()} ${label}`);
      isNew = false;
    }
  }
  expect("partes na listagem do nasm", parts.length, 19);
}
function checkRoutines(name: string, symbols: Symbol[]) {
  const named = new Set(symbols.map((one) => one.name));
  for (const part of parts) {
    const missing = part.filter((one) => !one.split(" ").some((label) => named.has(`runtime.${label}`)));
    expect(`${name}, Windows: rotinas sem nome`, missing.length === part.length ? [] : missing, []);
  }
}
// The place of the first function of the program and those of the routines that end the process.
interface Places { first: number; ends: string }
function placesOf(symbols: Symbol[], text: number): Places {
  const enders = ["quit", "output_failed", "defect", "no_random", "exhausted", "misuse"].map((one) => `runtime.${one}`);
  return {
    first: text + symbols.find((one) => !one.name.startsWith("runtime."))!.address,
    ends: symbols.filter((one) => enders.includes(one.name)).map((one) => text + one.address).join(","),
  };
}

function checkMoved(name: string, bytes: Buffer, pe: Pe) {
  const [start, size] = pe.directory(5);
  const listed: number[] = [];
  for (let at = start; at < start + size;) {
    const [page, length] = [bytes.readUInt32LE(pe.at(at)), bytes.readUInt32LE(pe.at(at + 4))];
    expect(`${name}: bloco de endereços`, [page % 4096, length % 4, length >= 12], [0, 0, true]);
    for (let i = 8; i < length; i += 2) {
      const entry = bytes.readUInt16LE(pe.at(at + i));
      if (entry !== 0) { expect(`${name}: tipo`, entry >> 12, 10); listed.push(page + entry % 4096); }
    }
    at += length;
  }
  // No other place of the file has an address of the program.
  const [low, high] = [0x140000000n, 0x140000000n + BigInt(pe.option(56))];
  const found: number[] = [];
  for (const section of pe.sections) {
    const end = Math.min(section.size, section.stored);
    for (let i = 0; i + 8 <= end; i++) {
      if (bytes.readUInt32LE(section.offset + i + 4) !== 1) continue;
      const value = bytes.readBigUInt64LE(section.offset + i);
      if (value >= low && value < high) found.push(section.address + i);
    }
  }
  // The source places of runtime/calls.inc are arbitrary numbers: line 640, column 10, is 0x14000000a.
  const text = pe.sections.find((one) => one.name === ".text")!.address;
  const list = text + bytes.readUInt32LE(pe.at(pe.sections.find((one) => one.name === ".idata")!.address + 0xc40));
  const [count, lines] = [bytes.readUInt32LE(pe.at(list)), bytes.readUInt32LE(pe.at(list + 4))];
  const places = new Set(Array.from({ length: count }, (_, i) => list + 16 + i * 24));
  if (lines !== 0) for (let at = text + lines + 8; at + 8 <= list; at += 16) places.add(at);
  const missing = found.filter((at) => !listed.includes(at) && !places.has(at) && (pe.sectionAt(at).name === ".rdata" ? at % 8 === 0 : pe.sectionAt(at).name === ".text"));
  expect(`${name}: endereços que mudam`, [missing, listed.filter((at) => !found.includes(at))], [[], []]);
}

// ---------------------------------------------------------------- walking through the programs
const native = process.platform === "win32";
if (native && options.walker === undefined) throw new Error("falta --walker: o walk.c já compilado");
const wine = native ? null : startWine();
const walker = options.walker === undefined ? join(folder, "walk.exe") : resolve(options.walker);
if (options.walker === undefined) {
  const c = run(["x86_64-w64-mingw32-gcc", "-O1", "-Wall", "-Werror", "-o", walker, join(import.meta.dirname, "walk.c")]);
  expect("compilar walk.c", [c.exit, c.stderr], [0, ""]);
}

function walk(command: string[], input: string): Promise<string> {
  return new Promise((done) => {
    const child = spawn(command[0]!, command.slice(1), { cwd: folder, stdio: [openSync(input, "r"), "pipe", "pipe"], timeout: 120_000, killSignal: "SIGKILL" });
    let output = "";
    child.stdout!.on("data", (data) => (output += data));
    child.on("close", (code, signal) => done(signal === null ? output.replaceAll("\r", "") : `${output}${signal}`));
  });
}
const total = { gdb: [0, 0, 0], windows: [0, 0, 0] };
async function follow(name: string, system: "gdb" | "windows", file: string, at: Places, input: string, isRight = true) {
  const command = system === "gdb"
    ? ["gdb", "-q", "-batch", "-ex", `set $entrada="${input}"`, "-ex", `set $limite=${options.limit}`, "-ex", `set $programa=${at.first}`, "-ex", `set $fins="${at.ends}"`, "-x", join(import.meta.dirname, "walk.py"), file]
    : [...(wine === null ? [] : [...wine.prefix, wine.loader]), walker, file, options.limit, String(at.first), at.ends];
  const output = await walk(command, input);
  const counts = /(\d+) instruções, (\d+) lugares, (\d+) voltas, (\d+) erros/.exec(output);
  const wrong = output.split("\n").filter((line) => / em [0-9a-f]+, nível/.test(line));
  if (!isRight) return expect(`${name}, ${system}: um quadro errado é notado`, wrong.length > 0, true);
  expect(`${name}, ${system}: o caminho de volta`, [wrong, counts !== null && Number(counts[1]) > 50], [[], true]);
  if (counts === null) console.log(output.slice(-500));
  else for (let i = 0; i < 3; i++) total[system][i]! += Number(counts[i + 1]);
}

const jobs: (() => Promise<void>)[] = [];
for (const [i, { name, source, input }] of programs.entries()) {
  jobs.push(async () => {
    const [linux, windows] = [join(folder, `p${i}`), join(folder, `p${i}.exe`)];
    for (const [target, output] of [["linux-x64", linux], ["windows-x64", windows]] as const) {
      const built = run([compiler, "build", source, "-o", output, "--target", target]);
      expect(`${name}, ${target}: compilar`, [built.exit, built.stderr], [0, ""]);
      if (built.exit !== 0) return;
    }
    const text = readFileSync(source, "utf8");
    const elf = readFileSync(linux);
    const code = elfSections(elf).find((one) => one.name === ".text")!;
    const first = placesOf(checkSymbols(`${name}, Linux`, elf.subarray(code.offset, code.offset + code.size), elfSymbols(elf), text), code.address);
    const bytes = readFileSync(windows);
    const pe = new Pe(bytes);
    const place = pe.sections.find((one) => one.name === ".text")!;
    const firstPe = placesOf(checkSymbols(`${name}, Windows`, bytes.subarray(place.offset, place.offset + place.size), pe.symbols(), text), place.address);
    checkRoutines(name, pe.symbols());
    const entries = frameEntries(pe);
    expect(`${name}: .pdata em ordem`, entries.filter((one, k) => one.start >= one.end || (k > 0 && one.start < entries[k - 1]!.end)), []);
    checkMoved(name, bytes, pe);
    if (options.save !== undefined) {
      copyFileSync(windows, join(options.save, `p${i}.exe`));
      writeFileSync(join(options.save, `p${i}.txt`), `${firstPe.first} ${firstPe.ends}\n`);
      return;
    }
    if (!native) await follow(name, "gdb", linux, first, input);
    await follow(name, "windows", windows, firstPe, input);
    if (name !== "registradores") return;
    // The test notices a wrong frame: on each system, that of the first function is made 8 bytes larger.
    const frames = elfSections(elf).find((one) => one.name === ".eh_frame")!;
    const place32 = Buffer.alloc(4);
    place32.writeUInt32LE(first.first);
    const bad = Buffer.from(elf);
    bad[bad.indexOf(0x0e, bad.indexOf(place32, frames.offset) + 9) + 1]! += 8; // DW_CFA_def_cfa_offset
    writeFileSync(linux, bad);
    if (!native) await follow(name, "gdb", linux, first, input, false);
    const info = pe.at(entries.find((one) => one.start === firstPe.first)!.info);
    const last = info + 4 + (bytes[info + 2]! - 1) * 2; // UWOP_ALLOC_SMALL, or the size of a UWOP_ALLOC_LARGE
    bytes[last + (bytes[last + 1]! % 16 === 2 ? 1 : 0)]! += bytes[last + 1]! % 16 === 2 ? 0x10 : 1;
    writeFileSync(windows, bytes);
    await follow(name, "windows", windows, firstPe, input, false);
  });
}
if (options.save !== undefined) {
  mkdirSync(options.save, { recursive: true });
  copyFileSync(walker, join(options.save, "walk.exe"));
  copyFileSync(empty, join(options.save, "entrada.txt"));
}
await Promise.all(Array.from({ length: Math.max(1, cpus().length - 1) }, async () => {
  for (let job = jobs.shift(); job !== undefined; job = jobs.shift()) await job();
}));
// Windows draws an address for each file, and not for each run: that is why the copies have different names.
async function countBases(): Promise<number> {
  const source = join(folder, "espera.ty");
  writeFileSync(source, main("io.in, io.out", 'print("pronto"); try { print(try readLine() ?? "nada"); } catch (e) { switch (e.kind) { case "ReadFailed": print(e.kind); break; } }'));
  const bases = new Set<string>();
  for (let i = 0; i < 10; i++) {
    const copy = join(folder, `copia${i}.exe`);
    const built = run([compiler, "build", source, "-o", copy]);
    expect("espera: compilar", [built.exit, built.stderr], [0, ""]);
    if (built.exit !== 0) return 0;
    const child: ChildProcess = spawn(copy, { stdio: ["pipe", "pipe", "inherit"] });
    let output = "";
    const ended = new Promise((done) => child.on("close", done));
    await Promise.race([ended, new Promise<void>((done) => child.stdout!.on("data", (data) => { output += data; done(); }))]);
    const asked = run(["powershell", "-NoProfile", "-Command", `(Get-Process -Id ${child.pid}).MainModule.BaseAddress.ToInt64().ToString('x')`]);
    child.stdin!.end("fim\n");
    expect(`cópia ${i}`, [await ended, output.replaceAll("\r", ""), /^[0-9a-f]+$/.test(asked.stdout.trim())], [0, "pronto\nfim\n", true]);
    bases.add(asked.stdout.trim());
  }
  expect("dez cópias em pelo menos dois endereços", bases.size >= 2, true);
  return bases.size;
}
const bases = native ? await countBases() : 0;
if (failures === 0) rmSync(folder, { recursive: true, force: true });
const say = ([steps, places, frames]: number[]) => `${steps} instruções em ${places} lugares, ${frames} voltas`;
console.log(`semente ${options.seed}: ${programs.length} programas; ${native ? `Windows: ${say(total.windows)}; dez cópias em ${bases} endereços` : `gdb: ${say(total.gdb)}; Windows (Wine): ${say(total.windows)}`}; ${checks} verificações, ${failures} falhas`);
process.exit(failures ? 1 : 0);
