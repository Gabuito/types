// What emulator.c runs on: it puts a program for Linux in the memory of the emulator and answers its
// system calls. The files are in a Map, and there is no network and no second thread.
//
// A process that makes another one waits for its end: the copy runs at once, to the end, inside the call
// that asked for it. That is enough for `types test`, where a test is a process, and its parent only
// wants to know how it ended and what it wrote.

/** Why a program ended. The first ones are the numbers of emulator.c. */
const stops = ["more", "exit", "instruction", "trap", "address", "stack", "time", "output", "memory"] as const;
export type Stop = (typeof stops)[number];

export interface Limits {
  ms: number;
  /** Of a process made by the program, which is then ended and the program goes on. */
  childMs?: number;
  /** Bytes of the two outputs together. */
  output: number;
  /** What the program reads. Without it, nothing. */
  input?: Uint8Array;
}

export interface Ending {
  stop: Stop;
  /** Only if stop is "exit". */
  exit: number | null;
  out: string;
  err: string;
  ms: number;
  /** The system calls that it made and that are not here. */
  missing: number[];
  /** Why the processes that it made ended, when it was not by themselves. */
  inside: Stop[];
}

export type Files = Map<string, Uint8Array<ArrayBuffer>>;

/** The folder in which a program starts. */
export const FOLDER = "/work";

interface Emulator {
  memory: WebAssembly.Memory;
  registers(): number;
  start(address: number): void;
  setThread(address: number): void;
  run(limit: number): number;
}

/** What all the processes of one execution share. */
interface World {
  emulator: WebAssembly.Module;
  files: Files;
  folders: Set<string>;
  limits: Limits;
  began: number;
  outputs: [Uint8Array[], Uint8Array[]];
  written: number;
  processes: number;
  missing: Set<number>;
  inside: Set<Stop>;
}

interface Open {
  kind: "empty" | "output" | "file" | "folder" | "pipe";
  path: string;
  at: number;
  /** What was written, in a file open to write, and what waits to be read, in a pipe. */
  parts: Uint8Array<ArrayBuffer>[] | null;
}
/** By number. Inherited = it goes on in the program that replaces this one. */
type Table = Map<number, { open: Open; inherited: boolean }>;

type Range = [start: number, end: number];
interface Process {
  id: number;
  parent: number;
  program: Uint8Array;
  args: string[];
  table: Table;
  folder: string;
  /** In a copy, the memory of the process that made it. */
  copied: { memory: [number, Uint8Array][]; free: Range[]; heapEnd: number } | null;
  ms: number;
}

const MB = 2 ** 20;
const PAGE = 65536;
const STACK_TOP = 24 * MB;
// The runtime reserves a large place for its heap and asks for pieces of it with mprotect. That place
// is in the middle, so that a small program uses little memory.
const HEAP = 128 * MB;
const HEAP_END = 640 * MB;
const END = 1024 * MB;
const SLICE = 2 ** 22; // instructions between two looks at the clock

const NOT_PERMITTED = -1;
const NO_ENTRY = -2;
const BAD_FILE = -9;
const NO_CHILD = -10;
const TRY_AGAIN = -11;
const NO_MEMORY = -12;
const EXISTS = -17;
const NOT_FOLDER = -20;
const IS_FOLDER = -21;
const INVALID = -22;
const NOT_TERMINAL = -25;
const NO_CALL = -38;
const NOT_EMPTY = -39;

class Ended extends Error {
  readonly stop: Stop;
  constructor(stop: Stop) {
    super(stop);
    this.stop = stop;
  }
}
/** Another program takes the place of this one. */
class Replaced extends Error {
  readonly program: Uint8Array;
  readonly args: string[];
  constructor(program: Uint8Array, args: string[]) {
    super("replaced");
    this.program = program;
    this.args = args;
  }
}

function join(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const whole = new Uint8Array(parts.reduce((size, part) => size + part.length, 0));
  let at = 0;
  for (const part of parts) {
    whole.set(part, at);
    at += part.length;
  }
  return whole;
}

function absolute(path: string, folder: string): string {
  const parts: string[] = [];
  for (const part of (path.startsWith("/") ? path : `${folder}/${path}`).split("/")) {
    if (part === "..") parts.pop();
    else if (part !== "" && part !== ".") parts.push(part);
  }
  return `/${parts.join("/")}`;
}
const parentOf = (path: string) => path.slice(0, path.lastIndexOf("/")) || "/";

/** Runs a process until it ends, and says how. */
function run(world: World, process: Process): { stop: Stop; exit: number | null } {
  const { files, folders, limits } = world;
  const { table } = process;
  const began = performance.now();
  const encoder = new TextEncoder();
  const free: Range[] = process.copied?.free ?? [[STACK_TOP, HEAP], [HEAP_END, END]];
  let heapEnd = process.copied?.heapEnd ?? HEAP;
  /** The processes that this one made and did not ask about yet. */
  const children: { id: number; status: number }[] = [];
  let news = false; // one of them ended, and the signal was not taken yet
  let { folder } = process;
  let exit: number | null = null;

  const machine = new WebAssembly.Instance(world.emulator, { system: { call } }).exports as unknown as Emulator;
  let bytes = new Uint8Array(machine.memory.buffer);
  let view = new DataView(machine.memory.buffer);

  // ---------------------------------------------------------------- memory

  function grow(end: number): boolean {
    const missing = end - machine.memory.buffer.byteLength;
    if (missing > 0) {
      try {
        machine.memory.grow(Math.ceil(missing / PAGE));
      } catch {
        return false;
      }
      bytes = new Uint8Array(machine.memory.buffer);
      view = new DataView(machine.memory.buffer);
    }
    return true;
  }
  const clear = (start: number, end: number) => bytes.fill(0, start, Math.min(end, bytes.length));
  const pages = (size: number) => Math.ceil(size / PAGE) * PAGE;

  function take(size: number): number {
    const place = free.find(([start, end]) => end - start >= size);
    if (!place || !grow(place[0] + size)) return NO_MEMORY;
    place[0] += size;
    return place[0] - size;
  }
  function give(start: number, size: number): number {
    clear(start, start + size);
    if (start >= HEAP && start < HEAP_END) return 0;
    free.push([start, start + size]);
    free.sort((a, b) => a[0] - b[0]);
    for (let i = free.length - 1; i > 0; i--) {
      if (free[i - 1]![1] !== free[i]![0]) continue;
      free[i - 1]![1] = free[i]![1];
      free.splice(i, 1);
    }
    return 0;
  }
  function allow(start: number, end: number, how: number): number {
    if (start < HEAP || start >= HEAP_END || how === 0) return 0;
    if (end > HEAP_END || !grow(end)) return NO_MEMORY;
    heapEnd = Math.max(heapEnd, end);
    return 0;
  }
  function copyMemory(): Process["copied"] {
    const memory: [number, Uint8Array][] = [];
    const keep = (start: number, end: number) => {
      if (end > start) memory.push([start, bytes.slice(start, end)]);
    };
    let from = 0;
    for (const [start, end] of free) {
      if (from < HEAP && start >= HEAP) {
        keep(from, HEAP);
        keep(HEAP, heapEnd);
        from = HEAP_END;
      }
      keep(from, start);
      from = end;
    }
    return { memory, free: free.map(([start, end]) => [start, end]), heapEnd };
  }

  const textAt = (at: number) => new TextDecoder().decode(bytes.slice(at, bytes.indexOf(0, at)));
  const openPath = (name: string) => table.get(Number(/^\/proc\/self\/fd\/(\d+)$/.exec(name)?.[1] ?? -1))?.open.path;
  const pathAt = (at: number) => openPath(textAt(at)) ?? absolute(textAt(at), folder);
  const pathFrom = (file: number, at: number) => absolute(textAt(at), table.get(file)?.open.path ?? folder);
  /** The only links are the names of the open files. */
  function readLink(name: string, at: number, size: number): number {
    const path = openPath(name);
    if (path === undefined) return folders.has(absolute(name, folder)) || files.has(absolute(name, folder)) ? INVALID : NO_ENTRY;
    const text = encoder.encode(path).subarray(0, size);
    bytes.set(text, at);
    return text.length;
  }
  function textsAt(at: number): string[] {
    const texts: string[] = [];
    for (let p = at; view.getUint32(p, true) !== 0; p += 8) texts.push(textAt(view.getUint32(p, true)));
    return texts;
  }

  // ---------------------------------------------------------------- files

  function add(open: Open, inherited: boolean, from = 0): number {
    let number = from;
    while (table.has(number)) number++;
    table.set(number, { open, inherited });
    return number;
  }

  function describe(at: number, kind: Open["kind"], size: number): number {
    clear(at, at + 144);
    view.setBigUint64(at + 16, 1n, true);
    view.setUint32(at + 24, kind === "folder" ? 0o40755 : kind === "file" ? 0o100644 : 0o10600, true);
    view.setBigUint64(at + 48, BigInt(size), true);
    return 0;
  }
  function describePath(at: number, path: string): number {
    if (folders.has(path)) return describe(at, "folder", 0);
    const content = files.get(path);
    return content ? describe(at, "file", content.length) : NO_ENTRY;
  }

  function openFile(path: string, flags: number): number {
    const inherited = (flags & 0o2000000) === 0;
    const writes = (flags & 3) !== 0;
    if (folders.has(path)) return writes ? IS_FOLDER : add({ kind: "folder", path, at: 0, parts: null }, inherited);
    if (flags & 0o200000) return files.has(path) ? NOT_FOLDER : NO_ENTRY;
    if (!files.has(path) && (!(flags & 0o100) || !folders.has(parentOf(path)))) return NO_ENTRY;
    if (files.has(path) && flags & 0o200) return EXISTS;
    const kept = flags & 0o1000 ? undefined : files.get(path);
    if (writes) files.set(path, kept ?? new Uint8Array(0));
    return add({ kind: "file", path, at: 0, parts: writes ? (kept ? [kept] : []) : null }, inherited);
  }

  function close(number: number): number {
    const entry = table.get(number);
    if (!entry) return BAD_FILE;
    table.delete(number);
    const { kind, parts, path } = entry.open;
    if (kind === "file" && parts && files.has(path)) files.set(path, join(parts));
    return 0;
  }

  function write(number: number, at: number, size: number): number {
    const target = table.get(number)?.open;
    if (!target?.parts) return BAD_FILE;
    world.written += target.kind === "file" ? 0 : size;
    if (world.written > limits.output) throw new Ended("output");
    target.parts.push(bytes.slice(at, at + size));
    return size;
  }

  function read(number: number, at: number, size: number): number {
    const source = table.get(number)?.open;
    if (source?.kind === "empty") return 0;
    if (source?.kind === "file" && !source.parts) {
      const part = files.get(source.path)?.subarray(source.at, source.at + size) ?? new Uint8Array(0);
      bytes.set(part, at);
      source.at += part.length;
      return part.length;
    }
    if (source?.kind !== "pipe") return BAD_FILE;
    // Whoever could still write ended before this process went on, so an empty pipe is at its end.
    const waiting = join(source.parts!);
    const part = waiting.subarray(0, size);
    bytes.set(part, at);
    source.parts!.splice(0, source.parts!.length, ...(waiting.length > size ? [waiting.slice(size)] : []));
    return part.length;
  }

  function list(number: number, at: number, size: number): number {
    const source = table.get(number)?.open;
    if (source?.kind !== "folder") return NOT_FOLDER;
    if (source.at > 0) return 0;
    const start = source.path === "/" ? "/" : `${source.path}/`;
    const names = new Set([".", ".."]);
    for (const path of [...files.keys(), ...folders]) {
      if (path.startsWith(start) && path !== start) names.add(path.slice(start.length).split("/")[0]!);
    }
    let end = at;
    for (const name of names) {
      const text = encoder.encode(name);
      const length = (19 + text.length + 8) & ~7;
      if (end + length > at + size) return INVALID;
      clear(end, end + length);
      view.setUint16(end + 16, length, true);
      bytes[end + 18] = name === "." || name === ".." || folders.has(start + name) ? 4 : 8;
      bytes.set(text, end + 19);
      end += length;
    }
    source.at = 1;
    return end - at;
  }

  function rename(from: string, to: string, isNew: boolean): number {
    const content = files.get(from);
    if (!content) return NO_ENTRY;
    if (isNew && (files.has(to) || folders.has(to))) return EXISTS;
    files.delete(from);
    files.set(to, content);
    return 0;
  }
  function makeFolder(path: string): number {
    if (folders.has(path) || files.has(path)) return EXISTS;
    if (!folders.has(parentOf(path))) return NO_ENTRY;
    folders.add(path);
    return 0;
  }
  function removeFolder(path: string): number {
    if (!folders.has(path)) return files.has(path) ? NOT_FOLDER : NO_ENTRY;
    if ([...files.keys(), ...folders].some((name) => name.startsWith(`${path}/`))) return NOT_EMPTY;
    folders.delete(path);
    return 0;
  }

  // ---------------------------------------------------------------- processes

  function fork(): number {
    const id = ++world.processes;
    const { stop, exit: code } = run(world, {
      ...process, id, parent: process.id, folder, copied: copyMemory(),
      table: new Map([...table].map(([number, entry]) => [number, { ...entry }])),
      ms: limits.childMs ?? limits.ms,
    });
    // As wait4 gives it: the code, or the signal that ended it.
    if (stop !== "exit") world.inside.add(stop);
    const signal = stop === "time" ? 9 : stop === "instruction" || stop === "trap" ? 4 : 11;
    children.push({ id, status: stop === "exit" ? code! << 8 : signal });
    news = true;
    return id;
  }
  function wait(id: number, at: number): number {
    const i = id === -1 ? 0 : children.findIndex((child) => child.id === id);
    const child = children[i];
    if (!child) return NO_CHILD;
    children.splice(i, 1);
    if (at !== 0) view.setUint32(at, child.status, true);
    return child.id;
  }
  function takeSignal(timeout: number): number {
    if (news) {
      news = false;
      return 17; // SIGCHLD
    }
    // The guard of std/process waits for what its parent asks, and that is that it leaves.
    return timeout === 0 ? 41 : TRY_AGAIN;
  }
  function replace(path: string, args: string[]): number {
    const content = /^\/proc\/\d+\/exe$/.test(path) ? process.program : files.get(path);
    if (!content) return NO_ENTRY;
    throw new Replaced(content, args);
  }
  function pipe(at: number, flags: number): number {
    const open: Open = { kind: "pipe", path: "", at: 0, parts: [] };
    for (const end of [0, 4]) view.setUint32(at + end, add(open, (flags & 0o2000000) === 0), true);
    return 0;
  }
  function poll(at: number, count: number): number {
    let ready = 0;
    for (let p = at; p < at + count * 8; p += 8) {
      const open = table.get(view.getInt32(p, true))?.open;
      const isEmpty = open?.kind === "pipe" && open.parts!.length === 0;
      const answer = !open ? 0 : isEmpty ? 16 : view.getUint16(p + 4, true); // 16 = the other side closed it
      view.setUint16(p + 6, answer, true);
      if (answer !== 0) ready++;
    }
    return ready;
  }

  // ---------------------------------------------------------------- time

  const isLate = () => performance.now() - began > process.ms || performance.now() - world.began > limits.ms;
  function time(at: number, clock: number): number {
    const now = clock === 0 ? Date.now() : performance.now();
    view.setBigInt64(at, BigInt(Math.floor(now / 1000)), true);
    view.setBigInt64(at + 8, BigInt(Math.floor((now % 1000) * 1e6)), true);
    return 0;
  }
  function sleep(at: number): number {
    const end = performance.now() + Number(view.getBigInt64(at, true)) * 1000 + Number(view.getBigInt64(at + 8, true)) / 1e6;
    // Nothing else runs in this worker, and a page without special headers has no better way to wait.
    while (performance.now() < end) if (isLate()) throw new Ended("time");
    return 0;
  }

  function answer(number: number, a: number, b: number, c: number, d: number, e: number): number {
    const file = table.get(a | 0);
    switch (number) {
      case 0: return read(a, b, c);
      case 1: return write(a, b, c);
      case 2: return openFile(pathAt(a), b);
      case 257: return openFile(pathFrom(a | 0, b), c); // openat
      case 3: return close(a);
      case 4: case 6: return describePath(b, pathAt(a)); // stat, lstat
      case 5: // fstat
        if (!file) return BAD_FILE;
        return describe(b, file.open.kind, file.open.kind === "file" ? files.get(file.open.path)?.length ?? 0 : 0);
      case 7: return poll(a, b);
      case 9: return b > END ? HEAP : take(pages(b)); // mmap
      case 10: return allow(a, a + b, c); // mprotect
      case 11: return give(a, pages(b)); // munmap
      case 28: if (c === 4) clear(a, a + b); return 0; // madvise: 4 = the content is not needed
      case 13: case 14: case 74: case 90: case 91: case 93: case 131: case 157: return 0; // signals, fsync, modes, prctl
      case 16: return file?.open.kind === "pipe" ? (view.setUint32(c, join(file.open.parts!).length, true), 0) : NOT_TERMINAL;
      case 21: return files.has(pathAt(a)) || folders.has(pathAt(a)) ? 0 : NO_ENTRY; // access
      case 33: // dup2
        if (!file) return BAD_FILE;
        table.set(b, { open: file.open, inherited: true });
        return b;
      case 39: return process.id;
      case 110: return process.parent;
      case 57: return fork();
      case 59: return replace(pathAt(a), textsAt(b)); // execve
      case 322: // execveat, of a file without a name
        if (!file?.open.parts) return BAD_FILE;
        throw new Replaced(join(file.open.parts), textsAt(c));
      case 319: return add({ kind: "file", path: "", at: 0, parts: [] }, false); // memfd_create
      case 61: return wait(a | 0, b);
      case 62: return 0; // kill: all of them already ended
      case 72: return b === 1030 && file ? add(file.open, false, c) : 0; // fcntl: 1030 = another number for the file
      case 79: bytes.set(encoder.encode(`${folder}\0`), a); return encoder.encode(folder).length + 1; // getcwd
      case 80: if (!folders.has(pathAt(a))) return NO_ENTRY; folder = pathAt(a); return 0; // chdir
      case 82: return rename(pathAt(a), pathAt(b), false);
      case 316: return rename(pathFrom(a | 0, b), pathFrom(c | 0, d), (e & 1) !== 0); // renameat2
      case 83: return makeFolder(pathAt(a));
      case 84: return removeFolder(pathAt(a));
      case 87: return files.delete(pathAt(a)) ? 0 : folders.has(pathAt(a)) ? NOT_PERMITTED : NO_ENTRY; // unlink
      case 89: return readLink(textAt(a), b, c);
      case 128: return takeSignal(c); // rt_sigtimedwait
      case 158: machine.setThread(b); return 0; // arch_prctl, the only one that is asked: ARCH_SET_FS
      case 217: return list(a, b, c);
      case 228: return time(b, a);
      case 230: return sleep(c);
      case 293: return pipe(a, b);
      case 318: crypto.getRandomValues(bytes.subarray(a, a + Math.min(b, PAGE))); return Math.min(b, PAGE);
      case 60: case 231: exit = a & 255; return 0;
      default: world.missing.add(number); return NO_CALL;
    }
  }
  function call(...values: bigint[]): bigint {
    const [number, a, b, c, d, e] = values.map(Number) as [number, number, number, number, number, number];
    return BigInt(answer(number, a, b, c, d, e));
  }

  // ---------------------------------------------------------------- start

  function load(): void {
    const { program, args } = process;
    const header = new DataView(program.buffer, program.byteOffset, program.length);
    const word = (at: number) => Number(header.getBigUint64(at, true));
    grow(STACK_TOP);
    for (let i = 0; i < header.getUint16(56, true); i++) {
      const part = word(32) + i * 56;
      if (header.getUint32(part, true) !== 1) continue;
      const [offset, address, size] = [word(part + 8), word(part + 16), word(part + 32)];
      if (address + word(part + 40) > 16 * MB) throw new Ended("memory");
      bytes.set(program.subarray(offset, offset + size), address);
    }
    let top = STACK_TOP;
    const places = args.map((arg) => {
      const text = encoder.encode(`${arg}\0`);
      top -= text.length;
      bytes.set(text, top);
      return top;
    });
    // argc, argv, an empty environment and the size of a page
    const words = [args.length, ...places, 0, 0, 6, 4096, 0, 0];
    top = (top - words.length * 8) & ~15;
    words.forEach((value, i) => view.setBigUint64(top + i * 8, BigInt(value), true));
    view.setBigUint64(machine.registers() + 4 * 8, BigInt(top), true);
    machine.start(word(24));
  }
  // The registers are in the memory too, so a copy goes on from the same call, which gives it 0.
  function goOn({ memory }: NonNullable<Process["copied"]>): void {
    for (const [at, part] of memory) {
      if (!grow(at + part.length)) throw new Ended("memory");
      bytes.set(part, at);
    }
    process.copied = null;
    view.setBigUint64(machine.registers(), 0n, true);
  }

  let stop: Stop = "more";
  try {
    if (process.copied) goOn(process.copied);
    else load();
    while (stop === "more") {
      stop = stops[machine.run(SLICE)]!;
      if (stop === "more" && isLate()) stop = "time";
    }
  } catch (error) {
    if (error instanceof Replaced) {
      for (const [number, entry] of [...table]) if (!entry.inherited) close(number);
      return run(world, {
        ...process, program: error.program, args: error.args, folder, copied: null, ms: process.ms - (performance.now() - began),
      });
    }
    // In a copy, a limit of the whole execution also ends the processes above it.
    if (error instanceof Ended && error.stop === "output") throw error;
    if (error instanceof Ended) stop = error.stop;
    else if (error instanceof WebAssembly.RuntimeError) stop = "address";
    else throw error;
  }
  for (const number of [...table.keys()]) close(number);
  return { stop, exit };
}

/** Runs a program to its end, or until a limit. What it writes to files stays in `files`. */
export function execute(
  emulator: WebAssembly.Module, program: Uint8Array, args: string[], files: Files, limits: Limits,
): Ending {
  const began = performance.now();
  const folders = new Set(["/", FOLDER, "/tmp"]);
  for (const path of files.keys()) {
    for (let folder = parentOf(path); !folders.has(folder); folder = parentOf(folder)) folders.add(folder);
  }
  const world: World = {
    emulator, files, folders, limits, began, outputs: [[], []], written: 0, processes: 2, missing: new Set(), inside: new Set(),
  };
  const [out, err] = world.outputs;
  const entry = (kind: Open["kind"], parts: Uint8Array[] | null) =>
    ({ open: { kind, path: "", at: 0, parts: parts as Open["parts"] }, inherited: true });
  const table: Table = new Map([[0, limits.input ? entry("pipe", [limits.input]) : entry("empty", null)], [1, entry("output", out)], [2, entry("output", err)]]);
  let ending: { stop: Stop; exit: number | null };
  try {
    ending = run(world, { id: 2, parent: 1, program, args, table, folder: FOLDER, copied: null, ms: limits.ms });
  } catch (error) {
    if (!(error instanceof Ended)) throw error;
    ending = { stop: error.stop, exit: null };
  }
  const text = (parts: Uint8Array[]) => new TextDecoder().decode(join(parts));
  return { ...ending, out: text(out), err: text(err), ms: performance.now() - began, missing: [...world.missing], inside: [...world.inside] };
}
