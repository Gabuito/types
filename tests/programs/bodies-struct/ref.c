#include <emmintrin.h>

#include "../../support/text.h"

// A instrução do processador, para não depender da biblioteca de matemática em nenhum nível de
// otimização.
static double square_root(double x) {
  __m128d value = _mm_set_sd(x);
  return _mm_cvtsd_f64(_mm_sqrt_sd(value, value));
}

typedef struct {
  double x, y, z;
} vector;

typedef struct {
  vector place, speed;
  double mass;
} body;

#define PI 3.141592653589793
#define DAYS 365.24
#define COUNT 5

static vector minus(vector a, vector b) { return (vector){a.x - b.x, a.y - b.y, a.z - b.z}; }

static double dot(vector a, vector b) { return a.x * b.x + a.y * b.y + a.z * b.z; }

// Soma a target um vetor vezes um número.
static void add_scaled(vector *target, vector a, double by) {
  target->x += a.x * by;
  target->y += a.y * by;
  target->z += a.z * by;
}

static body planet(vector place, vector speed, double mass) {
  return (body){place, {speed.x * DAYS, speed.y * DAYS, speed.z * DAYS}, mass * 4 * PI * PI};
}

static void advance(body *bodies, double step) {
  for (int i = 0; i < COUNT; i++)
    for (int j = i + 1; j < COUNT; j++) {
      body *a = &bodies[i], *b = &bodies[j];
      vector gap = minus(a->place, b->place);
      double distance = dot(gap, gap);
      double force = step / (distance * square_root(distance));
      add_scaled(&a->speed, gap, -(b->mass * force));
      add_scaled(&b->speed, gap, a->mass * force);
    }
  for (int i = 0; i < COUNT; i++) add_scaled(&bodies[i].place, bodies[i].speed, step);
}

static double energy(const body *bodies) {
  double total = 0;
  for (int i = 0; i < COUNT; i++) {
    const body *a = &bodies[i];
    total += 0.5 * a->mass * dot(a->speed, a->speed);
    for (int j = i + 1; j < COUNT; j++) {
      vector gap = minus(a->place, bodies[j].place);
      total -= a->mass * bodies[j].mass / square_root(dot(gap, gap));
    }
  }
  return total;
}

int main(void) {
  ref_init();
  body bodies[COUNT] = {
      planet((vector){0, 0, 0}, (vector){0, 0, 0}, 1),
      planet((vector){4.84143144246472090, -1.16032004402742839, -0.103622044471123109}, (vector){0.00166007664274403694, 0.00769901118419740425, -0.0000690460016972063023}, 0.000954791938424326609),
      planet((vector){8.34336671824457987, 4.12479856412430479, -0.403523417114321381}, (vector){-0.00276742510726241141, 0.00499852801234917238, 0.0000230417297573763929}, 0.000285885980666130812),
      planet((vector){12.8943695621391310, -15.1111514016986312, -0.223307578892655734}, (vector){0.00296460137564761618, 0.00237847173959480950, -0.0000296589568540237556}, 0.0000436624404335156298),
      planet((vector){15.3796971148509165, -25.9193146099879641, 0.179258772950371181}, (vector){0.00268067772490389322, 0.00162824170038242295, -0.0000951592254519715870}, 0.0000515138902046611451),
  };
  for (int i = 1; i < COUNT; i++)
    add_scaled(&bodies[0].speed, bodies[i].speed, -(bodies[i].mass / bodies[0].mass));
  printf("%.9f\n", energy(bodies));
  for (int i = 0; i < 2000000; i++) advance(bodies, 0.01);
  printf("%.9f\n", energy(bodies));
  for (int digits = 1; digits <= 17; digits++) { // o menor texto que dá o mesmo valor
    char text[40];
    sprintf(text, "%.*g", digits, bodies[1].place.x);
    if (strtod(text, NULL) == bodies[1].place.x) {
      puts(text);
      break;
    }
  }
  return 0;
}
