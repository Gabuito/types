interface Vector {
  x: number;
  y: number;
  z: number;
}

interface Body {
  place: Vector;
  speed: Vector;
  mass: number;
}

const PI = 3.141592653589793;
const DAYS = 365.24;

function minus(a: Vector, b: Vector): Vector {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function dot(a: Vector, b: Vector): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

// Adds to target a vector times a number.
function addScaled(target: Vector, a: Vector, by: number): void {
  target.x += a.x * by;
  target.y += a.y * by;
  target.z += a.z * by;
}

function planet(place: Vector, speed: Vector, mass: number): Body {
  return {
    place,
    speed: { x: speed.x * DAYS, y: speed.y * DAYS, z: speed.z * DAYS },
    mass: mass * 4 * PI * PI,
  };
}

function advance(bodies: Body[], step: number): void {
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const gap = minus(bodies[i]!.place, bodies[j]!.place);
      const distance = dot(gap, gap);
      const force = step / (distance * Math.sqrt(distance));
      addScaled(bodies[i]!.speed, gap, -(bodies[j]!.mass * force));
      addScaled(bodies[j]!.speed, gap, bodies[i]!.mass * force);
    }
  }
  for (let i = 0; i < bodies.length; i++) {
    addScaled(bodies[i]!.place, bodies[i]!.speed, step);
  }
}

function energy(bodies: Body[]): number {
  let total = 0;
  for (let i = 0; i < bodies.length; i++) {
    const a = bodies[i]!;
    total += 0.5 * a.mass * dot(a.speed, a.speed);
    for (let j = i + 1; j < bodies.length; j++) {
      const gap = minus(a.place, bodies[j]!.place);
      total -= a.mass * bodies[j]!.mass / Math.sqrt(dot(gap, gap));
    }
  }
  return total;
}

const bodies = [
  planet({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, 1),
  planet({ x: 4.84143144246472090, y: -1.16032004402742839, z: -0.103622044471123109 }, { x: 0.00166007664274403694, y: 0.00769901118419740425, z: -0.0000690460016972063023 }, 0.000954791938424326609),
  planet({ x: 8.34336671824457987, y: 4.12479856412430479, z: -0.403523417114321381 }, { x: -0.00276742510726241141, y: 0.00499852801234917238, z: 0.0000230417297573763929 }, 0.000285885980666130812),
  planet({ x: 12.8943695621391310, y: -15.1111514016986312, z: -0.223307578892655734 }, { x: 0.00296460137564761618, y: 0.00237847173959480950, z: -0.0000296589568540237556 }, 0.0000436624404335156298),
  planet({ x: 15.3796971148509165, y: -25.9193146099879641, z: 0.179258772950371181 }, { x: 0.00268067772490389322, y: 0.00162824170038242295, z: -0.0000951592254519715870 }, 0.0000515138902046611451),
];
for (let i = 1; i < bodies.length; i++) { // the system as a whole stays still
  addScaled(bodies[0]!.speed, bodies[i]!.speed, -(bodies[i]!.mass / bodies[0]!.mass));
}
console.log(energy(bodies).toFixed(9));
for (let i = 0; i < 2000000; i++) {
  advance(bodies, 0.01);
}
console.log(energy(bodies).toFixed(9));
console.log(String(bodies[1]!.place.x));
