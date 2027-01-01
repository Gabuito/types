#include "../../support/text.h"

typedef struct node {
  char operator;
  double amount;
  struct node *left, *right;
} node;

static const char *at;
static int failed;

static node *sum(void);

static char peek(void) {
  while (*at == ' ') at++;
  return *at;
}

static node *make(char operator, double amount, node *left, node *right) {
  node *n = take(sizeof *n);
  *n = (node){operator, amount, left, right};
  return n;
}

static node *primary(void) {
  char next = peek();
  if (next == '(') {
    at++;
    node *inside = sum();
    if (peek() == ')') at++;
    else failed = 1;
    return inside;
  }
  if (next == '-') {
    at++;
    node *zero = make(0, 0, NULL, NULL);
    return make('-', 0, zero, primary());
  }
  size_t length = strspn(at, ".0123456789");
  char digits[64] = "";
  if (length == 0 || length >= sizeof digits || *at == '.' || at[length - 1] == '.') failed = 1;
  else memcpy(digits, at, length);
  char *end;
  double amount = strtod(digits, &end);
  if (*end) failed = 1;
  at += length;
  return make(0, amount, NULL, NULL);
}

static node *product(void) {
  node *left = primary();
  while (!failed && (peek() == '*' || peek() == '/')) {
    char operator = *at++;
    left = make(operator, 0, left, primary());
  }
  return left;
}

static node *sum(void) {
  node *left = product();
  while (!failed && (peek() == '+' || peek() == '-')) {
    char operator = *at++;
    left = make(operator, 0, left, product());
  }
  return left;
}

static double evaluate(node *n) {
  double result = n->amount;
  if (n->operator) {
    double left = evaluate(n->left), right = evaluate(n->right);
    switch (n->operator) {
      case '+': result = left + right; break;
      case '-': result = left - right; break;
      case '*': result = left * right; break;
      default: result = left / right;
    }
  }
  free(n);
  return result;
}

static int calculate(const char *text, double *result) {
  at = text;
  failed = 0;
  node *tree = sum();
  if (failed || peek()) return 0;
  *result = evaluate(tree);
  return 1;
}

// The shortest text that, read back, gives the same value. Enough for the values here, without an exponent.
static void show(double x) {
  char text[400];
  for (int digits = 1; digits <= 17; digits++) {
    sprintf(text, "%.*g", digits, x);
    if (strtod(text, NULL) == x) break;
  }
  if (strchr(text, 'e')) sprintf(text, "%.0f", x);
  puts(strcmp(text, "inf") == 0 ? "Infinity" : text);
}

int main(void) {
  ref_init();
  char *text = read_all(), line[200];
  double result, total = 0;
  if (*text) {
    for (char *l = strtok(text, "\n"); l; l = strtok(NULL, "\n")) {
      printf("%s = ", l);
      if (calculate(l, &result)) show(result);
      else puts("inválida");
    }
    return 0;
  }
  for (int i = 1; i <= 100000; i++) {
    sprintf(line, "(%d + 2.5) * 3 - %d / (1 + %d) - -(4 * %d)", i, i % 7, i % 5, i % 11);
    if (calculate(line, &result)) total += result;
  }
  show(total);
  return 0;
}
