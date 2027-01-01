// Makes the site, in out/web/, with the `types` of a published version, whose sum is checked.
// node web/build.ts [--version 0.7.0]: without it, the latest release. Needs curl and clang with wasm-ld.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { join } from "node:path";
import { execute, FOLDER, type Files } from "./system.ts";
import { makeSite } from "./site/site.ts";
import { parseArgs } from "node:util";
import { gzipSync } from "node:zlib";

const source = import.meta.dirname;
const out = join(source, "..", "out", "web");
const releases = "https://github.com/Gabuito/types/releases";
const { values: options } = parseArgs({ options: { version: { type: "string" } } });

function curl(...args: string[]): Buffer {
  return execFileSync("curl", ["-fsSL", "--retry", "3", ...args], { maxBuffer: 2 ** 26 });
}
const version =
  options.version ?? curl("-o", "/dev/null", "-w", "%{url_effective}", `${releases}/latest`).toString().split("/v").at(-1)!;
if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version)) throw new Error(`not a version: ${version}`);

const name = `types-${version}-linux-x64`;
const types = curl(`${releases}/download/v${version}/${name}`);
const sums = curl(`${releases}/download/v${version}/SHA256SUMS`).toString();
const sum = createHash("sha256").update(types).digest("hex");
if (!sums.split("\n").some((line) => line.split(/\s+\*?/).join(" ") === `${sum} ${name}`)) {
  throw new Error(`the sum of ${name} is not the published one`);
}

rmSync(out, { recursive: true, force: true });
const assets = join(out, "assets");
mkdirSync(assets, { recursive: true });
// Its own compression: GitHub Pages does not compress a file of this kind.
writeFileSync(join(assets, "types.bin"), gzipSync(types, { level: 9 }));
execFileSync("clang", [
  "--target=wasm32", "-O2", "-nostdlib", "-mbulk-memory", "-Wall", "-Wextra", "-Werror",
  "-Wno-shift-op-parentheses", "-Wno-bitwise-op-parentheses", "-Wno-sign-compare",
  "-Wl,--no-entry,--export-memory,--initial-memory=25165824,--max-memory=1073741824,-z,stack-size=65536",
  "-o", join(assets, "emulator.wasm"), join(source, "emulator.c"),
], { stdio: "inherit" });
for (const module of ["page", "agent", "docs", "compiler", "compile", "playground", "folder", "worker", "system"]) {
  const text = stripTypeScriptTypes(readFileSync(join(source, `${module}.ts`), "utf8"));
  writeFileSync(join(assets, `${module}.js`), text.replace(/(from "\.\/\w+)\.ts"/g, '$1.js"'));
}
const emulator = await WebAssembly.compile(readFileSync(join(assets, "emulator.wasm")));
makeSite(out, version, (args, given = {}) => {
  const files: Files = new Map(Object.entries(given).map(([path, text]) => [`${FOLDER}/${path}`, new TextEncoder().encode(text)]));
  const { exit, out: text, err } = execute(emulator, types, ["types", ...args], files, { ms: 60_000, output: 2 ** 24 });
  return { exit, text: text + err };
});
console.log(`out/web: types ${version}, ${sum}`);
