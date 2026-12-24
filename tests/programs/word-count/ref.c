#include "../../support/text.h"

typedef struct entry {
  char *word;
  uint32_t count;
  struct entry *next;
} entry;

static uint32_t hash(const char *word) {
  uint32_t value = 2166136261u;
  for (; *word; word++) value = (value ^ (uint8_t)*word) * 16777619u;
  return value;
}

static void add(entry **table, char *word) {
  entry **place = &table[hash(word) % 4096];
  for (entry *e = *place; e; e = e->next) {
    if (strcmp(e->word, word) == 0) {
      e->count++;
      return;
    }
  }
  entry *e = take(sizeof *e);
  *e = (entry){word, 1, *place};
  *place = e;
}

static int order(const void *a, const void *b) {
  const entry *x = *(entry *const *)a, *y = *(entry *const *)b;
  return x->count != y->count ? (x->count < y->count ? 1 : -1) : strcmp(x->word, y->word);
}

static char *sample(void) {
  static const char *const syllables[] = {"ba", "ce", "di", "fo", "gu", "la", "me", "ni", "po", "ru"};
  char *text = take(1500000 * 7 + 1), *to = text;
  uint64_t seed = 1;
  for (uint32_t i = 0; i < 1500000; i++) {
    seed = seed * 48271 % 2147483647;
    if (i) *to++ = ' ';
    to = put(put(to, syllables[seed % 10]), syllables[seed / 10 % 10]);
    if (seed / 1000 % 3 != 0) to = put(to, syllables[seed / 100 % 10]);
  }
  *to = 0;
  return text;
}

int main(void) {
  ref_init();
  char *text = read_all();
  if (!*text) text = sample();
  static entry *table[4096];
  uint32_t total = 0, different = 0;
  for (char *word = strtok(text, " \n"); word; word = strtok(NULL, " \n")) {
    for (char *c = word; *c; c++)
      if (*c >= 'A' && *c <= 'Z') *c += 32;
    add(table, word);
    total++;
  }
  for (int i = 0; i < 4096; i++)
    for (entry *e = table[i]; e; e = e->next) different++;
  entry **all = take((different + 1) * sizeof *all);
  size_t n = 0;
  for (int i = 0; i < 4096; i++)
    for (entry *e = table[i]; e; e = e->next) all[n++] = e;
  qsort(all, n, sizeof *all, order);
  for (size_t i = 0; i < n && i < 10; i++) printf("%s: %" PRIu32 "\n", all[i]->word, all[i]->count);
  printf("%" PRIu32 " palavras, %" PRIu32 " diferentes\n", total, different);
  return 0;
}
