import { readFileSync } from "node:fs";

interface Node {
  readonly key: number;
  count: number;
  left: Node | null;
  right: Node | null;
}

function insert(root: Node | null, key: number): Node {
  const leaf: Node = { key, count: 1, left: null, right: null };
  if (root === null) return leaf;
  let node = root;
  while (true) {
    if (key === node.key) {
      node.count++;
      return root;
    }
    const next = key < node.key ? node.left : node.right;
    if (next === null) {
      if (key < node.key) node.left = leaf;
      else node.right = leaf;
      return root;
    }
    node = next;
  }
}

function find(root: Node | null, key: number): boolean {
  let node = root;
  while (node !== null) {
    if (key === node.key) return true;
    node = key < node.key ? node.left : node.right;
  }
  return false;
}

function height(node: Node | null): number {
  return node === null ? 0 : 1 + Math.max(height(node.left), height(node.right));
}

function collect(node: Node | null, keys: number[]): void {
  if (node !== null) {
    collect(node.left, keys);
    keys.push(node.key);
    collect(node.right, keys);
  }
}

const amount = Number(readFileSync(0, "utf8") || "400000");
let root: Node | null = null;
let seed = 1;
for (let i = 0; i < amount; i++) {
  seed = (seed * 48271) % 2147483647;
  root = insert(root, seed % 1000000);
}
let found = 0;
for (let key = 0; key < 1000000; key++) if (find(root, key)) found++;
const keys: number[] = [];
collect(root, keys);
let ordered = true;
let sum = 0;
for (let i = 0; i < keys.length; i++) {
  ordered = ordered && (i === 0 || keys[i - 1]! < keys[i]!);
  sum += keys[i]!;
}
console.log(`${keys.length} chaves, ${found} achadas, altura ${height(root)}`);
console.log(`em ordem: ${ordered}, soma ${sum}`);
