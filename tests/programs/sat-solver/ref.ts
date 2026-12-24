import { readFileSync } from "node:fs";

type Answer = { readonly kind: "yes"; readonly values: boolean[] } | { readonly kind: "no" };
type Value = "unknown" | "true" | "false";

class BadFormula extends Error {
  readonly line: number;
  readonly reason: string;
  constructor(line: number, reason: string) {
    super(reason);
    this.line = line;
    this.reason = reason;
  }
}

interface Formula {
  readonly variables: number;
  readonly clauses: number[][];
}
interface Clause {
  readonly literals: number[];
}
interface Solver {
  readonly watches: Clause[][];
  readonly values: Value[];
  readonly levels: number[];
  readonly reasons: (Clause | null)[];
  readonly phases: boolean[];
  readonly trail: number[];
  readonly starts: number[];
  readonly activity: number[];
  readonly heap: number[];
  readonly places: number[];
  next: number;
  step: number;
  conflicts: number;
}

const OUT = -1;

function newSolver(variables: number): Solver {
  const each = new Array<number>(variables).fill(0);
  return {
    watches: new Array<number>(variables * 2).fill(0).map((): Clause[] => []),
    values: new Array<Value>(variables * 2).fill("unknown"),
    levels: each.slice(),
    reasons: new Array<Clause | null>(variables).fill(null),
    phases: new Array<boolean>(variables).fill(false),
    trail: [],
    starts: [],
    activity: new Array<number>(variables).fill(0),
    heap: each.map((_, i) => i),
    places: each.map((_, i) => i),
    next: 0,
    step: 1,
    conflicts: 0,
  };
}

function put(solver: Solver, place: number, variable: number): void {
  solver.heap[place] = variable;
  solver.places[variable] = place;
}

function rise(solver: Solver, from: number): void {
  const variable = solver.heap[from]!;
  let place = from;
  while (place > 0) {
    const above = (place - 1) >> 1;
    if (solver.activity[solver.heap[above]!]! >= solver.activity[variable]!) break;
    put(solver, place, solver.heap[above]!);
    place = above;
  }
  put(solver, place, variable);
}

function sink(solver: Solver, variable: number): void {
  const { heap, activity } = solver;
  let place = 0;
  while (place * 2 + 1 < heap.length) {
    let child = place * 2 + 1;
    if (child + 1 < heap.length && activity[heap[child + 1]!]! > activity[heap[child]!]!) child++;
    if (activity[heap[child]!]! <= activity[variable]!) break;
    put(solver, place, heap[child]!);
    place = child;
  }
  put(solver, place, variable);
}

function takeBest(solver: Solver): number | null {
  const last = solver.heap.pop();
  if (last === undefined) return null;
  if (solver.heap.length === 0) {
    solver.places[last] = OUT;
    return last;
  }
  const best = solver.heap[0]!;
  solver.places[best] = OUT;
  sink(solver, last);
  return best;
}

function bump(solver: Solver, variable: number): void {
  solver.activity[variable]! += solver.step;
  if (solver.activity[variable]! > 1e100) {
    for (let i = 0; i < solver.activity.length; i++) solver.activity[i]! *= 1e-100;
    solver.step *= 1e-100;
  }
  if (solver.places[variable] !== OUT) rise(solver, solver.places[variable]!);
}

function assign(solver: Solver, literal: number, reason: Clause | null): void {
  const variable = literal >> 1;
  solver.values[literal] = "true";
  solver.values[literal ^ 1] = "false";
  solver.levels[variable] = solver.starts.length;
  solver.reasons[variable] = reason;
  solver.phases[variable] = (literal & 1) === 0;
  solver.trail.push(literal);
}

function undo(solver: Solver, level: number): void {
  if (solver.starts.length <= level) return;
  const start = solver.starts[level]!;
  while (solver.trail.length > start) {
    const literal = solver.trail.pop()!;
    const variable = literal >> 1;
    solver.values[literal] = "unknown";
    solver.values[literal ^ 1] = "unknown";
    if (solver.places[variable] === OUT) {
      solver.heap.push(variable);
      rise(solver, solver.heap.length - 1);
    }
  }
  solver.starts.length = level;
  solver.next = start;
}

function propagate(solver: Solver): Clause | null {
  const values = solver.values;
  while (solver.next < solver.trail.length) {
    const lost = solver.trail[solver.next]! ^ 1;
    solver.next++;
    const watching = solver.watches[lost]!;
    let kept = 0;
    for (let i = 0; i < watching.length; i++) {
      const clause = watching[i]!;
      const literals = clause.literals;
      if (literals[0] === lost) {
        literals[0] = literals[1]!;
        literals[1] = lost;
      }
      const other = literals[0]!;
      if (values[other] !== "true") {
        let at = 2;
        while (at < literals.length && values[literals[at]!] === "false") at++;
        if (at < literals.length) {
          literals[1] = literals[at]!;
          literals[at] = lost;
          solver.watches[literals[1]!]!.push(clause);
          continue;
        }
      }
      watching[kept++] = clause;
      if (values[other] === "false") {
        for (let rest = i + 1; rest < watching.length; rest++) watching[kept++] = watching[rest]!;
        watching.length = kept;
        return clause;
      }
      if (values[other] === "unknown") assign(solver, other, clause);
    }
    watching.length = kept;
  }
  return null;
}

function learn(solver: Solver, conflict: Clause): number[] {
  const seen = new Array<boolean>(solver.levels.length).fill(false);
  const learned = [0];
  const level = solver.starts.length;
  let open = 0;
  let at = solver.trail.length;
  let reason: Clause | null = conflict;
  let literal = OUT;
  while (literal === OUT || open > 0) {
    if (reason !== null) {
      for (const other of reason.literals) {
        const variable = other >> 1;
        if (other !== literal && !seen[variable] && solver.levels[variable]! > 0) {
          seen[variable] = true;
          bump(solver, variable);
          if (solver.levels[variable] === level) open++;
          else learned.push(other);
        }
      }
    }
    at--;
    while (!seen[solver.trail[at]! >> 1]) at--;
    literal = solver.trail[at]!;
    reason = solver.reasons[literal >> 1]!;
    open--;
  }
  learned[0] = literal ^ 1;
  return learned;
}

function recover(solver: Solver, learned: number[]): void {
  let level = 0;
  for (let i = 1; i < learned.length; i++) {
    if (solver.levels[learned[i]! >> 1]! > level) {
      level = solver.levels[learned[i]! >> 1]!;
      const other = learned[1]!;
      learned[1] = learned[i]!;
      learned[i] = other;
    }
  }
  undo(solver, level);
  assign(solver, learned[0]!, add(solver, learned));
}

function add(solver: Solver, literals: number[]): Clause {
  const clause: Clause = { literals };
  if (literals.length > 1) {
    solver.watches[literals[0]!]!.push(clause);
    solver.watches[literals[1]!]!.push(clause);
  }
  return clause;
}

function solve(solver: Solver, formula: Formula): Answer {
  for (const clause of formula.clauses) {
    const literals = clause.filter((literal, i) => clause.indexOf(literal) === i);
    if (literals.length === 0) return { kind: "no" };
    if (literals.length === 1) {
      if (solver.values[literals[0]!] === "false") return { kind: "no" };
      if (solver.values[literals[0]!] === "unknown") assign(solver, literals[0]!, null);
    } else {
      add(solver, literals);
    }
  }
  let limit = 100;
  let since = 0;
  while (true) {
    const conflict = propagate(solver);
    if (conflict !== null) {
      if (solver.starts.length === 0) return { kind: "no" };
      solver.conflicts++;
      since++;
      recover(solver, learn(solver, conflict));
      solver.step /= 0.95;
      continue;
    }
    if (since >= limit) {
      since = 0;
      limit += Math.floor(limit / 10);
      undo(solver, 0);
    }
    let variable = takeBest(solver);
    while (variable !== null && solver.values[variable * 2] !== "unknown") variable = takeBest(solver);
    if (variable === null) return { kind: "yes", values: solver.phases };
    solver.starts.push(solver.trail.length);
    assign(solver, solver.phases[variable] ? variable * 2 : variable * 2 + 1, null);
  }
}

const isTrue = (formula: Formula, values: readonly boolean[]): boolean =>
  formula.clauses.every((clause) => clause.some((literal) => values[literal >> 1] === ((literal & 1) === 0)));

function read(text: string): Formula {
  let variables: number | null = null;
  const clauses: number[][] = [];
  let clause: number[] = [];
  const lines = text.split("\n");
  for (const [i, written] of lines.entries()) {
    const line = i + 1;
    const words = written.split(" ").filter((word) => word !== "");
    if (words.length === 0 || words[0] === "c") continue;
    if (words[0] === "p") {
      variables = words.length === 4 && words[1] === "cnf" && /^\d+$/.test(words[2]!) ? Number(words[2]) : null;
      if (variables === null || variables > 100000) throw new BadFormula(line, "cabeçalho inválido");
      continue;
    }
    if (variables === null) throw new BadFormula(line, "falta o cabeçalho");
    for (const word of words) {
      const value = /^-?\d+$/.test(word) ? Number(word) : NaN;
      if (!(Math.abs(value) <= variables)) throw new BadFormula(line, `${word} não é uma variável`);
      if (value === 0) {
        clauses.push(clause);
        clause = [];
      } else {
        clause.push(value > 0 ? value * 2 - 2 : -value * 2 - 1);
      }
    }
  }
  if (variables === null) throw new BadFormula(lines.length, "falta o cabeçalho");
  if (clause.length > 0) throw new BadFormula(lines.length, "falta o 0 no fim");
  return { variables, clauses };
}

function random(variables: number, seed: number): Formula {
  const clauses: number[][] = [];
  let state = seed;
  while (clauses.length < Math.floor((variables * 426) / 100)) {
    const clause: number[] = [];
    while (clause.length < 3) {
      state = (state * 48271) % 2147483647;
      const literal = Math.floor(state / 7) % (variables * 2);
      if (clause.every((other) => other >> 1 !== literal >> 1)) clause.push(literal);
    }
    clauses.push(clause);
  }
  return { variables, clauses };
}

function pigeons(holes: number): Formula {
  const clauses: number[][] = [];
  for (let pigeon = 0; pigeon <= holes; pigeon++) {
    const some: number[] = [];
    for (let hole = 0; hole < holes; hole++) {
      some.push((pigeon * holes + hole) * 2);
      for (let other = 0; other < pigeon; other++) clauses.push([(pigeon * holes + hole) * 2 + 1, (other * holes + hole) * 2 + 1]);
    }
    clauses.push(some);
  }
  return { variables: (holes + 1) * holes, clauses };
}

function show(formula: Formula, listed: boolean): void {
  const solver = newSolver(formula.variables);
  const answer = solve(solver, formula);
  if (answer.kind === "yes") {
    console.log(`com solução, ${solver.conflicts} conflitos, ${isTrue(formula, answer.values) ? "conferida" : "errada"}`);
    if (listed) console.log(answer.values.map((value, i) => (value ? `${i + 1}` : `-${i + 1}`)).join(" "));
  } else {
    console.log(`sem solução, ${solver.conflicts} conflitos`);
  }
}

const text = readFileSync(0, "utf8");
if (text !== "") {
  try {
    show(read(text), true);
  } catch (error) {
    if (!(error instanceof BadFormula)) throw error;
    console.log(`linha ${error.line}: ${error.reason}`);
    process.exitCode = 1;
  }
} else {
  for (let seed = 1; seed <= 12; seed++) show(random(170, seed), false);
  show(pigeons(7), false);
}
