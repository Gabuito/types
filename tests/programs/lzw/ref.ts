import { readFileSync } from "node:fs";

const FIRST = 256;
const LIMIT = 65536;

function compress(text: string): number[] {
  const codes: number[] = [];
  if (text === "") return codes;
  const known = new Map<number, number>();
  let code = text.charCodeAt(0);
  for (let i = 1; i < text.length; i++) {
    const byte = text.charCodeAt(i);
    const pair = code * 256 + byte;
    const longer = known.get(pair);
    if (longer !== undefined) {
      code = longer;
      continue;
    }
    codes.push(code);
    const next = FIRST + known.size;
    if (next === LIMIT) known.clear();
    else known.set(pair, next);
    code = byte;
  }
  codes.push(code);
  return codes;
}

function expand(codes: readonly number[], bytes: readonly string[]): string | null {
  const parts: string[] = [];
  let known = bytes.slice();
  let before = "";
  for (const code of codes) {
    let part = "";
    if (code < known.length) part = known[code]!;
    else if (code === known.length && before !== "") part = before + before.slice(0, 1);
    else return null;
    if (before !== "") {
      if (known.length === LIMIT) known = bytes.slice();
      else known.push(before + part.slice(0, 1));
    }
    parts.push(part);
    before = part;
  }
  return parts.join("");
}

function sample(): string {
  const syllables = ["ba", "ce", "di", "fo", "gu", "la", "me", "ni", "po", "ru"];
  const words: string[] = [];
  let seed = 1;
  for (let i = 0; i < 1700000; i++) {
    seed = (seed * 48271) % 2147483647;
    const wide = seed % 7 === 0 ? 10 : 3;
    const a = syllables[Math.floor(seed / 10) % wide]!;
    const b = syllables[Math.floor(seed / 100) % wide]!;
    const c = syllables[Math.floor(seed / 1000) % wide]!;
    words.push(Math.floor(seed / 10000) % 3 === 0 ? a + b : a + b + c);
  }
  return words.join(" ");
}

function expandText(text: string, bytes: readonly string[]): string {
  const codes: number[] = [];
  for (const word of text.trim().slice(1).split(" ")) {
    if (!/^\d+$/.test(word)) return Buffer.from(`não é um código: `).toString("latin1") + word;
    codes.push(Number(word));
  }
  return expand(codes, bytes) ?? Buffer.from("código fora de lugar").toString("latin1");
}

// One character per byte of the input and of the output.
const print = (text: string) => process.stdout.write(Buffer.from(text + "\n", "latin1"));
const bytes = Array.from({ length: 256 }, (_, byte) => String.fromCharCode(byte));
const input = readFileSync(0, "latin1");
if (input.startsWith("#")) {
  print(expandText(input, bytes));
} else {
  const text = input || sample();
  const codes = compress(text);
  if (input !== "") print(codes.join(" "));
  const sum = codes.reduce((total, code) => (total * 31 + code) % 1000000007, 7);
  console.log(`${text.length} bytes, ${codes.length} códigos, soma ${sum}`);
  const same = expand(codes, bytes) === text;
  console.log(same ? "igual" : "diferente");
  process.exitCode = same ? 0 : 1;
}
