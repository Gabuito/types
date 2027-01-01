// Stack overflow: each program of overflow.txt has to end with 101 and the line of defect
// D0007, in the name of one of the functions marked with §, compiled and with `run`. The place where the
// stack runs out depends on where it starts, so each program also runs with frames of random
// sizes before the recursion: this way it runs out now in the program, now in the library, now in the runtime.
// Then, checks that another invalid access is not reported as a stack overflow.
// On Wine, the guard page sits at the end of the stack, and the reserve requested from the system does not apply. If a
// large frame takes the top close to the end of that page, Wine ends the program before
// calling the runtime, or in the middle of the message. Only in the programs marked with [página da guarda], this counts
// as not covered, and not as a failure: the real Windows is what checks them.
// Usage: node compiler/test/overflow.ts [--wine] [--count N] [--seed N]
import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, windows, wine, withoutCalls, workFolder } from "./system.ts";

const option = (name: string, other: number) => {
  const at = process.argv.indexOf(name);
  return at < 0 ? other : Number(process.argv[at + 1]);
};
const count = option("--count", wine ? 3 : 12);
let seed = option("--seed", 1);
const random = (limit: number) => {
  seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
  return Math.floor((seed / 2 ** 32) * limit);
};
const folder = workFolder("overflow");
const launch = (command: string[]) => run([...(wine ? [...wine.prefix, wine.loader] : []), ...command], "", { timeoutMs: 120_000 });
let checks = 0;
let failures = 0;
let uncovered = 0;
const fail = (message: string) => {
  failures++;
  console.log(message);
};

const wide = (n: number, start: string) => Array.from({ length: n }, (_, i) => `const v${i}: u64 = ${start} ^ ${i};`).join(" ");
// In blocks, because an expression has a limit of levels.
const sum = (n: number) => {
  let list = Array.from({ length: n }, (_, i) => `v${i}`);
  while (list.length > 1) list = Array.from({ length: Math.ceil(list.length / 30) }, (_, i) => `(${list.slice(i * 30, i * 30 + 30).join(" ^ ")})`);
  return list[0]!;
};

const cases = readFileSync(join(import.meta.dirname, "overflow.txt"), "utf8").split(/^=== /m).slice(1);
for (const text of cases) {
  const large = text.split("\n")[0]!.endsWith(" [página da guarda]");
  const [, name, body, output] = text.match(/^(.*)\n([^]*?)(?:^--- (.*)\n)?$(?![^])/m)!;
  const marked = body!.replace(/WIDE\((\d+)\)/g, (_, n) => wide(Number(n), "n")).replace(/SUM\((\d+)\)/g, (_, n) => sum(Number(n)));
  for (let round = 0; round <= count; round++) {
    // main now calls itself through a function with a random frame.
    const slots = round === 0 ? 0 : 1 + random(520);
    const source = slots === 0 ? marked
      : `${marked.replace("export function main(): void uses io.out {", "function inner(): void uses io.out {")}
function before(n: u64): u64 uses io.out { ${wide(slots, "n")} inner(); return ${sum(slots)}; }
export function main(): void uses io.out { print(before(1)); }\n`;
    const places: string[] = [];
    const parts = source.split("§");
    for (let i = 1, before = parts[0]!; i < parts.length; before += parts[i++]) {
      places.push(`${before.split("\n").length}:${Buffer.byteLength(before.slice(before.lastIndexOf("\n") + 1)) + 1}`);
    }
    const file = join(folder, "case.ty");
    const binary = join(folder, `case${exe}`);
    writeFileSync(file, parts.join(""));
    const built = launch([compiler, "build", file, "-o", binary]);
    if (built.exit !== 0) {
      fail(`${name}: não compila: ${built.stderr}`);
      break;
    }
    const ways: [string, string[]][] = [["build", [binary]]];
    if (round < 2) ways.push(["run", [compiler, "run", file]]);
    for (const [how, command] of ways) {
      checks++;
      const result = launch(command);
      // Exit code 1 is Wine's, and run, which does not receive it, returns 0.
      if (wine && large && result.exit === (how === "run" ? 0 : 1) && places.some((place) => `defect D0007 stack_overflow at ${file}:${place}\n`.startsWith(withoutCalls(result.stderr)))) {
        uncovered++;
        continue;
      }
      const found = withoutCalls(result.stderr, parts.join("")).match(/^defect D0007 stack_overflow at (.*):(\d+:\d+)\n$/);
      if (result.exit !== 101 || found === null || found[1] !== file || !places.includes(found[2]!) || !result.stdout.startsWith(output ?? "")) {
        fail(`${name} (${how}, ${slots}): código ${result.exit ?? result.failure}, ${JSON.stringify(result.stderr.slice(0, 200))}, esperado ${places.join(" ou ")}`);
      }
    }
  }
}

// An address that is not of the stack would be an error of the compiler. Only an internal function does it.
{
  const file = join(folder, "wild.ty");
  writeFileSync(file, 'export function main(): void uses io.out { print("a"); print(#word(64)); }\n');
  const built = launch([compiler, "build", file, "-o", join(folder, `wild${exe}`), "--internal"]);
  const result = launch([join(folder, `wild${exe}`)]);
  checks++;
  if (built.exit !== 0 || (result.failure === undefined && [0, 101].includes(result.exit!)) || result.stderr.includes("defect")) fail(`acesso inválido: ${built.stderr}código ${result.exit}, ${result.stderr}`);
}

// A SIGSEGV that another process sends ends the program, as without the handler.
if (!windows) {
  const file = join(folder, "sent.ty");
  const binary = join(folder, "sent");
  writeFileSync(file, 'export function main(): void uses io.in, io.out { try { print("a"); const line = try readLine() ?? ""; print(line); } catch (e) { switch (e.kind) { case "ReadFailed": break; } } }\n');
  const built = launch([compiler, "build", file, "-o", binary]);
  const child = spawn(binary);
  let text = "";
  const [exit, signal] = await new Promise<[number | null, string | null]>((done) => {
    child.on("error", () => done([null, null]));
    child.on("close", (exit, signal) => done([exit, signal]));
    child.stdout.on("data", (part) => {
      if (text === "") {
        child.kill("SIGSEGV");
        setTimeout(() => child.stdin.end("c\n"), 300);
      }
      text += part;
    });
    child.stdin.on("error", () => {}); // has already ended
  });
  checks++;
  if (built.exit !== 0 || signal !== "SIGSEGV" || text !== "a\n") fail(`sinal de fora: ${built.stderr}código ${exit}, ${signal}, ${JSON.stringify(text)}`);
}

// On Windows, a library can have threads of its own in the process. An invalid access that one handles is not the program's.
let skipped = "";
if (windows) {
  const file = join(folder, "alheia.ty");
  const helper = process.env.TYPES_TEST_FOREIGN ?? join(folder, "alheia-c.exe");
  if (wine) run(["x86_64-w64-mingw32-gcc", "-O1", "-Wall", "-Werror", "-o", helper, join(import.meta.dirname, "overflow.c")]);
  if (!existsSync(helper)) skipped = "; sem TYPES_TEST_FOREIGN: a thread alheia não foi conferida";
  else {
    writeFileSync(file, 'export function main(): void uses io.in, io.out { try { print("a"); const line = try readLine() ?? ""; print(line); } catch (e) { switch (e.kind) { case "ReadFailed": break; } } }\n');
    const built = launch([compiler, "build", file, "-o", join(folder, "alheia.exe")]);
    const result = launch([helper, join(folder, "alheia.exe")]);
    checks++;
    if (built.exit !== 0 || result.exit !== 0) fail(`thread alheia: ${built.stderr}código ${result.exit ?? result.failure}, ${result.stderr}`);
  }
}

console.log(`${checks} conferências em ${cases.length} programas, ${failures} falhas${wine ? `, ${uncovered} não cobertas no Wine` : ""}${skipped}`);
rmSync(folder, { recursive: true, force: true });
process.exit(failures === 0 ? 0 : 1);
