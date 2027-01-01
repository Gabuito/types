import { readFileSync } from "node:fs";

// A reader written by hand, like that of the Types version, instead of JSON.parse.
type Value = null | boolean | number | string | Value[] | Map<string, Value>;

class Invalid extends Error {}

class Reader {
  at = 0;
  readonly text: string;

  constructor(text: string) {
    this.text = text;
  }

  fail(message: string): never {
    // the position is in bytes, as in Types
    throw new Invalid(`${message} na posição ${Buffer.byteLength(this.text.slice(0, this.at))}`);
  }

  skip(): void {
    while (this.at < this.text.length && " \n\t\r".includes(this.text[this.at]!)) this.at++;
  }

  take(wanted: string): boolean {
    this.skip();
    if (!this.text.startsWith(wanted, this.at)) return false;
    this.at += wanted.length;
    return true;
  }

  string(): string {
    const parts: string[] = [];
    let start = this.at;
    while (this.at < this.text.length) {
      const c = this.text[this.at]!;
      if (c === '"') {
        parts.push(this.text.slice(start, this.at++));
        return parts.join("");
      }
      if (c === "\\") {
        parts.push(this.text.slice(start, this.at++));
        const code = this.text[this.at] ?? "";
        if (code === "n") parts.push("\n");
        else if (code === "t") parts.push("\t");
        else if (code !== "" && '"\\/'.includes(code)) parts.push(code);
        else this.fail("escape desconhecido");
        start = this.at + 1;
      }
      this.at++;
    }
    return this.fail("texto sem fim");
  }

  value(): Value {
    if (this.take("{")) {
      const result = new Map<string, Value>();
      if (this.take("}")) return result;
      do {
        if (!this.take('"')) this.fail("faltou o nome");
        const name = this.string();
        if (!this.take(":")) this.fail("faltou ':'");
        result.set(name, this.value());
      } while (this.take(","));
      return this.take("}") ? result : this.fail("faltou '}'");
    }
    if (this.take("[")) {
      const result: Value[] = [];
      if (this.take("]")) return result;
      do result.push(this.value());
      while (this.take(","));
      return this.take("]") ? result : this.fail("faltou ']'");
    }
    if (this.take('"')) return this.string();
    if (this.take("true")) return true;
    if (this.take("false")) return false;
    if (this.take("null")) return null;
    const start = this.at;
    while (this.at < this.text.length && "+-.0123456789eE".includes(this.text[this.at]!)) this.at++;
    const digits = this.text.slice(start, this.at);
    if (!/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(digits)) {
      this.at = start;
      this.fail("valor inválido");
    }
    return Number(digits);
  }
}

function quote(text: string): string {
  return `"${text.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("\n", "\\n").replaceAll("\t", "\\t")}"`;
}

function show(value: Value): string {
  if (typeof value === "string") return quote(value);
  if (Array.isArray(value)) return `[${value.map(show).join(",")}]`;
  if (value instanceof Map) return `{${[...value].map(([name, item]) => `${quote(name)}:${show(item)}`).join(",")}}`;
  return String(value);
}

function sample(): string {
  const items: string[] = [];
  let seed = 1;
  for (let i = 0; i < 60000; i++) {
    seed = (seed * 48271) % 2147483647;
    items.push(`  { "id": ${i}, "nome": "item \\"${seed % 1000}\\"", "preço": ${(seed % 100000) / 100}, "marcas": [true, null, "é"] }`);
  }
  return `{ "itens": [\n${items.join(",\n")}\n] }`;
}

const input = readFileSync(0, "utf8");
const reader = new Reader(input || sample());
try {
  const root = reader.value();
  reader.skip();
  if (reader.at < reader.text.length) reader.fail("sobrou texto");
  if (input !== "") {
    console.log(show(root));
  } else {
    const items = (root as Map<string, Value>).get("itens") as Map<string, Value>[];
    let sum = 0;
    for (const item of items) sum += item.get("preço") as number;
    console.log(`${items.length} itens, soma ${sum.toFixed(2)}`);
    console.log(show(items[7]!));
    console.log(`${Buffer.byteLength(show(root))} bytes`);
  }
} catch (e) {
  if (!(e instanceof Invalid)) throw e;
  console.log(e.message);
  process.exitCode = 1;
}
