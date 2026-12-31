; What std/memory says about the memory.

; stats_clock: rax = nanoseconds of a clock that never goes back. It is the first thing of this part: see C_CLOCK
stats_clock:
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        sub     rsp, 48
        and     rsp, -16
%if WINDOWS
        lea     rcx, [rsp+32]
        SYSTEM  GetTicks
        lea     rcx, [rsp+40]
        SYSTEM  GetTickRate
        mov     rax, [rsp+32]
        mov     ecx, 1000000000
        mul     rcx
        div     qword [rsp+40]
%else
        mov     edi, 1                  ; CLOCK_MONOTONIC
        mov     rsi, rsp
        mov     eax, 228                ; clock_gettime
        syscall
        imul    rax, [rsp], 1000000000
        add     rax, [rsp+8]
%endif
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret

; #memory(which): u64, a number of the heap of this thread, or of the process: see std/memory.ty
memory_stats:
        push    rbx
        HEAP    rbx, .far, .got
        cmp     eax, 6
        jae     .own
        cmp     eax, 3
        jae     .collections
        mov     rcx, [rbx+HP_LIVE]
        test    eax, eax
        jz      .whole
        cmp     eax, 2
        je      .area
        add     rcx, [rbx+HP_SINCE]     ; and then without what is left of the runs in use
        xor     edx, edx
.run:   mov     rax, [rbx+HP_PTR+rdx*8]
        sub     rax, [rbx+HP_END+rdx*8]
        add     rcx, rax
        inc     edx
        cmp     edx, CLASSES
        jb      .run
.whole: mov     rax, rcx
        jmp     .r
.area:  mov     rax, [rbx+HP_READY]
        sub     rax, [rbx+HP_GONE]
        shl     rax, 16
        jmp     .r
.collections:
        jne     .time
        mov     rax, [rbx+HP_COUNT]
        jmp     .r
.time:  cmp     eax, 4
        mov     rax, [rbx+HP_TIME]
        je      .r
        mov     rax, [rbx+HP_LONGEST]
        jmp     .r
.own:   mov     rax, [D(D_LIVE)]
.r:     pop     rbx
        ret
        HEAP_FAR rbx, .far, .got
