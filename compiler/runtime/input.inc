; Standard input. Text.inc has what divides it in lines, for managed programs.

; read: fill the u8 array in rax from standard input, until full or end of input.
; Returns rax = bytes read, or -1 on error.
read:
        mov     ecx, 1
        call    turn_reader
        call    read_now
        xor     ecx, ecx
        jmp     turn_reader
read_now:
        push    rbx
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        push    r12
        push    r13
        push    r14
        and     rsp, -16
        mov     r13, [rax+OBJ_LEN]
        lea     r12, [rax+OBJ_DATA]
        mov     r14, r12
        mov     rcx, [D(D_INEND)]       ; what was read ahead comes first
        sub     rcx, [D(D_INPOS)]
        jz      .wait
        cmp     rcx, r13
        cmova   rcx, r13
        mov     rsi, [D(D_INBUF)]
        add     rsi, [D(D_INPOS)]
        add     rsi, OBJ_DATA
        add     [D(D_INPOS)], rcx
        sub     r13, rcx
        mov     rdi, r12
        rep     movsb
        mov     r12, rdi
.wait:  call    flush                   ; a prompt must appear before the program waits
%if WINDOWS
        sub     rsp, 48
        mov     ecx, -10
        SYSTEM  GetStdHandle
        mov     rbx, rax
%endif
.l:     test    r13, r13
        jz      .done
%if WINDOWS
        mov     rcx, rbx
        mov     rdx, r12
        mov     r8d, 0x40000000
        cmp     r13, r8
        cmovb   r8, r13
        lea     r9, [rsp+40]
        mov     dword [rsp+40], 0
        mov     qword [rsp+32], 0
        call    wait_input
        jz      .winerr
        mov     eax, [rsp+40]
%else
        IN_TASK 39                      ; input_begin
        xor     edi, edi
        mov     rsi, r12
        mov     rdx, r13
        xor     eax, eax
        syscall
        cmp     rax, -4
        je      .l
        test    rax, rax
        js      .fail
%endif
        test    rax, rax
        jz      .done
        add     r12, rax
        sub     r13, rax
        jmp     .l
%if WINDOWS
.winerr:                                ; a closed pipe is reported as an error
        mov     rax, [gs:0x30]
        cmp     dword [rax+0x68], 109   ; ERROR_BROKEN_PIPE
        je      .done
%endif
.fail:  mov     rax, -1
        jmp     .ret
.done:  mov     rax, r12
        sub     rax, r14
.ret:
        lea     rsp, [rbp-40]
        pop     r14
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbp
        pop     rbx
        ret

; read_all: like read, but the whole input must fit. Returns -2 if a byte is left: it is kept
; for the next reading.
read_all:
        push    rbx
        mov     rbx, [rax+OBJ_LEN]
        mov     ecx, 1
        call    turn_reader
        call    read_now
        cmp     rax, rbx                ; less is the end of the input, or an error
        jne     .r
        mov     rax, [D(D_INEND)]
        cmp     rax, [D(D_INPOS)]
        jne     .left
        mov     rax, [D(D_INBUF)]
        test    rax, rax
        jnz     .one
        lea     rax, [D(D_AHEAD)]
        mov     [D(D_INBUF)], rax
.one:   mov     qword [rax+OBJ_LEN], 1
        call    read_now
        test    rax, rax
        js      .r
        jz      .all
        mov     qword [D(D_INPOS)], 0
        mov     [D(D_INEND)], rax
.left:  mov     rax, -2
        jmp     .r
.all:   mov     rax, rbx
.r:     xor     ecx, ecx
        call    turn_reader
        pop     rbx
        ret

; read_some: fills in the u8 array in rax with what standard input has now, waiting if there is
; nothing. Returns rax = bytes read, 0 at the end, or -1 on error.
read_some:
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        push    rax
        call    flush                   ; a prompt must appear before the program waits
        pop     rdi
        and     rsp, -16
%if WINDOWS
        sub     rsp, 48
        mov     ecx, -10
        SYSTEM  GetStdHandle
        mov     rcx, rax
        lea     rdx, [rdi+OBJ_DATA]
        mov     r8, [rdi]
        lea     r9, [rsp+40]
        mov     dword [rsp+40], 0
        mov     qword [rsp+32], 0
        call    wait_input
        mov     eax, [rsp+40]
        jnz     .r
        mov     rax, [gs:0x30]
        cmp     dword [rax+0x68], 109   ; ERROR_BROKEN_PIPE: the other side closed it
        mov     eax, 0
        je      .r
        mov     rax, -1
%else
        lea     rsi, [rdi+OBJ_DATA]
        mov     rdx, [rdi]
.l:     push    rdx
        IN_TASK 39
        pop     rdx
        xor     edi, edi
        xor     eax, eax
        syscall
        cmp     rax, -4                 ; EINTR
        je      .l
%endif
.r:     lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret

%if WINDOWS
; wait_input: ReadFile, with its arguments as it has them. The zero flag is set if it fails.
wait_input:
        push    rbp
        mov     rbp, rsp
        sub     rsp, 48
        mov     [rbp+16], rcx           ; in the room that a function of the system has there
        mov     [rbp+24], rdx
        mov     [rbp+32], r8
        mov     [rbp+40], r9
        IN_TASK 39
        mov     rcx, [rbp+16]
        mov     rdx, [rbp+24]
        mov     r8, [rbp+32]
        mov     r9, [rbp+40]
        mov     qword [rsp+32], 0
        SYSTEM  ReadFile
        IN_TASK 40                      ; input_end
        test    eax, eax
        leave
        ret
%endif
