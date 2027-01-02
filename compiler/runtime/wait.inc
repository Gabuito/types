; What only some managed programs do: collect when they ask for it or before a long wait, and make the state of
; one more thread.

; #collect(): void, and all that is free goes back to the system
collect_now:
        push    rbx
        HEAP    rbx, .far, .got
        call    gc_give.all
        pop     rbx
        ret
        HEAP_FAR rbx, .far, .got

; #isLoose(): boolean, if this thread, which is about to wait for long, would do well to collect: it holds
; more than a little, and the program was given enough since the last time that this could be of use. What
; #collect found alive may not be any more, so that does not count as a time. It pays
; for looking at what is alive: a server with a large cache does not do it after each request.
%define LOOSE_AREA   0x1000000
%define LOOSE_GIVEN  0x100000
%define LOOSE_MORE   0x800000
gc_loose:
        HEAP    r11, .far, .got
        xor     eax, eax
        mov     rcx, [r11+HP_READY]
        sub     rcx, [r11+HP_GONE]
        shl     rcx, 16
        sub     rcx, LOOSE_AREA
        jbe     .r
        mov     rdx, [r11+HP_GIVEN]
        add     rdx, [r11+HP_SINCE]
        sub     rdx, [r11+HP_SETTLED]
        cmp     rdx, LOOSE_GIVEN
        jb      .r
        mov     r8, [r11+HP_LIVE]
        lea     r9, [r8+r8]
        shr     r8, 2
        cmp     rdx, r8
        jae     .yes
        cmp     rcx, r9
        jbe     .r
        cmp     rdx, LOOSE_MORE
        jb      .r
.yes:   inc     eax
.r:     ret
        HEAP_FAR r11, .far, .got

; #settle(): void, collects because of that
gc_settle:
        push    rbx
        HEAP    rbx, .far, .got
        mov     rax, [rbx+HP_GIVEN]
        add     rax, [rbx+HP_SINCE]
        mov     [rbx+HP_SETTLED], rax
        call    gc_collect
        pop     rbx
        ret
        HEAP_FAR rbx, .far, .got

; #here(): u64, the address of what others use to stop the wait of this thread: see std/internal/stop.ty
wait_here:
        THREAD  r10
        lea     rax, [r10+TH_HERE]
        ret

; #publish(at): boolean. Says what this thread is about to wait for, or 0 for nothing any more, and only then looks: true
; if the task or body that it runs, or one around it, was cancelled. Who cancels does the opposite, so one of the two sees.
wait_publish:
        mov     r8, rax
        THREAD  r10
        xor     eax, eax
        cmp     [r10+TH_CONTEXT], rax
        je      wait_check.r
        SHARED  38                      ; publish
        ret

; #waits(): void. If that is so, what the last #tryRun called ends here. In an `async` task, the others also have their turn
; from time to time: what always finds something ready would hold them.
wait_check:
        STOP_HERE
        THREAD  r10
        mov     r11, [r10+TH_FIBER]
        test    r11, r11
        jz      .r
        dec     qword [r11+F_TURNS]
        jns     .r
        push    rbp
        mov     rbp, rsp
        and     rsp, -16
        mov     r10, [r11+F_LOOP]
        mov     r10, [r10+L_PASS]
        lea     rcx, [blob]
        add     rcx, [r10]
        call    rcx
        mov     rsp, rbp
        pop     rbp
        STOP_HERE                       ; meanwhile, maybe
.r:     ret

; heap_new: makes the state of a thread that has none, with a heap. Rax = end of its stack. Returns the
; address of the state, or 0.
heap_new:
        push    rbx
        push    r12
        mov     r12, rax
        mov     eax, (TH_SIZE + HP_SIZE + 4095) & -4096
        call    os_pages
        test    rax, rax
        jz      .r
        lea     rbx, [rax+TH_SIZE]
        mov     [rbx], rbx
        mov     rax, r12
        mov     edx, OTHER_BITS
        call    heap_open
        test    rax, rax
        jz      .r
        call    os_thread_storage
        test    rax, rax
        jz      .r
        mov     rax, rbx
.r:     pop     r12
        pop     rbx
        ret

; os_thread_storage: rax = state of this thread from here on. Returns 0 if it cannot.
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
        mov     rsi, rax
        cmp     qword [D(D_TLS)], 0
        jne     .library
        mov     edi, 0x1002             ; ARCH_SET_FS
        mov     eax, 158                ; arch_prctl
        syscall
        test    rax, rax
        mov     eax, 0
        jnz     .r
.library:
        mov     [fs:TH_HEAP], rsi
        mov     eax, 1
.r:
%endif
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret
