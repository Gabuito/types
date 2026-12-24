import { readFileSync } from "node:fs";

interface Group {
  rows: number;
  sum: number;
  largest: number;
}

function sample(): string {
  const cities = ["Recife", "Natal", "Belém", "Manaus", "Santos", "Olinda", "Cuiabá"];
  const lines = ["id,cidade,valor"];
  let seed = 1;
  for (let i = 0; i < 400000; i++) {
    seed = (seed * 48271) % 2147483647;
    const cents = Math.floor(seed / 7) % 100;
    lines.push(`${i},${cities[seed % 7]},${Math.floor(seed / 700) % 10000}.${`${cents}`.padStart(2, "0")}`);
  }
  return lines.join("\n");
}

const text = readFileSync(0, "utf8") || sample();
const groups = new Map<string, Group>();
const lines = text.split("\n");
for (let i = 1; i < lines.length; i++) {
  const line = lines[i]!.trim();
  if (line === "") continue;
  const cells = line.split(",");
  if (cells.length !== 3 || !/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(cells[2]!)) {
    console.log(`linha ${i + 1} inválida: ${line}`);
    process.exit(1);
  }
  const value = Number(cells[2]);
  let group = groups.get(cells[1]!);
  if (!group) groups.set(cells[1]!, (group = { rows: 0, sum: 0, largest: -1e300 }));
  group.rows++;
  group.sum += value;
  group.largest = Math.max(group.largest, value);
}
for (const [name, g] of groups) {
  console.log(`${name}: ${g.rows} linhas, soma ${g.sum.toFixed(2)}, média ${g.sum / g.rows}, maior ${g.largest}`);
}
