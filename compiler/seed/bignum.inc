; Fixed-width unsigned integers of BN bytes, enough for exact f64 <-> decimal conversion.
%define BN  192                 ; 1536 bits
%define BNW 24                  ; 64-bit words

; bn_set: [rdi] = rax. Clobbers rcx, rdx.
bn_set:
        mov     [rdi], rax
        xor     edx, edx
        mov     ecx, BNW-1
.l:     mov     [rdi+rcx*8], rdx
        dec     ecx
        jnz     .l
        ret

; bn_copy: [rdi] = [rsi]. Clobbers rax, rcx.
bn_copy:
        mov     ecx, BNW-1
.l:     mov     rax, [rsi+rcx*8]
        mov     [rdi+rcx*8], rax
        dec     ecx
        jns     .l
        ret

; bn_mul: [rdi] *= rsi. Clobbers rax, rcx, rdx, r8.
bn_mul:
        xor     ecx, ecx
        xor     r8d, r8d
.l:     mov     rax, [rdi+rcx*8]
        mul     rsi
        add     rax, r8
        adc     rdx, 0
        mov     [rdi+rcx*8], rax
        mov     r8, rdx
        inc     ecx
        cmp     ecx, BNW
        jne     .l
        ret

; bn_shl: [rdi] <<= esi bits. Clobbers rax, rcx, rdx, rsi.
bn_shl:
.l:     mov     ecx, esi
        cmp     ecx, 63
        jbe     .last
        mov     ecx, 63
.last:  test    ecx, ecx
        jz      .r
        sub     esi, ecx
        mov     edx, BNW-1
.w:     mov     rax, [rdi+rdx*8-8]
        shld    [rdi+rdx*8], rax, cl
        dec     edx
        jnz     .w
        shl     qword [rdi], cl
        jmp     .l
.r:     ret

; bn_add: [rdi] += [rsi]. Clobbers rax, rcx, rdx.
bn_add:
        xor     ecx, ecx
        mov     edx, BNW
        clc
.l:     mov     rax, [rsi+rcx*8]
        adc     [rdi+rcx*8], rax
        inc     ecx
        dec     edx
        jnz     .l
        ret

; bn_sub: [rdi] -= [rsi]. Clobbers rax, rcx, rdx.
bn_sub:
        xor     ecx, ecx
        mov     edx, BNW
        clc
.l:     mov     rax, [rsi+rcx*8]
        sbb     [rdi+rcx*8], rax
        inc     ecx
        dec     edx
        jnz     .l
        ret

; bn_cmp: flags of [rdi] ? [rsi], unsigned (use ja/jb/je). Clobbers rax, rcx.
bn_cmp:
        mov     ecx, BNW-1
.l:     mov     rax, [rdi+rcx*8]
        cmp     rax, [rsi+rcx*8]
        jne     .r
        dec     ecx
        jns     .l
        xor     eax, eax
.r:     ret
