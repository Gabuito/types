#include "../../support/text.h"

typedef enum { NONE, LEFT, RIGHT, NEVER } side;

typedef struct {
  uint32_t *items;
  uint32_t count, room;
} list;

typedef struct {
  uint32_t left;
  list right;
} production;

typedef struct {
  char *name;
  uint32_t level;
  side side;
  int nullable;
  list productions; // none if it is a terminal
  uint32_t *first;
} symbol;

typedef struct {
  symbol *symbols;
  production *productions;
  uint32_t count, production_count, words; // of 32 bits in each set
} grammar;

typedef struct {
  uint32_t production, dot, *ahead;
} item;

typedef struct {
  item *kernel;
  uint32_t count;
  int32_t *moves; // by symbol, or -1
  int waiting;
} state;

typedef enum { ERROR, SHIFT, REDUCE, ACCEPT, REFUSE } kind;

typedef struct {
  kind kind;
  uint32_t to; // state or production
} action;

typedef struct {
  state *states;
  uint32_t count, conflicts;
  action *actions; // count * symbols
} table;

typedef struct tree {
  uint32_t symbol, count, nodes, depth;
  struct tree **children;
} tree;

static void push(list *to, uint32_t item) {
  if (to->count == to->room) to->items = grow(to->items, (to->room = to->room ? to->room * 2 : 8) * sizeof *to->items);
  to->items[to->count++] = item;
}

static void *zeroed(size_t count, size_t size) {
  void *memory = calloc(count ? count : 1, size);
  if (!memory) exit(105);
  return memory;
}

static int unite(uint32_t *set, const uint32_t *more, uint32_t words) {
  uint32_t changed = 0;
  for (uint32_t i = 0; i < words; i++) {
    changed |= more[i] & ~set[i];
    set[i] |= more[i];
  }
  return changed != 0;
}

static uint32_t place_of(grammar *g, char *name) {
  for (uint32_t i = 0; i < g->count; i++)
    if (strcmp(g->symbols[i].name, name) == 0) return i;
  g->symbols = grow(g->symbols, (g->count + 1) * sizeof *g->symbols);
  g->symbols[g->count] = (symbol){.name = name};
  return g->count++;
}

static void add_production(grammar *g, uint32_t left, list right) {
  g->productions = grow(g->productions, (g->production_count + 1) * sizeof *g->productions);
  push(&g->symbols[left].productions, g->production_count);
  g->productions[g->production_count++] = (production){left, right};
}

static _Noreturn void bad(size_t line, const char *reason, const char *word) {
  printf("linha %zu: %s%s\n", line, reason, word);
  exit(1);
}

static int is_terminal(const grammar *g, uint32_t s) { return !g->symbols[s].productions.count; }

static int can_vanish(const grammar *g, const list *right, uint32_t from) {
  for (; from < right->count; from++)
    if (!g->symbols[right->items[from]].nullable) return 0;
  return 1;
}

static int add_first(uint32_t *set, const grammar *g, const list *right, uint32_t from) {
  int changed = 0;
  for (; from < right->count; from++) {
    const symbol *s = &g->symbols[right->items[from]];
    changed |= unite(set, s->first, g->words);
    if (!s->nullable) break;
  }
  return changed;
}

static void find_first(grammar *g) {
  g->words = g->count / 32 + 1;
  for (uint32_t i = 0; i < g->count; i++) {
    g->symbols[i].first = zeroed(g->words, sizeof(uint32_t));
    if (is_terminal(g, i)) g->symbols[i].first[i / 32] |= 1u << i % 32;
  }
  for (int changed = 1; changed;) {
    changed = 0;
    for (uint32_t i = 0; i < g->production_count; i++) {
      const production *p = &g->productions[i];
      symbol *left = &g->symbols[p->left];
      changed |= add_first(left->first, g, &p->right, 0);
      if (!left->nullable && can_vanish(g, &p->right, 0)) changed = left->nullable = 1;
    }
  }
}

// Keeps pieces of the lines, which it splits.
static grammar read_grammar(char **lines, size_t count, size_t first_line) {
  grammar g = {0};
  place_of(&g, "$");
  uint32_t start = place_of(&g, "$início"), level = 0;
  for (size_t i = 0; i < count; i++) {
    size_t line = first_line + i, used = 0;
    char **words = take((strlen(lines[i]) + 1) * sizeof *words);
    if (lines[i][strspn(lines[i], " ")] == '>' && strchr(" ", lines[i][strspn(lines[i], " ") + 1])) continue;
    for (char *word = strtok(lines[i], " "); word; word = strtok(NULL, " ")) words[used++] = word;
    if (!used) continue;
    for (size_t j = 0; j < used; j++)
      if (*words[j] == '$') bad(line, "um nome não pode começar com $", "");
    if (*words[0] == '%') {
      side s = !strcmp(words[0], "%left") ? LEFT : !strcmp(words[0], "%right") ? RIGHT : !strcmp(words[0], "%nonassoc") ? NEVER : NONE;
      if (!s) bad(line, "não conheço ", words[0]);
      level++;
      for (size_t j = 1; j < used; j++) {
        uint32_t place = place_of(&g, words[j]);
        g.symbols[place].level = level;
        g.symbols[place].side = s;
      }
      continue;
    }
    if (used < 2 || strcmp(words[1], "->")) bad(line, "falta ->", "");
    uint32_t left = place_of(&g, words[0]);
    list right = {0};
    if (!g.production_count) {
      push(&right, left);
      add_production(&g, start, right);
      right = (list){0};
    }
    for (size_t j = 2; j <= used; j++) {
      if (j == used || !strcmp(words[j], "|")) {
        add_production(&g, left, right);
        right = (list){0};
      } else {
        push(&right, place_of(&g, words[j]));
      }
    }
    free(words);
  }
  if (!g.production_count) bad(first_line, "não há regras", "");
  find_first(&g);
  return g;
}

typedef struct {
  uint32_t **ahead; // of each symbol that can start here
  list found, pending;
} closure;

static void expect(closure *c, const grammar *g, const list *right, uint32_t dot, const uint32_t *ahead) {
  if (dot >= right->count || is_terminal(g, right->items[dot])) return;
  uint32_t s = right->items[dot];
  int changed = !c->ahead[s];
  if (changed) {
    c->ahead[s] = zeroed(g->words, sizeof(uint32_t));
    push(&c->found, s);
  }
  changed |= add_first(c->ahead[s], g, right, dot + 1);
  if (can_vanish(g, right, dot + 1)) changed |= unite(c->ahead[s], ahead, g->words);
  if (changed) push(&c->pending, s);
}

static void close_over(closure *c, const grammar *g, const state *s) {
  for (uint32_t i = 0; i < c->found.count; i++) {
    free(c->ahead[c->found.items[i]]);
    c->ahead[c->found.items[i]] = NULL;
  }
  c->found.count = 0;
  for (uint32_t i = 0; i < s->count; i++) expect(c, g, &g->productions[s->kernel[i].production].right, s->kernel[i].dot, s->kernel[i].ahead);
  while (c->pending.count) {
    uint32_t symbol = c->pending.items[--c->pending.count];
    const list *all = &g->symbols[symbol].productions;
    for (uint32_t i = 0; i < all->count; i++) expect(c, g, &g->productions[all->items[i]].right, 0, c->ahead[symbol]);
  }
}

typedef struct {
  uint32_t symbol;
  item item;
} target;

static int by_symbol(const void *a, const void *b) {
  const target *x = a, *y = b;
  if (x->symbol != y->symbol) return x->symbol < y->symbol ? -1 : 1;
  if (x->item.production != y->item.production) return x->item.production < y->item.production ? -1 : 1;
  return x->item.dot < y->item.dot ? -1 : x->item.dot > y->item.dot;
}

static uint32_t add_state(table *t, const grammar *g, const target *items, uint32_t count) {
  t->states = grow(t->states, (t->count + 1) * sizeof *t->states);
  state *s = &t->states[t->count];
  *s = (state){take(count * sizeof(item)), count, take(g->count * sizeof(int32_t)), 1};
  memset(s->moves, 0xff, g->count * sizeof(int32_t));
  for (uint32_t i = 0; i < count; i++) s->kernel[i] = (item){items[i].item.production, items[i].item.dot, zeroed(g->words, sizeof(uint32_t))};
  return t->count++;
}

static int same(const state *s, const target *items, uint32_t count) {
  if (s->count != count) return 0;
  for (uint32_t i = 0; i < count; i++)
    if (s->kernel[i].production != items[i].item.production || s->kernel[i].dot != items[i].item.dot) return 0;
  return 1;
}

static void build_states(table *t, const grammar *g, closure *c) {
  target first = {0, {0, 0, NULL}};
  add_state(t, g, &first, 1);
  t->states[0].kernel[0].ahead[0] = 1;
  target *targets = take((g->production_count * 2 + 64) * sizeof *targets);
  list queue = {0};
  push(&queue, 0);
  for (uint32_t next = 0; next < queue.count; next++) {
    uint32_t from = queue.items[next], count = 0;
    state *s = &t->states[from];
    s->waiting = 0;
    close_over(c, g, s);
    for (uint32_t i = 0; i < s->count; i++) {
      const item *k = &s->kernel[i];
      const list *right = &g->productions[k->production].right;
      if (k->dot < right->count) targets[count++] = (target){right->items[k->dot], {k->production, k->dot + 1, k->ahead}};
    }
    for (uint32_t i = 0; i < c->found.count; i++) {
      const list *all = &g->symbols[c->found.items[i]].productions;
      for (uint32_t j = 0; j < all->count; j++) {
        const list *right = &g->productions[all->items[j]].right;
        if (right->count) targets[count++] = (target){right->items[0], {all->items[j], 1, c->ahead[c->found.items[i]]}};
      }
    }
    qsort(targets, count, sizeof *targets, by_symbol);
    for (uint32_t i = 0, end; i < count; i = end) {
      uint32_t symbol = targets[i].symbol;
      for (end = i; end < count && targets[end].symbol == symbol; end++) {}
      int32_t to = t->states[from].moves[symbol];
      if (to < 0) {
        to = 0;
        while ((uint32_t)to < t->count && !same(&t->states[to], targets + i, end - i)) to++;
        if ((uint32_t)to == t->count) {
          add_state(t, g, targets + i, end - i);
          push(&queue, (uint32_t)to);
        }
        t->states[from].moves[symbol] = to;
      }
      state *other = &t->states[to];
      int changed = 0;
      for (uint32_t j = 0; j < other->count; j++) changed |= unite(other->kernel[j].ahead, targets[i + j].item.ahead, g->words);
      if (changed && !other->waiting) {
        other->waiting = 1;
        push(&queue, (uint32_t)to);
      }
    }
  }
  free(targets);
}

static void describe(const grammar *g, action a) {
  if (a.kind != REDUCE) {
    printf("%s", a.kind == SHIFT ? "empilhar" : a.kind == ACCEPT ? "aceitar" : "recusar");
    return;
  }
  const production *p = &g->productions[a.to];
  printf("reduzir %s ->", g->symbols[p->left].name);
  for (uint32_t i = 0; i < p->right.count; i++) printf(" %s", g->symbols[p->right.items[i]].name);
}

// ERROR if the precedence does not decide
static action choose(const grammar *g, action current, uint32_t token, action reduce, uint32_t production) {
  if (current.kind == ERROR) return reduce;
  if (current.kind != SHIFT) return (action){0};
  const list *right = &g->productions[production].right;
  uint32_t i = right->count;
  while (i > 0 && !is_terminal(g, right->items[i - 1])) i--;
  const symbol *mine = i ? &g->symbols[right->items[i - 1]] : NULL, *other = &g->symbols[token];
  if (!mine || !mine->level || !other->level) return (action){0};
  if (mine->level != other->level) return mine->level > other->level ? reduce : current;
  return other->side == LEFT ? reduce : other->side == RIGHT ? current : (action){REFUSE, 0};
}

static int by_production(const void *a, const void *b) {
  const item *x = a, *y = b;
  return x->production < y->production ? -1 : x->production > y->production;
}

// With shown, writes the conflicts: how many there are is only known after building the whole table.
static void build_actions(table *t, const grammar *g, closure *c, int shown) {
  item *complete = take((g->production_count + 64) * sizeof *complete);
  t->conflicts = 0;
  for (uint32_t s = 0; s < t->count; s++) {
    const state *from = &t->states[s];
    action *row = &t->actions[(size_t)s * g->count];
    uint32_t count = 0;
    close_over(c, g, from);
    for (uint32_t i = 0; i < g->count; i++) row[i] = is_terminal(g, i) && from->moves[i] >= 0 ? (action){SHIFT, (uint32_t)from->moves[i]} : (action){0};
    for (uint32_t i = 0; i < from->count; i++)
      if (from->kernel[i].dot == g->productions[from->kernel[i].production].right.count) complete[count++] = from->kernel[i];
    for (uint32_t i = 0; i < c->found.count; i++) {
      const list *all = &g->symbols[c->found.items[i]].productions;
      for (uint32_t j = 0; j < all->count; j++)
        if (!g->productions[all->items[j]].right.count) complete[count++] = (item){all->items[j], 0, c->ahead[c->found.items[i]]};
    }
    qsort(complete, count, sizeof *complete, by_production);
    for (uint32_t i = 0; i < count; i++) {
      action reduce = complete[i].production ? (action){REDUCE, complete[i].production} : (action){ACCEPT, 0};
      for (uint32_t token = 0; token < g->count; token++) {
        if (!(complete[i].ahead[token / 32] >> token % 32 & 1)) continue;
        action chosen = choose(g, row[token], token, reduce, complete[i].production);
        if (chosen.kind != ERROR) {
          row[token] = chosen;
          continue;
        }
        t->conflicts++;
        if (!shown) continue;
        printf("estado %" PRIu32 " com %s: ", s, g->symbols[token].name);
        describe(g, row[token]);
        printf(" ou ");
        describe(g, reduce);
        putchar('\n');
      }
    }
  }
  free(complete);
}

static table build_table(const grammar *g, closure *c) {
  table t = {0};
  *c = (closure){.ahead = zeroed(g->count, sizeof *c->ahead)};
  build_states(&t, g, c);
  t.actions = take((size_t)t.count * g->count * sizeof *t.actions);
  build_actions(&t, g, c, 0);
  return t;
}

static tree *branch(uint32_t symbol, tree **children, uint32_t count) {
  tree *made = take(sizeof *made);
  *made = (tree){symbol, count, 1, 1, count ? take(count * sizeof *children) : NULL};
  for (uint32_t i = 0; i < count; i++) {
    made->children[i] = children[i];
    made->nodes += children[i]->nodes;
    if (children[i]->depth >= made->depth) made->depth = children[i]->depth + 1;
  }
  return made;
}

// Returns the tree, or NULL and where it stopped.
static tree *parse(const grammar *g, const table *t, const list *tokens, uint32_t *at, uint32_t *stopped) {
  uint32_t depth = 0, room = 64, *states = take(room * sizeof *states);
  tree **trees = take(room * sizeof *trees);
  states[0] = 0;
  *at = 0;
  while (1) {
    if (depth + 2 > room) {
      states = grow(states, (room *= 2) * sizeof *states);
      trees = grow(trees, room * sizeof *trees);
    }
    uint32_t token = *at < tokens->count ? tokens->items[*at] : 0;
    action a = t->actions[(size_t)states[depth] * g->count + token];
    if (a.kind == SHIFT) {
      trees[depth++] = branch(token, NULL, 0);
      states[depth] = a.to;
      ++*at;
    } else if (a.kind == REDUCE) {
      const production *p = &g->productions[a.to];
      depth -= p->right.count;
      trees[depth] = branch(p->left, trees + depth, p->right.count);
      states[depth + 1] = (uint32_t)t->states[states[depth]].moves[p->left];
      depth++;
    } else {
      tree *made = a.kind == ACCEPT ? trees[0] : NULL;
      *stopped = states[depth];
      free(states);
      free(trees);
      return made;
    }
  }
}

static void outline(const grammar *g, const tree *t) {
  int leaf = is_terminal(g, t->symbol);
  printf(leaf ? "%s" : "(%s", g->symbols[t->symbol].name);
  for (uint32_t i = 0; i < t->count; i++) {
    putchar(' ');
    outline(g, t->children[i]);
  }
  if (!leaf) putchar(')');
}

static uint32_t known(const grammar *g, const char *word) {
  uint32_t i = 2;
  while (i < g->count && strcmp(g->symbols[i].name, word)) i++;
  return i;
}

static void answer(const grammar *g, const table *t, char *text) {
  list tokens = {0};
  uint32_t at, stopped;
  for (char *word = strtok(text, " "); word; word = strtok(NULL, " ")) {
    uint32_t s = known(g, word);
    if (s == g->count || !is_terminal(g, s)) {
      printf("não: %s não é um terminal\n", word);
      return;
    }
    push(&tokens, s);
  }
  const tree *made = parse(g, t, &tokens, &at, &stopped);
  if (made) {
    printf("sim: ");
    outline(g, made);
  } else {
    printf("não: %" PRIu32 ", %s; esperava ", at + 1, at < tokens.count ? g->symbols[tokens.items[at]].name : "$");
    const action *row = &t->actions[(size_t)stopped * g->count];
    int some = 0;
    for (uint32_t i = 0; i < g->count; i++)
      if (row[i].kind != ERROR && row[i].kind != REFUSE) printf(some++ ? " %s" : "%s", g->symbols[i].name);
  }
  putchar('\n');
}

static void report(char **lines, size_t count, size_t first_line) {
  grammar g = read_grammar(lines, count, first_line);
  closure c;
  table t = build_table(&g, &c);
  printf("%" PRIu32 " estados, %" PRIu32 " conflitos\n", t.count, t.conflicts);
  if (t.conflicts) build_actions(&t, &g, &c, 1);
  for (size_t i = 0; i < count; i++) {
    char *line = lines[i] + strspn(lines[i], " ");
    if (*line != '>' || (line[1] && line[1] != ' ')) continue;
    if (t.conflicts) puts("ambígua");
    else answer(&g, &t, line + 1);
  }
}

static char *text_of(const char *format, unsigned a, unsigned b, unsigned c) {
  char *made = take(128);
  snprintf(made, 128, format, a, b, c);
  return made;
}

static void measure(void) {
  for (unsigned levels = 8; levels <= 48; levels += 8) {
    char *lines[128];
    size_t count = 0;
    lines[count++] = text_of("programa -> comandos", 0, 0, 0);
    lines[count++] = text_of("comandos -> comandos comando |", 0, 0, 0);
    lines[count++] = text_of("comando -> id = e0 ; | { comandos } | se ( e0 ) comando senão comando", 0, 0, 0);
    for (unsigned i = 0; i < levels; i++) {
      lines[count] = take(128);
      snprintf(lines[count++], 128, "comando -> faz%u e%u fim%u | lista%u ( args ) ;", i, i, i, i);
      lines[count] = take(128);
      snprintf(lines[count++], 128, "e%u -> e%u op%u e%u | e%u", i, i, i, i + 1, i + 1);
    }
    lines[count++] = text_of("e%u -> ( e0 ) | id | num | id ( args )", levels, 0, 0);
    lines[count++] = text_of("args -> | lista", 0, 0, 0);
    lines[count++] = text_of("lista -> lista , e0 | e0", 0, 0, 0);
    grammar g = read_grammar(lines, count, 1);
    closure c;
    table t = build_table(&g, &c);
    list tokens = {0};
    for (unsigned i = 0; i < 4000; i++) {
      unsigned level = i * 7 % levels;
      const char *format = i % 3 == 0 ? "id = id op%u num ;" : i % 3 == 1 ? "faz%u ( id op0 num ) fim%u" : "lista%u ( id , id ( num ) ) ;";
      char *text = text_of(format, level, level, level);
      for (char *word = strtok(text, " "); word; word = strtok(NULL, " ")) push(&tokens, known(&g, word));
      free(text);
    }
    size_t entries = 0;
    for (size_t i = 0; i < (size_t)t.count * g.count; i++) entries += t.actions[i].kind != ERROR;
    uint32_t at, stopped;
    const tree *made = parse(&g, &t, &tokens, &at, &stopped);
    printf("%" PRIu32 " estados, %zu ações, %" PRIu32 " conflitos\n", t.count, entries, t.conflicts);
    if (made) printf("%" PRIu32 " palavras, %" PRIu32 " nós, altura %" PRIu32 "\n", tokens.count, made->nodes, made->depth);
    else printf("recusada em %" PRIu32 "\n", at);
  }
}

int main(void) {
  ref_init();
  char *text = read_all();
  if (!*text) {
    measure();
    return 0;
  }
  size_t length = strlen(text), count = 0, first_line = 1;
  while (length && text[length - 1] == '\n') text[--length] = 0;
  char **lines = take((length + 2) * sizeof *lines);
  for (char *end; text; text = end) {
    end = strchr(text, '\n');
    if (end) *end++ = 0;
    if (strcmp(text, "---")) {
      lines[count++] = text;
      continue;
    }
    report(lines, count, first_line);
    first_line += count + 1;
    lines = take((length + 2) * sizeof *lines);
    count = 0;
  }
  report(lines, count, first_line);
  return 0;
}
