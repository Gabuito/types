; What the library uses to ask the system for something: only it can write these names. A call is
; as safe as its arguments, so each one is wrapped by a function that checks them.

; #call(target, a, b, c, d, e, f): u64. Linux: target is the number of a system call, and the
; result is what it returns. Windows: target is the address of a function.
system_call:
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
%if WINDOWS
        sub     rsp, 48
        and     rsp, -16
        mov     rcx, [rbp+24]
        mov     rdx, [rbp+32]
        mov     r8, [rbp+40]
        mov     r9, [rbp+48]
        mov     r10, [rbp+56]
        mov     [rsp+32], r10
        mov     [rsp+40], rax
        call    [rbp+16]
        mov     rcx, [gs:0x30]
        mov     ecx, [rcx+0x68]
        THREAD  r10
        mov     [r10+TH_FAILURE], rcx
%else
        mov     rdi, [rbp+24]
        mov     rsi, [rbp+32]
        mov     rdx, [rbp+40]
        mov     r10, [rbp+48]
        mov     r8, [rbp+56]
        mov     r9, rax
        mov     rax, [rbp+16]
        syscall
%endif
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret

; #callLong(target, arguments: u64[]): u64, for functions of Windows with more than 6 arguments.
; There are from 4 to 12.
system_call_long:
%if WINDOWS
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        sub     rsp, 96
        and     rsp, -16
        mov     ecx, [rax+OBJ_LEN]
        mov     rsi, [rax+ARR_STORAGE]
        add     rsi, OBJ_DATA
        mov     rdi, rsp
        cld
        rep     movsq
        mov     rcx, [rsp]
        mov     rdx, [rsp+8]
        mov     r8, [rsp+16]
        mov     r9, [rsp+24]
        call    [rbp+16]
        mov     rcx, [gs:0x30]
        mov     ecx, [rcx+0x68]
        THREAD  r10
        mov     [r10+TH_FAILURE], rcx
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret
%else
        ud2
%endif

; #failure(): u64, on Windows, why the last #call failed
system_failure:
        THREAD  r10
        mov     rax, [r10+TH_FAILURE]
        ret

; #imported(i): u64, on Windows, the address of function i of layout.inc. Only a program with
; the part RUN, like the compiler, has them all; others cannot use this
system_import:
%if WINDOWS
        xor     ecx, ecx
        cmp     rax, I_KERNEL
        setae   cl                      ; the zero after a library
        cmp     rax, I_SECURITY
        sbb     rcx, -1
        add     rax, rcx
        lea     rcx, [C(IAT_AT)]
        mov     rax, [rcx+rax*8]
        ret
%else
        ud2
%endif

; #windows(): boolean
system_windows:
        mov     eax, WINDOWS
        ret

; #place(x): u64, the address of a string or array
place_of:
        ret

; #word(address): u64, the 8 bytes there
word_at:
        mov     rax, [rax]
        ret

; #peek(address, type): any, the integer of this type that is there, extended to 64 bits. The types are
; numbered as in src/defs.ty: i8 to i64 are 1 to 4, and u8 to usize, 5 to 9.
peek:
        mov     rcx, [rsp+8]
        cmp     eax, 5
        je      .u8
        jb      .signed
        cmp     eax, 7
        je      .u32
        jb      .u16
.whole: mov     rax, [rcx]
        ret
.u8:    movzx   eax, byte [rcx]
        ret
.u16:   movzx   eax, word [rcx]
        ret
.u32:   mov     eax, [rcx]
        ret
.signed:
        cmp     eax, 2
        je      .i16
        jb      .i8
        cmp     eax, 4
        je      .whole
        movsxd  rax, dword [rcx]
        ret
.i16:   movsx   rax, word [rcx]
        ret
.i8:    movsx   rax, byte [rcx]
        ret

; #poke(address, value, size): void, the first bytes of the value, which are 1, 2, 4 or 8.
poke:
        mov     rcx, [rsp+8]
        mov     rdx, [rsp+16]
        cmp     eax, 2
        je      .two
        jb      .one
        cmp     eax, 4
        je      .four
        mov     [rcx], rdx
        ret
.one:   mov     [rcx], dl
        ret
.two:   mov     [rcx], dx
        ret
.four:  mov     [rcx], edx
        ret

; #plain(text, from): usize, the first byte from this one on that a string of JSON cannot have as it
; is, or that is not ASCII: a quote, a backslash or a control character. The length if there is none.
text_plain:
        mov     rdx, [rsp+8]
        lea     r8, [rdx+rax+OBJ_DATA]  ; the first byte
        mov     r9, [rdx]
        lea     r9, [rdx+r9+OBJ_DATA]   ; and after the last one
        cmp     r8, r9
        jae     .r
        mov     r10, r8                 ; 16 bytes at a time, from places that are multiples of 16, so
        and     r10, -16                ; that what is read is never past the page of the last byte
        mov     ecx, r8d
        and     ecx, 15
        mov     rax, 0x2222222222222222 ; xmm6 and those after it are variables of who called
        movq    xmm4, rax
        mov     rax, 0x5c5c5c5c5c5c5c5c
        movq    xmm3, rax
        mov     rax, 0x2020202020202020
        movq    xmm5, rax
        punpcklqdq xmm4, xmm4           ; 16 quotes
        punpcklqdq xmm3, xmm3           ; 16 backslashes
        punpcklqdq xmm5, xmm5           ; 16 spaces
.next:  movdqa  xmm0, [r10]
        movdqa  xmm1, xmm0
        pcmpeqb xmm1, xmm4
        movdqa  xmm2, xmm0
        pcmpeqb xmm2, xmm3
        por     xmm1, xmm2
        movdqa  xmm2, xmm5
        pcmpgtb xmm2, xmm0              ; with a sign, so from 128 on they are negative
        por     xmm1, xmm2
        pmovmskb eax, xmm1
        shr     eax, cl
        test    eax, eax
        jnz     .found
        add     r10, 16
        mov     r8, r10
        xor     ecx, ecx
        cmp     r8, r9
        jb      .next
.end:   mov     rax, [rdx]
.r:     ret
.found: bsf     eax, eax
        add     rax, r8
        cmp     rax, r9
        jae     .end
        sub     rax, rdx
        sub     rax, OBJ_DATA
        ret

; #report(kind, text): void, the same, with a text after it. Kind 0 is an error that left a test, and
; 255 is nothing wrong: a test starts, so what it prints goes out at once, for who will end it if it
; takes too long. DEFECT_GREW is at the last call written in the program that has not returned: f may
; have called std after the method started.
report:
        cmp     qword [rsp+8], 255
        jne     .said
        mov     byte [D(D_EAGER)], 1
        ret
.said:  THREAD  r10
        mov     [r10+TH_DETAIL], rax
        mov     rax, [rsp+8]
        cmp     eax, DEFECT_GREW
        jne     misuse
        call    last_call
        mov     edx, eax
        shl     r8d, 8
        lea     eax, [r8+DEFECT_GREW]
        jmp     defect
; #misuse(kind): void, the defect of this kind, at the last call of std in the program
misuse:
        THREAD  r10
        mov     rdx, [r10+TH_SITE]
        mov     rcx, rdx
        mov     rdi, rdx
        shr     rdi, 46
        shl     edi, 8
        or      eax, edi
        shr     rdx, 23
        and     edx, 0x7fffff
        and     ecx, 0x7fffff
        jmp     defect

; #environment(): u64, on Linux, the address of the list of the environment variables
environment:
%if WINDOWS
        ud2
%else
        mov     rax, [D(D_ENV)]
        ret
%endif

; #flush(): void, what the program printed goes out before it waits for something
flush_now:
        push    rbp
        mov     rbp, rsp
        push    rbx
        push    rsi
        push    rdi
        and     rsp, -16
        call    flush
        lea     rsp, [rbp-24]
        pop     rdi
        pop     rsi
        pop     rbx
        pop     rbp
        ret

; close_resource: rax = what std keeps a file or connection in, or 0 for nothing to do. Closes it, once.
close_resource:
        test    rax, rax
        jz      .r
        mov     rcx, [rax+RESOURCE_HANDLE]
        cmp     rcx, -1
        je      .r
        mov     qword [rax+RESOURCE_HANDLE], -1
        THREAD  r10
        cmp     qword [r10+TH_MARK], 0
        je      .now
        push    rax
        push    rcx
        SHARED  36                      ; own_forget
        pop     rcx
        pop     rax
.now:   push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        and     rsp, -16
%if WINDOWS
        sub     rsp, 32
        mov     rax, [rax+RESOURCE_CLOSER]
        test    rax, rax
        jz      .file
        call    rax
        jmp     .closed
.file:  SYSTEM  CloseHandle
.closed:
%else
        mov     rdi, rcx
        mov     eax, 3                  ; close
        syscall
%endif
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
.r:     ret
