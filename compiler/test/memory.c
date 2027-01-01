// Começa um programa em um conjunto de processos do Windows com um limite de memória, para memory.ts.
// Uso: job.exe processo|conjunto bytes programa [argumentos]; termina com o código do programa.
#include <windows.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(int count, char **values) {
  if (count < 4) return 2;
  JOBOBJECT_EXTENDED_LIMIT_INFORMATION limits = {0};
  int whole = strcmp(values[1], "conjunto") == 0;
  limits.BasicLimitInformation.LimitFlags = whole ? JOB_OBJECT_LIMIT_JOB_MEMORY : JOB_OBJECT_LIMIT_PROCESS_MEMORY;
  limits.JobMemoryLimit = limits.ProcessMemoryLimit = strtoull(values[2], NULL, 10);
  HANDLE job = CreateJobObjectA(NULL, NULL);
  if (!SetInformationJobObject(job, JobObjectExtendedLimitInformation, &limits, sizeof limits)) return 3;
  char line[4096] = "";
  for (int i = 3; i < count; i++) snprintf(line + strlen(line), sizeof line - strlen(line), "\"%s\" ", values[i]);
  STARTUPINFOA start = {sizeof start};
  PROCESS_INFORMATION made;
  if (!CreateProcessA(NULL, line, NULL, NULL, TRUE, CREATE_SUSPENDED, NULL, NULL, &start, &made)) return 4;
  if (!AssignProcessToJobObject(job, made.hProcess)) return 5;
  // O Wine 9 aceita o limite e não o guarda.
  JOBOBJECT_EXTENDED_LIMIT_INFORMATION kept = {0};
  QueryInformationJobObject(job, JobObjectExtendedLimitInformation, &kept, sizeof kept, NULL);
  if (kept.BasicLimitInformation.LimitFlags != limits.BasicLimitInformation.LimitFlags) return TerminateProcess(made.hProcess, 0), 6;
  ResumeThread(made.hThread);
  WaitForSingleObject(made.hProcess, INFINITE);
  DWORD code = 7;
  GetExitCodeProcess(made.hProcess, &code);
  return (int)code;
}
