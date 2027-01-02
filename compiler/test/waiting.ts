// Every function that std gives to programs says #waits() if it reaches an operation that can block. Forgetting it in one
// would let a program wait while a Mutex is held: see src/waits.ty. The test reads the text of std, for Linux and for
// Windows, and follows each name that a function mentions, called or not.
// What can block is a list, here. An operation of the system or of the runtime that is in no list fails too, so a new one
// has to be looked at. At the end, the test takes each mark away, and adds unknown operations, and has to notice.
// The functions of the language that std does not have are asked to the compiler, each in a program that calls it in lock.
// Use: node compiler/test/waiting.ts
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { compiler, root, workFolder } from "./system.ts";

const words = (text: string) => new Set(text.trim().split(/\s+/));
// The names of the system, as the constants of std/internal have them. Files and the output count as short, by the norm.
const blocks: Record<string, Set<string>> = {
  linux: words(`CALL_PAUSE CALL_POLL CALL_POLLER_WAIT CALL_SIGNAL_WAIT CALL_WAIT CALL_CONNECT CALL_ACCEPT CALL_RECEIVE CALL_SEND
    CALL_FUTEX:WAIT`),
  windows: words("WAIT SLEEP POLL CONNECT ACCEPT RECEIVE SEND FIND_NAME NAME_RESULT"),
};
const short: Record<string, Set<string>> = {
  linux: words(`CALL_WRITE CALL_SIGNAL_ACTION CALL_SIGNAL_MASK CALL_CONTROL CALL_ACCESS CALL_COPY_TO CALL_PROCESS CALL_FORK
    CALL_EXECUTE CALL_KILL CALL_FILE_CONTROL CALL_FOLDER CALL_ENTER CALL_READ_LINK CALL_PARENT CALL_PROCESS_CONTROL CALL_END
    CALL_PIPE CALL_SOCKET CALL_SHUTDOWN CALL_BIND CALL_LISTEN CALL_NAME CALL_SET CALL_GET CALL_POLLER CALL_POLLER_SET CALL_BELL
    CALL_CLOCK CALL_RANDOM CALL_READ CALL_OPEN CALL_CLOSE CALL_STATUS CALL_STATUS_OF CALL_LINK_STATUS CALL_SYNC CALL_RENAME
    CALL_RENAME_NEW CALL_MAKE_FOLDER CALL_REMOVE_FOLDER CALL_REMOVE CALL_MODE CALL_SET_MODE CALL_SET_OWNER CALL_LIST
    CALL_OPEN_FROM CALL_FUTEX:WAKE CALL_GET_PRIORITY CALL_SET_PRIORITY CALL_SET_CORES CALL_GET_CORES CALL_GET_PROCESS`),
  windows: words(`ADD_TO_LIST CREATE_JOB CREATE_PIPE CREATE_PROCESS END END_JOB GET_CODE JOIN_JOB PEEK RESUME SET_PIPE START_LIST
    WRITE_FILE BIND CLOSE_EVENT CLOSE_SOCKET FREE_NAMES GET_NAME GET_OPTION LISTEN NEW_EVENT SET_MODE SET_OPTION
    SET_STOP_HANDLER SHUT_DOWN SOCKET START STOP_NAME CLOSE DRAW FIND_END FIND_FIRST FIND_NEXT FULL_PATH GET_ATTRIBUTES
    GET_FACTS GET_LINE GET_PATH GET_SECURITY GET_TICKS GET_TICK_RATE GET_TIME GET_TYPE GET_VARIABLE MAKE_FOLDER OPEN_AGAIN
    OPEN_FILE PROCESS_MEMORY READ_FILE REMOVE_FILE REMOVE_FOLDER SET_FACTS SET_SECURITY SYNC_FILE TO_BYTES TO_WIDE CACHES
    GET_CORES GET_PRIORITY JOB_INFORMATION SET_CORES SET_PRIORITY WAKE_ALL WAKE_ONE OPEN_THREAD PROTECT STOP_READING`),
};
// The functions of the runtime, and those that the compiler writes, called with a # or as the language has them.
const blocking = words("readInput readInputPart readAll readLine #inputFill #inputLine #inputTake #readAll #readLine #reserve");
const quick = words(`#Map #answer #call #callLong #change #choose #close #collect #convert #copy #count #cross #drop #due #end #enter #environment #exchange #exhausted #failure
  #fiberClose #fiberOpen #fiberRoot #fiberTurn #lay #lot #measure
  #fields #flush #give #given #here #hold #imported #inside #isLoose #keep #known #leave #memory #misuse #noRandom #nothing #onStop #open
  #owned #peek #pick #place #plain #publish #put #release #report #result #run #same #seal #settle #share #stops #swap #take #test #text #textOf
  #throwFields #thrower #thrown #tryRun #unseal #waits #windows Array Map Set alloc bitsOf checked f32 f64 free i16 i32 i64 i8
  parse print ptr sizeOf u16 u32 u64 u8 usize wrap write writeError`);
// These take the lock of a channel or of a scope, which is never held during a wait, and count as short. Only by this way.
const brief = words("#cancelTask #cancelTasks #closeChannel #stats #spawn #spawnNothing #spawnAsync #spawnAsyncNothing");
// ServeTasks is what a new thread runs: who opens the thread does not wait for it. Awaken only repeats, on Windows, until
// the thread that it stops leaves the reading of the input, or for about a second. LeaveFiber is the end of an `async` task,
// which runs in its own stack, and openLoop only keeps where the functions that wait are.
const briefLock = ["std/thread lock", "std/thread serveTasks", "std/thread awaken", "std/internal/loop leaveFiber", "std/internal/loop openLoop"];
// The norm promises that these wait, although the code of today does not, or only does it in the function that it receives.
const promised = words("simulate #connectionFinish");

type Module = { name: string; text: string; imports: Map<string, string> };
type Body = { module: Module; name: string; text: string; isGiven: boolean };

// Without comments, and without what is in a text, but with the code of each ${}.
function plain(source: string): string {
  let out = "";
  const open: number[] = []; // the braces inside each ${}
  for (let i = 0; i < source.length; i++) {
    const c = source[i]!;
    if (source.startsWith("//", i)) {
      while (i < source.length && source[i] !== "\n") i++;
      out += "\n";
    } else if (source.startsWith("/*", i)) {
      i = source.indexOf("*/", i) + 1;
    } else if (c === '"') {
      for (i++; source[i] !== '"'; i++) if (source[i] === "\\") i++;
      out += '""';
    } else if (c === "`" || (c === "}" && open.at(-1) === 0)) {
      if (c === "}") open.pop();
      for (i++; source[i] !== "`" && !source.startsWith("${", i); i++) if (source[i] === "\\") i++;
      if (source[i] === "$") {
        open.push(0);
        i++;
      }
      out += " ";
    } else {
      if (open.length > 0) open[open.length - 1]! += c === "{" ? 1 : c === "}" ? -1 : 0;
      out += c;
    }
  }
  return out;
}

const folder = join(root, "compiler/std");
function read(system: string): Map<string, string> {
  const other = system === "linux" ? "-windows.ty" : "-linux.ty";
  const files = [...readdirSync(folder), ...readdirSync(join(folder, "internal")).map((name) => `internal/${name}`)];
  return new Map(files.filter((name) => name.endsWith(".ty") && !name.endsWith(other) && !name.endsWith("-alone.ty"))
    .map((name) => [`std/${name.replace(/(-linux|-windows|-task)?\.ty$/, "")}`, readFileSync(join(folder, name), "utf8")]));
}

// What is wrong with std for this system.
function check(system: string, sources: Map<string, string>): { problems: string[]; marked: string[] } {
  const problems = new Set<string>();
  const bodies = new Map<string, Body>();
  const types = new Map<string, Set<string>>(); // what else each module declares
  for (const [name, source] of sources) {
    const text = plain(source);
    const imports = new Map<string, string>();
    const paths = [...source.matchAll(/^import \{([^}]*)\} from "([^"]+)";/gm)];
    for (const [, list, from] of paths) {
      for (const one of list!.split(",").map((part) => part.trim()).filter((part) => part !== "")) {
        const [shown, , local] = one.split(/\s+/);
        imports.set(local ?? shown!, `${from} ${shown}`);
      }
    }
    if (paths.length !== (source.match(/^import\b/gm) ?? []).length) problems.add(`${name}: an import that the test does not read`);
    const module = { name, text, imports };
    let rest = 0;
    for (const found of text.matchAll(/^(export )?function (#?\w+)[\s\S]*?(?:^\}$|\{\} *$)/gm)) {
      rest++;
      bodies.set(`${name} ${found[2]}`, { module, name: found[2]!, text: found[0].slice(found[0].indexOf(found[2]!) + found[2]!.length),
        isGiven: !name.startsWith("std/internal/") && (found[1] !== undefined || found[2]!.startsWith("#")) });
    }
    if (rest !== (text.match(/^(?:export )?function\b/gm) ?? []).length) problems.add(`${name}: a function that the test does not read`);
    types.set(name, new Set([...text.matchAll(/\b(?:const|let|interface|struct|type|class)\s+(#?\w+)/g)].map((one) => one[1]!)));
  }
  const reaches = new Map<string, string>(); // and how
  const calls = new Map<string, Set<string>>();
  for (const [key, body] of bodies) {
    const { module, text } = body;
    const own = new Set<string>();
    calls.set(key, own);
    const parameters = new Set([...text.matchAll(/(#?\w+)\??:/g)].map((one) => one[1]!));
    const arrows = new Set([...text.matchAll(/\b(\w+)\s*(?=[,)][^(){};]*=>)/g)].map((one) => one[1]!));
    const locals = new Set([...text.matchAll(/\b(?:const|let) (\w+)/g)].map((one) => one[1]!));
    const operation = (name: string) => {
      if (blocks[system]!.has(name)) reaches.set(key, name);
      else if (!short[system]!.has(name)) problems.add(`${key}: ${name} is an operation of ${system} in no list of the test`);
    };
    for (const [, first, more] of text.matchAll(/#call(?:Long)?\(\s*(#imported\(\w+|\w+)\)?(?:, \w+, (\w+))?/g)) {
      if (first!.startsWith("#imported(")) operation(first!.slice(10));
      else if (first === "CALL_FUTEX") operation(`CALL_FUTEX:${more}`);
      else if (!/^CALL_/.test(first!) && !(first === "call" && /^\(call: u64/.test(text))) problems.add(`${key}: #call(${first}) says no operation`);
    }
    for (const [name] of text.matchAll(/\bCALL_\w+/g)) if (name !== "CALL_FUTEX") operation(name);
    for (const [, name] of text.matchAll(/#imported\(([^)]*)\)/g)) operation(name!);
    for (const found of text.matchAll(/(\.\s*)?(#?\b[A-Za-z_]\w*)(?=(<[^()=;{}]*>)?(\()?)/g)) {
      const name = found[2]!;
      const isCall = found[4] !== undefined;
      if (found[1] !== undefined) { // a method, or a field
        const last = name[0]!.toUpperCase() + name.slice(1);
        for (const [to, other] of bodies) {
          if (isCall && other.name.startsWith("#") && (other.name.startsWith(`#${name}`) || other.name.endsWith(last))
            && (other.module === module || [...module.imports.values()].some((from) => from.startsWith(`${other.module.name} `)))) own.add(to);
        }
        continue;
      }
      if (!isCall && (locals.has(name) || parameters.has(name))) continue; // a variable with the name of a function
      const from = module.imports.get(name) ?? `${module.name} ${name}`;
      if (bodies.has(from)) {
        own.add(from);
        continue;
      }
      const shared = [...bodies].find(([, other]) => name.startsWith("#") && other.name === name);
      if (shared !== undefined) {
        own.add(shared[0]);
        continue;
      }
      if (blocking.has(name)) reaches.set(key, name);
      else if (isCall && !quick.has(name) && !types.get(module.name)!.has(name) && !module.imports.has(name) && !parameters.has(name) && !arrows.has(name)) {
        problems.add(`${key}: ${name} is a function in no list of the test`);
      }
    }
  }
  const direct = new Set(reaches.keys());
  for (let changed = true; changed;) {
    changed = false;
    for (const [key, own] of calls) {
      const next = reaches.has(key) ? undefined : [...own].find((to) => to !== key && reaches.has(to));
      if (next === undefined) continue;
      reaches.set(key, `${next.split(" ")[1]}, ${reaches.get(next)}`);
      changed = true;
    }
  }
  const byAnother = (from: string): boolean => { // does a brief function wait in another way?
    const seen = new Set(briefLock);
    const left = [from];
    for (let key = left.pop(); key !== undefined; key = left.pop()) {
      if (seen.has(key)) continue;
      seen.add(key);
      if (direct.has(key)) return true;
      left.push(...calls.get(key)!);
    }
    return false;
  };
  const marked: string[] = [];
  for (const [key, body] of bodies) {
    const says = /^\s*#waits\(\);/m.test(body.text);
    if (says) marked.push(key);
    if (body.isGiven && reaches.has(key) && !says && !(brief.has(body.name) && !byAnother(key))) problems.add(`${key} can wait (${reaches.get(key)}) and does not say #waits()`);
    if (says && !reaches.has(key) && !promised.has(body.name)) problems.add(`${key} says #waits() and nothing in it waits`);
  }
  return { problems: [...problems], marked };
}

let failures = 0;
function fail(text: string): void {
  failures++;
  console.log(`FAILED ${text}`);
}
let marks = 0;
let noticed = 0;
for (const system of ["linux", "windows"]) {
  const sources = read(system);
  const { problems, marked } = check(system, sources);
  for (const problem of problems) fail(`${system}: ${problem}`);
  if (marked.length < 20) fail(`${system}: only ${marked.length} functions say #waits()`);
  marks = marked.length;
  if (problems.length > 0) continue;
  const changed = (name: string, from: string | RegExp, to: string | ((text: string) => string), wanted: string) => {
    const before = sources.get(name)!;
    const after = before.replace(from, to as string);
    if (after === before) return fail(`${system}: the text to change is not in ${name}: ${from}`);
    if (check(system, new Map(sources).set(name, after)).problems.some((one) => one.includes(wanted))) noticed++;
    else fail(`${system}: not noticed: ${from} in ${name}`);
  };
  for (const key of marked.filter((one) => !promised.has(one.split(" ")[1]!))) {
    const [name, called] = key.split(" ") as [string, string];
    changed(name, new RegExp(`^(?:export )?function ${called}\\b[\\s\\S]*?^\\}$`, "m"), (text) => text.replaceAll("#waits();", ""), `${key} can wait`);
  }
  changed("std/time", /$/, "\nexport function rest(ms: u32): void {\n  pause(ms);\n}\n", "std/time rest can wait");
  changed("std/time", /$/, "\nexport function rest(): void {\n  #park();\n}\n", "#park is a function in no list");
  changed("std/thread", /^(export function #stats\b.*\{)$/m, "$1\n  waitWhile(0, 0, 0);", "#stats can wait");
  changed("std/internal/system", /$/, system === "linux" ? "\nconst CALL_NEW: u64 = 1;\nexport function fresh(): u64 {\n  return ask(CALL_NEW, 0, 0, 0);\n}\n"
    : "\nexport function fresh(): u64 {\n  return #call(#imported(NEW), 0, 0, 0, 0, 0, 0);\n}\n", "in no list");
  changed("std/internal/system", /$/, "\nexport function fresh(): void {\n  #call(35, 0, 0, 0, 0, 0, 0);\n}\n", "says no operation");
}
// The functions of the language: those of check.ty, and the words of defs.ty from alloc to the first error.
const waiting: Record<string, string> = {
  readInput: "try readInput(ref bytes)", readInputPart: "try readInputPart(ref bytes)", runProgram: "try runProgram(bytes)",
  readLine: "try readLine()", readAll: "try readAll()",
};
const passing: Record<string, string> = {
  alloc: "free(try alloc<u8>(1))", wrap: "wrap<u8>(u32(300))", free: "free(try alloc<u8>(1))", print: 'print("a")', write: 'write("a")',
  bitsOf: "bitsOf(1.5)", readArguments: "readArguments(ref bytes)", writeOutput: "try writeOutput(bytes)",
  writeError: "writeError(bytes)", sendOutput: "try sendOutput(bytes)",
};
const words0 = /"(i8 i16 [^"]*)"/.exec(readFileSync(join(root, "compiler/src/defs.ty"), "utf8"))![1]!.split(" ");
const hosts = [...readFileSync(join(root, "compiler/src/check.ty"), "utf8").matchAll(/hostFunction\(ref m, W_(\w+)/g)]
  .map((one) => one[1]!.toLowerCase().replace(/_(\w)/g, (_, letter: string) => letter.toUpperCase()));
const built = new Set([...words0.slice(words0.indexOf("alloc"), words0.indexOf("OutOfMemory")), ...hosts, "readLine", "readAll"]);
if (hosts.length < 5) fail("the functions of check.ty were not found");
const work = workFolder("waiting");
for (const name of built) {
  const call = waiting[name] ?? passing[name];
  if (call === undefined) {
    fail(`${name} is a function of the language in no list of the test`);
    continue;
  }
  const file = join(work, `${name}.ty`);
  const program = (before: string, after: string) => `import { Mutex } from "std/thread";
function use(): void throws OutOfMemory | ReadFailed | InputTooLong | RunFailed | WriteFailed uses io.in, io.out, io.err, os.args, process.run {
  const all = new Mutex<u32[]>([]);
  ${before}
    const bytes: own u8[] = try alloc<u8>(2);
    ${call};
    free(bytes);
  ${after}
}
export function main(): void { }
`;
  const check = (text: string) => {
    writeFileSync(file, text);
    const { stdout, stderr } = spawnSync(compiler, ["check", file], { encoding: "utf8" });
    return stdout + stderr;
  };
  const codes = (text: string) => [...text.matchAll(/ (T\d{4}) /g)].map((one) => one[1]!).filter((one) => one !== "T0503").join();
  const held = check(program("try all.lock((ref list) => {", "});"));
  const free = check(program("{", "}"));
  if (codes(free) !== "") fail(`${name}: the program of the test is wrong: ${free}`);
  // In an async function, those that wait need await, and the others refuse it.
  const waits = waiting[name] !== undefined;
  const plain = program("{", "}").replace("function use(): void", "async function use(): Promise<void>");
  const awaited = plain.replace(new RegExp(`(?<=\\n    (?:free\\()?(?:try )?)(?=${name}\\b)`), "await ").replace(/free\(try await alloc/, "free(try await alloc");
  for (const [text, wanted, what] of [[plain, waits ? "T0512" : "", "without await"], [awaited, waits ? "" : "T0513", "with await"]] as const) {
    const told = check(text);
    if (codes(told) !== wanted) fail(`${name}, in an async function, ${what}: ${told === "" ? "accepted" : told}`);
  }
  if (awaited === plain) fail(`${name}: no await in the program of the test`);
  if (codes(held) !== (waiting[name] === undefined ? "" : "T0514")) fail(`${name}, in lock: ${held === "" ? "accepted" : held}`);
}
rmSync(work, { recursive: true, force: true });
console.log(`${built.size} functions of the language, ${marks} functions of std say #waits(), ${noticed} changes noticed, ${failures} failures`);
process.exit(failures > 0 ? 1 : 0);
