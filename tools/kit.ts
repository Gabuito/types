// Builds a directory with everything that a real computer needs to test this commit:
// only Node 20.11 or newer, without clang, NASM, npm or Node support for TypeScript.
// node tools/kit.ts DIR; there, node tools/compare.js --rounds 30
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { git, root } from "./lib/git.ts";
import { copyLicense } from "./lib/license.ts";
import { type Target, compileReference, levels, names, programSource, referenceFile } from "./lib/references.ts";
import { run } from "./lib/process.ts";
import type { Results } from "./lib/model.ts";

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
for (const file of ["package.json", "version.json"]) cpSync(join(root, file), join(out, file));
// What the compiler's tests read from the repository.
for (const file of ["compiler/src/defs.ty", "compiler/src/image.ty", "compiler/runtime/layout.inc"]) cpSync(join(root, file), join(out, file));
cpSync(join(root, "compiler", "lib"), join(out, "compiler", "lib"), { recursive: true });
cpSync(join(root, "docs"), join(out, "docs"), { recursive: true });
cpSync(join(root, "tests"), join(out, "tests"), { recursive: true });
rmSync(join(out, "tests", "tokens"), { recursive: true }); // only their tokens are counted, and no test reads them
cpSync(join(root, "examples"), join(out, "examples"), { recursive: true });
cpSync(join(root, "compiler", "test"), join(out, "compiler", "test"), { recursive: true });
// These need clang and put the runtime in executable memory, which a real computer should not run.
for (const file of ["heap.c", "heap.ts", "hash.c", "hash.ts"]) rmSync(join(out, "compiler", "test", file));
cpSync(join(root, "tools", "compare.ts"), join(out, "tools", "compare.ts"));
cpSync(join(root, "tools", "lib"), join(out, "tools", "lib"), { recursive: true });

// Becomes JavaScript just by replacing types with spaces; the lines and the code are the same.
for (const entry of readdirSync(out, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith(".ts")) continue;
  const file = join(entry.parentPath, entry.name);
  const script = stripTypeScriptTypes(readFileSync(file, "utf8")).replaceAll('.ts"', '.js"');
  writeFileSync(file.replace(/\.ts$/, ".js"), script);
  rmSync(file);
}

// The project of the compiler, which its tests also compile.
const project = join("build", "stages", "compiler");
cpSync(join(root, project), join(out, project), { recursive: true });
for (const [target, compiler] of [
  ["linux-x64", "types"],
  ["windows-x64", "types.exe"],
] satisfies [Target, string][]) {
  mkdirSync(join(out, "build", target), { recursive: true });
  cpSync(join(root, "build", target, compiler), join(out, "build", target, compiler));
  const folder = join(out, "references", target);
  mkdirSync(folder, { recursive: true });
  for (const program of names(join(root, "tests", "programs"))) {
    for (const level of levels) {
      // Without external libraries, so as not to depend on the libc version there.
      const file = join(folder, referenceFile(program, level, target));
      const { exit, stderr } = compileReference(programSource(join(root, "tests"), program), level, target, file, ["-static"]);
      if (exit !== 0) throw new Error(stderr);
    }
  }
}
// Outside the repository, as on a computer that only received the kit: a missing file shows up here.
const base = mkdtempSync(join(tmpdir(), "types-kit-"));
chmodSync(base, 0o755); // modules.ts compiles as another user, who has to be able to get here
try {
  const copy = join(base, "kit");
  cpSync(out, copy, { recursive: true });
  const tried = run([process.execPath, join(copy, "tools", "compare.js"), "--rounds", "1"], "", { timeoutMs: 3_600_000 });
  const file = join(copy, "out", "results.json");
  if (tried.failure || !existsSync(file)) throw new Error(`o kit não rodou: ${tried.failure ?? ""} ${tried.stderr}`);
  const results: Results = JSON.parse(readFileSync(file, "utf8"));
  const failed = [
    ...results.checks.filter((check) => check.subject === "types" && check.status !== "pass").map((check) => check.id),
    ...(results.compilerTests ?? [{ name: "testes do compilador", ok: null, detail: "não rodaram" }])
      .filter((test) => test.ok !== true).map((test) => `${test.name}: ${test.detail}`),
  ];
  if (failed.length > 0) throw new Error(`o kit falhou fora do repositório:\n${failed.join("\n")}`);
} finally {
  rmSync(base, { recursive: true, force: true });
}
console.log(`kit do commit ${git("rev-parse", "--short", "HEAD")} em ${out}`);
