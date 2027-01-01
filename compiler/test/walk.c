// Walks through a Types program, one instruction at a time, and at each place asks Windows' RtlVirtualUnwind for the way
// back to the start. What it answers has to be what the calls left: return address, rsp and
// registers. Windows also loads the program in this process, without running it, and the table that it found there itself
// is the one used: without it, a `jmp` between two pieces of a routine looks like its end. The stack is a copy.
// Usage: walk.exe program.exe instruction-limit start-of-the-program-functions routines-that-end; writes one line with the counts. Compiled by walk.ts.
#include <windows.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { DWORD64 back, place, registers[8]; int ours; } Call;
static Call calls[100000];
static int depth;
static HANDLE process;
static DWORD64 base, size;
static BYTE *image;
static RUNTIME_FUNCTION *entries;
static DWORD entryCount;
static BYTE *seen;
static long steps, distinct, bad, frames;
static DWORD ends[16]; // routines that end the process: after them, the registers of the caller no longer exist
static int endCount, ending;
static DWORD64 firstOfProgram; // where the functions of the program start, after the runtime
#define WINDOW 0x40000
static BYTE stack[WINDOW + 64] __attribute__((aligned(16)));

static void registersOf(const CONTEXT *c, DWORD64 *to) {
  to[0] = c->Rbx; to[1] = c->Rbp; to[2] = c->Rsi; to[3] = c->Rdi; to[4] = c->R12; to[5] = c->R13; to[6] = c->R14; to[7] = c->R15;
}

static void complain(const char *what, DWORD64 rip, int level) {
  if (++bad <= 8) printf("%s em %llx, nível %d\n", what, (unsigned long long)(rip - base), level);
}

static RUNTIME_FUNCTION *entryOf(DWORD at) {
  DWORD from = 0, to = entryCount;
  while (from < to) {
    DWORD middle = (from + to) / 2;
    if (at < entries[middle].BeginAddress) to = middle;
    else if (at >= entries[middle].EndAddress) from = middle + 1;
    else return &entries[middle];
  }
  return NULL;
}

static void check(const CONTEXT *now) {
  SIZE_T got = 0, want = WINDOW;
  while (want >= 4096 && !ReadProcessMemory(process, (void *)now->Rsp, stack, want, &got)) want /= 2;
  if (want < 4096) want = 0, ReadProcessMemory(process, (void *)now->Rsp, stack, 256, &got);
  DWORD64 low = now->Rsp - 0x10000, high = now->Rsp + got, move = (DWORD64)stack - now->Rsp;
#define SHIFT(x) ((x) >= low && (x) < high ? (x) + move : (x))
  for (SIZE_T i = 0; i + 8 <= got; i += 8) { DWORD64 *p = (DWORD64 *)(stack + i); *p = SHIFT(*p); }
  CONTEXT c = *now;
  c.Rsp += move;
  DWORD64 *all[] = {&c.Rbx, &c.Rbp, &c.Rsi, &c.Rdi, &c.R12, &c.R13, &c.R14, &c.R15};
  for (int i = 0; i < 8; i++) *all[i] = SHIFT(*all[i]);
  int most = depth < 24 ? depth : 24;
  for (int level = 0; level < most; level++) {
    const Call *call = &calls[depth - 1 - level];
    if (call->place >= high) return;
    DWORD at = (DWORD)(c.Rip - base);
    DWORD64 found = 0;
    RUNTIME_FUNCTION *entry = RtlLookupFunctionEntry((DWORD64)image + at, &found, NULL);
    if (entry != entryOf(at) || (entry && found != (DWORD64)image)) { complain("outra entrada na tabela do Windows", now->Rip, level); return; }
    if (entry) {
      void *data; DWORD64 frame;
      RtlVirtualUnwind(UNW_FLAG_NHANDLER, (DWORD64)image, (DWORD64)image + at, entry, &c, &data, &frame, NULL);
    } else {
      c.Rip = *(DWORD64 *)c.Rsp;
      c.Rsp += 8;
    }
    frames++;
    if (c.Rip != call->back || c.Rsp != call->place + 8 + move) { complain("caminho errado", now->Rip, level); return; }
    if (call->ours && !ending) {
      DWORD64 have[8];
      registersOf(&c, have);
      for (int i = 0; i < 8; i++) if (have[i] != SHIFT(call->registers[i])) { complain("registrador errado", now->Rip, level); return; }
    }
  }
}

int main(int count, char **values) {
  if (count < 5) return 2;
  STARTUPINFOA start = {sizeof start};
  PROCESS_INFORMATION made;
  long limit = atol(values[2]);
  firstOfProgram = strtoull(values[3], NULL, 10);
  for (char *one = strtok(values[4], ","); one && endCount < 16; one = strtok(NULL, ",")) ends[endCount++] = strtoul(one, NULL, 10);
  start.dwFlags = STARTF_USESTDHANDLES;
  SECURITY_ATTRIBUTES shared = {sizeof shared, NULL, TRUE};
  start.hStdInput = GetStdHandle(STD_INPUT_HANDLE);
  start.hStdOutput = start.hStdError = CreateFileA("NUL", GENERIC_WRITE, 3, &shared, OPEN_EXISTING, 0, NULL);
  if (!CreateProcessA(NULL, values[1], NULL, NULL, TRUE, DEBUG_ONLY_THIS_PROCESS, NULL, NULL, &start, &made)) return printf("não começou\n"), 1;
  process = made.hProcess;
  DEBUG_EVENT event;
  int stepping = 0, isCall = 0, done = 0;
  CONTEXT before = {0};
  while (!done && WaitForDebugEvent(&event, 60000)) {
    DWORD answer = DBG_CONTINUE;
    if (event.dwDebugEventCode == CREATE_PROCESS_DEBUG_EVENT) {
      base = (DWORD64)event.u.CreateProcessInfo.lpBaseOfImage;
      BYTE head[0x400];
      ReadProcessMemory(process, (void *)base, head, sizeof head, NULL);
      IMAGE_NT_HEADERS64 *nt = (void *)(head + *(DWORD *)(head + 0x3c));
      size = nt->OptionalHeader.SizeOfImage;
      image = (BYTE *)LoadLibraryExA(values[1], NULL, DONT_RESOLVE_DLL_REFERENCES);
      if (!image) return printf("não carregou: %lu\n", GetLastError()), TerminateProcess(process, 0), 1;
      seen = calloc(size, 1);
      IMAGE_DATA_DIRECTORY table = nt->OptionalHeader.DataDirectory[3];
      entries = (void *)(image + table.VirtualAddress);
      entryCount = table.Size / sizeof *entries;
      // stops at the start of the program
      BYTE stop = 0xcc;
      DWORD64 at = base + nt->OptionalHeader.AddressOfEntryPoint;
      WriteProcessMemory(process, (void *)at, &stop, 1, NULL);
      FlushInstructionCache(process, (void *)at, 1);
    } else if (event.dwDebugEventCode == EXIT_PROCESS_DEBUG_EVENT) {
      done = 1;
    } else if (event.dwDebugEventCode == EXCEPTION_DEBUG_EVENT) {
      DWORD code = event.u.Exception.ExceptionRecord.ExceptionCode;
      if (code == EXCEPTION_BREAKPOINT || code == EXCEPTION_SINGLE_STEP) {
        HANDLE thread = OpenThread(THREAD_ALL_ACCESS, FALSE, event.dwThreadId);
        CONTEXT c = {0};
        c.ContextFlags = CONTEXT_ALL;
        GetThreadContext(thread, &c);
        DWORD entryPoint = *(DWORD *)(image + *(DWORD *)(image + 0x3c) + 24 + 16);
        if (code == EXCEPTION_BREAKPOINT && !stepping && c.Rip - 1 == base + entryPoint) {
          c.Rip--;
          WriteProcessMemory(process, (void *)c.Rip, image + entryPoint, 1, NULL);
          FlushInstructionCache(process, (void *)c.Rip, 1);
          stepping = 1;
        }
        if (stepping) {
          c.Dr7 = 0;
          c.Dr6 = 0;
          if (isCall && (c.Rsp == before.Rsp - 8)) {
            Call *call = &calls[depth++];
            call->place = c.Rsp;
            ReadProcessMemory(process, (void *)c.Rsp, &call->back, 8, NULL);
            registersOf(&before, call->registers);
            call->ours = before.Rip - base >= firstOfProgram;
          }
          while (depth > 0 && c.Rsp > calls[depth - 1].place) depth--;
          isCall = 0;
          if (c.Rip < base || c.Rip >= base + size) { // the system: until it returns
            DWORD64 back = 0;
            ReadProcessMemory(process, (void *)c.Rsp, &back, 8, NULL);
            c.Dr0 = back;
            c.Dr7 = 1;
            c.EFlags &= ~0x100;
          } else {
            DWORD at = (DWORD)(c.Rip - base);
            steps++;
            for (int i = 0; i < endCount; i++) ending |= at == ends[i];
            if (!seen[at] || steps % 7 == 0) {
              distinct += !seen[at];
              seen[at] = 1;
              check(&c);
            }
            const BYTE *b = image + at;
            isCall = b[0] == 0xe8 || (b[0] == 0xff && (b[1] >> 3 & 7) == 2) || (b[0] == 0x41 && b[1] == 0xff && (b[2] >> 3 & 7) == 2);
            c.EFlags |= 0x100;
            before = c;
          }
          c.ContextFlags = CONTEXT_CONTROL | CONTEXT_INTEGER | CONTEXT_DEBUG_REGISTERS;
          SetThreadContext(thread, &c);
          if (steps >= limit || bad > 8) { TerminateProcess(process, 0); stepping = 0; }
        }
        CloseHandle(thread);
      } else answer = DBG_EXCEPTION_NOT_HANDLED;
    }
    ContinueDebugEvent(event.dwProcessId, event.dwThreadId, answer);
  }
  printf("%ld instruções, %ld lugares, %ld voltas, %ld erros\n", steps, distinct, frames, bad);
  return bad ? 1 : 0;
}
