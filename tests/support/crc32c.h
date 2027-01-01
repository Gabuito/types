// Common body of the CRC32C references; whoever includes it defines crc32c_step.
#pragma once
#include "ref.h"

static uint32_t crc32c_step(uint32_t crc, uint8_t byte);

static uint32_t checksum(const uint8_t *data, size_t length) {
  uint32_t crc = 0xffffffffu;
  for (size_t i = 0; i < length; i++) crc = crc32c_step(crc, data[i]);
  return crc ^ 0xffffffffu;
}

int main(void) {
  ref_init();
  printf("%" PRIu32 "\n", checksum((const uint8_t *)"123456789", 9));

  const size_t size = 67108864;
  uint8_t *data = calloc(size, 1);
  if (!data) return 3;
  uint32_t state = 1;
  for (size_t i = 0; i < size; i++) {
    state ^= state << 13;
    state ^= state >> 17;
    state ^= state << 5;
    data[i] = (uint8_t)state;
  }
  printf("%" PRIu32 "\n", checksum(data, size));
  free(data);
  return 0;
}
