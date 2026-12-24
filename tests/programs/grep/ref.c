#include "../../support/text.h"

static int matches_here(const char *pattern, const char *text) {
  if (!*pattern) return 1;
  if (pattern[1] == '*') {
    for (;; text++) {
      if (matches_here(pattern + 2, text)) return 1;
      if (!*text || (*pattern != '.' && *pattern != *text)) return 0;
    }
  }
  if (pattern[0] == '$' && !pattern[1]) return !*text;
  return *text && (*pattern == '.' || *pattern == *text) && matches_here(pattern + 1, text + 1);
}

static int matches(const char *pattern, const char *text) {
  if (*pattern == '^') return matches_here(pattern + 1, text);
  do {
    if (matches_here(pattern, text)) return 1;
  } while (*text++);
  return 0;
}

static char *sample(void) {
  static const char *const names[] = {"ana", "bruno", "carla", "davi", "elisa"};
  char *text = take(200000 * 40 + 40), *to = put(text, "erro.*na linha 7*$");
  uint64_t seed = 1;
  for (int i = 0; i < 200000; i++) {
    seed = seed * 48271 % 2147483647;
    to += sprintf(to, "\n%s de %s na linha %d", seed % 4 == 0 ? "erro" : "aviso", names[seed / 4 % 5], (int)(seed / 20 % 1000));
  }
  return text;
}

int main(void) {
  ref_init();
  char *text = read_all();
  if (!*text) text = sample();
  size_t size = strlen(text);
  while (size && strchr(" \n\t\r", text[size - 1])) text[--size] = 0;
  char *pattern = text;
  uint32_t count = 0;
  int number = 0;
  for (char *line = text, *next; line; line = next, number++) {
    next = strchr(line, '\n');
    if (next) *next++ = 0;
    if (number && matches(pattern, line) && ++count <= 10) printf("%d: %s\n", number, line);
  }
  printf("%" PRIu32 " linhas\n", count);
  return count == 0;
}
