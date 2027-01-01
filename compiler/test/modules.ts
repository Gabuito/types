// Programs of several files, with or without types.json, from modules.txt. A case has files, each
// one after a line "//// path", and what is expected, after "--- ": exit code and
// output, or an error. The error is at § and brings the message, the other position and the fix, if any:
// once applied, it makes the program accepted, or gives the error that the last line says. A line "$ " at the
// start of the case is the command, without which `run` of main.ty applies, or of the directory, if there is types.json.
// Then it checks system links, that the path of the machine does not go into the binary, and that files
// damaged at random never crash the compiler.
// Usage: node compiler/test/modules.ts [--wine] [--show] [--seed N] [--count N]
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, linkSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { applyFix, compiler, exe, windows, wine, workFolder, type Report } from "./system.ts";

const folder = workFolder("modules");
const show = process.argv.includes("--show"); // writes what the compiler said, for a new case
const launch = (args: string[], cwd: string) => run([...(wine ? [...wine.prefix, wine.loader] : []), compiler, ...args], "", { cwd, timeoutMs: 60_000 });
let failures = 0;
const everyFile: Map<string, string>[] = [];
const write = (at: string, files: Map<string, string>) => {
  for (const [path, body] of files) {
    mkdirSync(dirname(join(at, path)), { recursive: true });
    writeFileSync(join(at, path), body);
  }
};
const cases = readFileSync(join(import.meta.dirname, "modules.txt"), "utf8").split(/^=== /m).slice(1);
for (const [number, text] of cases.entries()) {
  const end = text.indexOf("\n");
  const title = text.slice(0, end);
  const split = text.indexOf("\n--- ");
  const expected = text.slice(split + 5).trimEnd();
  const [head, ...parts] = text.slice(end + 1, split + 1).split(/^\/\/\/\/ /m);
  const at = join(folder, String(number));
  const files = new Map<string, string>();
  let place = "";
  for (const part of parts) {
    const path = part.slice(0, part.indexOf("\n"));
    const body = part.slice(part.indexOf("\n") + 1);
    const mark = body.indexOf("§");
    if (mark >= 0) {
      const line = body.lastIndexOf("\n", mark) + 1;
      place = `${path}:${body.slice(0, mark).split("\n").length}:${Buffer.byteLength(body.slice(line, mark)) + 1}`;
    }
    files.set(path, body.replace("§", ""));
  }
  write(at, files);
  everyFile.push(files);
  const main = files.has("types.json") ? [] : ["main.ty"];
  let actual: string;
  if (/^T\d{4}/.test(expected)) {
    const result = launch(["check", ...main, "--json"], at);
    const report = result.exit === 1 ? (JSON.parse(result.stdout.split("\n", 1)[0]!) as Report & { also?: Report["related"] }) : null;
    if (report === null) actual = `código ${result.exit ?? result.failure}`;
    else {
      actual = `${report.code}${report.at === place ? "" : ` em ${report.at}, e não em ${place}`} ${report.message}`;
      for (const [name, other] of [["related", report.related], ["also", report.also]] as const) if (other) actual += `\n${name} ${other.at} ${other.message}`;
      if (report.fix) {
        const path = report.fix.at.replace(/:\d+:\d+$/, "");
        writeFileSync(join(at, path), applyFix(Buffer.from(files.get(path)!), report.fix, path));
        const again = launch(["check", ...main], at);
        actual += `\nfix ${again.exit === 0 ? "ok" : again.stderr.trim()}`;
      }
    }
  } else {
    const command = head!.startsWith("$ ") ? head!.slice(2).trim().split(" ") : ["run", ...main];
    const result = launch(command, at);
    actual = `${result.exit ?? result.failure}\n${result.stdout}${result.stderr}`.trimEnd();
    actual = actual.replace(/^( {2}\.\.\.) \d{4,} (more calls)$/m, "$1 MANY $2"); // depends on the size of the stack
  }
  if (show) console.log(`=== ${title}\n${actual}\n`);
  else if (actual !== expected) {
    failures++;
    console.log(`FALHOU ${title}\n  esperado: ${expected.replaceAll("\n", "\n    ")}\n  obtido:   ${actual.replaceAll("\n", "\n    ")}`);
  }
}
const expect = (name: string, actual: unknown, wanted: unknown) => {
  if (JSON.stringify(actual) === JSON.stringify(wanted)) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${JSON.stringify(wanted)}\n  obtido:   ${JSON.stringify(actual)}`);
};
const outcome = (args: string[], cwd: string) => {
  const { exit, failure, stdout, stderr } = launch(args, cwd);
  return `${exit ?? failure} ${stdout}${stderr}`;
};

// The path of the machine does not go into the binary, and the same program in another directory gives the same bytes.
const program = new Map([
  ["types.json", '{ "name": "loja", "version": "0.1.0", "main": "src/main.ty", "effects": ["io.out"] }'],
  ["src/main.ty", 'import { a } from "./lib/a.ty";\nimport { b } from "./b.ty";\nexport function main(): void uses io.out { print(a() + b()); }\n'],
  ["src/b.ty", 'import { n } from "./lib/n.ty";\nexport function b(): u32 { return n; }\n'],
  ["src/lib/a.ty", 'import { n } from "./n.ty";\nexport function a(): u32 { return n; }\n'],
  ["src/lib/n.ty", "export const n: u32 = 4;\n"],
]);
const binaries = ["uma-pasta", "outra-pasta-com-nome-maior"].map((name) => {
  const at = join(folder, name);
  write(at, program);
  expect(`build em ${name}`, outcome(["build", "-o", `out${exe}`], at), "0 ");
  return readFileSync(join(at, `out${exe}`));
});
expect("mesmos bytes em outra pasta", binaries[0]!.equals(binaries[1]!), true);
expect("a pasta no binário", binaries[1]!.includes("outra-pasta"), false);

// A link leads to the same module, and the message shows the real file.
if (!windows) {
  const at = join(folder, "uma-pasta");
  symlinkSync("lib", join(at, "src/shortcut"));
  symlinkSync("n.ty", join(at, "src/lib/number.ty"));
  symlinkSync(at, join(folder, "atalho"));
  symlinkSync("/etc", join(at, "src/system"));
  writeFileSync(join(at, "src/b.ty"), 'import { n } from "./shortcut/number.ty";\nexport function b(): u32 { return n; }\n');
  expect("atalhos", outcome(["run"], join(folder, "atalho")), "0 8\n");
  expect("atalhos, check", outcome(["check"], at), "0 ");
  writeFileSync(join(at, "src/lib/n.ty"), "export const n: u32 = 4;\nexport const x: u8 = 300;\n");
  expect("mensagem com atalho", outcome(["check"], at), "1 src/lib/n.ty:2:22: T0303 literal_out_of_range: `300` does not fit in `u8` (0 to 255)\n");
  writeFileSync(join(at, "src/lib/n.ty"), "export const n: u32 = 4;\n");
  writeFileSync(join(at, "src/b.ty"), 'import { n } from "./system/n.ty";\nexport function b(): u32 { return n; }\n');
  symlinkSync(join(folder, "outra-pasta-com-nome-maior/src/lib"), join(at, "src/outside"));
  expect("atalho para nada", outcome(["check"], at).slice(0, 25), "1 src/b.ty:1:19: T0204 mo");
  writeFileSync(join(at, "src/b.ty"), 'import { n } from "./outside/n.ty";\nexport function b(): u32 { return n; }\n');
  expect("atalho para fora do projeto", outcome(["check"], at), '1 src/b.ty:1:19: T0204 module_not_found: `./outside/n.ty` is outside of the folder of `types.json`\n');
}

// The output does not erase what the compiler read, whatever the path to it.
{
  const at = join(folder, "saída");
  write(at, program);
  const files = [...program].map(([name]) => name);
  const others = ["./types.json", "src/../types.json", join(at, "types.json"), "src/main.ty", "src/lib/../b.ty", "./src/lib/n.ty"];
  if (windows) others.push("TYPES.JSON", "Src\\Main.TY", "src\\lib\\N.ty");
  linkSync(join(at, "src/lib/n.ty"), join(at, "outro-nome"));
  others.push("outro-nome");
  if (!windows) {
    symlinkSync("src/b.ty", join(at, "atalho"));
    symlinkSync("src/lib", join(at, "pasta"));
    others.push("atalho", "pasta/a.ty");
  }
  const named = "2 types: the output cannot end in `.ty` or be called `types.json`: these are the names of what a program is written in\n";
  for (const output of others) {
    expect(`build -o ${output.replace(at, "PROJETO")}`, outcome(["build", "-o", output], at), /\.(ty|json)$/i.test(output) ? named : "2 types: the output cannot be one of the files of the program\n");
    for (const name of files) expect(`${name} depois de build -o ${output.replace(at, "PROJETO")}`, readFileSync(join(at, name), "utf8"), program.get(name));
  }
  // Nor what another program can read, whether it exists or not. Windows also opens `b.ty` by these names.
  for (const output of ["src/unused.ty", "src/UNUSED.Ty", "src/types.json", ...(windows ? ["src/b.ty.", "src/b.ty ", "src/b.ty::$DATA"] : [])]) expect(`build -o ${output}`, outcome(["build", "-o", output], at), named);
  writeFileSync(join(at, "src/notes.txt"), "um arquivo que não é de um programa\n");
  expect("build -o em outro arquivo", outcome(["build", "-o", "src/notes.txt"], at), "0 ");
}

// A `..` does not go past the root of the disk, and the right path from it leads to the file.
{
  const at = join(folder, "raiz");
  const path = `${"../".repeat(40)}${at.replaceAll("\\", "/").replace(/^(?:[A-Za-z]:)?\//, "")}/b.ty`;
  write(at, new Map([["main.ty", `import { b } from "${path}";\nexport function main(): void uses io.out { print(b); }\n`], ["b.ty", "export const b: u32 = 7;\n"]]));
  expect("acima da raiz", outcome(["run", "main.ty"], at), "0 7\n");
  // A path that is too long does not fit in the fix.
  writeFileSync(join(at, "main.ty"), `import { b } from "${"./".repeat(300_000)}B.ty";\nexport function main(): void { }\n`);
  const long = launch(["check", "main.ty", "--json"], at);
  expect("caminho longo demais", [long.exit, long.stdout.split("\n")[0]!.slice(0, 15), long.stdout.includes('"fix"'), long.stderr], [1, '{"code":"T0204"', false, ""]);
}

// The fix does not lead out of the project.
{
  const at = join(folder, "fora");
  write(at, new Map([...program].map(([name, text]) => [`dentro/${name}`, text])));
  writeFileSync(join(at, "b9.ty"), "export const b: u32 = 7;\n");
  writeFileSync(join(at, "dentro/src/main.ty"), 'import { b } from "../../B9.ty";\nexport function main(): void { }\n');
  const { stdout } = launch(["check", "--json"], join(at, "dentro"));
  const { code, fix } = JSON.parse(stdout.split("\n", 1)[0]!) as Report;
  expect("correção para fora do projeto", [code, fix], ["T0204", undefined]);
}

// The message says which file of the project cannot be read. The administrator reads everything, so, in that case,
// another user compiles.
if (!windows) {
  const at = join(folder, "fechado");
  write(at, program);
  writeFileSync(join(at, "src/closed.ty"), "", { mode: 0 });
  const other = process.getuid!() === 0 ? { uid: 65534, gid: 65534 } : {};
  copyFileSync(compiler, join(at, "types"));
  chmodSync(folder, 0o755);
  const unread = (name: string) => {
    const { status, stdout, stderr } = spawnSync(join(at, "types"), ["check"], { cwd: at, encoding: "utf8", ...other });
    expect(`${name} sem permissão`, `${status} ${stdout}${stderr}`, `2 types: cannot read ${name}\n`);
  };
  unread("src/closed.ty");
  chmodSync(join(at, "src/main.ty"), 0);
  unread("src/main.ty");
}

// Damaged files: an answer, never a crash. Draws a case and replaces, removes or repeats pieces.
const option = (name: string, other: number) => (process.argv.includes(name) ? Number(process.argv[process.argv.indexOf(name) + 1]) : other);
let state = option("--seed", 1) * 7919 + 1;
const below = (n: number) => {
  state = (state * 48271) % 2147483647;
  return Math.floor(state / 7) % n;
};
// Words that are names in one place and something else in another, and braces that join or separate declarations.
const traps = ["type", " type ", "main", "\ntype main;\n", " x64 ", " as ", " from ", "import ", "export ", "const type: u32 = ;\n", "\nconst main: u32 = 1;\n", "\ntype ",
  " type = ", " function type() ", " { ", " } ", " {\ntype main;\n", "\n{ type ", " default: main(); ", " default: const type: u32 = 1; print(type); ", "`", "${", "/*", "\""];
for (const name of ["rejected.txt", "rejected-1.txt", "rejected-2.txt", "programs-1.txt", "programs-2.txt"]) {
  for (const text of readFileSync(join(import.meta.dirname, name), "utf8").split(/^=== .*\n/m).slice(1)) {
    everyFile.push(new Map([["main.ty", `${text.replace(/^--- [^]*/m, "").replace("§", "").replace("#nomain\n", "")}export function main(): void { }\n`]]));
  }
}
const damaged = show ? 0 : option("--count", wine ? 100 : 6000);
for (let i = 0; i < damaged && failures < 5; i++) {
  const files = new Map(everyFile[below(everyFile.length)]!);
  const at = join(folder, `damaged${i}`);
  for (let n = 1 + (below(2) && below(3)); n > 0; n--) {
    const path = [...files.keys()][below(files.size)]!;
    let text = files.get(path)!;
    if (below(4) === 0) { // a declaration with one of these names, everywhere
      const names = [...text.matchAll(/\b(?:function|const|let|interface|class|type|case) (\w+)/g)].map((m) => m[1]!);
      const name = names[below(names.length)] ?? "main";
      text = text.replaceAll(new RegExp(`\\b${name}\\b`, "g"), ["type", "x64", "main", "from", "as", "test"][below(6)]!);
    }
    if (below(3) === 0) { // a default with statements inside, at the end of a switch, where it may not fit
      const statements = [...(text.match(/(?:const|let|return|try|throw)\b[^;{}]*;|\b\w+\([^;{}]*;/g) ?? []), "const zz: u32 = 1;", "main();", "{ const zz = \"a\"; }"];
      const starts = [...text.matchAll(/\bswitch \([^{]*\{/g)].map((m) => m.index + m[0].length);
      let end = starts[below(starts.length)] ?? text.length;
      for (let depth = 1; end < text.length && (depth -= text[end] === "}" ? 1 : text[end] === "{" ? -1 : 0) > 0;) end++;
      text = `${text.slice(0, end)}default: ${statements[below(statements.length)]} ${text.slice(end)}`;
    }
    if (below(4) === 0) { // a declaration without the value or the body
      const values = [...text.matchAll(/(?<=^(?:export )?(?:const|type|function|class|interface) [^\n]*)(= ?[^;\n]+|\{[^\n]*)/gm)];
      const value = values[below(values.length)];
      if (value) text = `${text.slice(0, value.index)}${["=", "{", "", "= {"][below(4)]!}${text.slice(value.index + value[0].length)}`;
    }
    if (text !== files.get(path) && below(4) !== 0) { // with only this mistake, the compiler goes further
      files.set(path, text);
      continue;
    }
    const words = text.match(/\w+|\s+|[^]/g) ?? [];
    const [from, to] = [below(words.length + 1), below(words.length + 1)];
    if (below(4) === 0) words.splice(from, 1 + below(4));
    else if (below(3) === 0) words.splice(to, below(2), traps[below(traps.length)]!);
    else words.splice(to, below(2), ...words.slice(from, from + 1 + below(6)));
    files.set(path, words.join(""));
  }
  write(at, files);
  for (const args of files.has("types.json") ? [["check"], ["check", "main.ty"]] : [["check", "main.ty"]]) {
    const result = launch(args, at);
    const right = result.exit === 0 || (result.exit === 1 && /^\S+:\d+:\d+: T\d{4} \w+: /.test(result.stderr) && !/:0:0:/.test(result.stderr)) || (result.exit === 2 && !files.has("main.ty") && args.length === 2);
    if (!right) {
      failures++;
      console.log(`FALHOU ${args.join(" ")}: ${result.exit ?? result.failure} ${result.stderr}\n${[...files].map(([name, text]) => `//// ${name}\n${text}`).join("\n")}`);
    }
  }
  rmSync(at, { recursive: true });
}
rmSync(folder, { recursive: true });
console.log(`${cases.length} casos, ${damaged} programas estragados, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
