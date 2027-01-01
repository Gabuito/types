// What comes from outside, which the compiler does not choose: names of files and texts of the program do not command the
// terminal nor change the order of what it shows; a file above the limit is refused without being read; and types that
// each cite the one before twice do not double the time of the check of `export` with each one.
// Usage: node compiler/test/outside.ts [--wine] [--work FOLDER]
import { mkdirSync, rmSync, truncateSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, windows, wine, workFolder } from "./system.ts";

const folder = workFolder("outside");
const launch = (args: string[], cwd = folder, before: string[] = []) => run(wine ? [...wine.prefix, "LC_ALL=C.UTF-8", wine.loader, compiler, ...args] : [...before, compiler, ...args], "", { timeoutMs: 60_000, cwd });
let checks = 0;
let failures = 0;
function expect(name: string, actual: unknown, wanted: unknown): void {
  checks++;
  const [a, b] = [JSON.stringify(actual), JSON.stringify(wanted)];
  if (a === b) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${b?.slice(0, 1500)}\n  obtido:   ${a?.slice(0, 1500)}`);
}
const write = (name: string, text: string) => writeFileSync(join(folder, name), text);

// ---------------------------------------------------------------- what is shown

// Those that command or change the order, among their neighbors, which go out as they are.
const HIDDEN = [0x7f, 0x80, 0x85, 0x9b, 0x9f, 0x61c, 0x200e, 0x200f, 0x202a, 0x202e, 0x2066, 0x2069];
const SHOWN = [0x7e, 0xa0, 0xe9, 0x61b, 0x61d, 0x200d, 0x2010, 0x2029, 0x202f, 0x2065, 0x206a, 0x10202e];
const code = (c: number) => `\\u${c.toString(16).padStart(4, "0")}`;
const raw = [...HIDDEN.flatMap((c, i) => [c, SHOWN[i]!])].map((c) => String.fromCodePoint(c)).join("");
const safe = HIDDEN.map((c, i) => code(c) + String.fromCodePoint(SHOWN[i]!)).join("");
write("tipo.ty", `type K = "${raw}" | "b";\nexport function main(): void { const k: K = "c"; }\n`);
{
  const text = launch(["check", "tipo.ty"]).stderr;
  expect("um texto do programa", [text.includes(safe), HIDDEN.some((c) => text.includes(String.fromCodePoint(c)))], [true, false]);
  const json = launch(["check", "tipo.ty", "--json"]).stdout;
  expect("um texto do programa (json)", HIDDEN.some((c) => json.includes(String.fromCodePoint(c))), false);
  expect("e o json o traz inteiro", json.split("\n").filter(Boolean).some((line) => (JSON.parse(line) as { message: string }).message.includes(raw)), true);
}
write("raw.ty", `// Um ${raw} motivo.\nraw x64 function f(a: u32 in eax): u32 in eax {\n  add eax, 1\n}\nexport function main(): void uses io.out { print(f(1)); }\n`);
expect("types audit", launch(["audit", "raw.ty"]).stdout.split("\n")[0], `raw.ty:2:1 f: Um ${safe} motivo.`);
expect("types audit (json)", (JSON.parse(launch(["audit", "raw.ty", "--json"]).stdout.split("\n")[0]!) as { reason: string }).reason, `Um ${raw} motivo.`);

const turned = "a\u202eb\u2066c\u009bdé"; // Windows does not accept those of control up to 31 in a name
const shown = "a\\u202eb\\u2066c\\u009bdé";
expect("o nome de um arquivo que falta", launch(["check", `${turned}.ty`]).stderr, `types: cannot read ${shown}.ty\n`);
expect("em format", launch(["format", `${turned}.ty`]).stderr, `types: cannot read ${shown}.ty\n`);
write(`${turned}.ty`, `export function main(): void { nada(); }\n`);
expect("o nome de um arquivo com um erro", launch(["check", `${turned}.ty`]).stderr.startsWith(`${shown}.ty:1:32: T0201 `), true);
write(`${turned}.ty`, `import { assert } from "std/test";\ntest("falha", () => { assert(false); });\n`);
{
  const bytes = (text: string) => text.replaceAll("\u202e", "\\xe2\\x80\\xae").replaceAll("\u2066", "\\xe2\\x81\\xa6").replaceAll("\u009b", "\\xc2\\x9b");
  expect("o nome de um arquivo em types test", launch(["test", `${turned}.ty`]).stdout.split("\n").slice(0, 2).map((line) => line.replace(/ \(\d+ ms\)/, "")),
    [`FAILED ${bytes(turned)}.ty:2:1 falha`, `  D0009 assertion_failed at ${bytes(turned)}.ty:2:23`]);
}
if (!windows) {
  expect("controles em um nome", launch(["check", "a\x1b[31mb\nc\x7f.ty"]).stderr, "types: cannot read a\\u001b[31mb\\u000ac\\u007f.ty\n");
  expect("bytes que não são UTF-8", run(["/bin/sh", "-c", `exec "$0" check "$(printf 'a\\302')"`, compiler], "", { cwd: folder }).stderr.startsWith("types: cannot read a"), true);
}

// ---------------------------------------------------------------- how much is read

// 3 GiB that take no space on the disk. On Linux, with 1 GiB of memory: before, it ended for lack of it.
const TOO_LARGE = [3, "types: not supported by this compiler: source larger than 4 MB\n"];
const LIMIT = 4_194_304;
write("grande.ty", "");
const limited = windows ? [] : ["/bin/sh", "-c", `ulimit -v 1048576; exec "$0" "$@"`];
if (!windows) {
  truncateSync(join(folder, "grande.ty"), 3 * 2 ** 30);
  for (const args of [["check", "grande.ty"], ["format", "--check", "grande.ty"], ["test", "grande.ty"]]) {
    const { exit, stderr } = launch(args, folder, limited);
    expect(`3 GiB em ${args[0]}`, args[0] === "format" ? exit : [exit, stderr], args[0] === "format" ? 3 : TOO_LARGE); // format does not say why
  }
  mkdirSync(join(folder, "projeto"));
  write("projeto/types.json", "");
  truncateSync(join(folder, "projeto/types.json"), 3 * 2 ** 30);
  const { exit, stderr } = launch(["check"], join(folder, "projeto"), limited);
  expect("3 GiB em types.json", [exit, stderr], TOO_LARGE);
}
const program = "export function main(): void { }\n";
for (const [name, mark, size, wanted] of [["no limite", "", LIMIT, 0], ["acima", "", LIMIT + 1, 3], ["no limite, com a marca", "\ufeff", LIMIT, 0], ["acima, com a marca", "\ufeff", LIMIT + 1, 3]] as const) {
  write("grande.ty", mark + program + " ".repeat(size - program.length));
  expect(name, launch(["check", "grande.ty"]).exit, wanted);
}

// ---------------------------------------------------------------- the time

// Each type cites the one before twice. With 90, without remembering where it was, it would not end.
const chain = (first: string, count: number) => `${first}\n${Array.from({ length: count }, (_, i) => `type A${i + 1} = (x: A${i}, y: A${i}) => u32;\n`).join("")}export type B = (x: A${count}) => u32;\n`;
write("usa.ty", `import { B } from "./tipos.ty";\nfunction g(f: B | null): u32 { return f === null ? 1 : 2; }\nexport function main(): void uses io.out { print(g(null)); }\n`);
write("tipos.ty", chain("type A0 = (x: u32) => u32;", 90));
expect("tipos que citam duas vezes", [launch(["check", "usa.ty"])].map((one) => [one.exit, one.stderr])[0], [0, ""]);
// What is not exported at the end of the chain is still found, once, also by a path shorter than the first one.
write("tipos.ty", chain("interface Hidden { x: u32; }\ntype A0 = (x: Hidden) => u32;", 90));
expect("o que falta exportar, no fim", launch(["check", "usa.ty"]).stderr.match(/T0205/g)?.length, 1);
write("tipos.ty", `${chain("interface Hidden { x: u32; }\ntype A0 = (x: Hidden) => u32;", 150).replace("export type B = (x: A150)", "export type B = (x: A150, y: A10)")}`);
expect("o que falta exportar, por um caminho mais curto", launch(["check", "usa.ty"]).stderr.match(/T0205/g)?.length, 1);

// The same in a generic type, and with an error in another part of the program.
const generic = `type F0<T> = (x: T) => T;\n${Array.from({ length: 40 }, (_, i) => `type F${i + 1}<T> = (x: F${i}<T>, y: F${i}<T>) => T;\n`).join("")}`;
write("tipos.ty", `${generic}function g(f: F40<u32>): u32 { const h = f; return 1; }\nexport function main(): void { }\n`);
expect("genéricos que citam duas vezes", launch(["check", "tipos.ty"]).stderr, "");
write("tipos.ty", `${generic}function g(f: F40<u32>): u32 { const h = f; return h === null ? 1 : 2; }\nexport function main(): void { nada(); }\n`);
expect("com um erro", launch(["check", "tipos.ty"]).stderr.match(/T\d{4}/g)?.includes("T0201"), true);

rmSync(folder, { recursive: true, force: true });
console.log(`${checks} verificações, ${failures} falhas`);
process.exitCode = failures === 0 ? 0 : 1;
