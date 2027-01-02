; Memory that the program manages by itself.

; os_pages: rax = size, multiple of 4096. Returns rax = zeroed memory, or 0.
os_pages:
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        and     rsp, -16
%if WINDOWS
        sub     rsp, 32
        xor     ecx, ecx
        mov     rdx, rax
        mov     r8d, 0x3000             ; MEM_COMMIT | MEM_RESERVE
        mov     r9d, 4                  ; PAGE_READWRITE
        SYSTEM  VirtualAlloc
%else
        push    r10
        push    r8
        mov     rsi, rax
        xor     edi, edi
        mov     edx, 3
        mov     r10d, 0x22              ; MAP_PRIVATE | MAP_ANONYMOUS
        mov     r8, -1
        xor     r9d, r9d
        mov     eax, 9
        syscall
        cmp     rax, -4096
        jb      .ok
        xor     eax, eax
.ok:
%endif
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret

%if WINDOWS
; os_room: addresses for rax bytes, of which the first rdx are usable. Returns 0 if it cannot. The others become so
; with os_commit.again.
os_room:
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        and     rsp, -16
        sub     rsp, 32
        mov     rsi, rdx
        xor     ecx, ecx
        mov     rdx, rax
        mov     r8d, 0x2000             ; MEM_RESERVE
        mov     r9d, 4                  ; PAGE_READWRITE
        SYSTEM  VirtualAlloc
        test    rax, rax
        jz      .r
        mov     rdx, rsi
        call    os_commit.again
.r:     lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret
%endif

; os_unpages: rax = address, rdx = size
os_unpages:
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        and     rsp, -16
%if WINDOWS
        sub     rsp, 32
        mov     rcx, rax
        xor     edx, edx
        mov     r8d, 0x8000             ; MEM_RELEASE
        SYSTEM  VirtualFree
%else
        mov     rdi, rax
        mov     rsi, rdx
        mov     eax, 11
        syscall
%endif
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret

%define LOOK_FROM   0x400000            ; what a program can have before anybody looks for a limit
%define RESERVE     0x400000            ; below the limit, only for `repair`
%define NO_LIMIT    0x3fffffffffffffff
%define LEAST_LIMIT LOOK_FROM
%if WINDOWS
%assign LM_SIZE     200
%else
%define LM_NUMBER   0                   ; in the frame of find_limit
%define LM_GROUPS   32
%define LM_PATH     (LM_GROUPS + 0x1000)
%assign LM_SIZE     (LM_PATH + 0x1100)
%define MOUNT_SIZE  14                  ; of /sys/fs/cgroup
%endif

; claim: rax more bytes from the system, for alloc or for a heap. The carry is set if they do not fit in
; what the process can have. Changes no register. Who does not get them, or gives them back, takes them
; from D_HELD.
claim:
        push    rcx
        mov     rcx, rax
        lock xadd [D(D_HELD)], rcx
        add     rcx, rax
        cmp     [D(D_MOST)], rcx
        jae     .r                      ; no carry
        cmp     rcx, LOOK_FROM          ; a small program does not ask how much it can have
        jbe     .small
        call    find_limit
        cmp     [D(D_MOST)], rcx
        jae     .r
        push    r10
        THREAD  r10
        cmp     [D(D_REPAIRER)], r10
        pop     r10
        jne     .no
        sub     rcx, RESERVE
        cmp     [D(D_MOST)], rcx
        jae     .r
.no:    lock sub [D(D_HELD)], rax
        stc
.r:     pop     rcx
        ret
.small: clc
        pop     rcx
        ret

; find_limit: D_MOST = the limit of the container, minus some room for what is not counted here: stacks, the
; program and what the system keeps for it, and minus RESERVE. Changes no register. It is called again when that is not
; enough, because the limit can change.
find_limit:
        push    rbp
        mov     rbp, rsp
        push    rbx
%if WINDOWS == 0
        push    rsi
        push    rdi
%endif
        and     rsp, -16                ; from here on, what is in the stack needs no unwinding information
        push    rax
        push    rcx
        push    rdx
        push    r8
        push    r9
        push    r10
        push    r11
%if WINDOWS
        sub     rsp, LM_SIZE
        mov     rbx, NO_LIMIT
        xor     ecx, ecx                ; the job of this process
        mov     edx, 9                  ; JobObjectExtendedLimitInformation
        lea     r8, [rsp+48]
        mov     r9d, 144
        mov     qword [rsp+32], 0
        SYSTEM  QueryJob
        test    eax, eax
        jz      .known
        test    byte [rsp+48+17], 1     ; JOB_OBJECT_LIMIT_PROCESS_MEMORY
        jz      .job
        mov     rbx, [rsp+48+112]
.job:   test    byte [rsp+48+17], 2     ; JOB_OBJECT_LIMIT_JOB_MEMORY
        jz      .known
        mov     rax, [rsp+48+120]
        cmp     rax, rbx
        cmovb   rbx, rax
.known:
%else
        sub     rsp, LM_SIZE
        mov     rbx, NO_LIMIT
        lea     rdi, [s_groups]
        lea     rsi, [rsp+LM_GROUPS]
        mov     edx, LM_PATH - LM_GROUPS - 1
        call    .read
        test    rax, rax
        jle     .known
        lea     r8, [rsp+LM_GROUPS]
        lea     r9, [r8+rax]          ; the end
.whole: cmp     byte [r9-1], 10         ; a line that did not fit whole does not count
        je      .line
        dec     r9
        cmp     r9, r8
        ja      .whole
; A line is `4:memory:/path`, or `0::/path` in the second version of these groups. The limits of the groups
; that have this one inside also count. A container can see only its own, and not by this path.
.line:  cmp     r8, r9
        jae     .known
.number:
        inc     r8
        cmp     byte [r8-1], ':'
        jne     .number
        lea     rsi, [s_mount]
        lea     rdi, [rsp+LM_PATH]
        call    .append
        lea     r10, [s_first_file]
        cmp     dword [r8], 'memo'
        je      .colon
        lea     r10, [s_second_file]
        cmp     byte [r8], ':'
        jne     .skip
        sub     rdi, 7                  ; without /memory
.colon: inc     r8
        cmp     byte [r8-1], ':'
        jne     .colon
.copy:  mov     al, [r8]
        cmp     al, 10
        je      .try
        mov     [rdi], al
        inc     rdi
        inc     r8
        jmp     .copy
.try:   push    rdi
        mov     rsi, r10
        call    .append
        lea     rdi, [rsp+8+LM_PATH]
        lea     rsi, [rsp+8+LM_NUMBER]
        mov     edx, 31
        call    .read
        pop     rdi
        test    rax, rax
        jle     .up
        lea     rsi, [rsp+LM_NUMBER]
        xor     ecx, ecx
        xor     eax, eax
.digit: lodsb
        sub     al, '0'
        cmp     al, 9
        ja      .end
        imul    rcx, rcx, 10
        add     rcx, rax
        jmp     .digit
.end:   lea     rdx, [rsp+LM_NUMBER+1]
        cmp     rsi, rdx                ; `max`
        je      .up
        cmp     rcx, rbx
        cmovb   rbx, rcx
.up:    lea     rdx, [rsp+LM_PATH+MOUNT_SIZE]
.back:  cmp     rdi, rdx                ; /sys/fs/cgroup was the last one
        jbe     .skip
        dec     rdi
        cmp     byte [rdi], '/'
        jne     .back
        jmp     .try
.skip:  inc     r8
        cmp     byte [r8-1], 10
        jne     .skip
        jmp     .line
.known:
%endif
        mov     rax, rbx
        shr     rax, 4
        sub     rbx, rax
        sub     rbx, 0x200000 + RESERVE
        mov     eax, LEAST_LIMIT
        cmp     rbx, rax
        cmovl   rbx, rax
        mov     [D(D_MOST)], rbx
        add     rsp, LM_SIZE
        pop     r11
        pop     r10
        pop     r9
        pop     r8
        pop     rdx
        pop     rcx
        pop     rax
%if WINDOWS
        mov     rbx, [rbp-8]
        leave
%else
        lea     rsp, [rbp-24]
        pop     rdi
        pop     rsi
        pop     rbx
        pop     rbp
%endif
        ret

%if WINDOWS == 0
; .append: the text at rsi and its zero go to rdi, which ends at the zero
.append:
        lodsb
        mov     [rdi], al
        inc     rdi
        test    al, al
        jnz     .append
        dec     rdi
        ret

; .read: the start of the file with the name at rdi goes to rsi, up to edx bytes. Rax = how many, or less than 0.
.read:
        push    rbx
        push    rsi
        push    rdx
        mov     esi, 0x80000            ; O_CLOEXEC
        mov     eax, 2                  ; open
        syscall
        pop     rdx
        pop     rsi
        test    eax, eax
        js      .done
        mov     edi, eax
        xor     eax, eax                ; read
        syscall
        mov     rbx, rax
        mov     eax, 3                  ; close
        syscall
        mov     rax, rbx
.done:     pop     rbx
        ret

        CONST
s_groups:      db "/proc/self/cgroup", 0
s_mount:       db "/sys/fs/cgroup/memory", 0
s_second_file: db "/memory.max", 0
s_first_file:  db "/memory.limit_in_bytes", 0
        TEXT
%endif

; Blocks up to 32 KB come from free lists of power-of-two sizes, carved from 1 MB chunks.
; Larger blocks come straight from the system and return to it when freed. Each thread has its own lists.

%define SMALL_MAX 0x8000
%define CHUNK     0x100000

alloc:                                  ; rax = how many, rcx = the size of each
        THREAD  r10
        cmp     qword [r10+TH_MARK], 0
        jne     .noted
.now:   push    rbx
        mov     edx, 1
        cmp     byte [D(D_THREADED)], 0
        jne     .counts
        add     rdx, [D(D_COUNT)]
        mov     [D(D_COUNT)], rdx
.number:
        cmp     rdx, [D(D_FAILAT)]
        je      .fail
        mov     rdx, rax
        shr     rdx, 47                 ; no address space holds more than this
        jnz     .fail
        mov     r8, rax                 ; length
        mul     rcx
        mov     r9, rax                 ; bytes of elements
        add     rax, OBJ_DATA
.sized: cmp     rax, SMALL_MAX          ; block_take comes here, with r8 = -1
        ja      .large

        call    size_class
        mov     r11d, 1
        shl     r11, cl                 ; block size
        THREAD  rbx
        mov     rax, [rbx+rcx*8+TH_FREE]
        test    rax, rax
        jz      .shared
.got:   mov     rdx, [rax]
        mov     [rbx+rcx*8+TH_FREE], rdx
.zero:  mov     qword [rax+r11-8], 0    ; a reused block has old contents
        mov     qword [rax+r11-16], 0
        sub     r11, 16
        jnz     .zero
        jmp     .done
.shared:
        cmp     byte [D(D_THREADED)], 0
        je      .carve
        lea     r10, [D(D_COMMON)]
        lea     r10, [r10+rcx*8]
        xchg    rax, [r10]              ; all that are there, so nobody else has them
        test    rax, rax
        jz      .carve
        push    rsi                     ; 16 KB stay, and the others go back: a thread that kept them all would
        push    rdi                     ; make each of the others ask for new ones
        mov     rsi, rax
        mov     edi, 0x4000
.keep:  sub     edi, r11d
        jle     .rest
        mov     rdx, [rsi]
        test    rdx, rdx
        jz      .kept
        mov     rsi, rdx
        jmp     .keep
.rest:  mov     rdi, [rsi]
        test    rdi, rdi
        jz      .kept
        mov     qword [rsi], 0
        mov     rsi, rax
        call    common_back
        mov     rax, rsi
.kept:  pop     rdi
        pop     rsi
        jmp     .got
.carve: mov     rax, [rbx+TH_CHUNK]
        lea     rdx, [rax+r11]
        cmp     rdx, [rbx+TH_CHUNKEND]
        ja      .chunk
        mov     [rbx+TH_CHUNK], rdx
        jmp     .done
.chunk: lea     r10, [D(D_CHUNKS)]      ; what is left of the chunk of a thread that ended
        xor     eax, eax
        xchg    rax, [r10]
        test    rax, rax
        jz      .fresh
        mov     rdx, [rax+8]
        mov     [rbx+TH_CHUNK], rax
        mov     [rbx+TH_CHUNKEND], rdx
        push    rdi
        mov     rdi, [rax]
        mov     qword [rax], 0
        mov     qword [rax+8], 0
        test    rdi, rdi
        jz      .one
        call    common_back
.one:   pop     rdi
        jmp     .carve
.fresh: push    r8
        push    r9
        push    r11
        mov     eax, CHUNK
        call    own_pages
        pop     r11
        pop     r9
        pop     r8
        test    rax, rax
        jz      .fail
        mov     [rbx+TH_CHUNK], rax
        lea     rdx, [rax+CHUNK]
        mov     [rbx+TH_CHUNKEND], rdx
        jmp     .carve

.large: push    r8
        push    r9
        add     rax, 4095
        and     rax, -4096
        call    own_pages
        pop     r9
        pop     r8
        test    rax, rax
        jz      .fail
.done:  test    r8, r8
        js      .r
        mov     [rax+OBJ_LEN], r8
        cmp     byte [D(D_THREADED)], 0
        jne     .many
        add     r9, [D(D_LIVE)]
        mov     [D(D_LIVE)], r9
        cmp     r9, [D(D_PEAK)]
        jbe     .r
        mov     [D(D_PEAK)], r9
.r:     pop     rbx
        ret
.many:  mov     r8, rax
        mov     rdx, r9
        lock xadd [D(D_LIVE)], rdx
        add     r9, rdx
        mov     rax, [D(D_PEAK)]
.peak:  cmp     r9, rax
        jbe     .counted
        lock cmpxchg [D(D_PEAK)], r9
        jne     .peak
.counted:
        mov     rax, r8
        pop     rbx
        ret
.fail:  xor     eax, eax
        pop     rbx
        ret
.counts:
        lock xadd [D(D_COUNT)], rdx
        inc     rdx
        jmp     .number
.noted: push    rcx                     ; #end frees it: see own_add
        call    .now
        test    rax, rax
        jz      .end
        mov     r8, [rsp]
        SHARED  36
        jnc     .end
        mov     rcx, [rsp]
        call    free.now
        xor     eax, eax
.end:   pop     rcx
        ret

; common_back: puts the list rdi, not 0, back where r10 points to: each block starts with the address of the next.
; Whoever takes from such a list takes all of it, so no address is there twice. Changes rax, rdx and rdi.
common_back:
        xor     eax, eax
        lock cmpxchg [r10], rdi
        je      .r
        xor     eax, eax                ; what was freed meanwhile goes in front
        xchg    rax, [r10]
        test    rax, rax
        jz      common_back
        mov     rdx, rax
.last:  cmp     qword [rdx], 0
        je      .join
        mov     rdx, [rdx]
        jmp     .last
.join:  mov     [rdx], rdi
        mov     rdi, rax
        jmp     common_back
.r:     ret

; own_pages: like os_pages, for alloc. If there is no room, what the heap of this thread does not use any
; more goes back to the system first.
own_pages:
        push    rbx
        push    rsi
        mov     rsi, rax
        xor     ebx, ebx
.again: mov     rax, rsi
        call    claim
        jc      .no
        call    os_pages
        test    rax, rax
        jnz     .r
        lock sub [D(D_HELD)], rsi
.no:    xor     eax, eax
        test    rbx, rbx
        jnz     .r
        cmp     qword [C(C_HEAP)], 0
        je      .r
        HEAP    rbx, .far, .got         ; which also says that this was done
        call    gc_give.all
        jmp     .again
.r:     pop     rsi
        pop     rbx
        ret
        HEAP_FAR rbx, .far, .got

; size_class: ecx = c, the smallest c >= 5 with rax <= 1 << c
size_class:
        lea     rcx, [rax-1]
        or      rcx, 31
        bsr     rcx, rcx
        inc     ecx
        ret

free:
        test    rax, rax
        jz      .r
        THREAD  r10
        cmp     qword [r10+TH_MARK], 0
        je      .now
        push    rcx
        SHARED  37
        pop     rcx
.now:   mov     r8, rax
        mov     rax, [r8+OBJ_LEN]
        mul     rcx
        cmp     byte [D(D_THREADED)], 0
        jne     .many
        sub     [D(D_LIVE)], rax
.taken: add     rax, OBJ_DATA
.sized: cmp     rax, SMALL_MAX          ; block_give comes here
        ja      .large
        call    size_class
        cmp     byte [D(D_THREADED)], 0
        jne     .common
        THREAD  r10
        mov     rdx, [r10+rcx*8+TH_FREE]
        mov     [r8], rdx
        mov     [r10+rcx*8+TH_FREE], r8
.r:     ret
.many:  lock sub [D(D_LIVE)], rax
        jmp     .taken
.common:
        lea     r10, [D(D_COMMON)]
        mov     rax, [r10+rcx*8]
.try:   mov     [r8], rax
        lock cmpxchg [r10+rcx*8], r8
        jne     .try
        ret
.large: lea     rdx, [rax+4095]
        and     rdx, -4096
        lock sub [D(D_HELD)], rdx
        mov     rax, r8
        jmp     os_unpages
