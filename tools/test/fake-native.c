// Compilador falso nativo, para testar o caminho do Wine. Correto, exceto se o
// nome do arquivo contiver "crash". O "programa compilado" é uma cópia dele mesmo.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int copy(const char *from, const char *to) {
  FILE *in = fopen(from, "rb"), *out = fopen(to, "wb");
  if (!in || !out) return 2;
  int byte;
  while ((byte = fgetc(in)) != EOF) fputc(byte, out);
  fclose(in);
  return fclose(out) ? 2 : 0;
}

static int program(void) {
  const char *fail = getenv("TYPES_FAIL_ALLOC");
  fputs("alloc live=0 peak=8 count=1\n", stderr);
  if (fail && strcmp(fail, "1") == 0) return 3;
  fwrite("3\n", 1, 2, stdout);
  return 0;
}

#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif

int main(int argc, char **argv) {
#ifdef _WIN32
  _setmode(_fileno(stdout), _O_BINARY);
#endif
  if (strstr(argv[0], "crash")) __builtin_trap();
  if (argc == 1) return program();
  if (strcmp(argv[1], "--version") == 0) return puts("falso nativo") < 0;
  int bad = 0;
  for (int i = 2; i < argc; i++) bad |= strstr(argv[i], "bad.ty") != NULL;
  if (strcmp(argv[1], "run") == 0) return bad ? 103 : program();
  if (strcmp(argv[1], "build") == 0) return bad ? 1 : copy(argv[0], argv[4]);
  if (bad) puts("{\"code\":\"T0413\",\"at\":\"Z:\\\\bad.ty:2:1\",\"error\":\"double_free\"}");
  return bad;
}
