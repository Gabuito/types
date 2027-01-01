// Compiles and runs heap.c, the test of the collector in four threads, on Linux or on Wine: once
// alone and once together with the C library.
// Usage: node compiler/test/heap.ts [--wine] [--rounds ROUNDS]
import { spawnSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { exe, root, wine, workFolder } from "./system.ts";

const at = process.argv.indexOf("--rounds");
const rounds = at < 0 ? "1000000" : process.argv[at + 1]!;
const folder = workFolder("heap");
const source = join(import.meta.dirname, "heap.c");
const runtime = join(root, `build/seed/runtime-${wine ? "windows" : "linux"}.bin`);
const layout = readFileSync(join(root, "compiler/runtime/layout.inc"), "utf8");
const value = (name: string) => Number(layout.match(new RegExp(`^(?:%define|field) ${name},?\\s+(0x[0-9a-f]+|\\d+)`, "m"))![1]);
const options = ["-O1", ...["ENTRY_SIZE", "PLAN_MANAGED", "PLAN_PARTS", "PART_THREAD", "CONST_SIZE", "MANAGED_CODE", "TH_SIZE"].map((name) => `-D${name}=${value(name)}`), `-DTLS_FIELD=${value("D_TLS")}`, `-DHELD_FIELD=${value("D_HELD")}`];

function test(library: boolean): number {
  const program = join(folder, `heap${library ? "-c" : ""}${exe}`);
  const built = wine
    ? spawnSync("x86_64-w64-mingw32-gcc", [...options, ...(library ? ["-DLIBRARY"] : []), `-DIAT=${value("IAT_AT")}`, `-DTLS_IMPORT=${value("I_TlsSetValue")}`, `-DJOB_IMPORT=${value("I_QueryJob")}`,
      "-o", program, source], { stdio: "inherit" })
    : spawnSync("gcc", [...options, "-mno-red-zone", ...(library ? ["-DLIBRARY", "-pthread"] : ["-fno-stack-protector",
      "-fno-tree-loop-distribute-patterns", "-nostdlib", "-static"]), "-o", program, source], { stdio: "inherit" });
  if (built.status !== 0) return built.status ?? 1;
  const command = [...(wine ? [...wine.prefix, wine.loader] : []), program, runtime, rounds];
  const result = spawnSync(command[0]!, command.slice(1), { encoding: "utf8", timeout: 600_000 });
  process.stdout.write(result.stdout);
  if (result.status !== 0) console.log(`FALHOU: código ${result.status ?? result.signal} ${result.stderr}`);
  return result.status ?? 1;
}

const code = test(false) || test(true);
rmSync(folder, { recursive: true });
process.exit(code);
