; Executable headers. The compiler itself and the programs it writes share one layout:
;   header | first DATA_FILE bytes of the data region | text
; The entry point is the first byte of the text. %1 = size of the text in bytes.

%define ELF_BASE    0x400000
%define ELF_HEADER  0x1000
%define ELF_DATA    ELF_BASE + 0x1000
%define ELF_TEXT    ELF_DATA + DATA_SIZE

%macro ELF_IMAGE 1
%%start:
        db      0x7f, "ELF", 2, 1, 1, 0
        dq      0
        dw      2, 62                   ; executable, x86-64
        dd      1
        dq      ELF_TEXT
        dq      64                      ; program headers
        dq      0
        dd      0
        dw      64, 56, 3, 0, 0, 0
        ; data
        dd      1, 6
        dq      0x1000, ELF_DATA, ELF_DATA, DATA_FILE, DATA_SIZE, 0x1000
        ; text; its file size is at ELF_SIZE_AT and its memory size 8 bytes later
        dd      1, 5
        dq      0x1000 + DATA_FILE, ELF_TEXT, ELF_TEXT, %1, %1, 0x1000
        ; stack not executable
        dd      0x6474e551, 6
        dq      0, 0, 0, 0, 0, 16
        times   ELF_HEADER-($-%%start) db 0
%endmacro
%define ELF_SIZE_AT 64 + 56 + 32

%define PE_BASE     0x140000000
%define PE_HEADER   0x200
%define PE_DATA     0x1000              ; relative to the base, like the two below
%define PE_TEXT     PE_DATA + DATA_SIZE
%define ALIGN_UP(x, a) (((x) + (a) - 1) / (a) * (a))

%define PE_COFF     0x40
%define PE_OPT      PE_COFF + 24
%define PE_SECTIONS PE_OPT + 240
%define PE_CODE_AT  PE_OPT + 4          ; size of code
%define PE_IMAGE_AT PE_OPT + 56         ; size of image
%define PE_VSIZE_AT PE_SECTIONS + 40 + 8
%define PE_RSIZE_AT PE_SECTIONS + 40 + 16

%macro PE_IMAGE 1
%%start:
        db      "MZ"
        times   0x3c-2 db 0
        dd      PE_COFF
        db      "PE", 0, 0
        dw      0x8664, 2
        dd      0, 0, 0
        dw      240, 0x0023             ; large addresses, executable, no relocations
        dw      0x20b, 0
        dd      ALIGN_UP(%1, 0x200), DATA_FILE, 0
        dd      PE_TEXT, PE_TEXT
        dq      PE_BASE
        dd      0x1000, 0x200
        dw      6, 0, 0, 0, 6, 0
        dd      0, ALIGN_UP(PE_TEXT + %1, 0x1000), PE_HEADER, 0
        dw      3, 0x8100               ; console; data is never executable
        dq      0x800000, 0x10000, 0x100000, 0x1000
        dd      0, 16
        dd      0, 0
        dd      PE_DATA + D_IMPORT, 40
        times   10 dq 0
        dd      PE_DATA + D_IAT, I_COUNT*8 + 8
        times   3 dq 0
        db      ".data", 0, 0, 0
        dd      DATA_SIZE, PE_DATA, DATA_FILE, PE_HEADER, 0, 0, 0, 0xc0000040
        db      ".text", 0, 0, 0
        dd      %1, PE_TEXT, ALIGN_UP(%1, 0x200), PE_HEADER + DATA_FILE, 0, 0, 0, 0x60000020
        times   PE_HEADER-($-%%start) db 0
%endmacro

%macro IMPORT_NAMES 1
  %1 ExitProcess
  %1 GetStdHandle
  %1 WriteFile
  %1 ReadFile
  %1 VirtualAlloc
  %1 VirtualFree
  %1 CloseHandle
  %1 GetEnvironmentVariableA
  %1 GetFileSizeEx
  %1 CreateFileW
  %1 GetFileType
  %1 GetCommandLineW
  %1 WideCharToMultiByte
  %1 MultiByteToWideChar
  %1 GetTempPathW
  %1 GetTempFileNameW
  %1 DeleteFileW
  %1 CreateProcessW
  %1 WaitForSingleObject
  %1 GetExitCodeProcess
  %1 CreateJobObjectW
  %1 SetInformationJobObject
  %1 AssignProcessToJobObject
  %1 AddVectoredExceptionHandler
  %1 TerminateProcess
  %1 TlsAlloc
  %1 TlsSetValue
%endmacro

%macro IAT_ENTRY 1
        dq      PE_DATA + %$n_%1 - %$base
%endmacro
%macro NAME_ENTRY 1
%$n_%1: dw      0
        db      %str(%1), 0
%endmacro

; The start of the data region of a Windows program, up to D_MAIN.
%macro WINDOWS_DATA 0
  %push imports
%$base:
        IMPORT_NAMES IAT_ENTRY
        times   D_IMPORT-($-%$base) db 0
        dd      PE_DATA + %$ilt - %$base, 0, 0, PE_DATA + %$dll - %$base, PE_DATA + D_IAT
        times   5 dd 0
        align   8, db 0
%$ilt:  IMPORT_NAMES IAT_ENTRY
        dq      0
%$dll:  db      "kernel32.dll", 0
        IMPORT_NAMES NAME_ENTRY
        times   D_MAIN-($-%$base) db 0
  %pop
%endmacro
