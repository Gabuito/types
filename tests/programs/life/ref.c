#include "../../support/text.h"

typedef struct {
  int height, width;
  uint8_t *cells;
} grid;

static grid next(grid world) {
  grid result = {world.height, world.width, take((size_t)world.height * world.width)};
  int width = world.width, height = world.height;
  for (int y = 0; y < height; y++) {
    const uint8_t *above = world.cells + (y + height - 1) % height * width;
    const uint8_t *row = world.cells + y * width;
    const uint8_t *below = world.cells + (y + 1) % height * width;
    for (int x = 0; x < width; x++) {
      int left = x == 0 ? width - 1 : x - 1, right = x == width - 1 ? 0 : x + 1;
      int around = above[left] + above[x] + above[right] + row[left] + row[right] + below[left] + below[x] + below[right];
      result.cells[y * width + x] = around == 3 || (around == 2 && row[x]);
    }
  }
  free(world.cells);
  return result;
}

int main(void) {
  ref_init();
  const char *lines = ".#......" "..#....." "###....." "........" "........" "........";
  grid world = {6, 8, take(48)};
  for (int i = 0; i < 48; i++) world.cells[i] = lines[i] == '#';
  for (int i = 0; i < 10; i++) world = next(world);
  for (int i = 0; i < 48; i++) {
    putchar(world.cells[i] ? '#' : '.');
    if (i % 8 == 7) putchar('\n');
  }
  world = (grid){256, 256, take(65536)};
  uint64_t seed = 1;
  for (int i = 0; i < 65536; i++) {
    seed = seed * 48271 % 2147483647;
    world.cells[i] = seed % 3 == 0;
  }
  for (int i = 0; i < 500; i++) world = next(world);
  uint32_t count = 0;
  for (int i = 0; i < 65536; i++) count += world.cells[i];
  printf("%" PRIu32 " vivas\n", count);
  return 0;
}
