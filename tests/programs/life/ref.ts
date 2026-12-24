function next(world: number[][]): number[][] {
  const height = world.length;
  const width = world[0]!.length;
  const result: number[][] = [];
  for (let y = 0; y < height; y++) {
    const above = world[(y + height - 1) % height]!;
    const row = world[y]!;
    const below = world[(y + 1) % height]!;
    const line = new Array<number>(width).fill(0);
    for (let x = 0; x < width; x++) {
      const left = x === 0 ? width - 1 : x - 1;
      const right = x === width - 1 ? 0 : x + 1;
      const around = above[left]! + above[x]! + above[right]! + row[left]! + row[right]! + below[left]! + below[x]! + below[right]!;
      line[x] = around === 3 || (around === 2 && row[x] === 1) ? 1 : 0;
    }
    result.push(line);
  }
  return result;
}

function show(world: number[][]): string {
  return world.map((row) => row.map((cell) => (cell === 1 ? "#" : ".")).join("")).join("\n");
}

function alive(world: number[][]): number {
  let count = 0;
  for (const row of world) for (const cell of row) count += cell;
  return count;
}

let world: number[][] = [".#......", "..#.....", "###.....", "........", "........", "........"].map((line) =>
  [...line].map((c) => (c === "#" ? 1 : 0)),
);
for (let i = 0; i < 10; i++) world = next(world);
console.log(show(world));

world = [];
let seed = 1;
for (let y = 0; y < 256; y++) {
  const row: number[] = [];
  for (let x = 0; x < 256; x++) {
    seed = (seed * 48271) % 2147483647;
    row.push(seed % 3 === 0 ? 1 : 0);
  }
  world.push(row);
}
for (let i = 0; i < 500; i++) world = next(world);
console.log(`${alive(world)} vivas`);
