// A million keys that collide in a table without a secret have to take at most 2 times as long as a
// million random keys of the same length. The colliding ones are made of "Aa" and "BB", which have
// the same value in every function that adds each byte to the total multiplied by 31.
// Usage: node compiler/test/collisions.ts [--wine]
import { spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { compiler, exe, wine, workFolder } from "./system.ts";

const source = `
function main(): void uses io.out, os.args {
  const how = args()[0];
  const pairs: string[] = [];
  let seed: u32 = 1;
  while (pairs.length < 1024) {
    let text = "";
    for (let i: usize = 0; i < 10; i++) {
      seed = wrap<u32>(u64(seed) * 48271 % 2147483647);
      text += how === "random" ? RANDOM[usize(seed / 7) % RANDOM.length] : ((pairs.length >> i) & 1) === 0 ? "Aa" : "BB";
    }
    pairs.push(text);
  }
  const map = new Map<string, u32>();
  let total: usize = 0;
  for (const a of pairs) {
    for (const b of pairs) {
      const key = a + b;
      total += key.length;
      if (how !== "none") map.set(key, 1);
    }
  }
  print(\`\${total} \${map.size}\`);
}
`;
const folder = workFolder("collisions");
const file = join(folder, "keys.ty");
const program = join(folder, `keys${exe}`);
const alphabet = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"];
const random = alphabet.flatMap((a) => alphabet.map((b) => `"${a}${b}"`));
writeFileSync(file, source.replace("function main", "export function main").replace('  const pairs', `  const RANDOM: string[] = [${random.join(", ")}];\n  const pairs`));
const command = wine ? [...wine.prefix, wine.loader] : [];
const run = (line: string[]) => spawnSync([...command, ...line][0]!, [...command, ...line].slice(1), { encoding: "utf8", timeout: 120_000 });
const built = run([compiler, "build", file, "-o", program]);
let failed = built.status !== 0;
if (failed) console.log(`FALHOU: ${built.stderr}`);
const best: Record<string, number> = {};
for (let round = 0; round < 5 && !failed; round++) {
  for (const [how, size] of [["none", 0], ["random", 1 << 20], ["colliding", 1 << 20]] as const) {
    const start = performance.now();
    const result = run([program, how]);
    best[how] = Math.min(best[how] ?? Infinity, performance.now() - start);
    if (result.status !== 0 || result.stdout !== `${40 * 2 ** 20} ${size}\n`) {
      failed = true;
      console.log(`FALHOU ${how}: ${result.status ?? result.signal} ${result.stdout}${result.stderr}`);
    }
  }
}
rmSync(folder, { recursive: true });
if (!failed) {
  // Making the keys, without storing them, costs the same in both cases and does not count.
  const [random, colliding] = [best.random! - best.none!, best.colliding! - best.none!];
  failed = colliding > 2 * random;
  console.log(`${failed ? "FALHOU: " : ""}inserir 2^20 chaves sorteadas: ${random.toFixed(0)} ms; feitas para colidir: ${colliding.toFixed(0)} ms; ${(colliding / random).toFixed(2)} vez`);
}
process.exit(failed ? 1 : 0);
