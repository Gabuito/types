import { readFileSync } from "node:fs";

interface Node {
  readonly operator: string;
  readonly amount: number;
  readonly left: Node | null;
  readonly right: Node | null;
}

interface Parser {
  readonly text: string;
  at: number;
  failed: boolean;
}

function peek(parser: Parser): string {
  let at = parser.at;
  while (at < parser.text.length && parser.text[at] === " ") at++;
  return at < parser.text.length ? parser.text[at]! : "";
}

function advance(parser: Parser): void {
  while (parser.text[parser.at] === " ") parser.at++;
  parser.at++;
}

function leaf(amount: number): Node {
  return { operator: "", amount, left: null, right: null };
}

function isDigit(c: string): boolean {
  return (c >= "0" && c <= "9") || c === ".";
}

function primary(parser: Parser): Node {
  const next = peek(parser);
  if (next === "(") {
    advance(parser);
    const inside = sum(parser);
    if (peek(parser) === ")") advance(parser);
    else parser.failed = true;
    return inside;
  }
  if (next === "-") {
    advance(parser);
    return { operator: "-", amount: 0, left: leaf(0), right: primary(parser) };
  }
  while (parser.at < parser.text.length && parser.text[parser.at] === " ") parser.at++;
  const start = parser.at;
  while (parser.at < parser.text.length && isDigit(parser.text[parser.at]!)) parser.at++;
  const digits = parser.text.slice(start, parser.at);
  if (!/^\d+(\.\d+)?$/.test(digits)) parser.failed = true;
  return leaf(parser.failed ? 0 : Number(digits));
}

function product(parser: Parser): Node {
  let left = primary(parser);
  while (!parser.failed && (peek(parser) === "*" || peek(parser) === "/")) {
    const operator = peek(parser);
    advance(parser);
    left = { operator, amount: 0, left, right: primary(parser) };
  }
  return left;
}

function sum(parser: Parser): Node {
  let left = product(parser);
  while (!parser.failed && (peek(parser) === "+" || peek(parser) === "-")) {
    const operator = peek(parser);
    advance(parser);
    left = { operator, amount: 0, left, right: product(parser) };
  }
  return left;
}

function evaluate(node: Node | null): number {
  if (node === null) return 0;
  if (node.operator === "") return node.amount;
  const left = evaluate(node.left);
  const right = evaluate(node.right);
  switch (node.operator) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    default:
      return left / right;
  }
}

function calculate(text: string): number | null {
  const parser: Parser = { text, at: 0, failed: false };
  const tree = sum(parser);
  return parser.failed || peek(parser) !== "" ? null : evaluate(tree);
}

const text = readFileSync(0, "utf8");
if (text !== "") {
  for (const line of text.trim().split("\n")) console.log(`${line} = ${calculate(line) ?? "inválida"}`);
} else {
  let total = 0;
  for (let i = 1; i <= 100000; i++) {
    total += calculate(`(${i} + 2.5) * 3 - ${i % 7} / (1 + ${i % 5}) - -(4 * ${i % 11})`) ?? 0;
  }
  console.log(String(total));
}
