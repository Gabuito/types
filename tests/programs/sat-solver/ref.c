#include "../../support/text.h"

typedef struct {
  uint32_t count;
  uint32_t literals[];
} clause;

typedef struct {
  clause **items;
  size_t count, room;
} clauses;

typedef struct {
  size_t variables;
  clauses all;
} formula;

enum { UNKNOWN, TRUE, FALSE };
static const uint32_t OUT = UINT32_MAX;

typedef struct {
  size_t variables, trail_size, start_count, heap_size, next;
  clauses *watches;
  uint8_t *values, *phases, *seen;
  uint32_t *levels, *trail, *starts, *heap, *places, *learned;
  clause **reasons;
  double *activity, step;
  uint64_t conflicts;
} solver;

static void push(clauses *to, clause *item) {
  if (to->count == to->room) to->items = grow(to->items, (to->room = to->room ? to->room * 2 : 4) * sizeof *to->items);
  to->items[to->count++] = item;
}

static clause *new_clause(const uint32_t *literals, uint32_t count) {
  clause *made = take(sizeof *made + count * sizeof *literals);
  made->count = count;
  if (count) memcpy(made->literals, literals, count * sizeof *literals);
  return made;
}

static void *zeroed(size_t count, size_t size) {
  void *memory = calloc(count ? count : 1, size);
  if (!memory) exit(105);
  return memory;
}

static solver new_solver(size_t n) {
  solver s = {.variables = n, .heap_size = n, .step = 1};
  s.watches = zeroed(n * 2, sizeof *s.watches);
  s.values = zeroed(n * 2, 1);
  s.phases = zeroed(n, 1);
  s.seen = zeroed(n, 1);
  s.levels = zeroed(n, sizeof(uint32_t));
  s.trail = zeroed(n, sizeof(uint32_t));
  s.starts = zeroed(n + 1, sizeof(uint32_t));
  s.heap = zeroed(n, sizeof(uint32_t));
  s.places = zeroed(n, sizeof(uint32_t));
  s.learned = zeroed(n + 1, sizeof(uint32_t));
  s.reasons = zeroed(n, sizeof *s.reasons);
  s.activity = zeroed(n, sizeof(double));
  for (size_t i = 0; i < n; i++) s.heap[i] = s.places[i] = (uint32_t)i;
  return s;
}

static void set(solver *s, size_t place, uint32_t variable) {
  s->heap[place] = variable;
  s->places[variable] = (uint32_t)place;
}

static void rise(solver *s, size_t place) {
  uint32_t variable = s->heap[place];
  while (place > 0 && s->activity[s->heap[(place - 1) / 2]] < s->activity[variable]) {
    set(s, place, s->heap[(place - 1) / 2]);
    place = (place - 1) / 2;
  }
  set(s, place, variable);
}

static uint32_t take_best(solver *s) {
  if (!s->heap_size) return OUT;
  uint32_t last = s->heap[--s->heap_size], best = s->heap_size ? s->heap[0] : last;
  s->places[best] = OUT;
  if (!s->heap_size) return best;
  size_t place = 0, child;
  while ((child = place * 2 + 1) < s->heap_size) {
    if (child + 1 < s->heap_size && s->activity[s->heap[child + 1]] > s->activity[s->heap[child]]) child++;
    if (s->activity[s->heap[child]] <= s->activity[last]) break;
    set(s, place, s->heap[child]);
    place = child;
  }
  set(s, place, last);
  return best;
}

static void bump(solver *s, uint32_t variable) {
  s->activity[variable] += s->step;
  if (s->activity[variable] > 1e100) {
    for (size_t i = 0; i < s->variables; i++) s->activity[i] *= 1e-100;
    s->step *= 1e-100;
  }
  if (s->places[variable] != OUT) rise(s, s->places[variable]);
}

static void assign(solver *s, uint32_t literal, clause *reason) {
  uint32_t variable = literal / 2;
  s->values[literal] = TRUE;
  s->values[literal ^ 1] = FALSE;
  s->levels[variable] = (uint32_t)s->start_count;
  s->reasons[variable] = reason;
  s->phases[variable] = !(literal & 1);
  s->trail[s->trail_size++] = literal;
}

static void undo(solver *s, size_t level) {
  if (s->start_count <= level) return;
  size_t start = s->starts[level];
  while (s->trail_size > start) {
    uint32_t literal = s->trail[--s->trail_size], variable = literal / 2;
    s->values[literal] = s->values[literal ^ 1] = UNKNOWN;
    if (s->places[variable] == OUT) {
      s->heap[s->heap_size] = variable;
      rise(s, s->heap_size++);
    }
  }
  s->start_count = level;
  s->next = start;
}

static clause *propagate(solver *s) {
  while (s->next < s->trail_size) {
    uint32_t lost = s->trail[s->next++] ^ 1;
    clauses *watching = &s->watches[lost];
    size_t kept = 0;
    for (size_t i = 0; i < watching->count; i++) {
      clause *c = watching->items[i];
      uint32_t *literals = c->literals;
      if (literals[0] == lost) {
        literals[0] = literals[1];
        literals[1] = lost;
      }
      uint32_t other = literals[0], at = 2;
      if (s->values[other] != TRUE) {
        while (at < c->count && s->values[literals[at]] == FALSE) at++;
        if (at < c->count) {
          literals[1] = literals[at];
          literals[at] = lost;
          push(&s->watches[literals[1]], c);
          continue;
        }
      }
      watching->items[kept++] = c;
      if (s->values[other] == FALSE) {
        while (++i < watching->count) watching->items[kept++] = watching->items[i];
        watching->count = kept;
        return c;
      }
      if (s->values[other] == UNKNOWN) assign(s, other, c);
    }
    watching->count = kept;
  }
  return NULL;
}

static uint32_t learn(solver *s, const clause *reason) {
  memset(s->seen, 0, s->variables);
  uint32_t count = 1, literal = OUT, open = 0;
  size_t at = s->trail_size;
  while (literal == OUT || open > 0) {
    for (uint32_t i = 0; reason && i < reason->count; i++) {
      uint32_t other = reason->literals[i], variable = other / 2;
      if (other == literal || s->seen[variable] || !s->levels[variable]) continue;
      s->seen[variable] = 1;
      bump(s, variable);
      if (s->levels[variable] == s->start_count) open++;
      else s->learned[count++] = other;
    }
    at--;
    while (!s->seen[s->trail[at] / 2]) at--;
    literal = s->trail[at];
    reason = s->reasons[literal / 2];
    open--;
  }
  s->learned[0] = literal ^ 1;
  return count;
}

static clause *add(solver *s, const uint32_t *literals, uint32_t count) {
  clause *made = new_clause(literals, count);
  if (count > 1) {
    push(&s->watches[literals[0]], made);
    push(&s->watches[literals[1]], made);
  }
  return made;
}

static void recover(solver *s, uint32_t count) {
  uint32_t level = 0, *learned = s->learned;
  for (uint32_t i = 1; i < count; i++) {
    if (s->levels[learned[i] / 2] <= level) continue;
    level = s->levels[learned[i] / 2];
    uint32_t other = learned[1];
    learned[1] = learned[i];
    learned[i] = other;
  }
  undo(s, level);
  assign(s, learned[0], add(s, learned, count));
}

static int solve(solver *s, const formula *f) {
  for (size_t i = 0; i < f->all.count; i++) {
    const clause *c = f->all.items[i];
    uint32_t *literals = take(c->count * sizeof *literals), count = 0;
    for (uint32_t j = 0; j < c->count; j++) {
      uint32_t k = 0;
      while (k < count && literals[k] != c->literals[j]) k++;
      if (k == count) literals[count++] = c->literals[j];
    }
    if (count == 0 || (count == 1 && s->values[literals[0]] == FALSE)) return 0;
    if (count > 1) add(s, literals, count);
    else if (s->values[literals[0]] == UNKNOWN) assign(s, literals[0], NULL);
    free(literals);
  }
  uint64_t limit = 100, since = 0;
  while (1) {
    clause *conflict = propagate(s);
    if (conflict) {
      if (!s->start_count) return 0;
      s->conflicts++;
      since++;
      recover(s, learn(s, conflict));
      s->step /= 0.95;
      continue;
    }
    if (since >= limit) {
      since = 0;
      limit += limit / 10;
      undo(s, 0);
    }
    uint32_t variable = take_best(s);
    while (variable != OUT && s->values[variable * 2] != UNKNOWN) variable = take_best(s);
    if (variable == OUT) return 1;
    s->starts[s->start_count++] = (uint32_t)s->trail_size;
    assign(s, s->phases[variable] ? variable * 2 : variable * 2 + 1, NULL);
  }
}

static int is_true(const formula *f, const uint8_t *values) {
  for (size_t i = 0; i < f->all.count; i++) {
    const clause *c = f->all.items[i];
    uint32_t j = 0;
    while (j < c->count && values[c->literals[j] / 2] != !(c->literals[j] & 1)) j++;
    if (j == c->count) return 0;
  }
  return 1;
}

static _Noreturn void bad(size_t line, const char *word, const char *reason) {
  printf("linha %zu: %s%s\n", line, word, reason);
  exit(1);
}

static formula read_formula(char *text) {
  formula f = {0};
  int known = 0;
  size_t line = 0, used = 0, room = 16;
  uint32_t *open = take(room * sizeof *open);
  for (char *end; text; text = end) {
    line++;
    end = strchr(text, '\n');
    if (end) *end++ = 0;
    char *word = strtok(text, " ");
    if (!word || strcmp(word, "c") == 0) continue;
    if (strcmp(word, "p") == 0) {
      char *kind = strtok(NULL, " "), *count = strtok(NULL, " "), *rest = strtok(NULL, " ");
      if (!rest || strtok(NULL, " ") || strcmp(kind, "cnf") || count[strspn(count, "0123456789")] || strlen(count) > 9 || atol(count) > 100000)
        bad(line, "", "cabeçalho inválido");
      f.variables = (size_t)atol(count);
      known = 1;
      continue;
    }
    if (!known) bad(line, "", "falta o cabeçalho");
    for (; word; word = strtok(NULL, " ")) {
      const char *digits = word + (*word == '-');
      if (!*digits || digits[strspn(digits, "0123456789")] || strlen(digits) > 9 || (size_t)atol(digits) > f.variables)
        bad(line, word, " não é uma variável");
      uint32_t value = (uint32_t)atol(digits);
      if (value) {
        if (used == room) open = grow(open, (room *= 2) * sizeof *open);
        open[used++] = value * 2 - (*word == '-' ? 1 : 2);
      } else {
        push(&f.all, new_clause(open, (uint32_t)used));
        used = 0;
      }
    }
  }
  if (!known) bad(line, "", "falta o cabeçalho");
  if (used) bad(line, "", "falta o 0 no fim");
  return f;
}

static formula random_formula(size_t variables, uint64_t state) {
  formula f = {variables, {0}};
  while (f.all.count < variables * 426 / 100) {
    uint32_t literals[3], count = 0;
    while (count < 3) {
      state = state * 48271 % 2147483647;
      uint32_t literal = (uint32_t)(state / 7 % (variables * 2)), i = 0;
      while (i < count && literals[i] / 2 != literal / 2) i++;
      if (i == count) literals[count++] = literal;
    }
    push(&f.all, new_clause(literals, 3));
  }
  return f;
}

static formula pigeons(uint32_t holes) {
  formula f = {(holes + 1) * holes, {0}};
  for (uint32_t pigeon = 0; pigeon <= holes; pigeon++) {
    uint32_t some[16];
    for (uint32_t hole = 0; hole < holes; hole++) {
      some[hole] = (pigeon * holes + hole) * 2;
      for (uint32_t other = 0; other < pigeon; other++)
        push(&f.all, new_clause((uint32_t[]){(pigeon * holes + hole) * 2 + 1, (other * holes + hole) * 2 + 1}, 2));
    }
    push(&f.all, new_clause(some, holes));
  }
  return f;
}

static void show(formula f, int listed) {
  solver s = new_solver(f.variables);
  if (!solve(&s, &f)) {
    printf("sem solução, %" PRIu64 " conflitos\n", s.conflicts);
    return;
  }
  printf("com solução, %" PRIu64 " conflitos, %s\n", s.conflicts, is_true(&f, s.phases) ? "conferida" : "errada");
  if (!listed) return;
  for (size_t i = 0; i < f.variables; i++) printf("%s%s%zu", i ? " " : "", s.phases[i] ? "" : "-", i + 1);
  putchar('\n');
}

int main(void) {
  ref_init();
  char *text = read_all();
  if (*text) {
    show(read_formula(text), 1);
    return 0;
  }
  for (uint64_t seed = 1; seed <= 12; seed++) show(random_formula(170, seed), 0);
  show(pigeons(7), 0);
  return 0;
}
