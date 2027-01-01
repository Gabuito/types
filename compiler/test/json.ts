// Checks std/json: the JSONTestSuite against Node, texts made to be expensive, and random texts and types against
// a reader written here, which follows section 8 of docs/types-3.md.
// Usage: node compiler/test/json.ts [--wine] [--seed N] [--count N] [--compiler FILE] [--work DIR]
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { collect, exe, root, windows, wine, workFolder } from "./system.ts";

const option = (name: string) => {
  const at = process.argv.indexOf(name);
  return at < 0 ? undefined : process.argv[at + 1];
};
const target = windows ? "windows-x64" : "linux-x64";
const compiler = option("--compiler") ?? join(root, process.platform === "win32" ? "build/windows-x64/types.exe" : "build/linux-x64/types");
const seed = Number(option("--seed") ?? 1);
const count = Number(option("--count") ?? 100_000);
const folder = workFolder("json");
let checks = 0;
let failures = 0;
function expect(name: string, actual: unknown, wanted: unknown) {
  checks++;
  if (actual === wanted) return;
  failures++;
  if (failures <= 20) console.log(`FALHOU ${name}\n  esperado: ${String(wanted).slice(0, 600)}\n  obtido:   ${String(actual).slice(0, 600)}`);
}

function build(name: string, source: string, extra: string[] = []): string {
  const program = join(folder, `${name}${exe}`);
  const built = run([compiler, "build", source, "-o", program, "--target", target, ...(collect ? ["--debug-alloc"] : []), ...extra], "", { timeoutMs: 120_000 });
  if (built.exit !== 0) throw new Error(`${source} não compilou: ${built.stderr.slice(0, 2000)}`);
  return program;
}
// What the program wrote, with the bytes of each line.
function start(program: string, commands: string[]) {
  const command = wine ? [...wine.prefix, "LC_ALL=C.UTF-8", wine.loader, program, ...commands] : [program, ...commands];
  return run(command, "", { timeoutMs: 300_000, cwd: folder });
}
function said(program: string, commands: string[]): string[] {
  const { exit, failure, stdout, stderr } = start(program, commands);
  if (exit !== 0) throw new Error(`o programa terminou com ${exit ?? failure}: ${stderr.slice(0, 500)}`);
  return stdout.split("\n").slice(0, -1);
}

const program = build("json", join(import.meta.dirname, "json.ty"));
let files = 0;
function place(text: string | Uint8Array): string {
  const name = `t${files++}.json`;
  writeFileSync(join(folder, name), text);
  return name;
}
function all(cases: readonly (readonly [string, string | Uint8Array])[]): string[] {
  const lines: string[] = [];
  for (let i = 0; i < cases.length; i += 200) {
    lines.push(...said(program, cases.slice(i, i + 200).flatMap(([type, text]) => [type, place(text)])));
  }
  return lines;
}

// Each refusal of a type has its own path, also with several in the same program.
const refused = join(folder, "recusas.ty");
writeFileSync(refused, `import { parseJson } from "std/json";
interface A { f: () => void; }
interface C { m: Map<u32, u8>; }
interface D { v: C[]; }
export function main(): void {
  try {
    try parseJson<A>("{}");
    try parseJson<D>("{}");
    try parseJson<Set<u8>>("{}");
  } catch (e) {
    switch (e.kind) { case "InvalidJson": break; }
  }
}
`);
expect("um caminho em cada recusa", run([compiler, "check", refused], "", { timeoutMs: 60_000 }).stderr.split("\n").map((line) => line.replace(/^.*?\.ty:/, "")).join("\n"), [
  "7:19: T0319 limit_not_met: `A` does not meet the limit `Json`: `f` has no form in JSON",
  "8:19: T0319 limit_not_met: `D` does not meet the limit `Json`: `v[].m` has no form in JSON",
  "9:19: T0319 limit_not_met: `Set<u8>` does not meet the limit `Json`: it has no form in JSON", "",
].join("\n"));

// ---------------------------------------------------------------- JSONTestSuite

// Of the i_ files, where the RFC leaves the choice: numbers of any size are accepted, because JsonValue keeps their
// text, and so are 500 levels. Bytes that are not UTF-8, a BOM and halves of pairs are refused.
const suite = Object.entries(JSON.parse(readFileSync(join(import.meta.dirname, "json-suite.json"), "utf8")) as Record<string, string>)
  .map(([name, text]) => ({ name, bytes: Buffer.from(text, "base64") }));
const accepts = (name: string) => name.startsWith("y_") || name.startsWith("i_number_") || name === "i_structure_500_nested_arrays.json";
const results = all(suite.map(({ bytes }) => ["any", bytes]));
suite.forEach(({ name, bytes }, i) => {
  const line = results[i]!;
  const accepted = accepts(name);
  expect(`${name} aceito`, line.startsWith("ok "), accepted);
  if (name.startsWith("i_")) return;
  let read: unknown;
  let node = true;
  try {
    read = JSON.parse(new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes));
  } catch {
    node = false;
  }
  expect(`${name} no Node`, node, accepted);
  if (accepted && line.startsWith("ok ")) expect(`${name} lido`, JSON.stringify(JSON.parse(line.slice(3))), JSON.stringify(read));
});

// ---------------------------------------------------------------- chosen cases

const order = `{"id":-9223372036854775808,"items":[{"name":"a\\"b","price":{"cents":18446744073709551615,"currency":"R$"},"count":255,"note":"x","level":"middle \\"é\\""},{"name":"","price":{"cents":0,"currency":""},"count":0,"level":null}],"extra":{"x":1.5,"y":-2},"paid":true,"more":{"z":[null,true,-0.10e+3,"\\u001f"]}}`;
const item = (part: string) => `{"id":1,"items":[${part}],"extra":{},"paid":false,"more":0}`;
const ok = (type: string, text: string, wanted = text) => [type, text, `ok ${wanted}`] as const;
const no = (type: string, text: string | Uint8Array, offset: number, path: string, reason: string) => [type, text, `no ${offset} ${path} ${reason}`] as const;
const number = (limits: string, found: string) => `expected a whole number from ${limits}, found ${found}`;
const chosen = [
  ok("order", order),
  ok("order", ` { "paid" : false , "extra" : { } ,\t"items" : [ ] ,\r\n"id" : 0, "more":null, "unknown": [{"a":[1,{}]}, "]}"] } `, `{"id":0,"items":[],"extra":{},"paid":false,"more":null}`),
  no("order!", `{"paid":false,"what":1}`, 14, "$.what", "the type has no field with this name"),
  no("order", `{"paid":false,"paid":1}`, 14, "$.paid", "this field came before"),
  no("order", `{"paid":false,"id":1,"extra":{}}`, 31, "$", "the field `items` is missing"),
  no("order", `[]`, 0, "$", "expected an object, found an array"),
  no("order", item(`{"name":"a","price":{"cents":"1"}}`), 46, "$.items[0].price.cents", number("0 to 18446744073709551615", "a string")),
  no("order", item(`{"name":"a","count":256}`), 37, "$.items[0].count", number("0 to 255", "a number out of these limits")),
  no("order", item(`{"name":"a","count":1.0}`), 37, "$.items[0].count", number("0 to 255", "a number with a fraction or an exponent")),
  no("order", item(`{"name":"a","count":-1}`), 37, "$.items[0].count", number("0 to 255", "a number out of these limits")),
  ok("empty", `{"none":null}`, "{}"),
  ok("order", `{"id":1,"items":[],"extra":{"a":1,"a":2},"paid":true,"more":[]}`, `{"id":1,"items":[],"extra":{"a":2},"paid":true,"more":[]}`),
  ok("order", `{"\\u0069d":1,"items":[],"extra":{"\\ud83d\\ude00":1},"p\\u0061id":true,"more":{}}`, `{"id":1,"items":[],"extra":{"😀":1},"paid":true,"more":{}}`),
  ok("shape", `{"radius":1.5,"inside":{"at":{"x":{"cents":1,"currency":"y"}},"type":-128,"kind":"dot"},"kind":"circle"}`,
    `{"kind":"circle","radius":1.5,"inside":{"kind":"dot","type":-128,"at":{"x":{"cents":1,"currency":"y"}}}}`),
  no("shape", `{"radius":"a","kind":"circle"}`, 10, "$.radius", "expected a number, found a string"),
  no("shape", `{"radius":"a","kind":"square"}`, 21, "$.kind", "no case of the type has this tag"),
  no("shape", `{"radius":"a"}`, 13, "$", "the field `kind` is missing"),
  no("shape", `{"radius":"a","kind":1}`, 21, "$.kind", "expected a string, found a number"),
  no("shape", `{"kind":"circle","radius":1,"inside":null,"kind":"dot"}`, 42, "$.kind", "this field came before"),
  ok("shape", `{"kind":"group","shapes":[],"names":["a",null]}`),
  ok("u8", "255"), ok("u8", " 0 ", "0"), ok("u8", "-0", "0"), no("u8", "300", 0, "$", number("0 to 255", "a number out of these limits")),
  ok("i8", "-128"), ok("i8", "127"), no("i8", "128", 0, "$", number("-128 to 127", "a number out of these limits")),
  no("i8", "-129", 0, "$", number("-128 to 127", "a number out of these limits")),
  ok("i64", "-9223372036854775808"), ok("i64", "9223372036854775807"), no("i64", "9223372036854775808", 0, "$", number("-9223372036854775808 to 9223372036854775807", "a number out of these limits")),
  ok("u64", "18446744073709551615"), no("u64", "18446744073709551616", 0, "$", number("0 to 18446744073709551615", "a number out of these limits")),
  no("u64", "99999999999999999999", 0, "$", number("0 to 18446744073709551615", "a number out of these limits")),
  no("u64", "184467440737095516150", 0, "$", number("0 to 18446744073709551615", "a number out of these limits")),
  ok("f64", "0.1"), ok("f64", "1e2", "100"), no("f64", "1e309", 0, "$", "this number is beyond the largest `f64`"),
  no("f64", "nan", 0, "$", "expected a number, found `null`"), no("f64", "", 0, "$", "expected a number, found the end of the text"),
  no("f64", "1 1", 2, "$", "expected the end of the text, found a number"), no("f64", "1\0", 1, "$", "expected the end of the text, found a character that cannot be there"),
  no("string", `"a\nb"`, 2, "$", "a string has a control character without an escape"),
  no("string", `"\\ud800"`, 1, "$", "a string has a `\\u` that is only half of a pair"),
  no("string", `"\\udc00\\ud800"`, 1, "$", "a string has a `\\u` that is only half of a pair"),
  no("string", `"\\ud800\\u0041"`, 1, "$", "a string has a `\\u` that is only half of a pair"),
  no("string", `"\\u12g4"`, 1, "$", "a string has `\\u` without 4 hexadecimal digits"),
  no("string", `"\\x"`, 1, "$", "a string has an escape that JSON does not have"),
  no("string", `"abc`, 4, "$", "expected the quotes that end the string, found the end of the text"),
  ok("string", `"\\/\\b\\f\\n\\r\\t\\u0000\\u007f\\u0080\\u07ff\\u0800\\uffff"`, JSON.stringify("/\b\f\n\r\t\0\x7f\x80\u07ff\u0800\uffff")),
  no("string", Buffer.from([34, 0xc3, 0x28, 34]), 1, "$", "this byte is not part of valid UTF-8"),
  no("string", Buffer.from([34, 0xed, 0xa0, 0x80, 34]), 1, "$", "this byte is not part of valid UTF-8"),
  no("string", Buffer.from([34, 0xf4, 0x90, 0x80, 0x80, 34]), 1, "$", "this byte is not part of valid UTF-8"),
  no("string", Buffer.from([34, 0xc0, 0x80, 34]), 1, "$", "this byte is not part of valid UTF-8"),
  no("string", Buffer.from([34, 0xe2, 0x82, 34]), 1, "$", "this byte is not part of valid UTF-8"),
  no("string", Buffer.from([0xef, 0xbb, 0xbf, 34, 34]), 0, "$", "expected a string, found a character that cannot be there"),
  ok("level", `"m\\u0069ddle \\"é\\""`, `"middle \\"é\\""`), no("level", `"Low"`, 0, "$", "the type does not have this text"),
  ok("lists", "[[1,2],[],[3]]"), no("lists", "[[1,2],[],[3,]]", 13, "$[2][1]", "expected a value, found `]`"),
  ok("maybe", `[null,"low"]`), no("maybe", `[nul]`, 1, "$[0]", "expected a value, found a word that JSON does not have"),
  ok("map", `{"a b":{"":"x"}}`), no("map", `{"a b":{"":1}}`, 11, `$["a b"][""]`, "expected a string, found a number"),
  no("map", `{"a":{"b":"c",}}`, 14, "$.a", "expected a key between quotes, found `}`"),
  no("map", `{"${"x".repeat(300)}":1}`, 304, `$.${"x".repeat(198)}`, "expected an object, found a number"),
  no("map", `{"${"é".repeat(300)}":1}`, 604, `$["${"é".repeat(98)}`, "expected an object, found a number"),
  ok("whole", `{"a":-128,"b":-32768,"c":-2147483648,"d":-9223372036854775808,"e":255,"f":65535,"g":4294967295,"h":18446744073709551615,"i":18446744073709551615,"j":-1.5}`),
  ok("whole", "{}"), ok("empty", `{"none":"x"}`), ok("chain", `{"next":{"next":null}}`), no("chain", "{}", 1, "$", "the field `next` is missing"),
  no("any", "[tru]", 1, "$[0]", "expected a value, found a word that JSON does not have"), no("any", "[01]", 2, "$[0]", "expected `,` or `]`, found a number"),
  no("any", "-", 1, "$", "expected a digit, found the end of the text"), no("any", "[1.]", 3, "$[0]", "expected a digit, found `]`"),
];
all(chosen.map(([type, text]) => [type, text])).forEach((line, i) => expect(`${chosen[i]![0]} ${String(chosen[i]![1]).slice(0, 80)}`, line, chosen[i]![2]));

const deep = (levels: number, open: string, middle: string, close: string) => open.repeat(levels) + middle + close.repeat(levels);
const levels = all([
  ["any", deep(1000, "[", "", "]")], ["any", deep(1001, "[", "", "]")], ["chain", deep(1000, `{"next":`, "null", "}")], ["chain", deep(1001, `{"next":`, "null", "}")],
  ["empty", `{"x":${deep(999, "[", "", "]")}}`], ["empty", `{"x":${deep(1000, "[", "", "]")}}`],
  ["shape", deep(1000, `{"radius":1,"inside":`, "null", `,"kind":"circle"}`)], ["shape", deep(1001, `{"radius":1,"inside":`, "null", `,"kind":"circle"}`)],
]).map((line) => line.startsWith("ok") ? "ok" : line.replace(/^no (\d+) \$(.{0,14}).*? (there.*)$/, "$1 $2 $3"));
expect("níveis", levels.join("|"), ["ok", "1000 [0][0][0][0][0 there are more than 1000 levels", "ok", "8000 .next.next.nex there are more than 1000 levels",
  "ok", "1004 .x[0][0][0][0] there are more than 1000 levels", "ok", "21000 .inside.inside there are more than 1000 levels"].join("|"));

expect("o que não se escreve", said(program, []).map((line) => line.replace(/^\$(\.[ab]){29,30} /, "$.. ")).join("\n"), [
  "ok 13", `${`$${".next".repeat(1000)}`.slice(0, 200)} there are more than 1000 levels, or an object is inside itself`,
  "$.. the text would have more than 256 MiB", "$ JSON has no `NaN` or infinity", "$[1] JSON has no `NaN` or infinity", `$["a b"] a string is not valid UTF-8`,
  `$["\ufffd"] a string is not valid UTF-8`, `$["é\ufffd\\n\ufffd\ufffd"] a string is not valid UTF-8`, `$.a["${"\ufffd".repeat(65)} a string is not valid UTF-8`, "$ a string is not valid UTF-8",
  "$[1] the `text` of a number is not one of JSON", ...Array<string>(9).fill("$ the `text` of a number is not one of JSON"), "ok 2004",
  `${`$${"[0]".repeat(1000)}`.slice(0, 200)} there are more than 1000 levels, or an object is inside itself`,
].join("\n"));

// ---------------------------------------------------------------- texts made to be expensive

// Time: 6 MB in less than 3 seconds. Rereading each object to find the tag would cost a thousand times more.
// Memory, measured on Linux: up to 64 times the text, with the value: that of the process, minus that of one that only reads the file.
const SIZE = collect ? 20_000 : 6_000_000; // with --collect, the time is that of the collections
const many = (part: string) => `[${Array(Math.floor(SIZE / (part.length + 1))).fill(part).join()}]`;
const nested = (levels: number) => deep(levels, `{"radius":1,"inside":`, "null", `,"kind":"circle"}`);
const costly: [string, string, string][] = [
  ...["{}", "[]", "0", "null", `""`, `{"":0}`, `{"":{}}`, "[[]]", `{"a":0,"b":0}`, `{"":"\\n"}`, deep(900, "[", "", "]"), deep(900, `{"":`, "0", "}")].map((part): [string, string, string] => ["any", part, many(part)]),
  ["shapes", "mil níveis com a marca no fim", many(nested(999))],
  ["shapes", "uma lista antes da marca", many(`{"shapes":[${Array(1000).fill(`{"radius":1,"inside":null,"kind":"circle"}`).join()}],"kind":"group"}`)],
  ["shapes", "listas dentro de listas, com a marca no fim", many(deep(400, `{"shapes":[{"radius":1,"inside":null,"kind":"circle"},`, `{"shapes":[],"kind":"group"}`, `],"kind":"group"}`))],
  ["shapes", "um campo desconhecido e enorme antes da marca", `[{"x":${many("[{}]")},"radius":1,"inside":null,"kind":"circle"}]`],
];
for (const [type, name, value] of costly) {
  const path = place(value);
  const { ms } = start(program, [`keep ${type}`, path]);
  const [answer, peak] = said(program, [`keep ${type}`, path]);
  expect(`custoso, ${name.slice(0, 60)}`, answer, "ok 1");
  expect(`tempo de ${name.slice(0, 60)}: ${Math.round(ms)} ms`, ms < 3000 || collect, true);
  if (process.platform !== "linux" || wine || collect) continue;
  const alone = parseInt(said(program, ["keep nothing", path])[1]!);
  const times = (parseInt(peak!) - alone) * 1024 / value.length;
  expect(`memória de ${name.slice(0, 60)}: ${times.toFixed(1)} vezes o texto`, times <= 64, true);
}

// ---------------------------------------------------------------- random types and texts

let state = seed >>> 0;
function random(n: number): number {
  state = (state + 0x6d2b79f5) >>> 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
}
const pick = <T>(list: readonly T[]): T => list[random(list.length)]!;

type Type =
  | { kind: "whole"; name: string; lowest: bigint; highest: bigint }
  | { kind: "f64" | "boolean" | "string" }
  | { kind: "list" | "map"; of: Type; orNull: boolean; fixed: boolean }
  | { kind: "literals"; name: string; texts: string[] }
  | { kind: "object"; name: string; fields: Field[] }
  | { kind: "union"; name: string; tag: string; cases: { text: string; fields: Field[] }[] }
  | { kind: "any" };
interface Field { name: string; type: Type; orNull: boolean; optional: boolean; tag?: string }

const WHOLES: Type[] = [8n, 16n, 32n, 64n].flatMap((bits): Type[] => [
  { kind: "whole", name: `i${bits}`, lowest: -(1n << (bits - 1n)), highest: (1n << (bits - 1n)) - 1n },
  { kind: "whole", name: `u${bits}`, lowest: 0n, highest: (1n << bits) - 1n },
]).concat({ kind: "whole", name: "usize", lowest: 0n, highest: (1n << 64n) - 1n });
const NAMES = ["a", "b", "id", "type", "kind", "value", "r", "t", "text", "item_2", "$x", "readText", "longerNameOfField", "class", "end", "map", "null", "length"];
const TEXTS = ["", "a", "b", "low", "é", "a b", "x\"y", "\\", "\n", "\0", "😀", "\u2028", "\x7f", "null", "abcdefghijklmnopqrstuvwxyz".repeat(4)];

let types: Type[] = [];
const quoted = (text: string) => `"${text.replace(/[\0-\x1f"\\]/g, (c) => `\\x${c.charCodeAt(0).toString(16).padStart(2, "0")}`)}"`;
const written = (type: Type): string => type.kind === "whole" || type.kind === "literals" || type.kind === "object" || type.kind === "union" ? type.name
  : type.kind === "any" ? "JsonValue"
  : type.kind === "list" ? `${type.fixed ? "readonly " : ""}${type.orNull ? `(${written(type.of)} | null)` : type.of.kind === "list" && type.of.fixed ? `(${written(type.of)})` : written(type.of)}[]`
  : type.kind === "map" ? `Map<string, ${written(type.of)}>`
  : type.kind;
function drawType(depth: number): Type {
  const n = random(depth > 2 ? 10 : 16);
  if (n < 3) return pick(WHOLES);
  if (n < 7) return { kind: pick(["f64", "boolean", "string", "string"] as const) };
  if (n < 10) return types.length > 0 ? pick(types) : { kind: "string" };
  if (n === 10) return { kind: "any" };
  const of = drawType(depth + 1);
  return { kind: n < 14 ? "list" : "map", of, orNull: n < 14 && of.kind !== "any" && random(3) === 0, fixed: random(3) === 0 };
}
function drawFields(without: string): Field[] {
  const names = NAMES.filter((name) => name !== without).sort(() => random(3) - 1).slice(0, random(7));
  return names.map((name) => {
    const type = drawType(0);
    const mode = type.kind === "any" ? 0 : random(4);
    return { name, type, orNull: mode === 1, optional: mode === 2 };
  });
}
// Declares a type with a name, which can cite the previous ones and, with null or in an array, itself.
function declare(index: number): string {
  const name = `T${index}`;
  const n = random(5);
  if (n === 0) {
    const texts = [...new Set(Array.from({ length: 2 + random(4) }, () => pick(TEXTS)))];
    if (texts.length < 2) texts.push("other");
    types.push({ kind: "literals", name, texts });
    return `type ${name} = ${texts.map(quoted).join(" | ")};`;
  }
  const own = (type: Type, fields: Field[]) => {
    if (random(3) === 0) fields.push({ name: "again", type, orNull: random(2) === 0, optional: false });
    const last = fields.at(-1);
    if (last?.name === "again" && !last.orNull) last.type = { kind: "list", of: type, orNull: false, fixed: false };
  };
  const shown = (fields: Field[], separator: string) => fields.map((field) =>
    `${field.tag !== undefined || random(2) === 0 ? "readonly " : ""}${field.name}${field.optional ? "?" : ""}: ${field.tag !== undefined ? quoted(field.tag) : written(field.type)}${field.orNull ? " | null" : ""}${separator}`).join(" ");
  if (n < 3) {
    const type: Type = { kind: "object", name, fields: drawFields("") };
    own(type, type.fields);
    types.push(type);
    return `interface ${name} { ${shown(type.fields, ";")} }`;
  }
  const tag = pick(["kind", "type", "tag"]);
  const type: Type = { kind: "union", name, tag, cases: [] };
  for (const text of [...new Set(Array.from({ length: 3 }, () => pick(TEXTS))), "last"]) {
    const fields = drawFields(tag);
    own(type, fields);
    fields.splice(random(fields.length + 1), 0, { name: tag, type: { kind: "string" }, orNull: false, optional: false, tag: text });
    type.cases.push({ text, fields });
  }
  types.push(type);
  return `type ${name} = ${type.cases.map(({ fields }) => `| { ${shown(fields, ";")} }`).join(" ")};`;
}

// A text of the type, without what it allows to vary.
const text = (value: string) => JSON.stringify(value);
const NUMBERS = ["0", "1.5", "0.1", "1e-7", "123456789012", "5e-324", "1.7976931348623157e+308", "-2.5", "100"];
function drawValue(type: Type, depth: number): string {
  switch (type.kind) {
    case "whole": {
      const near = BigInt(random(4));
      return String([type.lowest + near, type.highest - near, near, type.lowest === 0n ? near : -near][random(4)]!);
    }
    case "f64": return random(3) === 0 ? pick(NUMBERS) : String((random(2_000_001) - 1_000_000) / pick([1, 3, 7, 1000, 1e20]) + 0);
    case "boolean": return pick(["true", "false"]);
    case "string": return text(random(4) === 0 ? pick(TEXTS) + pick(TEXTS) : pick(TEXTS));
    case "literals": return text(pick(type.texts));
    case "any": return drawAny(depth);
    case "list": return `[${Array.from({ length: depth > 6 ? 0 : random(4) }, () => type.orNull && random(3) === 0 ? "null" : drawValue(type.of, depth + 1)).join()}]`;
    case "map": return `{${[...new Set(Array.from({ length: depth > 6 ? 0 : random(4) }, () => pick(TEXTS)))].map((key) => `${text(key)}:${type.orNull && random(3) === 0 ? "null" : drawValue(type.of, depth + 1)}`).join()}}`;
    case "object": return drawObject(type.fields, depth);
    case "union": return drawObject(pick(type.cases).fields, depth);
  }
}
function drawObject(fields: Field[], depth: number): string {
  return `{${fields.flatMap((field) => {
    if (field.tag !== undefined) return [`${text(field.name)}:${text(field.tag)}`];
    const none = random(depth > 6 ? 1 : 3) === 0;
    if (field.optional && none) return random(4) === 0 ? [`${text(field.name)}:null`] : [];
    return [`${text(field.name)}:${field.orNull && none ? "null" : drawValue(field.type, depth + 1)}`];
  }).join()}}`;
}
function drawAny(depth: number): string {
  const n = random(depth > 5 ? 5 : 8);
  if (n < 5) return ["null", "true", pick(NUMBERS), text(pick(TEXTS)), "-12E+05"][n]!;
  const inside = Array.from({ length: random(4) }, () => drawAny(depth + 1));
  if (n < 7) return `[${inside.join()}]`;
  return `{${[...new Set(inside)].map((value, i) => `${text(TEXTS[i]!)}:${value}`).join()}}`;
}

// ---------------------------------------------------------------- the checking reader

// Reads the bytes as the type and returns the text that stringifyJson must write, or throws where the first problem is.
class Problem extends Error {
  readonly at: number;
  readonly path: string;
  constructor(at: number, path: string) {
    super();
    this.at = at;
    this.path = path;
  }
}
class Reader {
  at = 0;
  path: string[] = [];
  readonly bytes: Buffer;
  readonly exact: boolean;
  constructor(bytes: Buffer, exact: boolean) { this.bytes = bytes; this.exact = exact; }
  fail(at = this.at, path = this.path): never { throw new Problem(at, `$${path.join("")}`); }
  next(): string {
    while (this.at < this.bytes.length && " \t\r\n".includes(String.fromCharCode(this.bytes[this.at]!))) this.at++;
    return this.at < this.bytes.length ? String.fromCharCode(this.bytes[this.at]!) : "";
  }
  take(char: string) {
    if (this.next() !== char) this.fail();
    this.at++;
  }
  string(): string {
    if (this.next() !== "\"") this.fail();
    let i = this.at + 1;
    for (; ; i++) {
      const c = this.bytes[i];
      if (c === undefined || c < 32) this.fail(i);
      if (c === 34) break;
      if (c !== 92) continue;
      const rest = this.bytes.subarray(i, i + 12).toString("latin1");
      const found = /^\\(["\\\/bfnrt]|u(?![dD][89a-fA-F])[0-9a-fA-F]{4}|u[dD][89abAB][0-9a-fA-F]{2}\\u[dD][c-fC-F][0-9a-fA-F]{2})/.exec(rest);
      if (!found) this.fail(i);
      i += found[0].length - 1;
    }
    const raw = this.bytes.subarray(this.at, i + 1).toString("utf8");
    this.at = i + 1;
    return JSON.parse(raw) as string;
  }
  number(): string {
    const start = this.at;
    if (this.bytes[this.at] === 45) this.at++;
    const digits = () => {
      const from = this.at;
      while (this.bytes[this.at]! >= 48 && this.bytes[this.at]! <= 57) this.at++;
      if (from === this.at) this.fail();
    };
    if (this.bytes[this.at] === 48) this.at++;
    else digits();
    if (this.bytes[this.at] === 46) {
      this.at++;
      digits();
    }
    if (this.bytes[this.at] === 69 || this.bytes[this.at] === 101) {
      this.at++;
      if (this.bytes[this.at] === 43 || this.bytes[this.at] === 45) this.at++;
      digits();
    }
    return this.bytes.subarray(start, this.at).toString();
  }
  word(word: string): string {
    if (this.bytes.subarray(this.at, this.at + word.length).toString("latin1") !== word) this.fail();
    this.at += word.length;
    return word;
  }
  // The pairs of an object. The path of each key goes from its end to the comma or the }.
  pairs(each: (key: string, quote: number, named: string) => void) {
    this.take("{");
    let before = "";
    for (let first = true; this.next() !== "}"; first = false) {
      if (!first && this.next() !== ",") this.fail(this.at, [...this.path, before]);
      if (!first) this.at++;
      this.next();
      const quote = this.at;
      const key = this.string();
      const raw = this.bytes.subarray(quote + 1, this.at - 1).toString("utf8");
      const named = /^[A-Za-z_$][A-Za-z_$0-9]*$/.test(raw) ? `.${raw}` : `["${raw}"]`;
      before = named;
      this.path.push(named);
      each(key, quote, named);
      this.path.pop();
    }
  }
  value(type: Type): string {
    const c = this.next();
    const numeric = c === "-" || (c >= "0" && c <= "9");
    switch (type.kind) {
      case "whole": {
        if (!numeric) this.fail();
        const start = this.at;
        const number = this.number();
        if (/^\d$/.test(String.fromCharCode(this.bytes[this.at] ?? 0))) this.fail(); // 01
        if (/[.eE]/.test(number) || BigInt(number) < type.lowest || BigInt(number) > type.highest) this.fail(start);
        return String(BigInt(number));
      }
      case "f64": {
        if (!numeric) this.fail();
        const start = this.at;
        const number = Number(this.number());
        if (!Number.isFinite(number)) this.fail(start);
        return String(number);
      }
      case "boolean": return c === "t" ? this.word("true") : c === "f" ? this.word("false") : this.fail();
      case "string": return text(this.string());
      case "literals": {
        this.next();
        const start = this.at;
        const read = this.string();
        return type.texts.includes(read) ? text(read) : this.fail(start);
      }
      case "any": {
        if (c === "[") return this.value({ kind: "list", of: type, orNull: false, fixed: false });
        if (c === "{") return this.value({ kind: "map", of: type, orNull: false, fixed: false });
        return c === "\"" ? text(this.string()) : numeric ? this.number() : c === "t" ? this.word("true") : c === "f" ? this.word("false") : c === "n" ? this.word("null") : this.fail();
      }
      case "list": {
        this.take("[");
        const items: string[] = [];
        while (this.next() !== "]") {
          if (items.length > 0) {
            if (this.next() !== ",") this.fail(this.at, [...this.path, `[${items.length - 1}]`]);
            this.at++;
            this.path.push(`[${items.length}]`);
            if (this.next() === "]") this.fail();
            this.path.pop();
          }
          this.path.push(`[${items.length}]`);
          items.push(this.maybe(type.of, type.orNull));
          this.path.pop();
        }
        this.at++;
        return `[${items.join()}]`;
      }
      case "map": {
        const values = new Map<string, string>();
        this.pairs((key) => {
          this.take(":");
          values.set(key, this.maybe(type.of, type.orNull));
        });
        this.at++;
        return `{${[...values].map(([key, value]) => `${text(key)}:${value}`).join()}}`;
      }
      case "object": return this.object(type.fields);
      case "union": {
        if (c !== "{") this.fail();
        const start = this.at;
        let found: { text: string; at: number } | undefined;
        try {
          this.pairs((key) => {
            this.take(":");
            this.next();
            const at = this.at;
            if (key !== type.tag) return void this.value({ kind: "any" });
            const read = this.string();
            found = { text: read, at };
            if (!type.cases.some((one) => one.text === read)) this.fail(at);
            throw found;
          });
        } catch (e) {
          if (e !== found || found === undefined) throw e;
          this.path.pop();
        }
        if (found === undefined) this.fail();
        this.at = start;
        return this.object(type.cases.find((one) => one.text === found!.text)!.fields);
      }
    }
  }
  maybe(type: Type, orNull: boolean): string {
    return orNull && this.next() === "n" ? this.word("null") : this.value(type);
  }
  object(fields: Field[]): string {
    const values = new Map<string, string>();
    this.pairs((key, quote) => {
      const field = fields.find((one) => one.name === key);
      if (values.has(key) || (!field && this.exact)) this.fail(quote);
      this.take(":");
      if (!field) return void this.value({ kind: "any" });
      values.set(key, this.maybe(field.type, field.orNull || field.optional));
    });
    if (fields.some((field) => !field.optional && !values.has(field.name))) this.fail();
    this.at++;
    return `{${fields.filter((field) => values.has(field.name) && !(field.optional && values.get(field.name) === "null")).map((field) => `${text(field.name)}:${values.get(field.name)}`).join()}}`;
  }
}
function firstBad(bytes: Buffer): number {
  for (let at = 0; at < bytes.length;) {
    const size = [1, 2, 3, 4].find((n) => {
      const part = bytes.subarray(at, at + n);
      return part.length === n && !part.toString("utf8").includes("\ufffd") && part.toString("utf8").length === (n === 4 ? 2 : 1);
    }) ?? (bytes.subarray(at, at + 3).equals(Buffer.from("\ufffd")) ? 3 : 0);
    if (size === 0) return at;
    at += size;
  }
  return bytes.length;
}
function model(bytes: Buffer, type: Type, exact: boolean): string {
  const reader = new Reader(bytes, exact);
  const bad = firstBad(bytes);
  try {
    const read = reader.value(type);
    reader.next();
    if (reader.at < bytes.length || bad < bytes.length) reader.fail();
    return `ok ${read}`;
  } catch (e) {
    if (!(e instanceof Problem)) throw e;
    if (bad <= e.at && bad < bytes.length) return `no ${bad}`; // the path is that of whoever was reading there, which the model does not keep
    const path = Buffer.from(e.path);
    let end = Math.min(200, path.length);
    while (end < path.length && (path[end]! & 0xc0) === 0x80) end--;
    return `no ${e.at} ${path.subarray(0, end)} `;
  }
}

// The same contents with spaces, another order of the fields, escapes and fields that the type does not have.
function vary(value: string, ordered = false): string {
  const space = () => random(8) === 0 ? pick([" ", "  ", "\t", "\r"]) : "";
  const reader = new Reader(Buffer.from(value), false);
  const go = (): string => {
    const c = reader.next();
    if (c === "[") {
      const items: string[] = [];
      reader.at++;
      while (reader.next() !== "]") {
        if (items.length > 0) reader.at++;
        items.push(space() + go() + space());
      }
      reader.at++;
      return `[${items.join() || space()}]`;
    }
    if (c === "{") {
      const pairs: string[] = [];
      reader.pairs((key) => {
        reader.at++;
        pairs.push(`${space()}${escaped(key)}${space()}:${space()}${go()}${space()}`);
      });
      reader.at++;
      if (random(6) === 0) pairs.push(`"unknown":${drawAny(3)}`);
      return `{${(ordered ? pairs : pairs.sort(() => random(3) - 1)).join() || space()}}`;
    }
    return c === "\"" ? escaped(reader.string()) : reader.value({ kind: "any" });
  };
  const escaped = (value: string) => random(3) > 0 ? text(value)
    : `"${[...value].map((c) => c < " " || c === "\"" || c === "\\" || random(3) === 0 ? [...Array(c.length).keys()].map((i) => `\\u${c.charCodeAt(i).toString(16).padStart(4, "0")}`).join("") : c).join("")}"`;
  return space() + go() + space();
}
// A text damaged in one place. Without LF, which separates the texts.
function spoil(value: string): Buffer {
  const bytes = Buffer.from(value);
  const at = random(bytes.length + 1);
  const n = random(5);
  const added = Buffer.from(pick(["{", "}", "[", "]", ",", ":", "\"", "\\", "0", "-", ".", "e", "n", " ", "\0", "é", "null", "{}", "[]", "true", "\"a\":1,", "\ufeff"]));
  if (n === 0) return bytes.subarray(0, at);
  if (n === 1) return Buffer.concat([bytes.subarray(0, at), bytes.subarray(at + 1 + random(3))]);
  if (n === 2) return Buffer.concat([bytes.subarray(0, at), added, bytes.subarray(at)]);
  if (n === 3) return Buffer.concat([bytes.subarray(0, at), added, bytes.subarray(at + 1)]);
  return Buffer.concat([bytes.subarray(0, at), Buffer.from([pick([0x80, 0xff, 0xc3, 0xe2, 0xed, 0xf4])]), bytes.subarray(at + random(2))]);
}

const PER_PROGRAM = 30;
const PER_TYPE = 400;
for (let done = 0; done < count;) {
  types = [];
  const declared = Array.from({ length: PER_PROGRAM }, (_, i) => declare(i));
  const roots = [...types, ...Array.from({ length: 10 }, () => drawType(0))];
  const source = `import { FileFailed, readText } from "std/fs";
import { JsonValue, parseJson, parseJsonExact, stringifyJson } from "std/json";
${declared.join("\n")}
function pass<T extends Json>(text: string, exact: boolean): string {
  try {
    return \`ok \${try stringifyJson(exact ? try parseJsonExact<T>(text) : try parseJson<T>(text))}\`;
  } catch (e) {
    switch (e.kind) {
      case "InvalidJson": return \`no \${e.offset} \${e.path} \${e.reason}\`;
      case "JsonFailed": return \`failed \${e.path} \${e.reason}\`;
    }
  }
}
function as(type: usize, text: string, exact: boolean): string {
  switch (type) {
${roots.map((type, i) => `    case ${i}: return pass<${written(type)}>(text, exact);`).join("\n")}
    default: return "?";
  }
}
export function main(): void uses io.out, os.args, fs.read {
  try {
    const lines = (try readText(args()[0])).split("\\n");
    for (let i: usize = 0; i < lines.length; i++) {
      print(as(i % ${roots.length}, lines[i], i / ${roots.length} % 2 === 1));
    }
  } catch (e) {
    switch (e.kind) {
      case "FileFailed": break;
    }
  }
}
`;
  const path = join(folder, "sorteado.ty");
  writeFileSync(path, source);
  const drawn = build("sorteado", path);
  const lines: { bytes: Buffer; type: Type; exact: boolean }[] = [];
  for (let i = 0; i < PER_TYPE; i++) {
    for (const type of roots) {
      const value = drawValue(type, 0);
      const varied = i % 4 === 0 ? value : vary(value);
      lines.push({ bytes: i % 4 === 3 ? spoil(varied) : Buffer.from(varied), type, exact: i % 2 === 1 });
    }
  }
  writeFileSync(join(folder, "textos"), Buffer.concat(lines.flatMap(({ bytes }, i) => i === 0 ? [bytes] : [Buffer.from("\n"), bytes])));
  const answers = said(drawn, ["textos"]);
  expect("linhas", answers.length, lines.length);
  lines.forEach(({ bytes, type, exact }, i) => {
    const wanted = model(bytes, type, exact);
    const answer = answers[i] ?? "";
    expect(`${written(type)}${exact ? " exato" : ""}: ${bytes.toString().slice(0, 300)}`, wanted.startsWith("ok ") ? answer : answer.slice(0, wanted.length), wanted);
    if (answer.startsWith("ok ")) JSON.parse(answer.slice(3));
  });
  done += lines.length;
  if (failures > 0) {
    console.log(`programa sorteado: ${path}`);
    break;
  }
}

console.log(`std/json: ${checks} verificações, ${failures} falhas`);
process.exitCode = failures === 0 ? 0 : 1;
