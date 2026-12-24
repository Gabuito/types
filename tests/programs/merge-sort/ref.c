#include "../../support/text.h"

static uint32_t *sorted(const uint32_t *values, size_t length) {
  uint32_t *result = take(length * sizeof *result);
  if (length < 2) {
    memcpy(result, values, length * sizeof *result);
    return result;
  }
  size_t middle = length / 2, i = 0, j = 0, n = 0;
  uint32_t *left = sorted(values, middle), *right = sorted(values + middle, length - middle);
  while (i < middle && j < length - middle) result[n++] = left[i] <= right[j] ? left[i++] : right[j++];
  while (i < middle) result[n++] = left[i++];
  while (j < length - middle) result[n++] = right[j++];
  free(left);
  free(right);
  return result;
}

int main(void) {
  ref_init();
  const size_t length = 1000000;
  uint32_t *values = take(length * sizeof *values);
  uint64_t seed = 1, mix = 0;
  for (size_t i = 0; i < length; i++) values[i] = (uint32_t)(seed = seed * 48271 % 2147483647);
  uint32_t *result = sorted(values, length);
  int ordered = 1;
  for (size_t i = 0; i < length; i++) {
    ordered = ordered && (i == 0 || result[i - 1] <= result[i]);
    mix = (mix * 31 + result[i]) % 1000000007;
  }
  printf("%d números em ordem: %s\n", (int)length, ordered ? "true" : "false");
  printf("%" PRIu32 " %" PRIu32 " %" PRIu32 " %" PRIu64 "\n", result[0], result[length / 2], result[length - 1], mix);
  return 0;
}
