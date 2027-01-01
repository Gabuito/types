// Checks tests/programs/parser-tables in 200 grammars or more with another method. The states and the
// conflicts have to be those of the canonical LR(1) table with the states of equal items merged. Without
// conflicts, a sentence is accepted only if Earley's algorithm accepts it, with a tree that the grammar
// allows, and refused at the same word. With precedences, the tree is that of a parser written by hand.
// Usage: node compiler/test/grammars.ts [--wine] [--seed SEED] [--count GRAMMARS]
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { compiler, exe, root, wine, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { wine: { type: "boolean" }, seed: { type: "string", default: "1" }, count: { type: "string", default: "400" } },
});
let state = Number(options.seed) * 7919 + 1;
const below = (n: number) => (state = (state * 48271) % 2147483647, Math.floor(state / 11) % n);
const pick = <T>(list: readonly T[]): T => list[below(list.length)]!;

type Rule = { left: string; right: string[] };
type Tree = string | { name: string; children: Tree[] };
interface Case {
  text: string;
  states?: number;
  conflicts?: number;
  sentences: { words: string[]; wanted: (answer: string) => string | null }[];
}

function tablesOf(rules: Rule[]): { states: number; conflicts: number } {
  const all = [{ left: "", right: [rules[0]!.left] }, ...rules];
  const inside = new Set(rules.map((rule) => rule.left));
  const first = new Map<string, Set<string>>([...inside].map((name) => [name, new Set<string>()])); // "" if it can be empty
  const start = (symbols: string[]): Set<string> => {
    const found = new Set<string>();
    for (const symbol of symbols) {
      if (!inside.has(symbol)) return found.add(symbol);
      for (const terminal of first.get(symbol)!) if (terminal) found.add(terminal);
      if (!first.get(symbol)!.has("")) return found;
    }
    return found.add("");
  };
  for (let size = -1; size !== [...first.values()].reduce((sum, set) => sum + set.size, 0);) {
    size = [...first.values()].reduce((sum, set) => sum + set.size, 0);
    for (const { left, right } of rules) for (const terminal of start(right)) first.get(left)!.add(terminal);
  }
  // An item is "rule.position.symbol that comes after".
  const close = (kernel: string[]): string[] => {
    const items = new Set(kernel);
    for (const item of items) {
      const [rule, dot, after] = item.split(" ") as [string, string, string];
      const right = all[Number(rule)]!.right;
      const next = right[Number(dot)];
      if (next === undefined || !inside.has(next)) continue;
      const follow = start([...right.slice(Number(dot) + 1), after]);
      all.forEach(({ left }, i) => left === next && follow.forEach((terminal) => items.add(`${i} 0 ${terminal}`)));
    }
    return [...items].sort();
  };
  const states = new Map<string, string[]>();
  const waiting = [close(["0 0 $"])];
  states.set(waiting[0]!.join(), waiting[0]!);
  const shifts = new Map<string, Set<string>>();
  const coreOf = (items: string[]) => [...new Set(items.map((item) => item.split(" ").slice(0, 2).join(" ")))].sort().join();
  for (let items = waiting.pop(); items; items = waiting.pop()) {
    if (states.size > 1500) return { states: -1, conflicts: -1 };
    const moves = new Map<string, string[]>();
    for (const item of items) {
      const [rule, dot, after] = item.split(" ") as [string, string, string];
      const next = all[Number(rule)]!.right[Number(dot)];
      if (next !== undefined) moves.set(next, [...(moves.get(next) ?? []), `${rule} ${Number(dot) + 1} ${after}`]);
    }
    shifts.set(coreOf(items), new Set([...moves.keys()].filter((symbol) => !inside.has(symbol))));
    for (const kernel of moves.values()) {
      const next = close(kernel);
      if (states.has(next.join())) continue;
      states.set(next.join(), next);
      waiting.push(next);
    }
  }
  const merged = new Map<string, Set<string>>();
  for (const items of states.values()) {
    const core = coreOf(items);
    if (!merged.has(core)) merged.set(core, new Set());
    for (const item of items) merged.get(core)!.add(item);
  }
  let conflicts = 0;
  for (const [core, items] of merged) {
    const actions = new Map<string, number>([...shifts.get(core)!].map((terminal) => [terminal, 1]));
    for (const item of items) {
      const [rule, dot, after] = item.split(" ") as [string, string, string];
      if (Number(dot) === all[Number(rule)]!.right.length) actions.set(after, (actions.get(after) ?? 0) + 1);
    }
    for (const count of actions.values()) conflicts += count - 1;
  }
  return { states: merged.size, conflicts };
}

// How many words can be the start of a sentence, and whether all of them are a whole sentence.
function earley(rules: Rule[], words: string[]): { viable: number; whole: boolean } {
  const all = [{ left: "", right: [rules[0]!.left] }, ...rules];
  const inside = new Set(rules.map((rule) => rule.left));
  // Only holds for grammars in which every symbol generates some sentence, which the caller guarantees.
  const sets: Set<string>[] = [new Set(["0 0 0"])];
  for (let at = 0; ; at++) {
    const items = sets[at]!;
    for (let size = -1; size !== items.size;) {
      size = items.size;
      for (const item of [...items]) {
        const [rule, dot, from] = item.split(" ").map(Number) as [number, number, number];
        const { left, right } = all[rule]!;
        const next = right[dot];
        if (next === undefined) {
          for (const other of [...sets[from]!]) {
            const [r, d, f] = other.split(" ").map(Number) as [number, number, number];
            if (all[r]!.right[d] === left) items.add(`${r} ${d + 1} ${f}`);
          }
        } else if (inside.has(next)) {
          all.forEach((other, i) => other.left === next && items.add(`${i} 0 ${at}`));
        }
      }
    }
    if (at === words.length) return { viable: at, whole: items.has("0 1 0") };
    const after = new Set<string>();
    for (const item of items) {
      const [rule, dot, from] = item.split(" ").map(Number) as [number, number, number];
      if (all[rule]!.right[dot] === words[at]) after.add(`${rule} ${dot + 1} ${from}`);
    }
    if (after.size === 0) return { viable: at, whole: false };
    sets.push(after);
  }
}

function readTree(text: string): Tree {
  const words = text.replaceAll("(", "").split(/ |(?=\))/);
  const opens = text.split(" ").map((word) => word.startsWith("("));
  const stack: { name: string; children: Tree[] }[] = [{ name: "", children: [] }];
  let at = 0;
  for (const word of words) {
    if (word === ")") {
      const done = stack.pop()!;
      stack[stack.length - 1]!.children.push(done);
    } else if (opens[at++]) {
      stack.push({ name: word, children: [] });
    } else {
      stack[stack.length - 1]!.children.push(word);
    }
  }
  return stack[0]!.children[0]!;
}
const nameOf = (tree: Tree) => (typeof tree === "string" ? tree : tree.name);
const leaves = (tree: Tree): string[] => (typeof tree === "string" ? [tree] : tree.children.flatMap(leaves));
const allowed = (rules: Rule[], tree: Tree): boolean =>
  typeof tree === "string" || (rules.some(({ left, right }) => left === tree.name && right.join(" ") === tree.children.map(nameOf).join(" ")) && tree.children.every((child) => allowed(rules, child)));

function derive(rules: Rule[], symbol: string, depth: number): string[] {
  const mine = rules.filter((rule) => rule.left === symbol);
  if (mine.length === 0) return [symbol];
  const simple = mine.filter(({ right }) => !right.some((name) => rules.some((rule) => rule.left === name)));
  return (depth <= 0 && simple.length ? pick(simple) : pick(mine)).right.flatMap((name) => (depth < -8 ? [] : derive(rules, name, depth - 1)));
}

function common(): Case {
  const names = ["s", "t", "u", "v"].slice(0, 1 + below(4));
  const terminals = ["a", "b", "c", "d", "e"].slice(0, 2 + below(4));
  const rules: Rule[] = [];
  for (const left of names) {
    const written = new Set<string>();
    for (let n = 1 + below(3); n > 0; n--) written.add(Array.from({ length: below(8) === 0 ? 0 : 1 + below(3) }, () => pick(below(5) < 2 ? names : terminals)).join(" "));
    // An alternative of terminals only: every symbol generates some sentence.
    if (![...written].some((right) => right.split(" ").every((name) => !names.includes(name)))) written.add(pick(terminals));
    for (const right of written) rules.push({ left, right: right === "" ? [] : right.split(" ") });
  }
  const { states, conflicts } = tablesOf(rules);
  const lines = names.map((left) => `${left} -> ${rules.filter((rule) => rule.left === left).map((rule) => rule.right.join(" ")).join(" | ")}`);
  const sentences: Case["sentences"] = [];
  const known = terminals.filter((name) => rules.some((rule) => rule.right.includes(name)));
  for (let i = 0; i < 6 && conflicts === 0; i++) {
    const words = derive(rules, names[0]!, 4).slice(0, 14);
    if (i > 2 && known.length) words.splice(below(words.length + 1), below(2), pick(known));
    const { viable, whole } = earley(rules, words);
    sentences.push({
      words,
      wanted(answer) {
        if (!whole) return answer.startsWith(`não: ${viable + 1}, ${words[viable] ?? "$"};`) ? null : `recusa na palavra ${viable + 1}`;
        if (!answer.startsWith("sim: ")) return "aceita";
        const tree = readTree(answer.slice(5));
        return nameOf(tree) === names[0] && allowed(rules, tree) && leaves(tree).join(" ") === words.join(" ") ? null : "uma árvore da gramática";
      },
    });
  }
  return { text: [...lines, ...sentences.map(({ words }) => `> ${words.join(" ")}`)].join("\n"), states, conflicts, sentences };
}

// Expressions with operators of random precedences.
function ordered(): Case {
  const operators = ["+", "-", "*", "/", "^", "<", "&"].slice(0, 2 + below(6));
  const levels: { side: string; names: string[] }[] = [];
  for (const name of operators) {
    if (levels.length === 0 || below(2)) levels.push({ side: pick(["left", "right", "nonassoc"]), names: [name] });
    else levels[levels.length - 1]!.names.push(name);
  }
  const levelOf = (name: string) => levels.findIndex((level) => level.names.includes(name));
  const analyze = (words: string[]): string => {
    let at = 0;
    const refuse = () => {
      throw new Error(`não: ${at + 1}, ${words[at] ?? "$"};`);
    };
    const operand = (): string => {
      if (words[at] === "id") return at++, "(e id)";
      if (words[at] !== "(") refuse();
      at++;
      const inner = climb(0);
      if (words[at] !== ")") refuse();
      at++;
      return `(e ( ${inner} ))`;
    };
    const climb = (lowest: number): string => {
      let left = operand();
      let barred = -1; // another operator of this level cannot come
      while (at < words.length && levelOf(words[at]!) >= lowest) {
        const name = words[at]!;
        const level = levelOf(name);
        if (level === barred) refuse();
        const { side } = levels[level]!;
        at++;
        left = `(e ${left} ${name} ${climb(side === "right" ? level : level + 1)})`;
        barred = side === "nonassoc" ? level : -1;
      }
      return left;
    };
    try {
      const tree = climb(0);
      if (at < words.length) refuse();
      return `sim: ${tree}`;
    } catch (error) {
      return (error as Error).message;
    }
  };
  const sentences = Array.from({ length: 6 }, () => {
    const make = (depth: number): string[] => {
      const words = depth > 0 && below(4) === 0 ? ["(", ...make(depth - 1), ")"] : ["id"];
      for (let n = below(5); n > 0; n--) words.push(pick(operators), "id");
      return words;
    };
    const words = make(2);
    if (below(5) === 0) words.splice(below(words.length), 1);
    const right = analyze(words);
    return { words, wanted: (answer: string) => ((right.startsWith("sim") ? answer === right : answer.startsWith(right)) ? null : right) };
  });
  const text = [...levels.map(({ side, names }) => `%${side} ${names.join(" ")}`), `e -> ${operators.map((name) => `e ${name} e`).join(" | ")} | ( e ) | id`, ...sentences.map(({ words }) => `> ${words.join(" ")}`)];
  return { text: text.join("\n"), conflicts: 0, sentences };
}

const cases = Array.from({ length: Number(options.count) }, (_, i) => (i % 5 === 4 ? ordered() : common()));
const folder = workFolder("grammars");
const program = join(folder, `tables${exe}`);
const command = wine ? [...wine.prefix, wine.loader] : [];
const run = (line: string[], input = "") => spawnSync([...command, ...line][0]!, [...command, ...line].slice(1), { input, encoding: "utf8", timeout: 120_000, maxBuffer: 1 << 28 });
const built = run([compiler, "build", join(root, "tests/programs/parser-tables/main.ty"), "-o", program]);
const result = run([program], cases.map((item) => item.text).join("\n---\n"));
rmSync(folder, { recursive: true });
let failures = built.status === 0 && result.status === 0 ? 0 : 1;
if (failures) console.log(`FALHOU: ${built.stderr}${result.status ?? result.signal} ${result.stderr}${result.stdout.slice(-200)}`);
const lines = result.stdout.split("\n");
let at = 0;
let sentences = 0;
let free = 0;
for (const item of failures ? [] : cases) {
  const problems: string[] = [];
  const [, states, conflicts] = lines[at++]!.match(/^(\d+) estados, (\d+) conflitos$/)!.map(Number) as [number, number, number];
  if ((item.states ?? states) !== states && item.states !== -1) problems.push(`${states} estados em vez de ${item.states}`);
  if (item.conflicts !== conflicts && item.conflicts !== -1) problems.push(`${conflicts} conflitos em vez de ${item.conflicts}`);
  at += conflicts;
  if (conflicts === 0) free++;
  for (const { words, wanted } of item.sentences) {
    sentences++;
    const problem = wanted(lines[at]!);
    if (problem) problems.push(`"${words.join(" ")}": ${lines[at]}, esperado: ${problem}`);
    at++;
  }
  if (problems.length === 0) continue;
  failures++;
  if (failures <= 3) console.log(`FALHOU\n${item.text}\n  ${problems.join("\n  ")}`);
}
if (failures === 0 && (at !== lines.length - 1 || lines[at] !== "")) {
  failures++;
  console.log(`FALHOU: o programa escreveu ${lines.length - 1} linhas, e o teste esperava ${at}`);
}
if (free < cases.length / 4) {
  failures++;
  console.log("FALHOU: poucas gramáticas sem conflitos");
}
console.log(`${cases.length} gramáticas, ${free} sem conflitos, ${sentences} frases, ${failures} falhas`);
process.exit(failures ? 1 : 0);
