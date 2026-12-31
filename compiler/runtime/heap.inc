; Managed memory: strings, growing arrays and objects.
;
; A heap belongs to one thread and is a record, HP_..., that only that thread reaches, through
; its thread storage. Nothing here is a global variable, so heaps in several threads need no
; locks. A collection looks at the stack and registers of its own thread and at its own heap.
;
; The heap is one range of addresses, divided in blocks of 64 KB that become usable as they are
; needed. Linux reserves the range at the start. Windows gets each piece only when it is needed,
; right after the last one, in a region where the system puts nothing by itself. A block holds slots of one size, or is part of one large object. Objects
; never move. Bit maps at the start of each block, with one bit for every 16 bytes, say where
; there is an object: one map for those alive after the last collection, another for marking.
; After marking, the maps change places, and a slot without a bit is free. Slots are given out
; in runs of neighbours, so an allocation usually just moves a pointer.
;
; The stack has no maps of its own, so any word in it that is the address of an object keeps
; that object alive. Inside objects, every reference is known.

%define BLOCK        0x10000
%define B_SIZE       0                  ; bytes of a slot, or of the large object
%define B_CURSOR     8                  ; every slot below this address is in use
%define B_END        16                 ; end of the last slot
%define B_NEXT       24                 ; next block of the same size with free slots
%define B_SPAN       32                 ; blocks of a large object
%define B_FRESH      40                 ; 1 = never used: the whole block is one run
%define B_MAPS       0x40               ; two maps of MAP_SIZE bytes
%define MAP_SIZE     0x200
%define B_DATA       (B_MAPS + 2*MAP_SIZE)

%define SMALL_LIMIT  32000              ; larger objects get blocks of their own
%define CLASSES      36
%define MIN_TRIGGER  0x400000           ; allocated between collections, at least
%define MARK_ENTRIES 0x10000            ; 16 bytes each
%define GROW_BLOCKS  16                 ; made usable at a time
%define MAX_BITS     38                 ; 256 GB of addresses for each heap, or fewer if refused
%define MIN_BITS     26
; Windows: the first heap, at 16 TB; the others, every 256 GB after it. A heap grows where it is, so nobody else may be
; there. In each process, Windows draws a place below 1 TB for the stacks and another, from 1 to 3 TB, for memory without
; a chosen address, and goes up from them. Executables and libraries are near 127 TB.
%define HEAP_PLACE   0x100000000000
%define HEAP_PLACES  256

; states of a block, one byte each in the table
%define BS_FREE      0
%define BS_SLOTS     1
%define BS_LARGE     2
%define BS_REST      3                  ; not the first block of a large object

; --- the heap record ---
%define HP_BASE      8                  ; first block
%define HP_TABLE     16                 ; state of each block
%define HP_TOP       24                 ; blocks ever used
%define HP_LOW       32                 ; no block below this one is free
%define HP_READY     40                 ; blocks already usable
%define HP_BLOCKS    48                 ; blocks that it may have
%define HP_STACK     56                 ; end of the stack of the thread
%define HP_LIVE      64                 ; bytes in use after the last collection
%define HP_SINCE     72                 ; bytes given out since then
%define HP_TRIGGER   80                 ; how many of those ask for another collection
%define HP_MARKS     88                 ; where the map for marking is in a block
%define HP_USED      96                 ; and the map of the last collection
%define HP_STACKED   104                ; mark stack
%define HP_MISSED    112                ; 1 = the mark stack was full
%define HP_CAREFUL   120                ; 1 = one of the next two is set
%define HP_STRESS    128                ; 1 = collect at every allocation
%define HP_LIMIT     136                ; bytes in use must not pass this
%define HP_COUNT     144                ; collections so far
%define HP_SELF      152                ; its own address, just below the thread block
%define HP_THREAD    160                ; Linux: fs points here if there is no C library. The
                                        ; first word of a thread block is its own address
%define HP_COPYING   168                ; the stack of graph_copy while it works, or 0
%define HP_PAGE      176                ; and the last piece of its list
%define HP_PTR       0x100              ; by class: the current run,
%define HP_END       (HP_PTR + CLASSES*8)
%define HP_CURRENT   (HP_END + CLASSES*8) ; its block
%define HP_AVAILABLE (HP_CURRENT + CLASSES*8) ; and other blocks with free slots
%define HP_SIZE      (HP_AVAILABLE + CLASSES*8)

; --- managed objects ---
; Every object has at offset 8 its kind, and in the other half of the word how many of its
; fields may be references, which come first.
%define OBJ_KIND     8
%define OBJ_TRACED   12
%define KIND_LEAF    0                  ; no references: string, storage of an array, boxed number
%define KIND_OBJECT  1                  ; fields at 0, 16, 24, 32 and so on
%define KIND_ARRAY   2                  ; length, storage and capacity
%define KIND_REFS    3                  ; the same, and the elements may be references
%define KIND_PLAIN   0x100              ; for the collector, a leaf: an object without references, which can change
%define ARR_STORAGE  16
%define ARR_CAPACITY 24
%define ARR_SIZE     32
; What may be a reference is 0, an address, or an odd number, which is not an address.

; The heap of this thread, to a register. On Linux it is in the last word of the thread
; variables of the executable, which end where fs points: a C library in the same process keeps
; its own data from there on. On Windows it is in the place that TlsAlloc gave.
; For the places after the first 64, HEAP_FAR has the rest, at label %2, and returns to %3.
%macro HEAP 3
  %if WINDOWS
        mov     %1, [D(D_TLS)]
        cmp     %1, 64
        jae     %2
        mov     %1, [gs:%1*8+0x1480]    ; TlsSlots
%3:
  %else
        mov     %1, [fs:-8]
  %endif
%endmacro

%macro HEAP_FAR 3                       ; the same arguments, outside the usual path
  %if WINDOWS
%2:     shl     %1, 3
        add     %1, [gs:0x1780]         ; TlsExpansionSlots
        mov     %1, [%1-64*8]
        jmp     %3
  %endif
%endmacro

; ---------------------------------------------------------------- start

; heap_start: called once, before main. Rax = end of the stack.
heap_start:
        push    rbx
        push    rsi
        push    rdi
        push    rax
%if WINDOWS
        mov     rbx, rsp
        and     rsp, -16
        sub     rsp, 32
        SYSTEM  TlsAlloc
        mov     rsp, rbx
        cmp     eax, -1
        je      exhausted
        mov     [D(D_TLS)], rax
%endif
        pop     rax
        call    heap_new
        test    rax, rax
        jz      exhausted
        mov     rbx, rax
        cmp     qword [C(C_DEBUG)], 0
        je      .r
        lea     rdx, [s_stress]
        call    read_env
        test    rax, rax
        jle     .limit
        mov     qword [rbx+HP_STRESS], 1
        mov     qword [rbx+HP_CAREFUL], 1
.limit: lea     rdx, [s_limit]
        call    read_env
        test    rax, rax
        js      .r
        mov     [rbx+HP_LIMIT], rax
        mov     qword [rbx+HP_CAREFUL], 1
.r:     pop     rdi
        pop     rsi
        pop     rbx
        ret

        CONST
s_stress:     db "TYPES_GC_STRESS", 0
s_limit:      db "TYPES_HEAP_LIMIT", 0
s_exhausted:  db "memory exhausted", 10, 0
        TEXT

; heap_new: makes a heap for this thread. Rax = end of its stack. Returns the heap, or 0.
heap_new:
        push    rbx
        push    r12
        push    r13
        mov     r12, rax
        mov     eax, (HP_SIZE + 4095) & -4096
        call    os_pages
        test    rax, rax
        jz      .r
        mov     rbx, rax
        mov     [rbx+HP_SELF], rbx
        mov     [rbx+HP_STACK], r12
        mov     qword [rbx+HP_TRIGGER], MIN_TRIGGER
        mov     qword [rbx+HP_MARKS], B_MAPS
        mov     qword [rbx+HP_USED], B_MAPS + MAP_SIZE
        mov     rax, 0x7fffffffffffffff
        mov     [rbx+HP_LIMIT], rax
        mov     eax, MARK_ENTRIES*16
        call    os_pages
        test    rax, rax
        jz      .r
        mov     [rbx+HP_STACKED], rax
%if WINDOWS
        mov     r13, HEAP_PLACE
.place: mov     rax, r13
        mov     edx, GROW_BLOCKS*BLOCK
        call    os_commit
        test    rax, rax
        jnz     .got
        mov     rax, 1 << MAX_BITS
        add     r13, rax
        mov     rax, HEAP_PLACE + (HEAP_PLACES << MAX_BITS)
        cmp     r13, rax
        jb      .place
        xor     eax, eax
        jmp     .r
.got:   mov     [rbx+HP_BASE], r13
        mov     qword [rbx+HP_READY], GROW_BLOCKS
        mov     eax, 1 << (MAX_BITS-16)
%else
        mov     r13d, MAX_BITS
.reserve:
        mov     ecx, r13d
        mov     eax, 1
        shl     rax, cl
        call    os_reserve
        test    rax, rax
        jnz     .got
        dec     r13d
        cmp     r13d, MIN_BITS
        jae     .reserve
        jmp     .r
.got:   mov     [rbx+HP_BASE], rax
        lea     ecx, [r13-16]
        mov     eax, 1
        shl     rax, cl
%endif
        mov     [rbx+HP_BLOCKS], rax
        add     rax, 4095
        and     rax, -4096
        call    os_pages
        test    rax, rax
        jz      .r
        mov     [rbx+HP_TABLE], rax
        mov     rax, rbx
        call    os_thread_storage
        test    rax, rax
        jz      .r
        mov     rax, rbx
.r:     pop     r13
        pop     r12
        pop     rbx
        ret

%if WINDOWS == 0
; os_reserve: addresses for rax bytes, aligned to a block and not usable yet. Returns 0 if refused.
os_reserve:
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        and     rsp, -16
        lea     rsi, [rax+BLOCK]
        xor     edi, edi
        xor     edx, edx                ; PROT_NONE
        mov     r10d, 0x4022            ; MAP_PRIVATE | MAP_ANONYMOUS | MAP_NORESERVE
        mov     r8, -1
        xor     r9d, r9d
        mov     eax, 9
        syscall
        cmp     rax, -4096
        jae     .no
        add     rax, BLOCK-1
        and     rax, -BLOCK
        jmp     .r
.no:    xor     eax, eax
.r:
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret
%endif

; os_commit: makes rdx bytes at rax usable, with zeros. Returns 0 if it cannot. On Windows, nobody
; may be using those addresses yet, not even to reserve them.
os_commit:
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        and     rsp, -16
%if WINDOWS
        sub     rsp, 32
        mov     rcx, rax
        mov     r8d, 0x3000             ; MEM_COMMIT | MEM_RESERVE
        mov     r9d, 4                  ; PAGE_READWRITE
        SYSTEM  VirtualAlloc
%else
        mov     rdi, rax
        mov     rsi, rdx
        mov     edx, 3
        mov     eax, 10                 ; mprotect
        syscall
        test    rax, rax
        setz    al
        movzx   eax, al
%endif
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret

; os_thread_storage: rax = heap of this thread from here on. Returns 0 if it cannot.
os_thread_storage:
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        and     rsp, -16
%if WINDOWS
        sub     rsp, 32
        mov     rcx, [D(D_TLS)]
        mov     rdx, rax
        SYSTEM  TlsSetValue
%else
        cmp     qword [D(D_TLS)], 0
        jne     .library
        lea     rsi, [rax+HP_THREAD]
        mov     [rsi], rsi
        mov     edi, 0x1002             ; ARCH_SET_FS
        mov     eax, 158                ; arch_prctl
        syscall
        test    rax, rax
        setz    al
        movzx   eax, al
        jmp     .r
.library:
        mov     [fs:-8], rax
.r:
%endif
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret

; exhausted: no memory, even after a collection. Ends the process.
exhausted:
        ENDING
        call    flush
        lea     rsi, [s_exhausted]
        call    err_z
        call    who_called
        mov     ebx, EXIT_EXHAUSTED
        call    quit
        ud2

; ---------------------------------------------------------------- allocation

        CONST
        align   4, db 0
class_sizes:    dd 16, 32, 48, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384, 448, 512
                dd 640, 768, 896, 1024, 1280, 1536, 1792, 2048, 2560, 3072, 3840, 5120
                dd 6400, 7936, 8960, 10496, 12800, 15872, 21248, SMALL_LIMIT
; %1 = first multiple, %2 = step, %3 = classes from here on, as pairs of largest multiple and class
%macro CLASS_TABLE 1-*
  %assign %%from %1
  %rotate 1
  %rep (%0-1)/2
    %rep %1 - %%from + 1
        db      %2
    %endrep
    %assign %%from %1 + 1
    %rotate 2
  %endrep
%endmacro
class_by_16:    CLASS_TABLE 0, 1,0, 2,1, 3,2, 4,3, 5,4, 6,5, 7,6, 8,7, 10,8, 12,9, 14,10, 16,11, \
                  20,12, 24,13, 28,14, 32,15, 40,16, 48,17, 56,18, 64,19
class_by_256:   CLASS_TABLE 0, 4,19, 5,20, 6,21, 7,22, 8,23, 10,24, 12,25, 15,26, 20,27, 25,28, \
                  31,29, 35,30, 41,31, 50,32, 62,33, 83,34, 125,35
        TEXT

; gc_alloc: rax = bytes with the header. Returns rax = their address, with any contents: the
; caller fills the object before it allocates again.
        align   16, db 0xcc
gc_alloc:
        HEAP    r11, .far, .got
        cmp     rax, 1024
        ja      .medium
        add     eax, 15
        shr     eax, 4
        lea     rdx, [class_by_16]
        movzx   ecx, byte [rdx+rax]
.class: lea     rdx, [class_sizes]
        mov     r9d, [rdx+rcx*4]
gc_class:                               ; rcx = class, r9 = its size, r11 = heap
        mov     rax, [r11+HP_PTR+rcx*8]
        lea     rdx, [rax+r9]
        cmp     rdx, [r11+HP_END+rcx*8]
        ja      gc_refill
        mov     [r11+HP_PTR+rcx*8], rdx
        ret
gc_alloc.medium:
        cmp     rax, SMALL_LIMIT
        ja      gc_large
        add     eax, 255
        shr     eax, 8
        lea     rdx, [class_by_256]
        movzx   ecx, byte [rdx+rax]
        jmp     gc_alloc.class
        HEAP_FAR r11, gc_alloc.far, gc_alloc.got

; Finds another run of free slots, collecting first if it is time to, and tries again.
gc_refill:
        push    rbx
        push    rsi
        push    rdi
        push    r12
        push    r13
        push    r14
        push    r15
        mov     rbx, r11
        mov     r12, rcx
        mov     r13, r9
        xor     r15d, r15d              ; 1 = it collected already
        cmp     qword [rbx+HP_CAREFUL], 0
        je      .block
        mov     rax, r13
        call    gc_careful
.block: mov     rsi, [rbx+HP_CURRENT+r12*8]
        test    rsi, rsi
        jz      .next
        mov     rax, [rsi+B_CURSOR]
        mov     r14, [rsi+B_END]
        cmp     qword [rsi+B_FRESH], 0
        je      .search
        mov     qword [rsi+B_FRESH], 0
        mov     rdx, r14
        cmp     rax, r14
        jb      .found
.search:
        mov     r8, [rbx+HP_USED]
        add     r8, rsi
.taken: cmp     rax, r14
        jae     .full
        movzx   ecx, ax
        shr     ecx, 4
        mov     edi, ecx
        shr     edi, 6
        mov     rdx, [r8+rdi*8]
        bt      rdx, rcx
        jnc     .free
        add     rax, r13
        jmp     .taken
.free:  mov     rdx, rax                ; the run goes from rax to rdx
.more:  add     rdx, r13
        cmp     rdx, r14
        jae     .found
        movzx   ecx, dx
        shr     ecx, 4
        mov     edi, ecx
        shr     edi, 6
        mov     r9, [r8+rdi*8]
        bt      r9, rcx
        jnc     .more
.found: cmp     qword [rbx+HP_CAREFUL], 0
        je      .run
        lea     rdx, [rax+r13]          ; one slot at a time
.run:   mov     [rsi+B_CURSOR], rdx
        mov     [rbx+HP_PTR+r12*8], rax
        mov     [rbx+HP_END+r12*8], rdx
        sub     rdx, rax
        add     [rbx+HP_SINCE], rdx
        mov     rcx, r12
        mov     r9, r13
        mov     r11, rbx
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbx
        jmp     gc_class

.full:  mov     [rsi+B_CURSOR], r14
.next:  mov     rax, [rbx+HP_AVAILABLE+r12*8]
        test    rax, rax
        jz      .new
        mov     rcx, [rax+B_NEXT]
        mov     [rbx+HP_AVAILABLE+r12*8], rcx
        mov     [rbx+HP_CURRENT+r12*8], rax
        jmp     .block
.new:   mov     rax, [rbx+HP_SINCE]
        cmp     rax, [rbx+HP_TRIGGER]
        jae     .collect
        mov     eax, 1
        call    gc_blocks
        test    rax, rax
        jnz     .got
        ; what was in use may not be any more, even if nothing was given out since the last time
        test    r15d, r15d
        jnz     exhausted
.collect:
        call    gc_collect
        mov     r15d, 1
        jmp     .block
.got:   mov     [rbx+HP_CURRENT+r12*8], rax
        mov     byte [rdx], BS_SLOTS
        mov     [rax+B_SIZE], r13
        lea     rcx, [rax+B_DATA]
        mov     [rax+B_CURSOR], rcx
        mov     r8, rax
        mov     eax, BLOCK-B_DATA
        xor     edx, edx
        div     r13d
        imul    rax, r13
        add     rax, rcx
        mov     [r8+B_END], rax
        mov     qword [r8+B_FRESH], 1
        jmp     .block

; gc_large: rax = bytes, more than SMALL_LIMIT; r11 = heap
gc_large:
        push    rbx
        push    rsi
        push    rdi
        push    r12
        push    r13
        push    r14
        mov     rbx, r11
        mov     r12, rax
        xor     r14d, r14d              ; 1 = it collected already
        shr     rax, 47                 ; no address space holds more than this
        jnz     exhausted
        cmp     qword [rbx+HP_CAREFUL], 0
        je      .size
        mov     rax, r12
        call    gc_careful
.size:  lea     r13, [r12+B_DATA+BLOCK-1]
        shr     r13, 16                 ; blocks
        mov     rax, r13
        shl     rax, 16
        add     rax, [rbx+HP_SINCE]
        cmp     rax, [rbx+HP_TRIGGER]
        jbe     .take
        cmp     qword [rbx+HP_SINCE], 0
        je      .take
.collect:
        call    gc_collect
        mov     r14d, 1
.take:  mov     rax, r13
        call    gc_blocks
        test    rax, rax
        jnz     .got
        test    r14d, r14d              ; as in gc_refill
        jz      .collect
        jmp     exhausted
.got:   mov     byte [rdx], BS_LARGE
        lea     rdi, [rdx+1]
        lea     rcx, [r13-1]
        mov     rsi, rax
        mov     al, BS_REST
        rep     stosb
        mov     [rsi+B_SIZE], r12
        mov     [rsi+B_SPAN], r13
        shl     r13, 16
        add     [rbx+HP_SINCE], r13
        lea     rax, [rsi+B_DATA]
        pop     r14
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbx
        ret

; gc_release: gives back at once the storage in rax, which nothing refers to any more, if it is
; large. Smaller ones wait for the next collection.
gc_release:
        HEAP    r11, .far, .got
        mov     rcx, rax
        sub     rcx, [r11+HP_BASE]
        shr     rcx, 16
        cmp     rcx, [r11+HP_TOP]
        jae     .r
        mov     rdx, [r11+HP_TABLE]
        cmp     byte [rdx+rcx], BS_LARGE
        jne     .r
        cmp     rcx, [r11+HP_LOW]
        jae     .low
        mov     [r11+HP_LOW], rcx
.low:   add     rdx, rcx
        and     rax, -BLOCK
        mov     rcx, [rax+B_SPAN]
        mov     r8, rcx
        shl     r8, 16
        sub     [r11+HP_SINCE], r8
        jae     .clear
        mov     qword [r11+HP_SINCE], 0
.clear: mov     byte [rdx], BS_FREE
        inc     rdx
        dec     rcx
        jnz     .clear
.r:     ret
        HEAP_FAR r11, .far, .got

; gc_blocks: rax = how many neighbours; rbx = heap. Returns rax = the first, with an empty
; header, and rdx = its place in the table; or rax = 0. Changes rcx, r8 to r11.
gc_blocks:
        push    rsi
        push    rdi
        push    r12
        mov     r12, rax
        mov     rsi, [rbx+HP_TABLE]
        mov     r9, [rbx+HP_TOP]
        mov     r8, [rbx+HP_LOW]        ; start of the free blocks
        mov     rcx, r8
.look:  cmp     rcx, r9
        jae     .top
        cmp     byte [rsi+rcx], BS_FREE
        lea     rcx, [rcx+1]
        jne     .busy
        mov     rax, rcx
        sub     rax, r8
        cmp     rax, r12
        jb      .look
        jmp     .found
.busy:  mov     r8, rcx
        jmp     .look
.top:   lea     rdi, [r8+r12]           ; new top
        cmp     rdi, [rbx+HP_BLOCKS]
        ja      .no
        cmp     rdi, [rbx+HP_READY]
        jbe     .ready
        mov     rdx, [rbx+HP_READY]
        add     rdx, GROW_BLOCKS
        cmp     rdx, rdi
        cmovb   rdx, rdi
        cmp     rdx, [rbx+HP_BLOCKS]
        cmova   rdx, [rbx+HP_BLOCKS]
        push    r8
        push    rdx
        mov     rax, [rbx+HP_READY]
        sub     rdx, rax
        shl     rdx, 16
        shl     rax, 16
        add     rax, [rbx+HP_BASE]
        call    os_commit
        pop     rdx
        pop     r8
        test    rax, rax
        jz      .no
        mov     [rbx+HP_READY], rdx
.ready: mov     [rbx+HP_TOP], rdi
.found: cmp     r8, [rbx+HP_LOW]
        jne     .low
        lea     rax, [r8+r12]
        mov     [rbx+HP_LOW], rax
.low:   lea     rdx, [rsi+r8]
        shl     r8, 16
        add     r8, [rbx+HP_BASE]
        mov     rdi, r8
        mov     ecx, B_DATA/8
        xor     eax, eax
        rep     stosq
        mov     rax, r8
        jmp     .r
.no:    xor     eax, eax
.r:     pop     r12
        pop     rdi
        pop     rsi
        ret

; gc_careful: for tests. Rax = bytes about to be given out, rbx = heap.
gc_careful:
        push    rax
        cmp     qword [rbx+HP_STRESS], 0
        jne     .collect
        add     rax, [rbx+HP_LIVE]
        add     rax, [rbx+HP_SINCE]
        cmp     rax, [rbx+HP_LIMIT]
        jbe     .r
.collect:
        call    gc_collect
        mov     rax, [rsp]
        add     rax, [rbx+HP_LIVE]
        cmp     rax, [rbx+HP_LIMIT]
        ja      exhausted
.r:     pop     rax
        ret

; ---------------------------------------------------------------- collection

; gc_collect: rbx = heap. Everything that this thread cannot reach becomes free.
; Preserves what every routine does; the registers that it saves are roots too.
gc_collect:
        cmp     qword [rbx+HP_COPYING], 0
        jne     .copying
        push    rbx
        push    rbp
        push    rsi
        push    rdi
        push    r12
        push    r13
        push    r14
        push    r15
        inc     qword [rbx+HP_COUNT]
        ; the runs being used end where they are
        xor     ecx, ecx
.runs:  mov     rax, [rbx+HP_CURRENT+rcx*8]
        test    rax, rax
        jz      .idle
        mov     rdx, [rbx+HP_PTR+rcx*8]
        test    rdx, rdx
        jz      .idle
        mov     [rax+B_CURSOR], rdx
.idle:  inc     ecx
        cmp     ecx, CLASSES
        jb      .runs

        mov     r12, [rbx+HP_BASE]
        mov     r13, [rbx+HP_TOP]
        shl     r13, 16
        mov     r14, [rbx+HP_MARKS]
        mov     rsi, [rbx+HP_TABLE]
        ; no marks yet
        mov     r8, r12
        mov     r9, [rbx+HP_TOP]
        xor     r10d, r10d
        pxor    xmm0, xmm0
.clear: cmp     r10, r9
        jae     .roots
        mov     al, [rsi+r10]
        dec     al
        cmp     al, BS_LARGE-1
        ja      .cleared
        lea     rdi, [r8+r14]
        mov     ecx, MAP_SIZE/64
.map:   movdqa  [rdi], xmm0
        movdqa  [rdi+16], xmm0
        movdqa  [rdi+32], xmm0
        movdqa  [rdi+48], xmm0
        add     rdi, 64
        dec     ecx
        jnz     .map
.cleared:
        add     r8, BLOCK
        inc     r10
        jmp     .clear

.roots: mov     r15, [rbx+HP_STACKED]
        lea     rbp, [r15+MARK_ENTRIES*16]
        mov     rdi, rsp
.root:  mov     rax, [rdi]
        mov     rcx, rax
        sub     rcx, r12
        cmp     rcx, r13
        jae     .not
        call    gc_root
.not:   add     rdi, 8
        cmp     rdi, [rbx+HP_STACK]
        jb      .root
        call    gc_drain
        call    gc_missed
        call    gc_sweep
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbp
        pop     rbx
        ret

; gc_root: marks the object at rax, if there is one. Rcx = distance from the first block.
gc_root:
        movzx   r8d, ax                 ; offset in the block
        mov     r10, rcx
        shr     r10, 16
        mov     al, [rsi+r10]
        sub     r8d, B_DATA
        jb      .no
        cmp     al, BS_LARGE
        je      .large
        cmp     al, BS_SLOTS
        jne     .no
        shl     r10, 16
        add     r10, r12                ; the block
        mov     eax, r8d
        xor     edx, edx
        div     dword [r10+B_SIZE]
        test    edx, edx
        jnz     .no
        lea     rax, [rcx+r12]
        cmp     rax, [r10+B_CURSOR]
        jb      gc_mark
        cmp     rax, [r10+B_END]
        jae     .no
        add     r10, [rbx+HP_USED]
        movzx   ecx, ax
        shr     ecx, 4
        mov     edx, ecx
        shr     edx, 6
        mov     rdx, [r10+rdx*8]
        bt      rdx, rcx
        jc      gc_mark
.no:    ret
.large: lea     rax, [rcx+r12]
        test    r8d, r8d
        jz      gc_mark
        ret

gc_collect.copying:
        mov     rsp, [rbx+HP_COPYING]
        jmp     graph_copy.stopped

; gc_mark: rax = what may be a reference. Marks the object and leaves it on the mark stack if
; it has references of its own. Changes rcx, rdx, r8 and r9.
        align   16, db 0xcc
gc_mark:
        mov     rcx, rax
        sub     rcx, r12
        cmp     rcx, r13                ; also 0, and memory of others, which is not ours to mark
        jae     .r
        test    al, 1
        jnz     .r
        movzx   edx, ax
        shr     edx, 4
        and     rcx, -BLOCK
        add     rcx, r12
        add     rcx, r14
        mov     r8d, edx
        shr     r8d, 6
        mov     r9, [rcx+r8*8]
        bts     r9, rdx
        jc      .r
        mov     [rcx+r8*8], r9
        cmp     byte [rax+OBJ_KIND], KIND_LEAF
        je      .r
        cmp     r15, rbp
        jae     .missed
        mov     [r15], rax
        mov     qword [r15+8], 0        ; elements already seen
        add     r15, 16
.r:     ret
.missed:
        mov     qword [rbx+HP_MISSED], 1
        ret

; gc_drain: marks everything that is reached from the mark stack
gc_drain:
        push    rsi
        push    rdi
.pop:   cmp     r15, [rbx+HP_STACKED]
        je      .r
        sub     r15, 16
        mov     rsi, [r15]
        mov     rdi, [r15+8]
        cmp     byte [rsi+OBJ_KIND], KIND_OBJECT
        jne     .array
        mov     edi, [rsi+OBJ_TRACED]
        test    edi, edi
        jz      .pop
.field: dec     edi
        jz      .first
        mov     rax, [rsi+rdi*8+8]
        call    gc_mark
        jmp     .field
.first: mov     rax, [rsi]
        call    gc_mark
        jmp     .pop
.array: mov     r10, [rsi+ARR_STORAGE]
        test    rdi, rdi
        jnz     .elements
        mov     rax, r10
        call    gc_mark
        cmp     byte [rsi+OBJ_KIND], KIND_REFS
        jne     .pop
.elements:
        mov     r11, [rsi]
        lea     rax, [rdi+256]
        cmp     r11, rax
        jbe     .few
        mov     r11, rax                ; the others wait
        mov     [r15], rsi
        mov     [r15+8], rax
        add     r15, 16
.few:   cmp     rdi, r11
        jae     .pop
        mov     rax, [r10+rdi*8+OBJ_DATA]
        call    gc_mark
        inc     rdi
        jmp     .few
.r:     pop     rdi
        pop     rsi
        ret

; gc_missed: when the mark stack was full, looks again inside everything already marked, until
; nothing is missing. The mark stack never grows, whatever the shape of the data.
gc_missed:
        push    rsi
        push    rdi
.again: cmp     qword [rbx+HP_MISSED], 0
        je      .r
        mov     qword [rbx+HP_MISSED], 0
        xor     r10d, r10d
.block: cmp     r10, [rbx+HP_TOP]
        jae     .again
        mov     rcx, [rbx+HP_TABLE]
        mov     al, [rcx+r10]
        mov     rsi, r10
        shl     rsi, 16
        add     rsi, r12
        lea     rdi, [rsi+B_DATA]
        inc     r10
        cmp     al, BS_LARGE
        je      .large
        cmp     al, BS_SLOTS
        jne     .block
.slot:  call    .look
        add     rdi, [rsi+B_SIZE]
        cmp     rdi, [rsi+B_END]
        jb      .slot
        jmp     .block
.large: call    .look
        jmp     .block
.look:  movzx   ecx, di
        shr     ecx, 4
        mov     edx, ecx
        shr     edx, 6
        lea     rax, [rsi+r14]
        mov     rdx, [rax+rdx*8]
        bt      rdx, rcx
        jnc     .skip
        cmp     byte [rdi+OBJ_KIND], KIND_LEAF
        je      .skip
        mov     [r15], rdi
        mov     qword [r15+8], 0
        add     r15, 16
        push    r10
        call    gc_drain
        pop     r10
.skip:  ret
.r:     pop     rdi
        pop     rsi
        ret

; gc_sweep: what has no mark is free. Blocks go to the lists in the order of their addresses.
gc_sweep:
        mov     rax, [rbx+HP_USED]      ; the maps change places
        mov     [rbx+HP_USED], r14
        mov     [rbx+HP_MARKS], rax
        lea     rdi, [rbx+HP_PTR]
        mov     ecx, CLASSES*4
        xor     eax, eax
        rep     stosq
        mov     r15, [rbx+HP_TOP]
        mov     [rbx+HP_LOW], r15
        xor     ebp, ebp                ; bytes in use
        mov     rsi, [rbx+HP_TABLE]
        mov     r11, 0x5555555555555555
        mov     r13, 0x3333333333333333
.block: sub     r15, 1
        jb      .done
        mov     al, [rsi+r15]
        cmp     al, BS_REST
        je      .block
        cmp     al, BS_FREE
        je      .free
        mov     rdi, r15
        shl     rdi, 16
        add     rdi, r12
        lea     r8, [rdi+r14]
        cmp     al, BS_LARGE
        je      .large
        xor     r9d, r9d                ; objects
        mov     r10d, MAP_SIZE/8
.word:  mov     rax, [r8]
        add     r8, 8
        test    rax, rax
        jz      .none
        mov     rcx, rax                ; counts the bits
        shr     rcx, 1
        and     rcx, r11
        sub     rax, rcx
        mov     rcx, rax
        shr     rcx, 2
        and     rcx, r13
        and     rax, r13
        add     rax, rcx
        mov     rcx, rax
        shr     rcx, 4
        add     rax, rcx
        mov     rcx, 0x0f0f0f0f0f0f0f0f
        and     rax, rcx
        mov     rcx, 0x0101010101010101
        imul    rax, rcx
        shr     rax, 56
        add     r9, rax
.none:  dec     r10d
        jnz     .word
        test    r9, r9
        jz      .empty
        mov     rax, [rdi+B_SIZE]
        imul    r9, rax
        add     rbp, r9
        mov     qword [rdi+B_FRESH], 0
        lea     rdx, [rdi+B_DATA]
        add     r9, rdx
        cmp     r9, [rdi+B_END]
        je      .full
        mov     [rdi+B_CURSOR], rdx
        call    class_of
        mov     rax, [rbx+HP_AVAILABLE+rcx*8]
        mov     [rdi+B_NEXT], rax
        mov     [rbx+HP_AVAILABLE+rcx*8], rdi
        jmp     .block
.full:  mov     [rdi+B_CURSOR], r9
        jmp     .block
.large: test    byte [r8+(B_DATA/16)/8], 1 << ((B_DATA/16) % 8)
        jz      .drop
        add     rbp, [rdi+B_SIZE]
        jmp     .block
.drop:  mov     rcx, [rdi+B_SPAN]
        lea     rdi, [rsi+r15]
        mov     al, BS_FREE
        rep     stosb
        mov     [rbx+HP_LOW], r15
        jmp     .block
.empty: mov     byte [rsi+r15], BS_FREE
.free:  mov     [rbx+HP_LOW], r15
        jmp     .block
.done:  mov     [rbx+HP_LIVE], rbp
        mov     qword [rbx+HP_SINCE], 0
        mov     eax, MIN_TRIGGER
        cmp     rbp, rax
        cmova   rax, rbp
        mov     [rbx+HP_TRIGGER], rax
        ret

; class_of: rax = size. Returns rcx = its class. Changes rax and rdx.
class_of:
        cmp     rax, 1024
        ja      .medium
        add     eax, 15
        shr     eax, 4
        lea     rdx, [class_by_16]
        movzx   ecx, byte [rdx+rax]
        ret
.medium:
        add     eax, 255
        shr     eax, 8
        lea     rdx, [class_by_256]
        movzx   ecx, byte [rdx+rax]
        ret
