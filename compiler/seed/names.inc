; Host functions: how a Types program reaches arguments, files and other programs. To the
; checker they are functions like any other, with a signature from this table and no body.

%macro HOST_FN 7        ; name, error or 0, effect, result, number of parameters, first, second
        dd      W_%1, %2, %3, %4, %5, %6, %7
%endmacro
%macro HOST_FN_LAST 1   ; type of the third parameter
        dd      %1
%endmacro
%define HOST_ROW 32
%define BYTES_IN  TY_RO | TY_U8
%define BYTES_OUT TY_REF | TY_U8
host_table:                     ; in the order of the entries of the runtime
        HOST_FN readArguments, 0, FX_ARGS, TY_USIZE, 1, BYTES_OUT, 0
        HOST_FN_LAST 0
        HOST_FN readFile, W_ReadFailed, FX_READ, TY_USIZE, 2, BYTES_IN, BYTES_OUT
        HOST_FN_LAST 0
        HOST_FN writeFile, W_WriteFailed, FX_WRITE, TY_VOID, 3, BYTES_IN, BYTES_IN
        HOST_FN_LAST TY_BOOL
        HOST_FN writeOutput, 0, FX_OUT, TY_VOID, 1, BYTES_IN, 0
        HOST_FN_LAST 0
        HOST_FN writeError, 0, FX_ERR, TY_VOID, 1, BYTES_IN, 0
        HOST_FN_LAST 0
        HOST_FN runProgram, W_RunFailed, FX_RUN, TY_VOID, 1, BYTES_IN, 0
        HOST_FN_LAST 0
        HOST_FN sendOutput, W_WriteFailed, FX_OUT, TY_VOID, 1, BYTES_IN, 0
        HOST_FN_LAST 0

; host_names: gives the host functions and their errors a meaning, before the source is read
host_names:
        push    rbx
        push    r12
        push    r13
        push    r14
        push    r15
        lea     rbx, [host_table]
        xor     r12d, r12d
.fn:    mov     edi, F_size
        call    arena
        mov     r13, rax
        mov     edi, S_size
        call    arena
        mov     r14, rax
        mov     dword [r14+S.kind], SY_FUNC
        mov     [r14+S.node], r13
        mov     eax, [rbx]
        mov     [r14+S.name], rax
        mov     [r13+F.name], rax
        shl     rax, 5
        add     rax, [names]
        mov     [rax+NM.sym], r14
        mov     eax, [rbx+8]
        mov     [r13+F.uses], rax
        mov     eax, [rbx+12]
        mov     [r13+F.ret], eax
        mov     eax, [rbx+16]
        mov     [r13+F.nparam], eax
        lea     r14, [r13+F.params]     ; where to link the next parameter
        xor     r15d, r15d
.param: mov     edi, S_size
        call    arena
        mov     ecx, [rbx+20+r15*4]
        mov     [rax+S.type], ecx
        mov     [r14], rax
        lea     r14, [rax+S.all]
        inc     r15d
        cmp     r15d, [rbx+16]
        jb      .param
        add     rbx, HOST_ROW
        inc     r12d
        cmp     r12d, HOST_ENTRIES
        jb      .fn
        mov     ebx, W_WriteFailed      ; an error without a number until it is mentioned
        call    .error
        mov     ebx, W_RunFailed
        call    .error
        mov     ebx, W_InputTooLong
        call    .error
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret
.error: mov     edi, S_size
        call    arena
        mov     dword [rax+S.kind], SY_ERROR
        mov     [rax+S.name], rbx
        shl     rbx, 5
        add     rbx, [names]
        mov     [rbx+NM.sym], rax
        ret

; host_errors: after the parser, numbers the errors that this program can meet
host_errors:
        push    rbx
        push    r12
        mov     rbx, [tokens]
.next:  mov     eax, [rbx]
        cmp     eax, K_EOF
        je      .functions
        cmp     eax, K_IDENT
        jne     .skip
        mov     eax, [rbx+T.val]
        mov     ecx, W_WriteFailed
        cmp     eax, W_writeFile
        je      .number
        cmp     eax, W_sendOutput
        je      .number
        cmp     eax, W_WriteFailed
        je      .number
        mov     ecx, W_RunFailed
        cmp     eax, W_runProgram
        je      .number
        cmp     eax, W_RunFailed
        je      .number
        mov     ecx, W_InputTooLong
        cmp     eax, W_readInput
        je      .number
        cmp     eax, W_InputTooLong
        jne     .skip
.number:
        shl     ecx, 5
        add     rcx, [names]
        mov     rcx, [rcx+NM.sym]
        cmp     dword [rcx+S.err], 0
        jne     .skip
        mov     eax, [nerrors]
        inc     eax
        cmp     eax, 63
        ja      parse_program.errlim
        mov     [nerrors], eax
        mov     [rcx+S.err], eax
.skip:  add     rbx, T_size
        jmp     .next
.functions:
        lea     rbx, [host_table]
        mov     r12d, HOST_ENTRIES
.fn:    mov     eax, [rbx+4]
        mov     ecx, ERR_READ
        cmp     eax, W_ReadFailed
        je      .set
        xor     ecx, ecx
        test    eax, eax
        jz      .set
        shl     eax, 5
        add     rax, [names]
        mov     rax, [rax+NM.sym]
        mov     ecx, [rax+S.err]
.set:   test    ecx, ecx
        jz      .n
        mov     eax, [rbx]
        shl     eax, 5
        add     rax, [names]
        mov     rax, [rax+NM.sym]
        mov     rax, [rax+S.node]
        mov     [rax+F.hosterr], ecx
        bts     [rax+F.throws], rcx
.n:     add     rbx, HOST_ROW
        dec     r12d
        jnz     .fn
        pop     r12
        pop     rbx
        ret

; long_error: returns eax = number of InputTooLong. Keeps the other registers.
long_error:
        mov     rax, [names]
        mov     rax, [rax+W_InputTooLong*32+NM.sym]
        mov     eax, [rax+S.err]
        ret

; host_code: r15 = end of the whole runtime, just copied. Takes the host functions out if the
; program does not name them, and tells where they are.
host_code:
        mov     rcx, [target_rt]
        mov     rcx, [rcx+RT_HOST]
        add     rcx, [text]             ; address of the first one
        mov     rbx, [tokens]
        xor     edx, edx
.next:  mov     eax, [rbx]
        cmp     eax, K_EOF
        je      .end
        cmp     eax, K_IDENT
        jne     .skip
        mov     eax, [rbx+T.val]
        sub     eax, FIRST_HOST
        cmp     eax, HOST_ENTRIES
        adc     edx, 0
.skip:  add     rbx, T_size
        jmp     .next
.end:   mov     qword [entry], 0
        test    edx, edx
        jnz     .place
        mov     rdi, rcx                ; what follows the program must stay zero
        mov     rcx, r15
        sub     rcx, rdi
        mov     r15, rdi
        xor     eax, eax
        rep     stosb
        ret
.place: mov     rax, [target_rt]
        mov     rax, [rax+RT_LOADER]
        mov     [entry], rax
        lea     rbx, [host_table]
        mov     edx, HOST_ENTRIES
.fn:    mov     eax, [rbx]
        shl     eax, 5
        add     rax, [names]
        mov     rax, [rax+NM.sym]
        mov     rax, [rax+S.node]
        mov     [rax+F.addr], rcx
        add     rcx, ENTRY_SIZE
        add     rbx, HOST_ROW
        dec     edx
        jnz     .fn
        ret
