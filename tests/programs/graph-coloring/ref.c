#include "../../support/text.h"

typedef struct {
  uint32_t *items;
  uint32_t count, room;
} list;

typedef struct {
  char **names;
  list *neighbors;
  uint32_t count;
} graph;

typedef struct {
  const list *group;
  uint32_t place;
} entry;

static void push(list *to, uint32_t item) {
  if (to->count == to->room) to->items = grow(to->items, (to->room = to->room ? to->room * 2 : 4) * sizeof *to->items);
  to->items[to->count++] = item;
}

static uint32_t *paint(const graph *g, const uint32_t *order) {
  uint32_t *colors = take(g->count * sizeof *colors);
  uint8_t *taken = take(g->count + 1);
  memset(colors, 0xff, g->count * sizeof *colors);
  for (uint32_t i = 0; i < g->count; i++) {
    const list *near = &g->neighbors[order[i]];
    memset(taken, 0, near->count + 1);
    for (uint32_t j = 0; j < near->count; j++)
      if (colors[near->items[j]] <= near->count) taken[colors[near->items[j]]] = 1;
    uint32_t color = 0;
    while (taken[color]) color++;
    colors[order[i]] = color;
  }
  free(taken);
  return colors;
}

static uint32_t count_colors(const uint32_t *colors, uint32_t count) {
  uint32_t most = 0;
  for (uint32_t i = 0; i < count; i++)
    if (colors[i] + 1 > most) most = colors[i] + 1;
  return most;
}

static list *groups_of(const uint32_t *colors, uint32_t count, uint32_t *used) {
  *used = count_colors(colors, count);
  list *groups = calloc(*used + 1, sizeof *groups);
  if (!groups) exit(105);
  for (uint32_t i = 0; i < count; i++) push(&groups[colors[i]], i);
  return groups;
}

static int by_place(const entry *x, const entry *y) { return x->place < y->place ? -1 : 1; }

static int by_size(const void *a, const void *b) {
  const entry *x = a, *y = b;
  return x->group->count != y->group->count ? (x->group->count > y->group->count ? -1 : 1) : by_place(x, y);
}

static int by_mix(const void *a, const void *b) {
  const entry *x = a, *y = b;
  uint32_t p = x->group->items[0] * 7919 % 101, q = y->group->items[0] * 7919 % 101;
  return p != q ? (p < q ? -1 : 1) : by_place(x, y);
}

static uint32_t *improve(const graph *g, uint32_t *colors, uint32_t rounds) {
  uint32_t *order = take(g->count * sizeof *order);
  for (uint32_t round = 0; round < rounds; round++) {
    uint32_t used, at = 0;
    list *groups = groups_of(colors, g->count, &used);
    entry *entries = take(used * sizeof *entries);
    for (uint32_t i = 0; i < used; i++) entries[i] = (entry){&groups[round % 3 == 0 ? used - 1 - i : i], i};
    if (round % 3) qsort(entries, used, sizeof *entries, round % 3 == 1 ? by_size : by_mix);
    for (uint32_t i = 0; i < used; i++) {
      memcpy(order + at, entries[i].group->items, entries[i].group->count * sizeof *order);
      at += entries[i].group->count;
    }
    free(colors);
    colors = paint(g, order);
    for (uint32_t i = 0; i < used; i++) free(groups[i].items);
    free(groups);
    free(entries);
  }
  free(order);
  return colors;
}

static const graph *sorting;

static int by_degree(const void *a, const void *b) {
  uint32_t x = *(const uint32_t *)a, y = *(const uint32_t *)b, p = sorting->neighbors[x].count, q = sorting->neighbors[y].count;
  return p != q ? (p > q ? -1 : 1) : x < y ? -1 : 1;
}

static graph sample(uint32_t exams, uint32_t students) {
  graph g = {NULL, calloc(exams, sizeof(list)), exams};
  uint8_t *seen = calloc((size_t)exams * exams, 1);
  if (!g.neighbors || !seen) exit(105);
  uint64_t seed = 11;
  for (uint32_t s = 0; s < students; s++) {
    uint32_t taken[5], used = 0;
    while (used < 5) {
      seed = seed * 48271 % 2147483647;
      uint32_t exam = (uint32_t)(seed / 13 % exams), i = 0;
      while (i < used && taken[i] != exam) i++;
      if (i == used) taken[used++] = exam;
    }
    for (int a = 0; a < 5; a++)
      for (int b = 0; b < 5; b++) {
        uint8_t *mark = &seen[(size_t)taken[a] * exams + taken[b]];
        if (a == b || *mark) continue;
        *mark = 1;
        push(&g.neighbors[taken[a]], taken[b]);
      }
  }
  free(seen);
  return g;
}

static uint32_t place_of(graph *g, char *name) {
  for (uint32_t i = 0; i < g->count; i++)
    if (strcmp(g->names[i], name) == 0) return i;
  g->names = grow(g->names, (g->count + 1) * sizeof *g->names);
  g->neighbors = grow(g->neighbors, (g->count + 1) * sizeof *g->neighbors);
  g->names[g->count] = name;
  g->neighbors[g->count] = (list){0};
  return g->count++;
}

static int read_graph(char *text, graph *g) {
  size_t length = strlen(text);
  while (length && text[length - 1] == '\n') text[--length] = 0;
  while (text) {
    char *end = strchr(text, '\n');
    if (end) *end++ = 0;
    char *space = strchr(text, ' ');
    if (!space || space == text || !space[1] || strchr(space + 1, ' ')) return 0;
    *space++ = 0;
    if (strcmp(text, space) == 0) return 0;
    uint32_t a = place_of(g, text), b = place_of(g, space), i = 0;
    while (i < g->neighbors[a].count && g->neighbors[a].items[i] != b) i++;
    if (i == g->neighbors[a].count) {
      push(&g->neighbors[a], b);
      push(&g->neighbors[b], a);
    }
    text = end;
  }
  return 1;
}

int main(void) {
  ref_init();
  char *text = read_all();
  graph g = {0};
  int given = *text != 0;
  if (!given) g = sample(3000, 12000);
  else if (!read_graph(text, &g)) {
    puts("grafo inválido");
    return 1;
  }
  uint32_t *order = take(g.count * sizeof *order);
  for (uint32_t i = 0; i < g.count; i++) order[i] = i;
  sorting = &g;
  qsort(order, g.count, sizeof *order, by_degree);
  uint32_t *colors = improve(&g, paint(&g, order), given ? 6 : 120), used;
  list *groups = groups_of(colors, g.count, &used);
  size_t ends = 0;
  int right = 1;
  uint64_t sum = 7;
  for (uint32_t i = 0; i < g.count; i++) {
    ends += g.neighbors[i].count;
    for (uint32_t j = 0; j < g.neighbors[i].count; j++) right &= colors[g.neighbors[i].items[j]] != colors[i];
    sum = (sum * 31 + colors[i]) % 1000000007;
  }
  for (uint32_t i = 0; given && i < used; i++) {
    printf("%" PRIu32 ":", i + 1);
    for (uint32_t j = 0; j < groups[i].count; j++) printf(" %s", g.names[groups[i].items[j]]);
    putchar('\n');
  }
  printf("%" PRIu32 " vértices, %zu arestas, %" PRIu32 " cores, soma %" PRIu64 "\n", g.count, ends / 2, used, sum);
  puts(right ? "certa" : "errada");
  return 0;
}
