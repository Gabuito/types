// Entradas corrompidas: estraga programas válidos e exige que o compilador recuse ou aceite,
// sem nunca travar nem cair, e que a semente recuse pelo mesmo motivo, na mesma posição.
// Uso: node compiler/test/mutate.ts [--seed N] [--count N]
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { applyFix, type Report } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "3000" } },
});
const root = resolve(import.meta.dirname, "../..");
const compiler = join(root, "build/linux-x64/types0");
const seedCompiler = join(root, "build/seed/types0");
const folder = mkdtempSync(join(tmpdir(), "types-mutate-"));
const sources = readdirSync(join(root, "tests/programs")).map((name) => readFileSync(join(root, "tests/programs", name, "main.ty"), "latin1"));
sources.push(...readFileSync(join(import.meta.dirname, "rejected.txt"), "latin1").split(/^=== .*\n/m).slice(1).map((text) => {
  const clean = text.replace(/^--- .*\n/gm, "").replace("\xc2\xa7", "").replace("#nomain\n", "");
  return clean.includes("function main") ? clean : `${clean}export function main(): void { }\n`;
}));
const words = sources.join(" ").match(/[A-Za-z_]\w*|\d[\w.]*|"[^"\n]*"|[^\s\w]+/g)!;

let state = Number(options.seed);
const below = (n: number) => {
  // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
};
// Posição, código e nome do erro. O texto da mensagem é próprio de cada compilador.
const reason = (text: string) => text.match(/^.*?:\d+:\d+: T\d{4} \w+/)?.[0] ?? text;
const seen: Record<string, number> = {};
let failures = 0;
let fixes = 0;
for (let i = 0; i < Number(options.count) && failures < 5; i++) {
  let text = sources[below(sources.length)]!;
  for (let n = below(3) ? 1 : 1 + below(4); n > 0; n--) {
    const at = below(text.length + 1);
    const size = below(below(4) === 0 ? 200 : 6);
    const kind = below(10) ? 3 + below(2) : below(3);
    if (kind === 0) text = text.slice(0, at) + text.slice(at + size);
    else if (kind === 1) text = text.slice(0, at) + String.fromCharCode(below(256)) + text.slice(at + 1);
    else if (kind === 2) text = text.slice(0, at) + text.slice(at, at + size) + text.slice(at);
    else {
      // troca uma palavra inteira, o que passa do analisador léxico
      const found = [...text.matchAll(/[A-Za-z_]\w*|\d[\w.]*|[^\s\w]+/g)];
      if (!found.length) continue;
      const target = found[below(found.length)]!;
      const word = words[below(words.length)]!;
      text = text.slice(0, target.index) + word + text.slice(target.index + (kind === 3 ? target[0].length : 0));
    }
  }
  const file = join(folder, "case.ty");
  writeFileSync(file, text, "latin1");
  // A semente não confere a marca ref na chamada: a comparação é depois de aplicar as correções.
  for (let n = 0; n < 100; n++) {
    const { status, stdout } = spawnSync(compiler, ["check", file, "--json"], { encoding: "utf8", timeout: 5000 });
    const fix = status === 1 ? (JSON.parse(stdout) as Report).fix : undefined;
    if (!fix) break;
    fixes++;
    text = applyFix(Buffer.from(text, "latin1"), fix, file).toString("latin1");
    writeFileSync(file, text, "latin1");
  }
  const result = spawnSync(compiler, ["build", file, "-o", join(folder, "case")], { encoding: "utf8", timeout: 5000 });
  const wanted = spawnSync(seedCompiler, ["check", file], { encoding: "utf8", timeout: 5000 });
  const code = result.status === 1 ? result.stderr.match(/T\d{4}/)?.[0] : result.status;
  seen[String(code)] = (seen[String(code)] ?? 0) + 1;
  if (result.signal || ![0, 1, 3].includes(result.status!) || code === undefined || result.status !== wanted.status || reason(result.stderr) !== reason(wanted.stderr)) {
    failures++;
    const kept = join(tmpdir(), `types-mutate-${options.seed}-${i}.ty`);
    writeFileSync(kept, text, "latin1");
    console.log(`FALHOU ${kept}: ${result.signal ?? result.status} ${result.stderr.slice(0, 200)}; semente: ${wanted.signal ?? wanted.status} ${wanted.stderr.slice(0, 200)}`);
  }
}
rmSync(folder, { recursive: true });
console.log(`${options.count} entradas, ${failures} falhas, ${fixes} correções aplicadas: ${JSON.stringify(seen)}`);
process.exit(failures ? 1 : 0);
