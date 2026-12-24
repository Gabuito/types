; read_env: the decimal value of the environment variable named at rdx, or -1 if it is not set.
; Preserves only rbx, rbp and r12 to r15.
read_env:
%if WINDOWS
        push    rbp
        mov     rbp, rsp
        sub     rsp, 64
        and     rsp, -16
        mov     rcx, rdx
        lea     rdx, [rbp-32]
        mov     r8d, 32
        SYSTEM  GetEnvA
        lea     rsi, [rbp-32]
        dec     eax
        cmp     eax, 31
        jae     .none
        call    .parse
        leave
        ret
.none:  mov     rax, -1
        leave
        ret
%else
        mov     rsi, [D(D_ENV)]
.var:   mov     rdi, [rsi]
        add     rsi, 8
        test    rdi, rdi
        jz      .none
        mov     rcx, rdx
.cmp:   mov     al, [rcx]
        test    al, al
        jz      .eq
        cmp     al, [rdi]
        jne     .var
        inc     rcx
        inc     rdi
        jmp     .cmp
.eq:    cmp     byte [rdi], '='
        jne     .var
        lea     rsi, [rdi+1]
        jmp     .parse
.none:  mov     rax, -1
        ret
%endif
.parse: xor     ecx, ecx
        xor     eax, eax
.digit: lodsb
        sub     al, '0'
        cmp     al, 9
        ja      .end
        imul    rcx, rcx, 10
        add     rcx, rax
        jmp     .digit
.end:   mov     rax, rcx
        ret
