// Starts a program, creates in it a thread that the runtime did not prepare and that handles an invalid access, and lets it
// go on, for overflow.ts. Usage: overflow.exe program; ends with 0 if the thread and the program ended well.
#include <windows.h>
#include <stdio.h>

int main(int count, char **values) {
  if (count < 2) return 2;
  SECURITY_ATTRIBUTES kept = {sizeof kept, NULL, TRUE};
  HANDLE in, feed, said, out;
  if (!CreatePipe(&in, &feed, &kept, 0) || !CreatePipe(&said, &out, &kept, 0)) return 3;
  SetHandleInformation(feed, HANDLE_FLAG_INHERIT, 0);
  SetHandleInformation(said, HANDLE_FLAG_INHERIT, 0);
  STARTUPINFOA start = {sizeof start};
  start.dwFlags = STARTF_USESTDHANDLES;
  start.hStdInput = in;
  start.hStdOutput = out;
  start.hStdError = GetStdHandle(STD_ERROR_HANDLE);
  PROCESS_INFORMATION made;
  char line[1024];
  snprintf(line, sizeof line, "\"%s\"", values[1]);
  if (!CreateProcessA(NULL, line, NULL, NULL, TRUE, 0, NULL, NULL, &start, &made)) return 4;
  CloseHandle(in);
  CloseHandle(out);
  char byte;
  DWORD got;
  if (!ReadFile(said, &byte, 1, &got, NULL)) return 5; // already past the start
  // IsBadCodePtr handles the invalid access and returns 1. kernel32 is at the same address in all processes.
  LPTHREAD_START_ROUTINE length = (LPTHREAD_START_ROUTINE)(void *)GetProcAddress(GetModuleHandleA("kernel32.dll"), "IsBadCodePtr");
  HANDLE thread = CreateRemoteThread(made.hProcess, NULL, 0, length, (void *)8, 0, NULL);
  if (thread == NULL) return 6;
  DWORD code = 7;
  WaitForSingleObject(thread, 60000);
  GetExitCodeThread(thread, &code);
  if (code != 1) return fprintf(stderr, "a thread terminou com %lx\n", code), TerminateProcess(made.hProcess, 9), 7;
  WriteFile(feed, "b\n", 2, &got, NULL);
  CloseHandle(feed);
  WaitForSingleObject(made.hProcess, 60000);
  GetExitCodeProcess(made.hProcess, &code);
  if (code != 0) return fprintf(stderr, "o programa terminou com %lx\n", code), 8;
  return 0;
}
