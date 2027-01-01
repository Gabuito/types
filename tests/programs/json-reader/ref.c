#include "../../support/text.h"

typedef struct value {
  char kind; // z b n s a o
  double number;
  char *text;
  size_t count;
  char **names;
  struct value **items;
} value;

typedef struct {
  char *data;
  size_t size, room;
} buffer;

static const char *text;
static size_t at;

static void add(buffer *b, const char *piece, size_t size) {
  if (b->size + size + 1 > b->room) b->data = grow(b->data, b->room = (b->size + size + 1) * 2);
  memcpy(b->data + b->size, piece, size);
  b->data[b->size += size] = 0;
}

static _Noreturn void fail(const char *message) {
  printf("%s na posição %d\n", message, (int)at);
  exit(1);
}

static void skip(void) {
  while (text[at] && strchr(" \n\t\r", text[at])) at++;
}

static int accept(const char *wanted) {
  skip();
  size_t length = strlen(wanted);
  if (strncmp(text + at, wanted, length) != 0) return 0;
  at += length;
  return 1;
}

static char *read_text(void) {
  buffer b = {0};
  add(&b, "", 0);
  for (; text[at]; at++) {
    if (text[at] == '"') {
      at++;
      return b.data;
    }
    if (text[at] != '\\') {
      add(&b, text + at, 1);
      continue;
    }
    switch (text[++at]) {
      case 'n': add(&b, "\n", 1); break;
      case 't': add(&b, "\t", 1); break;
      case '"': case '\\': case '/': add(&b, text + at, 1); break;
      default: fail("escape desconhecido");
    }
  }
  fail("texto sem fim");
}

static value *make(char kind, double number, char *content) {
  value *v = take(sizeof *v);
  *v = (value){kind, number, content, 0, NULL, NULL};
  return v;
}

static void append(value *to, char *name, value *item) {
  if ((to->count & (to->count + 1)) == 0) {
    to->names = grow(to->names, (to->count + 1) * 2 * sizeof *to->names);
    to->items = grow(to->items, (to->count + 1) * 2 * sizeof *to->items);
  }
  to->names[to->count] = name;
  to->items[to->count++] = item;
}

static value *read_value(void) {
  if (accept("{")) {
    value *result = make('o', 0, NULL);
    if (accept("}")) return result;
    do {
      if (!accept("\"")) fail("faltou o nome");
      char *name = read_text();
      if (!accept(":")) fail("faltou ':'");
      append(result, name, read_value());
    } while (accept(","));
    if (!accept("}")) fail("faltou '}'");
    return result;
  }
  if (accept("[")) {
    value *result = make('a', 0, NULL);
    if (accept("]")) return result;
    do append(result, NULL, read_value());
    while (accept(","));
    if (!accept("]")) fail("faltou ']'");
    return result;
  }
  if (accept("\"")) return make('s', 0, read_text());
  if (accept("true")) return make('b', 1, NULL);
  if (accept("false")) return make('b', 0, NULL);
  if (accept("null")) return make('z', 0, NULL);
  char *end;
  const char *start = text + at;
  if (*start != '-' && (*start < '0' || *start > '9')) fail("valor inválido");
  double number = strtod(start, &end);
  if (end == start) fail("valor inválido");
  at += end - start;
  return make('n', number, NULL);
}

static void quote(buffer *b, const char *content) {
  add(b, "\"", 1);
  for (; *content; content++) {
    switch (*content) {
      case '\\': add(b, "\\\\", 2); break;
      case '"': add(b, "\\\"", 2); break;
      case '\n': add(b, "\\n", 2); break;
      case '\t': add(b, "\\t", 2); break;
      default: add(b, content, 1);
    }
  }
  add(b, "\"", 1);
}

static void show(buffer *b, const value *v) {
  switch (v->kind) {
    case 'z': add(b, "null", 4); break;
    case 'b': add(b, v->number ? "true" : "false", v->number ? 4 : 5); break;
    case 's': quote(b, v->text); break;
    case 'n': { // without an exponent: enough for the values here
      char digits[40];
      for (int n = 1; n <= 17; n++) {
        sprintf(digits, "%.*g", n, v->number);
        if (strtod(digits, NULL) == v->number) break;
      }
      if (strchr(digits, 'e')) sprintf(digits, "%.0f", v->number);
      add(b, digits, strlen(digits));
      break;
    }
    default:
      add(b, v->kind == 'o' ? "{" : "[", 1);
      for (size_t i = 0; i < v->count; i++) {
        if (i) add(b, ",", 1);
        if (v->kind == 'o') {
          quote(b, v->names[i]);
          add(b, ":", 1);
        }
        show(b, v->items[i]);
      }
      add(b, v->kind == 'o' ? "}" : "]", 1);
  }
}

static char *sample(void) {
  buffer b = {0};
  char line[200];
  uint64_t seed = 1;
  add(&b, "{ \"itens\": [\n", 13);
  for (int i = 0; i < 60000; i++) {
    seed = seed * 48271 % 2147483647;
    int cents = (int)(seed % 100000);
    int size = sprintf(line, "%s  { \"id\": %d, \"nome\": \"item \\\"%d\\\"\", \"preço\": %d.%02d, \"marcas\": [true, null, \"é\"] }", i ? ",\n" : "", i, (int)(seed % 1000), cents / 100, cents % 100);
    add(&b, line, size);
  }
  add(&b, "\n] }", 4);
  return b.data;
}

int main(void) {
  ref_init();
  char *input = read_all();
  text = *input ? input : sample();
  value *root = read_value();
  skip();
  if (text[at]) fail("sobrou texto");
  buffer all = {0}, one = {0};
  show(&all, root);
  if (*input) {
    puts(all.data);
    return 0;
  }
  value *items = root->items[0];
  double sum = 0;
  for (size_t i = 0; i < items->count; i++) sum += items->items[i]->items[2]->number;
  printf("%d itens, soma %.2f\n", (int)items->count, sum);
  show(&one, items->items[7]);
  puts(one.data);
  printf("%d bytes\n", (int)all.size);
  return 0;
}
