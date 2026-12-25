// Monta uma pasta com tudo o que um computador real precisa para testar este commit:
// só Node 20.11 ou mais novo, sem clang, NASM, npm nem suporte do Node a TypeScript.
// node tools/kit.ts PASTA; lá, node tools/compare.js --rounds 30
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { join, resolve } from "node:path";
import { git, root } from "./lib/git.ts";
import { copyLicense } from "./lib/license.ts";
import { type Target, compileReference, levels, names, programSource, referenceFile } from "./lib/references.ts";
import { run } from "./lib/process.ts";

const argument = process.argv[2];
if (!argument) throw new Error("uso: node tools/kit.ts PASTA");
const out = resolve(argument);
if (existsSync(out)) throw new Error(`${out} já existe`);
if (git("status", "--porcelain") !== "") throw new Error("há mudanças sem commit");

rmSync(join(root, "build"), { recursive: true, force: true });
const built = run(["bash", join(root, "compiler", "build.sh")]);
if (built.exit !== 0) throw new Error(built.stderr);

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "COMMIT"), `${git("rev-parse", "HEAD")}\n`);
copyLicense(root, out);
cpSync(join(root, "package.json"), join(out, "package.json"));
cpSync(join(root, "tests"), join(out, "tests"), { recursive: true });
cpSync(join(root, "compiler", "test"), join(out, "compiler", "test"), { recursive: true });
cpSync(join(root, "tools", "compare.ts"), join(out, "tools", "compare.ts"));
cpSync(join(root, "tools", "lib"), join(out, "tools", "lib"), { recursive: true });

// Vira JavaScript só trocando tipos por espaços; as linhas e o código são os mesmos.
for (const entry of readdirSync(out, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith(".ts")) continue;
  const file = join(entry.parentPath, entry.name);
  const script = stripTypeScriptTypes(readFileSync(file, "utf8")).replaceAll('.ts"', '.js"');
  writeFileSync(file.replace(/\.ts$/, ".js"), script);
  rmSync(file);
}

for (const [target, compiler] of [
  ["linux-x64", "types"],
  ["windows-x64", "types.exe"],
] satisfies [Target, string][]) {
  mkdirSync(join(out, "build", target), { recursive: true });
  cpSync(join(root, "build", target, compiler), join(out, "build", target, compiler));
  // O código do compilador, que os testes dele também compilam.
  const stage = join("build", "stages", target.replace("-x64", ""), "types.ty");
  cpSync(join(root, stage), join(out, stage));
  const folder = join(out, "references", target);
  mkdirSync(folder, { recursive: true });
  for (const program of names(join(root, "tests", "programs"))) {
    for (const level of levels) {
      // Sem bibliotecas externas, para não depender da versão da libc de lá.
      const file = join(folder, referenceFile(program, level, target));
      const { exit, stderr } = compileReference(programSource(join(root, "tests"), program), level, target, file, ["-static"]);
      if (exit !== 0) throw new Error(stderr);
    }
  }
}
console.log(`kit do commit ${git("rev-parse", "--short", "HEAD")} em ${out}`);
