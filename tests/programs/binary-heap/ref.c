#include <stdbool.h>

#include "../../support/text.h"

typedef struct {
  uint32_t time, id;
} event;

typedef struct {
  event *items;
  size_t count, room;
} queue;

static bool is_before(event a, event b) {
  return a.time < b.time || (a.time == b.time && a.id < b.id);
}

static void swap(event *a, event *b) {
  event old = *a;
  *a = *b;
  *b = old;
}

static void add(queue *heap, event item) {
  if (heap->count == heap->room) {
    heap->room = heap->room ? heap->room * 2 : 16;
    heap->items = grow(heap->items, heap->room * sizeof(event));
  }
  event *items = heap->items;
  size_t at = heap->count++;
  items[at] = item;
  while (at > 0) {
    size_t parent = (at - 1) / 2;
    if (!is_before(items[at], items[parent])) break;
    swap(&items[at], &items[parent]);
    at = parent;
  }
}

static bool take_first(queue *heap, event *first) {
  if (heap->count == 0) return false;
  event *items = heap->items;
  size_t count = --heap->count, at = 0;
  *first = items[0];
  items[0] = items[count];
  for (;;) {
    size_t next = at * 2 + 1;
    if (next >= count) break;
    if (next + 1 < count && is_before(items[next + 1], items[next])) next++;
    if (!is_before(items[next], items[at])) break;
    swap(&items[at], &items[next]);
    at = next;
  }
  return true;
}

static uint32_t next_random(uint32_t state) { return state * 1664525 + 1013904223; }

int main(void) {
  ref_init();
  queue heap = {0};
  uint32_t random = 1;
  for (uint32_t id = 0; id < 200000; id++) {
    random = next_random(random);
    add(&heap, (event){random >> 12, id});
  }
  uint64_t sum = 0;
  event item;
  for (int i = 0; i < 1000000 && take_first(&heap, &item); i++) {
    sum = sum * 31 + (item.time ^ item.id);
    random = next_random(random);
    add(&heap, (event){item.time + (random >> 14), item.id});
  }
  printf("%" PRIu64 "\n", sum);
  while (take_first(&heap, &item)) sum = sum * 31 + (item.time ^ item.id);
  printf("%" PRIu64 "\n", sum);
  free(heap.items);
  return 0;
}
