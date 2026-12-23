#include "../../support/crc32c.h"

static uint32_t crc32c_step(uint32_t crc, uint8_t byte) {
  uint32_t value = crc ^ byte;
  for (int bit = 0; bit < 8; bit++) {
    if (value & 1) value = (value >> 1) ^ 0x82f63b78u;
    else value >>= 1;
  }
  return value;
}
