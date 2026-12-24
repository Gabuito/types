; Layout shared by the compiler and by the runtime blob that it copies into every program.
;
; Program image, contiguous in memory:
;   [data region, DATA_SIZE bytes, RW][text: runtime blob | user code | constants, RX]
; The runtime reaches its data at a fixed negative distance from its own first byte.
; Only the first DATA_FILE bytes of the data region are stored in a binary.

%define DATA_SIZE   0x20000
%define DATA_FILE   0x1000

; Object header, shared by arrays and strings: length, then 8 unused bytes that keep the
; elements aligned to 16.
%define OBJ_LEN     0
%define OBJ_DATA    16

; --- data region ---
%define OUTBUF_SIZE 0x10000

; Name, address and size in bytes, in the order of the addresses. Fields that overlap do not assemble.
%assign FIELDS_END 0
%macro field 3
  %if %2 < FIELDS_END
    %error "a field of the data region overlaps the one before it"
  %endif
  %assign FIELDS_END %2 + (%3)
  %if FIELDS_END > DATA_SIZE
    %error "a field ends after the data region"
  %endif
  %define %1 %2
%endmacro

field D_IAT,       0x000, 0x180        ; Windows: imported function addresses
field D_IMPORT,    0x180, 0x680        ; Windows: import directory and names
field D_MAIN,      0x800, 8            ; q: offset of the user's main from the start of text
field D_FILE,      0x808, 8            ; q: offset of the source file name (string object) from text
field D_DEBUG,     0x810, 8            ; q: 1 = built with --debug-alloc
field D_NEEDSSE42, 0x818, 8            ; q: 1 = the program declares cpu.sse42
; the fields below are zero in the file
field D_ARGS,      0x820, 8            ; Linux: argc and argv; 0 = no arguments
field D_OUTLEN,    0x828, 8            ; bytes waiting in the output buffer
field D_LIVE,      0x830, 8            ; bytes of elements currently allocated
field D_PEAK,      0x838, 8
field D_COUNT,     0x840, 8            ; calls to alloc
field D_FAILAT,    0x848, 8            ; allocation that must fail (0 = none)
field D_CHUNK,     0x850, 8            ; small-block allocator: next free byte
field D_CHUNKEND,  0x858, 8
field D_HEAP,      0x860, 8            ; q: offset of the managed part of the runtime, 0 = not in use
field D_TLS,       0x868, 8            ; Windows: place of TlsAlloc where each thread keeps the address
                                       ; of its heap. Linux: 1 = fs belongs to the C library
field D_MOVING,    0x870, 8            ; q: offset of the list of the addresses that are in the text, for
                                       ; the loader of host.inc: how many, and the offset of each. 0 = none
field D_FRAMES,    0x878, 8            ; q: offset of the list of functions for overflow.inc, 0 = none
field D_FREE,      0x880, 16*8         ; free lists, one per size class (16 classes)
field D_ENV,       0x900, 8            ; Linux: environment
field D_INBUF,     0x908, 8            ; input read before it was asked for: a u8 array,
field D_INPOS,     0x910, 8            ; what was used of it,
field D_INEND,     0x918, 8            ; and what there is
field D_PIPE,      0x920, 8            ; Linux: what SIGPIPE did when the program started
field D_FAILURE,   0x928, 8            ; Windows: GetLastError after the last #call
field D_SECRET,    0x940, 4*8          ; 4 q: see hash.inc
field D_THROWN,    0x960, 8            ; the fields of the error on its way to a catch: see 05-errors.ty
field D_AHEAD,     0x970, OBJ_DATA + 1 ; the array of D_INBUF when one byte is enough
field D_CALLER,    0x990, 8            ; rsp when the program last called the runtime
field D_OUTBUF,    0x1000, OUTBUF_SIZE
field D_ALERT,     0x12000, DATA_SIZE - 0x12000 ; Linux: the stack where a stack overflow is reported

; --- Windows imports, in IAT order ---
%define I_ExitProcess      0x00
%define I_GetStdHandle     0x08
%define I_WriteFile        0x10
%define I_ReadFile         0x18
%define I_VirtualAlloc     0x20
%define I_VirtualFree      0x28
%define I_CloseHandle      0x30
%define I_GetEnvA          0x38
%define I_GetFileSizeEx    0x40
%define I_CreateFileW      0x48
%define I_GetFileType      0x50
%define I_GetCommandLineW  0x58
%define I_WideToBytes      0x60
%define I_BytesToWide      0x68
%define I_GetTempPathW     0x70
%define I_GetTempFileNameW 0x78
%define I_DeleteFileW      0x80
%define I_CreateProcessW   0x88
%define I_WaitObject       0x90
%define I_GetExitCode      0x98
%define I_CreateJobW       0xa0
%define I_SetJob           0xa8
%define I_AssignJob        0xb0
%define I_AddHandler       0xb8
%define I_Terminate        0xc0
%define I_CreateMapping    0xc8
%define I_MapView          0xd0
%define I_UnmapView        0xd8
%define I_GetModuleFileName 0xe0
%define I_GetStartupInfo   0xe8
%define I_VirtualProtect   0xf0
%define I_InitAttributes   0xf8
%define I_SetAttribute     0x100
%define I_TlsAlloc         0x108
%define I_TlsSetValue      0x110
%define I_LoadLibrary      0x118
%define I_GetProcAddress   0x120
%define I_StackGuarantee   0x128
%define I_COUNT            38
%if I_COUNT*8 > D_IMPORT - D_IAT
  %error "the imported addresses do not fit before D_IMPORT"
%endif

; --- runtime entry points: offsets inside the text, ENTRY_SIZE bytes apart ---
%define ENTRY_SIZE    16
%define RT_START      0x00      ; process entry point
%define RT_RUN        0x10      ; runner entry: rsi = environment (Linux)
%define RT_WRITE_I64  0x20      ; rax
%define RT_WRITE_U64  0x30      ; rax
%define RT_WRITE_BOOL 0x40      ; rax
%define RT_WRITE_STR  0x50      ; rax = object
%define RT_NEWLINE    0x60
%define RT_ALLOC      0x70      ; rax = length, rcx = log2(element size); returns rax = object or 0
%define RT_FREE       0x80      ; rax = object, or 0 for nothing to do; rcx = log2(element size)
%define RT_READ       0x90      ; rax = u8 array; returns rax = bytes read, or -1
%define RT_F2I        0xa0      ; xmm0 to signed rax; carry set if out of range
%define RT_F2U        0xb0      ; xmm0 to unsigned rax; carry set if out of range
%define RT_U2F        0xc0      ; unsigned rax to xmm0
%define RT_DEFECT     0xd0      ; eax = kind, edx = line, ecx = column; does not return
%define RT_READ_ALL   0xe0      ; the same, but -2 if something was left in the input
%define RT_ENTRIES    15
%define RT_HOST       RT_ENTRIES*ENTRY_SIZE ; q: size of the runtime without the host functions, which
                                ; come last and are copied only into programs that use them
%define RT_LOADER     RT_HOST + 8 ; q: entry point of a Windows program that uses them

; host functions: ENTRY_SIZE bytes apart, from the offset in RT_HOST. Arguments and result follow the
; convention of Types functions, but a failure returns any nonzero edx.
%define HOST_ENTRIES  7
; After their table, a word with the size of the runtime without the managed part, which comes
; last. It starts with a table too: the entries of managed.inc.
%define MANAGED_CODE       15
%define MANAGED_FUNCTIONS  35

; --- kinds of defect: D0001 is kind 1 ---
%define DEF_BOUNDS   1
%define DEF_OVERFLOW 2
%define DEF_DIVZERO  3
%define DEF_CONVERT  4
%define DEF_SHIFT    5
%define DEF_STACK    7

%define STACK_LEFT   0x10000            ; Windows: kept to report a stack overflow

%define EXIT_DEFECT  101
%define EXIT_NOCPU   102
%define EXIT_EXHAUSTED 105
%define EXIT_OUTPUT  106

; why os_write could not write everything
%define OS_FAILED    1
%define OS_CLOSED    2                  ; nobody reads the pipe any more

; Windows executable: header | first page of the data region | text
%define PE_BASE     0x140000000
%define PE_HEADER   0x200
%define PE_DATA     0x1000              ; relative to the base, like the two below
%define PE_TEXT     PE_DATA + DATA_SIZE
%define ALIGN_UP(x, a) (((x) + (a) - 1) / (a) * (a))

%define PE_COFF     0x40
%define PE_OPT      PE_COFF + 24
%define PE_SECTIONS PE_OPT + 240
%define PE_CODE_AT  PE_OPT + 4          ; size of code
%define PE_ENTRY_AT PE_OPT + 16
%define PE_IMAGE_AT PE_OPT + 56         ; size of image
%define PE_VSIZE_AT PE_SECTIONS + 40 + 8
%define PE_RSIZE_AT PE_SECTIONS + 40 + 16
%define PE_MARK_AT  8                   ; in a part of the header that the system ignores
%define PE_MARK     0x0100305345505954  ; "TYPES0", 0, 1: this layout, for the loader of host.inc
