#include "../../support/text.h"

#define COLUMNS 3
#define WIDTH 24

typedef struct {
  const char *start;
  size_t bytes, width;
} piece;

static size_t characters(const char *text, size_t bytes) {
  size_t count = 0;
  for (size_t i = 0; i < bytes; i++) count += (text[i] & 0xc0) != 0x80;
  return count;
}

// Escreve em `out` e devolve o tamanho. As palavras de `text` ficam separadas por um espaço só.
static size_t layout(const char *text, char *out) {
  size_t size = strlen(text), count = 0;
  char *copy = take(size + 1), *to = copy;
  piece *lines = take((size + 1) * sizeof *lines);
  for (const char *word = text; *(word += strspn(word, " \n"));) {
    size_t bytes = strcspn(word, " \n"), width = characters(word, bytes);
    if (count && lines[count - 1].width + 1 + width <= WIDTH) {
      *to++ = ' ';
      lines[count - 1].bytes += bytes + 1;
      lines[count - 1].width += width + 1;
    } else {
      lines[count++] = (piece){to, bytes, width};
    }
    memcpy(to, word, bytes);
    to += bytes;
    word += bytes;
  }
  size_t height = (count + COLUMNS - 1) / COLUMNS;
  to = out;
  for (size_t y = 0; y < height; y++) {
    if (y) *to++ = '\n';
    for (size_t at = y; at < count; at += height) {
      if (at != y) to = put(to, " | ");
      memcpy(to, lines[at].start, lines[at].bytes);
      to += lines[at].bytes;
      if (at + height < count)
        for (size_t i = lines[at].width; i < WIDTH; i++) *to++ = ' ';
    }
  }
  *to = 0;
  free(copy);
  free(lines);
  return to - out;
}

static const char SAMPLE[] = "A máquina não erra: quem erra é o programa, e o programa é nosso. Por isso cada linha precisa dizer o que faz, sem esconder nada, e cada falha precisa ter nome, lugar e saída.";

int main(void) {
  ref_init();
  char *text = read_all();
  const char *source = *text ? text : SAMPLE;
  char *out = take(strlen(source) * 40 + 1000);
  layout(source, out);
  puts(out);
  if (*text) return 0;
  size_t size = 0;
  char line[sizeof SAMPLE + 20];
  for (int i = 0; i < 20000; i++) {
    sprintf(line, "%d %s", i, SAMPLE);
    size += layout(line, out);
  }
  printf("%d\n", (int)size);
  return 0;
}
