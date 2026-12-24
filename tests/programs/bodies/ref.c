#include <emmintrin.h>

#include "../../support/text.h"

// A instrução do processador, para não depender da biblioteca de matemática em nenhum nível de
// otimização.
static double squareRoot(double x) {
  __m128d value = _mm_set_sd(x);
  return _mm_cvtsd_f64(_mm_sqrt_sd(value, value));
}

typedef struct {
  double x, y, z, vx, vy, vz, mass;
} body;

#define PI 3.141592653589793
#define DAYS 365.24
#define COUNT 5

static body planet(double x, double y, double z, double vx, double vy, double vz, double mass) {
  return (body){x, y, z, vx * DAYS, vy * DAYS, vz * DAYS, mass * 4 * PI * PI};
}

static void advance(body *bodies, double step) {
  for (int i = 0; i < COUNT; i++) {
    body *a = &bodies[i];
    for (int j = i + 1; j < COUNT; j++) {
      body *b = &bodies[j];
      double dx = a->x - b->x, dy = a->y - b->y, dz = a->z - b->z;
      double distance = dx * dx + dy * dy + dz * dz;
      double force = step / (distance * squareRoot(distance));
      a->vx -= dx * b->mass * force;
      a->vy -= dy * b->mass * force;
      a->vz -= dz * b->mass * force;
      b->vx += dx * a->mass * force;
      b->vy += dy * a->mass * force;
      b->vz += dz * a->mass * force;
    }
  }
  for (int i = 0; i < COUNT; i++) {
    bodies[i].x += step * bodies[i].vx;
    bodies[i].y += step * bodies[i].vy;
    bodies[i].z += step * bodies[i].vz;
  }
}

static double energy(const body *bodies) {
  double total = 0;
  for (int i = 0; i < COUNT; i++) {
    const body *a = &bodies[i];
    total += 0.5 * a->mass * (a->vx * a->vx + a->vy * a->vy + a->vz * a->vz);
    for (int j = i + 1; j < COUNT; j++) {
      const body *b = &bodies[j];
      double dx = a->x - b->x, dy = a->y - b->y, dz = a->z - b->z;
      total -= a->mass * b->mass / squareRoot(dx * dx + dy * dy + dz * dz);
    }
  }
  return total;
}

int main(void) {
  ref_init();
  body bodies[COUNT] = {
      planet(0, 0, 0, 0, 0, 0, 1),
      planet(4.84143144246472090, -1.16032004402742839, -0.103622044471123109, 0.00166007664274403694, 0.00769901118419740425, -0.0000690460016972063023, 0.000954791938424326609),
      planet(8.34336671824457987, 4.12479856412430479, -0.403523417114321381, -0.00276742510726241141, 0.00499852801234917238, 0.0000230417297573763929, 0.000285885980666130812),
      planet(12.8943695621391310, -15.1111514016986312, -0.223307578892655734, 0.00296460137564761618, 0.00237847173959480950, -0.0000296589568540237556, 0.0000436624404335156298),
      planet(15.3796971148509165, -25.9193146099879641, 0.179258772950371181, 0.00268067772490389322, 0.00162824170038242295, -0.0000951592254519715870, 0.0000515138902046611451),
  };
  body *sun = &bodies[0];
  for (int i = 1; i < COUNT; i++) {
    sun->vx -= bodies[i].vx * bodies[i].mass / sun->mass;
    sun->vy -= bodies[i].vy * bodies[i].mass / sun->mass;
    sun->vz -= bodies[i].vz * bodies[i].mass / sun->mass;
  }
  printf("%.9f\n", energy(bodies));
  for (int i = 0; i < 2000000; i++) advance(bodies, 0.01);
  printf("%.9f\n", energy(bodies));
  for (int digits = 1; digits <= 17; digits++) { // o menor texto que dá o mesmo valor
    char text[40];
    sprintf(text, "%.*g", digits, bodies[1].x);
    if (strtod(text, NULL) == bodies[1].x) {
      puts(text);
      break;
    }
  }
  return 0;
}
