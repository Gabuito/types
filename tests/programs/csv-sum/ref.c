#include "../../support/text.h"

typedef struct {
  const char *name;
  uint32_t rows;
  double sum, largest;
} group;

static char *sample(void) {
  static const char *const cities[] = {"Recife", "Natal", "Belém", "Manaus", "Santos", "Olinda", "Cuiabá"};
  char *text = take(400000 * 32 + 32), *to = put(text, "id,cidade,valor");
  uint64_t seed = 1;
  for (uint32_t i = 0; i < 400000; i++) {
    seed = seed * 48271 % 2147483647;
    to += sprintf(to, "\n%" PRIu32 ",%s,%d.%02d", i, cities[seed % 7], (int)(seed / 700 % 10000), (int)(seed / 7 % 100));
  }
  return text;
}

// The shortest text that, read back, gives the same value. Enough for the values here, without an exponent.
static const char *shortest(double x) {
  static char text[2][400];
  static int next;
  char *to = text[next ^= 1];
  for (int digits = 1; digits <= 17; digits++) {
    sprintf(to, "%.*g", digits, x);
    if (strtod(to, NULL) == x) {
      char *e = strchr(to, 'e');
      if (e) sprintf(to, "%.0f", x);
      break;
    }
  }
  return to;
}

int main(void) {
  ref_init();
  char *text = read_all();
  if (!*text) text = sample();
  static group groups[1000];
  int count = 0, number = 0;
  for (char *line = text, *next; line; line = next) {
    next = strchr(line, '\n');
    if (next) *next++ = 0;
    line[strcspn(line, "\r")] = 0;
    if (++number == 1 || !*line) continue;
    char *name = strchr(line, ','), *cell = name ? strchr(name + 1, ',') : NULL, *end = NULL;
    double value = cell ? strtod(cell + 1, &end) : 0;
    if (!cell || end == cell + 1 || *end) {
      printf("linha %d inválida: %s\n", number, line);
      return 1;
    }
    *cell = 0;
    int i = 0;
    while (i < count && strcmp(groups[i].name, name + 1) != 0) i++;
    if (i == count) groups[count++] = (group){name + 1, 0, 0, -1e300};
    groups[i].rows++;
    groups[i].sum += value;
    if (value > groups[i].largest) groups[i].largest = value;
  }
  for (int i = 0; i < count; i++) {
    group g = groups[i];
    printf("%s: %" PRIu32 " linhas, soma %.2f, média %s, maior %s\n", g.name, g.rows, g.sum, shortest(g.sum / g.rows), shortest(g.largest));
  }
  return 0;
}
