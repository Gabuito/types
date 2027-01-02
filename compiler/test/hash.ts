// Compiles and runs hash.c, which checks the hash function with the published vectors.
// Usage: node compiler/test/hash.ts [--wine]
import { spawnSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { exe, root, wine, workFolder } from "./system.ts";

const folder = workFolder("hash");
const program = join(folder, `hash${exe}`);
const layout = readFileSync(join(root, "compiler/runtime/layout.inc"), "utf8");
const value = (name: string) => Number(layout.match(new RegExp(`^(?:%define|field) ${name},?\\s+(0x[0-9a-f]+|\\d+)`, "m"))![1]);
const names = ["ENTRY_SIZE", "PLAN_MANAGED", "CONST_SIZE", "IAT_AT", "MANAGED_CODE", "DATA_SIZE", "D_SECRET", "D_DRAWING", "D_TLS", "TH_SIZE"];
const built = spawnSync(wine ? "x86_64-w64-mingw32-gcc" : "gcc", ["-O1", ...names.map((name) => `-D${name}=${value(name)}`),
  `-DRANDOM_IMPORT=${value("I_GenRandom") + 1}`, "-o", program, join(import.meta.dirname, "hash.c"), ...(wine ? ["-lbcrypt"] : [])], { stdio: "inherit" });
let code = built.status ?? 1;
if (code === 0) {
  const command = [...(wine ? [...wine.prefix, wine.loader] : []), program, join(root, `build/seed/runtime-${wine ? "windows" : "linux"}.bin`)];
  const result = spawnSync(command[0]!, command.slice(1), { encoding: "utf8", timeout: 60_000 });
  code = result.status ?? 1;
  process.stdout.write(result.stdout);
  if (code !== 0) console.log(`FALHOU: código ${result.status ?? result.signal} ${result.stderr}`);
}
rmSync(folder, { recursive: true });
process.exit(code);
