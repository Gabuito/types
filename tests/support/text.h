// Text and memory for the C reference versions.
#pragma once
#include <string.h>

#include "ref.h"

static inline void *take(size_t size) {
  void *memory = malloc(size ? size : 1);
  if (!memory) exit(105);
  return memory;
}

static inline void *grow(void *memory, size_t size) {
  memory = realloc(memory, size);
  if (!memory) exit(105);
  return memory;
}

// Copies a string and returns where it ends.
static inline char *put(char *to, const char *text) {
  while (*text) *to++ = *text++;
  return to;
}

// The whole input, with a zero at the end.
static inline char *read_all(void) {
  size_t size = 0, room = 65536;
  char *text = take(room);
  for (size_t n; (n = fread(text + size, 1, room - size - 1, stdin)) > 0;) {
    size += n;
    if (room - size < 2) text = grow(text, room *= 2);
  }
  text[size] = 0;
  return text;
}
