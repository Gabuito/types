#include "../../support/ref.h"

static uint32_t fib(uint32_t n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}

int main(void) {
  ref_init();
  printf("%" PRIu32 "\n", fib(37));
  return 0;
}
