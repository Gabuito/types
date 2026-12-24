// Compila e roda heap.c, o teste do coletor em quatro threads, no Linux ou no Wine.
// Uso: node compiler/test/heap.ts [--wine] [--rounds VOLTAS]
import { spawnSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { exe, root, wine, workFolder } from "./system.ts";

const at = process.argv.indexOf("--rounds");
const rounds = at < 0 ? "1000000" : process.argv[at + 1]!;
const folder = workFolder("heap");
const program = join(folder, `heap${exe}`);
const source = join(import.meta.dirname, "heap.c");
const layout = readFileSync(join(root, "compiler/runtime/layout.inc"), "utf8");
const value = (name: string) => Number(layout.match(new RegExp(`^%define ${name}\\s+(0x[0-9a-f]+|\\d+)`, "m"))![1]);
const options = ["-O1", ...["RT_ENTRIES", "HOST_ENTRIES"].map((name) => `-D${name}=${value(name)}`)];
const built = wine
  ? spawnSync("x86_64-w64-mingw32-gcc", [...options, `-DTLS_IMPORT=${value("I_TlsAlloc") / 8}`, "-o", program, source], { stdio: "inherit" })
  : spawnSync("gcc", [...options, "-mno-red-zone", "-fno-stack-protector", "-fno-tree-loop-distribute-patterns",
    "-nostdlib", "-static", "-o", program, source], { stdio: "inherit" });
let code = built.status ?? 1;
if (code === 0) {
  const runtime = join(root, `build/seed/runtime-${wine ? "windows" : "linux"}.bin`);
  const command = [...(wine ? [...wine.prefix, wine.loader] : []), program, runtime, rounds];
  const result = spawnSync(command[0]!, command.slice(1), { encoding: "utf8", timeout: 600_000 });
  code = result.status ?? 1;
  process.stdout.write(result.stdout);
  if (code !== 0) console.log(`FALHOU: código ${result.status ?? result.signal} ${result.stderr}`);
}
rmSync(folder, { recursive: true });
process.exit(code);
