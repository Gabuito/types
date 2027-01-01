// The time of each Math function against that of this system's C library (gcc -O2), on the same 4,096 arguments, in
// nanoseconds per call: the smallest of seven times, without that of the empty loop. It only measures: there is no target. It
// needs the machine free. Usage: node compiler/test/math-speed.ts [--seed N]
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { drawn, setSeed } from "./math-cases.ts";
import { NAMES } from "./math-reference.ts";
import { compiler, workFolder } from "./system.ts";

const { values: options } = parseArgs({ options: { seed: { type: "string", default: "1" } } });
const folder = workFolder("math-speed");
const SIZE = 4096, ROUNDS = 1000;
setSeed(options.seed);

const types = (name: string, type: string): string => {
  const call = name === "" ? "x[i] + y[i]" : name === "pow" ? "Math.pow(x[i], y[i])" : `Math.${name}(x[i])`;
  return `import { elapsed } from "std/time";
function run(x: readonly ${type}[], y: readonly ${type}[]): ${type} {
  let sum: ${type} = 0;
  for (let r: u32 = 0; r < ${ROUNDS}; r++) { for (let i: usize = 0; i < x.length && i < y.length; i++) { sum = sum + ${call}; } }
  return sum;
}
function next(): f64 { try { return parse<f64>((try readLine()) ?? "") ?? 0; } catch (e) { switch (e.kind) { case "ReadFailed": return 0; } } }
export function main(): void uses io.out, io.in, time.read {
  const x: ${type}[] = []; const y: ${type}[] = [];
  for (let i: u32 = 0; i < ${SIZE}; i++) { x.push(${type === "f32" ? "f32(next())" : "next()"}); y.push(${type === "f32" ? "f32(next())" : "next()"}); }
  let best: f64 = 1000000000000.0; let sum: ${type} = 0;
  for (let k: u32 = 0; k < 7; k++) {
    const start = elapsed(); sum = sum + run(x, y); const time = f64(elapsed() - start) / 1000000.0;
    if (time < best) { best = time; }
  }
  print(\`\${best} \${sum}\`);
}
`;
};
const c = (name: string, type: string): string => {
  const real = type === "f32" ? "float" : "double", fn = name + (type === "f32" ? "f" : "");
  const call = name === "" ? "x[i] + y[i]" : name === "pow" ? `${fn}(x[i], y[i])` : `${fn}(x[i])`;
  return `#include <math.h>
#include <stdio.h>
#include <time.h>
static ${real} x[${SIZE}], y[${SIZE}];
static double now(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1e3 + t.tv_nsec / 1e6; }
__attribute__((noinline)) static ${real} run(void) { ${real} sum = 0; for (int r = 0; r < ${ROUNDS}; r++) { __asm__ volatile("" ::: "memory"); for (int i = 0; i < ${SIZE}; i++) sum += ${call}; } return sum; }
int main(void) {
  for (int i = 0; i < ${SIZE}; i++) { double a, b; if (scanf("%lf %lf", &a, &b) != 2) return 1; x[i] = a; y[i] = b; }
  double best = 1e12, sum = 0;
  for (int k = 0; k < 7; k++) { double start = now(); sum += run(); double time = now() - start; if (time < best) best = time; }
  printf("%g %g\\n", best, sum);
}
`;
};

const measure = (language: "types" | "c", name: string, type: string, input: string): number => {
  const from = join(folder, language === "c" ? "speed.c" : "speed.ty"), to = join(folder, "speed");
  writeFileSync(from, language === "c" ? c(name, type) : types(name, type));
  if (language === "c") execFileSync("gcc", ["-O2", "-fno-builtin", "-o", to, from, "-lm"]);
  else execFileSync(compiler, ["build", from, "-o", to]);
  return Number(execFileSync(to, { input, encoding: "utf8" }).split(" ")[0]) * 1e6 / (SIZE * ROUNDS);
};
console.log("| Função | Tipo | Types | C | Vezes |\n| --- | --- | ---: | ---: | ---: |");
for (const name of NAMES) {
  for (const type of ["f64", "f32"]) {
    const cases = Array.from({ length: SIZE }, (_, i) => drawn(name, type === "f32", i, "useful"));
    const input = cases.map(([x, y]) => `${x}\n${y}\n`).join("");
    const [ours, theirs] = (["types", "c"] as const).map((language) => measure(language, name, type, input) - measure(language, "", type, input));
    const show = (n: number) => n.toFixed(1).replace(".", ",");
    console.log(`| \`${name}\` | \`${type}\` | ${show(ours!)} ns | ${show(theirs!)} ns | ${show(ours! / theirs!)} |`);
  }
}
rmSync(folder, { recursive: true, force: true });
