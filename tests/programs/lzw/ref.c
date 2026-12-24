#include "../../support/text.h"

enum { FIRST = 256, LIMIT = 65536, PLACES = 1 << 18 };

typedef struct {
  uint32_t *items;
  size_t count, room;
} list;

static void push(list *to, uint32_t item) {
  if (to->count == to->room) to->items = grow(to->items, (to->room = to->room ? to->room * 2 : 16) * sizeof *to->items);
  to->items[to->count++] = item;
}

// Endereçamento aberto. O código 0 marca um lugar vazio, pois os do dicionário começam em 256.
static uint32_t keys[PLACES], values[PLACES], size;

static uint32_t place_of(uint32_t key) {
  uint32_t at = key * 2654435769u >> 14;
  while (values[at] && keys[at] != key) at = (at + 1) % PLACES;
  return at;
}

static list compress(const uint8_t *text, size_t length) {
  list codes = {0};
  if (!length) return codes;
  uint32_t code = text[0];
  for (size_t i = 1; i < length; i++) {
    uint32_t byte = text[i], pair = code * 256 + byte, at = place_of(pair);
    if (values[at]) {
      code = values[at];
      continue;
    }
    push(&codes, code);
    if (FIRST + size == LIMIT) {
      memset(values, 0, sizeof values);
      size = 0;
    } else {
      keys[at] = pair;
      values[at] = FIRST + size++;
    }
    code = byte;
  }
  push(&codes, code);
  return codes;
}

// Cada entrada é um pedaço da própria saída. Devolve o tamanho, ou -1 se um código está fora de lugar.
static int64_t expand(const list *codes, uint8_t **out) {
  static size_t starts[LIMIT], lengths[LIMIT];
  uint32_t known = FIRST;
  size_t used = 0, room = 65536, before = 0, before_length = 0;
  uint8_t *made = take(room);
  for (size_t i = 0; i < codes->count; i++) {
    uint32_t code = codes->items[i];
    size_t length = code < FIRST ? 1 : code < known ? lengths[code] : before_length + 1;
    if (code > known || (code == known && !before_length)) return -1;
    if (used + length > room) {
      while (used + length > room) room *= 2;
      made = grow(made, room);
    }
    size_t from = code < FIRST ? 0 : code < known ? starts[code] : before;
    if (code < FIRST) made[used] = (uint8_t)code;
    else
      for (size_t j = 0; j < length; j++) made[used + j] = made[from + j];
    if (before_length) {
      if (known == LIMIT) known = FIRST;
      else {
        starts[known] = before;
        lengths[known++] = before_length + 1;
      }
    }
    before = used;
    before_length = length;
    used += length;
  }
  *out = made;
  return (int64_t)used;
}

static char *sample(void) {
  static const char *const syllables[] = {"ba", "ce", "di", "fo", "gu", "la", "me", "ni", "po", "ru"};
  char *text = take(1700000 * 7 + 1), *to = text;
  uint64_t seed = 1;
  for (uint32_t i = 0; i < 1700000; i++) {
    seed = seed * 48271 % 2147483647;
    uint64_t wide = seed % 7 == 0 ? 10 : 3;
    if (i) *to++ = ' ';
    to = put(put(to, syllables[seed / 10 % wide]), syllables[seed / 100 % wide]);
    if (seed / 10000 % 3 != 0) to = put(to, syllables[seed / 1000 % wide]);
  }
  *to = 0;
  return text;
}

static void expand_text(char *text) {
  list codes = {0};
  for (char *word = strtok(text + 1, " \n"); word; word = strtok(NULL, " \n")) {
    if (word[strspn(word, "0123456789")]) {
      printf("não é um código: %s\n", word);
      return;
    }
    push(&codes, (uint32_t)strtoul(word, NULL, 10));
  }
  uint8_t *out;
  int64_t length = expand(&codes, &out);
  if (length < 0) printf("código fora de lugar");
  else fwrite(out, 1, (size_t)length, stdout);
  putchar('\n');
}

int main(void) {
  ref_init();
  char *input = read_all();
  if (*input == '#') {
    expand_text(input);
    return 0;
  }
  char *text = *input ? input : sample();
  size_t length = strlen(text);
  list codes = compress((const uint8_t *)text, length);
  uint64_t sum = 7;
  for (size_t i = 0; i < codes.count; i++) {
    if (*input) printf(i ? " %" PRIu32 : "%" PRIu32, codes.items[i]);
    sum = (sum * 31 + codes.items[i]) % 1000000007;
  }
  if (*input) putchar('\n');
  printf("%zu bytes, %zu códigos, soma %" PRIu64 "\n", length, codes.count, sum);
  uint8_t *out;
  int same = expand(&codes, &out) == (int64_t)length && memcmp(out, text, length) == 0;
  puts(same ? "igual" : "diferente");
  return !same;
}
