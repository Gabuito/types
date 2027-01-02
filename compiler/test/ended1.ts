// Only for a diagnosis: how the memory goes after more and more scopes.
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
const root = join(import.meta.dirname, "..", "..");
mkdirSync(join(root, "out"), { recursive: true });
const program = join(root, "out", "ended1.exe");
const built = spawnSync(join(root, "build/windows-x64/types.exe"), ["build", join(root, "compiler/test/ended1.ty"), "-o", program], { encoding: "utf8" });
console.log(built.stderr);
let all = "";
for (let i = 0; i < 20; i++) all += spawnSync(program, [], { encoding: "utf8" }).stdout;
console.log(all);
process.exit(1);
