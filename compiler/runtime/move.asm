; What `fill` and `set` of the arrays that the collector does not have need. The compiler puts it
; after the functions of a program that uses one of them. Changes only rax, rcx, rdx, r8 to r11 and
; xmm0 to xmm5, and neither calls the rest of the runtime nor uses the stack of the program, besides
; one address.

        bits    64
        default rel
        org     0

SPREAD_AT equ   0x100                   ; also in defs.ty

; move: r8 bytes from rdx to rcx, as if all had been read before any is written. Keeps r9 to r11 and
; xmm5.
move:   cmp     r8, 16
        jb      .small
        mov     rax, rcx
        sub     rax, rdx
        cmp     rax, r8
        jb      .back                   ; the end of the source would be lost
        movdqu  xmm4, [rdx+r8-16]       ; the end, which the loop leaves behind
        lea     rax, [rcx+r8-16]
.wide:  sub     r8, 32
        jb      .last
        movdqu  xmm0, [rdx]
        movdqu  xmm1, [rdx+16]
        movdqu  [rcx], xmm0
        movdqu  [rcx+16], xmm1
        add     rdx, 32
        add     rcx, 32
        jmp     .wide
.last:  add     r8, 32
        cmp     r8, 16
        jb      .end
        movdqu  xmm0, [rdx]
        movdqu  [rcx], xmm0
.end:   movdqu  [rax], xmm4
        ret

.back:  movdqu  xmm4, [rdx]             ; the same, from the end to the start
.wider: sub     r8, 32
        jb      .first
        movdqu  xmm0, [rdx+r8+16]
        movdqu  xmm1, [rdx+r8]
        movdqu  [rcx+r8+16], xmm0
        movdqu  [rcx+r8], xmm1
        jmp     .wider
.first: add     r8, 32
        cmp     r8, 16
        jb      .start
        movdqu  xmm0, [rdx+r8-16]
        movdqu  [rcx+r8-16], xmm0
.start: movdqu  [rcx], xmm4
        ret

.small: cmp     r8d, 8
        jb      .tiny
        movq    xmm0, [rdx]
        movq    xmm1, [rdx+r8-8]
        movq    [rcx], xmm0
        movq    [rcx+r8-8], xmm1
        ret
.tiny:  cmp     r8d, 4
        jb      .bytes
        movd    xmm0, [rdx]
        movd    xmm1, [rdx+r8-4]
        movd    [rcx], xmm0
        movd    [rcx+r8-4], xmm1
        ret
.bytes: cmp     r8d, 2
        jb      .one
        movzx   eax, word [rdx]
        movzx   edx, byte [rdx+r8-1]
        mov     [rcx], ax
        mov     [rcx+r8-1], dl
        ret
.one:   test    r8d, r8d
        jz      .none
        movzx   eax, byte [rdx]
        mov     [rcx], al
.none:  ret

; spread: the first rdx bytes at rcx are repeated until there are r8, a multiple of rdx.
        times   SPREAD_AT-($-$$) db 0xcc
spread: lea     r9, [rcx+r8]            ; where it ends
        mov     r11, rcx                ; what is repeated
        lea     r10, [rcx+rdx]          ; what is ready
.more:  mov     r8, r9
        sub     r8, r10
        jbe     move.none
        cmp     r8, rdx
        cmova   r8, rdx
        movq    xmm5, rdx
        mov     rcx, r10
        mov     rdx, r11
        add     r10, r8
        call    move
        movq    rdx, xmm5
        cmp     rdx, 2048               ; from here on, always the same piece, which stays near
        jae     .more
        mov     rdx, r10
        sub     rdx, r11
        jmp     .more
