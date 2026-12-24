import { readFileSync } from "node:fs";

type Side = "none" | "left" | "right" | "never";
type Action =
  | { readonly kind: "shift"; readonly to: number }
  | { readonly kind: "reduce"; readonly production: number }
  | { readonly kind: "accept" }
  | { readonly kind: "refuse" };

class BadGrammar extends Error {
  readonly line: number;
  readonly reason: string;
  constructor(line: number, reason: string) {
    super(reason);
    this.line = line;
    this.reason = reason;
  }
}

interface Production {
  readonly left: number;
  readonly right: number[];
}
interface Mark {
  readonly level: number;
  readonly side: Side;
}
interface Grammar {
  readonly names: string[];
  readonly places: Map<string, number>;
  readonly marks: (Mark | null)[];
  readonly productions: Production[];
  readonly byLeft: number[][];
  readonly nullable: boolean[];
  readonly first: number[][];
}
interface Item {
  readonly production: number;
  readonly dot: number;
  readonly ahead: number[];
}
interface State {
  readonly kernel: Item[];
  readonly moves: Map<number, number>;
  waiting: boolean;
}
interface Table {
  readonly states: number;
  readonly actions: Map<number, Action>[];
  readonly moves: Map<number, number>[];
  readonly conflicts: string[];
}
interface Tree {
  readonly name: string;
  readonly children: Tree[];
  readonly nodes: number;
  readonly depth: number;
}
type Result = { readonly kind: "accepted"; readonly tree: Tree } | { readonly kind: "refused"; readonly at: number; readonly expected: number[] };

const ascending = (a: number, b: number): number => a - b;
const emptySet = (symbols: number): number[] => new Array<number>((symbols >> 5) + 1).fill(0);

function insert(set: number[], symbol: number): void {
  set[symbol >> 5]! |= 1 << (symbol & 31);
}

function unite(set: number[], more: readonly number[]): boolean {
  let changed = false;
  for (let i = 0; i < set.length; i++) {
    const both = set[i]! | more[i]!;
    if (both !== set[i]) {
      set[i] = both;
      changed = true;
    }
  }
  return changed;
}

function members(set: readonly number[]): number[] {
  const found: number[] = [];
  for (let word = 0; word < set.length; word++) {
    for (let rest = set[word]!; rest !== 0; rest = rest & (rest - 1)) {
      let bit = 0;
      while (((rest >>> bit) & 1) === 0) bit++;
      found.push(word * 32 + bit);
    }
  }
  return found;
}

const wordsOf = (text: string): string[] => text.split(" ").filter((word) => word !== "");

function placeOf(grammar: Grammar, name: string): number {
  const known = grammar.places.get(name);
  if (known !== undefined) return known;
  const place = grammar.names.length;
  grammar.names.push(name);
  grammar.places.set(name, place);
  grammar.marks.push(null);
  grammar.byLeft.push([]);
  return place;
}

function sideOf(word: string): Side {
  switch (word) {
    case "%left":
      return "left";
    case "%right":
      return "right";
    case "%nonassoc":
      return "never";
    default:
      return "none";
  }
}

function addProduction(grammar: Grammar, left: number, right: number[]): void {
  grammar.byLeft[left]!.push(grammar.productions.length);
  grammar.productions.push({ left, right });
}

function readGrammar(lines: readonly string[], firstLine: number): Grammar {
  const grammar: Grammar = { names: [], places: new Map(), marks: [], productions: [], byLeft: [], nullable: [], first: [] };
  placeOf(grammar, "$");
  const start = placeOf(grammar, "$início");
  let level = 0;
  for (const [i, text] of lines.entries()) {
    const line = firstLine + i;
    const words = wordsOf(text);
    if (words.length === 0 || words[0] === ">") continue;
    if (words.some((word) => word.startsWith("$"))) throw new BadGrammar(line, "um nome não pode começar com $");
    if (words[0]!.startsWith("%")) {
      const side = sideOf(words[0]!);
      if (side === "none") throw new BadGrammar(line, `não conheço ${words[0]}`);
      level++;
      for (const word of words.slice(1)) grammar.marks[placeOf(grammar, word)] = { level, side };
      continue;
    }
    if (words.length < 2 || words[1] !== "->") throw new BadGrammar(line, "falta ->");
    const left = placeOf(grammar, words[0]!);
    if (grammar.productions.length === 0) addProduction(grammar, start, [left]);
    let right: number[] = [];
    for (const word of words.slice(2)) {
      if (word === "|") {
        addProduction(grammar, left, right);
        right = [];
      } else {
        right.push(placeOf(grammar, word));
      }
    }
    addProduction(grammar, left, right);
  }
  if (grammar.productions.length === 0) throw new BadGrammar(firstLine, "não há regras");
  findFirst(grammar);
  return grammar;
}

const isTerminal = (grammar: Grammar, symbol: number): boolean => grammar.byLeft[symbol]!.length === 0;

function findFirst(grammar: Grammar): void {
  const count = grammar.names.length;
  for (let symbol = 0; symbol < count; symbol++) {
    const set = emptySet(count);
    if (isTerminal(grammar, symbol)) insert(set, symbol);
    grammar.first.push(set);
    grammar.nullable.push(false);
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const { left, right } of grammar.productions) {
      if (addFirst(grammar.first[left]!, grammar, right, 0)) changed = true;
      if (!grammar.nullable[left] && canVanish(grammar, right, 0)) {
        grammar.nullable[left] = true;
        changed = true;
      }
    }
  }
}

function canVanish(grammar: Grammar, right: readonly number[], from: number): boolean {
  for (let i = from; i < right.length; i++) if (!grammar.nullable[right[i]!]) return false;
  return true;
}

function addFirst(set: number[], grammar: Grammar, right: readonly number[], from: number): boolean {
  let changed = false;
  for (let i = from; i < right.length; i++) {
    if (unite(set, grammar.first[right[i]!]!)) changed = true;
    if (!grammar.nullable[right[i]!]) break;
  }
  return changed;
}

function closure(grammar: Grammar, kernel: readonly Item[]): Map<number, number[]> {
  const found = new Map<number, number[]>();
  const pending: number[] = [];
  for (const { production, dot, ahead } of kernel) expect(found, pending, grammar, grammar.productions[production]!.right, dot, ahead);
  while (true) {
    const symbol = pending.pop();
    if (symbol === undefined) return found;
    const ahead = found.get(symbol) ?? [];
    for (const production of grammar.byLeft[symbol]!) expect(found, pending, grammar, grammar.productions[production]!.right, 0, ahead);
  }
}

function expect(found: Map<number, number[]>, pending: number[], grammar: Grammar, right: readonly number[], dot: number, ahead: readonly number[]): void {
  if (dot >= right.length || isTerminal(grammar, right[dot]!)) return;
  const symbol = right[dot]!;
  const known = found.get(symbol);
  const set = known ?? emptySet(grammar.names.length);
  if (known === undefined) found.set(symbol, set);
  let changed = addFirst(set, grammar, right, dot + 1);
  if (canVanish(grammar, right, dot + 1) && unite(set, ahead)) changed = true;
  if (changed || known === undefined) pending.push(symbol);
}

function buildStates(grammar: Grammar): State[] {
  const ahead = emptySet(grammar.names.length);
  insert(ahead, 0);
  const states: State[] = [{ kernel: [{ production: 0, dot: 0, ahead }], moves: new Map(), waiting: true }];
  const known = new Map<string, number>();
  const queue = [0];
  for (let i = 0; i < queue.length; i++) {
    const state = states[queue[i]!]!;
    state.waiting = false;
    const targets = targetsOf(grammar, state);
    for (const symbol of [...targets.keys()].sort(ascending)) {
      const items = targets.get(symbol)!;
      const to = state.moves.get(symbol) ?? stateFor(states, known, queue, items);
      state.moves.set(symbol, to);
      if (learn(states[to]!, items) && !states[to]!.waiting) {
        states[to]!.waiting = true;
        queue.push(to);
      }
    }
  }
  return states;
}

function targetsOf(grammar: Grammar, state: State): Map<number, Item[]> {
  const targets = new Map<number, Item[]>();
  for (const item of state.kernel) addTarget(targets, grammar, item.production, item.dot, item.ahead);
  for (const [symbol, ahead] of closure(grammar, state.kernel)) {
    for (const production of grammar.byLeft[symbol]!) addTarget(targets, grammar, production, 0, ahead);
  }
  return targets;
}

function addTarget(targets: Map<number, Item[]>, grammar: Grammar, production: number, dot: number, ahead: readonly number[]): void {
  const right = grammar.productions[production]!.right;
  if (dot >= right.length) return;
  const item: Item = { production, dot: dot + 1, ahead: ahead.slice() };
  const items = targets.get(right[dot]!);
  if (items === undefined) targets.set(right[dot]!, [item]);
  else items.push(item);
}

function stateFor(states: State[], known: Map<string, number>, queue: number[], items: readonly Item[]): number {
  const name = items.map((item) => `${item.production}.${item.dot}`).sort().join(" ");
  const place = known.get(name);
  if (place !== undefined) return place;
  states.push({ kernel: items.map((item) => ({ ...item, ahead: new Array<number>(item.ahead.length).fill(0) })), moves: new Map(), waiting: true });
  const created = states.length - 1;
  known.set(name, created);
  queue.push(created);
  return created;
}

function learn(state: State, items: readonly Item[]): boolean {
  let changed = false;
  for (const mine of state.kernel) {
    const item = items.find((other) => other.production === mine.production && other.dot === mine.dot);
    if (item !== undefined && unite(mine.ahead, item.ahead)) changed = true;
  }
  return changed;
}

function describe(grammar: Grammar, action: Action): string {
  switch (action.kind) {
    case "shift":
      return "empilhar";
    case "reduce": {
      const { left, right } = grammar.productions[action.production]!;
      return ["reduzir", grammar.names[left]!, "->", ...right.map((symbol) => grammar.names[symbol]!)].join(" ");
    }
    case "accept":
      return "aceitar";
    case "refuse":
      return "recusar";
  }
}

function choose(grammar: Grammar, current: Action, token: number, reduce: Action, production: number): Action | null {
  if (current.kind !== "shift") return null;
  const terminals = grammar.productions[production]!.right.filter((symbol) => isTerminal(grammar, symbol));
  const mine = terminals.length === 0 ? null : grammar.marks[terminals[terminals.length - 1]!]!;
  const other = grammar.marks[token]!;
  if (mine === null || other === null) return null;
  if (mine.level !== other.level) return mine.level > other.level ? reduce : current;
  switch (other.side) {
    case "left":
      return reduce;
    case "right":
      return current;
    case "never":
      return { kind: "refuse" };
    case "none":
      return null;
  }
}

function buildTable(grammar: Grammar): Table {
  const states = buildStates(grammar);
  const conflicts: string[] = [];
  const actions = states.map((state, index) => {
    const row = new Map<number, Action>();
    for (const [symbol, to] of state.moves) if (isTerminal(grammar, symbol)) row.set(symbol, { kind: "shift", to });
    const complete = state.kernel.filter((item) => item.dot === grammar.productions[item.production]!.right.length);
    for (const [symbol, ahead] of closure(grammar, state.kernel)) {
      for (const production of grammar.byLeft[symbol]!) {
        if (grammar.productions[production]!.right.length === 0) complete.push({ production, dot: 0, ahead });
      }
    }
    complete.sort((a, b) => a.production - b.production);
    for (const { production, ahead } of complete) {
      const action: Action = production === 0 ? { kind: "accept" } : { kind: "reduce", production };
      for (const token of members(ahead)) {
        const current = row.get(token);
        const chosen = current === undefined ? action : choose(grammar, current, token, action, production);
        if (chosen !== null) row.set(token, chosen);
        else conflicts.push(`estado ${index} com ${grammar.names[token]}: ${describe(grammar, current!)} ou ${describe(grammar, action)}`);
      }
    }
    return row;
  });
  return { states: states.length, actions, moves: states.map((state) => state.moves), conflicts };
}

const branch = (name: string, children: Tree[]): Tree => ({
  name,
  children,
  nodes: children.reduce((sum, child) => sum + child.nodes, 1),
  depth: 1 + children.reduce((most, child) => Math.max(most, child.depth), 0),
});

function parseTokens(grammar: Grammar, table: Table, tokens: readonly number[]): Result {
  const states = [0];
  const trees: Tree[] = [];
  let at = 0;
  while (true) {
    const token = at < tokens.length ? tokens[at]! : 0;
    const row = table.actions[states[states.length - 1]!]!;
    const action: Action = row.get(token) ?? { kind: "refuse" };
    switch (action.kind) {
      case "shift":
        states.push(action.to);
        trees.push(branch(grammar.names[token]!, []));
        at++;
        break;
      case "reduce": {
        const { left, right } = grammar.productions[action.production]!;
        const children = trees.splice(trees.length - right.length, right.length);
        states.splice(states.length - right.length, right.length);
        trees.push(branch(grammar.names[left]!, children));
        states.push(table.moves[states[states.length - 1]!]!.get(left)!);
        break;
      }
      case "accept":
        return { kind: "accepted", tree: trees[0]! };
      case "refuse":
        return { kind: "refused", at, expected: [...row.keys()].filter((symbol) => row.get(symbol)!.kind !== "refuse").sort(ascending) };
    }
  }
}

const outline = (grammar: Grammar, tree: Tree): string =>
  isTerminal(grammar, grammar.places.get(tree.name)!) ? tree.name : `(${[tree.name, ...tree.children.map((child) => outline(grammar, child))].join(" ")})`;

function answer(grammar: Grammar, table: Table, words: readonly string[]): string {
  const tokens: number[] = [];
  for (const word of words) {
    const symbol = grammar.places.get(word);
    if (symbol === undefined || symbol < 2 || !isTerminal(grammar, symbol)) return `não: ${word} não é um terminal`;
    tokens.push(symbol);
  }
  const result = parseTokens(grammar, table, tokens);
  if (result.kind === "accepted") return `sim: ${outline(grammar, result.tree)}`;
  return `não: ${result.at + 1}, ${words[result.at] ?? "$"}; esperava ${result.expected.map((symbol) => grammar.names[symbol]).join(" ")}`;
}

function report(lines: readonly string[], firstLine: number): void {
  const grammar = readGrammar(lines, firstLine);
  const table = buildTable(grammar);
  console.log(`${table.states} estados, ${table.conflicts.length} conflitos`);
  for (const conflict of table.conflicts) console.log(conflict);
  for (const line of lines) {
    const words = wordsOf(line);
    if (words[0] === ">") console.log(table.conflicts.length > 0 ? "ambígua" : answer(grammar, table, words.slice(1)));
  }
}

function sample(levels: number): string[] {
  const lines = ["programa -> comandos", "comandos -> comandos comando |", "comando -> id = e0 ; | { comandos } | se ( e0 ) comando senão comando"];
  for (let i = 0; i < levels; i++) {
    lines.push(`comando -> faz${i} e${i} fim${i} | lista${i} ( args ) ;`);
    lines.push(`e${i} -> e${i} op${i} e${i + 1} | e${i + 1}`);
  }
  lines.push(`e${levels} -> ( e0 ) | id | num | id ( args )`);
  lines.push("args -> | lista");
  lines.push("lista -> lista , e0 | e0");
  return lines;
}

function measure(): void {
  for (let levels = 8; levels <= 48; levels += 8) {
    const grammar = readGrammar(sample(levels), 1);
    const table = buildTable(grammar);
    const words: string[] = [];
    for (let i = 0; i < 4000; i++) {
      const level = (i * 7) % levels;
      const text = i % 3 === 0 ? `id = id op${level} num ;` : i % 3 === 1 ? `faz${level} ( id op0 num ) fim${level}` : `lista${level} ( id , id ( num ) ) ;`;
      for (const word of wordsOf(text)) words.push(word);
    }
    const tokens = words.map((word) => grammar.places.get(word)!);
    const result = parseTokens(grammar, table, tokens);
    const entries = table.actions.reduce((sum, row) => sum + row.size, 0);
    console.log(`${table.states} estados, ${entries} ações, ${table.conflicts.length} conflitos`);
    console.log(result.kind === "accepted" ? `${tokens.length} palavras, ${result.tree.nodes} nós, altura ${result.tree.depth}` : `recusada em ${result.at}`);
  }
}

const text = readFileSync(0, "utf8");
if (text === "") {
  measure();
} else {
  try {
    let lines: string[] = [];
    let firstLine = 1;
    for (const line of [...text.trim().split("\n"), "---"]) {
      if (line !== "---") {
        lines.push(line);
        continue;
      }
      report(lines, firstLine);
      firstLine += lines.length + 1;
      lines = [];
    }
  } catch (error) {
    if (!(error instanceof BadGrammar)) throw error;
    console.log(`linha ${error.line}: ${error.reason}`);
    process.exitCode = 1;
  }
}
