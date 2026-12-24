// Compila os exemplos em ts de docs/types-2.md, tirados do próprio documento, com o que cada um
// precisa em volta, e confere a saída. Um exemplo novo sem entrada aqui é uma falha.
// Uso: node compiler/test/docs.ts [--wine]
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, root, wine, workFolder } from "./system.ts";

const main = (body: string) => `export function main(): void uses io.out {\n${body}\n}\n`;
const text = readFileSync(join(root, "docs/types-2.md"), "utf8").replaceAll("\r\n", "\n");
const parts = text.split(/^```ts\n/m).slice(1).map((part) => part.slice(0, part.indexOf("\n```") + 1));
const written = text.match(/^A saída é:\n\n```\n([^]*?)^```$/m)![1]!; // a da seção 1
const examples: Record<string, { around: (code: string) => string; output: string }> = {
  "type Expr =": { around: (code) => code, output: written },
  "interface Pair<A, B> {": {
    around: (code) => code + main(`  const ages: u32[] = [3, 9, 4];
  const pair: Pair<string, u32> = { first: "maior", second: largest(ages) ?? 0 };
  const result: Result<u32> = { kind: "ok", value: pair.second };
  print(\`\${pair.first} \${result.value} \${largest(["b", "a"]) ?? "-"}\`);`),
    output: "maior 9 b\n",
  },
  "function twice<E extends Error, F extends Effect>(action: () => void throws E uses F): void throws E uses F {": {
    around: (code) => code + main(`  twice(() => print("oi"));`),
    output: "oi\noi\n",
  },
  "const byCity = new Map<string, Person[]>();": {
    around: (code) => "interface Person { name: string; city: string; }\n" + main(`  const people: Person[] = [
    { name: "ana", city: "natal" }, { name: "bia", city: "belo" }, { name: "caio", city: "natal" },
  ];
${code}  for (const [city, group] of byCity) { print(\`\${city} \${group.map((person) => person.name).join(" ")}\`); }`),
    output: "natal ana caio\nbelo bia\n",
  },
};

const folder = workFolder("docs");
const file = join(folder, "example.ty");
let failures = 0;
const found = new Set<string>();
for (const code of parts) {
  const first = code.split("\n")[0]!;
  const example = examples[first];
  found.add(first);
  if (example === undefined) {
    failures++;
    console.log(`FALHOU exemplo sem teste: ${first}`);
    continue;
  }
  writeFileSync(file, example.around(code));
  const result = await run([...(wine ? [...wine.prefix, wine.loader] : []), compiler, "run", file], "", { timeoutMs: 60_000 });
  if (result.exit !== 0 || result.stdout !== example.output) {
    failures++;
    console.log(`FALHOU ${first}\n  código ${result.exit ?? result.failure}, ${JSON.stringify(result.stdout)}\n  ${result.stderr}`);
  }
}
for (const first of Object.keys(examples)) {
  if (found.has(first)) continue;
  failures++;
  console.log(`FALHOU exemplo que saiu do documento: ${first}`);
}
rmSync(folder, { recursive: true });
console.log(`${parts.length} exemplos, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
