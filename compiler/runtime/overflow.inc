; Stack overflow: the defect D0007, at the name of the function that did not fit in the stack.
;
; What walks the stack is in calls.inc.

%if WINDOWS

; What Windows calls at any exception: rcx = the exception and the registers.
on_exception:
        mov     rax, [rcx]
        cmp     dword [rax], 0xc00000fd ; only for the guard page of the stack
        jne     .other
        call    .state
        jz      .next
        push    rbx
        sub     rsp, 32
        cmp     qword [r10+TH_FAULTED], 0 ; the system looks for who handles the other access, and it
        jne     .end                    ; can be that which ends the stack
        mov     r9, [rcx+8]
        cmp     byte [D(D_THREADED)], 0
        je      .alone
        SHARED  43                      ; fault_there
        test    eax, eax
        jz      .end
        add     rsp, 32                 ; only the task ends: go on, in end_here
        pop     rbx
        mov     eax, -1
        ret
.alone: mov     rax, [r9+0xf8]
        mov     rdx, [r9+0x98]
        mov     rcx, [r9+0x80]
        call    overflowed
.end:   mov     rcx, -1                 ; not in the program: ends with the code of the exception.
        mov     edx, 0xc00000fd         ; What the system does without this needs more stack
        SYSTEM  Terminate               ; than there is left, and the code can be lost
        ud2
.other: cmp     dword [rax], 0xc0000005
        jne     .next
        call    .state
        jz      .next
        mov     qword [r10+TH_FAULTED], 1
.next:  xor     eax, eax                ; go on searching
        ret
; R10 = the state of this thread, and the flags say if it is 0: the system and other libraries have threads
; of their own in this process, and what happens in one is not for this.
.state: mov     r10, [D(D_TLS)]
        cmp     r10, 64
        jb      .has
        mov     r10, [gs:0x1780]        ; TlsExpansionSlots, which can be missing
        test    r10, r10
        jz      .none
.has:   call    thread_state
        test    r10, r10
.none:  ret

%else

; watch_stack: SIGSEGV comes to on_fault, in a stack of its own.
watch_stack:
        push    rsi
        push    rdi
        sub     rsp, 32
        lea     rax, [D(D_ALERT)]
        mov     [rsp], rax              ; stack_t
        mov     qword [rsp+8], 0
        mov     qword [rsp+16], DATA_SIZE - D_ALERT
        mov     rdi, rsp
        xor     esi, esi
        mov     eax, 131                ; sigaltstack
        syscall
        lea     rax, [on_fault]
        call    .handler
        add     rsp, 32
        pop     rdi
        pop     rsi
        ret
.handler:                               ; rax = who gets it from here on, or 0 = the system, which ends the process
        sub     rsp, 40
        mov     [rsp], rax              ; struct sigaction
        mov     eax, 0x0c000004         ; SA_SIGINFO, SA_RESTORER and SA_ONSTACK. Not SA_RESETHAND: the stack of
                                        ; another thread can end before this one puts the handler back
        mov     [rsp+8], rax
        lea     rax, [.restore]
        mov     [rsp+16], rax
        mov     qword [rsp+24], 0
        mov     edi, 11
        mov     rsi, rsp
        xor     edx, edx
        mov     r10d, 8
        mov     eax, 13                 ; rt_sigaction
        syscall
        add     rsp, 40
        ret
.restore:
        mov     eax, 15                 ; rt_sigreturn
        syscall

; What the system calls: rsi = the signal, rdx = the registers. An address with nothing next to
; rsp is the end of the stack. Anything else is not a defect of the program: it gives the signal back to the
; system and returns, the same happens again, and this time it ends the process. One that came from a process does not
; happen again by itself, so it is sent again.
on_fault:
        cmp     dword [rsi+8], 0        ; SI_USER, SI_QUEUE, SI_TKILL
        jle     .sent
        cmp     dword [rsi+8], 2        ; SEGV_MAPERR, or SEGV_ACCERR where the stack of another thread ends
        ja      .r
        mov     rax, [rsi+16]
        mov     rcx, [rdx+160]          ; rsp
        sub     rax, rcx
        add     rax, 128
        cmp     rax, 0x10000
        jae     .r
        mov     r9, rdx
        mov     rax, [r9+168]           ; rip
        mov     rdx, rcx
        mov     rcx, [r9+152]
        cmp     byte [D(D_THREADED)], 0
        je      .alone
        SHARED  43                      ; fault_there
        test    eax, eax
        jnz     .go
.r:     xor     eax, eax
        call    watch_stack.handler
.go:    ret
.alone: call    overflowed
        jmp     .r
.sent:  xor     eax, eax
        call    watch_stack.handler
        mov     eax, 39                 ; getpid
        syscall
        mov     edi, eax
        mov     eax, 186                ; gettid
        syscall
        mov     esi, eax
        mov     edx, 11
        mov     eax, 234                ; tgkill: waits for the end of this
        syscall
        ret

%endif

; from_table: with types run --watch, what is called takes the address of the function from the table:
; rax = that function, if rax is one of those. See placeStubs in live.ty.
from_table:
        mov     rcx, [D(D_UNIT)]
        test    rcx, rcx
        jz      .r
        mov     edx, [rax]
        cmp     edx, 0x48515050         ; push rax; push rax; push rcx; mov rax, [D_UNIT]; mov eax, [
        jne     .other
        mov     edx, [rax+12]
        jmp     .found
.other: and     edx, 0xffffff
        cmp     edx, 0x158b4c           ; mov r10, [D_UNIT]; mov r10d, [
        jne     .r
        mov     edx, [rax+10]
.found: mov     ecx, [rcx+rdx]
        lea     rax, [blob]
        add     rax, rcx
.r:     ret

; overflowed: rax = rip, rdx = rsp and rcx = rcx when the stack ended. Returns only if it cannot
; say where, and then may have changed any register.
overflowed:
        cld
        cmp     qword [C(C_FRAMES)], 0
        je      .r
        mov     r12, rax
        mov     r13, rdx
        mov     r14, rcx
        call    frame_of
        jnz     .inside
        THREAD  r10
%if WINDOWS
        mov     rax, [CALLER]
        cmp     rax, r13                ; as in who_called
        jb      .r
        cmp     rax, [gs:8]
        jae     .r
        mov     r13, rax
%else
        mov     r13, [CALLER]
        test    r13, r13
        jz      .r
%endif
        jmp     .back

.inside:
        mov     rax, r14                ; a call had no place for the return address: the one
        cmp     word [r12], 0xd1ff      ; that does not fit is the function called. This is call
        lea     r8, [r12+2]             ; rcx, of a function value
        je      .called
        cmp     byte [r12], 0xe8
        jne     .probe
        lea     r8, [r12+5]
        movsxd  rax, dword [r12+1]
        lea     rax, [r12+rax+5]
.called:
        mov     r15, rdi
        THREAD  r10
        mov     [CALLER], r13    ; who_called starts after the call that had no place
        mov     [r10+TH_RETURN], r8
        call    from_table
        call    frame_of
        jz      .caller
        test    byte [rdi+4], 1
        jz      .found
.caller:
        mov     rdi, r15
        jmp     .who
%if WINDOWS
.probe: cmp     dword [r12], 0x000c0c83 ; or dword [rsp+rcx], 0: the start of a function, which looks
        jne     .here                   ; for the pages of its large frame before it takes them
        mov     eax, [rdi+4]
        and     eax, -4
        sub     r13, rax
%else
.probe: cmp     dword [r12], 0x00240c83 ; or dword [rsp], 0: the start of a function, which takes
        jne     .here                   ; its large frame one page at a time. Ecx says how many
        mov     eax, [rdi+4]            ; are left, counting this one
        shr     eax, 12
        jz      .here
        inc     eax
        sub     eax, r14d
        shl     rax, 12
        add     r13, rax
        mov     eax, [rdi+4]
        and     eax, -4
        sub     r13, rax
%endif
.here:  THREAD  r10
        mov     [CALLER], r13    ; it starts here, which is not after a call
        lea     rax, [r12+1]
        mov     [r10+TH_RETURN], rax

.who:   test    byte [rdi+4], 1
        jz      .found
        mov     eax, [rdi+4]
        dec     eax
        add     r13, rax
.back:  mov     rax, [r13]              ; r13 = place of a return address
        add     r13, 8
        dec     rax                     ; in the call, which may be the last thing in a function
        call    frame_of
        jnz     .who
        THREAD  r10                     ; it can be of try_run, in the runtime: go on with who called that
        mov     rcx, [r10+TH_MARK]
.mark:  test    rcx, rcx
        jz      .r
        cmp     rcx, r13
        je      .around
        mov     rcx, [rcx+MK_PREVIOUS]
        jmp     .mark
.around:
        add     r13, MK_RETURN
        jmp     .back
.r:     ret

.found: mov     rdx, [rdi+8]
        mov     rax, rdx
        shr     rax, 46
        shl     eax, 8
        or      eax, DEF_STACK
        mov     ecx, edx
        and     ecx, 0x7fffff
        shr     rdx, 23
        and     edx, 0x7fffff
        jmp     defect
