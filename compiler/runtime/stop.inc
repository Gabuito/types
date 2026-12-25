; How a program learns that someone asked it to end: Ctrl+C, SIGTERM or the close button.

; #onStop(bell): u64, the address of what the system must call when someone asks the program to end.
; Linux: it rings the bell, an eventfd, and how it returns is in the 16 bytes before it.
; Windows: #stops counts it.
on_stop:
        mov     [D(D_BELL)], rax
        mov     qword [D(D_STOPS)], 0
        lea     rax, [stop_asked]
        ret

; #stops(): u64
stops:
        mov     rax, [D(D_STOPS)]
        ret

        align   16, db 0xcc
stop_return:
%if WINDOWS
        align   16, db 0xcc
stop_asked:                             ; ecx = why, in a thread of its own
        mov     eax, 1
        lock xadd [D(D_STOPS)], rax
        test    rax, rax
        jnz     .again
        cmp     ecx, 2                  ; the window closes, or the person leaves: the process ends when
        jb      .ours                   ; this returns, so the time that the system gives is for serve
        sub     rsp, 40
        mov     ecx, 10000
        SYSTEM  Sleep
        add     rsp, 40
.ours:  mov     eax, 1
        ret
.again: xor     eax, eax                ; as if nobody took care of it
        ret
%else
        mov     eax, 15                 ; rt_sigreturn
        syscall
        align   16, db 0xcc
stop_asked:                             ; edi = the signal
        mov     eax, 1
        xchg    [D(D_STOPS)], rax
        test    rax, rax
        jnz     .again
        push    1
        mov     edi, [D(D_BELL)]
        mov     rsi, rsp
        mov     edx, 8
        mov     eax, 1                  ; write
        syscall
        pop     rax
        ret
.again: push    rdi                     ; what it does by itself is already back: it ends the process
        mov     eax, 39                 ; getpid
        syscall
        mov     edi, eax
        pop     rsi
        mov     eax, 62                 ; kill: waits for the end of this
        syscall
        ret
%endif
