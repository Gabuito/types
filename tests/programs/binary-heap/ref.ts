interface Event {
  time: number;
  id: number;
}

function isBefore(a: Event, b: Event): boolean {
  return a.time < b.time || (a.time === b.time && a.id < b.id);
}

function swap(heap: Event[], a: number, b: number): void {
  [heap[a], heap[b]] = [heap[b]!, heap[a]!];
}

function add(heap: Event[], event: Event): void {
  heap.push(event);
  let at = heap.length - 1;
  while (at > 0) {
    const parent = (at - 1) >> 1;
    if (!isBefore(heap[at]!, heap[parent]!)) break;
    swap(heap, at, parent);
    at = parent;
  }
}

function takeFirst(heap: Event[]): Event | undefined {
  if (heap.length === 0) return undefined;
  swap(heap, 0, heap.length - 1);
  const first = heap.pop();
  let at = 0;
  while (true) {
    let next = at * 2 + 1;
    if (next >= heap.length) break;
    if (next + 1 < heap.length && isBefore(heap[next + 1]!, heap[next]!)) next++;
    if (!isBefore(heap[next]!, heap[at]!)) break;
    swap(heap, at, next);
    at = next;
  }
  return first;
}

const nextRandom = (state: number): number => (Math.imul(state, 1664525) + 1013904223) >>> 0;

// sum * 31 + value, with 64 bits, in two halves: a BigInt at each event would measure only the BigInt.
let high = 0;
let low = 0;
function mix(event: Event): void {
  const next = low * 31 + ((event.time ^ event.id) >>> 0);
  low = next >>> 0;
  high = (Math.imul(high, 31) + Math.floor(next / 2 ** 32)) >>> 0;
}
const show = (): void => console.log(String((BigInt(high) << 32n) | BigInt(low)));

const heap: Event[] = [];
let random = 1;
for (let id = 0; id < 200000; id++) {
  random = nextRandom(random);
  add(heap, { time: random >>> 12, id });
}
for (let i = 0; i < 1000000; i++) {
  const event = takeFirst(heap);
  if (event === undefined) break;
  mix(event);
  random = nextRandom(random);
  add(heap, { time: event.time + (random >>> 14), id: event.id });
}
show();
for (let event = takeFirst(heap); event !== undefined; event = takeFirst(heap)) mix(event);
show();
