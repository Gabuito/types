import { readFileSync } from "node:fs";

function matchesHere(pattern: string, p: number, text: string, t: number): boolean {
  if (p === pattern.length) return true;
  if (p + 1 < pattern.length && pattern[p + 1] === "*") {
    for (let at = t; ; at++) {
      if (matchesHere(pattern, p + 2, text, at)) return true;
      if (at === text.length || (pattern[p] !== "." && pattern[p] !== text[at])) return false;
    }
  }
  if (pattern[p] === "$" && p + 1 === pattern.length) return t === text.length;
  return t < text.length && (pattern[p] === "." || pattern[p] === text[t]) && matchesHere(pattern, p + 1, text, t + 1);
}

function matches(pattern: string, text: string): boolean {
  if (pattern.startsWith("^")) return matchesHere(pattern, 1, text, 0);
  for (let at = 0; at <= text.length; at++) if (matchesHere(pattern, 0, text, at)) return true;
  return false;
}

function sample(): string {
  const names = ["ana", "bruno", "carla", "davi", "elisa"];
  const lines = ["erro.*na linha 7*$"];
  let seed = 1;
  for (let i = 0; i < 200000; i++) {
    seed = (seed * 48271) % 2147483647;
    const kind = seed % 4 === 0 ? "erro" : "aviso";
    lines.push(`${kind} de ${names[Math.floor(seed / 4) % 5]} na linha ${Math.floor(seed / 20) % 1000}`);
  }
  return lines.join("\n");
}

const input = readFileSync(0, "utf8");
const lines = (input === "" ? sample() : input.trim()).split("\n");
let count = 0;
for (let i = 1; i < lines.length; i++) {
  if (matches(lines[0]!, lines[i]!) && ++count <= 10) console.log(`${i}: ${lines[i]}`);
}
console.log(`${count} linhas`);
process.exitCode = count === 0 ? 1 : 0;
