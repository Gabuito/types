// Compiles and runs hash.c, which checks the hash function with the published vectors.
// Usage: node compiler/test/hash.ts [--wine]
//      node compiler/test/hash.ts --save FILE, which only compiles it for Windows
//      node compiler/test/hash.ts --probe FILE, on a real Windows, with the one of --save: there is no C compiler there
import { spawnSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { exe, root, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({ options: { wine: { type: "boolean" }, save: { type: "string" }, probe: { type: "string" } } });
const native = process.platform === "win32";
const windows = native || wine !== null || options.save !== undefined;
const folder = workFolder("hash");
const program = resolve(options.save ?? options.probe ?? join(folder, `hash${exe}`));
const layout = readFileSync(join(root, "compiler/runtime/layout.inc"), "utf8");
const value = (name: string) => Number(layout.match(new RegExp(`^(?:%define|field) ${name},?\\s+(0x[0-9a-f]+|\\d+)`, "m"))![1]);
const names = ["ENTRY_SIZE", "PLAN_MANAGED", "CONST_SIZE", "IAT_AT", "MANAGED_CODE", "DATA_SIZE", "D_SECRET", "D_DRAWING", "D_TLS", "TH_SIZE"];
const built = options.probe !== undefined ? { status: 0 } : spawnSync(windows ? "x86_64-w64-mingw32-gcc" : "gcc", ["-O1", ...(options.save === undefined ? [] : ["-static"]), ...names.map((name) => `-D${name}=${value(name)}`),
  `-DRANDOM_IMPORT=${value("I_GenRandom") + 1}`, "-o", program, join(import.meta.dirname, "hash.c"), ...(windows ? ["-lbcrypt"] : [])], { stdio: "inherit" });
let code = built.status ?? 1;
if (code === 0 && options.save === undefined) {
  const command = [...(wine ? [...wine.prefix, wine.loader] : []), program, join(root, `build/seed/runtime-${windows ? "windows" : "linux"}.bin`)];
  const result = spawnSync(command[0]!, command.slice(1), { encoding: "utf8", timeout: 60_000 });
  code = result.status ?? 1;
  process.stdout.write(result.stdout);
  if (code !== 0) console.log(`FALHOU: código ${result.status ?? result.signal} ${result.stderr}`);
}
rmSync(folder, { recursive: true });
process.exit(code);
