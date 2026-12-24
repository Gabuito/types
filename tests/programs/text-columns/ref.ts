import { readFileSync } from "node:fs";

const COLUMNS = 3;
const WIDTH = 24;

function characters(text: string): number {
  let count = 0;
  for (const _ of text) count++;
  return count;
}

function wrapLines(text: string): string[] {
  const lines: string[] = [];
  let line = "";
  let width = 0;
  for (const word of text.replaceAll("\n", " ").split(" ")) {
    if (word === "") continue;
    const length = characters(word);
    if (width !== 0 && width + 1 + length > WIDTH) {
      lines.push(line);
      line = "";
      width = 0;
    }
    if (width !== 0) {
      line += " ";
      width++;
    }
    line += word;
    width += length;
  }
  if (width !== 0) lines.push(line);
  return lines;
}

function layout(text: string): string {
  const lines = wrapLines(text);
  const height = Math.ceil(lines.length / COLUMNS);
  const rows: string[] = [];
  for (let y = 0; y < height; y++) {
    const cells: string[] = [];
    for (let x = 0; x < COLUMNS; x++) {
      const at = x * height + y;
      if (at < lines.length) {
        const line = lines[at]!;
        cells.push(at + height >= lines.length ? line : line + " ".repeat(Math.max(0, WIDTH - characters(line))));
      }
    }
    rows.push(cells.join(" | "));
  }
  return rows.join("\n");
}

const SAMPLE =
  "A máquina não erra: quem erra é o programa, e o programa é nosso. Por isso cada linha precisa dizer o que faz, sem esconder nada, e cada falha precisa ter nome, lugar e saída.";

const text = readFileSync(0, "utf8");
console.log(layout(text || SAMPLE));
if (text === "") {
  let size = 0;
  for (let i = 0; i < 20000; i++) size += Buffer.byteLength(layout(`${i} ${SAMPLE}`));
  console.log(String(size));
}
