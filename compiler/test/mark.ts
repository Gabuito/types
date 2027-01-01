// The BOM at the start of a file, which PowerShell 5.1 writes with `-Encoding UTF8`. Each command answers the same as without
// it, with the same positions, in types.json, in the main file and in an imported one. `format` and `--fix` write without it,
// and in any other place it is refused. `run --watch` is in watch.ts.
// Usage: node compiler/test/mark.ts [--wine] [--work DIR]
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, reportsOf, wine, workFolder } from "./system.ts";

const MARK = "\ufeff";
const folder = workFolder("mark");
const command = (args: string[]) => [...(wine ? [...wine.prefix, wine.loader] : []), compiler, ...args];
let failures = 0;
let checks = 0;
const expect = (ok: boolean, title: string, detail = "") => {
  checks++;
  if (ok) return;
  failures++;
  console.log(`FALHOU ${title}\n${detail}`);
};
type Files = Record<string, string>;
const right: Files = {
  "types.json": '{ "name": "a", "version": "1.0.0", "main": "src/main.ty", "effects": ["io.out"] }\n',
  "src/main.ty": 'import { twice } from "./lib.ty";\n\nexport function main(): void uses io.out {\n  print(twice(4));\n}\n',
  "src/lib.ty": 'import { assert } from "std/test";\n\nexport function twice(a: u32): u32 {\n  return a * 2;\n}\n\ntest("twice", () => {\n  assert(twice(2) === 4);\n});\n',
};
let number = 0;
function place(files: Files, mark: string): string {
  const at = join(folder, `${++number}`);
  mkdirSync(join(at, "src"), { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(at, name), mark + text);
  return at;
}
// What the command answers, and how the files end up.
function outcome(files: Files, mark: string, args: string[]) {
  const at = place(files, mark);
  const { exit, stdout, stderr } = run(command(args), "", { cwd: at, timeoutMs: 60_000 });
  return { exit, stdout, stderr, files: Object.fromEntries(Object.keys(files).map((name) => [name, readFileSync(join(at, name), "utf8")])) };
}
const same = (title: string, files: Files, args: string[], exit: number) => {
  const [plain, marked] = [outcome(files, "", args), outcome(files, MARK, args)];
  const said = (one: typeof plain) => JSON.stringify([one.exit, one.stdout, one.stderr]);
  expect(plain.exit === exit && said(plain) === said(marked), `${title}: ${args.join(" ")}`, `sem BOM: ${said(plain)}\ncom BOM: ${said(marked)}`);
  return { plain, marked };
};

for (const args of [["check"], ["run"], ["run", "src/main.ty"], ["check", "src/main.ty", "--json"], ["signatures"], ["test", "--seed", "1"], ["test", "src/lib.ty", "--seed", "1"], ["pack", "src/main.ty"]]) same("certo", right, args, 0);

// The positions, on the first line and on the others.
const wrong: Files = {
  ...right,
  "src/main.ty": 'import { twice } from "./lib.ty"; const A: u32 = "x";\nexport function main(): void uses io.out {\n  print(twice("y"));\n}\n',
  "src/lib.ty": "export function twice(a: u32): u32 { return b * 2; }\n",
};
const { marked } = same("errado", wrong, ["check", "--json"], 1);
expect(reportsOf(marked.stdout).map((one) => one.at.replaceAll("\\", "/")).sort().join() === "src/lib.ty:1:45,src/main.ty:1:50,src/main.ty:3:15", "as posições", marked.stdout);
same("types.json errado", { ...right, "types.json": right["types.json"]!.replace('"a"', "1") }, ["check", "--json"], 1);

// --fix writes without the BOM what it fixes, and does not touch the others.
const broken: Files = { ...right, "src/main.ty": right["src/main.ty"]!.replace("(4));", "(4))") };
const fixed = same("--fix", broken, ["check", "--fix"], 0).marked.files;
expect(JSON.stringify(fixed) === JSON.stringify({ "types.json": MARK + right["types.json"], "src/main.ty": right["src/main.ty"], "src/lib.ty": MARK + right["src/lib.ty"] }), "--fix: os arquivos", JSON.stringify(fixed));

// format removes it from a file that is already in the style, and --check reports it without writing.
const sources = { "src/main.ty": right["src/main.ty"]!, "src/lib.ty": right["src/lib.ty"]! };
const named = (one: { stdout: string }) => one.stdout.replaceAll("\r\n", "\n").replaceAll("\\", "/").split("\n").filter(Boolean).sort().join();
for (const args of [["format"], ["format", "src/main.ty", "src/lib.ty"]]) {
  const checked = outcome(right, MARK, [...args, "--check"]);
  expect(checked.exit === 1 && named(checked) === "src/lib.ty,src/main.ty" && checked.files["src/main.ty"]!.startsWith(MARK), `${args.join(" ")} --check`, JSON.stringify(checked));
  const styled = outcome(right, MARK, args);
  expect(styled.exit === 0 && named(styled) === "src/lib.ty,src/main.ty" && Object.entries(sources).every(([name, text]) => styled.files[name] === text), args.join(" "), JSON.stringify(styled));
  const clean = outcome(right, "", [...args, "--check"]);
  expect(clean.exit === 0 && clean.stdout === "", `${args.join(" ")} --check, sem BOM`, JSON.stringify(clean));
}

// Only one, and only at the start.
for (const [title, text, at] of [["dois", MARK + right["src/main.ty"]!, "1:1"], ["no meio", right["src/main.ty"]!.replace("\n\n", `\n${MARK}\n`), "2:1"]] as const) {
  const { exit, stdout } = outcome({ ...right, "src/main.ty": text }, MARK, ["check", "--json"]);
  const first = reportsOf(stdout)[0];
  expect(exit === 1 && first?.code === "T0101" && first.at.replaceAll("\\", "/") === `src/main.ty:${at}`, title, stdout);
}

rmSync(folder, { recursive: true });
console.log(`${checks} conferências, ${failures} falhas`);
process.exit(failures ? 1 : 0);
