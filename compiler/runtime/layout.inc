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

; --- thread state ---
; What each thread has of its own: these fields, at distances from the address that THREAD gives, and
; its heap, HP_... in heap.inc, from that address on. Linux: fs points there, unless it belongs to a C
; library, and then they are the thread variables of the executable, which end where fs points. The first
; word there is its own address.
%define TH_SIZE      0x180
%define HP_SIZE      0x950
%define HP_SHARES    216                ; in the heap: handles of what is shared, see thread.inc
%define TH_HEAP      -8                 ; Linux: the address of the heap
%define TH_CALLER    -16                ; Linux: rsp when the program last called the runtime. On Windows it is in
                                        ; ArbitraryUserPointer of the thread: one instruction, and not a search for the
                                        ; place that TlsAlloc gave. The system also writes there, as when it loads a
                                        ; library, so who reads it checks that it is in the stack
%define TH_THROWN    -24                ; the fields of the error on its way to a catch: see errors.ty
%define TH_SITE      -32                ; where the program last called a function of std that can say that
                                        ; it was called in the wrong way: file << 46 | line << 23 | column
%define TH_DETAIL    -40                ; what the defect also says: a string, or 0
%define TH_RETURN    -48                ; after a stack overflow, where the last call would return to, or 0:
                                        ; it is at CALLER, as of any call of the runtime
%define TH_FRAMES    -56                ; the list where frame_of looked last
%define TH_FAILURE   -64                ; Windows: GetLastError after the last #call
%define TH_FAULTED   -72                ; Windows: 1 after an access that is not valid
%define TH_CHUNK     -80                ; small-block allocator: next free byte
%define TH_CHUNKEND  -88
%define TH_FREE      (-88 - 16*8)       ; free lists, one per size class (16 classes)
%define TH_RESULT    -224               ; what a function given to std returned: see #tryRun
%define TH_MARK      -232               ; where #end goes back to, in the stack, or 0: see MK_PREVIOUS
%define TH_OWNS      -240               ; what has an owner in the functions that #tryRun called, for #end to free:
%define TH_OWNED     -248               ; how many there are, each with its address and the bytes of an element, or 0 for a
%define TH_ROOM      -256               ; resource, and how many fit. One that is no longer there is 0
%define TH_HERE      -384               ; for who stops the wait of this thread: see std/internal/stop.ty
%define TH_AT        (TH_HERE + 8)
%define TH_CONTEXT   (TH_HERE + 24)     ; the task or body that runs here, or 0: its first word says if it was cancelled, and
                                        ; the second one is that of the body around it. The third is not 0 if a
                                        ; defect here ends only the task, and not the process
%define TH_FAILED    (TH_HERE + 48)     ; the exit code of the defect that ended what ran here, or 0
%define TH_HOLDS     (TH_HERE + 56)     ; the Mutex that this thread has, or 0
%define TH_RECOVER   (TH_HERE + 64)     ; while a stack overflow is told, the stack of who tells it, or 0
%define TH_GUARD     (TH_HERE + 72)     ; Windows: at the start and after one, where the stack ends, to put the guard page there
%define TH_TIME      (TH_HERE + 80)     ; two words, where the system writes the time: see steadyHere
%define TH_OPEN      (TH_HERE + 96)     ; the last area that this thread opened and that nobody has yet, or 0: see HP_OUTER
%define TH_PENDING   (TH_HERE + 104)    ; the pack that `share` is making a handle for, or 0
%define TH_FIBER     (TH_HERE + 112)    ; the `async` task or body that runs here, F_... below, or 0. Each has a state, and the
                                        ; heap of its thread
%define TH_ANSWER    (TH_HERE + 120)    ; the answer of a server that runs here, A_... below, or 0. The tasks that it starts have it too

; --- what try_run has in the stack, at the address of TH_MARK ---
%define MK_PREVIOUS  0                  ; the mark before this one, or 0
%define MK_OWNED     8                  ; TH_OWNED then
%define MK_HEAP      16
%define MK_OPEN      24                 ; TH_OPEN then
%define MK_FLOATS    32                 ; xmm6 to xmm15 of who called,
%define MK_SIZE      192                ; and after it, its other registers,
%define MK_RETURN    (MK_SIZE + 8*8)    ; and where to return to

; --- an answer, in memory of std/internal/answers.ty, which has the same numbers ---
%define A_LEFT       0                  ; while it does not run, how many bytes are given out until it is measured
%define A_KEEPS      8                  ; what it kept the last time
%define A_STACK      16                 ; where it starts in the stack of the server, 1 if answer_here has to say it, or 0 if it has one of its own
%define A_RELIEF     24                 ; as in a context, and what relieve needs
%define A_NEEDED     32
%define A_HEAP       40                 ; that of the server
%define A_ASKED      48                 ; if it is measured for a large object, its size, or 0

; --- an `async` task ---
; At the end of its stack, after its state. The body of a `scope` that has them also has one, in other memory. What comes
; after these fields is of std/internal/loop.ty, which has the same numbers.
%define F_RSP        0                  ; where its stack is while another one runs,
%define F_STATE      8
%define F_END        16                 ; and where it ends, for the collector
%define F_NEXT       24                 ; in the list of its heap
%define F_PREVIOUS   32
%define F_LIMIT      40                 ; its stack goes down to here, or 0 if the system says it
%define F_BASE       48                 ; what the system gave for it,
%define F_BYTES      56                 ; and its size, or 0
%define F_LOOP       64
%define F_TURNS      72                 ; waits that do not stop it, until the others have their turn
%define F_LOW        80                 ; Windows: the last page of the stack that is in use
%define F_TOP        88                 ; and where it starts
%define F_SIZE       176
%define L_PASS       0                  ; in the address at F_LOOP, a function that gives the others their turn
%define L_INPUT      8                  ; and one that waits for the input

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

; The state of the first thread. A thread that the program opens gets its own from heap_new.
field D_STATE,     0x000, TH_SIZE + HP_SIZE
%define D_THREAD   (D_STATE + TH_SIZE)
field D_LIVE,      0xad0, 8            ; bytes of elements currently allocated
field D_PEAK,      0xad8, 8
field D_COUNT,     0xae0, 8            ; calls to alloc
field D_FAILAT,    0xae8, 8            ; allocation that must fail (0 = none)
field D_HELD,      0xaf0, 8            ; bytes that alloc and the heaps of all the threads have from the system
field D_MOST,      0xaf8, 8            ; and how many they can have, or 0 if nobody looked: see claim
field D_REPAIRER,  0xb00, 8            ; the state of the thread that runs a `repair`, or 0: see claim
field D_TLS,       0xb08, 8            ; Windows: place of TlsAlloc where each thread keeps the address
                                       ; of its state. Linux: 1 = fs belongs to the C library
field D_ARGS,      0xb10, 8            ; Linux: argc and argv; 0 = no arguments
field D_OUTLEN,    0xb18, 8            ; bytes waiting in the output buffer
field D_ENV,       0xb70, 8            ; Linux: environment
field D_INBUF,     0xb78, 8            ; input read before it was asked for: a u8 array,
field D_INPOS,     0xb80, 8            ; what was used of it,
field D_INEND,     0xb88, 8            ; and what there is
field D_PIPE,      0xb90, 8            ; Linux: what SIGPIPE did when the program started
field D_SECRET,    0xbb0, 4*8          ; 4 q: see hash.inc
field D_AHEAD,     0xbe0, OBJ_DATA + 1 ; the array of D_INBUF when one byte is enough
field D_EAGER,     0xc20, 8            ; 1 = each line that the program writes goes out at once
field D_BELL,      0xc28, 8            ; Linux: what #onStop rings
field D_STOPS,     0xc30, 8            ; how many times someone asked the program to end, after #onStop
field D_UNIT,      0xc40, 8            ; types run --watch: the table of the functions, or 0: see live.inc. Src/image.ty repeats these two places
field D_ACTIVE,    0xc48, 8            ; and how many calls of each one did not return, 4 bytes each
field D_THREADED,  0xc50, 8            ; 1 = the program opened a thread or called #tryRun, at some time: see task.inc
field D_ENDING,    0xc58, 8            ; the state of the thread that is ending the process, or 0
field D_WRITER,    0xc60, 8            ; the state of the thread that is writing to the output, or 0
field D_READER,    0xc68, 8            ; and of the one that is reading the input
field D_COMMON,    0xc70, 16*8         ; blocks that threads freed, for any of them: one list per size class
field D_PLACE,     0xcf0, 8            ; Windows: how many areas got a place after the first one
field D_DRAWING,   0xcf8, 8            ; 1 = some thread is drawing D_SECRET
field D_AREAS,     0xd00, 8            ; how many heaps there are, besides the first one and those that are frozen
field D_CYCLE,     0xd08, 8            ; how many times a heap was made or collected, about: see HP_CYCLE
field D_SERIAL,    0xd10, 8            ; how many packs have a number: see PK_SERIAL
field D_CHUNKS,    0xd18, 8            ; what threads that ended left of their chunks: the address of the next one, and the end of this one
field D_LOT,       0xd20, 8            ; where `async` tasks wait for a number to change, or 0 if there was none: see std/internal/loop.ty
field D_OUTBUF,    0x1000, OUTBUF_SIZE
field D_BYTES,     0x11000, 256*32     ; the strings of one byte: see text_slice
field D_ALERT,     0x13000, DATA_SIZE - 0x13000 ; Linux: the stack where a stack overflow is reported

; --- constants of the runtime ---
; In the file that build.sh makes, the first IMPORTS_SIZE bytes are the plan: what the compiler
; needs to know about the runtime. In a program the imports are there.
%define IMPORTS_AT   0x000      ; import directory, one entry for each library and a blank one
%define IAT_AT       0x090      ; addresses, which the system fills in: for each library, those of
                                ; the functions that the program uses, in the order below, and a 0.
                                ; Then the same list again, for names, unless there is no room for it, and the names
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
; For any program:
%define C_CLOCK      0xc78      ; q: offset from text of PART_STATS, 0 = nobody asks how long the collections take
%define C_SHARE      0xc80      ; q: offset from text of PART_TASK, 0 = the program does not have it
%define C_END        0xc88      ; q: size of the image, from the constants of the runtime on
%define C_FIELDS     0xc90      ; q: bit i = the error with the number i has fields
%define C_FIXED      0xc98      ; from here on, the constants of the runtime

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
%define PART_WAIT    5          ; to collect because the program asks or is about to wait; needs MANAGED
%define PART_COPY    6          ; copy
%define PART_HASH    7          ; keys of Map and Set
%define PART_SYSTEM  8          ; what the library and the compiler use to ask the system for something
%define PART_STOP    9          ; asked to end, for serve
%define PART_HOST    10          ; table of the host functions, and those that write
%define PART_ARGS    11
%define PART_FILES   12
%define PART_RUN     13         ; needs FILES and MEMORY
%define PART_TASK    14         ; #tryRun, and what it needs; needs MANAGED and MEMORY
%define PART_KEEPS   15         ; what each answer of a server keeps; needs TASK
%define PART_STATS   16         ; for memoryStats
%define PART_LIVE    17         ; for types run --watch; needs MEMORY
%define PART_THREAD  18         ; threads, areas and what they share; needs TASK and COPY
%define PART_ASYNC   19         ; several stacks in one thread; needs TASK
%define PARTS        20

; --- functions of Windows, by number ---
%define I_ExitProcess       0
%define I_GetStdHandle      1
%define I_WriteFile         2
%define I_ReadFile          3
%define I_VirtualAlloc      4
%define I_VirtualFree       5
%define I_CloseHandle       6
%define I_CreateThread      7       ; this one and the last two from kernel32.dll are for types run --watch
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
%define I_QueryJob          54
%define I_ProcessMemory     55
%define I_CreateMapping     56
%define I_MapView           57
%define I_KERNEL            58      ; those before are from kernel32.dll
%define I_GenRandom         58      ; bcrypt.dll
%define I_SECURITY          59      ; those from here on are from advapi32.dll
%define I_GetSecurity       59
%define I_SetSecurity       60
; From 61 on, they are from ws2_32.dll: see std/internal/net-windows.ty. The runtime calls none, and
; a program that imports all the others does not have them for that.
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
%define RT_THREAD     0xf0      ; Windows: rcx = the state of this thread. Changes nothing else
%define RT_ENTRIES    16

; host functions: ENTRY_SIZE bytes apart. Arguments and result follow the convention of Types functions,
; but a failure returns any nonzero edx.
%define HOST_ENTRIES  5
; the entries of managed.inc
%define MANAGED_CODE       19
%define MANAGED_FUNCTIONS  51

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
