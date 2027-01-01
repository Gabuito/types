// `copy` in random graphs, with cycles, links, arrays, maps, strings, constants and numbers that
// can be null. The program walks the original and the copy together: each object of the copy takes the
// place of a single one of the original, and none belongs to both. Then it changes the whole copy and checks
// that the original is still as it was made. It runs again with a collection at each allocation and with
// memory limits that run out in the middle of a copy.
// Usage: node compiler/test/graphs.ts [--seed N] [--count N] [--wine]
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "100000" }, wine: { type: "boolean" }, work: { type: "string" } },
});
const folder = workFolder("graphs");

const source = `
struct Point { x: i32; y: f64; near: [u8; 3]; }
interface Plain { n: u32; x: f64; }
interface Item { readonly kind: "item"; mark: u32; owner: Node; }
interface Pair { readonly kind: "pair"; mark: u32; one: Node | null; other: Node; }
type Part = Item | Pair;
interface Node {
  mark: u32;
  next: Node | null;
  links: Node[];
  grid: (Node | null)[][];
  shared: u32[];
  points: Point[];
  table: Map<u32, Node>;
  seen: Set<string>;
  part: Part | null;
  plain: Plain;
  at: Point;
  name: string;
  words: readonly string[];
  sizes: readonly u32[];
  empty: u8[];
  maybe: u64 | null;
  flag: boolean;
}
const WORDS: readonly string[] = ["a", "bc", "def"];
const SIZES: readonly u32[] = [7, 8, 9, 10];
const NONE: readonly string[] = [];

interface Random { state: u64; }
function next(ref r: Random, below: u64): u64 {
  let x = r.state;
  x = x ^ x << 13; x = x ^ x >> 7; x = x ^ x << 17;
  r.state = x;
  return (wrap<u64>(x * 0x9e3779b97f4a7c15) >> 20) % below;
}

interface Made { nodes: Node[]; arrays: u32[][]; plains: Plain[]; }

// The same seed always makes the same graph.
function make(seed: u64, most: u64): Made {
  const r: Random = { state: seed };
  const count = usize(1 + next(ref r, 1 + next(ref r, most)));
  const arrays: u32[][] = [[], [1], [1, 2, 3]];
  const plains: Plain[] = [{ n: 1, x: 0.5 }, { n: 2, x: 1.5 }];
  const nodes: Node[] = [];
  for (let i: usize = 0; i < count; i++) {
    const n = u32(i);
    const points: Point[] = [];
    for (let k: u64 = next(ref r, 4); k > 0; k--) { points.push({ x: i32(k), y: f64(n), near: [u8(k), 2, 3] }); }
    nodes.push({
      mark: n, next: null, links: [], grid: [], shared: arrays[usize(next(ref r, 3))], points,
      table: new Map<u32, Node>(), seen: new Set<string>(), part: null, plain: plains[usize(next(ref r, 2))],
      at: { x: i32(n), y: 0.25, near: [1, 2, 3] }, name: \`n\${n}\`,
      words: next(ref r, 3) === 0 ? NONE : next(ref r, 2) === 0 ? WORDS : [\`w\${n}\`, "x"],
      sizes: next(ref r, 2) === 0 ? SIZES : [n], empty: [],
      maybe: next(ref r, 2) === 0 ? null : next(ref r, 2) === 0 ? u64(n) : 0xfffffffffffffff0 + u64(n % 16), flag: next(ref r, 2) === 0,
    });
  }
  for (const node of nodes) {
    if (next(ref r, 4) !== 0) { node.next = nodes[usize(next(ref r, u64(count)))]; }
    for (let k: u64 = next(ref r, 4); k > 0; k--) { node.links.push(nodes[usize(next(ref r, u64(count)))]); }
    for (let k: u64 = next(ref r, 3); k > 0; k--) {
      const row: (Node | null)[] = [];
      for (let j: u64 = next(ref r, 3); j > 0; j--) { row.push(next(ref r, 3) === 0 ? null : nodes[usize(next(ref r, u64(count)))]); }
      node.grid.push(row);
      if (next(ref r, 3) === 0) { node.grid.push(row); } // the same row twice
    }
    for (let k: u64 = next(ref r, 3); k > 0; k--) {
      node.table.set(u32(next(ref r, 100)), nodes[usize(next(ref r, u64(count)))]);
      node.seen.add(\`s\${next(ref r, 9)}\`);
    }
    const kind = next(ref r, 4);
    if (kind === 0) { node.part = { kind: "item", mark: node.mark, owner: node }; }
    if (kind === 1) { node.part = { kind: "pair", mark: node.mark, one: node.next, other: nodes[usize(next(ref r, u64(count)))] }; }
    if (kind === 2) { node.part = nodes[usize(next(ref r, u64(count)))].part; } // the part of another one
  }
  return { nodes, arrays, plains };
}

function check(right: boolean, what: string, ref bad: string[]): void { if (!right) { bad.push(what); } }

function said(list: readonly u32[]): string { let s = ""; for (const n of list) { s += \`\${n} \`; } return s; }

interface Work { a: Node[]; b: Node[]; }

// b goes with a: the first time it is noted, and after that it must be the same object.
function pair(a: Node, b: Node, ref found: (Node | null)[], ref work: Work, ref bad: string[]): void {
  check(a !== b, "the same object", ref bad);
  check(a.mark === b.mark, "another object", ref bad);
  const known = found[usize(a.mark)];
  if (known === null) { found[usize(a.mark)] = b; work.a.push(a); work.b.push(b); }
  else { check(known === b, "a link was lost", ref bad); }
}
function maybePair(a: Node | null, b: Node | null, ref found: (Node | null)[], ref work: Work, ref bad: string[]): void {
  if (a === null || b === null) { check(a === null && b === null, "null", ref bad); return; }
  pair(a, b, ref found, ref work, ref bad);
}

// Walks through both. If isCopy, none of the objects may be the same.
function compare(first: Node, second: Node, count: usize, isCopy: boolean, ref bad: string[]): Node[] {
  const found: (Node | null)[] = new Array<Node | null>(count).fill(null);
  const work: Work = { a: [], b: [] };
  const all: Node[] = [];
  const parts: (Part | null)[] = new Array<Part | null>(count).fill(null);
  const arrays: (u32[] | null)[] = [null, null, null, null];
  const plains: (Plain | null)[] = [null, null, null];
  pair(first, second, ref found, ref work, ref bad);
  while (work.a.length > 0 && bad.length === 0) {
    const a = work.a.pop()!;
    const b = work.b.pop()!;
    all.push(b);
    maybePair(a.next, b.next, ref found, ref work, ref bad);
    check(a.links !== b.links && a.links.length === b.links.length, "links", ref bad);
    for (const [i, one] of a.links.entries()) { pair(one, b.links[i], ref found, ref work, ref bad); }
    check(a.grid !== b.grid && a.grid.length === b.grid.length, "grid", ref bad);
    for (const [i, row] of a.grid.entries()) {
      check(row !== b.grid[i] && row.length === b.grid[i].length, "row", ref bad);
      if (i > 0) { check((row === a.grid[i - 1]) === (b.grid[i] === b.grid[i - 1]), "the same row", ref bad); }
      for (const [j, one] of row.entries()) { maybePair(one, b.grid[i][j], ref found, ref work, ref bad); }
    }
    check(a.table.size === b.table.size && a.seen.size === b.seen.size, "size", ref bad);
    const keys: u32[] = [...b.table.keys()];
    let at: usize = 0;
    for (const [key, one] of a.table) {
      check(keys[at] === key, "order", ref bad);
      at++;
      maybePair(one, b.table.get(key), ref found, ref work, ref bad);
    }
    for (const word of a.seen) { check(b.seen.has(word), "word", ref bad); }
    const x = a.part;
    const y = b.part;
    if (x === null || y === null) { check(x === null && y === null, "part", ref bad); }
    else {
      check(x !== y && x.mark === y.mark, "part", ref bad);
      const known = parts[usize(x.mark)];
      check(known === null || known === y, "the link of a part", ref bad);
      parts[usize(x.mark)] = y;
      if (x.kind === "item" && y.kind === "item") { pair(x.owner, y.owner, ref found, ref work, ref bad); }
      else if (x.kind === "pair" && y.kind === "pair") {
        maybePair(x.one, y.one, ref found, ref work, ref bad);
        pair(x.other, y.other, ref found, ref work, ref bad);
      } else { bad.push("kind"); }
    }
    check(a.shared !== b.shared && said(a.shared) === said(b.shared), "numbers", ref bad);
    const one = arrays[a.shared.length];
    check(one === null || one === b.shared, "the link of an array", ref bad);
    arrays[a.shared.length] = b.shared;
    check(a.plain !== b.plain && a.plain.n === b.plain.n && a.plain.x === b.plain.x, "plain", ref bad);
    const plain = plains[usize(a.plain.n)];
    check(plain === null || plain === b.plain, "the link of a plain object", ref bad);
    plains[usize(a.plain.n)] = b.plain;
    check(a.points !== b.points && a.points.length === b.points.length, "points", ref bad);
    for (const [i, p] of a.points.entries()) { check(p.x === b.points[i].x && p.y === b.points[i].y && p.near[0] === b.points[i].near[0], "point", ref bad); }
    check(a.at.x === b.at.x && a.at.y === b.at.y && a.at.near[2] === b.at.near[2], "at", ref bad);
    check(a.name === b.name && a.words.join(" ") === b.words.join(" ") && said(a.sizes) === said(b.sizes), "text", ref bad);
    check(!isCopy || (a.words !== b.words && a.sizes !== b.sizes), "a constant", ref bad);
    check(a.empty !== b.empty && b.empty.length === 0, "empty", ref bad);
    check(a.maybe === b.maybe && a.flag === b.flag, "value", ref bad);
  }
  return all;
}

function spoil(ref all: Node[]): void {
  for (const node of all) {
    node.mark += 1000000;
    node.next = null;
    for (let i: usize = 0; i < node.links.length; i++) { node.links[i] = node; }
    node.links.push(node);
    for (const row of node.grid) { row.push(null); }
    node.shared.push(99);
    for (let i: usize = 0; i < node.points.length; i++) { node.points[i].x = -1; }
    node.points.push({ x: 0, y: 0, near: [0, 0, 0] });
    node.table.clear();
    node.table.set(5000, node);
    node.seen.add("new");
    const part = node.part;
    if (part !== null) { part.mark = 77; }
    node.plain.n = 0;
    node.at.x = -5;
    node.empty.push(1);
  }
}

export function main(): void uses io.out, os.args {
  const given = args();
  const seed = parse<u64>(given[0]) ?? 1;
  const count = parse<u64>(given[1]) ?? 1;
  const most = parse<u64>(given[2]) ?? 1;
  let copied: u64 = 0;
  for (let i: u64 = 0; i < count; i++) {
    const own = wrap<u64>((seed + i) * 0x9e3779b97f4a7c15) | 1;
    const made = make(own, most);
    const nodes = made.nodes;
    const bad: string[] = [];
    const second = copy nodes[0];
    const all = compare(nodes[0], second, nodes.length, true, ref bad);
    spoil(ref all);
    const list = copy nodes; // all of them, the links between them too
    for (const [k, node] of list.entries()) { check(node !== nodes[k] && node.mark === u32(k), "element", ref bad); }
    const again = compare(nodes[0], list[0], nodes.length, true, ref bad);
    spoil(ref again);
    const same = make(own, most).nodes;
    const seen: boolean[] = new Array<boolean>(nodes.length).fill(false); // once for each is enough
    for (const [k, node] of nodes.entries()) { // the original is as it was made
      check(node.mark === u32(k), "the original changed", ref bad);
      if (bad.length > 0 || seen[k]) { continue; }
      for (const one of compare(node, same[k], nodes.length, false, ref bad)) { seen[usize(one.mark)] = true; }
    }
    if (bad.length > 0) { print(\`graph \${seed + i}: \${bad[0]}\`); return; }
    copied += u64(all.length + again.length);
  }
  print(\`\${count} graphs, \${copied > 0 ? "right" : "empty"}\`);
}
`;
writeFileSync(join(folder, "graphs.ty"), source);

const long = `
interface Link { value: u32; next: Link | null; }
interface Tree { left: Tree | null; right: Tree | null; value: u32; }
function tree(depth: u32): Tree {
  return depth === 0
    ? { left: null, right: null, value: 1 }
    : { left: tree(depth - 1), right: tree(depth - 1), value: depth };
}
function sum(t: Tree | null): u64 { return t === null ? 0 : u64(t.value) + sum(t.left) + sum(t.right); }
export function main(): void uses io.out {
  let list: Link | null = null;
  for (let i: u32 = 0; i < 3000000; i++) { list = { value: i, next: list }; }
  const other = copy list;
  list!.value = 7;
  let total: u64 = 0;
  let count: u32 = 0;
  for (let at = other; at !== null; at = at.next) { total += u64(at.value); count++; }
  print(\`\${count} \${total} \${list !== other}\`);
  const t = tree(19);
  print(sum(copy t));
  const numbers: u64[] = new Array<u64>(5000000).fill(3);
  const more = copy numbers;
  more[0] = 4;
  print(\`\${more.length} \${numbers[0]} \${more[0]} \${more[4999999]}\`);
}
`;
writeFileSync(join(folder, "long.ty"), long);

let failures = 0;
function expect(what: string, command: string[], variables: Record<string, string>, code: number, output: string): void {
  const names = Object.entries(variables).map(([name, value]) => `${name}=${value}`);
  const result = wine
    ? run([...wine.prefix, ...names, wine.loader, ...command], "", { timeoutMs: 600_000 })
    : run(command, "", { timeoutMs: 600_000, env: variables });
  const text = result.stdout.replaceAll("\r", "").trim();
  if (result.exit === code && text === output) return;
  failures++;
  console.log(`FALHA ${what}: código ${result.exit}, ${text || "sem saída"}\n${result.stderr.slice(0, 500)}`);
}

for (const [name, debug] of [["graphs", false], ["graphs", true], ["long", false]] as const) {
  const target = join(folder, `${name}${debug ? "-debug" : ""}${exe}`);
  const built = run([...(wine ? [...wine.prefix, wine.loader] : []), compiler, "build", ...(debug ? ["--debug-alloc"] : []), join(folder, `${name}.ty`), "-o", target], "", { timeoutMs: 60_000 });
  if (built.exit !== 0) {
    console.log(`${built.exit} ${built.stderr}${built.stdout}`);
    process.exit(1);
  }
}
const seed = Number(options.seed);
const count = Number(options.count);
const graphs = join(folder, `graphs${exe}`);
const careful = join(folder, `graphs-debug${exe}`);
const right = (many: number) => `${many} graphs, right`;
expect("grafos pequenos", [graphs, `${seed}`, `${count}`, "12"], {}, 0, right(count));
const large = Math.ceil(count / 500);
expect("grafos grandes", [graphs, `${seed + count}`, `${large}`, "3000"], {}, 0, right(large));
const few = Math.ceil(count / 100);
expect("coleta em cada alocação", [careful, `${seed + 7}`, `${few}`, "12"], { TYPES_GC_STRESS: "1" }, 0, right(few));
// with little memory, either the copy is right or the program ends with 105
let ended = 0;
for (let limit = 20_000; limit < 3_000_000; limit = Math.floor(limit * 1.35)) {
  const command = [careful, `${seed + limit}`, "20", "600"];
  const env = { TYPES_HEAP_LIMIT: String(limit) };
  const result = wine
    ? run([...wine.prefix, `TYPES_HEAP_LIMIT=${limit}`, wine.loader, ...command], "", { timeoutMs: 600_000 })
    : run(command, "", { timeoutMs: 600_000, env });
  const text = result.stdout.replaceAll("\r", "").trim();
  if (result.exit === 105 && text === "") ended++;
  else if (result.exit !== 0 || text !== right(20)) {
    failures++;
    console.log(`FALHA limite ${limit}: código ${result.exit}, ${text}`);
  }
}
if (ended === 0) {
  failures++;
  console.log("FALHA nenhum limite acabou com a memória: o teste não confere nada");
}
expect("lista de 3 milhões, árvore e vetor grande", [join(folder, `long${exe}`)], {}, 0, `3000000 4499998500000 true\n${2 ** 19 + Array.from({ length: 19 }, (_, i) => (19 - i) * 2 ** i).reduce((a, b) => a + b, 0)}\n5000000 3 4 3`);
console.log(`copy: ${count} grafos pequenos, ${large} grandes, ${few} com coleta em cada alocação, ${ended} limites que acabaram com a memória, semente ${seed}: ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
