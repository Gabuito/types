; Strings, arrays and numbers of managed programs.

; f64 that may be null: these bits, a NaN that no operation gives, mean null.
%define NULL_F64 0x7ff800006e756c6c
%define INBUF_SIZE 0x10000

; First, routines called straight from the code of the program, with arguments in registers.

; copy: rcx bytes from rsi to rdi, which do not overlap. Changes rax, rcx, rdx, rsi, rdi and
; xmm0 to xmm3.
        align   16, db 0xcc
copy:
        cmp     rcx, 16
        jb      .small
        cmp     rcx, 1024
        ja      .huge
        movdqu  xmm3, [rsi+rcx-16]      ; the end, which the loop leaves behind
        lea     rdx, [rdi+rcx-16]
.wide:  sub     rcx, 32
        jb      .last
        movdqu  xmm0, [rsi]
        movdqu  xmm1, [rsi+16]
        movdqu  [rdi], xmm0
        movdqu  [rdi+16], xmm1
        add     rsi, 32
        add     rdi, 32
        jmp     .wide
.last:  add     ecx, 32
        cmp     ecx, 16
        jb      .end
        movdqu  xmm0, [rsi]
        movdqu  [rdi], xmm0
.end:   movdqu  [rdx], xmm3
        ret
.huge:  rep     movsb
        ret
.small: cmp     ecx, 8
        jb      .tiny
        mov     rax, [rsi]
        mov     rdx, [rsi+rcx-8]
        mov     [rdi], rax
        mov     [rdi+rcx-8], rdx
        ret
.tiny:  cmp     ecx, 4
        jb      .bytes
        mov     eax, [rsi]
        mov     edx, [rsi+rcx-4]
        mov     [rdi], eax
        mov     [rdi+rcx-4], edx
        ret
.bytes: test    ecx, ecx
        jz      .r
        movzx   eax, byte [rsi]
        movzx   edx, byte [rsi+rcx-1]
        mov     [rdi], al
        mov     [rdi+rcx-1], dl
        cmp     ecx, 3
        jb      .r
        movzx   eax, byte [rsi+1]
        mov     [rdi+1], al
.r:     ret

; new_text: rax = length. Returns a string whose bytes the caller must fill in.
new_text:
        push    rax
        add     rax, OBJ_DATA
        jc      exhausted
        call    gc_alloc
        pop     rcx
        mov     [rax+OBJ_LEN], rcx
        mov     qword [rax+OBJ_KIND], KIND_LEAF
        ret

; new_object: ecx = bytes, edx = fields that may be references
new_object:
        push    rdx
        mov     eax, ecx
        call    gc_alloc
        pop     rdx
        mov     ecx, KIND_PLAIN
        test    edx, edx
        jz      .kind
        mov     ecx, KIND_OBJECT
.kind:
        mov     [rax+OBJ_KIND], ecx
        mov     [rax+OBJ_TRACED], edx
        ret

; new_array: rax = capacity, ecx = bytes of an element, edx = kind. The length is 0.
new_array:
        push    rbx
        push    rsi
        push    rdi                     ; the storage is a root here
        mov     rbx, rax
        mov     esi, edx
        xor     edi, edi
        test    rax, rax
        jz      .array
        call    array_bytes
        call    gc_alloc
        mov     [rax], rbx
        mov     qword [rax+OBJ_KIND], KIND_LEAF
        mov     rdi, rax
.array: mov     eax, ARR_SIZE
        call    gc_alloc
        mov     qword [rax], 0
        mov     [rax+OBJ_KIND], rsi
        mov     [rax+ARR_STORAGE], rdi
        mov     [rax+ARR_CAPACITY], rbx
        pop     rdi
        pop     rsi
        pop     rbx
        ret

; #room(count, bytes, kind): an empty array with room for them
array_room:
        mov     edx, eax
        mov     ecx, [rsp+16]
        mov     rax, [rsp+8]
        jmp     new_array

; array_bytes: rax = elements, rcx = bytes of each. Returns rax = bytes with the header.
array_bytes:
        mul     rcx
        test    rdx, rdx
        jnz     exhausted
        mov     rdx, rax
        shr     rdx, 48
        jnz     exhausted
        add     rax, OBJ_DATA
        ret

; array_grow: rcx = array, edx = bytes of an element. Room for one more. Preserves
; rax, rcx and xmm0; returns rdx = length.
array_grow:
        push    rbx
        push    rsi
        push    rdi
        push    rax                     ; the value about to be stored, and
        push    rcx                     ; the array: both roots
        mov     rbx, rcx
        mov     rax, [rbx+ARR_CAPACITY]
        mov     ecx, edx
        lea     rax, [rax*2+4]
        cmp     ecx, 1
        jne     .size
        add     rax, 12                 ; bytes: at least 16
.size:  mov     rdi, rax
        push    rcx
        call    array_bytes
        cmp     rax, SMALL_LIMIT
        jbe     .get
        add     rax, B_DATA + 4095      ; whatever fits in the pages it takes
        and     rax, -4096
        sub     rax, B_DATA
        mov     rdi, rax
        sub     rax, OBJ_DATA
        xor     edx, edx
        div     qword [rsp]
        xchg    rax, rdi
.get:   sub     rsp, 8
        movsd   [rsp], xmm0
        call    gc_alloc
        movsd   xmm0, [rsp]
        add     rsp, 8
        pop     rcx
        mov     [rax], rdi
        mov     qword [rax+OBJ_KIND], KIND_LEAF
        xchg    rdi, [rbx+ARR_CAPACITY]
        mov     rsi, [rbx+ARR_STORAGE]
        mov     [rbx+ARR_STORAGE], rax
        test    rsi, rsi
        jz      .r
        push    rsi
        sub     rsp, 8
        movsd   [rsp], xmm0
        imul    rcx, rdi
        lea     rdi, [rax+OBJ_DATA]
        add     rsi, OBJ_DATA
        call    copy
        movsd   xmm0, [rsp]
        add     rsp, 8
        pop     rax
        call    gc_release              ; only the array referred to it
.r:     pop     rcx
        pop     rax
        mov     rdx, [rcx]
        pop     rdi
        pop     rsi
        pop     rbx
        ret

; concat: ecx = how many strings; they are at [rsp], [rsp+8] and so on at the call
concat:
        push    rbx
        push    rsi
        push    rdi
        push    r12
        lea     rbx, [rsp+40]
        mov     r12d, ecx
        xor     eax, eax
        xor     edx, edx
.sum:   mov     rsi, [rbx+rdx*8]
        add     rax, [rsi]
        inc     edx
        cmp     edx, r12d
        jb      .sum
        call    new_text
        push    rax
        lea     rdi, [rax+OBJ_DATA]
.part:  mov     rsi, [rbx]
        add     rbx, 8
        mov     rcx, [rsi]
        add     rsi, OBJ_DATA
        push    rdi
        push    rcx
        call    copy
        pop     rcx
        pop     rdi
        add     rdi, rcx
        dec     r12d
        jnz     .part
        pop     rax
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbx
        ret

; text_append: like concat, but the first string is that of the variable that receives the result.
; A string made here keeps, in the place of OBJ_TRACED, how many times 16 bytes it has room for,
; until the variable gives it another name (E_KEPT). While it does, only that variable refers to
; it, and what comes next is written after its end. The first time takes no room beyond what the
; slot has; from the second on, half more than it had.
text_append:
        push    rbx
        push    rsi
        push    rdi
        push    r12
        push    r13
        lea     rbx, [rsp+48]
        mov     r12d, ecx
        xor     r13d, r13d
.sum:   dec     ecx
        mov     rsi, [rbx+rcx*8]
        add     r13, [rsi]
        test    ecx, ecx
        jnz     .sum
        mov     edx, [rsi+OBJ_TRACED]   ; rsi = the first
        shl     rdx, 4
        lea     rax, [r13+OBJ_DATA]
        cmp     rax, rdx
        jbe     .fits
        mov     rcx, rdx
        shr     rcx, 1
        add     rcx, rdx
        cmp     rax, rcx
        cmovb   rax, rcx
        cmp     rax, SMALL_LIMIT
        ja      .large
        call    class_of
        lea     rdx, [class_sizes]
        movzx   eax, word [rdx+rcx*2]
        jmp     .get
.large: add     rax, B_DATA + 4095      ; whatever fits in the pages it takes
        and     rax, -4096
        sub     rax, B_DATA
.get:   mov     rdi, rax
        call    gc_alloc
        shr     rdi, 4
        mov     ecx, -1
        cmp     rdi, rcx
        cmova   rdi, rcx
        mov     dword [rax+OBJ_KIND], KIND_LEAF
        mov     [rax+OBJ_TRACED], edi
        push    rax
        lea     rdi, [rax+OBJ_DATA]
        mov     rcx, [rsi]
        mov     [rax], rcx
        add     rsi, OBJ_DATA
        call    copy
        mov     rax, [rbx]
        cmp     dword [rax+OBJ_TRACED], 0
        je      .kept
        call    gc_release              ; only the variable referred to it
.kept:  pop     rsi
.fits:  mov     rdi, [rsi]
        lea     rdi, [rsi+rdi+OBJ_DATA]
        mov     [rsi], r13
        push    rsi
.part:  dec     r12d
        jz      .r
        add     rbx, 8
        mov     rsi, [rbx]
        mov     rcx, [rsi]
        add     rsi, OBJ_DATA
        push    rdi
        push    rcx
        call    copy
        pop     rcx
        pop     rdi
        add     rdi, rcx
        jmp     .part
.r:     pop     rax
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbx
        ret

; text_equal: rax and rcx = strings or null. Zero flag set if they are the same text. Preserves
; rax. The bytes after the end belong to the slot, or to the page, so whole words can be read.
        align   16, db 0xcc
text_equal:
        cmp     rax, rcx
        je      .r
        test    rax, rax
        jz      .no
        test    rcx, rcx
        jz      .no
        mov     r8, [rax]
        cmp     r8, [rcx]
        jne     .r
        test    r8, r8                  ; an empty string has no bytes to read
        jz      .r
        xor     edx, edx
.word:  mov     r9, [rax+rdx+OBJ_DATA]
        xor     r9, [rcx+rdx+OBJ_DATA]
        add     rdx, 8
        cmp     rdx, r8
        jae     .last
        test    r9, r9
        jz      .word
.r:     ret
.last:  sub     rdx, r8                 ; bytes to ignore
        lea     ecx, [rdx*8]
        shl     r9, cl
        test    r9, r9
        ret
.no:    test    rsp, rsp                ; clears the zero flag
        ret

; text_order: rax and rcx = strings. Flags as from comparing two integers without a sign.
text_order:
        mov     r8, [rax]
        mov     r9, [rcx]
        mov     r10, r8
        cmp     r10, r9
        cmova   r10, r9                 ; bytes in both
        xor     edx, edx
.word:  cmp     rdx, r10
        jae     .same
        mov     r11, [rax+rdx+OBJ_DATA]
        push    rcx
        mov     rcx, [rcx+rdx+OBJ_DATA]
        cmp     r11, rcx
        jne     .differ
        pop     rcx
        add     rdx, 8
        jmp     .word
.differ:
        push    rbx
        mov     rbx, r11
        xor     rbx, rcx
        bsf     rbx, rbx
        shr     ebx, 3                  ; the first byte that differs
        add     rbx, rdx
        cmp     rbx, r10
        pop     rbx
        jae     .drop
        bswap   r11
        bswap   rcx
        cmp     r11, rcx
        pop     rcx                     ; keeps the flags
        ret
.drop:  pop     rcx
.same:  cmp     r8, r9
        ret

; A whole number that may be null is kept as twice its value plus 1 when that fits in 64 bits,
; or else as the address of a box with the value. Null is 0.

; box: rax = a number that does not fit. Returns rcx.
box:
        push    rax
        mov     eax, 16
        call    gc_alloc
        pop     rcx
        mov     [rax], rcx
        mov     qword [rax+OBJ_KIND], KIND_LEAF
        mov     rcx, rax
        ret

; maybe_equal: rax and rcx = numbers that may be null. Zero flag set if they are the same.
maybe_equal:
        cmp     rax, rcx
        je      .r
        mov     edx, eax
        or      edx, ecx
        and     edx, 1
        jnz     .r                      ; one is not in a box: edx is not 0
        test    rax, rax
        jz      .no
        test    rcx, rcx
        jz      .no
        mov     rdx, [rax]
        cmp     rdx, [rcx]
.r:     ret
.no:    test    rsp, rsp
        ret

; maybe_equal_f64: the bits of two f64 that may be null, as NULL_F64. The same result.
maybe_equal_f64:
        mov     rdx, NULL_F64
        cmp     rax, rdx
        je      .null
        cmp     rcx, rdx
        je      .no
        movq    xmm0, rax
        movq    xmm1, rcx
        ucomisd xmm0, xmm1
        jp      .no
        ret
.null:  cmp     rax, rcx
        ret
.no:    test    rsp, rsp
        ret

; maybe_equal_f32: the same for f32, whose null has the 64 bits set.
maybe_equal_f32:
        cmp     rax, -1
        je      .null
        cmp     rcx, -1
        je      .no
        movd    xmm0, eax
        movd    xmm1, ecx
        ucomiss xmm0, xmm1
        jp      .no
        ret
.null:  cmp     rax, rcx
        ret
.no:    test    rsp, rsp
        ret

; filled: rax = a value as 64 bits, rdx = how many, ecx = log2 of the size, r8d = kind.
; Returns a new array.
filled:
        push    rbx
        push    rsi
        push    rdi
        push    rax
        mov     rbx, rdx
        mov     esi, ecx
        mov     rax, rdx
        mov     edx, r8d
        mov     eax, 1
        shl     eax, cl
        mov     ecx, eax
        mov     rax, rbx
        call    new_array
        mov     [rax], rbx
        pop     rdx
        push    rax
        mov     rdi, [rax+ARR_STORAGE]
        test    rdi, rdi
        jz      .r
        add     rdi, OBJ_DATA
        mov     rcx, rbx
        mov     rax, rdx
        cmp     esi, 3
        je      .q
        cmp     esi, 2
        je      .d
        cmp     esi, 1
        je      .w
        rep     stosb
        jmp     .r
.w:     rep     stosw
        jmp     .r
.d:     rep     stosd
        jmp     .r
.q:     rep     stosq
.r:     pop     rax
        pop     rdi
        pop     rsi
        pop     rbx
        ret

; round: xmm0 to a whole number, like Math.floor (eax = 0), ceil (1) or trunc (2)
round:
        movq    rcx, xmm0
        mov     rdx, rcx
        shr     rdx, 52
        and     edx, 0x7ff
        cmp     edx, 1023+52            ; already whole, or not a number
        jae     .r
        movapd  xmm1, xmm0
        cvttsd2si rdx, xmm0
        cvtsi2sd xmm0, rdx
        cmp     eax, 1
        ja      .sign
        je      .up
        ucomisd xmm0, xmm1
        jbe     .sign
        mov     rdx, 0xbff0000000000000 ; -1
        jmp     .add
.up:    ucomisd xmm0, xmm1
        jae     .sign
        mov     rdx, 0x3ff0000000000000
.add:   movq    xmm1, rdx
        addsd   xmm0, xmm1
.sign:  shr     rcx, 63                 ; -0 and what rounds to it keep the sign
        shl     rcx, 63
        movq    xmm1, rcx
        orpd    xmm0, xmm1
.r:     ret

; f64_min, f64_max: of xmm0 and xmm1. NaN if one is NaN, and -0 is less than 0.
f64_min:
        ucomisd xmm0, xmm1
        jp      f64_max.nan
        jb      f64_max.r
        ja      f64_max.other
        orpd    xmm0, xmm1
        ret
f64_max:
        ucomisd xmm0, xmm1
        jp      .nan
        ja      .r
        jb      .other
        andpd   xmm0, xmm1              ; equal: only the signs of zeros can differ
        ret
.nan:   addsd   xmm0, xmm1
        ret
.other: movapd  xmm0, xmm1
.r:     ret

; ---------------------------------------------------------------- functions of the library
; From here on they are called like functions of the program, as in host.inc.

; #slice(s, from, to): string
text_slice:
        mov     rcx, [rsp+8]
        mov     rdx, [rcx]              ; length
        cmp     rax, rdx
        cmova   rax, rdx
        sub     rax, [rsp+16]
        ja      .some
        lea     rax, [empty_text]
        ret
.some:  cmp     rax, rdx
        je      .all
        cmp     rax, 1
        je      .byte
        push    rax
        call    new_text
        pop     rcx
        push    rsi
        push    rdi
        mov     rsi, [rsp+24]
        add     rsi, [rsp+32]
        add     rsi, OBJ_DATA
        lea     rdi, [rax+OBJ_DATA]
        push    rax
        call    copy
        pop     rax
        pop     rdi
        pop     rsi
        ret
.all:   mov     rax, rcx
        ret
; One byte: its string is always at the same place, outside the heap, so nothing is allocated. It
; is written each time, always with the same values, and so any thread can do it.
.byte:  mov     rdx, [rsp+16]
        movzx   edx, byte [rcx+rdx+OBJ_DATA]
        mov     ecx, edx
        shl     ecx, 5
        lea     rax, [D(D_BYTES)]
        add     rax, rcx
        mov     qword [rax+OBJ_LEN], 1
        mov     [rax+OBJ_DATA], rdx     ; the kind of a string is 0, as it is there
        ret

        CONST
        align   16, db 0
empty_text:   dq 0, 0
        TEXT

; #find(s, t, from): usize, the largest one if t is not there
text_find:
        push    rbx
        push    rsi
        push    rdi
        push    r12
        mov     rsi, [rsp+40]           ; s
        mov     rdi, [rsp+48]           ; t
        mov     r8, [rsi]
        mov     r9, [rdi]
        sub     r8, rax
        jb      .none
        sub     r8, r9                  ; last place to try, from the first one
        jb      .none
        test    r9, r9
        jz      .r
        lea     r10, [rsi+rax+OBJ_DATA] ; first place
        add     r8, r10
        movzx   ecx, byte [rdi+OBJ_DATA]
        movzx   edx, byte [rdi+r9+OBJ_DATA-1]
        mov     r12, 0x0101010101010101
        imul    rcx, r12
        imul    rdx, r12
        movq    xmm2, rcx               ; the first byte of t, in every place
        movq    xmm3, rdx               ; and the last
        punpcklqdq xmm2, xmm2
        punpcklqdq xmm3, xmm3
        mov     r11, r10
.wide:  lea     rax, [r11+15]
        cmp     rax, r8
        ja      .one                    ; fewer than 16 places
        movdqu  xmm0, [r11]
        movdqu  xmm1, [r11+r9-1]
        pcmpeqb xmm0, xmm2
        pcmpeqb xmm1, xmm3
        pand    xmm0, xmm1
        pmovmskb ebx, xmm0
.bit:   test    ebx, ebx
        jz      .skip
        bsf     eax, ebx
        lea     rcx, [rbx-1]
        and     ebx, ecx
        add     rax, r11
        call    .same
        jne     .bit
        jmp     .found
.skip:  add     r11, 16
        jmp     .wide
.one:   cmp     r11, r8
        ja      .none
        mov     rax, r11
        call    .same
        je      .found
        inc     r11
        jmp     .one
.found: sub     rax, rsi
        sub     rax, OBJ_DATA
.r:     pop     r12
        pop     rdi
        pop     rsi
        pop     rbx
        ret
.none:  mov     rax, -1
        jmp     .r
.same:  xor     ecx, ecx                ; is t at rax?
.byte:  mov     dl, [rax+rcx]
        cmp     dl, [rdi+rcx+OBJ_DATA]
        jne     .out
        inc     rcx
        cmp     rcx, r9
        jb      .byte
        cmp     ecx, ecx
.out:   ret

; #text(length): string, not filled in
text_new:
        jmp     new_text

; #put(s, i, byte): void
text_put:
        mov     rcx, [rsp+8]
        mov     rdx, [rsp+16]
        mov     [rcx+rdx+OBJ_DATA], al
        ret

; #copy(to, at, from, start, count): void
text_copy:
        push    rsi
        push    rdi
        mov     rcx, rax
        mov     rdi, [rsp+24]
        add     rdi, [rsp+32]
        add     rdi, OBJ_DATA
        mov     rsi, [rsp+40]
        add     rsi, [rsp+48]
        add     rsi, OBJ_DATA
        call    copy
        pop     rdi
        pop     rsi
        ret

; #same(s, at, t): boolean, true if t is in s at this place
text_same:
        push    rsi
        push    rdi
        mov     rsi, [rsp+24]
        mov     rdx, [rsp+32]
        mov     rcx, [rax]
        mov     r8, [rsi]
        sub     r8, rdx
        jb      .no
        cmp     rcx, r8
        ja      .no
        lea     rsi, [rsi+rdx+OBJ_DATA]
        lea     rdi, [rax+OBJ_DATA]
        cmp     eax, eax
        repe    cmpsb
        jne     .no
        mov     eax, 1
        jmp     .r
.no:    xor     eax, eax
.r:     pop     rdi
        pop     rsi
        ret

; textOf(bytes): string
text_of:
        push    rax                     ; not a managed array, but nothing moves
        mov     rax, [rax]
        call    new_text
        pop     rcx
        push    rsi
        push    rdi
        push    rax
        lea     rsi, [rcx+OBJ_DATA]
        lea     rdi, [rax+OBJ_DATA]
        mov     rcx, [rax]
        call    copy
        pop     rax
        pop     rdi
        pop     rsi
        ret

; #textSigned(x: i64), #textUnsigned(x: u64): string
text_signed:
        test    rax, rax
        jns     text_unsigned
        neg     rax
        mov     r11d, 1
        jmp     text_digits
text_unsigned:
        xor     r11d, r11d
text_digits:
        push    rsi
        push    rdi
        push    rbp
        mov     rbp, rsp
        sub     rsp, 32
        lea     rcx, [rbp-8]
        call    decimal
        test    r11d, r11d
        jz      .sign
        dec     rcx
        mov     byte [rcx], '-'
.sign:  mov     rsi, rcx
        lea     rax, [rbp-8]
        sub     rax, rcx
        call    new_text
        mov     rcx, [rax]
        lea     rdi, [rax+OBJ_DATA]
        push    rax
        call    copy
        pop     rax
        leave
        pop     rdi
        pop     rsi
        ret

; decimal: writes the digits of rax before rcx. Returns rcx = the first. Changes rax, rdx and r8.
decimal:
        mov     r8, rax
        mov     r9, 0xcccccccccccccccd  ; 2^67 / 10
.digit: mov     rax, r8
        mul     r9
        shr     rdx, 3
        lea     rax, [rdx+rdx*4]
        add     rax, rax
        sub     r8, rax
        add     r8d, '0'
        dec     rcx
        mov     [rcx], r8b
        mov     r8, rdx
        test    rdx, rdx
        jnz     .digit
        ret

; #multiplyHigh(a, b): u64, the high half of the product
multiply_high:
        mul     qword [rsp+8]
        mov     rax, rdx
        ret
; #fromBits(x: u64): f64
from_bits:
        movq    xmm0, rax
        ret
; #power(i): u64, a word of the table of powers of ten
power:
        lea     rcx, [blob]
        add     rcx, [C(C_POWERS)]
        mov     rax, [rcx+rax*8]
        ret

; #indexOfNumber(a, x: u64, shift): usize | null, for whole numbers, booleans and references
index_number:
        mov     rdx, [rsp+8]
        mov     r8, [rsp+16]
        mov     r9, [rdx]
        mov     r10, [rdx+ARR_STORAGE]
        xor     edx, edx
        cmp     eax, 1
        jb      .bytes
        je      .words
        cmp     eax, 3
        je      .quads
.doubles:
        cmp     rdx, r9
        jae     .none
        cmp     [r10+rdx*4+OBJ_DATA], r8d
        lea     rdx, [rdx+1]
        jne     .doubles
        jmp     .found
.quads: cmp     rdx, r9
        jae     .none
        cmp     [r10+rdx*8+OBJ_DATA], r8
        lea     rdx, [rdx+1]
        jne     .quads
        jmp     .found
.words: cmp     rdx, r9
        jae     .none
        cmp     [r10+rdx*2+OBJ_DATA], r8w
        lea     rdx, [rdx+1]
        jne     .words
        jmp     .found
.bytes: cmp     rdx, r9
        jae     .none
        cmp     [r10+rdx+OBJ_DATA], r8b
        lea     rdx, [rdx+1]
        jne     .bytes
.found: lea     rax, [rdx*2-1]          ; the index before the last step, as a number that may be null
        ret
.none:  xor     eax, eax
        ret

; #indexOfFloat(a, x: f64)
index_float:
        mov     rcx, [rsp+8]
        mov     r9, [rcx]
        mov     r10, [rcx+ARR_STORAGE]
        xor     edx, edx
.next:  cmp     rdx, r9
        jae     index_number.none
        ucomisd xmm0, [r10+rdx*8+OBJ_DATA]
        lea     rdx, [rdx+1]
        jne     .next
        jp      .next
        jmp     index_number.found

; #indexOfText(a, x: string)
index_text:
        push    rbx
        push    rsi
        mov     rbx, [rsp+24]
        xor     esi, esi
.next:  cmp     rsi, [rbx]
        jae     .none
        mov     rcx, [rbx+ARR_STORAGE]
        mov     rcx, [rcx+rsi*8+OBJ_DATA]
        inc     rsi
        call    text_equal
        jne     .next
        lea     rax, [rsi*2-1]
        jmp     .r
.none:  xor     eax, eax
.r:     pop     rsi
        pop     rbx
        ret

; #sliceArray(a, from, to, bytes of an element): a new array with elements of the same kind
array_slice:
        push    rbx
        push    rsi
        push    rdi
        mov     rbx, [rsp+32]
        mov     rsi, [rsp+40]
        mov     rdi, [rsp+48]
        mov     ecx, eax
        mov     rax, [rbx]
        cmp     rdi, rax
        cmova   rdi, rax
        sub     rdi, rsi
        ja      .some
        xor     edi, edi
.some:  mov     rax, rdi
        movzx   edx, byte [rbx+OBJ_KIND] ; without KIND_PACKED
        push    rcx
        call    new_array
        pop     rcx
        mov     [rax], rdi
        test    rdi, rdi
        jz      .r
        imul    rsi, rcx
        add     rsi, [rbx+ARR_STORAGE]
        add     rsi, OBJ_DATA
        imul    rcx, rdi
        mov     rdi, [rax+ARR_STORAGE]
        add     rdi, OBJ_DATA
        push    rax
        call    copy
        pop     rax
.r:     pop     rdi
        pop     rsi
        pop     rbx
        ret

; #reverse(a, shift): the same array
array_reverse:
        mov     ecx, eax
        mov     rdx, [rsp+8]
        mov     r8, [rdx+ARR_STORAGE]
        mov     r9, [rdx]
        test    r9, r9
        jz      .r
        add     r8, OBJ_DATA            ; first
        dec     r9
        shl     r9, cl
        add     r9, r8                  ; last
        cmp     ecx, 1
        jb      .bytes
        je      .words
        cmp     ecx, 3
        je      .quads
.doubles:
        cmp     r8, r9
        jae     .r
        mov     eax, [r8]
        mov     ecx, [r9]
        mov     [r8], ecx
        mov     [r9], eax
        add     r8, 4
        sub     r9, 4
        jmp     .doubles
.quads: cmp     r8, r9
        jae     .r
        mov     rax, [r8]
        mov     rcx, [r9]
        mov     [r8], rcx
        mov     [r9], rax
        add     r8, 8
        sub     r9, 8
        jmp     .quads
.words: cmp     r8, r9
        jae     .r
        mov     ax, [r8]
        mov     cx, [r9]
        mov     [r8], cx
        mov     [r9], ax
        add     r8, 2
        sub     r9, 2
        jmp     .words
.bytes: cmp     r8, r9
        jae     .r
        mov     al, [r8]
        mov     cl, [r9]
        mov     [r8], cl
        mov     [r9], al
        inc     r8
        dec     r9
        jmp     .bytes
.r:     mov     rax, rdx
        ret

; #refill(a, value as 64 bits, shift): the same array, with every element changed
array_fill:
        push    rdi
        mov     edx, eax
        mov     r8, [rsp+16]
        mov     rax, [rsp+24]
        mov     rdi, [r8+ARR_STORAGE]
        add     rdi, OBJ_DATA
        mov     rcx, [r8]
        cmp     edx, 1
        jb      .bytes
        je      .words
        cmp     edx, 3
        je      .quads
        rep     stosd
        jmp     .r
.bytes: rep     stosb
        jmp     .r
.words: rep     stosw
        jmp     .r
.quads: rep     stosq
.r:     mov     rax, r8
        pop     rdi
        ret

; #keys(a, type): the elements of an array of numbers as u64 in the same order, for sorting.
; Types are numbered as in the compiler: i8 to i64 are 1 to 4, u8 to usize 5 to 9, f64 is 10 and f32,
; whose keys are those of the same number as f64, 11.
; #unkeys(a, keys, type): puts them back.
array_keys:
        push    rbx
        push    rsi
        mov     rbx, [rsp+24]
        mov     esi, eax
        mov     rax, [rbx]
        mov     ecx, 8
        mov     edx, KIND_ARRAY
        call    new_array
        mov     rdx, [rbx]
        mov     [rax], rdx
        mov     r8, [rbx+ARR_STORAGE]
        mov     r9, [rax+ARR_STORAGE]
        mov     r10, 0x8000000000000000
        xor     ecx, ecx
.next:  cmp     rcx, [rbx]
        jae     .r
        cmp     esi, 5
        jb      .signed
        je      .u8
        cmp     esi, 7
        jb      .u16
        je      .u32
        cmp     esi, 11
        je      .f32
        mov     rdx, [r8+rcx*8+OBJ_DATA]
        cmp     esi, 10
        jne     .put
.f64:
        mov     r11, rdx                ; f64: NaN last, then by sign and magnitude
        add     r11, r11
        jnc     .plus
        shr     r11, 1
        push    rax
        mov     rax, 0x7ff0000000000000
        cmp     r11, rax
        pop     rax
        ja      .put                    ; a negative NaN is already above every number
        not     rdx
        jmp     .put
.plus:  or      rdx, r10
        jmp     .put
.f32:   cvtss2sd xmm0, [r8+rcx*4+OBJ_DATA]
        movq    rdx, xmm0
        jmp     .f64
.u8:    movzx   edx, byte [r8+rcx+OBJ_DATA]
        jmp     .put
.u16:   movzx   edx, word [r8+rcx*2+OBJ_DATA]
        jmp     .put
.u32:   mov     edx, [r8+rcx*4+OBJ_DATA]
        jmp     .put
.signed:
        cmp     esi, 2
        jb      .i8
        je      .i16
        cmp     esi, 3
        je      .i32
        mov     rdx, [r8+rcx*8+OBJ_DATA]
        jmp     .flip
.i8:    movsx   rdx, byte [r8+rcx+OBJ_DATA]
        jmp     .flip
.i16:   movsx   rdx, word [r8+rcx*2+OBJ_DATA]
        jmp     .flip
.i32:   movsxd  rdx, dword [r8+rcx*4+OBJ_DATA]
.flip:  xor     rdx, r10
.put:   mov     [r9+rcx*8+OBJ_DATA], rdx
        inc     rcx
        jmp     .next
.r:     pop     rsi
        pop     rbx
        ret

array_unkeys:
        push    rbx
        push    rsi
        mov     esi, eax
        mov     rbx, [rsp+24]
        mov     rcx, [rsp+32]
        mov     r9, [rcx+ARR_STORAGE]
        mov     r8, [rbx+ARR_STORAGE]
        mov     r10, 0x8000000000000000
        xor     ecx, ecx
.next:  cmp     rcx, [rbx]
        jae     .r
        mov     rdx, [r9+rcx*8+OBJ_DATA]
        cmp     esi, 10
        jb      .whole
        test    rdx, rdx
        js      .plus                   ; NaN loses its sign here, which nothing can tell
        not     rdx
        jmp     .real
.plus:  btr     rdx, 63
.real:  cmp     esi, 10
        je      .q
        movq    xmm0, rdx
        cvtsd2ss xmm0, xmm0
        movd    edx, xmm0
        jmp     .d
.whole: cmp     esi, 5
        jae     .size
        xor     rdx, r10
.size:  cmp     esi, 1
        je      .b
        cmp     esi, 5
        je      .b
        cmp     esi, 2
        je      .w
        cmp     esi, 6
        je      .w
        cmp     esi, 3
        je      .d
        cmp     esi, 7
        je      .d
.q:     mov     [r8+rcx*8+OBJ_DATA], rdx
        jmp     .step
.b:     mov     [r8+rcx+OBJ_DATA], dl
        jmp     .step
.w:     mov     [r8+rcx*2+OBJ_DATA], dx
        jmp     .step
.d:     mov     [r8+rcx*4+OBJ_DATA], edx
.step:  inc     rcx
        jmp     .next
.r:     mov     rax, rbx
        pop     rsi
        pop     rbx
        ret

; #exhausted(): void
text_exhausted:
        jmp     exhausted

; ---------------------------------------------------------------- lines of the input
; The input has one buffer for the whole process, like the output. Read, in input.inc, empties
; it first.

; #inputFill(): usize, how many bytes are in the buffer; it reads if there are none, and 0 is
; the end. Throws ReadFailed.
input_fill:
        mov     ecx, 1
        call    turn_reader
        mov     rax, [D(D_INEND)]
        sub     rax, [D(D_INPOS)]
        jnz     .r
        mov     rax, [D(D_INBUF)]
        test    rax, rax
        jz      .new
        lea     rcx, [D(D_AHEAD)]       ; the array of one byte that read_all left
        cmp     rax, rcx
        jne     .read
.new:
        mov     eax, INBUF_SIZE + 4096
        call    os_pages
        test    rax, rax
        jz      exhausted
        mov     [D(D_INBUF)], rax
%if WINDOWS == 0
.read:  THREAD  r10
        cmp     qword [r10+TH_CONTEXT], 0
        jne     .now                    ; a task can be told to stop meanwhile: see input_begin
        call    gc_loose                ; if nothing comes for a second, it is time to collect
        test    eax, eax
        jz      .now
        push    rsi
        push    rdi
        call    flush
        mov     eax, 1
        shl     rax, 32
        push    rax                     ; struct pollfd: standard input, POLLIN
        mov     rdi, rsp
        mov     esi, 1
        mov     edx, 1000
        mov     eax, 7                  ; poll
        syscall
        pop     rcx
        pop     rdi
        pop     rsi
        test    rax, rax
        jnz     .now
        call    gc_settle
.now:
%else
.read:
%endif
        mov     rax, [D(D_INBUF)]
        mov     qword [rax+OBJ_LEN], INBUF_SIZE
        call    read_some
        test    rax, rax
        js      .fail
        mov     qword [D(D_INPOS)], 0
        mov     [D(D_INEND)], rax
        test    rax, rax
        jnz     .r
        call    .let                    ; the end: nothing will be taken
.r:     xor     edx, edx
        ret
.fail:  call    .let
        mov     edx, 1
        ret
.let:   xor     ecx, ecx
        jmp     turn_reader

; #inputLine(): usize, the distance to the next LF in the buffer, or to its end
input_line:
        mov     rcx, [D(D_INBUF)]
        mov     rdx, [D(D_INEND)]
        lea     rdx, [rcx+rdx+OBJ_DATA] ; end
        add     rcx, [D(D_INPOS)]
        add     rcx, OBJ_DATA
        mov     r8, rcx
        mov     eax, 0x0a0a0a0a
        movd    xmm1, eax
        pshufd  xmm1, xmm1, 0
.wide:  movdqu  xmm0, [rcx]             ; there is room after the buffer
        pcmpeqb xmm0, xmm1
        pmovmskb eax, xmm0
        test    eax, eax
        jnz     .hit
        add     rcx, 16
        cmp     rcx, rdx
        jb      .wide
.end:   mov     rcx, rdx
        jmp     .r
.hit:   bsf     eax, eax
        add     rcx, rax
        cmp     rcx, rdx
        ja      .end
.r:     mov     rax, rcx
        sub     rax, r8
        ret

; #inputTake(count): string, the next bytes of the buffer, which leave it
input_take:
        test    rax, rax
        js      .past
        push    rax
        call    new_text
        pop     rcx
        push    rsi
        push    rdi
        mov     rsi, [D(D_INBUF)]
        add     rsi, [D(D_INPOS)]
        add     rsi, OBJ_DATA
        add     [D(D_INPOS)], rcx
        lea     rdi, [rax+OBJ_DATA]
        push    rax
        call    copy
        pop     rax
        pop     rdi
        pop     rsi
        ret
.past:  inc     qword [D(D_INPOS)]
        xor     ecx, ecx
        call    turn_reader
        ret
