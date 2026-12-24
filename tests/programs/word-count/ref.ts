import { readFileSync } from "node:fs";

function sample(): string {
  const syllables = ["ba", "ce", "di", "fo", "gu", "la", "me", "ni", "po", "ru"];
  const words: string[] = [];
  let seed = 1;
  for (let i = 0; i < 1500000; i++) {
    seed = (seed * 48271) % 2147483647;
    const a = syllables[seed % 10]!;
    const b = syllables[Math.floor(seed / 10) % 10]!;
    const c = syllables[Math.floor(seed / 100) % 10]!;
    words.push(Math.floor(seed / 1000) % 3 === 0 ? a + b : a + b + c);
  }
  return words.join(" ");
}

const text = readFileSync(0, "utf8") || sample();
const counts = new Map<string, number>();
let total = 0;
for (const line of text.split("\n")) {
  for (const word of line.split(" ")) {
    if (word === "") continue;
    const key = word.toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
    total++;
  }
}
const entries = [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
for (const [word, count] of entries.slice(0, 10)) console.log(`${word}: ${count}`);
console.log(`${total} palavras, ${entries.length} diferentes`);
