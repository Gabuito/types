import { readFileSync } from "node:fs";

function run(): [string, number] {
  const input = readFileSync(0, "latin1");
  if (input.length > 64) return ["too long", 7];
  const text = input.replace(/\n$/, "");
  if (text === "") return ["empty", 4];
  let value = 0;
  for (const char of text) {
    if (char < "0" || char > "9") return ["not a digit", 2];
    value = value * 10 + Number(char);
    if (value > 255) return ["too large", 5];
  }
  return [String(value * 2), 0];
}

const [line, code] = run();
process.stdout.write(`${line}\n`);
process.exitCode = code;
