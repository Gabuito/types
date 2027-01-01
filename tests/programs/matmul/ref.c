#include "../../support/ref.h"
#include <string.h>

static void fill_inputs(double *a, double *b, size_t n) {
  for (size_t i = 0; i < n; i++)
    for (size_t j = 0; j < n; j++) {
      a[i * n + j] = (double)(i + j + 1) / 7.0;
      b[i * n + j] = ((double)i - 2.0 * (double)j) / 3.0;
    }
}

static void multiply(const double *a, const double *b, double *c, size_t n) {
  for (size_t i = 0; i < n; i++)
    for (size_t j = 0; j < n; j++) {
      double sum = 0.0;
      for (size_t k = 0; k < n; k++) sum += a[i * n + k] * b[k * n + j];
      c[i * n + j] = sum;
    }
}

// Shows the 64 bits of the value, to compare down to the last one.
static void show(double value) {
  uint64_t bits;
  memcpy(&bits, &value, sizeof bits);
  printf("%" PRIu64 "\n", bits);
}

int main(void) {
  ref_init();
  const size_t n = 300;
  double *a = calloc(n * n, sizeof *a);
  double *b = calloc(n * n, sizeof *b);
  double *c = calloc(n * n, sizeof *c);
  if (!a || !b || !c) return 3;
  fill_inputs(a, b, n);
  multiply(a, b, c, n);
  double trace = 0.0, total = 0.0;
  for (size_t i = 0; i < n; i++) {
    trace += c[i * n + i];
    for (size_t j = 0; j < n; j++) total += c[i * n + j] / 11.0;
  }
  show(c[0]);
  show(c[n * n - 1]);
  show(trace);
  show(total);
  free(a);
  free(b);
  free(c);
  return 0;
}
