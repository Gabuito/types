import { readFileSync } from "node:fs";

interface Graph {
  readonly names: string[];
  readonly neighbors: number[][];
}

const NONE = Infinity;
const indexes = (count: number): number[] => new Array<number>(count).fill(0).map((_, i) => i);

function freeColor(neighbors: readonly number[], colors: readonly number[]): number {
  const taken = new Array<boolean>(neighbors.length + 1).fill(false);
  neighbors
    .map((other) => colors[other]!)
    .filter((color) => color < taken.length)
    .forEach((color) => {
      taken[color] = true;
    });
  return taken.findIndex((used) => !used);
}

function paint(graph: Graph, order: readonly number[]): number[] {
  const colors = new Array<number>(order.length).fill(NONE);
  for (const vertex of order) colors[vertex] = freeColor(graph.neighbors[vertex]!, colors);
  return colors;
}

const countColors = (colors: readonly number[]): number => colors.reduce((most, color) => Math.max(most, color + 1), 0);

function groupsOf(colors: readonly number[]): number[][] {
  const groups = indexes(countColors(colors)).map((): number[] => []);
  colors.forEach((color, vertex) => {
    groups[color]!.push(vertex);
  });
  return groups;
}

function improve(graph: Graph, first: number[], rounds: number): number[] {
  let colors = first;
  for (let round = 0; round < rounds; round++) {
    const groups = groupsOf(colors);
    if (round % 3 === 0) groups.reverse();
    else if (round % 3 === 1) groups.sort((a, b) => b.length - a.length);
    else groups.sort((a, b) => ((a[0]! * 7919) % 101) - ((b[0]! * 7919) % 101));
    const order: number[] = [];
    groups.forEach((group) => {
      group.forEach((vertex) => {
        order.push(vertex);
      });
    });
    colors = paint(graph, order);
  }
  return colors;
}

const isRight = (graph: Graph, colors: readonly number[]): boolean =>
  graph.neighbors.every((neighbors, vertex) => neighbors.every((other) => colors[other] !== colors[vertex]));

function color(graph: Graph, rounds: number): number[] {
  const order = indexes(graph.neighbors.length);
  order.sort((a, b) => graph.neighbors[b]!.length - graph.neighbors[a]!.length);
  return improve(graph, paint(graph, order), rounds);
}

function sample(exams: number, students: number): Graph {
  const seen = new Set<number>();
  const graph: Graph = { names: indexes(exams).map((i) => `prova ${i}`), neighbors: indexes(exams).map((): number[] => []) };
  let seed = 11;
  for (let student = 0; student < students; student++) {
    const taken: number[] = [];
    while (taken.length < 5) {
      seed = (seed * 48271) % 2147483647;
      const exam = Math.floor(seed / 13) % exams;
      if (!taken.includes(exam)) taken.push(exam);
    }
    taken.forEach((a) => {
      taken.filter((b) => b !== a && !seen.has(a * exams + b)).forEach((b) => {
        seen.add(a * exams + b);
        graph.neighbors[a]!.push(b);
      });
    });
  }
  return graph;
}

function read(text: string): Graph | null {
  const places = new Map<string, number>();
  const graph: Graph = { names: [], neighbors: [] };
  for (const line of text.trim().split("\n")) {
    const pair = line.split(" ");
    if (pair.length !== 2 || pair[0] === pair[1] || pair.includes("")) return null;
    const [a, b] = pair.map((name) => {
      const known = places.get(name);
      if (known !== undefined) return known;
      places.set(name, graph.names.length);
      graph.names.push(name);
      graph.neighbors.push([]);
      return graph.names.length - 1;
    }) as [number, number];
    if (!graph.neighbors[a]!.includes(b)) {
      graph.neighbors[a]!.push(b);
      graph.neighbors[b]!.push(a);
    }
  }
  return graph;
}

const text = readFileSync(0, "utf8");
const graph = text === "" ? sample(3000, 12000) : read(text);
if (graph === null) {
  console.log("grafo inválido");
  process.exitCode = 1;
} else {
  const colors = color(graph, text === "" ? 120 : 6);
  const edges = graph.neighbors.reduce((sum, neighbors) => sum + neighbors.length, 0) / 2;
  if (text !== "") groupsOf(colors).forEach((group, i) => console.log(`${i + 1}: ${group.map((vertex) => graph.names[vertex]).join(" ")}`));
  const sum = colors.reduce((total, color) => (total * 31 + color) % 1000000007, 7);
  console.log(`${colors.length} vértices, ${edges} arestas, ${countColors(colors)} cores, soma ${sum}`);
  console.log(isRight(graph, colors) ? "certa" : "errada");
}
