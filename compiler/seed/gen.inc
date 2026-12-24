; Code generator: a direct translation of the tree, one function at a time.
;
; An expression leaves its value in rax, or in xmm0 for f64. Integers narrower than 64 bits
; are always kept sign- or zero-extended to 64. rcx, rdx and xmm1 are scratch, and partial
; results wait in slots of the frame: generated code never moves rsp in the middle of a
; function. The most used variables live in registers that calls preserve.
;
; Calling convention of Types functions: the last argument goes in rax or xmm0 and the others
; at [rsp], [rsp+8] and so on, in order. A function that can throw returns the error number
; in edx, 0 for none.
;
; rbx = current node, r15 = where the next byte of code goes.

struc OC                        ; own variables to release, innermost first
.prev:  resq 1
.sym:   resq 1
endstruc
struc LP                        ; target of break and continue
.prev:  resq 1
.brk:   resq 1
.cont:  resq 1                  ; 0 for the switch of a catch
.chain: resq 1
endstruc
struc TR                        ; try block being generated
.prev:  resq 1
.label: resq 1
.chain: resq 1
endstruc
struc TS                        ; stub that propagates an error, emitted after the function
.next:  resq 1
.label: resq 1
.err:   resq 1                  ; 0 = already in edx
.chain: resq 1
.try:   resq 1
endstruc
struc DE                        ; stub that reports a defect
.next:  resq 1
.label: resq 1
.kind:  resd 1
.line:  resd 1
.col:   resd 1
.pad:   resd 1
endstruc
struc FX                        ; address to fill in after all code exists
.next:  resq 1
.site:  resq 1
.to:    resq 1                  ; function, or string object
endstruc

        align   4
; log2 of the size of each scalar type
type_shift: db  0, 0, 1, 2, 3, 0, 1, 2, 3, 3, 3, 0


shift_of:                               ; eax = type. Returns eax = log2 of the element size
        and     eax, TY_ELEM
        lea     rcx, [type_shift]
        movzx   eax, byte [rcx+rax]
        ret


; ---------------------------------------------------------------- program

gen_program:
        push    rbx
        mov     r15, [text]
        mov     rsi, [target_rt]
        mov     rcx, [target_rt_len]
        mov     rdi, r15
        rep     movsb
        mov     r15, rdi
        call    host_code
        mov     rbx, [functions]        ; raw first: calls need their size
.raw:   test    rbx, rbx
        jz      .fns
        cmp     dword [rbx+F.raw], 0
        je      .rn
        call    gen_raw
.rn:    mov     rbx, [rbx+F.next]
        jmp     .raw
.fns:   mov     rbx, [functions]
.fn:    test    rbx, rbx
        jz      .calls
        cmp     dword [rbx+F.raw], 0
        jne     .fnn
        call    gen_function
.fnn:   mov     rbx, [rbx+F.next]
        jmp     .fn

.calls: mov     rcx, [call_fixes]
.cl:    test    rcx, rcx
        jz      .strings
        mov     rdx, [rcx+FX.site]
        mov     rax, [rcx+FX.to]
        mov     rax, [rax+F.addr]
        sub     rax, rdx
        sub     rax, 4
        mov     [rdx], eax
        mov     rcx, [rcx+FX.next]
        jmp     .cl

.strings:                               ; constants follow the code
        mov     rbx, [string_fixes]
.sl:    test    rbx, rbx
        jz      .file
        call    room
        mov     rsi, [rbx+FX.to]
        call    put_string
        mov     rdx, [rbx+FX.site]
        sub     rax, rdx
        sub     rax, 4
        mov     [rdx], eax
        mov     rbx, [rbx+FX.next]
        jmp     .sl
.file:  call    room
        call    align16
        mov     rax, r15
        sub     rax, [text]
        mov     [file_off], rax
        mov     rcx, [path_len]
        mov     [r15+OBJ_LEN], rcx
        lea     rdi, [r15+OBJ_DATA]
        mov     rsi, [path]
        rep     movsb
        mov     r15, rdi
        mov     rax, r15
        sub     rax, [text]
        mov     [text_len], rax
        pop     rbx
        ret

align16:
        test    r15b, 15
        jz      .r
        mov     byte [r15], 0xcc
        inc     r15
        jmp     align16
.r:     ret

put_string:                             ; rsi = object. Returns rax = its address in the text
        call    align16
        mov     rax, r15
        mov     rcx, [rsi+OBJ_LEN]
        lea     rdx, [r15+rcx+OBJ_DATA+0x1000]
        cmp     rdx, [code_end]
        ja      room.full
        add     rcx, OBJ_DATA
        mov     rdi, r15
        rep     movsb
        mov     r15, rdi
        ret

room:   lea     rax, [r15+0x2000]       ; no single node emits this much
        cmp     rax, [code_end]
        ja      .full
        ret
.full:  LIMIT   "program too large"

; ---------------------------------------------------------------- functions

; registers for variables: preserved by every function and by the runtime
var_regs: db    3, 6, 7, 12, 13, 14, 15
%define VAR_REGS 7
%define VAR_XMM  10             ; xmm6 to xmm15

gen_function:                           ; rbx = function
        push    rbx
        push    r12
        push    r13
        push    r14
        mov     [cur_fn], rbx
        call    room
        call    align16
        mov     [rbx+F.addr], r15
        xor     eax, eax
        mov     [g_chain], rax
        mov     [g_loop], rax
        mov     [g_try], rax
        mov     [g_throws], rax
        mov     [g_defects], rax
        mov     [g_slots], rax
        mov     [g_outgoing], rax
        mov     [g_temps], rax
        mov     [g_temps_made], rax
        call    new_label
        mov     [g_ret], rax
        call    assign_registers

        EMIT    0x55, 0x48, 0x89, 0xe5  ; push rbp; mov rbp, rsp
        mov     [g_prologue], r15
        EMIT    0x48, 0x81, 0xec, 0, 0, 0, 0    ; sub rsp, frame
        call    save_registers
        ; parameters: all but the last are where the caller left them
        mov     r12, [rbx+F.params]
        mov     r13d, [rbx+F.nparam]
        mov     r14d, 16
.param: test    r13d, r13d
        jz      .body
        cmp     r13d, 1
        je      .plast
        mov     [r12+S.slot], r14
        cmp     dword [r12+S.reg], 0
        jl      .pown
        OPND_MEM 5, r14d
        call    load_symbol_register
        jmp     .pown
.plast: cmp     dword [r12+S.reg], 0
        jge     .pstore
        call    new_slot
        cdqe
        mov     [r12+S.slot], rax
.pstore:
        mov     rcx, r12
        call    store_symbol
.pown:  mov     rcx, r12
        call    chain_add
        add     r14d, 8
        mov     r12, [r12+S.all]
        dec     r13d
        jmp     .param

.body:  push    rbx
        mov     rbx, [rbx+F.body]
        call    gen_statement
        pop     rbx
        mov     rdi, [g_chain]
        xor     esi, esi
        call    free_chain
        cmp     dword [rbx+F.ret], TY_VOID
        jne     .noval
        EMIT    0x31, 0xc0              ; the exit code of a void main
.noval: cmp     qword [rbx+F.throws], 0
        je      .epilogue
        EMIT    0x31, 0xd2
.epilogue:
        call    drop_last_jump
        mov     rdi, [g_ret]
        call    bind
        call    restore_registers
        push    r15
        EMIT    0x48, 0x81, 0xc4, 0, 0, 0, 0    ; add rsp, frame
        EMIT    0x5d, 0xc3              ; pop rbp; ret

        call    gen_throw_stubs
        call    gen_defect_stubs
        call    resolve_labels
        ; the size of the frame is known now
        pop     rdx
        mov     rcx, [g_prologue]
        mov     rax, [g_slots]
        add     rax, [g_outgoing]
        shl     rax, 3
        jz      .noframe
        mov     [rdx+3], eax
        mov     [rcx+3], eax
        cmp     eax, 4096
        jb      .r
        ; large frame: a detour touches every page, so that an overflow always hits the
        ; guard page
        mov     rdx, r15
        sub     rdx, rcx
        sub     rdx, 5
        mov     byte [rcx], 0xe9        ; jmp detour
        mov     [rcx+1], edx
        mov     word [rcx+5], 0x9066
        push    rax
        mov     edx, eax
        shr     edx, 12
        mov     byte [r15], 0xb9        ; mov ecx, pages
        mov     [r15+1], edx
        add     r15, 5
        EMIT    0x48, 0x81, 0xec, 0, 0x10, 0, 0  ; sub rsp, 4096
        EMIT    0x83, 0x0c, 0x24, 0     ; or dword [rsp], 0
        EMIT    0xff, 0xc9, 0x75, 0xf1  ; dec ecx; jnz
        pop     rax
        and     eax, 4095
        EMIT    0x48, 0x81, 0xec        ; sub rsp, rest
        mov     [r15], eax
        add     r15, 4
        mov     rcx, [g_prologue]
        add     rcx, 7
        sub     rcx, r15
        sub     rcx, 5
        mov     byte [r15], 0xe9
        mov     [r15+1], ecx
        add     r15, 5
        jmp     .r
.noframe:                               ; 7-byte nops
        mov     dword [rcx], 0x801f0f
        mov     dword [rdx], 0x801f0f
.r:     pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

; drop_last_jump: removes a jump to the end of the function that is its last instruction
drop_last_jump:
        mov     eax, [nfixes]
        test    eax, eax
        jz      .r
        dec     eax
        shl     rax, 4
        add     rax, [fixes]
        mov     rcx, [rax+8]
        cmp     rcx, [g_ret]
        jne     .r
        mov     rcx, [rax]
        lea     rdx, [rcx+4]
        cmp     rdx, r15
        jne     .r
        cmp     byte [rcx-1], 0xe9
        jne     .r
        dec     dword [nfixes]
        lea     rdx, [rcx-1]
        mov     ecx, [nlabels]          ; labels at the old end move with it
        mov     rax, [labels]
.l:     dec     ecx
        js      .cut
        cmp     [rax+rcx*8], r15
        jne     .l
        mov     [rax+rcx*8], rdx
        jmp     .l
.cut:   mov     r15, rdx
.r:     ret

; assign_registers: gives registers to the variables with the highest estimated use
assign_registers:
        push    r12
        push    r13
        xor     r12d, r12d              ; integer registers given
        xor     r13d, r13d              ; xmm registers given
.again: mov     rcx, [rbx+F.syms]
        xor     edx, edx                ; best so far
        mov     r8d, 4                  ; a register costs a save, a load and a restore
.l:     test    rcx, rcx
        jz      .best
        cmp     dword [rcx+S.reg], 0
        jge     .n
        cmp     [rcx+S.weight], r8
        jle     .n
        cmp     dword [rcx+S.type], TY_F64
        je      .f
        cmp     r12d, VAR_REGS
        jae     .n
        jmp     .take
.f:     cmp     r13d, VAR_XMM
        jae     .n
.take:  mov     rdx, rcx
        mov     r8, [rcx+S.weight]
.n:     mov     rcx, [rcx+S.all]
        jmp     .l
.best:  test    rdx, rdx
        jz      .r
        cmp     dword [rdx+S.type], TY_F64
        je      .xmm
        lea     rcx, [var_regs]
        movzx   eax, byte [rcx+r12]
        mov     [rdx+S.reg], eax
        inc     r12d
        jmp     .again
.xmm:   lea     eax, [r13+16+6]         ; xmm registers are numbered from 16
        mov     [rdx+S.reg], eax
        inc     r13d
        jmp     .again
.r:     mov     [g_nregs], r12
        mov     [g_nxmm], r13
        pop     r13
        pop     r12
        ret

%macro EACH_REGISTER 3                  ; opcode for integers, opcode for xmm, first slot: 1=new
        push    r12
        xor     r12d, r12d
%%i:    cmp     r12, [g_nregs]
        jae     %%fx
        lea     eax, [r12*8+8]
        neg     eax
        OPND_MEM 5, eax
        lea     rcx, [var_regs]
        movzx   esi, byte [rcx+r12]
        mov     edi, %1
        mov     edx, X_W
        call    enc
        inc     r12d
        jmp     %%i
%%fx:   xor     r12d, r12d
%%f:    cmp     r12, [g_nxmm]
        jae     %%done
        mov     rax, [g_nregs]
        add     rax, r12
        lea     eax, [rax*8+8]
        neg     eax
        OPND_MEM 5, eax
        lea     esi, [r12+6]
        mov     edi, %2
        mov     edx, X_F2
        call    enc
        inc     r12d
        jmp     %%f
%%done: pop     r12
%endmacro

save_registers:
        mov     rax, [g_nregs]
        add     rax, [g_nxmm]
        mov     [g_slots], rax
        EACH_REGISTER 0x89, 0x0f11, 0
        ret
restore_registers:
        EACH_REGISTER 0x8b, 0x0f10, 0
        ret

; ---------------------------------------------------------------- symbols

new_slot:                               ; returns eax = displacement from rbp
        inc     qword [g_slots]
        mov     rax, [g_slots]
        shl     eax, 3
        neg     eax
        ret

opnd_symbol:                            ; rcx = symbol: its place becomes the operand
        mov     eax, [rcx+S.reg]
        test    eax, eax
        js      .mem
        and     eax, 15
        OPND_REG eax
        ret
.mem:   mov     rax, [rcx+S.slot]
        OPND_MEM 5, eax
        ret

; load_symbol_register: r12 = symbol held in a register; loads it from the operand
load_symbol_register:
        mov     esi, [r12+S.reg]
        cmp     esi, 16
        jae     .f
        mov     edi, 0x8b
        mov     edx, X_W
        jmp     enc
.f:     and     esi, 15
        mov     edi, 0x0f10
        mov     edx, X_F2
        jmp     enc

; load: ecx = type. Operand to rax or xmm0
load:   xor     esi, esi
load_to:                                ; esi = register
        cmp     ecx, TY_F64
        je      .f
        mov     edi, 0x8b
        mov     edx, X_W
        jmp     enc
.f:     cmp     dword [o_kind], O_REG
        je      .ff
        mov     edi, 0x0f10
        mov     edx, X_F2
        jmp     enc
.ff:    mov     edi, 0x0f28             ; movaps, between registers
        xor     edx, edx
        jmp     enc

; store_symbol: rcx = symbol. Its new value is in rax or xmm0
store_symbol:
        push    rcx
        call    opnd_symbol
        pop     rcx
        cmp     dword [rcx+S.type], TY_F64
        je      .f
        xor     esi, esi
        mov     edi, 0x89
        mov     edx, X_W
        jmp     enc
.f:     xor     esi, esi
        mov     edi, 0x0f11
        mov     edx, X_F2
        cmp     dword [o_kind], O_REG
        jne     enc
        mov     edi, 0x0f29
        xor     edx, edx
        jmp     enc

clear_symbol:                           ; rcx = own variable: 0 means nothing to release
        call    opnd_symbol
        mov     edi, 0xc7
        xor     esi, esi
        mov     edx, X_W
        call    enc
        mov     dword [r15], 0
        add     r15, 4
        ret

; ---------------------------------------------------------------- release of own variables

chain_add:                              ; rcx = symbol; nothing happens if it is not own
        mov     eax, [rcx+S.type]
        and     eax, TY_MODE
        cmp     eax, TY_OWN
        jne     .r
        push    rcx
        mov     edi, OC_size
        call    arena
        pop     rcx
        mov     [rax+OC.sym], rcx
        mov     rcx, [g_chain]
        mov     [rax+OC.prev], rcx
        mov     [g_chain], rax
.r:     ret

free_one:                               ; rcx = symbol
        push    rcx
        call    opnd_symbol
        xor     ecx, ecx
        call    load
        pop     rcx
        mov     eax, [rcx+S.type]
call_free:                              ; eax = type of the array in the program's rax
        call    shift_of
        mov     byte [r15], 0xb9        ; mov ecx, shift
        mov     [r15+1], eax
        add     r15, 5
        CALL_RT RT_FREE
        ret

free_chain:                             ; rdi = from, rsi = up to, exclusive
        push    r12
        push    r13
        mov     r12, rdi
        mov     r13, rsi
.l:     cmp     r12, r13
        je      .r
        mov     rcx, [r12+OC.sym]
        call    free_one
        mov     r12, [r12+OC.prev]
        jmp     .l
.r:     pop     r13
        pop     r12
        ret

free_mask:                              ; rax = variables consumed on some paths only
        test    rax, rax
        jz      .z
        push    r12
        push    r13
        mov     r13, rax
        mov     r12, [g_chain]
.l:     test    r12, r12
        jz      .r
        mov     rcx, [r12+OC.sym]
        mov     eax, [rcx+S.bit]
        cmp     eax, 63
        ja      .n
        bt      r13, rax
        jnc     .n
        push    rcx
        call    free_one
        pop     rcx
        call    clear_symbol
.n:     mov     r12, [r12+OC.prev]
        jmp     .l
.r:     pop     r13
        pop     r12
.z:     ret

; Partial results: a stack of frame slots, reused as soon as they are free.
; push_value: eax = type. Keeps rax or xmm0 for later.
push_value:
        push    rax
        mov     rcx, [g_temps]
        cmp     ecx, MAX_TEMPS
        jae     .full
        inc     qword [g_temps]
        cmp     rcx, [g_temps_made]
        jb      .have
        inc     qword [g_temps_made]
        call    new_slot
        mov     rdx, [temps]
        mov     [rdx+rcx*4], eax
.have:  mov     rdx, [temps]
        mov     eax, [rdx+rcx*4]
        OPND_MEM 5, eax
        pop     rax
        xor     esi, esi
        mov     edi, 0x89
        mov     edx, X_W
        cmp     eax, TY_F64
        jne     enc
        mov     edi, 0x0f11
        mov     edx, X_F2
        jmp     enc
.full:  LIMIT   "expression too complex"

; pop_value: eax = type. Brings the last value kept back to rax or xmm0.
pop_value:
        xor     esi, esi
pop_value_to:                           ; esi = register
        push    rax
        dec     qword [g_temps]
        mov     rcx, [g_temps]
        mov     rdx, [temps]
        mov     eax, [rdx+rcx*4]
        OPND_MEM 5, eax
        pop     rcx
        jmp     load_to

%macro PUSH_VALUE 1
        mov     eax, %1
        call    push_value
%endmacro
%macro POP_VALUE 1
        mov     eax, %1
        call    pop_value
%endmacro

; ---------------------------------------------------------------- errors and defects

; throw_label: edi = error number, or 0 if it is in edx. Returns eax = label of a stub that
; releases what the current scopes own and goes to the catch or to the caller.
throw_label:
        push    rdi
        mov     edi, TS_size
        call    arena
        mov     r8, rax
        pop     rdi
        mov     [r8+TS.err], rdi
        mov     rcx, [g_chain]
        mov     [r8+TS.chain], rcx
        mov     rcx, [g_try]
        mov     [r8+TS.try], rcx
        mov     rcx, [g_throws]
        mov     [r8+TS.next], rcx
        mov     [g_throws], r8
        call    new_label
        mov     [r8+TS.label], rax
        ret

gen_throw_stubs:
        push    rbx
        mov     rbx, [g_throws]
.l:     test    rbx, rbx
        jz      .r
        call    room
        mov     rdi, [rbx+TS.label]
        call    bind
        mov     rax, [rbx+TS.err]
        test    eax, eax
        jz      .known
        mov     byte [r15], 0xba        ; mov edx, error
        mov     [r15+1], eax
        add     r15, 5
.known: mov     rdi, [rbx+TS.chain]
        xor     esi, esi
        mov     rax, [rbx+TS.try]
        test    rax, rax
        jz      .out
        mov     rsi, [rax+TR.chain]
.out:   cmp     rdi, rsi
        je      .go
        EMIT    0x52                    ; push rdx
        call    free_chain
        EMIT    0x5a                    ; pop rdx
.go:    mov     rdi, [g_ret]
        mov     rax, [rbx+TS.try]
        test    rax, rax
        jz      .jump
        mov     rdi, [rax+TR.label]
.jump:  call    jump
        mov     rbx, [rbx+TS.next]
        jmp     .l
.r:     pop     rbx
        ret

; defect_if: esi = condition code, edi = kind of defect; the position is that of node rbx
defect_if:
        push    rsi
        push    rdi
        mov     r8, [g_defects]         ; reuse the last stub if it says the same
        test    r8, r8
        jz      .new
        cmp     [r8+DE.kind], edi
        jne     .new
        mov     eax, [rbx+N.line]
        cmp     [r8+DE.line], eax
        jne     .new
        mov     eax, [rbx+N.col]
        cmp     [r8+DE.col], eax
        je      .have
.new:   mov     edi, DE_size
        call    arena
        mov     r8, rax
        mov     edi, [rsp]
        mov     [r8+DE.kind], edi
        mov     eax, [rbx+N.line]
        mov     [r8+DE.line], eax
        mov     eax, [rbx+N.col]
        mov     [r8+DE.col], eax
        mov     rax, [g_defects]
        mov     [r8+DE.next], rax
        mov     [g_defects], r8
        call    new_label
        mov     [r8+DE.label], rax
.have:  pop     rdi
        pop     rsi
        mov     edi, [r8+DE.label]
        jmp     jump_if
%macro DEFECT_IF 2                      ; condition, kind
        mov     esi, %1
        mov     edi, %2
        call    defect_if
%endmacro

gen_defect_stubs:
        push    rbx
        mov     rbx, [g_defects]
.l:     test    rbx, rbx
        jz      .r
        call    room
        mov     rdi, [rbx+DE.label]
        call    bind
        mov     eax, [rbx+DE.kind]
        mov     byte [r15], 0xb8
        mov     [r15+1], eax
        mov     eax, [rbx+DE.line]
        mov     byte [r15+5], 0xba
        mov     [r15+6], eax
        mov     eax, [rbx+DE.col]
        mov     byte [r15+10], 0xb9
        mov     [r15+11], eax
        add     r15, 15
        CALL_RT RT_DEFECT
        mov     rbx, [rbx+DE.next]
        jmp     .l
.r:     pop     rbx
        ret

; ---------------------------------------------------------------- statements

gen_statement:                          ; rbx = statement
        call    room
        mov     eax, [rbx+N.kind]
        cmp     eax, S_ASSIGN
        je      gen_assign
        cmp     eax, S_EXPR
        je      .expr
        cmp     eax, S_DECL
        je      .decl
        cmp     eax, S_IF
        je      .if
        cmp     eax, S_LOOP
        je      gen_loop
        cmp     eax, S_RETURN
        je      gen_return
        cmp     eax, S_THROW
        je      .throw
        cmp     eax, S_TRY
        je      gen_try
        cmp     eax, S_BREAK
        je      .break
        cmp     eax, S_CONTINUE
        je      .continue

        push    rbx
        push    qword [g_chain]
        mov     rbx, [rbx+N.a]
.next:  test    rbx, rbx
        jz      .end
        push    rbx
        call    gen_statement
        pop     rbx
        mov     rbx, [rbx+N.next]
        jmp     .next
.end:   mov     rdi, [g_chain]
        pop     rsi
        mov     [g_chain], rsi
        call    free_chain
        pop     rbx
        ret

.expr:  mov     rdi, [rbx+N.a]
        jmp     gen_expr

.decl:  mov     rdi, [rbx+N.a]
        call    gen_expr
        mov     rcx, [rbx+N.d]
        cmp     dword [rcx+S.reg], 0
        jge     .dstore
        call    new_slot
        cdqe
        mov     [rcx+S.slot], rax
.dstore:
        push    rcx
        call    store_symbol
        pop     rcx
        jmp     chain_add

.throw: mov     edi, [rbx+N.d]
        call    throw_label
        mov     edi, eax
        jmp     jump

.break: mov     rax, [g_loop]
        push    qword [rax+LP.brk]
        jmp     .leave
.continue:
        mov     rax, [g_loop]
.cl:    cmp     qword [rax+LP.cont], 0
        jne     .cf
        mov     rax, [rax+LP.prev]
        jmp     .cl
.cf:    push    qword [rax+LP.cont]
.leave: mov     rsi, [rax+LP.chain]
        mov     rdi, [g_chain]
        call    free_chain
        pop     rdi
        jmp     jump

.if:    push    r12
        push    r13
        call    new_label
        mov     r12d, eax
        mov     rdi, [rbx+N.a]
        mov     esi, r12d
        xor     edx, edx
        call    gen_cond
        push    rbx
        mov     rbx, [rbx+N.b]
        call    gen_statement
        pop     rbx
        cmp     qword [rbx+N.c], 0
        je      .noelse
        call    new_label
        mov     r13d, eax
        mov     edi, r13d
        call    jump
        mov     edi, r12d
        call    bind
        push    rbx
        mov     rbx, [rbx+N.c]
        call    gen_statement
        pop     rbx
        mov     r12d, r13d
.noelse:
        mov     edi, r12d
        call    bind
        pop     r13
        pop     r12
        mov     rax, [rbx+N.mask]
        jmp     free_mask

gen_loop:
        push    r12
        push    r13
        push    qword [g_chain]
        push    rbx
        mov     rbx, [rbx+N.a]
        test    rbx, rbx
        jz      .init
        call    gen_statement
.init:  pop     rbx
        sub     rsp, LP_size
        mov     rax, [g_loop]
        mov     [rsp+LP.prev], rax
        mov     rax, [g_chain]
        mov     [rsp+LP.chain], rax
        call    new_label
        mov     [rsp+LP.brk], rax
        call    new_label
        mov     [rsp+LP.cont], rax
        mov     [g_loop], rsp
        call    new_label
        mov     r12d, eax               ; body
        call    new_label
        mov     r13d, eax               ; condition
        cmp     qword [rbx+N.b], 0
        je      .body
        mov     edi, r13d
        call    jump
.body:  mov     edi, r12d
        call    bind
        push    rbx
        mov     rbx, [rbx+N.d]
        call    gen_statement
        pop     rbx
        mov     rdi, [rsp+LP.cont]
        call    bind
        push    rbx
        mov     rbx, [rbx+N.c]
        test    rbx, rbx
        jz      .step
        call    gen_statement
.step:  pop     rbx
        mov     edi, r13d
        call    bind
        mov     rdi, [rbx+N.b]
        test    rdi, rdi
        jz      .forever
        mov     esi, r12d
        mov     edx, 1
        call    gen_cond
        jmp     .end
.forever:
        mov     edi, r12d
        call    jump
.end:   mov     rdi, [rsp+LP.brk]
        call    bind
        mov     rax, [rsp+LP.prev]
        mov     [g_loop], rax
        add     rsp, LP_size
        mov     rdi, [g_chain]
        pop     rsi
        mov     [g_chain], rsi
        pop     r13
        pop     r12
        jmp     free_chain

gen_return:
        push    r12
        mov     rax, [cur_fn]
        mov     r12d, [rax+F.ret]
        mov     rdi, [rbx+N.a]
        test    rdi, rdi
        jnz     .value
        EMIT    0x31, 0xc0
        jmp     .release
.value: call    gen_expr
        cmp     r12d, TY_OWN
        jb      .release
        mov     rax, [rbx+N.a]
        cmp     dword [rax+N.kind], E_NAME
        jne     .release
        mov     rcx, [rax+N.d]          ; the caller owns it now
        call    clear_symbol
.release:
        cmp     qword [g_chain], 0
        je      .leave
        PUSH_VALUE r12d
        mov     rdi, [g_chain]
        xor     esi, esi
        call    free_chain
        POP_VALUE r12d
.leave: mov     rax, [cur_fn]
        cmp     qword [rax+F.throws], 0
        je      .go
        EMIT    0x31, 0xd2
.go:    pop     r12
        mov     rdi, [g_ret]
        jmp     jump

gen_try:
        push    r12
        push    r13
        call    new_label
        mov     r13d, eax               ; after the switch
        sub     rsp, TR_size
        mov     rax, [g_try]
        mov     [rsp+TR.prev], rax
        ; stubs use this record after the function ends: it lives in the arena
        mov     edi, TR_size
        call    arena
        mov     r12, rax
        call    new_label
        mov     [r12+TR.label], rax
        mov     rax, [g_chain]
        mov     [r12+TR.chain], rax
        mov     [g_try], r12
        push    rbx
        mov     rbx, [rbx+N.a]
        call    gen_statement
        pop     rbx
        mov     rax, [rsp+TR.prev]
        mov     [g_try], rax
        add     rsp, TR_size
        mov     edi, r13d
        call    jump

        mov     rdi, [r12+TR.label]
        call    bind
        push    rbx
        mov     rbx, [rbx+N.b]
.disp:  test    rbx, rbx
        jz      .cases
        call    new_label
        mov     [rbx+N.d], rax
        mov     r12, [rbx+N.a]
.label: test    r12, r12
        jz      .dn
        mov     eax, [r12+N.d]
        mov     word [r15], 0xfa83      ; cmp edx, error
        mov     [r15+2], al
        add     r15, 3
        mov     edi, [rbx+N.d]
        mov     esi, CC_E
        call    jump_if
        mov     r12, [r12+N.next]
        jmp     .label
.dn:    call    room
        mov     rbx, [rbx+N.next]
        jmp     .disp
.cases: EMIT    0x0f, 0x0b              ; every error has a case
        mov     rbx, [rsp]
        mov     rbx, [rbx+N.b]
        sub     rsp, LP_size
        mov     rax, [g_loop]
        mov     [rsp+LP.prev], rax
        mov     [rsp+LP.brk], r13
        mov     qword [rsp+LP.cont], 0
        mov     rax, [g_chain]
        mov     [rsp+LP.chain], rax
        mov     [g_loop], rsp
.case:  test    rbx, rbx
        jz      .done
        mov     rdi, [rbx+N.d]
        call    bind
        push    rbx
        mov     rbx, [rbx+N.b]
        call    gen_statement
        pop     rbx
        mov     edi, r13d
        call    jump
        mov     rbx, [rbx+N.next]
        jmp     .case
.done:  mov     rax, [rsp+LP.prev]
        mov     [g_loop], rax
        add     rsp, LP_size
        pop     rbx
        mov     edi, r13d
        call    bind
        pop     r13
        pop     r12
        mov     rax, [rbx+N.mask]
        jmp     free_mask

; ---------------------------------------------------------------- assignment

gen_assign:
        push    r12
        push    r13
        push    r14
        mov     r12, [rbx+N.a]
        mov     r13d, [r12+N.type]
        cmp     dword [r12+N.kind], E_INDEX
        je      .index
        mov     r14, [r12+N.d]          ; variable
        cmp     dword [rbx+N.op], -1
        jne     .compound
        mov     rdi, [rbx+N.b]
        call    gen_expr
.store: mov     rcx, r14
        call    store_symbol
.r:     pop     r14
        pop     r13
        pop     r12
        ret

.compound:
        cmp     dword [r14+S.reg], 0
        jl      .slow
        cmp     r13d, TY_F64
        je      .fdirect
        cmp     dword [rbx+N.op], OP_SUB
        ja      .slow
        mov     eax, r13d
        call    shift_of
        cmp     eax, 2
        jb      .slow
        ; add or subtract directly on the register
        mov     rdi, [rbx+N.b]
        call    is_operand
        jne     .dcomplex
        mov     rdi, [rbx+N.b]
        call    right_operand
        jmp     .direct
.dcomplex:
        mov     rdi, [rbx+N.b]
        call    gen_expr
        OPND_REG 0
.direct:
        mov     eax, r13d
        call    shift_of
        xor     edx, edx
        cmp     eax, 3
        sete    dl
        cmp     dword [o_kind], O_IMM
        je      .dimm
        mov     edi, 0x03
        mov     eax, 0x2b
        cmp     dword [rbx+N.op], OP_SUB
        cmove   edi, eax
        mov     esi, [r14+S.reg]
        call    enc
        jmp     .dcheck
.dimm:  push    qword [o_imm]
        mov     eax, [r14+S.reg]
        OPND_REG eax
        xor     esi, esi
        mov     eax, 5
        cmp     dword [rbx+N.op], OP_SUB
        cmove   esi, eax
        mov     edi, 0x81
        call    enc
        pop     rax
        mov     [r15], eax
        add     r15, 4
.dcheck:
        mov     esi, CC_O
        mov     eax, CC_C
        cmp     r13d, TY_U8
        cmovae  esi, eax
        mov     edi, DEF_OVERFLOW
        call    defect_if
        cmp     r13d, TY_I32
        jne     .r
        mov     esi, [r14+S.reg]        ; movsxd reg, reg
        OPND_REG esi
        mov     edi, 0x63
        mov     edx, X_W
        call    enc
        jmp     .r

.fdirect:
        mov     rdi, [rbx+N.b]
        call    is_operand
        jne     .fcomplex
        mov     rdi, [rbx+N.b]
        call    right_operand
        jmp     .fop
.fcomplex:
        mov     rdi, [rbx+N.b]
        call    gen_expr
        OPND_REG 0
.fop:   mov     eax, [rbx+N.op]
        lea     rcx, [f64_opcodes]
        movzx   edi, byte [rcx+rax]
        or      edi, 0x0f00
        mov     esi, [r14+S.reg]
        and     esi, 15
        mov     edx, X_F2
        call    enc
        jmp     .r

.slow:  mov     rdi, r12
        mov     rsi, [rbx+N.b]
        call    gen_operands
        mov     eax, [rbx+N.op]
        mov     ecx, r13d
        call    apply
        jmp     .store

        ; ---- element of an array
.index: cmp     dword [rbx+N.op], -1
        jne     .icompound
        mov     rdi, [r12+N.b]
        call    is_simple
        je      .isimple
        mov     rdi, [r12+N.b]
        call    gen_expr
        mov     rdi, [rbx+N.b]
        call    is_simple
        jne     .ipush
        EMIT    0x48, 0x89, 0xc2        ; mov rdx, rax
        mov     rdi, [rbx+N.b]
        call    gen_expr
        jmp     .irdx
.ipush: PUSH_VALUE TY_U64               ; the index waits
        mov     rdi, [rbx+N.b]
        call    gen_expr
        mov     eax, TY_U64
        mov     esi, 2
        call    pop_value_to
.irdx:  mov     esi, 2
        jmp     .icheck
.isimple:
        mov     rdi, [rbx+N.b]
        call    gen_expr
        mov     rdi, [r12+N.b]
        mov     esi, 2
        call    index_register
.icheck:
        push    rbx
        mov     rbx, r12                ; the defect is at the bracket
        mov     edx, 1
        call    element
        pop     rbx
        jmp     .istore

.icompound:
        ; a[i] op= v: the index is evaluated once
        mov     rdi, [r12+N.b]
        call    in_register
        je      .ireg
        mov     rdi, [r12+N.b]
        call    gen_expr
        PUSH_VALUE TY_U64
        xor     esi, esi
        jmp     .iload
.ireg:  mov     rdi, [r12+N.b]
        mov     esi, 0
        call    index_register
.iload: push    rbx
        mov     rbx, r12
        mov     edx, 1
        call    element
        pop     rbx
        mov     ecx, r13d
        call    load_element
        mov     rdi, [rbx+N.b]
        call    is_operand
        jne     .ivcomplex
        mov     rdi, [rbx+N.b]
        call    right_operand
        jmp     .iapply
.ivcomplex:
        PUSH_VALUE r13d
        mov     rdi, [rbx+N.b]
        call    gen_expr
        mov     ecx, r13d
        call    second_from_first
        POP_VALUE r13d
        OPND_REG 1
.iapply:
        mov     eax, [rbx+N.op]
        mov     ecx, r13d
        call    apply
        mov     rdi, [r12+N.b]
        call    in_register
        je      .ireg2
        mov     eax, TY_U64
        mov     esi, 2
        call    pop_value_to
        mov     esi, 2
        jmp     .iaddr
.ireg2: mov     rdi, [r12+N.b]
        mov     esi, 2
        call    index_register
.iaddr: push    rbx
        mov     rbx, r12
        xor     edx, edx                ; already checked
        call    element
        pop     rbx
.istore:
        mov     ecx, r13d
        call    store_element
        jmp     .r

; is_simple: rdi = expression. Zero flag set for a literal or a variable, whose value can
; be fetched at any time without effects. Changes rax.
is_simple:
        mov     eax, [rdi+N.kind]
        cmp     eax, E_BOOL
        jbe     .yes
        cmp     eax, E_NAME
        ret
.yes:   cmp     eax, eax
        ret

; in_register: rdi = expression. Zero flag set for a variable held in an integer register.
in_register:
        cmp     dword [rdi+N.kind], E_NAME
        jne     .r
        mov     rax, [rdi+N.d]
        cmp     dword [rax+S.reg], 16
        jb      .yes                    ; unsigned: -1 is large
        or      eax, 1
        ret
.yes:   cmp     eax, eax
.r:     ret

; is_operand: rdi = expression. Zero flag set if right_operand can turn it into an operand:
; also a.length and 8-byte elements when everything is in registers. Changes rax, rdi.
is_operand:
        mov     eax, [rdi+N.kind]
        cmp     eax, E_BOOL
        jbe     .yes
        cmp     eax, E_NAME
        je      .r
        cmp     eax, E_LEN
        je      .base
        cmp     eax, E_INDEX
        jne     .r
        mov     eax, [rdi+N.type]
        cmp     eax, TY_F64
        je      .wide
        cmp     eax, TY_I64
        je      .wide
        cmp     eax, TY_U64
        je      .wide
        cmp     eax, TY_USIZE
        jne     .r
.wide:  push    rdi
        mov     rdi, [rdi+N.b]
        call    in_register
        pop     rdi
        jne     .r
.base:  mov     rdi, [rdi+N.a]
        jmp     in_register
.yes:   cmp     eax, eax
.r:     ret

; right_operand: rdi = expression accepted by is_operand. Makes it the operand, using only
; rcx, or rax and xmm1 for f64 literals.
right_operand:
        mov     eax, [rdi+N.kind]
        cmp     eax, E_NAME
        je      .name
        cmp     eax, E_LEN
        je      .len
        cmp     eax, E_INDEX
        je      .element
        mov     rax, [rdi+N.val]
        cmp     dword [rdi+N.kind], E_FLOAT
        je      .float
        movsxd  rcx, eax
        cmp     rcx, rax
        jne     .wide
        mov     [o_imm], rax
        mov     dword [o_kind], O_IMM
        ret
.wide:  mov     ecx, 1
        call    mov_imm
        OPND_REG 1
        ret
.float: xor     ecx, ecx
        call    mov_imm
        EMIT    0x66, 0x48, 0x0f, 0x6e, 0xc8    ; movq xmm1, rax
        OPND_REG 1
        ret
.name:  mov     rcx, [rdi+N.d]
        jmp     opnd_symbol
.len:   mov     rax, [rdi+N.a]
        mov     rax, [rax+N.d]
        mov     eax, [rax+S.reg]
        OPND_MEM eax, OBJ_LEN
        ret
.element:
        push    rbx
        mov     rbx, rdi
        mov     rdi, [rbx+N.b]
        call    index_register
        mov     edx, 1
        call    element
        pop     rbx
        ret

; index_register: rdi = simple expression, esi = register to use if it has none of its own.
; Returns esi = register that holds the index.
index_register:
        push    rsi
        push    rdi
        call    in_register
        pop     rdi
        pop     rsi
        jne     .load
        mov     rax, [rdi+N.d]
        mov     esi, [rax+S.reg]
        ret
.load:  push    rsi
        cmp     dword [rdi+N.kind], E_NAME
        je      .var
        mov     rax, [rdi+N.val]
        mov     ecx, esi
        call    mov_imm
        pop     rsi
        ret
.var:   mov     rcx, [rdi+N.d]
        call    opnd_symbol
        mov     esi, [rsp]
        xor     ecx, ecx
        call    load_to
        pop     rsi
        ret

; element: rbx = E_INDEX, esi = register with the index, edx = 1 to check the limit.
; Makes a[i] the operand. The array comes from its register or through rcx.
element:
        push    r12
        push    r13
        push    r14
        mov     r12d, esi
        mov     r14d, edx
        mov     rdi, [rbx+N.a]
        mov     r13d, 1
        cmp     dword [rdi+N.kind], E_STRING
        je      .string
        call    in_register
        jne     .load
        mov     rax, [rdi+N.d]
        mov     r13d, [rax+S.reg]
        jmp     .check
.load:  mov     rcx, [rdi+N.d]
        call    opnd_symbol
        mov     esi, 1
        xor     ecx, ecx
        call    load_to
        jmp     .check
.string:
        EMIT    0x48, 0x8d, 0x0d        ; lea rcx, [string]
        call    fix_string
.check: test    r14d, r14d
        jz      .addr
        OPND_MEM r13d, OBJ_LEN
        mov     esi, r12d
        mov     edi, 0x3b
        mov     edx, X_W
        call    enc
        DEFECT_IF CC_AE, DEF_BOUNDS
.addr:  mov     dword [o_kind], O_SIB
        mov     [o_reg], r13d
        mov     [o_index], r12d
        mov     eax, [rbx+N.type]
        call    shift_of
        mov     [o_scale], eax
        pop     r14
        pop     r13
        pop     r12
        ret

fix_string:                             ; rdi = E_STRING: a rel32 to its text goes here
        push    rdi
        mov     edi, FX_size
        call    arena
        pop     rdi
        mov     [rax+FX.site], r15
        mov     rcx, [rdi+N.val]
        mov     [rax+FX.to], rcx
        mov     rcx, [string_fixes]
        mov     [rax+FX.next], rcx
        mov     [string_fixes], rax
        add     r15, 4
        ret

        align   8
; opcode and flags to load and to store an element of each type
elem_load:
        dd      0, 0, 0x0fbe, X_W, 0x0fbf, X_W, 0x63, X_W, 0x8b, X_W
        dd      0x0fb6, 0, 0x0fb7, 0, 0x8b, 0, 0x8b, X_W, 0x8b, X_W
        dd      0x0f10, X_F2, 0x0fb6, 0
elem_store:
        dd      0, 0, 0x88, X_B, 0x89, X_66, 0x89, 0, 0x89, X_W
        dd      0x88, X_B, 0x89, X_66, 0x89, 0, 0x89, X_W, 0x89, X_W
        dd      0x0f11, X_F2, 0x88, X_B

load_element:                           ; ecx = type; operand to rax or xmm0
        lea     rax, [elem_load]
        jmp     move_element
store_element:
        lea     rax, [elem_store]
move_element:
        mov     edi, [rax+rcx*8]
        mov     edx, [rax+rcx*8+4]
        xor     esi, esi
        jmp     enc

; ---------------------------------------------------------------- expressions

; second_from_first: ecx = type. Moves rax to rcx, or xmm0 to xmm1, and makes it the operand.
; Fetching the first value changes the operand, so callers set it again after that.
second_from_first:
        cmp     ecx, TY_F64
        je      .f
        EMIT    0x48, 0x89, 0xc1        ; mov rcx, rax
        jmp     .o
.f:     EMIT    0x0f, 0x28, 0xc8        ; movaps xmm1, xmm0
.o:     OPND_REG 1
        ret

; gen_operands: rdi, rsi = operands. Leaves the first in rax or xmm0 and the second as the
; operand. What can be observed happens from left to right.
gen_operands:
        push    r12
        push    r13
        push    r14
        mov     r12, rdi
        mov     r13, rsi
        mov     r14d, [rsi+N.type]
        mov     rdi, r13
        call    is_operand
        jne     .rcomplex
        mov     rdi, r12
        call    gen_expr
        mov     rdi, r13
        call    right_operand
        jmp     .r
.rcomplex:
        mov     rdi, r12
        call    is_simple
        jne     .both
        mov     rdi, r13
        call    gen_expr
        mov     ecx, r14d
        call    second_from_first
        mov     rdi, r12
        call    gen_expr                ; a literal or a variable: xmm1 and rcx survive
        OPND_REG 1
        jmp     .r
.both:  mov     rdi, r12
        call    gen_expr
        PUSH_VALUE r14d
        mov     rdi, r13
        call    gen_expr
        mov     ecx, r14d
        call    second_from_first
        POP_VALUE r14d
        OPND_REG 1
.r:     pop     r14
        pop     r13
        pop     r12
        ret

gen_expr:                               ; rdi = expression
        push    rbx
        push    r12
        mov     rbx, rdi
        call    room
        mov     eax, [rbx+N.kind]
        lea     rcx, [.table]
        movsxd  rax, dword [rcx+rax*4-4]
        add     rax, rcx
        call    rax
        pop     r12
        pop     rbx
        ret
        align   4
.table: dd      ge_int-.table, ge_float-.table, ge_int-.table, ge_string-.table
        dd      ge_name-.table, ge_bin-.table, ge_un-.table, ge_logic-.table
        dd      ge_logic-.table, ge_cond-.table, ge_try-.table, ge_index-.table
        dd      ge_len-.table, gen_call-.table

ge_int: mov     rax, [rbx+N.val]
        xor     ecx, ecx
        jmp     mov_imm
ge_float:
        mov     rax, [rbx+N.val]
        test    rax, rax
        jz      .zero
        xor     ecx, ecx
        call    mov_imm
        EMIT    0x66, 0x48, 0x0f, 0x6e, 0xc0    ; movq xmm0, rax
        ret
.zero:  EMIT    0x0f, 0x57, 0xc0        ; xorps xmm0, xmm0
        ret
ge_string:
        EMIT    0x48, 0x8d, 0x05        ; lea rax, [string]
        mov     rdi, rbx
        jmp     fix_string
ge_name:
        mov     rcx, [rbx+N.d]
        call    opnd_symbol
        mov     ecx, [rbx+N.type]
        jmp     load
ge_try: mov     rdi, [rbx+N.a]
        jmp     gen_expr
ge_index:
        call    computed_base
        je      .computed
        mov     rdi, [rbx+N.b]
        call    is_simple
        jne     .complex
        mov     rdi, [rbx+N.b]
        xor     esi, esi
        call    index_register
        jmp     .elem
.complex:
        mov     rdi, [rbx+N.b]
        call    gen_expr
        xor     esi, esi
.elem:  mov     edx, 1
        call    element
        mov     ecx, [rbx+N.type]
        jmp     load_element
.computed:                              ; the string waits for the index
        mov     rdi, [rbx+N.a]
        call    gen_expr
        PUSH_VALUE TY_STRING
        mov     rdi, [rbx+N.b]
        call    gen_expr
        mov     eax, TY_STRING
        mov     esi, 1
        call    pop_value_to
        EMIT    0x48, 0x3b, 0x01        ; cmp rax, [rcx]
        DEFECT_IF CC_AE, DEF_BOUNDS
        EMIT    0x0f, 0xb6, 0x44, 0x01, OBJ_DATA ; movzx eax, byte [rcx+rax+OBJ_DATA]
        ret

; computed_base: rbx = E_INDEX or E_LEN. Zero flag set if it applies to the result of an
; expression, which can only be a string. Returns rdi = that expression.
computed_base:
        mov     rdi, [rbx+N.a]
        mov     eax, [rdi+N.kind]
        cmp     eax, E_STRING
        je      .no
        cmp     eax, E_NAME
        je      .no
        cmp     eax, eax
        ret
.no:    or      eax, 1
        ret

ge_len: call    computed_base
        jne     .named
        call    gen_expr
        xor     eax, eax
        jmp     .read
.named:
        cmp     dword [rdi+N.kind], E_STRING
        jne     .var
        mov     rax, [rdi+N.val]
        mov     rax, [rax+OBJ_LEN]
        xor     ecx, ecx
        jmp     mov_imm
.var:   call    in_register
        jne     .load
        mov     rax, [rdi+N.d]
        mov     eax, [rax+S.reg]
        jmp     .read
.load:  mov     rcx, [rdi+N.d]
        call    opnd_symbol
        xor     ecx, ecx
        call    load
        xor     eax, eax
.read:  OPND_MEM eax, OBJ_LEN
        xor     ecx, ecx
        jmp     load

ge_un:  mov     eax, [rbx+N.op]
        cmp     eax, OP_NOT
        je      ge_bool
        mov     rdi, [rbx+N.a]
        call    gen_expr
        mov     r12d, [rbx+N.type]
        cmp     dword [rbx+N.op], OP_INV
        je      .inv
        cmp     r12d, TY_F64
        je      .fneg
        mov     eax, r12d
        call    shift_of
        cmp     eax, 3
        jne     .neg
        EMIT    0x48
.neg:   EMIT    0xf7, 0xd8
        mov     ecx, r12d
        mov     edx, CC_O
        jmp     check_overflow
.inv:   EMIT    0x48, 0xf7, 0xd0        ; not rax
        mov     ecx, r12d
        jmp     normalize
.fneg:  EMIT    0x66, 0x48, 0x0f, 0x7e, 0xc0    ; flip the sign bit
        EMIT    0x48, 0x0f, 0xba, 0xf8, 0x3f    ; btc rax, 63
        EMIT    0x66, 0x48, 0x0f, 0x6e, 0xc0
        ret

ge_bin: mov     eax, [rbx+N.op]
        cmp     eax, OP_EQ
        jae     ge_bool
        mov     rdi, [rbx+N.a]
        mov     rsi, [rbx+N.b]
        call    gen_operands
        mov     eax, [rbx+N.op]
        mov     ecx, [rbx+N.type]
        jmp     apply

ge_logic:
        cmp     qword [rbx+N.mask], 0
        je      ge_bool
        ; an own variable is consumed on one side only: release it where the paths meet
        call    new_label
        mov     r12d, eax
        mov     rdi, [rbx+N.a]
        call    gen_expr
        EMIT    0x84, 0xc0              ; test al, al
        mov     esi, CC_E
        mov     eax, CC_NE
        cmp     dword [rbx+N.kind], E_OR
        cmove   esi, eax
        mov     edi, r12d
        call    jump_if
        mov     rdi, [rbx+N.b]
        call    gen_expr
        jmp     meet

; ge_bool: a condition as a value
ge_bool:
        push    r13
        call    new_label
        mov     r12d, eax
        call    new_label
        mov     r13d, eax
        mov     rdi, rbx
        mov     esi, r12d
        mov     edx, 1
        call    gen_cond
        EMIT    0x31, 0xc0
        mov     edi, r13d
        call    jump
        mov     edi, r12d
        call    bind
        EMIT    0xb8, 1, 0, 0, 0
        mov     edi, r13d
        call    bind
        pop     r13
        ret

ge_cond:
        push    r13
        call    new_label
        mov     r12d, eax
        call    new_label
        mov     r13d, eax
        mov     rdi, [rbx+N.a]
        mov     esi, r13d
        xor     edx, edx
        call    gen_cond
        mov     rdi, [rbx+N.b]
        call    gen_expr
        mov     edi, r12d
        call    jump
        mov     edi, r13d
        call    bind
        mov     rdi, [rbx+N.c]
        call    gen_expr
        pop     r13
meet:   ; r12d = label where the paths meet, value in rax or xmm0
        mov     edi, r12d
        call    bind
        cmp     qword [rbx+N.mask], 0
        je      .r
        PUSH_VALUE dword [rbx+N.type]
        mov     rax, [rbx+N.mask]
        call    free_mask
        POP_VALUE dword [rbx+N.type]
.r:     ret

; ---------------------------------------------------------------- arithmetic

f64_opcodes: db 0x58, 0x5c, 0x59, 0x5e

; normalize: ecx = integer type. Extends the low bits of rax to 64 bits.
normalize:
        cmp     ecx, TY_I8
        je      .i8
        cmp     ecx, TY_I16
        je      .i16
        cmp     ecx, TY_I32
        je      .i32
        cmp     ecx, TY_U8
        je      .u8
        cmp     ecx, TY_U16
        je      .u16
        cmp     ecx, TY_U32
        je      .u32
        ret
.i8:    EMIT    0x48, 0x0f, 0xbe, 0xc0
        ret
.i16:   EMIT    0x48, 0x0f, 0xbf, 0xc0
        ret
.i32:   EMIT    0x48, 0x63, 0xc0
        ret
.u8:    EMIT    0x0f, 0xb6, 0xc0
        ret
.u16:   EMIT    0x0f, 0xb7, 0xc0
        ret
.u32:   EMIT    0x89, 0xc0
        ret

; narrow_differs: ecx = integer type below 64 bits. Emits a comparison between rax and its
; own low bits extended: "not equal" means that the value does not fit.
narrow_differs:
        cmp     ecx, TY_I8
        je      .i8
        cmp     ecx, TY_I16
        je      .i16
        cmp     ecx, TY_I32
        je      .i32
        cmp     ecx, TY_U8
        je      .u8
        cmp     ecx, TY_U16
        je      .u16
        EMIT    0x89, 0xc1              ; mov ecx, eax
        jmp     .cmp
.i8:    EMIT    0x48, 0x0f, 0xbe, 0xc8
        jmp     .cmp
.i16:   EMIT    0x48, 0x0f, 0xbf, 0xc8
        jmp     .cmp
.i32:   EMIT    0x48, 0x63, 0xc8
        jmp     .cmp
.u8:    EMIT    0x0f, 0xb6, 0xc8
        jmp     .cmp
.u16:   EMIT    0x0f, 0xb7, 0xc8
.cmp:   EMIT    0x48, 0x39, 0xc1        ; cmp rcx, rax
        ret

; check_overflow: after an operation done in 32 bits, or 64 for 64-bit types.
; ecx = type, edx = condition that means overflow for 32 and 64-bit types
check_overflow:
        push    rcx
        mov     eax, ecx
        call    shift_of
        cmp     eax, 2
        jb      .small
        mov     esi, edx
        mov     edi, DEF_OVERFLOW
        call    defect_if
        pop     rcx
        cmp     ecx, TY_I32
        je      normalize
        ret
.small: mov     ecx, [rsp]
        cmp     ecx, TY_U8
        jae     .uns
        EMIT    0x48, 0x63, 0xc0        ; the 32-bit result is exact: extend it
.uns:   call    narrow_differs
        pop     rcx
        DEFECT_IF CC_NE, DEF_OVERFLOW
        ret

; operand_to_rcx: any operand to the program's rcx
operand_to_rcx:
        cmp     dword [o_kind], O_IMM
        je      .imm
        cmp     dword [o_kind], O_REG
        jne     .load
        cmp     dword [o_reg], 1
        je      .r
.load:  mov     edi, 0x8b
        mov     esi, 1
        mov     edx, X_W
        call    enc
.r:     OPND_REG 1
        ret
.imm:   mov     rax, [o_imm]
        mov     ecx, 1
        call    mov_imm
        jmp     .r

; apply: rax or xmm0 = rax or xmm0 op operand. eax = operator, ecx = type, rbx = node to
; blame for a defect.
apply:
        push    r12
        push    r13
        push    r14
        mov     r12d, ecx               ; type
        cmp     ecx, TY_F64
        je      .f64
        mov     r13d, eax               ; operator
        mov     eax, ecx
        call    shift_of
        mov     r14d, eax               ; log2 of the size
        cmp     r13d, OP_SUB
        jbe     .add
        cmp     r13d, OP_MUL
        je      .mul
        cmp     r13d, OP_MOD
        jbe     .div
        cmp     r13d, OP_XOR
        jbe     .bits
        jmp     .shift
.done:  pop     r14
        pop     r13
        pop     r12
        ret

.f64:   lea     rcx, [f64_opcodes]
        movzx   edi, byte [rcx+rax]
        or      edi, 0x0f00
        xor     esi, esi
        mov     edx, X_F2
        call    enc
        jmp     .done

.add:   mov     edi, 0x03
        mov     eax, 0x2b
        cmp     r13d, OP_SUB
        cmove   edi, eax
        xor     edx, edx
        cmp     r14d, 3
        sete    dl
        call    .alu
        mov     edx, CC_O
        mov     eax, CC_C
        cmp     r12d, TY_U8
        cmovae  edx, eax
        mov     ecx, r12d
        call    check_overflow
        jmp     .done

        ; edi = opcode of op reg, r/m; edx = X_W or 0. Uses the accumulator form for imm.
.alu:   cmp     dword [o_kind], O_IMM
        je      .aluimm
        xor     esi, esi
        jmp     enc
.aluimm:
        test    edx, X_W
        jz      .a32
        EMIT    0x48
.a32:   lea     eax, [rdi+2]
        mov     [r15], al
        mov     rax, [o_imm]
        mov     [r15+1], eax
        add     r15, 5
        ret

.mul:   cmp     r14d, 2
        jb      .imul
        cmp     r12d, TY_U8
        jae     .umul
.imul:  xor     edx, edx
        cmp     r14d, 3
        sete    dl
        cmp     dword [o_kind], O_IMM
        je      .imulimm
        mov     edi, 0x0faf
        xor     esi, esi
        call    enc
        jmp     .imulcheck
.imulimm:
        test    edx, edx
        jz      .im32
        EMIT    0x48
.im32:  mov     rax, [o_imm]
        mov     word [r15], 0xc069      ; imul eax, eax, imm32
        mov     [r15+2], eax
        add     r15, 6
.imulcheck:
        mov     ecx, r12d
        mov     edx, CC_O
        call    check_overflow
        jmp     .done
.umul:  cmp     dword [o_kind], O_IMM
        jne     .umulop
        call    operand_to_rcx
.umulop:
        mov     edi, 0xf7               ; mul r/m
        mov     esi, 4
        xor     edx, edx
        cmp     r14d, 3
        sete    dl
        call    enc
        mov     ecx, r12d
        mov     edx, CC_C
        call    check_overflow
        jmp     .done

.bits:  mov     edx, X_W
        mov     edi, 0x23
        cmp     r13d, OP_AND
        je      .bop
        mov     edi, 0x0b
        cmp     r13d, OP_OR
        je      .bop
        mov     edi, 0x33
.bop:   call    .alu
        jmp     .done

        ; division: the checks that a literal makes useless are not emitted
.div:   xor     eax, eax                ; 1 = divisor not zero, 3 = nor -1
        cmp     dword [o_kind], O_IMM
        jne     .dv
        mov     rcx, [o_imm]
        test    rcx, rcx
        jz      .dv
        inc     eax
        cmp     rcx, -1
        je      .dv
        mov     eax, 3
.dv:    push    rax
        call    operand_to_rcx
        test    byte [rsp], 1
        jnz     .dnz
        EMIT    0x48, 0x85, 0xc9        ; test rcx, rcx
        DEFECT_IF CC_E, DEF_DIVZERO
.dnz:   pop     rax
        cmp     r12d, TY_U8
        jae     .udiv
        push    0                       ; label after the division, if used
        test    al, 2
        jnz     .sdiv
        EMIT    0x48, 0x83, 0xf9, 0xff  ; cmp rcx, -1
        call    new_label
        push    rax
        mov     edi, eax
        mov     esi, CC_NE
        call    jump_if
        cmp     r14d, 3                 ; x / -1 = -x, which overflows for the smallest x
        jne     .neg
        EMIT    0x48
.neg:   EMIT    0xf7, 0xd8
        mov     ecx, r12d
        mov     edx, CC_O
        call    check_overflow
        cmp     r13d, OP_MOD
        jne     .negdone
        EMIT    0x31, 0xc0
.negdone:
        call    new_label
        mov     [rsp+8], rax
        mov     edi, eax
        call    jump
        pop     rdi
        call    bind
.sdiv:  cmp     r14d, 3
        jne     .sd32
        EMIT    0x48, 0x99, 0x48, 0xf7, 0xf9    ; cqo; idiv rcx
        jmp     .sdres
.sd32:  EMIT    0x99, 0xf7, 0xf9
.sdres: cmp     r13d, OP_MOD
        jne     .sdext
        EMIT    0x48, 0x89, 0xd0        ; mov rax, rdx
.sdext: cmp     r14d, 3
        je      .sdend
        EMIT    0x48, 0x63, 0xc0
.sdend: pop     rdi
        test    edi, edi
        jz      .done
        call    bind
        jmp     .done
.udiv:  EMIT    0x31, 0xd2
        cmp     r14d, 3
        jne     .ud32
        EMIT    0x48
.ud32:  EMIT    0xf7, 0xf1
        cmp     r13d, OP_MOD
        jne     .done
        EMIT    0x48, 0x89, 0xd0
        jmp     .done

.shift: mov     ecx, r14d
        mov     edx, 8
        shl     edx, cl                 ; width of the type
        cmp     dword [o_kind], O_IMM
        jne     .svar
        mov     rax, [o_imm]
        cmp     rax, rdx
        jae     .svar
        push    rax
        EMIT    0x48, 0xc1
        call    .sfield
        pop     rax
        mov     [r15], al
        inc     r15
        jmp     .send
.svar:  push    rdx
        call    operand_to_rcx
        pop     rdx
        mov     dword [r15], 0xf98348   ; cmp rcx, width
        mov     [r15+3], dl
        add     r15, 4
        DEFECT_IF CC_AE, DEF_SHIFT
        EMIT    0x48, 0xd3
        call    .sfield
.send:  cmp     r13d, OP_SHL
        jne     .done
        mov     ecx, r12d
        call    normalize
        jmp     .done
.sfield:                                ; shl, sar or shr
        mov     al, 0xe0
        cmp     r13d, OP_SHL
        je      .sf
        mov     al, 0xf8
        cmp     r12d, TY_U8
        jb      .sf
        mov     al, 0xe8
.sf:    mov     [r15], al
        inc     r15
        ret

; ---------------------------------------------------------------- conditions

; gen_cond: rdi = condition, esi = label, edx = 1 to jump when true, 0 when false.
; Otherwise execution continues after it.
gen_cond:
        push    rbx
        push    r12
        push    r13
        push    r14
        mov     rbx, rdi
        mov     r12d, esi
        mov     r13d, edx
        call    room
        mov     eax, [rbx+N.kind]
        cmp     eax, E_BOOL
        je      .const
        cmp     eax, E_AND
        je      .logic
        cmp     eax, E_OR
        je      .logic
        cmp     eax, E_BIN
        je      .compare
        cmp     eax, E_UN
        je      .not
.value: mov     rdi, rbx
        call    gen_expr
        EMIT    0x84, 0xc0              ; test al, al
        mov     esi, CC_E
        xor     esi, r13d
        mov     edi, r12d
        call    jump_if
.r:     pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret
.const: mov     rax, [rbx+N.val]
        cmp     eax, r13d
        jne     .r
        mov     edi, r12d
        call    jump
        jmp     .r
.not:   mov     rdi, [rbx+N.a]
        mov     esi, r12d
        mov     edx, r13d
        xor     edx, 1
        call    gen_cond
        jmp     .r

.logic: cmp     qword [rbx+N.mask], 0
        jne     .value
        ; and: false decides early; or: true decides early
        xor     edx, edx
        cmp     eax, E_OR
        sete    dl
        cmp     edx, r13d
        jne     .skip
        mov     rdi, [rbx+N.a]
        mov     esi, r12d
        call    gen_cond
        jmp     .second
.skip:  push    rdx
        call    new_label
        pop     rdx
        mov     r14d, eax
        mov     rdi, [rbx+N.a]
        mov     esi, r14d
        call    gen_cond
        mov     rdi, [rbx+N.b]
        mov     esi, r12d
        mov     edx, r13d
        call    gen_cond
        mov     edi, r14d
        call    bind
        jmp     .r
.second:
        mov     rdi, [rbx+N.b]
        mov     esi, r12d
        mov     edx, r13d
        call    gen_cond
        jmp     .r

.compare:
        mov     rax, [rbx+N.a]
        mov     r14d, [rax+N.type]
        cmp     r14d, TY_F64
        je      .f64
        ; a variable in a register is compared in place
        mov     rdi, [rbx+N.a]
        call    in_register
        jne     .general
        mov     rdi, [rbx+N.b]
        call    is_operand
        jne     .general
        mov     rdi, [rbx+N.b]
        call    right_operand
        mov     rax, [rbx+N.a]
        mov     rax, [rax+N.d]
        mov     esi, [rax+S.reg]
        jmp     .cmp
.general:
        mov     rdi, [rbx+N.a]
        mov     rsi, [rbx+N.b]
        call    gen_operands
        xor     esi, esi
.cmp:   cmp     dword [o_kind], O_IMM
        je      .cmpimm
        mov     edi, 0x3b
        mov     edx, X_W
        call    enc
        jmp     .flags
.cmpimm:
        mov     r8, [o_imm]
        push    r8
        OPND_REG esi
        mov     esi, 7
        mov     edx, X_W
        mov     edi, 0x81
        movsx   rax, byte [rsp]
        cmp     rax, [rsp]
        jne     .wide
        mov     edi, 0x83
        call    enc
        pop     rax
        mov     [r15], al
        inc     r15
        jmp     .flags
.wide:  call    enc
        pop     rax
        mov     [r15], eax
        add     r15, 4
.flags: mov     eax, [rbx+N.op]
        lea     rcx, [signed_cc]
        cmp     r14d, TY_U8
        jb      .cc
        lea     rcx, [unsigned_cc]
.cc:    movzx   esi, byte [rcx+rax-OP_EQ]
        mov     edx, r13d
        xor     edx, 1
        xor     esi, edx                ; the opposite condition differs in the low bit
        mov     edi, r12d
        call    jump_if
        jmp     .r

.f64:   mov     rdi, [rbx+N.a]
        mov     rsi, [rbx+N.b]
        call    gen_operands
        mov     eax, [rbx+N.op]
        cmp     eax, OP_LT
        je      .less
        cmp     eax, OP_LE
        je      .less
        mov     edi, 0x0f2e             ; ucomisd xmm0, operand
        xor     esi, esi
        mov     edx, X_66
        call    enc
        mov     eax, [rbx+N.op]
        cmp     eax, OP_NE
        jbe     .equal
        jmp     .order
.less:  ; swapped, because with NaN "above" is false and "below" is true
        cmp     dword [o_kind], O_REG
        jne     .ld
        cmp     dword [o_reg], 1
        je      .sw
.ld:    mov     ecx, TY_F64
        mov     esi, 1
        call    load_to
.sw:    EMIT    0x66, 0x0f, 0x2e, 0xc8  ; ucomisd xmm1, xmm0
.order: mov     eax, [rbx+N.op]
        mov     esi, CC_A
        test    eax, 1                  ; le and ge accept equality
        jz      .oj
        mov     esi, CC_AE
.oj:    mov     edx, r13d
        xor     edx, 1
        xor     esi, edx
        mov     edi, r12d
        call    jump_if
        jmp     .r
.equal: ; equal = zero flag and not parity, the flag of NaN
        xor     eax, OP_EQ              ; 0 for ===, 1 for !==
        xor     eax, r13d               ; 1 = jump when equal
        jnz     .jeq
        mov     edi, r12d
        mov     esi, CC_P
        call    jump_if
        mov     edi, r12d
        mov     esi, CC_NE
        call    jump_if
        jmp     .r
.jeq:   call    new_label
        mov     r14d, eax
        mov     edi, eax
        mov     esi, CC_P
        call    jump_if
        mov     edi, r12d
        mov     esi, CC_E
        call    jump_if
        mov     edi, r14d
        call    bind
        jmp     .r

signed_cc:   db CC_E, CC_NE, CC_L, CC_LE, CC_G, CC_GE
unsigned_cc: db CC_E, CC_NE, CC_C, CC_BE, CC_A, CC_AE

; ---------------------------------------------------------------- calls

gen_call:                               ; rbx = E_CALL
        mov     rax, [rbx+N.val]
        cmp     eax, W_main
        jae     call_user
        cmp     eax, W_number
        jbe     call_convert
        mov     rdi, [rbx+N.a]
        mov     rdi, [rdi+N.a]
        cmp     eax, W_free
        je      .free
        push    rax
        push    rdi
        call    gen_expr
        pop     rdi
        pop     rax
        cmp     eax, W_alloc
        je      .alloc
        cmp     eax, W_wrap
        je      .wrap
        cmp     eax, W_readInput
        je      .readall
        cmp     eax, W_readInputPart
        je      .read
        cmp     eax, W_bitsOf
        je      .bits
        ; print, write
        push    rax
        mov     eax, [rdi+N.type]
        mov     edi, RT_WRITE_BOOL
        cmp     eax, TY_BOOL
        je      .write
        mov     edi, RT_WRITE_STR
        cmp     eax, TY_STRING
        je      .write
        mov     edi, RT_WRITE_I64
        cmp     eax, TY_U8
        jb      .write
        mov     edi, RT_WRITE_U64
.write: call    call_rt
        pop     rax
        cmp     eax, W_print
        jne     .r
        CALL_RT RT_NEWLINE
.r:     ret
.free:  call    gen_expr
        mov     rdi, [rbx+N.a]
        mov     rdi, [rdi+N.a]
        push    qword [rdi+N.type]
        cmp     dword [rdi+N.kind], E_NAME
        jne     .fcall
        mov     rcx, [rdi+N.d]
        call    clear_symbol
.fcall: pop     rax
        jmp     call_free
.alloc: mov     eax, [rbx+N.c]
        call    shift_of
        mov     byte [r15], 0xb9        ; mov ecx, shift
        mov     [r15+1], eax
        add     r15, 5
        CALL_RT RT_ALLOC
        EMIT    0x48, 0x85, 0xc0        ; test rax, rax
        mov     edi, ERR_MEMORY
        call    throw_label
        mov     edi, eax
        mov     esi, CC_E
        jmp     jump_if
.readall:
        CALL_RT RT_READ_ALL
        EMIT    0x48, 0x83, 0xf8, 0xfe  ; cmp rax, -2
        call    long_error
        mov     edi, eax
        call    throw_label
        mov     edi, eax
        mov     esi, CC_E
        call    jump_if
        mov     edi, ERR_READ
        call    throw_label
        mov     edi, eax
        mov     esi, CC_A
        jmp     jump_if
.read:  CALL_RT RT_READ
        EMIT    0x48, 0x85, 0xc0
        mov     edi, ERR_READ
        call    throw_label
        mov     edi, eax
        mov     esi, CC_S
        jmp     jump_if
.wrap:  mov     ecx, [rbx+N.type]
        jmp     normalize
.bits:  EMIT    0x66, 0x48, 0x0f, 0x7e, 0xc0
        ret

call_convert:
        mov     rdi, [rbx+N.a]
        mov     rdi, [rdi+N.a]
        push    rdi
        call    gen_expr
        pop     rdi
        mov     edi, [rdi+N.type]
        mov     esi, [rbx+N.type]
        cmp     edi, TY_F64
        je      .from
        cmp     esi, TY_F64
        jne     convert_int
        cmp     edi, TY_U64
        jae     .big
        EMIT    0xf2, 0x48, 0x0f, 0x2a, 0xc0    ; cvtsi2sd xmm0, rax
        ret
.big:   CALL_RT RT_U2F
        ret
.from:  cmp     esi, TY_F64
        je      .r
        push    rsi
        mov     edi, RT_F2I
        cmp     esi, TY_U64
        jb      .f
        mov     edi, RT_F2U
.f:     call    call_rt
        DEFECT_IF CC_C, DEF_CONVERT
        pop     rsi
        cmp     esi, TY_U64
        jae     .r
        mov     edi, TY_I64
        jmp     convert_int
.r:     ret

; convert_int: rax from integer type edi to integer type esi, with a defect if it does not fit
convert_int:
        push    r12
        push    r13
        mov     r12d, edi
        mov     r13d, esi
        mov     eax, edi
        call    shift_of
        mov     r8d, eax                ; source size
        mov     eax, r13d
        call    shift_of
        mov     r9d, eax                ; target size
        cmp     r12d, TY_U8
        jae     .unsigned
        cmp     r13d, TY_U8
        jae     .sign_to_unsigned
        cmp     r8d, r9d
        jbe     .r
        jmp     .narrow
.sign_to_unsigned:
        cmp     r9d, 3
        jne     .narrow
.negative:
        EMIT    0x48, 0x85, 0xc0        ; test rax, rax
        DEFECT_IF CC_S, DEF_CONVERT
        jmp     .r
.unsigned:
        cmp     r13d, TY_U8
        jae     .uu
        cmp     r8d, r9d
        jb      .r
        cmp     r9d, 3
        je      .negative
        cmp     r8d, 3
        jne     .narrow
        EMIT    0x48, 0x85, 0xc0
        DEFECT_IF CC_S, DEF_CONVERT
        jmp     .narrow
.uu:    cmp     r8d, r9d
        jbe     .r
.narrow:
        mov     ecx, r13d
        call    narrow_differs
        DEFECT_IF CC_NE, DEF_CONVERT
.r:     pop     r13
        pop     r12
        ret

call_user:
        push    r13
        push    r14
        push    qword [g_temps]
        push    qword [g_chain]
        mov     r13, [rbx+N.d]
        ; First, what takes work: each argument is evaluated in order and kept in a slot.
        ; Variables and literals are fetched at the end, because nothing can change them.
        mov     r12, [rbx+N.a]
        mov     r14, [r13+F.params]
.arg:   test    r12, r12
        jz      .place
        mov     rdi, [r12+N.a]
        call    is_simple
        je      .next
        mov     rdi, [r12+N.a]
        call    gen_expr
        mov     eax, [r14+S.type]
        and     eax, TY_MODE
        cmp     eax, TY_OWN
        je      .owntemp
        cmp     qword [r12+N.next], 0   ; the last one is already where it must be
        jne     .keep
        cmp     dword [r13+F.raw], 0
        je      .next
.keep:  mov     rax, [g_temps]
        mov     [r12+N.val], rax        ; number of its slot
        PUSH_VALUE dword [r14+S.type]
        jmp     .next
.owntemp:
        ; it has an owner until the call, in case a later argument throws
        mov     edi, S_size
        call    arena
        mov     rcx, rax
        mov     eax, [r14+S.type]
        mov     [rcx+S.type], eax
        mov     dword [rcx+S.bit], -1
        mov     dword [rcx+S.reg], -1
        call    new_slot
        cdqe
        mov     [rcx+S.slot], rax
        mov     [r12+N.d], rcx
        push    rcx
        call    store_symbol
        pop     rcx
        call    chain_add
.next:  mov     r12, [r12+N.next]
        mov     r14, [r14+S.all]
        jmp     .arg

.place: ; then each one goes to its place
        mov     r12, [rbx+N.a]
        mov     r14, [r13+F.params]
        push    0                       ; position
.pl:    test    r12, r12
        jz      .placed
        cmp     dword [r13+F.raw], 0
        jne     .praw
        cmp     qword [r12+N.next], 0
        je      .plast
        mov     esi, 1
        call    argument_to
        mov     rax, [rsp]
        shl     eax, 3
        OPND_MEM 4, eax
        mov     esi, 1
        mov     edi, 0x89
        mov     edx, X_W
        call    enc
        jmp     .pn
.praw:  movzx   esi, byte [r14+S.reg]
        call    argument_to
        jmp     .pn
.plast: mov     rdi, [r12+N.a]
        call    is_simple
        jne     .pltemp
        mov     rdi, [r12+N.a]
        call    gen_expr
        jmp     .pn
.pltemp:
        cmp     qword [r12+N.d], 0      ; otherwise it is still in rax or xmm0
        je      .pn
        xor     esi, esi
        call    argument_to
.pn:    inc     qword [rsp]
        mov     r12, [r12+N.next]
        mov     r14, [r14+S.all]
        jmp     .pl
.placed:
        pop     rax
        dec     rax
        cmp     dword [r13+F.raw], 0
        jne     .clears
        cmp     rax, [g_outgoing]
        jle     .clears
        mov     [g_outgoing], rax

.clears: ; own arguments belong to the function from here on
        mov     r12, [rbx+N.a]
        mov     r14, [r13+F.params]
.clear: test    r12, r12
        jz      .call
        mov     eax, [r14+S.type]
        and     eax, TY_MODE
        cmp     eax, TY_OWN
        jne     .cn
        mov     rcx, [r12+N.d]
        test    rcx, rcx
        jnz     .cz
        mov     rcx, [r12+N.a]
        mov     rcx, [rcx+N.d]
.cz:    call    clear_symbol
.cn:    mov     r12, [r12+N.next]
        mov     r14, [r14+S.all]
        jmp     .clear
.call:  pop     qword [g_chain]
        pop     qword [g_temps]
        cmp     dword [r13+F.raw], 0
        jne     .raw
        call    emit_call
        cmp     qword [r13+F.throws], 0
        je      .r
        EMIT    0x85, 0xd2              ; test edx, edx
        mov     edi, [r13+F.hosterr]
        call    throw_label
        mov     edi, eax
        mov     esi, CC_NE
        call    jump_if
.r:     pop     r14
        pop     r13
        ret

.raw:   mov     rcx, [r13+F.size]
        cmp     rcx, 64
        ja      .rcall
        mov     rsi, [r13+F.addr]       ; a short body is copied in place
        mov     rdi, r15
        rep     movsb
        mov     r15, rdi
        jmp     .rret
.rcall: call    emit_call
.rret:  movzx   eax, byte [r13+F.retreg]
        OPND_REG eax
        xor     ecx, ecx
        call    load
        mov     ecx, [r13+F.ret]
        cmp     ecx, TY_F64
        je      .rf
        cmp     ecx, TY_BOOL
        je      .rb
        call    normalize
        jmp     .r
.rf:    EMIT    0x66, 0x48, 0x0f, 0x6e, 0xc0
        jmp     .r
.rb:    EMIT    0x84, 0xc0, 0x0f, 0x95, 0xc0, 0x0f, 0xb6, 0xc0  ; any nonzero is true
        jmp     .r

; argument_to: r12 = argument already evaluated, esi = integer register that receives its 64
; bits
argument_to:
        mov     rdi, [r12+N.a]
        mov     rcx, [r12+N.d]          ; own temporary
        test    rcx, rcx
        jnz     .sym
        mov     eax, [rdi+N.kind]
        cmp     eax, E_BOOL
        jbe     .lit
        cmp     eax, E_NAME
        je      .name
        mov     rcx, [r12+N.val]
        mov     rax, [temps]
        mov     eax, [rax+rcx*4]
        OPND_MEM 5, eax
        jmp     .load
.lit:   mov     rax, [rdi+N.val]
        mov     ecx, esi
        jmp     mov_imm
.name:  mov     rcx, [rdi+N.d]
.sym:   call    opnd_symbol
        cmp     dword [rcx+S.type], TY_F64
        jne     .load
        cmp     dword [o_kind], O_REG
        jne     .load
        ; movq reg, xmm: the xmm register is in the register field
        mov     eax, [o_reg]
        OPND_REG esi
        mov     esi, eax
        mov     edi, 0x0f7e
        mov     edx, X_66 | X_W
        jmp     enc
.load:  mov     edi, 0x8b
        mov     edx, X_W
        jmp     enc

emit_call:                              ; r13 = function
        mov     edi, FX_size
        call    arena
        EMIT    0xe8
        mov     [rax+FX.site], r15
        mov     [rax+FX.to], r13
        mov     rcx, [call_fixes]
        mov     [rax+FX.next], rcx
        mov     [call_fixes], rax
        add     r15, 4
        ret

; ---------------------------------------------------------------- raw x64

struc RL                        ; label of a raw function
.next:  resq 1
.name:  resq 1
.label: resq 1
.tok:   resq 1                  ; where it first appears
endstruc

; gen_raw: rbx = function. r14 = current token, r12 = line of the current instruction.
gen_raw:
        push    rbx
        push    r12
        push    r13
        push    r14
        ; the registers of the signature: wide enough and not repeated
        mov     rcx, [rbx+F.params]
        mov     r12d, [rbx+F.nparam]
        xor     r13d, r13d
.sig:   test    r12d, r12d
        jz      .sigret
        mov     eax, [rcx+S.reg]
        bts     r13d, eax
        jc      .badsig
        push    rcx
        mov     edx, eax
        mov     eax, [rcx+S.type]
        call    .fits
        pop     rcx
        mov     rcx, [rcx+S.all]
        dec     r12d
        jmp     .sig
.sigret:
        mov     edx, [rbx+F.retreg]
        mov     eax, [rbx+F.ret]
        call    .fits
        call    align16
        mov     [rbx+F.addr], r15
        mov     qword [raw_labels], 0
        mov     r14, [rbx+F.tok]
.line:  call    room
        mov     eax, [r14]
        cmp     eax, P_rbrace
        je      .end
        cmp     eax, K_IDENT
        jne     .bad
        mov     r13, r14                ; its first token
        cmp     dword [r14+T_size], P_colon
        je      .label
        call    raw_instruction
        ; one instruction or label per line, and in one line
.done:  mov     r12d, [r13+T.line]
.token: add     r13, T_size
        cmp     r13, r14
        jae     .whole
        cmp     [r13+T.line], r12d
        je      .token
        mov     r14, r13
        jmp     .bad
.whole: cmp     dword [r14], P_rbrace
        je      .line
        cmp     [r14+T.line], r12d
        jne     .line
.bad:   jmp     raw_bad
.label: mov     rdi, [r14+T.val]
        call    raw_label
        mov     rdx, [labels]
        cmp     qword [rdx+rax*8], 0
        jne     .bad
        mov     edi, eax
        call    bind
        add     r14, 2*T_size
        jmp     .done
.end:   mov     rax, [raw_labels]
.known: test    rax, rax
        jz      .close
        mov     rcx, [rax+RL.label]
        mov     rdx, [labels]
        mov     r14, [rax+RL.tok]
        cmp     qword [rdx+rcx*8], 0
        je      .bad                    ; a jump to a label that does not exist
        mov     rax, [rax+RL.next]
        jmp     .known
.close: call    resolve_labels
        mov     rax, r15
        sub     rax, [rbx+F.addr]
        mov     [rbx+F.size], rax
        EMIT    0xc3
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret
.badsig:
        mov     edi, 701
        jmp     fail_function
.fits:  call    shift_of                ; eax = type, edx = register | size << 8
        mov     ecx, eax
        mov     eax, 1
        shl     eax, cl
        shr     edx, 8
        cmp     edx, eax
        jb      .badsig
        ret

raw_bad:
        mov     r15, r14
        mov     edi, 701
        jmp     fail_token

raw_label:                              ; rdi = name. Returns eax = label
        mov     rax, [raw_labels]
.l:     test    rax, rax
        jz      .new
        cmp     [rax+RL.name], rdi
        je      .f
        mov     rax, [rax+RL.next]
        jmp     .l
.new:   push    rdi
        mov     edi, RL_size
        call    arena
        pop     rdi
        mov     r8, rax
        mov     [r8+RL.name], rdi
        mov     [r8+RL.tok], r14
        mov     rcx, [raw_labels]
        mov     [r8+RL.next], rcx
        mov     [raw_labels], r8
        call    new_label
        mov     [r8+RL.label], rax
        ret
.f:     mov     rax, [rax+RL.label]
        ret

%macro RAWOP 4                  ; name, class, two values
  %strlen %%n %1
        db      %1
        times 8-%%n db 0
        dd      %2, %3, %4, 0
%endmacro
%define RC_ALU   0              ; opcode of op reg, r/m; field of op r/m, imm
%define RC_MOV   1
%define RC_SHIFT 2              ; field
%define RC_CRC   3
%define RC_JUMP  4              ; condition, or -1
        align   8
raw_ops:
        RAWOP "mov", RC_MOV, 0x8b, 0
        RAWOP "add", RC_ALU, 0x03, 0
        RAWOP "sub", RC_ALU, 0x2b, 5
        RAWOP "and", RC_ALU, 0x23, 4
        RAWOP "or",  RC_ALU, 0x0b, 1
        RAWOP "xor", RC_ALU, 0x33, 6
        RAWOP "cmp", RC_ALU, 0x3b, 7
        RAWOP "shl", RC_SHIFT, 0, 4
        RAWOP "shr", RC_SHIFT, 0, 5
        RAWOP "crc32", RC_CRC, 0, 0
        RAWOP "jmp", RC_JUMP, -1, 0
        RAWOP "je",  RC_JUMP, CC_E, 0
        RAWOP "jne", RC_JUMP, CC_NE, 0
        RAWOP "jb",  RC_JUMP, CC_C, 0
        RAWOP "jae", RC_JUMP, CC_AE, 0
        dq      0

; raw_instruction: rbx = function, r14 = token of the instruction; moves r14 after it
raw_instruction:
        push    rbp
        push    r12
        push    r13
        mov     ecx, [r14+T.len]
        cmp     ecx, 8
        ja      raw_bad
        mov     esi, [r14+T.pos]
        add     rsi, [src]
        xor     eax, eax
.pack:  shl     rax, 8
        mov     al, [rsi+rcx-1]
        dec     ecx
        jnz     .pack
        lea     rbp, [raw_ops]
.find:  cmp     qword [rbp], 0
        je      raw_bad
        cmp     [rbp], rax
        je      .found
        add     rbp, 24
        jmp     .find
.found: mov     eax, [rbp+8]
        cmp     eax, RC_JUMP
        je      .jump
        cmp     eax, RC_CRC
        jne     .dst
        test    qword [rbx+F.usesdecl], FX_SSE42
        jnz     .dst
        mov     r15, r14
        mov     edi, 601
        jmp     fail_token
.dst:   add     r14, T_size
        call    .register
        mov     r12d, eax               ; destination
        cmp     dword [r14], P_comma
        jne     raw_bad
        add     r14, T_size
        cmp     dword [r14], K_INT
        je      .imm
        call    .register
        mov     r13d, eax               ; source
        mov     eax, [rbp+8]
        cmp     eax, RC_SHIFT
        je      .prev
        cmp     eax, RC_CRC
        je      .crc
        mov     eax, r12d
        xor     eax, r13d
        shr     eax, 8                  ; both of the same size
        jnz     .prev
        movzx   eax, r13b
        OPND_REG eax
        mov     edi, [rbp+12]
        call    .flags                  ; edx = flags, byte form in edi
        movzx   esi, r12b
        call    enc
        jmp     .r
.crc:   mov     eax, r12d
        shr     eax, 8
        cmp     eax, 1
        je      .prev
        mov     ecx, r13d
        shr     ecx, 8
        mov     edi, 0x0f38f0
        cmp     ecx, 1
        je      .crcgo
        cmp     ecx, eax
        jne     .prev
        inc     edi
.crcgo: mov     edx, X_F2
        cmp     eax, 8
        jne     .crc32
        or      edx, X_W
.crc32: movzx   eax, r13b
        OPND_REG eax
        movzx   esi, r12b
        call    enc
        jmp     .r

.imm:   cmp     dword [r14+T.flag], 0
        jne     raw_bad
        mov     r13, [r14+T.val]
        movzx   eax, r12b
        OPND_REG eax
        mov     eax, [rbp+8]
        cmp     eax, RC_CRC
        je      raw_bad
        cmp     eax, RC_SHIFT
        je      .shift
        ; the value must mean the same as it reads: no sign extension
        mov     ecx, r12d
        shr     ecx, 8
        mov     eax, 0xff
        cmp     ecx, 1
        je      .range
        mov     eax, 0xffffffff
        cmp     ecx, 4
        je      .range
        mov     eax, 0x7fffffff
.range: cmp     r13, rax
        ja      raw_bad
        mov     edi, 0x81
        cmp     dword [rbp+8], RC_MOV
        jne     .iop
        mov     edi, 0xc7
.iop:   call    .flags
        mov     esi, [rbp+16]
        call    enc
        mov     [r15], r13d
        mov     ecx, r12d
        shr     ecx, 8
        cmp     ecx, 1
        je      .i1
        add     r15, 3
.i1:    inc     r15
        jmp     .rimm
.shift: mov     ecx, r12d
        shr     ecx, 8
        shl     ecx, 3
        cmp     r13, rcx
        jae     raw_bad
        mov     edi, 0xc1
        call    .flags
        mov     esi, [rbp+16]
        call    enc
        mov     [r15], r13b
        inc     r15
.rimm:  add     r14, T_size
.r:     pop     r13
        pop     r12
        pop     rbp
        ret
.prev:  sub     r14, T_size
        jmp     raw_bad

.jump:  add     r14, T_size
        cmp     dword [r14], K_IDENT
        jne     raw_bad
        mov     rdi, [r14+T.val]
        call    raw_label
        mov     edi, eax
        add     r14, T_size
        mov     esi, [rbp+12]
        cmp     esi, -1
        je      .always
        call    jump_if
        jmp     .r
.always:
        call    jump
        jmp     .r

.register:                              ; register at r14, which moves on
        xchg    r14, r15
        call    register_at
        xchg    r14, r15
        test    eax, eax
        js      raw_bad
        add     r14, T_size
        ret
.flags: ; edi = opcode, r12d = register: edx = flags and the byte form of the opcode
        mov     ecx, r12d
        shr     ecx, 8
        mov     edx, X_W
        cmp     ecx, 8
        je      .fr
        xor     edx, edx
        cmp     ecx, 4
        je      .fr
        mov     edx, X_B
        dec     edi
.fr:    ret
