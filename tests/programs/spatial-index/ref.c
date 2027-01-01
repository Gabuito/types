#include "../../support/text.h"

typedef struct {
  double x, y;
} point;

// The item is a pointer to anything, and the tree sits in an array: each branch is the middle of its range.
typedef struct {
  const void *item;
  point place;
  uint32_t order;
} branch;

typedef struct {
  branch *branches;
  size_t size;
} spatial;

typedef struct {
  const void *item;
  double distance;
} found;

static int by_x(const void *a, const void *b) {
  const branch *p = a, *q = b;
  return p->place.x != q->place.x ? (p->place.x < q->place.x ? -1 : 1) : p->order < q->order ? -1 : 1;
}

static int by_y(const void *a, const void *b) {
  const branch *p = a, *q = b;
  return p->place.y != q->place.y ? (p->place.y < q->place.y ? -1 : 1) : p->order < q->order ? -1 : 1;
}

static void split(branch *all, size_t size, int x) {
  if (size < 2) return;
  for (size_t i = 0; i < size; i++) all[i].order = (uint32_t)i; // keeps the order of equal ones
  qsort(all, size, sizeof *all, x ? by_x : by_y);
  size_t middle = size / 2;
  split(all, middle, !x);
  split(all + middle + 1, size - middle - 1, !x);
}

static spatial new_index(const void *items, size_t count, size_t size, point (*place_of)(const void *)) {
  spatial made = {take(count * sizeof(branch)), count};
  for (size_t i = 0; i < count; i++) {
    const void *item = (const char *)items + i * size;
    made.branches[i] = (branch){item, place_of(item), 0};
  }
  split(made.branches, count, 1);
  return made;
}

static void within(const branch *all, size_t size, point low, point high, int x, void (*visit)(const void *, void *), void *state) {
  if (!size) return;
  size_t middle = size / 2;
  const branch *b = &all[middle];
  if (x ? low.x <= b->place.x : low.y <= b->place.y) within(all, middle, low, high, !x, visit, state);
  if (b->place.x >= low.x && b->place.x <= high.x && b->place.y >= low.y && b->place.y <= high.y) visit(b->item, state);
  if (x ? high.x >= b->place.x : high.y >= b->place.y) within(b + 1, size - middle - 1, low, high, !x, visit, state);
}

static size_t keep(found *best, size_t used, found f, size_t count) {
  if (used == count) {
    if (f.distance >= best[count - 1].distance) return used;
    used--;
  }
  size_t at = used;
  for (; at > 0 && best[at - 1].distance > f.distance; at--) best[at] = best[at - 1];
  best[at] = f;
  return used + 1;
}

static size_t nearest(const branch *all, size_t size, point to, size_t count, int x, found *best, size_t used) {
  if (!size || !count) return used;
  size_t middle = size / 2, rest = size - middle - 1;
  const branch *b = &all[middle];
  double dx = to.x - b->place.x, dy = to.y - b->place.y, side = x ? dx : dy;
  int first = side < 0;
  used = nearest(first ? all : b + 1, first ? middle : rest, to, count, !x, best, used);
  if (used < count || side * side < best[used - 1].distance) {
    used = keep(best, used, (found){b->item, dx * dx + dy * dy}, count);
    used = nearest(first ? b + 1 : all, first ? rest : middle, to, count, !x, best, used);
  }
  return used;
}

typedef struct {
  uint32_t line;
  point at;
} bus;

typedef struct {
  char name[16];
  point at;
  uint32_t buses;
} stop;

typedef struct {
  char *name;
  point at;
} named;

static point bus_place(const void *item) { return ((const bus *)item)->at; }
static point stop_place(const void *item) { return ((const stop *)item)->at; }
static point named_place(const void *item) { return ((const named *)item)->at; }

static uint64_t seed = 42;
static double next(void) {
  seed = seed * 48271 % 2147483647;
  return (double)seed / 2147483647.0;
}
static point random_point(void) {
  double x = next() * 1000;
  return (point){x, next() * 1000};
}

static void count_item(const void *item, void *state) {
  (void)item;
  ++*(size_t *)state;
}
static void count_buses(const void *item, void *state) { *(uint32_t *)state += ((const stop *)item)->buses; }

static void measure(void) {
  enum { BUSES = 70000, STOPS = 35000 };
  bus *buses = take(BUSES * sizeof *buses);
  stop *stops = take(STOPS * sizeof *stops);
  for (uint32_t i = 0; i < BUSES; i++) buses[i] = (bus){i % 997, random_point()};
  for (uint32_t i = 0; i < STOPS; i++) {
    snprintf(stops[i].name, sizeof stops[i].name, "parada %" PRIu32, i);
    stops[i].at = random_point();
    stops[i].buses = i % 7;
  }
  spatial bus_index = new_index(buses, BUSES, sizeof *buses, bus_place);
  spatial stop_index = new_index(stops, STOPS, sizeof *stops, stop_place);
  uint64_t lines = 0;
  size_t letters = 0, inside = 0;
  uint32_t waiting = 0;
  found best[5];
  for (int i = 0; i < 40000; i++) {
    point center = random_point();
    size_t used = nearest(bus_index.branches, BUSES, center, 5, 1, best, 0);
    for (size_t j = 0; j < used; j++) lines += ((const bus *)best[j].item)->line;
    used = nearest(stop_index.branches, STOPS, center, 3, 1, best, 0);
    for (size_t j = 0; j < used; j++) letters += strlen(((const stop *)best[j].item)->name);
  }
  for (int i = 0; i < 10000; i++) {
    point low = random_point(), high = {low.x + 20, low.y + 15};
    within(bus_index.branches, BUSES, low, high, 1, count_item, &inside);
    within(stop_index.branches, STOPS, low, high, 1, count_buses, &waiting);
  }
  printf("%" PRIu64 " %zu %zu %" PRIu32 "\n", lines, letters, inside, waiting);
}

static int by_name(const void *a, const void *b) { return strcmp(*(char *const *)a, *(char *const *)b); }

typedef struct {
  const char *names[1000];
  size_t count;
} names;

static void add_name(const void *item, void *state) {
  names *to = state;
  if (to->count < 1000) to->names[to->count++] = ((const named *)item)->name;
}

static void answer(char *line, named *items, size_t *count) {
  char *words[6];
  size_t used = 0;
  for (char *word = strtok(line, " "); word && used < 6; word = strtok(NULL, " ")) words[used++] = word;
  double values[5];
  size_t given = used ? used - 1 : 0;
  int good = given >= 2 && given <= 4;
  for (size_t i = 0; i < given && good; i++) {
    char *end;
    values[i] = strtod(words[i + 1], &end);
    if (*end) good = 0;
  }
  if (!good) {
    puts("linha inválida");
    return;
  }
  point at = {values[0], values[1]};
  names out = {.count = 0};
  if (strcmp(words[0], "perto") == 0 && given == 3 && values[2] >= 0) {
    spatial index = new_index(items, *count, sizeof *items, named_place);
    size_t wanted = values[2] > (double)*count ? *count : (size_t)values[2];
    found *best = take((wanted + 1) * sizeof *best);
    size_t got = nearest(index.branches, *count, at, wanted, 1, best, 0);
    for (size_t i = 0; i < got; i++) add_name(best[i].item, &out);
  } else if (strcmp(words[0], "dentro") == 0 && given == 4) {
    spatial index = new_index(items, *count, sizeof *items, named_place);
    within(index.branches, *count, at, (point){values[2], values[3]}, 1, add_name, &out);
    qsort(out.names, out.count, sizeof *out.names, by_name);
  } else if (given == 2) {
    items[(*count)++] = (named){words[0], at};
    printf("%zu\n", *count);
    return;
  } else {
    puts("linha inválida");
    return;
  }
  for (size_t i = 0; i < out.count; i++) printf(i ? " %s" : "%s", out.names[i]);
  putchar('\n');
}

int main(void) {
  ref_init();
  char *text = read_all();
  if (!*text) {
    measure();
    return 0;
  }
  size_t length = strlen(text), count = 0;
  named *items = take((length + 1) * sizeof *items);
  while (length && text[length - 1] == '\n') text[--length] = 0;
  while (text) {
    char *end = strchr(text, '\n');
    if (end) *end++ = 0;
    answer(text, items, &count);
    text = end;
  }
  return 0;
}
