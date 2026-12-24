// Testa o coletor sem o compilador: quatro threads do sistema, cada uma com a sua área
// gerenciada e nenhuma trava, alocam, coletam e conferem os próprios dados ao mesmo tempo.
// No Linux não usa a biblioteca C, porque o runtime fica com o registrador fs.
// Uso: heap runtime.bin [voltas]
#ifdef _WIN32
#include <windows.h>
#else
#include <linux/sched.h>
#include <sys/mman.h>
#include <sys/syscall.h>
#endif
#include <stddef.h>
#include <stdint.h>
typedef uint64_t u64;

enum { THREADS = 4, SLOTS = 64, DATA_SIZE = 0x20000, STACK = 1 << 20 };
// heap.ts lê RT_ENTRIES e HOST_ENTRIES de layout.inc.
enum { RT_HOST = RT_ENTRIES * 8 };
enum { HEAP_START, NEW_OBJECT, NEW_ARRAY, ARRAY_GROW, HEAP_NEW = 14, TEXT_NEW = 17 };
enum { HP_COUNT = 144 / 8, HP_STRESS = 128 / 8, HP_CAREFUL = 120 / 8, HP_LIVE = 64 / 8 };

static unsigned char *text, *entries;
static u64 rounds = 1000000;
static volatile int finished[THREADS];
static u64 expected[THREADS][SLOTS]; // o que cada lugar precisa conter, fora da área gerenciada

// ---------------------------------------------------------------- sistema
#ifdef _WIN32
static void leave(int code) { ExitProcess(code); }
static void say(const char *s) {
  DWORD n = 0, w;
  while (s[n]) n++;
  WriteFile(GetStdHandle(STD_OUTPUT_HANDLE), s, n, &w, 0);
}
#else
static long call6(long n, long a, long b, long c, long d, long e, long f) {
  register long r10 __asm__("r10") = d, r8 __asm__("r8") = e, r9 __asm__("r9") = f;
  __asm__ volatile("syscall" : "+a"(n) : "D"(a), "S"(b), "d"(c), "r"(r10), "r"(r8), "r"(r9) : "rcx", "r11", "memory");
  return n;
}
static void leave(int code) { call6(SYS_exit_group, code, 0, 0, 0, 0, 0); __builtin_unreachable(); }
static void say(const char *s) {
  long n = 0;
  while (s[n]) n++;
  call6(SYS_write, 1, (long)s, n, 0, 0, 0);
}
#endif
static void sayNumber(u64 x) {
  char b[24];
  int i = 23;
  b[i] = 0;
  do b[--i] = '0' + x % 10; while (x /= 10);
  say(b + i);
}
static void fail(const char *what) { say("FALHOU: "); say(what); say("\n"); leave(1); }

// ---------------------------------------------------------------- chamadas ao runtime
// Argumentos em rax, rcx e rdx. O resultado vem em rax.
static u64 enter(int entry, u64 a, u64 c, u64 d) {
  void *target = entries + entry * 8;
  __asm__ volatile("call *%3" : "+a"(a), "+c"(c), "+d"(d) : "r"(target)
    : "r8", "r9", "r10", "r11", "xmm0", "xmm1", "xmm2", "xmm3", "xmm4", "xmm5", "memory", "cc");
  return a;
}
// Objetos: { ref, ref, soma, valor }, em 0, 16, 24 e 32.
typedef struct Node { struct Node *a; u64 kind; struct Node *b; u64 check, value; } Node;
typedef struct { u64 length, kind; u64 *storage; u64 capacity; } Array;
typedef struct { u64 length, kind; unsigned char bytes[]; } Text;

static u64 next(u64 *seed) {
  *seed ^= *seed << 13; *seed ^= *seed >> 7; *seed ^= *seed << 17;
  return *seed;
}
static u64 mix(u64 x) { return (x ^ x >> 31) * 0x9e3779b97f4a7c15u; }

static void work(int id, u64 stackEnd) {
  u64 *heap = (u64 *)enter(HEAP_NEW, stackEnd, 0, 0);
  if (!heap) fail("sem memória para a área");
  heap[HP_STRESS] = heap[HP_CAREFUL] = 1; // coleta a cada alocação
  u64 seed = 88172645463325252u + id * 1000003;
  Array *volatile slots = (Array *)enter(NEW_ARRAY, SLOTS, 3, 3);
  for (int i = 0; i < SLOTS; i++) slots->storage[i + 2] = 0;
  slots->length = SLOTS;
  while (heap[HP_COUNT] < rounds) {
    u64 r = next(&seed);
    u64 *place = &slots->storage[2 + r % SLOTS];
    u64 *wanted = &expected[id][r % SLOTS];
    switch (r >> 20 & 7) {
      case 0: *place = *wanted = 0; break;
      case 1: { // um texto, de vez em quando grande
        u64 length = (r >> 24 & 1023) == 0 ? 100000 : r >> 40 & 255;
        Text *t = (Text *)enter(TEXT_NEW, length, 0, 0);
        for (u64 i = 0; i < length; i++) t->bytes[i] = (unsigned char)(length * 7 + i);
        slots->storage[2 + r % SLOTS] = (u64)t;
        *wanted = length;
        break;
      }
      case 2: { // desfaz ciclos antigos, para que virem lixo
        Node *n = (Node *)*place;
        if (n && (n->kind & 255) == 1) n->a = 0;
        break;
      }
      default: { // um objeto ligado a outros, com ciclos
        Node *n = (Node *)enter(NEW_OBJECT, 0, sizeof(Node), 2);
        u64 other = slots->storage[2 + (r >> 8) % SLOTS];
        n->a = (Node *)other;
        n->b = (r >> 32 & 3) == 0 ? n : (Node *)slots->storage[2 + (r >> 14) % SLOTS];
        n->value = r;
        n->check = mix(r + id);
        if (other && (((Node *)other)->kind & 255) == 1) ((Node *)other)->b = n;
        slots->storage[2 + r % SLOTS] = (u64)n;
        *wanted = r;
      }
    }
    // confere um caminho por dentro dos dados
    Node *n = (Node *)slots->storage[2 + (r >> 50) % SLOTS];
    if (n && expected[id][(r >> 50) % SLOTS] != ((n->kind & 255) == 0 ? ((Text *)n)->length : n->value)) fail("objeto trocado por outro");
    for (int step = 0; n && step < 8; step++) {
      if ((n->kind & 255) == 0) {
        Text *t = (Text *)n;
        for (u64 i = 0; i < t->length; i += 1 + t->length / 16)
          if (t->bytes[i] != (unsigned char)(t->length * 7 + i)) fail("texto corrompido");
        break;
      }
      if (n->kind != (1 | 2ull << 32) || n->check != mix(n->value + id)) fail("objeto corrompido");
      n = step & 1 ? n->a : n->b;
    }
    if (heap[HP_LIVE] > 64 << 20) fail("a memória só cresce");
  }
  __atomic_store_n(&finished[id], 1, __ATOMIC_SEQ_CST);
}

// ---------------------------------------------------------------- partida
static void prepare(unsigned char *region, u64 size) {
  text = region + DATA_SIZE;
  u64 host = *(u64 *)(text + RT_HOST);
  entries = text + *(u64 *)(text + host + HOST_ENTRIES * 8);
  if (size < host) fail("runtime inválido");
}
static u64 parse(const char *s) {
  u64 n = 0;
  while (*s >= '0' && *s <= '9') n = n * 10 + (*s++ - '0');
  return n;
}

#ifdef _WIN32
static DWORD WINAPI threadMain(void *id) {
  NT_TIB *tib = (NT_TIB *)NtCurrentTeb();
  work((int)(intptr_t)id, (u64)tib->StackBase);
  return 0;
}
int main(int argc, char **argv) {
  static const char *names[] = {"ExitProcess", "GetStdHandle", "WriteFile", "ReadFile", "VirtualAlloc", "VirtualFree"};
  if (argc < 2) fail("uso: heap runtime.bin [voltas]");
  if (argc > 2) rounds = parse(argv[2]);
  HANDLE file = CreateFileA(argv[1], GENERIC_READ, 1, 0, OPEN_EXISTING, 0, 0);
  DWORD size = GetFileSize(file, 0), got;
  unsigned char *region = VirtualAlloc(0, DATA_SIZE + size, MEM_COMMIT | MEM_RESERVE, PAGE_EXECUTE_READWRITE);
  if (!ReadFile(file, region + DATA_SIZE, size, &got, 0) || got != size) fail("não leu o runtime");
  HMODULE kernel = GetModuleHandleA("kernel32.dll");
  for (int i = 0; i < 6; i++) ((void **)region)[i] = GetProcAddress(kernel, names[i]);
  ((void **)region)[TLS_IMPORT] = GetProcAddress(kernel, "TlsAlloc");
  ((void **)region)[TLS_IMPORT + 1] = GetProcAddress(kernel, "TlsSetValue");
  prepare(region, size);
  enter(HEAP_START, (u64)((NT_TIB *)NtCurrentTeb())->StackBase, 0, 0); // escolhe o lugar do endereço em cada thread
  HANDLE threads[THREADS];
  for (int i = 0; i < THREADS; i++) threads[i] = CreateThread(0, STACK, threadMain, (void *)(intptr_t)i, 0, 0);
  WaitForMultipleObjects(THREADS, threads, TRUE, INFINITE);
  for (int i = 0; i < THREADS; i++) if (!finished[i]) fail("uma thread não terminou");
  sayNumber(THREADS); say(" threads, "); sayNumber(rounds); say(" coletas em cada uma, 0 falhas\n");
  return 0;
}
#else
static unsigned char stacks[THREADS][STACK] __attribute__((aligned(4096)));
__attribute__((noinline)) static void threadMain(int id) {
  work(id, (u64)&stacks[id][STACK]);
  call6(SYS_exit, 0, 0, 0, 0, 0, 0);
}
static void launch(int id) {
  u64 *top = (u64 *)&stacks[id][STACK] - 2;
  top[0] = id;
  long flags = CLONE_VM | CLONE_FS | CLONE_FILES | CLONE_SIGHAND | CLONE_THREAD | CLONE_SYSVSEM;
  long pid;
  __asm__ volatile(
    "syscall\n test %%rax, %%rax\n jnz 1f\n mov (%%rsp), %%rdi\n xor %%ebp, %%ebp\n call *%4\n ud2\n1:"
    : "=a"(pid) : "0"(SYS_clone), "D"(flags), "S"(top), "r"((void *)threadMain) : "rcx", "rdx", "r8", "r10", "r11", "memory");
  if (pid < 0) fail("clone");
}
__attribute__((used)) static void start(u64 *stack) {
  long argc = stack[0];
  char **argv = (char **)(stack + 1);
  if (argc < 2) fail("uso: heap runtime.bin [voltas]");
  if (argc > 2) rounds = parse(argv[2]);
  long file = call6(SYS_open, (long)argv[1], 0, 0, 0, 0, 0);
  unsigned char *region = (unsigned char *)call6(SYS_mmap, 0, DATA_SIZE + (1 << 20), 7, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
  long size = call6(SYS_read, file, (long)(region + DATA_SIZE), 1 << 20, 0, 0, 0);
  if (size <= 0) fail("não leu o runtime");
  prepare(region, size);
  for (int i = 0; i < THREADS; i++) launch(i);
  for (int i = 0; i < THREADS; i++) {
    long pause[2] = {0, 10000000};
    while (!__atomic_load_n(&finished[i], __ATOMIC_SEQ_CST)) call6(SYS_nanosleep, (long)pause, 0, 0, 0, 0, 0);
  }
  sayNumber(THREADS); say(" threads, "); sayNumber(rounds); say(" coletas em cada uma, 0 falhas\n");
  leave(0);
}
__asm__(".globl _start\n_start: mov %rsp, %rdi\n and $-16, %rsp\n call start\n");
#endif
