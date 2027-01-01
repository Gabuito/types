interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  bounces: number;
}

const COUNT = 100000;
const STEPS = 500;
const STEP = 0.015625;
const GRAVITY = 9.75;
const SIDE = 10; // the walls are at 0 and at 10, and the floor, at 0
const single = Math.fround;

let random = 7;
function next(): number { // between 0 and 1
  random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
  return (random >>> 8) / 16777216;
}

const particles: Particle[] = [];
for (let i = 0; i < COUNT; i++) {
  const x = single(next() * SIDE);
  const y = single(next() * SIDE);
  const z = single(next() * SIDE);
  const vx = single(single(next() * 4) - 2);
  const vy = single(single(next() * 4) - 2);
  const vz = single(single(next() * 4) - 2);
  particles.push({ x, y, z, vx, vy, vz, bounces: 0 });
}

function advance(p: Particle): void {
  p.vy = single(p.vy - GRAVITY * STEP);
  p.x = single(p.x + single(p.vx * STEP));
  p.y = single(p.y + single(p.vy * STEP));
  p.z = single(p.z + single(p.vz * STEP));
  if (p.x < 0 || p.x > SIDE) {
    p.vx = -p.vx;
    p.bounces++;
  }
  if (p.y < 0) {
    p.y = -p.y;
    p.vy = single(p.vy * -0.875);
    p.bounces++;
  }
  if (p.z < 0 || p.z > SIDE) {
    p.vz = -p.vz;
    p.bounces++;
  }
}

for (let step = 0; step < STEPS; step++) for (const p of particles) advance(p);
let bounces = 0;
let energy = 0;
for (const p of particles) {
  bounces += p.bounces;
  const squares = single(single(single(p.vx * p.vx) + single(p.vy * p.vy)) + single(p.vz * p.vz));
  energy += single(single(squares / 2) + single(GRAVITY * p.y));
}
console.log(bounces);
console.log(energy.toFixed(6));
