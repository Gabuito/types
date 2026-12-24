import { readFileSync } from "node:fs";

interface Point {
  readonly x: number;
  readonly y: number;
}
interface Area {
  readonly low: Point;
  readonly high: Point;
}
interface Branch<T> {
  readonly item: T;
  readonly place: Point;
  readonly before: Branch<T> | null;
  readonly after: Branch<T> | null;
}
interface Index<T> {
  readonly root: Branch<T> | null;
  readonly size: number;
}
interface Placed<T> {
  readonly item: T;
  readonly place: Point;
}
interface Found<T> {
  readonly item: T;
  readonly distance: number;
}

function newIndex<T>(items: readonly T[], placeOf: (item: T) => Point): Index<T> {
  return { root: grow(items.map((item) => ({ item, place: placeOf(item) })), true), size: items.length };
}

function grow<T>(items: Placed<T>[], byX: boolean): Branch<T> | null {
  if (items.length === 0) return null;
  const sorted = items.slice();
  if (byX) sorted.sort((a, b) => a.place.x - b.place.x);
  else sorted.sort((a, b) => a.place.y - b.place.y);
  const middle = sorted.length >> 1;
  const { item, place } = sorted[middle]!;
  return { item, place, before: grow(sorted.slice(0, middle), !byX), after: grow(sorted.slice(middle + 1), !byX) };
}

function visitArea<T>(branch: Branch<T> | null, area: Area, byX: boolean, visit: (item: T) => void): void {
  if (branch === null) return;
  const { x, y } = branch.place;
  const { low, high } = area;
  if (byX ? low.x <= x : low.y <= y) visitArea(branch.before, area, !byX, visit);
  if (x >= low.x && x <= high.x && y >= low.y && y <= high.y) visit(branch.item);
  if (byX ? high.x >= x : high.y >= y) visitArea(branch.after, area, !byX, visit);
}

function within<T>(index: Index<T>, area: Area): T[] {
  const found: T[] = [];
  visitArea(index.root, area, true, (item) => {
    found.push(item);
  });
  return found;
}

function nearest<T>(index: Index<T>, to: Point, count: number): T[] {
  const best: Found<T>[] = [];
  search(best, index.root, to, Math.min(count, index.size), true);
  return best.map((found) => found.item);
}

function search<T>(best: Found<T>[], branch: Branch<T> | null, to: Point, count: number, byX: boolean): void {
  if (branch === null || count === 0) return;
  const { x, y } = branch.place;
  const side = byX ? to.x - x : to.y - y;
  search(best, side < 0 ? branch.before : branch.after, to, count, !byX);
  if (best.length < count || side * side < best[best.length - 1]!.distance) {
    keep(best, { item: branch.item, distance: (to.x - x) * (to.x - x) + (to.y - y) * (to.y - y) }, count);
    search(best, side < 0 ? branch.after : branch.before, to, count, !byX);
  }
}

function keep<T>(best: Found<T>[], found: Found<T>, count: number): void {
  if (best.length === count) {
    if (found.distance >= best[count - 1]!.distance) return;
    best.pop();
  }
  let at = best.length;
  best.push(found);
  while (at > 0 && best[at - 1]!.distance > found.distance) {
    best[at] = best[at - 1]!;
    at--;
  }
  best[at] = found;
}

interface Bus {
  readonly line: number;
  readonly at: Point;
}
interface Stop {
  readonly name: string;
  readonly at: Point;
  readonly buses: number;
}

let seed = 42;
function next(): number {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
}
function randomPoint(): Point {
  const x = next() * 1000;
  return { x, y: next() * 1000 };
}

function measure(): void {
  const buses: Bus[] = [];
  const stops: Stop[] = [];
  for (let i = 0; i < 70000; i++) buses.push({ line: i % 997, at: randomPoint() });
  for (let i = 0; i < 35000; i++) stops.push({ name: `parada ${i}`, at: randomPoint(), buses: i % 7 });
  const busIndex = newIndex(buses, (bus) => bus.at);
  const stopIndex = newIndex(stops, (stop) => stop.at);
  let lines = 0;
  let letters = 0;
  for (let i = 0; i < 40000; i++) {
    const center = randomPoint();
    for (const bus of nearest(busIndex, center, 5)) lines += bus.line;
    for (const stop of nearest(stopIndex, center, 3)) letters += stop.name.length;
  }
  let inside = 0;
  let waiting = 0;
  for (let i = 0; i < 10000; i++) {
    const low = randomPoint();
    const area = { low, high: { x: low.x + 20, y: low.y + 15 } };
    inside += within(busIndex, area).length;
    waiting += within(stopIndex, area).reduce((sum, stop) => sum + stop.buses, 0);
  }
  console.log(`${lines} ${letters} ${inside} ${waiting}`);
}

interface Named {
  readonly name: string;
  readonly at: Point;
}

function answer(words: readonly string[], items: Named[]): string {
  const rest = words.slice(1);
  const values = rest.map(Number);
  if (rest.some((word) => !/^-?\d+(\.\d+)?$/.test(word)) || values.length < 2 || values.length > 4) return "linha inválida";
  const at = { x: values[0]!, y: values[1]! };
  if (words[0] === "perto" && values.length === 3 && values[2]! >= 0) {
    return nearest(newIndex(items, (item) => item.at), at, Math.trunc(Math.min(values[2]!, 1000))).map((item) => item.name).join(" ");
  }
  if (words[0] === "dentro" && values.length === 4) {
    const found = within(newIndex(items, (item) => item.at), { low: at, high: { x: values[2]!, y: values[3]! } });
    return found.map((item) => item.name).sort().join(" ");
  }
  if (values.length !== 2) return "linha inválida";
  items.push({ name: words[0]!, at });
  return `${items.length}`;
}

const text = readFileSync(0, "utf8");
if (text === "") {
  measure();
} else {
  const items: Named[] = [];
  for (const line of text.trim().split("\n")) console.log(answer(line.split(" "), items));
}
