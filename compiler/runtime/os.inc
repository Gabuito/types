; os_write: edi = 1 (output) or 2 (error), rsi = bytes, rdx = count. Writes everything, or
; returns why not: rax = 0, OS_FAILED or OS_CLOSED.
os_write:
        push    rbx
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        push    r12
        push    r13
        and     rsp, -16
        mov     r12, rsi
        mov     r13, rdx
%if WINDOWS
        sub     rsp, 48
        mov     ecx, -10
        sub     ecx, edi                ; STD_OUTPUT_HANDLE = -11, STD_ERROR_HANDLE = -12
        SYSTEM  GetStdHandle
        mov     rbx, rax
.l:     test    r13, r13
        jz      .done
        mov     rcx, rbx
        mov     rdx, r12
        mov     r8d, 0x40000000
        cmp     r13, r8
        cmovb   r8, r13
        lea     r9, [rsp+40]
        mov     dword [rsp+40], 0
        mov     qword [rsp+32], 0
        SYSTEM  WriteFile
        test    eax, eax
        jz      .error
        mov     eax, [rsp+40]
%else
        mov     ebx, edi
.l:     test    r13, r13
        jz      .done
        mov     edi, ebx
        mov     rsi, r12
        mov     rdx, r13
        mov     eax, 1
        syscall
        cmp     rax, -4                 ; EINTR
        je      .l
        cmp     rax, -11                ; EAGAIN: the pipe is full and was told not to wait
        je      .wait
        cmp     rax, -32                ; EPIPE
        je      .closed
        test    rax, rax
        js      .failed
%endif
        test    rax, rax
        jz      .failed
        add     r12, rax
        sub     r13, rax
        jmp     .l
%if WINDOWS
.error: mov     rax, [gs:0x30]
        mov     eax, [rax+0x68]         ; the last error
        cmp     eax, 109                ; ERROR_BROKEN_PIPE
        je      .closed
        cmp     eax, 232                ; ERROR_NO_DATA: the pipe is being closed
        je      .closed
        cmp     eax, 233                ; ERROR_PIPE_NOT_CONNECTED
        je      .closed
%else
        jmp     .failed
.wait:  sub     rsp, 16
        mov     [rsp], ebx              ; struct pollfd
        mov     dword [rsp+4], 4        ; POLLOUT
        mov     rdi, rsp
        mov     esi, 1
        mov     edx, -1
        mov     eax, 7                  ; poll
        syscall
        add     rsp, 16
        jmp     .l
%endif
.failed:
        mov     eax, OS_FAILED
        jmp     .r
.closed:
        mov     eax, OS_CLOSED
        jmp     .r
.done:  xor     eax, eax
.r:     lea     rsp, [rbp-32]
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbp
        pop     rbx
        ret
