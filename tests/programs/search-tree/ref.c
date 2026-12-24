#include "../../support/text.h"

typedef struct node {
  uint32_t key, count;
  struct node *left, *right;
} node;

static void insert(node **place, uint32_t key) {
  while (*place) {
    if (key == (*place)->key) {
      (*place)->count++;
      return;
    }
    place = key < (*place)->key ? &(*place)->left : &(*place)->right;
  }
  *place = take(sizeof(node));
  **place = (node){key, 1, NULL, NULL};
}

static int find(const node *n, uint32_t key) {
  while (n && n->key != key) n = key < n->key ? n->left : n->right;
  return n != NULL;
}

static uint32_t height(const node *n) {
  if (!n) return 0;
  uint32_t left = height(n->left), right = height(n->right);
  return 1 + (left > right ? left : right);
}

static uint32_t keys[400000], length;
static void collect(const node *n) {
  if (!n) return;
  collect(n->left);
  keys[length++] = n->key;
  collect(n->right);
}

int main(void) {
  ref_init();
  char *text = read_all();
  uint32_t amount = *text ? (uint32_t)strtoul(text, NULL, 10) : 400000;
  node *root = NULL;
  uint64_t seed = 1, sum = 0;
  for (uint32_t i = 0; i < amount; i++) {
    seed = seed * 48271 % 2147483647;
    insert(&root, (uint32_t)(seed % 1000000));
  }
  uint32_t found = 0;
  for (uint32_t key = 0; key < 1000000; key++) found += find(root, key);
  collect(root);
  int ordered = 1;
  for (uint32_t i = 0; i < length; i++) {
    ordered = ordered && (i == 0 || keys[i - 1] < keys[i]);
    sum += keys[i];
  }
  printf("%" PRIu32 " chaves, %" PRIu32 " achadas, altura %" PRIu32 "\n", length, found, height(root));
  printf("em ordem: %s, soma %" PRIu64 "\n", ordered ? "true" : "false", sum);
  return 0;
}
