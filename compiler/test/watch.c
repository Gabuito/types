// Para watch.ts: as vistas do código de um programa que troca funções, e o que acontece ao escrever por cada uma e pelo
// arquivo de onde ela veio. Uma linha por vista: "view INÍCIO FIM x|- escreveu|recusou", e uma por arquivo.
#ifdef _WIN32
#include <windows.h>
#include <tlhelp32.h>
#include <stdio.h>
#include <stdlib.h>

// O programa é o processo que um types.exe começou.
static DWORD find_program(void) {
  static PROCESSENTRY32 all[4096];
  HANDLE list = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
  int count = 0;
  all[0].dwSize = sizeof all[0];
  for (BOOL more = Process32First(list, &all[0]); more && count < 4095; more = Process32Next(list, &all[count])) {
    count++;
    all[count].dwSize = sizeof all[0];
  }
  for (int i = 0; i < count; i++)
    for (int k = 0; k < count; k++)
      if (all[i].th32ParentProcessID == all[k].th32ProcessID && !_stricmp(all[k].szExeFile, "types.exe") && _stricmp(all[i].szExeFile, "types.exe")) return all[i].th32ProcessID;
  return 0;
}

// Uma thread do programa escreve aqui. Diz se algo mudou.
static int changes(HANDLE process, void *place) {
  char before[8], after[8];
  SIZE_T got = 0;
  if (!ReadProcessMemory(process, place, before, 8, &got)) return 1;
  HANDLE thread = CreateRemoteThread(process, 0, 0, (LPTHREAD_START_ROUTINE)(void *)GetSystemTimeAsFileTime, place, 0, 0);
  if (!thread) return 1;
  WaitForSingleObject(thread, 3000);
  return ReadProcessMemory(process, place, after, 8, &got) && memcmp(before, after, 8) != 0;
}

// Tenta abrir para escrever cada arquivo com o nome dos que o compilador faz.
void try_files(void) {
  char folder[600], path[1200];
  WIN32_FIND_DATAA found;
  GetTempPathA(400, folder);
  snprintf(path, sizeof path, "%styp*.tmp", folder);
  HANDLE files = FindFirstFileA(path, &found);
  for (BOOL more = files != INVALID_HANDLE_VALUE; more; more = FindNextFileA(files, &found)) {
    snprintf(path, sizeof path, "%s%s", folder, found.cFileName);
    HANDLE file = CreateFileA(path, GENERIC_WRITE, 7, 0, OPEN_EXISTING, 0, 0);
    printf("file %s %s %lu\n", found.cFileName, file == INVALID_HANDLE_VALUE ? "recusou" : "escreveu", GetLastError());
    if (file != INVALID_HANDLE_VALUE) CloseHandle(file);
  }
}

// Com um número, o próprio programa escreve nessa vista, em outra thread: GetSystemTimeAsFileTime escreve 8 bytes onde
// lhe dizem. WriteProcessMemory não serve, porque muda a proteção antes. Com "arquivos", só olha os arquivos.
int main(int count, char **words) {
  if (count > 1 && !strcmp(words[1], "arquivos")) return try_files(), 0;
  DWORD id = find_program();
  HANDLE process = OpenProcess(PROCESS_ALL_ACCESS, FALSE, id);
  if (!process) return printf("sem programa\n"), 1;
  int chosen = count > 1 ? atoi(words[1]) : -1, view = 0;
  char *first = 0;
  MEMORY_BASIC_INFORMATION about;
  for (char *at = 0; VirtualQueryEx(process, at, &about, sizeof about); at = (char *)about.BaseAddress + about.RegionSize) {
    if (about.State != MEM_COMMIT) continue;
    int runs = (about.Protect & 0xf0) != 0;
    if ((about.Protect & 0xc0) != 0) printf("both %p\n", about.BaseAddress);
    if (first == 0 && runs) { // o programa é o que está no menor endereço dos executáveis de 64 bits
      IMAGE_DOS_HEADER head;
      SIZE_T got;
      if (about.Type != MEM_IMAGE || !ReadProcessMemory(process, about.AllocationBase, &head, sizeof head, &got) || head.e_magic != 0x5a4d) continue;
      first = about.AllocationBase;
    }
    int isImage = about.AllocationBase == first && runs;
    int isUnit = about.Type == MEM_MAPPED && first != 0 && (char *)about.BaseAddress > first && (char *)about.BaseAddress - first < 0x80000000LL && about.Protect != PAGE_NOACCESS;
    if (!isImage && !isUnit) continue;
    printf("view %p %p %s %lx\n", about.BaseAddress, (char *)about.BaseAddress + about.RegionSize, runs ? "x" : "-", about.Protect);
    if (view++ == chosen) {
      void *free_page = VirtualAllocEx(process, 0, 4096, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);
      if (!changes(process, free_page)) return printf("a escrita não funciona nem onde pode\n"), 1;
      printf(changes(process, about.BaseAddress) ? "escreveu\n" : "recusou\n");
      return 0;
    }
  }
  try_files();
  return 0;
}
#else
#define _GNU_SOURCE
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/mman.h>
#include <sys/uio.h>
#include <unistd.h>

int main(int count, char **words) {
  int id = atoi(words[1]);
  char path[200], line[1000], name[600], how[8];
  snprintf(path, sizeof path, "/proc/%d/maps", id);
  FILE *maps = fopen(path, "r");
  if (!maps) return printf("sem programa\n"), 1;
  while (fgets(line, sizeof line, maps)) {
    unsigned long start, end, offset, node;
    unsigned major, minor;
    name[0] = 0;
    sscanf(line, "%lx-%lx %7s %lx %x:%x %lu %599[^\n]", &start, &end, how, &offset, &major, &minor, &node, name);
    if (how[1] == 'w' && how[2] == 'x') printf("both %lx\n", start);
    if (strstr(name, "memfd:") == 0) {
      if (how[2] == 'x' && name[0] != '[') printf("both %lx %s\n", start, name); // código que não veio de um arquivo do comando
      continue;
    }
    char byte = 0;
    struct iovec here = { &byte, 1 }, there = { (void *)start, 1 };
    process_vm_readv(id, &here, 1, &there, 1, 0);
    // Ao contrário de /proc/N/mem, respeita a proteção de cada vista.
    int wrote = process_vm_writev(id, &here, 1, &there, 1, 0) == 1;
    printf("view %lx %lx %c %s\n", start, end, how[2], wrote ? "escreveu" : "recusou");
    snprintf(path, sizeof path, "/proc/%d/map_files/%lx-%lx", id, start, end);
    int file = open(path, O_RDWR);
    if (file < 0) { printf("file %lx fechado\n", start); continue; }
    int changed = pwrite(file, &byte, 1, offset) == 1 || ftruncate(file, 0) == 0 || mmap(0, 4096, PROT_READ | PROT_WRITE, MAP_SHARED, file, 0) != MAP_FAILED;
    printf("file %lx %s\n", start, changed ? "escreveu" : "recusou");
    close(file);
  }
  return 0;
}
#endif
