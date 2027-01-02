// Only for a diagnosis: how the memory goes after more and more scopes.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
const root = join(import.meta.dirname, "..", "..");
mkdirSync(join(root, "out"), { recursive: true });
const program = join(root, "out", "ended1.exe");
const built = spawnSync(join(root, "build/windows-x64/types.exe"), ["build", join(root, "compiler/test/ended1.ty"), "-o", program], { encoding: "utf8" });
console.log(built.stderr);
const one = () => new Promise<void>((done) => {
  const child = spawn(program, []);
  let text = "";
  child.stdout.on("data", (data) => (text += data));
  child.on("close", () => { console.log(text.trimEnd()); done(); });
});
await Promise.all(Array.from({ length: 12 }, async () => { for (let i = 0; i < 4; i++) await one(); }));
process.exit(1);
