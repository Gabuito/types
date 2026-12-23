#include "../../support/crc32c.h"
#include <nmmintrin.h>

__attribute__((target("sse4.2"))) static uint32_t crc32c_step(uint32_t crc, uint8_t byte) {
  return _mm_crc32_u8(crc, byte);
}
