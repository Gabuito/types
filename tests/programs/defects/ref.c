#include "../../support/ref.h"

// C does not check these defects; the reference checks them by hand.
static void require(int condition) {
  if (!condition) exit(101);
}

int main(void) {
  ref_init();
  int choice = getchar();
  puts("before");
  uint32_t input = (uint32_t)choice, sum;
  if (choice == 'i') require(input < 4);
  if (choice == 'o') require(!__builtin_add_overflow(UINT32_MAX, input, &sum));
  if (choice == 'd') require(input - 100 != 0);
  puts("after");
  return 0;
}
