// What emulator.c runs on: it puts a program for Linux in the memory of the emulator and answers its
// system calls. The files are in a Map, and there is no network, no other process and no second thread.

/** Why a program ended. The first ones are the numbers of emulator.c. */
const stops = ["more", "exit", "instruction", "trap", "address", "stack", "time", "output", "memory"] as const;
export type Stop = (typeof stops)[number];

export interface Limits {
  ms: number;
  /** Bytes of the two outputs together. */
  output: number;
}

export interface Ending {
  stop: Stop;
  /** Only if stop is "exit". */
  exit: number | null;
  out: string;
  err: string;
  ms: number;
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

interface Open {
  path: string;
  at: number;
  /** What was written. Null in a file open to read and in a folder. */
  written: Uint8Array<ArrayBuffer>[] | null;
  folder: boolean;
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

const NO_ENTRY = -2;
const BAD_FILE = -9;
const NO_MEMORY = -12;
const EXISTS = -17;
const NOT_FOLDER = -20;
const IS_FOLDER = -21;
const INVALID = -22;
const NO_CALL = -38;

class Ended extends Error {
  readonly stop: Stop;
  constructor(stop: Stop) {
    super(stop);
    this.stop = stop;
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

function absolute(path: string): string {
  const parts: string[] = [];
  for (const part of (path.startsWith("/") ? path : `${FOLDER}/${path}`).split("/")) {
    if (part === "..") parts.pop();
    else if (part !== "" && part !== ".") parts.push(part);
  }
  return `/${parts.join("/")}`;
}

/** Runs a program to its end, or until a limit. What it writes to files stays in `files`. */
export async function execute(
  emulator: WebAssembly.Module,
  program: Uint8Array,
  args: string[],
  files: Files,
  limits: Limits,
): Promise<Ending> {
  const began = performance.now();
  const encoder = new TextEncoder();
  const outputs: [Uint8Array[], Uint8Array[]] = [[], []];
  const open = new Map<number, Open>();
  const free: [start: number, end: number][] = [[STACK_TOP, HEAP], [HEAP_END, END]];
  let nextFile = 3;
  let written = 0;
  let exit: number | null = null;

  const instance = await WebAssembly.instantiate(emulator, { system: { call } });
  const machine = instance.exports as unknown as Emulator;
  let bytes = new Uint8Array(machine.memory.buffer);
  let view = new DataView(machine.memory.buffer);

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

  const textAt = (at: number) => new TextDecoder().decode(bytes.slice(at, bytes.indexOf(0, at)));
  const pathAt = (at: number) => absolute(textAt(at));
  const isFolder = (path: string) =>
    path === "/" || path === FOLDER || [...files.keys()].some((name) => name.startsWith(`${path}/`));

  function describe(at: number, path: string | null): number {
    const folder = path !== null && isFolder(path);
    const content = path === null ? undefined : files.get(path);
    if (path !== null && !folder && !content) return NO_ENTRY;
    clear(at, at + 144);
    view.setBigUint64(at + 16, 1n, true);
    view.setUint32(at + 24, folder ? 0o40755 : content ? 0o100644 : 0o10600, true);
    view.setBigUint64(at + 48, BigInt(content?.length ?? 0), true);
    return 0;
  }

  function openFile(path: string, flags: number): number {
    const folder = isFolder(path);
    const writes = (flags & 3) !== 0;
    if (folder && writes) return IS_FOLDER;
    if (!folder && flags & 0o200000) return files.has(path) ? NOT_FOLDER : NO_ENTRY;
    if (!folder && !files.has(path) && !(flags & 0o100)) return NO_ENTRY;
    if (files.has(path) && flags & 0o200) return EXISTS;
    const kept = flags & 0o1000 ? undefined : files.get(path);
    if (writes) files.set(path, kept ?? new Uint8Array(0));
    open.set(nextFile, { path, at: 0, written: writes ? (kept ? [kept] : []) : null, folder });
    return nextFile++;
  }

  function write(file: number, at: number, size: number): number {
    const part = bytes.slice(at, at + size);
    const output = outputs[file - 1];
    if (output) {
      output.push(part);
      written += size;
      if (written > limits.output) throw new Ended("output");
      return size;
    }
    const target = open.get(file)?.written;
    if (!target) return BAD_FILE;
    target.push(part);
    return size;
  }

  function read(file: number, at: number, size: number): number {
    if (file === 0) return 0; // the input is empty
    const source = open.get(file);
    if (!source || source.written || source.folder) return BAD_FILE;
    const part = files.get(source.path)!.subarray(source.at, source.at + size);
    bytes.set(part, at);
    source.at += part.length;
    return part.length;
  }

  function list(file: number, at: number, size: number): number {
    const folder = open.get(file);
    if (!folder?.folder) return NOT_FOLDER;
    if (folder.at > 0) return 0;
    const start = folder.path === "/" ? "/" : `${folder.path}/`;
    const names = new Set([".", ".."]);
    for (const path of files.keys()) if (path.startsWith(start)) names.add(path.slice(start.length).split("/")[0]!);
    let end = at;
    for (const name of names) {
      const text = encoder.encode(name);
      const length = (19 + text.length + 8) & ~7;
      if (end + length > at + size) return INVALID;
      clear(end, end + length);
      view.setUint16(end + 16, length, true);
      bytes[end + 18] = name.startsWith(".") || isFolder(start + name) ? 4 : 8;
      bytes.set(text, end + 19);
      end += length;
    }
    folder.at = 1;
    return end - at;
  }

  function close(file: number): number {
    const closed = open.get(file);
    if (!closed) return BAD_FILE;
    if (closed.written) files.set(closed.path, join(closed.written));
    open.delete(file);
    return 0;
  }

  function time(at: number, clock: number): number {
    const now = clock === 0 ? Date.now() : performance.now();
    view.setBigInt64(at, BigInt(Math.floor(now / 1000)), true);
    view.setBigInt64(at + 8, BigInt(Math.floor((now % 1000) * 1e6)), true);
    return 0;
  }

  function sleep(at: number): number {
    const end = performance.now() + Number(view.getBigInt64(at, true)) * 1000 + Number(view.getBigInt64(at + 8, true)) / 1e6;
    // Nothing else runs in this worker, and a page without special headers has no better way to wait.
    while (performance.now() < end) if (performance.now() - began > limits.ms) throw new Ended("time");
    return 0;
  }

  function answer(number: number, a: number, b: number, c: number): number {
    switch (number) {
      case 0: return read(a, b, c);
      case 1: return write(a, b, c);
      case 2: return openFile(pathAt(a), b);
      case 3: return close(a);
      case 4: case 6: return describe(b, pathAt(a)); // stat, lstat
      case 5: return a < 3 ? describe(b, null) : open.has(a) ? describe(b, open.get(a)!.path) : BAD_FILE;
      case 9: return b > END ? HEAP : take(pages(b)); // mmap
      case 10: return a + b > END || (a < HEAP_END && a >= HEAP && a + b > HEAP_END) || (c !== 0 && !grow(a + b)) ? NO_MEMORY : 0;
      case 11: return give(a, pages(b)); // munmap
      case 28: if (c === 4) clear(a, a + b); return 0; // madvise: 4 = the content is not needed
      case 13: case 74: case 91: case 93: case 131: return 0; // signals, fsync, fchmod, fchown
      case 79: bytes.set(encoder.encode(`${FOLDER}\0`), a); return FOLDER.length + 1; // getcwd
      case 82: { // rename
        const [from, to] = [pathAt(a), pathAt(b)];
        const content = files.get(from);
        if (!content) return NO_ENTRY;
        files.delete(from);
        files.set(to, content);
        return 0;
      }
      case 87: return files.delete(pathAt(a)) ? 0 : NO_ENTRY;
      case 89: return isFolder(pathAt(a)) || files.has(pathAt(a)) ? INVALID : NO_ENTRY; // readlink: no links
      case 158: machine.setThread(b); return 0; // arch_prctl, the only one that is asked: ARCH_SET_FS
      case 217: return list(a, b, c);
      case 228: return time(b, a);
      case 230: return sleep(c);
      case 318: crypto.getRandomValues(bytes.subarray(a, a + Math.min(b, PAGE))); return Math.min(b, PAGE);
      case 60: case 231: exit = a & 255; return 0;
      default: return NO_CALL;
    }
  }
  function call(number: bigint, a: bigint, b: bigint, c: bigint): bigint {
    return BigInt(answer(Number(number), Number(a), Number(b), Number(c)));
  }

  function load(): void {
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

  let stop: Stop = "more";
  try {
    load();
    while (stop === "more") {
      stop = stops[machine.run(SLICE)]!;
      if (stop === "more" && performance.now() - began > limits.ms) stop = "time";
    }
  } catch (error) {
    if (error instanceof Ended) stop = error.stop;
    else if (error instanceof WebAssembly.RuntimeError) stop = "address";
    else throw error;
  }
  const [out, err] = outputs.map((parts) => new TextDecoder().decode(join(parts))) as [string, string];
  return { stop, exit, out, err, ms: performance.now() - began };
}
