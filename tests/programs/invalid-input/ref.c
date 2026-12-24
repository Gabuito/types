#include "../../support/ref.h"

int main(void) {
  ref_init();
  uint8_t text[64];
  size_t length = fread(text, 1, sizeof text, stdin);
  int more = length == sizeof text && getchar() != EOF;
  if (ferror(stdin)) return 6;
  if (more) return puts("too long"), 7;
  if (length > 0 && text[length - 1] == '\n') length--;
  if (length == 0) return puts("empty"), 4;
  uint32_t value = 0;
  for (size_t i = 0; i < length; i++) {
    if (text[i] < '0' || text[i] > '9') return puts("not a digit"), 2;
    value = value * 10 + (text[i] - '0');
    if (value > 255) return puts("too large"), 5;
  }
  printf("%" PRIu32 "\n", value * 2);
  return 0;
}
