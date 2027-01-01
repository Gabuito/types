#include <string.h>

#include "../../support/ref.h"

static void fill_inputs(float *a, float *b, size_t n) {
  for (size_t i = 0; i < n; i++)
    for (size_t j = 0; j < n; j++) {
      a[i * n + j] = (float)(i + j + 1) / 7;
      b[i * n + j] = ((float)i - 2 * (float)j) / 3;
    }
}

// Row by row of b, which is the order in which it is in memory.
static void multiply(const float *restrict a, const float *restrict b, float *restrict c, size_t n) {
  for (size_t i = 0; i < n; i++)
    for (size_t k = 0; k < n; k++) {
      const float factor = a[i * n + k];
      for (size_t j = 0; j < n; j++) c[i * n + j] += factor * b[k * n + j];
    }
}

// Shows the 32 bits of the value, to compare down to the last one.
static void show(float value) {
  uint32_t bits;
  memcpy(&bits, &value, sizeof bits);
  printf("%" PRIu32 "\n", bits);
}

int main(void) {
  ref_init();
  const size_t n = 1000;
  float *a = calloc(n * n, sizeof *a);
  float *b = calloc(n * n, sizeof *b);
  float *c = calloc(n * n, sizeof *c);
  if (!a || !b || !c) return 3;
  fill_inputs(a, b, n);
  multiply(a, b, c, n);
  float trace = 0;
  double total = 0;
  for (size_t i = 0; i < n; i++) {
    trace += c[i * n + i];
    for (size_t j = 0; j < n; j++) total += c[i * n + j];
  }
  show(c[0]);
  show(c[n * n - 1]);
  show(trace);
  uint64_t bits;
  memcpy(&bits, &total, sizeof bits);
  printf("%" PRIu64 "\n", bits);
  free(a);
  free(b);
  free(c);
  return 0;
}
