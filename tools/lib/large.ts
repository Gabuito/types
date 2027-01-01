// A generated program of a hundred thousand lines, in a hundred modules, to measure the compiler in a large project: its
// time, memory and work. The text is always the same, and the test computes what the program has to write.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const largeName = "compile-100k";
const MODULES = 100;
const BLOCKS = 20; // of 50 lines, in each module

// What a common program has: interfaces, unions, errors, strings, arrays, Map and loops. Only the numbers change.
const block = (n: number, k: number): string => `
// ---- parte ${n}

export interface Item${n} {
  readonly name: string;
  count: u32;
  parts: u32[];
}

export type Shape${n} =
  | { readonly kind: "dot"; readonly size: u32 }
  | { readonly kind: "bar"; readonly width: u32; readonly height: u32 };

function area${n}(shape: Shape${n}): u32 {
  switch (shape.kind) {
    case "dot":
      return shape.size * shape.size;
    case "bar":
      return shape.width * shape.height + ${k};
  }
}

function pick${n}(item: Item${n}, at: usize): u32 throws Missing {
  if (at >= item.parts.length) {
    throw new Missing({ at });
  }
  return item.parts[at] + item.count;
}

function sum${n}(limit: u32): u32 throws Missing {
  const item: Item${n} = { name: "item ${n}", count: ${k}, parts: [] };
  for (let i: u32 = 0; i < limit; i++) {
    item.parts.push(i * ${k} % 7);
  }
  const seen = new Map<string, u32>();
  let total: u32 = 0;
  for (const part of item.parts) {
    const key = \`\${item.name}/\${part}\`;
    seen.set(key, (seen.get(key) ?? 0) + 1);
    total += part;
  }
  total += u32(seen.size) * 100;
  total += area${n}({ kind: "dot", size: ${k} }) + area${n}({ kind: "bar", width: 3, height: limit });
  if (item.name.length > 4 && total % 2 === 0) {
    total += 1;
  }
  return total + try pick${n}(item, 2);
}
`;
const resultOf = (k: number, limit: number): number => {
  const parts = Array.from({ length: limit }, (_, i) => (i * k) % 7);
  let total = parts.reduce((all, part) => all + part, 0) + new Set(parts).size * 100 + k * k + 3 * limit + k;
  if (total % 2 === 0) total++;
  return total + parts[2]! + k;
};

// Writes the program in the directory. Returns the main file, what it writes and how many lines there are.
export function writeLarge(folder: string): { file: string; stdout: string; lines: number } {
  mkdirSync(folder, { recursive: true });
  let lines = 0;
  const write = (name: string, text: string): string => {
    lines += text.split("\n").length - 1;
    writeFileSync(join(folder, name), text);
    return join(folder, name);
  };
  let stdout = "";
  const all = Array.from({ length: MODULES }, (_, at) => at);
  for (const at of all) {
    const blocks = Array.from({ length: BLOCKS }, (_, i) => ({ n: at * BLOCKS + i, k: 1 + ((at * 31 + i * 17) % 90) }));
    write(`part${at}.ty`, `import { Missing } from "./missing.ty";
${blocks.map(({ n, k }) => block(n, k)).join("")}
export function run${at}(): u32 throws Missing {
  let all: u32 = 0;
${blocks.map(({ n }) => `  all += try sum${n}(9);`).join("\n")}
  return all;
}
`);
    stdout += `${blocks.reduce((sum, { k }) => sum + resultOf(k, 9), 0)}\n`;
  }
  write("missing.ty", `export class Missing extends Error {
  readonly at: usize;
}
`);
  const file = write("main.ty", `import { Missing } from "./missing.ty";
${all.map((at) => `import { run${at} } from "./part${at}.ty";`).join("\n")}

export function main(): 0 | 1 uses io.out {
  try {
${all.map((at) => `    print(try run${at}());`).join("\n")}
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "Missing":
        return 1;
    }
  }
}
`);
  return { file, stdout, lines };
}
