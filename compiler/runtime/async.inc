; Several stacks in one thread: `async` tasks. Each has a state of its own, as a thread has, so nothing else in the runtime
; knows of them but the collector, which looks at the stacks of those that do not run. Who runs next is in
; std/internal/loop.ty. All of them have the heap that the thread had when the `scope` opened.

        ENTRY   fiber_open              ; in the order of defs.ty
        ENTRY   fiber_turn
        ENTRY   fiber_root
        ENTRY   fiber_close
        align   ENTRY_SIZE, db 0xcc

%define FIBER_GUARD  0x10000            ; below the stack, and nobody can touch it
%define FIBER_READY  0x4000             ; Windows: what can be used of a stack from the start
%define FIBER_KEEPS  (8*8 + 10*16)      ; what fiber_turn has in the stack, below where it returns to,
%define FIBER_RUN    (FIBER_KEEPS - 2*8) ; and rbx there

; #fiberOpen(run, bytes): u64. A stack with so many bytes, where run(fiber), which never returns, starts at the first
; #fiberTurn. Returns its address, with zeros from F_LOOP on, or 0 if the system refuses.
fiber_open:
        mov     r11, [rsp+8]
        push    rbp
        mov     rbp, rsp
        push    rbx
        push    rsi
        push    rdi
        push    r12
        push    r13
        sub     rsp, 56
        and     rsp, -16
        mov     r12, r11
%if WINDOWS == 0
        cmp     qword [D(D_TLS)], 0     ; a C library has its own there
        jne     .no
%endif
        lea     rsi, [rax+FIBER_GUARD+4095]
        and     rsi, -4096              ; how much to ask for
%if WINDOWS
        xor     ecx, ecx
        mov     rdx, rsi
        mov     r8d, 0x2000             ; MEM_RESERVE
        mov     r9d, 4                  ; PAGE_READWRITE
        SYSTEM  VirtualAlloc
        test    rax, rax
        jz      .no
        mov     r13, rax
        lea     rcx, [r13+rsi-FIBER_READY]
        mov     edx, FIBER_READY
        mov     r8d, 0x1000             ; MEM_COMMIT
        mov     r9d, 4
        SYSTEM  VirtualAlloc
        test    rax, rax
        jz      .refused
        lea     rcx, [r13+rsi-FIBER_READY-4096]
        mov     edx, 4096
        mov     r8d, 0x1000
        mov     r9d, 0x104              ; PAGE_READWRITE and PAGE_GUARD
        SYSTEM  VirtualAlloc
        test    rax, rax
        jz      .refused
        mov     rax, r13
%else
        mov     rax, rsi
        call    os_pages
        test    rax, rax
        jz      .no
        mov     r13, rax
        mov     rdi, rax
        push    rsi
        mov     esi, FIBER_GUARD
        xor     edx, edx                ; PROT_NONE
        mov     eax, 10                 ; mprotect
        syscall
        pop     rsi
        test    rax, rax
        mov     rax, r13
        jnz     .refused
%endif
        HEAP    rdi, .far, .got
        lea     rbx, [rax+rsi-F_SIZE]
        mov     [rbx+F_BASE], rax
        mov     [rbx+F_BYTES], rsi
        add     rax, FIBER_GUARD
        mov     [rbx+F_LIMIT], rax
        lea     rcx, [rbx-16]           ; its state
        mov     [rbx+F_STATE], rcx
        mov     [rcx+TH_FIBER], rbx
        THREAD  r10
        mov     rax, [r10+TH_ANSWER]
        mov     [rcx+TH_ANSWER], rax
%if WINDOWS
        mov     [rcx], rdi
        lea     rax, [rbx+F_SIZE]
        mov     [rbx+F_TOP], rax
        sub     rax, FIBER_READY
        mov     [rbx+F_LOW], rax
%else
        mov     [rcx], rcx
        mov     [rcx+TH_HEAP], rdi
%endif
        sub     rcx, TH_SIZE
        mov     [rbx+F_END], rcx
        lea     rax, [fiber_main]
        mov     [rcx-16], rax           ; where fiber_turn returns to,
        mov     [rcx-16-FIBER_KEEPS+FIBER_RUN], r12 ; with this in rbx
        sub     rcx, 16 + FIBER_KEEPS
        mov     [rbx+F_RSP], rcx
        call    fiber_list
        mov     rax, rbx
.r:     lea     rsp, [rbp-40]
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbx
        pop     rbp
        ret
        HEAP_FAR rdi, .far, .got
.refused:
        mov     rax, r13
        mov     rdx, rsi
        call    os_unpages
.no:    xor     eax, eax
        jmp     .r

; fiber_list: rbx is one more that has the heap rdi
fiber_list:
        mov     rax, [rdi+HP_FIBERS]
        mov     [rbx+F_NEXT], rax
        mov     qword [rbx+F_PREVIOUS], 0
        test    rax, rax
        jz      .first
        mov     [rax+F_PREVIOUS], rbx
.first: mov     [rdi+HP_FIBERS], rbx
        ret

; #fiberRoot(fiber): void. What runs here is one of them from now on, in the stack and with the state that it has. Fiber is
; the address of F_SIZE bytes with zeros.
fiber_root:
        push    rbx
        push    rdi
        mov     rbx, rax
        HEAP    rdi, .far, .got
        THREAD  r10
        mov     [rbx+F_STATE], r10
        mov     [r10+TH_FIBER], rbx
        mov     rax, [rdi+HP_STACK]
        mov     [rbx+F_END], rax
%if WINDOWS
        mov     rax, [gs:0x1478]
        mov     [rbx+F_BASE], rax
        mov     rax, [gs:8]
        mov     [rbx+F_TOP], rax
%endif
        call    fiber_list
        pop     rdi
        pop     rbx
        ret
        HEAP_FAR rdi, .far, .got

; #fiberClose(fiber): void. It is not one of them any more, and what has a stack of its own, which does not run, gives it back.
fiber_close:
        mov     rcx, [rax+F_NEXT]
        mov     rdx, [rax+F_PREVIOUS]
        test    rcx, rcx
        jz      .last
        mov     [rcx+F_PREVIOUS], rdx
.last:  test    rdx, rdx
        jz      .first
        mov     [rdx+F_NEXT], rcx
        jmp     .out
.first: HEAP    r11, .far, .got
        mov     [r11+HP_FIBERS], rcx
.out:   mov     rdx, [rax+F_BYTES]
        test    rdx, rdx
        jz      .root
        mov     rax, [rax+F_BASE]
        jmp     os_unpages
.root:  mov     rcx, [rax+F_STATE]
        mov     qword [rcx+TH_FIBER], 0
        ret
        HEAP_FAR r11, .far, .got

; #fiberTurn(fiber): void. That one runs, and this returns when another one comes back to who called.
fiber_turn:
        push    rbp
        push    rbx
        push    rsi
        push    rdi
        push    r12
        push    r13
        push    r14
        push    r15
        sub     rsp, 160
%assign i 6
%rep 10
        movups  [rsp+(i-6)*16], xmm %+ i
  %assign i i+1
%endrep
        mov     rbx, rax
        THREAD  r10
        mov     r11, [r10+TH_FIBER]
        mov     [r11+F_RSP], rsp
        mov     r12, [rbx+F_STATE]
        lea     rsi, [r10+TH_FREE]      ; the blocks for alloc are of the thread
        lea     rdi, [r12+TH_FREE]
        mov     ecx, 16 + 2
        cld
        rep     movsq
        HEAP    rdi, .far, .got
        mov     rax, [rbx+F_END]
        mov     [rdi+HP_STACK], rax
        mov     rdx, [rdi+HP_GIVEN]
        add     rdx, [rdi+HP_SINCE]
        mov     rcx, [r10+TH_ANSWER]
        test    rcx, rcx
        jz      .no_one
        mov     rax, [rdi+HP_MEASURE]
        sub     rax, rdx
        mov     [rcx+A_LEFT], rax
.no_one:
        or      rax, -1
        mov     rcx, [r12+TH_ANSWER]
        test    rcx, rcx
        jz      .measure
        mov     rax, [rcx+A_LEFT]
        add     rax, rdx
.measure:
        mov     [rdi+HP_MEASURE], rax
%if WINDOWS
        mov     rax, [gs:0x10]          ; where the stack is usable, where it ends and where it starts
        mov     [r11+F_LOW], rax
        mov     rcx, [D(D_TLS)]
        cmp     rcx, 64
        jae     .more
        mov     [gs:rcx*8+0x1480], r12  ; TlsSlots
.slot:  mov     rax, [rbx+F_LOW]
        mov     [gs:0x10], rax
        mov     rax, [rbx+F_BASE]
        mov     [gs:0x1478], rax
        mov     rax, [rbx+F_TOP]
        mov     [gs:8], rax
%else
        mov     rsi, r12
        mov     edi, 0x1002             ; ARCH_SET_FS
        mov     eax, 158                ; arch_prctl
        syscall
%endif
        mov     r11, rbx
        mov     rsp, [r11+F_RSP]
%assign i 6
%rep 10
        movups  xmm %+ i, [rsp+(i-6)*16]
  %assign i i+1
%endrep
        add     rsp, 160
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbx
        pop     rbp
        ret
        HEAP_FAR rdi, .far, .got
%if WINDOWS
.more:  mov     rax, [gs:0x1780]        ; TlsExpansionSlots
        mov     [rax+rcx*8-64*8], r12
        jmp     .slot
%endif

; The first time: rbx = run, and rsp is a multiple of 16 less 8
fiber_main:
        sub     rsp, 8
        xor     ebp, ebp
        cld
        lea     rax, [rsp]              ; not as an entry does: see frames.ty
        mov     [CALLER], rax
        THREAD  r10
        mov     rax, [r10+TH_FIBER]
        mov     r10, rbx
        lea     rcx, [blob]
        add     rcx, [r10]
        call    rcx
        ud2

; fiber_input: input_begin, in an `async` task: what runs here waits until there is something to read, and the others go on.
; It is ended if it was cancelled.
fiber_input:
        push    rbp
        mov     rbp, rsp
        push    rbx
        push    rsi
        push    rdi
        sub     rsp, 56
        and     rsp, -16
%if WINDOWS
        mov     ecx, -10
        SYSTEM  GetStdHandle
        mov     rbx, rax
%endif
.look:
%if WINDOWS
        mov     rcx, rbx
        SYSTEM  GetFileType
        cmp     eax, 3                  ; FILE_TYPE_PIPE
        je      .pipe
        cmp     eax, 2                  ; FILE_TYPE_CHAR, and anything else is ready. A console is so since the first key,
        jne     .ready                  ; and what reads a line waits for the last one
        mov     rcx, rbx
        xor     edx, edx
        SYSTEM  WaitObject
        test    eax, eax
        jz      .ready
        jmp     .none_yet
.pipe:  mov     rcx, rbx
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        lea     rax, [rsp+48]
        mov     [rsp+32], rax
        mov     [rsp+40], r9
        mov     [rax], r9
        SYSTEM  PeekPipe
        test    eax, eax
        jz      .ready                  ; it ended, and ReadFile says so
        cmp     dword [rsp+48], 0
        jne     .ready
%else
        mov     qword [rsp], 0
        mov     dword [rsp+4], 1        ; POLLIN
        mov     rdi, rsp
        mov     esi, 1
        xor     edx, edx
        mov     eax, 7                  ; poll
        syscall
        test    rax, rax
        jnz     .ready
%endif
.none_yet:
        xor     r8d, r8d
        call    publish
        jnz     .over
        mov     eax, 1 - WINDOWS
        call    in_turn
        jmp     .look
.over:  mov     rbx, [rbp-8]
        mov     rsi, [rbp-16]
        mov     rdi, [rbp-24]
        leave
        jmp     input_end
.ready: mov     rbx, [rbp-8]
        mov     rsi, [rbp-16]
        mov     rdi, [rbp-24]
        leave
        ret
