interface Point {
  x: number;
  y: number;
}

function move(points: Point[], dx: number, dy: number): void {
  for (const point of points) {
    point.x += dx;
    point.y += dy;
  }
}

const points: Point[] = [
  { x: 0, y: 0 },
  { x: 3, y: 1 },
  { x: -2, y: 5 },
];
move(points, 1.5, -1);
for (const point of points) {
  console.log(`${point.x} ${point.y}`);
}
