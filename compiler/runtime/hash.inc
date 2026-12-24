; Where a key goes in a Map or Set: SipHash-2-4, of Jean-Philippe Aumasson and Daniel J. Bernstein,
; with a secret that each process draws when it hashes for the first time. Without the secret,
; nobody can choose keys that go to the same place.
;
; D_SECRET has the state that the secret gives, from v0 to v3; v0 = 0 before there is one.

%macro SIP_ROUND 0                      ; v0 = r8, v1 = r9, v2 = r10, v3 = r11
        add     r8, r9
        add     r10, r11
        rol     r9, 13
        rol     r11, 16
        xor     r9, r8
        xor     r11, r10
        rol     r8, 32
        add     r10, r9
        add     r8, r11
        rol     r9, 17
        rol     r11, 21
        xor     r9, r10
        xor     r11, r8
        rol     r10, 32
%endmacro

%macro SIP_BLOCK 1
        xor     r11, %1
        SIP_ROUND
        SIP_ROUND
        xor     r8, %1
%endmacro

%macro SIP_START 1                      ; %1 = where to go to draw the secret
        mov     r8, [D(D_SECRET)]
        test    r8, r8
        jz      %1
        mov     r9, [D(D_SECRET + 8)]
        mov     r10, [D(D_SECRET + 16)]
        mov     r11, [D(D_SECRET + 24)]
%endmacro

; #hashNumber(x): u64, the hash of its 8 bytes
hash_number:
        SIP_START .first
        SIP_BLOCK rax
        mov     rax, 8 << 56
sip_last:                               ; rax = last block
        SIP_BLOCK rax
        xor     r10, 0xff
        SIP_ROUND
        SIP_ROUND
        SIP_ROUND
        SIP_ROUND
        mov     rax, r8
        xor     rax, r9
        xor     rax, r10
        xor     rax, r11
        ret
hash_number.first:
        call    draw_secret
        jmp     hash_number

; #hashText(s): u64, the hash of its bytes
hash_text:
        SIP_START .first
        push    rbx
        mov     rcx, [rax+OBJ_LEN]
        lea     rdx, [rax+OBJ_DATA]
        mov     rbx, rcx
        shl     rbx, 56                 ; the last block has the length and what is left
        shr     rcx, 3
        jz      .rest
.l:     mov     rax, [rdx]
        SIP_BLOCK rax
        add     rdx, 8
        dec     rcx
        jnz     .l
.rest:  mov     rcx, rbx
        shr     rcx, 56 - 3
        and     ecx, 7 << 3
        jz      .last
        mov     rax, [rdx]              ; the object goes on, or its page does
        neg     ecx                     ; 64 - 8 * bytes, as a shift only looks at 6 bits
        shl     rax, cl
        shr     rax, cl
        or      rbx, rax
.last:  mov     rax, rbx
        pop     rbx
        jmp     sip_last
.first: call    draw_secret
        jmp     hash_text

; Fills D_SECRET with 16 bytes from the system. Keeps rax.
draw_secret:
        push    rax
        push    rbx
        push    rsi
        push    rdi
        sub     rsp, 24
.again:
%if WINDOWS
        mov     rbx, rsp
        and     rsp, -16
        sub     rsp, 32
        lea     rcx, [s_advapi]
        call    [D(I_LoadLibrary)]
        test    rax, rax
        jz      .failed
        mov     rcx, rax
        lea     rdx, [s_random]
        call    [D(I_GetProcAddress)]
        test    rax, rax
        jz      .failed
        mov     rcx, rbx
        mov     edx, 16
        call    rax
        mov     rsp, rbx
        test    al, al
        jz      .failed
%else
        mov     eax, 318                ; getrandom
        mov     rdi, rsp
        mov     esi, 16
        xor     edx, edx
        syscall
        cmp     rax, -4                 ; EINTR
        je      .again
        cmp     rax, 16
        jne     .failed
%endif
        mov     rsi, [rsp]
        mov     rdi, [rsp+8]
        mov     rax, 0x736f6d6570736575
        xor     rax, rsi
        jz      .again
        mov     rcx, 0x646f72616e646f6d
        xor     rcx, rdi
        mov     [D(D_SECRET + 8)], rcx
        mov     rcx, 0x6c7967656e657261
        xor     rcx, rsi
        mov     [D(D_SECRET + 16)], rcx
        mov     rcx, 0x7465646279746573
        xor     rcx, rdi
        mov     [D(D_SECRET + 24)], rcx
        mov     [D(D_SECRET)], rax
        add     rsp, 24
        pop     rdi
        pop     rsi
        pop     rbx
        pop     rax
        ret
.failed:
        and     rsp, -16
        call    flush
        lea     rsi, [s_no_random]
        call    err_z
        mov     ebx, EXIT_EXHAUSTED
        jmp     quit

s_no_random:    db "the system gave no random numbers", 10, 0
%if WINDOWS
s_advapi:       db "advapi32.dll", 0
s_random:       db "SystemFunction036", 0
%endif
