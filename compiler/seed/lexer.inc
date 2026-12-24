; Lexer: turns the source into an array of tokens and numbers every name.


; intern: rdi = text, rsi = length. Returns rax = name number.
; Keeps rdi, rsi and the callee-saved registers.
intern:
        push    rbx
        mov     rax, 0xcbf29ce484222325 ; FNV-1a
        mov     r8, 0x100000001b3
        xor     ecx, ecx
.h:     movzx   edx, byte [rdi+rcx]
        xor     rax, rdx
        imul    rax, r8
        inc     rcx
        cmp     rcx, rsi
        jb      .h
        mov     r8, rax                 ; hash
        mov     rbx, rax
        shr     rbx, 40
        mov     r9, [hashtab]
.probe: and     ebx, HASH_SIZE-1
        mov     eax, [r9+rbx*4]
        test    eax, eax
        jz      .new
        mov     r10, rax
        shl     r10, 5
        add     r10, [names]
        cmp     [r10+NM.hash], r8
        jne     .next
        cmp     [r10+NM.len], rsi
        jne     .next
        mov     r11, [r10+NM.ptr]
        xor     ecx, ecx
.eq:    mov     dl, [rdi+rcx]
        cmp     dl, [r11+rcx]
        jne     .next
        inc     rcx
        cmp     rcx, rsi
        jb      .eq
        pop     rbx
        ret
.next:  inc     ebx
        jmp     .probe
.new:   mov     eax, [nnames]
        inc     eax
        cmp     eax, MAX_NAMES
        jae     .full
        mov     [nnames], eax
        mov     [r9+rbx*4], eax
        mov     r10, rax
        shl     r10, 5
        add     r10, [names]
        mov     [r10+NM.ptr], rdi
        mov     [r10+NM.len], rsi
        mov     [r10+NM.hash], r8
        pop     rbx
        ret
.full:  LIMIT   "too many distinct names"

; name_words: number the reserved and predefined names, in the order of defs.inc
name_words:
        push    rbx
        lea     rbx, [word_list]
.l:     movzx   esi, byte [rbx]
        test    esi, esi
        jz      .r
        lea     rdi, [rbx+1]
        call    intern
        lea     rbx, [rbx+rsi+1]
        jmp     .l
.r:     pop     rbx
        ret

%macro WORDTEXT 1
  %defstr %%s %1
  %strlen %%n %%s
        db      %%n, %%s
%endmacro
word_list:
        WORDS WORDTEXT
        PREDEFINED WORDTEXT
        db      0

; lex: rbx = cursor, r12 = line start, r13d = line, r14 = end of source, r15 = token
lex:
        push    rbx
        push    r12
        push    r13
        push    r14
        push    r15
        mov     rbx, [src]
        mov     r14, rbx
        add     r14, [srclen]           ; the source is followed by zero bytes
        mov     r12, rbx
        mov     r13d, 1
        mov     r15, [tokens]

.next:  mov     al, [rbx]
        cmp     al, ' '
        je      .blank
        cmp     al, 9
        je      .blank
        cmp     al, 10
        je      .line
        cmp     al, 13
        je      .cr
        ; a token starts here
        mov     [r15+T.line], r13d
        mov     rcx, rbx
        sub     rcx, r12
        inc     ecx
        mov     [r15+T.col], ecx
        mov     rcx, rbx
        sub     rcx, [src]
        mov     [r15+T.pos], ecx
        cmp     rbx, r14
        jae     .eof
        movzx   ecx, al
        lea     rdx, [char_class]
        movzx   ecx, byte [rdx+rcx]
        cmp     cl, 1
        je      .name
        cmp     cl, 2
        je      .number
        cmp     al, '"'
        je      .string
        cmp     al, '/'
        jne     .punct
        cmp     byte [rbx+1], '/'
        je      .comment
        cmp     byte [rbx+1], '*'
        je      .block

.punct: lea     rdx, [punct_list]       ; longest first
.p:     movzx   ecx, byte [rdx]         ; length
        test    ecx, ecx
        jz      .bad
        xor     eax, eax
.pc:    mov     r8b, [rdx+rax+2]
        cmp     r8b, [rbx+rax]
        jne     .pn
        inc     eax
        cmp     eax, ecx
        jb      .pc
        movzx   eax, byte [rdx+1]
        mov     [r15+T.kind], eax
        add     rbx, rcx
        jmp     .done
.pn:    lea     rdx, [rdx+rcx+2]
        jmp     .p

.cr:    cmp     byte [rbx+1], 10
        jne     .badcr
.blank: inc     rbx
        jmp     .next
.badcr: mov     [r15+T.line], r13d
        mov     rcx, rbx
        sub     rcx, r12
        inc     ecx
        mov     [r15+T.col], ecx
        jmp     .bad
.line:  inc     rbx
        mov     r12, rbx
        inc     r13d
        jmp     .next

.comment:
        cmp     rbx, r14
        jae     .next
        cmp     byte [rbx], 10
        je      .next
        inc     rbx
        jmp     .comment
.block: add     rbx, 2
.bl:    cmp     rbx, r14
        jae     .bad
        mov     al, [rbx]
        inc     rbx
        cmp     al, 10
        jne     .star
        mov     r12, rbx
        inc     r13d
        jmp     .bl
.star:  cmp     al, '*'
        jne     .bl
        cmp     byte [rbx], '/'
        jne     .bl
        inc     rbx
        jmp     .next

.name:  mov     rdi, rbx
        lea     rdx, [char_class]
.nl:    inc     rbx
        movzx   ecx, byte [rbx]
        movzx   ecx, byte [rdx+rcx]
        dec     ecx
        cmp     ecx, 1
        jbe     .nl
        mov     rsi, rbx
        sub     rsi, rdi
        call    intern
        mov     [r15+T.val], rax
        mov     ecx, K_IDENT
        lea     edx, [rax+KW]
        cmp     eax, LAST_WORD
        cmovbe  ecx, edx
        mov     [r15+T.kind], ecx
        jmp     .done

.number:
        call    lex_number
        jmp     .done

.string:
        ; the object is built in the arena: decoded text is never longer than the source
        mov     rdi, r14
        sub     rdi, rbx
        mov     rcx, rbx
.scan:  inc     rcx                     ; find the end, to reserve only what is needed
        mov     al, [rcx]
        cmp     al, '\'
        jne     .notesc
        inc     rcx
        cmp     rcx, r14
        jb      .scan
        jmp     .bad
.notesc:
        cmp     rcx, r14
        jae     .bad
        cmp     al, 10
        je      .bad
        cmp     al, 13
        je      .bad
        cmp     al, '"'
        jne     .scan
        mov     rdi, rcx
        sub     rdi, rbx
        add     rdi, OBJ_DATA+8
        call    arena
        mov     [r15+T.val], rax
        lea     rdi, [rax+OBJ_DATA]
        inc     rbx
.sc:    mov     al, [rbx]
        inc     rbx
        cmp     al, '"'
        je      .send
        cmp     al, '\'
        jne     .sput
        mov     al, [rbx]
        inc     rbx
        cmp     al, 'x'
        je      .hex
        lea     rdx, [escapes]
.esc:   cmp     byte [rdx], 0
        je      .bad
        cmp     al, [rdx]
        je      .escd
        add     rdx, 2
        jmp     .esc
.escd:  mov     al, [rdx+1]
.sput:  stosb
        jmp     .sc
.hex:   movzx   ecx, byte [rbx]
        call    hex_digit
        jc      .bad
        mov     r8d, ecx
        movzx   ecx, byte [rbx+1]
        call    hex_digit
        jc      .bad
        shl     r8d, 4
        lea     eax, [r8+rcx]
        add     rbx, 2
        jmp     .sput
.send:  mov     rax, [r15+T.val]
        sub     rdi, rax
        sub     rdi, OBJ_DATA
        mov     [rax+OBJ_LEN], rdi
        mov     dword [r15+T.kind], K_STRING

.done:  mov     rax, rbx
        sub     rax, [src]
        sub     eax, [r15+T.pos]
        mov     [r15+T.len], eax
        add     r15, T_size
        jmp     .next

.eof:   mov     dword [r15+T.kind], K_EOF
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

.bad:
lex_bad:
        mov     edi, 101
        mov     esi, [r15+T.line]
        mov     edx, [r15+T.col]
        xor     r8d, r8d
        jmp     fail_at

; hex_digit: ecx = character. Returns ecx = value, carry set if it is not a digit.
hex_digit:
        sub     ecx, '0'
        cmp     ecx, 10
        jb      .ok
        or      ecx, 0x20
        sub     ecx, 'a'-'0'
        cmp     ecx, 6
        jae     .no
        add     ecx, 10
.ok:    clc
        ret
.no:    stc
        ret

; lex_number: rbx = first digit. Fills the token and leaves rbx after the number.
; Digits are kept twice: as a 64-bit integer and as text, for the exact f64 value.
lex_number:
        mov     dword [r15+T.kind], K_INT
        cmp     byte [rbx], '0'
        jne     .dec
        mov     al, [rbx+1]
        cmp     al, 'x'
        je      .hex
        cmp     al, '_'
        je      lex_bad
        sub     al, '0'
        cmp     al, 9
        jbe     lex_bad                 ; 007
.dec:   xor     r8d, r8d                ; value
        xor     r9d, r9d                ; digits stored
        xor     r10d, r10d              ; exponent of ten
        xor     r11d, r11d              ; 1 = after the point
        lea     rdi, [digits]
.d:     movzx   eax, byte [rbx]
        cmp     al, '_'
        je      .under
        sub     eax, '0'
        cmp     eax, 9
        ja      .dend
        inc     rbx
        sub     r10d, r11d
        test    r9d, r9d                ; leading zeros do not count
        jnz     .keep
        test    eax, eax
        jz      .d
.keep:  cmp     r9d, MAX_DIGITS
        jae     .long
        mov     [rdi+r9], al
        inc     r9d
        mov     ecx, eax
        mov     rax, r8
        mov     edx, 10
        mul     rdx
        jo      .over
        add     rax, rcx
        jc      .over
        mov     r8, rax
        jmp     .d
.over:  mov     dword [r15+T.flag], 1
        jmp     .d
.under: movzx   eax, byte [rbx-1]       ; only between digits
        sub     eax, '0'
        cmp     eax, 9
        ja      lex_bad
        movzx   eax, byte [rbx+1]
        sub     eax, '0'
        cmp     eax, 9
        ja      lex_bad
        inc     rbx
        jmp     .d
.dend:  test    r11d, r11d
        jnz     .exp
        cmp     byte [rbx], '.'
        jne     .exp
        movzx   eax, byte [rbx+1]
        sub     eax, '0'
        cmp     eax, 9
        ja      lex_bad
        inc     rbx
        mov     r11d, 1
        mov     dword [r15+T.kind], K_FLOAT
        jmp     .d
.exp:   mov     al, [rbx]
        or      al, 0x20
        cmp     al, 'e'
        jne     .value
        mov     dword [r15+T.kind], K_FLOAT
        inc     rbx
        xor     edx, edx                ; exponent
        xor     esi, esi                ; 1 = negative
        mov     al, [rbx]
        cmp     al, '+'
        je      .esign
        cmp     al, '-'
        jne     .edig
        inc     esi
.esign: inc     rbx
.edig:  movzx   eax, byte [rbx]
        sub     eax, '0'
        cmp     eax, 9
        ja      lex_bad
.el:    imul    edx, edx, 10
        add     edx, eax
        cmp     edx, 100000
        cmova   edx, [k100000]
        inc     rbx
        movzx   eax, byte [rbx]
        sub     eax, '0'
        cmp     eax, 9
        jbe     .el
        mov     eax, edx
        neg     eax
        test    esi, esi
        cmovnz  edx, eax
        add     r10d, edx
.value: mov     [r15+T.val], r8
        mov     esi, r9d
        mov     edx, r10d
        call    decimal_to_f64
        mov     [r15+T.f], rax
        cmp     dword [r15+T.kind], K_FLOAT
        jne     .tail
        mov     [r15+T.val], rax
        jmp     .tail
.hex:   add     rbx, 2
        xor     r8d, r8d
        movzx   ecx, byte [rbx]
        call    hex_digit
        jc      lex_bad
.hl:    mov     rax, r8
        shr     rax, 60
        jz      .hfit
        mov     dword [r15+T.flag], 1
.hfit:  shl     r8, 4
        or      r8, rcx
.hn:    inc     rbx
        movzx   ecx, byte [rbx]
        cmp     ecx, '_'
        jne     .hd
        cmp     byte [rbx-1], '_'
        je      lex_bad
        movzx   ecx, byte [rbx+1]
        call    hex_digit
        jc      lex_bad
        jmp     .hn
.hd:    call    hex_digit
        jnc     .hl
        mov     [r15+T.val], r8
        mov     rax, r8
        call    u64_to_f64
        movq    [r15+T.f], xmm0
.tail:  movzx   eax, byte [rbx]         ; 12abc is not a number
        lea     rdx, [char_class]
        cmp     byte [rdx+rax], 0
        jne     lex_bad
        ret
.long:  LIMIT   "number with too many digits"

u64_to_f64:
        test    rax, rax
        js      .high
        cvtsi2sd xmm0, rax
        ret
.high:  mov     rcx, rax
        shr     rcx, 1
        and     eax, 1
        or      rcx, rax
        cvtsi2sd xmm0, rcx
        addsd   xmm0, xmm0
        ret

%include "bignum.inc"

; decimal_to_f64: [digits] = esi decimal digits, edx = power of ten.
; Returns rax = nearest f64, ties to even; infinity if it is too large. Exact arithmetic.
decimal_to_f64:
        push    rbx
        push    r12
        push    r13
        push    r14
        mov     r12d, esi
        mov     r13d, edx
        xor     eax, eax
        test    esi, esi
        jz      .r
        lea     ecx, [rsi+rdx]
        cmp     ecx, -330
        jl      .r
        mov     rax, 0x7ff0000000000000
        cmp     ecx, 310
        jg      .r
        lea     rdi, [bn_num]           ; num / den = digits * 10^power
        xor     eax, eax
        call    bn_set
        xor     ebx, ebx
.dig:   lea     rdi, [bn_num]
        mov     esi, 10
        call    bn_mul
        lea     rdi, [bn_tmp]
        lea     rax, [digits]
        movzx   eax, byte [rax+rbx]
        call    bn_set
        lea     rsi, [bn_tmp]
        lea     rdi, [bn_num]
        call    bn_add
        inc     ebx
        cmp     ebx, r12d
        jb      .dig
        lea     rdi, [bn_den]
        mov     eax, 1
        call    bn_set
        lea     rdi, [bn_num]
        test    r13d, r13d
        jns     .pow
        lea     rdi, [bn_den]
        neg     r13d
.pow:   test    r13d, r13d
        jz      .scale
        mov     esi, 10
        call    bn_mul
        dec     r13d
        jmp     .pow
.scale: ; shift until den <= num < 2 * den; r12d = binary exponent
        lea     rdi, [bn_num]
        call    bn_bits
        mov     r12d, eax
        lea     rdi, [bn_den]
        call    bn_bits
        sub     r12d, eax
        mov     esi, r12d
        lea     rdi, [bn_den]
        test    esi, esi
        jns     .sh
        neg     esi
        lea     rdi, [bn_num]
.sh:    call    bn_shl
        lea     rdi, [bn_num]
        lea     rsi, [bn_den]
        call    bn_cmp
        jae     .divide
        dec     r12d
        mov     esi, 1
        call    bn_shl
.divide:
        mov     ebx, 64                 ; r14 = 64 quotient bits, the first is 1
        xor     r14d, r14d
.bit:   add     r14, r14
        lea     rdi, [bn_num]
        lea     rsi, [bn_den]
        call    bn_cmp
        jb      .zero
        call    bn_sub
        inc     r14
.zero:  mov     esi, 1
        call    bn_shl
        dec     ebx
        jnz     .bit
        call    bn_bits                 ; remainder: 0 bits when exact
        mov     r13d, eax
        ; round to 53 bits, or fewer for subnormal results
        mov     ecx, 53
        cmp     r12d, -1022
        jge     .normal
        lea     ecx, [r12+53+1022]
        xor     eax, eax
        test    ecx, ecx
        js      .r
.normal:
        mov     rdx, r14
        shl     rdx, cl                 ; the bits that fall
        neg     ecx
        add     ecx, 64
        mov     rax, r14
        xor     r8d, r8d
        cmp     ecx, 64
        cmove   rax, r8
        shr     rax, cl
        mov     r8, 0x8000000000000000
        cmp     rdx, r8
        jb      .pack
        ja      .up
        test    r13d, r13d
        jnz     .up
        test    al, 1
        jz      .pack
.up:    inc     rax
.pack:  cmp     r12d, -1022
        jl      .r
        lea     ecx, [r12+1022]
        shl     rcx, 52
        add     rax, rcx                ; a carry from rounding moves the exponent
        mov     rcx, 0x7ff0000000000000
        cmp     rax, rcx
        cmova   rax, rcx
.r:     pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

; bn_bits: eax = number of significant bits of [rdi]
bn_bits:
        mov     ecx, BNW-1
.l:     mov     rdx, [rdi+rcx*8]
        test    rdx, rdx
        jnz     .f
        dec     ecx
        jns     .l
        xor     eax, eax
        ret
.f:     bsr     rax, rdx
        shl     ecx, 6
        lea     eax, [rax+rcx+1]
        ret

        align   8
k100000: dd     100000
escapes: db     'n', 10, 'r', 13, 't', 9, '0', 0, '\', '\', '"', '"', 0

%macro PL 2
  %strlen %%n %1
        db      %%n, %2, %1
%endmacro
punct_list:
        PL "===", P_eq
        PL "!==", P_ne
        PL "<<=", P_ashl
        PL ">>=", P_ashr
        PL "<<", P_shl
        PL ">>", P_shr
        PL "<=", P_le
        PL ">=", P_ge
        PL "||", P_oror
        PL "&&", P_andand
        PL "+=", P_aplus
        PL "-=", P_aminus
        PL "*=", P_astar
        PL "/=", P_aslash
        PL "%=", P_apercent
        PL "&=", P_aamp
        PL "|=", P_abar
        PL "^=", P_acaret
        PL "++", P_inc
        PL "--", P_dec
        PL "(", P_lparen
        PL ")", P_rparen
        PL "{", P_lbrace
        PL "}", P_rbrace
        PL "[", P_lbracket
        PL "]", P_rbracket
        PL ";", P_semi
        PL ":", P_colon
        PL ",", P_comma
        PL ".", P_dot
        PL "?", P_question
        PL "+", P_plus
        PL "-", P_minus
        PL "*", P_star
        PL "/", P_slash
        PL "%", P_percent
        PL "&", P_amp
        PL "|", P_bar
        PL "^", P_caret
        PL "<", P_lt
        PL ">", P_gt
        PL "=", P_assign
        PL "!", P_not
        PL "~", P_tilde
        db      0

; 1 = starts a name, 2 = digit, 0 = anything else
char_class:
%assign c 0
%rep 256
  %if (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c == '_' || c == '$'
        db      1
  %elif c >= '0' && c <= '9'
        db      2
  %else
        db      0
  %endif
  %assign c c+1
%endrep
