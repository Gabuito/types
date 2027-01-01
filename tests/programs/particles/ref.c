#include "../../support/text.h"

typedef struct {
  float x, y, z, vx, vy, vz;
  uint32_t bounces;
} particle;

enum { COUNT = 100000, STEPS = 500 };
#define STEP 0.015625f
#define GRAVITY 9.75f
#define SIDE 10.0f // the walls are at 0 and at 10, and the floor, at 0

// Between 0 and 1.
static float next(uint32_t *random) {
  *random = *random * 1664525 + 1013904223;
  return (float)(*random >> 8) / 16777216.0f;
}

static particle *scatter(void) {
  particle *particles = take(COUNT * sizeof *particles);
  uint32_t random = 7;
  for (size_t i = 0; i < COUNT; i++) {
    particle *p = &particles[i];
    p->x = next(&random) * SIDE;
    p->y = next(&random) * SIDE;
    p->z = next(&random) * SIDE;
    p->vx = next(&random) * 4 - 2;
    p->vy = next(&random) * 4 - 2;
    p->vz = next(&random) * 4 - 2;
    p->bounces = 0;
  }
  return particles;
}

static void advance(particle *p) {
  p->vy -= GRAVITY * STEP;
  p->x += p->vx * STEP;
  p->y += p->vy * STEP;
  p->z += p->vz * STEP;
  if (p->x < 0 || p->x > SIDE) {
    p->vx = -p->vx;
    p->bounces++;
  }
  if (p->y < 0) {
    p->y = -p->y;
    p->vy *= -0.875f;
    p->bounces++;
  }
  if (p->z < 0 || p->z > SIDE) {
    p->vz = -p->vz;
    p->bounces++;
  }
}

int main(void) {
  ref_init();
  particle *particles = scatter();
  for (int step = 0; step < STEPS; step++)
    for (size_t i = 0; i < COUNT; i++) advance(&particles[i]);
  uint32_t bounces = 0;
  double energy = 0;
  for (size_t i = 0; i < COUNT; i++) {
    const particle *p = &particles[i];
    bounces += p->bounces;
    energy += (p->vx * p->vx + p->vy * p->vy + p->vz * p->vz) / 2 + GRAVITY * p->y;
  }
  printf("%" PRIu32 "\n%.6f\n", bounces, energy);
  free(particles);
  return 0;
}
