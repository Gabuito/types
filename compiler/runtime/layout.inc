; Layout shared by the compiler and by the runtime blob that it copies into every program.
;
; Program image, contiguous in memory, with the access that each part has:
;   constants of the runtime   R    CONST_SIZE bytes, with the imports of a Windows program
;   data region                RW   DATA_SIZE bytes, zero when the program starts: not in the file
;   text                       RX   parts of the runtime, then the code of the program
;   constants of the program   R    from the next page on
; The runtime reaches its constants and its data at fixed negative distances from its first byte.

%define CONST_SIZE  0x1000
%define DATA_SIZE   0x20000
%define TEXT_AT     (CONST_SIZE + DATA_SIZE)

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

field D_ARGS,      0x820, 8            ; Linux: argc and argv; 0 = no arguments
field D_OUTLEN,    0x828, 8            ; bytes waiting in the output buffer
field D_LIVE,      0x830, 8            ; bytes of elements currently allocated
field D_PEAK,      0x838, 8
field D_COUNT,     0x840, 8            ; calls to alloc
field D_FAILAT,    0x848, 8            ; allocation that must fail (0 = none)
field D_CHUNK,     0x850, 8            ; small-block allocator: next free byte
field D_CHUNKEND,  0x858, 8
field D_TLS,       0x868, 8            ; Windows: place of TlsAlloc where each thread keeps the address
                                       ; of its heap. Linux: 1 = fs belongs to the C library
field D_FREE,      0x880, 16*8         ; free lists, one per size class (16 classes)
field D_ENV,       0x900, 8            ; Linux: environment
field D_INBUF,     0x908, 8            ; input read before it was asked for: a u8 array,
field D_INPOS,     0x910, 8            ; what was used of it,
field D_INEND,     0x918, 8            ; and what there is
field D_PIPE,      0x920, 8            ; Linux: what SIGPIPE did when the program started
field D_FAILURE,   0x928, 8            ; Windows: GetLastError after the last #call
field D_SECRET,    0x940, 4*8          ; 4 q: see hash.inc
field D_THROWN,    0x960, 8            ; the fields of the error on its way to a catch: see errors.ty
field D_AHEAD,     0x970, OBJ_DATA + 1 ; the array of D_INBUF when one byte is enough
field D_CALLER,    0x990, 8            ; rsp when the program last called the runtime
field D_FAULTED,   0x998, 8            ; Windows: 1 after an access that is not valid
field D_SITE,      0x9a0, 8            ; where the program last called a function of std that can say that
                                       ; it was called in the wrong way: file << 46 | line << 23 | column
field D_DETAIL,    0x9a8, 8            ; what the defect also says: a string, or 0
field D_EAGER,     0x9b0, 8            ; 1 = each line that the program writes goes out at once
field D_BELL,      0x9b8, 8            ; Linux: what #onStop rings
field D_STOPS,     0x9c0, 8            ; how many times someone asked the program to end, after #onStop
field D_RETURN,    0x9c8, 8            ; after a stack overflow, where the last call would return to, or 0:
                                       ; it is at D_CALLER, as of any call of the runtime
field D_UNIT,      0x9d0, 8            ; types run --watch: the table of the functions, or 0: see live.inc
field D_ACTIVE,    0x9d8, 8            ; and how many calls of each one did not return, 4 bytes each
field D_FRAMES,    0x9e0, 8            ; the list where frame_of looked last
field D_OUTBUF,    0x1000, OUTBUF_SIZE
field D_BYTES,     0x11000, 256*32     ; the strings of one byte: see text_slice
field D_ALERT,     0x13000, DATA_SIZE - 0x13000 ; Linux: the stack where a stack overflow is reported

; --- constants of the runtime ---
; In the file that build.sh makes, the first IMPORTS_SIZE bytes are the plan: what the compiler
; needs to know about the runtime. In a program the imports are there.
%define IMPORTS_AT   0x000      ; import directory, one entry for each library and a blank one
%define IAT_AT       0x078      ; addresses, which the system fills in: for each library, those of
                                ; the functions that the program uses, in the order below, and a 0.
                                ; Then the same list again, for names, and the names
%define IMPORTS_SIZE 0xc00
%define C_MAIN       0xc08      ; q: offset of the user's main from the start of text
%define C_FILE       0xc10      ; q: offset of the source file name (string object) from text
%define C_DEBUG      0xc18      ; q: 1 = built with --debug-alloc
%define C_NEEDSSE42  0xc20      ; q: 1 = the program declares cpu.sse42
%define C_HEAP       0xc28      ; q: offset of the managed part of the runtime, 0 = not in use
%define C_IMPORTS    0xc30      ; q: bit i = the function I_... = i is imported
%define C_NETWORK    0xc48      ; q: the same, for those from 64 on
%define C_POWERS     0xc38      ; q: offset from text of the powers of ten, if they are there
%define C_FRAMES     0xc40      ; q: offset from text of the list of functions for overflow.inc, 0 = none
; Only with types run --watch, for live.inc:
%define C_UNIT       0xc50      ; q: offset from text of the first table
%define C_FIRST      0xc58      ; q: and of the user's main
%define C_ACTIVE     0xc60      ; q: bytes for the counts of D_ACTIVE
%define C_WIRE       0xc68      ; q: where the compiler asks
%define C_ANSWER     0xc70      ; q: Windows: where it waits for the answer
%define C_FIXED      0xc80      ; from here on, the constants of the runtime

; The plan: double words.
%define PLAN_TEXT    0x00       ; size of the runtime
%define PLAN_POWERS  0x04       ; where they are in this file, and their size
%define PLAN_SITES   0x0c       ; where the calls to Windows are in this file, and how many: in each
                                ; double word, the offset in the text of the 32-bit distance to the
                                ; address, and I_... in the highest 8 bits
%define PLAN_HOST    0x14       ; the table of host functions, in the text
%define PLAN_MANAGED 0x18       ; the table of managed.inc
%define PLAN_PARTS   0x1c       ; where each part of the text starts

; Parts of the text, in this order. The compiler puts in a program only those that it uses, always
; at the same place: int3 fills in for the others, and nothing for those after the last.
%define PART_BASE    0
%define PART_MEMORY  1          ; alloc and free, and pages from the system
%define PART_INPUT   2
%define PART_ENV     3          ; environment variables, for --debug-alloc
%define PART_MANAGED 4
%define PART_COPY    5          ; copy
%define PART_HASH    6          ; keys of Map and Set
%define PART_SYSTEM  7          ; what the library and the compiler use to ask the system for something
%define PART_STOP    8          ; asked to end, for serve
%define PART_HOST    9          ; table of the host functions, and those that write
%define PART_ARGS    10
%define PART_FILES   11
%define PART_RUN     12         ; needs FILES and MEMORY
%define PART_LIVE    13         ; for types run --watch; needs MEMORY
%define PARTS        14

; --- functions of Windows, by number ---
%define I_ExitProcess       0
%define I_GetStdHandle      1
%define I_WriteFile         2
%define I_ReadFile          3
%define I_VirtualAlloc      4
%define I_VirtualFree       5
%define I_CloseHandle       6
%define I_GetEnvA           7
%define I_GetFileSizeEx     8
%define I_CreateFileW       9
%define I_GetFileType       10
%define I_GetCommandLineW   11
%define I_WideToBytes       12
%define I_BytesToWide       13
%define I_GetTempPathW      14
%define I_GetTempFileNameW  15
%define I_DeleteFileW       16
%define I_CreateProcessW    17
%define I_WaitObject        18
%define I_GetExitCode       19
%define I_CreateJobW        20
%define I_SetJob            21
%define I_AssignJob         22
%define I_AddHandler        23
%define I_Terminate         24
%define I_InitAttributes    25
%define I_SetAttribute      26
%define I_TlsAlloc          27
%define I_TlsSetValue       28
%define I_FinalPath         29
%define I_FindFirst         30
%define I_FindNext          31
%define I_FindClose         32
%define I_FileInfo          33
%define I_StackGuarantee    34
; those that only the library calls: std/internal/system-windows.ty and launch-windows.ty have these numbers too
%define I_GetTime           35
%define I_GetTicks          36
%define I_GetTickRate       37
%define I_Sleep             38
%define I_GetEnvW           39
%define I_FlushFile         40
%define I_CreateFolder      41
%define I_RemoveFolder      42
%define I_MoveFile          43
%define I_SetFileInfo       44
%define I_GetAttributes     45
%define I_CreatePipe        46
%define I_PeekPipe          47
%define I_SetPipe           48
%define I_TerminateJob      49
%define I_ResumeThread      50
%define I_FullPath          51
%define I_SetStopHandler    52
%define I_ReOpen            53
%define I_KERNEL            54      ; those before are from kernel32.dll
%define I_GenRandom         54      ; bcrypt.dll
%define I_SECURITY          55      ; those from here on are from advapi32.dll
%define I_GetSecurity       55
%define I_SetSecurity       56
; From 57 on, they are from ws2_32.dll: see std/internal/net-windows.ty. The runtime calls none, and
; a program that imports all the others does not have them for that.
; These, only for types run --watch, are from kernel32.dll again.
%define I_CreateThread      78
%define I_CreateMapping     79
%define I_MapView           80
; Where the address of each is in a program that imports them all. The compiler puts there the right one.
%define SLOT(i) (IAT_AT + 8*((i) + ((i) >= I_KERNEL) + ((i) >= I_SECURITY)))

; --- runtime entry points: offsets inside the text, ENTRY_SIZE bytes apart ---
%define ENTRY_SIZE    16
%define RT_START      0x00      ; process entry point
%define RT_RUN        0x10      ; runner entry: rsi = environment (Linux)
%define RT_WRITE_I64  0x20      ; rax
%define RT_WRITE_U64  0x30      ; rax
%define RT_WRITE_BOOL 0x40      ; rax
%define RT_WRITE_STR  0x50      ; rax = object
%define RT_NEWLINE    0x60
%define RT_ALLOC      0x70      ; rax = length, rcx = bytes of an element; returns rax = object or 0
%define RT_FREE       0x80      ; rax = object, or 0 for nothing to do; rcx = bytes of an element
%define RT_READ       0x90      ; rax = u8 array; returns rax = bytes read, or -1
%define RT_F2I        0xa0      ; xmm0 to signed rax; carry set if out of range
%define RT_F2U        0xb0      ; xmm0 to unsigned rax; carry set if out of range
%define RT_U2F        0xc0      ; unsigned rax to xmm0
%define RT_DEFECT     0xd0      ; eax = kind, edx = line, ecx = column; does not return
%define RT_READ_ALL   0xe0      ; the same, but -2 if something was left in the input
%define RT_ENTRIES    15

; host functions: ENTRY_SIZE bytes apart. Arguments and result follow the convention of Types functions,
; but a failure returns any nonzero edx.
%define HOST_ENTRIES  5
; the entries of managed.inc
%define MANAGED_CODE       19
%define MANAGED_FUNCTIONS  44

; what std keeps a file or connection in, which close_resource reads: two references, and then
%define RESOURCE_HANDLE    24
%define RESOURCE_CLOSER    32       ; Windows: the function that closes it, or 0 for CloseHandle

; --- kinds of defect: D0001 is kind 1 ---
%define DEF_BOUNDS   1
%define DEF_OVERFLOW 2
%define DEF_DIVZERO  3
%define DEF_CONVERT  4
%define DEF_SHIFT    5
%define DEF_STACK    7
%define DEF_ARGUMENT 8                  ; the program breaks a rule of a function of std


%define EXIT_DEFECT  101
%define DEFECT_GREW  10
%define EXIT_NOCPU   102
%define EXIT_EXHAUSTED 105
%define EXIT_OUTPUT  106

; why os_write could not write everything
%define OS_FAILED    1
%define OS_CLOSED    2                  ; nobody reads the pipe any more

; Windows executable, in the file: header | .idata, the constants of the runtime | .text | .rdata,
; the constants of the program. In memory, .data comes before .text.
%define PE_BASE     0x140000000
%define PE_HEADER   0x400
%define PE_CONST    0x1000              ; relative to the base, like the two below
%define PE_DATA     (PE_CONST + CONST_SIZE)
%define PE_TEXT     (PE_CONST + TEXT_AT)
%define ALIGN_UP(x, a) (((x) + (a) - 1) / (a) * (a))

%define PE_COFF     0x80
%define PE_OPT      (PE_COFF + 24)
%define PE_SECTIONS (PE_OPT + 240)
%define PE_SYMBOLS_AT (PE_COFF + 12)      ; where the symbols are in the file
%define PE_CODE_AT  (PE_OPT + 4)          ; size of code
%define PE_INIT_AT  (PE_OPT + 8)          ; size of initialized data
%define PE_ENTRY_AT (PE_OPT + 16)
%define PE_IMAGE_AT (PE_OPT + 56)         ; size of image
%define PE_SUM_AT   (PE_OPT + 64)         ; checksum
%define PE_DIR_AT   (PE_OPT + 112 + 8)    ; q: import directory
%define PE_RSRC_AT  (PE_OPT + 112 + 16)   ; q: resources
%define PE_IAT_AT   (PE_OPT + 112 + 96)   ; q: import addresses
%define PE_TEXT_AT  (PE_SECTIONS + 2*40)  ; header of .text
%define PE_RDATA_AT (PE_SECTIONS + 3*40)
%define PE_LAST_AT  (PE_SECTIONS + 7*40)  ; the resources, in a project

%define STACK_LEFT  0x10000             ; Windows: kept to report a stack overflow
