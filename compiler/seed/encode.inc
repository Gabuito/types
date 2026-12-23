; Instruction encoder. r15 = where the next byte of code goes.

%macro EMIT 1-*
  %assign %%i 0
  %rep %0
        mov     byte [r15+%%i], %1
    %assign %%i %%i+1
    %rotate 1
  %endrep
        add     r15, %0
%endmacro

; the operand of the next instruction
%define O_REG 0                 ; register o_reg
%define O_MEM 1                 ; [o_reg + o_disp]
%define O_SIB 2                 ; [o_reg + o_index << o_scale + OBJ_DATA]
%define O_IMM 3                 ; o_imm, a signed 32-bit value; only some callers accept it

%macro OPND_REG 1
        mov     dword [o_kind], O_REG
        mov     dword [o_reg], %1
%endmacro
%macro OPND_MEM 2
        mov     dword [o_kind], O_MEM
        mov     dword [o_reg], %1
        mov     dword [o_disp], %2
%endmacro

%define X_W   1                 ; 64-bit operands
%define X_66  2
%define X_F2  4
%define X_B   8                 ; byte registers

; enc: edi = opcode (0x0fxx and 0x0f38xx included), esi = register field, edx = X_ flags.
; Emits the instruction with the current operand. Changes rax, rcx, rdx, r8, r9.
enc:
        test    edx, X_66
        jz      .f2
        EMIT    0x66
.f2:    test    edx, X_F2
        jz      .rex
        EMIT    0xf2
.rex:   mov     r8d, [o_reg]
        mov     eax, edx
        and     eax, X_W
        shl     eax, 1
        mov     ecx, esi
        shr     ecx, 3
        or      eax, ecx
        shl     eax, 2                  ; W, R
        mov     ecx, r8d
        shr     ecx, 3
        or      eax, ecx                ; B
        cmp     dword [o_kind], O_SIB
        jne     .byte
        mov     ecx, [o_index]
        shr     ecx, 3
        lea     eax, [rax+rcx*2]        ; X
.byte:  test    eax, eax
        jnz     .put
        test    edx, X_B
        jz      .op
        cmp     esi, 4                  ; spl, bpl, sil and dil need a prefix
        jae     .put
        cmp     dword [o_kind], O_REG
        jne     .op
        cmp     r8d, 4
        jb      .op
.put:   or      eax, 0x40
        mov     [r15], al
        inc     r15
.op:    cmp     edi, 0xffff
        jbe     .two
        EMIT    0x0f, 0x38
        jmp     .one
.two:   cmp     edi, 0xff
        jbe     .one
        EMIT    0x0f
.one:   mov     [r15], dil
        inc     r15

        mov     r9d, esi                ; ModRM
        and     r9d, 7
        shl     r9d, 3
        mov     ecx, r8d
        and     ecx, 7
        mov     eax, [o_kind]
        cmp     eax, O_MEM
        je      .mem
        ja      .sib
        lea     eax, [r9+rcx+0xc0]
        mov     [r15], al
        inc     r15
        ret
.mem:   mov     edx, [o_disp]
        movsx   eax, dl
        cmp     eax, edx
        jne     .far
        lea     eax, [r9+rcx+0x40]
        call    .base
        mov     [r15], dl
        inc     r15
        ret
.far:   lea     eax, [r9+rcx+0x80]
        call    .base
        mov     [r15], edx
        add     r15, 4
        ret
.base:  mov     [r15], al
        inc     r15
        cmp     ecx, 4                  ; rsp and r12 as base need a SIB byte
        jne     .r
        EMIT    0x24
.r:     ret
.sib:   add     r9d, 0x44
        mov     [r15], r9b
        mov     eax, [o_index]
        and     eax, 7
        lea     eax, [rcx+rax*8]
        mov     ecx, [o_scale]
        shl     ecx, 6
        or      eax, ecx
        mov     [r15+1], al
        mov     byte [r15+2], OBJ_DATA
        add     r15, 3
        ret

; mov_imm: rax = value, ecx = register. Emits the shortest move that keeps 64 bits right.
; Changes rax, rcx, rdx.
mov_imm:
        mov     edx, eax
        cmp     rdx, rax
        je      .low
        movsxd  rdx, eax
        cmp     rdx, rax
        je      .signed
        mov     edx, ecx
        shr     edx, 3
        or      edx, 0x48
        mov     [r15], dl
        and     ecx, 7
        add     ecx, 0xb8
        mov     [r15+1], cl
        mov     [r15+2], rax
        add     r15, 10
        ret
.signed:
        mov     edx, ecx
        shr     edx, 3
        or      edx, 0x48
        mov     [r15], dl
        mov     byte [r15+1], 0xc7
        and     ecx, 7
        add     ecx, 0xc0
        mov     [r15+2], cl
        mov     [r15+3], eax
        add     r15, 7
        ret
.low:   cmp     ecx, 8
        jb      .noprefix
        EMIT    0x41
        and     ecx, 7
.noprefix:
        test    eax, eax
        jnz     .imm
        cmp     byte [r15-1], 0x41      ; xor needs other prefix bits: keep mov for r8-r15
        je      .imm
        lea     edx, [rcx*9+0xc0]
        mov     byte [r15], 0x31
        mov     [r15+1], dl
        add     r15, 2
        ret
.imm:   add     ecx, 0xb8
        mov     [r15], cl
        mov     [r15+1], eax
        add     r15, 5
        ret

; call_rt: edi = runtime entry (RT_...)
call_rt:
        mov     eax, edi
        add     rax, [text]
        sub     rax, r15
        sub     rax, 5
        mov     byte [r15], 0xe8
        mov     [r15+1], eax
        add     r15, 5
        ret
%macro CALL_RT 1
        mov     edi, %1
        call    call_rt
%endmacro

; ---------------------------------------------------------------- labels
; Labels live for one function. [labels + n*8] = address, or 0 while unknown.


new_label:                              ; returns eax = label
        mov     eax, [nlabels]
        cmp     eax, MAX_LABELS
        jae     .full
        inc     dword [nlabels]
        mov     rcx, [labels]
        mov     qword [rcx+rax*8], 0
        ret
.full:  LIMIT   "function too large"

bind:                                   ; edi = label
        mov     rax, [labels]
        mov     [rax+rdi*8], r15
        ret

jump:                                   ; edi = label
        EMIT    0xe9
fix_label:
        mov     eax, [nfixes]
        cmp     eax, MAX_FIXES
        jae     new_label.full
        inc     dword [nfixes]
        shl     rax, 4
        add     rax, [fixes]
        mov     [rax], r15
        mov     [rax+8], rdi
        add     r15, 4
        ret
jump_if:                                ; edi = label, esi = condition code (0 to 15)
        EMIT    0x0f
        lea     eax, [rsi+0x80]
        mov     [r15], al
        inc     r15
        jmp     fix_label

resolve_labels:
        mov     ecx, [nfixes]
        mov     rdx, [fixes]
        mov     r8, [labels]
.l:     test    ecx, ecx
        jz      .r
        mov     r9, [rdx]
        mov     rax, [rdx+8]
        mov     rax, [r8+rax*8]
        sub     rax, r9
        sub     rax, 4
        mov     [r9], eax
        add     rdx, 16
        dec     ecx
        jmp     .l
.r:     mov     dword [nfixes], 0
        mov     dword [nlabels], 0
        ret

%define CC_O  0
%define CC_C  2
%define CC_AE 3
%define CC_E  4
%define CC_NE 5
%define CC_BE 6
%define CC_A  7
%define CC_S  8
%define CC_P  10
%define CC_L  12
%define CC_GE 13
%define CC_LE 14
%define CC_G  15
