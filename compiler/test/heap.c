// Tests the collector without the compiler: four system threads, each with its own managed
// area and no lock, allocate, collect and check their own data at the same time.
// With LIBRARY, the threads are from the C library and also use it, between one allocation and another. Without
// it, on Linux, there is no C library and the fs register belongs to the runtime, as in Types programs.
// Usage: heap runtime.bin [rounds]
#ifdef LIBRARY
#define _GNU_SOURCE
#include <errno.h>
#include <stdio.h>
#include <stdlib.h>
#endif
#ifdef _WIN32
#include <windows.h>
#elif defined(LIBRARY)
#include <pthread.h>
#include <sys/mman.h>
#include <sys/syscall.h>
#else
#include <linux/sched.h>
#include <sys/mman.h>
#include <sys/syscall.h>
#endif
#include <stddef.h>
#include <stdint.h>
typedef uint64_t u64;

enum { THREADS = 4, SLOTS = 64, DATA_SIZE = 0x20000, STACK = 1 << 20 };
// heap.ts reads from layout.inc ENTRY_SIZE, MANAGED_CODE, PLAN_MANAGED, PLAN_PARTS, PART_THREAD, CONST_SIZE, TH_SIZE, TLS_FIELD, HELD_FIELD, IAT, TLS_IMPORT and JOB_IMPORT.
enum { D_TLS = CONST_SIZE + TLS_FIELD, D_HELD = CONST_SIZE + HELD_FIELD };
enum { NEW_OBJECT = 1, NEW_ARRAY, ARRAY_GROW, HEAP_NEW = 14, TEXT_NEW = MANAGED_CODE + 2 };
enum { AREA_ENTER = 9, AREA_LEAVE = 10 }; // in the part with the threads
enum { HP_COUNT = 144 / 8, HP_STRESS = 128 / 8, HP_CAREFUL = 120 / 8, HP_LIVE = 64 / 8, HP_READY = 40 / 8, HP_GONE = 152 / 8, HP_STACKED = 104 / 8, HP_MARKEND = 240 / 8 };

static unsigned char *text, *entries;
static u64 rounds = 1000000;
static volatile int finished[THREADS];
static volatile u64 tables[THREADS]; // on Windows, the mark stack and the page of the block table, which also count there
static volatile u64 blocks[THREADS], returned[THREADS]; // what each area holds from the system at the end, and how many times it gave back
static u64 expected[THREADS][SLOTS]; // what each place has to contain, outside the managed area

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

// ---------------------------------------------------------------- calls to the runtime
// Arguments in rax, rcx and rdx. The result comes in rax.
static u64 enter(int entry, u64 a, u64 c, u64 d) {
  void *target = entries + entry * ENTRY_SIZE;
  __asm__ volatile("call *%3" : "+a"(a), "+c"(c), "+d"(d) : "r"(target)
    : "r8", "r9", "r10", "r11", "xmm0", "xmm1", "xmm2", "xmm3", "xmm4", "xmm5", "memory", "cc");
  return a;
}
// Objects: { ref, ref, sum, value }, at 0, 16, 24 and 32.
typedef struct Node { struct Node *a; u64 kind; struct Node *b; u64 check, value; } Node;
typedef struct { u64 length, kind; u64 *storage; u64 capacity; } Array;
typedef struct { u64 length, kind; unsigned char bytes[]; } Text;

static u64 next(u64 *seed) {
  *seed ^= *seed << 13; *seed ^= *seed >> 7; *seed ^= *seed << 17;
  return *seed;
}
static u64 mix(u64 x) { return (x ^ x >> 31) * 0x9e3779b97f4a7c15u; }

#ifdef LIBRARY
// The state of the runtime is the only thread variable of this executable, so it sits right before fs.
#ifndef _WIN32
static __thread u64 stateOfThread[TH_SIZE / 8];
#define heapOfThread stateOfThread[TH_SIZE / 8 - 1]
#endif
// What the C library keeps for each thread has to remain right: errno, the memory that it
// reserves per thread and the text of a number. A change of fs crashes the program or alters this.
static void useLibrary(int id, u64 r, char **kept) {
  if (errno != id + 1) fail("errno de outra thread");
  if (*kept && strtoull(*kept, 0, 16) % THREADS != (u64)id) fail("memória da biblioteca C trocada");
  free(*kept);
  *kept = malloc(32 + r % 512);
  if (!*kept) fail("malloc");
  snprintf(*kept, 32, "%llx", (unsigned long long)((r & ~(u64)(THREADS - 1)) | (u64)id));
  errno = id + 1;
}
#endif

static void work(int id, u64 stackEnd) {
#if defined(LIBRARY) && !defined(_WIN32)
  if ((char *)&heapOfThread + 8 != (char *)pthread_self()) fail("a variável não está logo antes de fs");
#endif
  u64 *heap = (u64 *)enter(HEAP_NEW, stackEnd, 0, 0);
  if (!heap) fail("sem memória para a área");
  heap[HP_STRESS] = heap[HP_CAREFUL] = 1; // collects at each allocation
  u64 seed = 88172645463325252u + id * 1000003;
  Array *volatile slots = (Array *)enter(NEW_ARRAY, SLOTS, 8, 3);
  for (int i = 0; i < SLOTS; i++) slots->storage[i + 2] = 0;
  slots->length = SLOTS;
#ifdef LIBRARY
  char *kept = 0;
  errno = id + 1;
#endif
  while (heap[HP_COUNT] < rounds) {
    u64 r = next(&seed);
#ifdef LIBRARY
    useLibrary(id, r, &kept);
#endif
    u64 *place = &slots->storage[2 + r % SLOTS];
    u64 *wanted = &expected[id][r % SLOTS];
    switch (r >> 20 & 7) {
      case 0: *place = *wanted = 0; break;
      case 1: { // a string, now and then a large one
        u64 length = (r >> 24 & 1023) == 0 ? 100000 : r >> 40 & 255;
        Text *t = (Text *)enter(TEXT_NEW, length, 0, 0);
        for (u64 i = 0; i < length; i++) t->bytes[i] = (unsigned char)(length * 7 + i);
        slots->storage[2 + r % SLOTS] = (u64)t;
        *wanted = length;
        break;
      }
      case 2: { // undoes old cycles, so that they become garbage
        Node *n = (Node *)*place;
        if (n && (n->kind & 255) == 1) n->a = 0;
        break;
      }
      default: { // an object linked to others, with cycles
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
    if ((r >> 34 & 2047) == 0) { // a peak: when it ends, the blocks go back to the system, and later are requested again
      u64 length = (5 << 20) + (r >> 45), stride = 1 + length / 1024;
      Text *volatile big = (Text *)enter(TEXT_NEW, length, 0, 0);
      for (u64 i = 0; i < length; i += stride) big->bytes[i] = (unsigned char)(length + i);
      enter(TEXT_NEW, 8, 0, 0); // coleta
      for (u64 i = 0; i < length; i += stride) if (big->bytes[i] != (unsigned char)(length + i)) fail("texto grande corrompido");
      u64 before = heap[HP_GONE];
      big = 0;
      enter(TEXT_NEW, 8, 0, 0);
      if (heap[HP_GONE] > before) returned[id]++;
    }
    // checks a path through the data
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
#if defined(LIBRARY) && !defined(_WIN32)
  if (heapOfThread != (u64)heap) fail("a área não está na variável da thread");
#endif
  blocks[id] = heap[HP_READY] - heap[HP_GONE];
#ifdef _WIN32
  tables[id] = heap[HP_MARKEND] - heap[HP_STACKED] + 4096;
#endif
  __atomic_store_n(&finished[id], 1, __ATOMIC_SEQ_CST);
}

// ---------------------------------------------------------------- start
// After all of them: the count of what the process holds from the system, which they all change, is the sum of the areas.
static void checkHeld(unsigned char *region) {
  u64 total = 0;
  for (int i = 0; i < THREADS; i++) {
    total += (blocks[i] << 16) + tables[i];
    if (rounds > 100000 && !returned[i]) fail("nenhum bloco voltou para o sistema");
  }
  if (*(u64 *)(region + D_HELD) != total) fail("a conta da memória não é a soma das áreas");
}
#if defined(_WIN32) || defined(LIBRARY)
// An area of more than 256 MiB, which on Windows uses another page of the table: on closing, the count goes back as it was.
static void checkLarge(unsigned char *region, u64 stackEnd) {
  enter(HEAP_NEW, stackEnd, 0, 0);
  enter(TEXT_NEW, 8, 0, 0); // on Linux, the first blocks only come with the first use
  const u64 before = *(u64 *)(region + D_HELD);
  unsigned char *all = entries;
  entries = text + *(uint32_t *)(region + PLAN_PARTS + PART_THREAD * 4);
  u64 area = enter(AREA_ENTER, 0, 0, 0);
  unsigned char *leaveArea = entries + AREA_LEAVE * ENTRY_SIZE;
  entries = all;
  Array *big = (Array *)enter(NEW_ARRAY, 40 << 20, 8, 3);
  if (big->capacity < 40 << 20 || *(u64 *)(region + D_HELD) < before + (320 << 20)) fail("a área grande não conta");
  u64 value = enter(TEXT_NEW, 8, 0, 0); // #leave(area, failed, value), with failed: only one copy of it remains, in the previous area
  __asm__ volatile("push $1\n push %1\n call *%2\n add $16, %%rsp" : "+a"(value) : "r"(area), "r"(leaveArea)
    : "rcx", "rdx", "r8", "r9", "r10", "r11", "xmm0", "xmm1", "xmm2", "xmm3", "xmm4", "xmm5", "memory", "cc");
  if (*(u64 *)(region + D_HELD) != before) fail("a conta não volta ao que era depois de uma área de mais de 256 MiB");
}
#endif
static void prepare(unsigned char *region, u64 size) {
  // The file, constants and code, was read to after the space of the data. The data sits in the middle.
  unsigned char *file = region + DATA_SIZE;
  if (size < CONST_SIZE) fail("runtime inválido");
  for (u64 i = 0; i < CONST_SIZE; i++) region[i] = file[i], file[i] = 0;
  text = file + CONST_SIZE;
  entries = text + *(uint32_t *)(region + PLAN_MANAGED);
}
static u64 parse(const char *s) {
  u64 n = 0;
  while (*s >= '0' && *s <= '9') n = n * 10 + (*s++ - '0');
  return n;
}

#ifdef _WIN32
#ifdef LIBRARY
#define PLACE " threads com a biblioteca C e um lugar de TlsAlloc depois dos 64 primeiros, "
#else
#define PLACE " threads, "
#endif
static DWORD WINAPI threadMain(void *id) {
  NT_TIB *tib = (NT_TIB *)NtCurrentTeb();
  work((int)(intptr_t)id, (u64)tib->StackBase);
  return 0;
}
// How many pieces of more than 64 MB this process only reserved. Windows itself has one, of 4 GB.
static int largeReserves(void) {
  MEMORY_BASIC_INFORMATION part;
  int count = 0;
  for (char *at = 0; VirtualQuery(at, &part, sizeof part); at = (char *)part.BaseAddress + part.RegionSize)
    count += part.State == MEM_RESERVE && part.RegionSize > 64 << 20;
  return count;
}

int main(int argc, char **argv) {
  static const char *names[] = {"ExitProcess", "GetStdHandle", "WriteFile", "ReadFile", "VirtualAlloc", "VirtualFree"};
  if (argc < 2) fail("uso: heap runtime.bin [voltas]");
  if (argc > 2) rounds = parse(argv[2]);
  HANDLE file = CreateFileA(argv[1], GENERIC_READ, 1, 0, OPEN_EXISTING, 0, 0);
  DWORD size = GetFileSize(file, 0), got;
  int reserved = largeReserves();
  unsigned char *region = VirtualAlloc(0, DATA_SIZE + size, MEM_COMMIT | MEM_RESERVE, PAGE_EXECUTE_READWRITE);
  if (!ReadFile(file, region + DATA_SIZE, size, &got, 0) || got != size) fail("não leu o runtime");
  HMODULE kernel = GetModuleHandleA("kernel32.dll");
  prepare(region, size);
  void **imports = (void **)(region + IAT);
  for (int i = 0; i < 6; i++) imports[i] = GetProcAddress(kernel, names[i]);
  imports[TLS_IMPORT] = GetProcAddress(kernel, "TlsSetValue");
  imports[JOB_IMPORT] = GetProcAddress(kernel, "QueryInformationJobObject");
#ifdef LIBRARY
  DWORD place = 0; // takes the first 64 places, so that the runtime gets one of the others
  while (place < 63) if ((place = TlsAlloc()) == TLS_OUT_OF_INDEXES) fail("TlsAlloc");
#endif
  // Windows draws, in each process, places below 3 TB for what does not ask for an address. Here there is something in every GB
  // up to 4 TB, from the second MB on, and the areas grow just the same.
  for (u64 at = 1 << 20; at < 4ULL << 40; at += 1 << 30) VirtualAlloc((void *)at, 65536, MEM_RESERVE, PAGE_NOACCESS);
  *(u64 *)(region + D_TLS) = TlsAlloc(); // the place of the address in each thread, which the start of the program chooses
#ifdef LIBRARY
  if (*(u64 *)(region + D_TLS) < 64) fail("o runtime ficou com um dos 64 primeiros lugares");
#else
  if (*(u64 *)(region + D_TLS) >= 64) fail("o runtime não ficou com um dos 64 primeiros lugares");
#endif
  HANDLE threads[THREADS];
  for (int i = 0; i < THREADS; i++) threads[i] = CreateThread(0, STACK, threadMain, (void *)(intptr_t)i, 0, 0);
  WaitForMultipleObjects(THREADS, threads, TRUE, INFINITE);
  for (int i = 0; i < THREADS; i++) if (!finished[i]) fail("uma thread não terminou");
  checkHeld(region);
  checkLarge(region, (u64)((NT_TIB *)NtCurrentTeb())->StackBase);
  // No area reserves addresses long before it needs them.
  if (largeReserves() != reserved) fail("endereços demais reservados");
  sayNumber(THREADS); say(PLACE); sayNumber(rounds); say(" coletas em cada uma, 0 falhas\n");
  return 0;
}
#elif defined(LIBRARY)
static void *threadMain(void *id) {
  pthread_attr_t attributes;
  void *low;
  size_t size;
  if (pthread_getattr_np(pthread_self(), &attributes) || pthread_attr_getstack(&attributes, &low, &size)) fail("pilha");
  work((int)(intptr_t)id, (u64)low + size);
  return 0;
}
int main(int argc, char **argv) {
  if (argc < 2) fail("uso: heap runtime.bin [voltas]");
  if (argc > 2) rounds = parse(argv[2]);
  FILE *file = fopen(argv[1], "rb");
  unsigned char *region = mmap(0, DATA_SIZE + (1 << 20), 7, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
  if (!file || region == MAP_FAILED) fail("não leu o runtime");
  size_t size = fread(region + DATA_SIZE, 1, 1 << 20, file);
  prepare(region, size);
  *(u64 *)(region + D_TLS) = 1; // fs belongs to the C library
  pthread_t threads[THREADS];
  for (int i = 0; i < THREADS; i++) if (pthread_create(&threads[i], 0, threadMain, (void *)(intptr_t)i)) fail("pthread_create");
  for (int i = 0; i < THREADS; i++) if (pthread_join(threads[i], 0) || !finished[i]) fail("uma thread não terminou");
  checkHeld(region);
  // The area of whoever has already ended stays, and that of this thread is another.
  pthread_attr_t attributes;
  void *low;
  size_t stack;
  if (pthread_getattr_np(pthread_self(), &attributes) || pthread_attr_getstack(&attributes, &low, &stack)) fail("pilha");
  checkLarge(region, (u64)low + stack);
  sayNumber(THREADS); say(" threads com a biblioteca C, "); sayNumber(rounds); say(" coletas em cada uma, 0 falhas\n");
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
  checkHeld(region);
  sayNumber(THREADS); say(" threads, "); sayNumber(rounds); say(" coletas em cada uma, 0 falhas\n");
  leave(0);
}
__asm__(".globl _start\n_start: mov %rsp, %rdi\n and $-16, %rsp\n call start\n");
#endif
