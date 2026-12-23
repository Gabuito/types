#include "../../support/ref.h"

static uint32_t count_primes(uint32_t limit) {
  uint8_t *composite = calloc((size_t)limit + 1, 1);
  if (!composite) exit(3);
  uint32_t count = 0;
  for (uint32_t n = 2; n <= limit; n++) {
    if (composite[n] == 0) {
      count++;
      for (uint64_t m = (uint64_t)n * n; m <= limit; m += n) composite[m] = 1;
    }
  }
  free(composite);
  return count;
}

int main(void) {
  ref_init();
  printf("%" PRIu32 "\n", count_primes(100));
  printf("%" PRIu32 "\n", count_primes(20000000));
  return 0;
}
