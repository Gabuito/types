// Checks the hash function of the runtime with the 64 vectors published by the authors of SipHash
// (vectors_sip64, from the reference repository): key 00 01 ... 0f, and text number n with the
// n bytes 00 01 ... It also checks that the secret is drawn only once.
// Usage: hash runtime.bin. hash.ts passes the numbers of layout.inc.
#include <stdint.h>
#include <stdio.h>
#ifdef _WIN32
#include <windows.h>
#include <bcrypt.h>
#else
#include <sys/mman.h>
#endif
typedef uint64_t u64;
enum { HASH_NUMBER = MANAGED_CODE + 24, HASH_TEXT };
typedef struct { u64 length, kind; unsigned char bytes[64]; } Text;

static const u64 vectors[64] = {
  0x726fdb47dd0e0e31, 0x74f839c593dc67fd, 0x0d6c8009d9a94f5a, 0x85676696d7fb7e2d,
  0xcf2794e0277187b7, 0x18765564cd99a68d, 0xcbc9466e58fee3ce, 0xab0200f58b01d137,
  0x93f5f5799a932462, 0x9e0082df0ba9e4b0, 0x7a5dbbc594ddb9f3, 0xf4b32f46226bada7,
  0x751e8fbc860ee5fb, 0x14ea5627c0843d90, 0xf723ca908e7af2ee, 0xa129ca6149be45e5,
  0x3f2acc7f57c29bdb, 0x699ae9f52cbe4794, 0x4bc1b3f0968dd39c, 0xbb6dc91da77961bd,
  0xbed65cf21aa2ee98, 0xd0f2cbb02e3b67c7, 0x93536795e3a33e88, 0xa80c038ccd5ccec8,
  0xb8ad50c6f649af94, 0xbce192de8a85b8ea, 0x17d835b85bbb15f3, 0x2f2e6163076bcfad,
  0xde4daaaca71dc9a5, 0xa6a2506687956571, 0xad87a3535c49ef28, 0x32d892fad841c342,
  0x7127512f72f27cce, 0xa7f32346f95978e3, 0x12e0b01abb051238, 0x15e034d40fa197ae,
  0x314dffbe0815a3b4, 0x027990f029623981, 0xcadcd4e59ef40c4d, 0x9abfd8766a33735c,
  0x0e3ea96b5304a7d0, 0xad0c42d6fc585992, 0x187306c89bc215a9, 0xd4a60abcf3792b95,
  0xf935451de4f21df2, 0xa9538f0419755787, 0xdb9acddff56ca510, 0xd06c98cd5c0975eb,
  0xe612a3cb9ecba951, 0xc766e62cfcadaf96, 0xee64435a9752fe72, 0xa192d576b245165a,
  0x0a8787bf8ecb74b2, 0x81b3e73d20b49b6f, 0x7fa8220ba3b2ecea, 0x245731c13ca42499,
  0xb78dbfaf3a8d83bd, 0xea1ad565322a1a0b, 0x60e61c23a3795013, 0x6606d7e446282b93,
  0x6ca4ecb15c5f91e1, 0x9f626da15c9625f3, 0xe51b38608ef25f57, 0x958a324ceb064572,
};
static unsigned char *entries;
// Who draws the secret looks in the state of its thread at whether a task runs here, and zeros say that none does.
#ifdef _WIN32
static u64 state[TH_SIZE / 8 + 8];
#else
static __thread volatile u64 state[TH_SIZE / 8]; // the only thread variable, so it sits right before fs, as in heap.c
#endif

static u64 enter(int entry, u64 a) {
  void *target = entries + entry * ENTRY_SIZE;
  __asm__ volatile("sub $128, %%rsp\n call *%1\n add $128, %%rsp" : "+a"(a) : "r"(target)
    : "rcx", "rdx", "r8", "r9", "r10", "r11", "xmm0", "xmm1", "xmm2", "xmm3", "xmm4", "xmm5", "memory", "cc");
  return a;
}

int main(int argc, char **argv) {
  if (argc < 2) return 2;
  FILE *file = fopen(argv[1], "rb");
  fseek(file, 0, SEEK_END);
  long size = ftell(file);
  rewind(file);
#ifdef _WIN32
  unsigned char *region = VirtualAlloc(0, DATA_SIZE + size, MEM_COMMIT | MEM_RESERVE, PAGE_EXECUTE_READWRITE);
#else
  unsigned char *region = mmap(0, DATA_SIZE + size, PROT_READ | PROT_WRITE | PROT_EXEC, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
#endif
  // Constants, data and code: the file has the first and the last.
  if (fread(region, 1, CONST_SIZE, file) != CONST_SIZE) return 2;
  unsigned char *text = region + CONST_SIZE + DATA_SIZE;
  if (fread(text, 1, size - CONST_SIZE, file) != (size_t)size - CONST_SIZE) return 2;
  entries = text + *(uint32_t *)(region + PLAN_MANAGED);
#ifdef _WIN32
  ((void **)(region + IAT_AT))[RANDOM_IMPORT] = (void *)BCryptGenRandom;
  DWORD place = TlsAlloc();
  if (place == TLS_OUT_OF_INDEXES || !TlsSetValue(place, state + TH_SIZE / 8)) return 2;
  *(u64 *)(region + CONST_SIZE + D_TLS) = place;
#else
  u64 self;
  __asm__("mov %%fs:0, %0" : "=r"(self));
  if ((u64)(state + TH_SIZE / 8) != self) { printf("FALHOU: o estado não está logo antes de fs\n"); return 1; }
#endif
  u64 *secret = (u64 *)(region + CONST_SIZE + D_SECRET);

  static Text t;
  int failures = 0;
  // drawn the first time, and the same afterwards
  u64 first = enter(HASH_NUMBER, 42), v0 = secret[0];
  if (v0 == 0 || enter(HASH_NUMBER, 42) != first || secret[0] != v0) printf("FALHOU: segredo\n"), failures++;
  secret[0] = 0;
  *(u64 *)(region + CONST_SIZE + D_DRAWING) = 0; // as if nobody had drawn it yet
  t.length = 3;
  u64 second = enter(HASH_TEXT, (u64)&t);
  if (secret[0] == 0 || secret[0] == v0 || enter(HASH_TEXT, (u64)&t) != second) printf("FALHOU: outro segredo\n"), failures++;

  u64 k0 = 0x0706050403020100, k1 = 0x0f0e0d0c0b0a0908;
  secret[0] = k0 ^ 0x736f6d6570736575;
  secret[1] = k1 ^ 0x646f72616e646f6d;
  secret[2] = k0 ^ 0x6c7967656e657261;
  secret[3] = k1 ^ 0x7465646279746573;
  for (int n = 0; n < 64; n++) {
    for (int i = 0; i < 64; i++) t.bytes[i] = i < n ? i : 0xee; // what comes after does not count
    t.length = n;
    u64 found = enter(HASH_TEXT, (u64)&t);
    if (found != vectors[n]) printf("FALHOU: %d bytes, %016llx\n", n, (unsigned long long)found), failures++;
  }
  if (enter(HASH_NUMBER, k0) != vectors[8]) printf("FALHOU: número\n"), failures++;
  printf("67 conferências, %d falhas\n", failures);
  return failures != 0;
}
