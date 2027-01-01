// Checks types guide: compiles and runs each example of guide.md, with what the line says that it writes
// (`// -> x`) and each refusal that it cites (`// error T0302`), compares the std signatures with
// what the module exports, asks for each section and checks the size of the text.
// Usage: node compiler/test/guide.ts [--wine] [--work DIR] [--tokens N]
// The number of tokens comes from o200k_base, which is not part of the repository: after changing the text,
// whoever counted it passes --tokens N, and the file guide.tokens keeps the number with the hash of the text.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler, root, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({ options: { wine: { type: "boolean" }, work: { type: "string" }, tokens: { type: "string" } } });
const MOST_TOKENS = 8000;
const folder = workFolder("guide");
const text = readFileSync(join(root, "compiler/guide.md"), "utf8").replaceAll("\r\n", "\n");
let failures = 0;
let checks = 0;
const expect = (ok: boolean, title: string, detail = "") => {
  checks++;
  if (ok) return;
  failures++;
  console.log(`FALHOU ${title}${detail && `\n${detail}`}`);
};
const types = (args: string[], cwd = folder, stdin = "") => {
  const command = [compiler, ...args];
  return run(wine ? [...wine.prefix, wine.loader, ...command] : command, stdin, { cwd });
};
const said = (one: { stdout: string; stderr: string }) => `${one.stdout}${one.stderr}`.replaceAll("\r\n", "\n");

// ------------------------------------------------------------------ exemplos

// What an example writes when it does not say so, with the input it receives.
const inputs: Record<string, [stdin: string, stdout: string]> = {
  "interface Reading {": ["porto 11.5\n\nfaro 19\nporto 12.25\n", "porto: 12.3\nfaro: 19.0\n"],
};
const isError = /\/\/ error (T\d{4})$/;
const blocks = [...text.matchAll(/(?:^`(src\/\w+\.ty)`:\n\n)?^```(\w*)\n([^]*?)^```$/gm)].map((m) => ({ path: m[1], language: m[2]!, code: m[3]!, line: text.slice(0, m.index).split("\n").length }));
const project = JSON.parse(blocks.find((one) => one.language === "json")!.code) as { main: string };
const several = blocks.filter((one) => one.path !== undefined);

for (const block of blocks.filter((one) => one.language === "ts" && one.path === undefined)) {
  const title = `linha ${block.line}: ${block.code.split("\n")[0]}`;
  const lines = block.code.trimEnd().split("\n");
  // An example is a program, only declarations or the body of a function.
  const [before, after] = /^export function main\(/m.test(block.code) ? ["", ""] : /^(function|interface|import|type|class) /.test(block.code)
    ? ["", "\nexport function main(): void {}\n"] : ["export function main(): void uses io.out {\n", "\n}\n"];
  const shift = before.split("\n").length;
  const file = join(folder, "main.ty");
  const kept = lines.map((line) => (isError.test(line) ? "" : line));
  writeFileSync(file, before + kept.join("\n") + after);
  const checked = types(["check", "main.ty"]);
  expect(checked.exit === 0, title, said(checked));
  if (checked.exit === 0) {
    const [stdin, stdout] = inputs[lines[0]!] ?? ["", kept.flatMap((line) => /\/\/ -> (.*)$/.exec(line)?.[1] ?? []).map((line) => `${line}\n`).join("")];
    const ran = types(["run", "main.ty"], folder, stdin);
    expect(said(ran) === stdout && ran.exit === 0, `${title} (saída)`, `esperado:\n${stdout}obtido (${ran.exit}):\n${said(ran)}`);
  }
  for (const [i, line] of lines.entries()) {
    const code = isError.exec(line)?.[1];
    if (code === undefined) continue;
    writeFileSync(file, before + kept.with(i, line).join("\n") + after);
    const refused = types(["check", "main.ty"]);
    const errors = [...said(refused).matchAll(/main\.ty:(\d+):\d+: (T\d{4}) /g)].map((m) => `${m[1]} ${m[2]}`);
    expect(refused.exit === 1 && errors.join() === `${i + shift} ${code}`, `${title} (recusa da linha ${i + 1})`, `esperado ${i + shift} ${code}, obtido:\n${said(refused)}`);
  }
}

// The project, which has one file per example.
const place = join(folder, "project");
for (const block of several) {
  mkdirSync(dirname(join(place, block.path!)), { recursive: true });
  writeFileSync(join(place, block.path!), block.code);
}
writeFileSync(join(place, "types.json"), JSON.stringify(project));
const output = several.flatMap((one) => [...one.code.matchAll(/\/\/ -> (.*)$/gm)].map((m) => `${m[1]}\n`)).join("");
const ran = types(["run"], place);
expect(ran.exit === 0 && said(ran) === output, "o projeto de exemplo", said(ran));
const tested = types(["test"], place);
expect(tested.exit === 0 && /\b1 passed/.test(said(tested)), "os testes do projeto de exemplo", said(tested));

// ------------------------------------------------------------------ what the text cites

// Every error and defect code that the text cites exists, with the name that it gives.
const names = new Map([...["types-0", "types-1", "types-2", "types-3", "types-4", "types-5"].map((name) => readFileSync(join(root, `docs/${name}.md`), "utf8")).join("\n").matchAll(/`([TD]\d{4})` \| `(\w+)`/g)].map((m) => [m[1]!, m[2]!]));
for (const [, code, name] of text.matchAll(/`([TD]\d{4})`(?: (\w+_\w+))?/g)) {
  expect(names.has(code!) && (name === undefined || names.get(code!) === name), `${code} ${name ?? ""}`, `na norma: ${names.get(code!) ?? "não existe"}`);
}

// ------------------------------------------------------------------ the commands

const version = (JSON.parse(readFileSync(join(root, "version.json"), "utf8")) as { version: string }).version;
const whole = types(["guide"]);
expect(whole.exit === 0 && said(whole) === `# Types ${version}\n\n${text.trim()}\n`, "types guide imprime guide.md com a versão", said(whole).slice(0, 200));
const modules = readdirSync(join(root, "compiler/std")).filter((name) => name.endsWith(".ty")).map((name) => name.slice(0, -3)).sort();
for (const name of modules) {
  // memory.raw is only between the files of std: whoever calls the function does not declare it, so the page does not show it.
  const source = readFileSync(join(root, `compiler/std/${name}.ty`), "utf8").replaceAll("\r\n", "\n").replaceAll(", memory.raw {", " {").replaceAll(" uses memory.raw {", " {");
  const shown = types(["guide", `std/${name}`]);
  const page = said(shown);
  expect(shown.exit === 0 && page.startsWith(`# std/${name}\n\n`), `types guide std/${name}`, page.slice(0, 200));
  expect(!page.includes("memory.raw"), `std/${name}: mostra memory.raw`);
  expect(text.includes(`\`std/${name}\``), `guide.md não cita std/${name}`);
  const exported = [...source.matchAll(/^export (function|class|interface|type|const) (\w+)/gm)];
  const listed = [...page.matchAll(/^(function|class|interface|type|const) (\w+)/gm)];
  expect(exported.map((m) => m[2]).join() === listed.map((m) => m[2]).join(), `types guide std/${name}: as declarações`, listed.map((m) => m[2]).join());
  for (const [, kind, word] of listed) {
    if (kind !== "type") expect(new RegExp(`^// .+\\n${kind} ${word}\\b`, "m").test(page), `std/${name}: ${word} não tem a linha que o explica`);
    if (kind === "function") {
      expect([...page.matchAll(new RegExp(`^function ${word}\\b.*(?=;$)`, "gm"))].every(([line], i) => source.includes(`export ${line} {\n`) || source.includes(`\n//: ${line};\n`)) && page.includes(`function ${word}`), `std/${name}: a assinatura de ${word}`);
      expect(new RegExp(`\\b${word}\\b`).test(text), `guide.md não cita ${word}, de std/${name}`);
    }
  }
}
// The file methods, each called as its signature says.
const files = said(types(["guide", "std/fs"]));
const methods = [...files.matchAll(/^  (\w+)\(([^)]*)\): (.*) throws FileFailed uses fs\.\w+;$/gm)].map((m) => ({ name: m[1]!, types: m[2]!.split(", ").filter(Boolean).map((one) => one.split(": ")[1]!), result: m[3]! }));
expect(methods.map((one) => one.name).join() === "read,readLine,write,flush,sync", "os métodos dos arquivos", files);
const calls = methods.map((one, i) => {
  const call = `try ${one.name.startsWith("read") ? "input" : "output"}.${one.name}(${one.types.map((type) => (type === "string" ? `"x"` : "1")).join(", ")})`;
  return one.result === "void" ? `${call};` : `const v${i}: ${one.result} = ${call}; print(v${i} ?? "-");`;
});
writeFileSync(join(folder, "main.ty"), `import { closeFile, createFile, openRead } from "std/fs";
export function main(): void uses io.out, fs.read, fs.write {
  try {
    const output = try createFile("a.txt");
    ${calls.filter((one) => one.includes("output")).join("\n    ")}
    try closeFile(output);
    const input = try openRead("a.txt");
    ${calls.filter((one) => one.includes("input")).join("\n    ").replaceAll(/print\((v\d+) \?\? "-"\)/g, (all, name: string) => (methods[Number(name.slice(1))]!.result.includes("null") ? all : `print(${name})`))}
  } catch (e) { switch (e.kind) { case "FileFailed": print(e.reason); break; } }
}
`);
const used = types(["run", "main.ty"]);
expect(said(used) === "x\n-\n", "os métodos como o guide os mostra", said(used));

// A section by its title, in any case and with or without quotes, or the passages that have all the words.
const titles = [...text.replace(/^```[^]*?^```$/gm, "").matchAll(/^## (.+)$/gm)].map((m) => m[1]!);
expect(text.includes(`\n\nSections, each shown alone by \`types guide NAME\`: ${titles.join("; ")}.\n\n`), "guide.md lista as suas seções");
const pieces = titles.map((title, i) => {
  const start = text.indexOf(`\n## ${title}\n`) + 1;
  const end = i + 1 < titles.length ? text.indexOf(`\n## ${titles[i + 1]}\n`) : text.length;
  return text.slice(start, end).trim();
});
for (const [i, title] of titles.entries()) {
  for (const args of [[title], title.toUpperCase().split(" ")]) {
    const shown = types(["guide", ...args]);
    expect(shown.exit === 0 && said(shown) === `${pieces[i]}\n`, `types guide ${args.join(" ")}`, said(shown).slice(0, 200));
  }
}
// The start is enough, if only one section has it, with what a shell or a copy leaves around the words.
for (const [args, title] of [
  [["Projects"], "Projects and tests"], [["projects", "and"], "Projects and tests"], [['"Projects and tests"'], "Projects and tests"], [['"Projects', "and", 'tests"'], "Projects and tests"],
  [["Arrays,"], "Arrays, Map and Set"], [["Arrays"], "Arrays, Map and Set"], [["Arrays", "Map", "and", "Set"], "Arrays, Map and Set"], [["'objects, null'"], "Objects, null and unions"], [["`Text`."], "Text"],
] as const) {
  const shown = types(["guide", ...args]);
  expect(shown.exit === 0 && said(shown) === `${pieces[titles.indexOf(title)]}\n`, `types guide ${args.join(" ")}`, said(shown).slice(0, 200));
}
expect(said(types(["guide", "'std/fs'"])) === said(types(["guide", "std/fs"])), "types guide 'std/fs', com aspas");
const row = text.split("\n").find((line) => line.startsWith("| `T0310` "))!;
for (const args of [["T0310", "possibly_null"], ["POSSIBLY_NULL t0310"], ["possibly_null"], ['"T0310"']]) {
  const shown = said(types(["guide", ...args]));
  expect(shown === `## Frequent refusals\n${row}\n`, `types guide ${args.join(" ")}`, shown);
}
for (const word of ["the", "fs", "const"]) { // a common word does not bring the whole guide
  const shown = types(["guide", word]);
  const known = said(shown).trimEnd().split("\n").every((line) => text.includes(line) || /^\(\d+ more: /.test(line));
  expect(shown.exit === 0 && known && Buffer.byteLength(said(shown)) < 5000, `types guide ${word}`, said(shown));
}
for (const args of [["sockets"], ["constx", "const"], [""], [" "]]) {
  const shown = types(["guide", ...args]);
  expect(shown.exit === 2 && shown.stdout === "" && shown.stderr.includes(`The sections are: ${titles.join("; ")}`), `types guide ${args.join(" ")}, sem nada`, said(shown));
}
expect(said(types(["help"])).endsWith(`\nThe sections are: ${titles.join("; ")}\n`), "types help lista as seções");

for (const args of [["std/none"], ["std/internal/bytes"], ["--all"], ["Text", "--all"], ["std/fs", "std/json"]]) {
  const wrong = types(["guide", ...args]);
  expect(wrong.exit === 2 && wrong.stdout === "" && wrong.stderr !== "", `types guide ${args.join(" ")}`, said(wrong));
}

// ------------------------------------------------------------------ the size

const record = join(import.meta.dirname, "guide.tokens");
const hash = createHash("sha256").update(text).digest("hex");
if (options.tokens !== undefined) writeFileSync(record, `${options.tokens} ${hash}\n`);
const [tokens, of] = readFileSync(record, "utf8").trim().split(" ");
expect(of === hash, "guide.md mudou: conte os tokens de novo e passe --tokens N");
expect(Number(tokens) <= MOST_TOKENS, `guide.md tem ${tokens} tokens, e o limite é ${MOST_TOKENS}`);

// ------------------------------------------------------------------ what left in 0.4.0

for (const [name, line] of [["query", "use `types signatures` and read the file"], ["edit", "change the file and run `types check`"]] as const) {
  for (const args of [[name], [name, "main", "main.ty"], [name, "--batch", "--json"]]) {
    const { exit, stdout, stderr } = types(args);
    const shown = [exit, stdout, stderr.replaceAll("\r\n", "\n")];
    expect(JSON.stringify(shown) === JSON.stringify([2, "", `types: \`types ${name}\` left in 0.4.0: ${line}\n`]), `types ${args.join(" ")}`, JSON.stringify(shown));
  }
  for (const args of [["help"], ["guide"], []]) expect(!said(types(args)).includes(`types ${name}`), `types ${args.join(" ")} não cita ${name}`);
}

rmSync(folder, { recursive: true, force: true });
console.log(`${checks} conferências, ${failures} falhas; ${tokens} tokens`);
process.exit(failures ? 1 : 0);
