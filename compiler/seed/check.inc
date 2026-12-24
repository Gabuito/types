; Type checker. Resolves names, gives every expression a type and collects, for each
; function, the calls from which its errors and effects are deduced.
; rbx = node in most routines.

; NUMERIC reg, label: jump if the type is not a number
%macro NOTNUM 2
        lea     ecx, [%1-1]
        cmp     ecx, TY_F64-1
        ja      %2
%endmacro
%macro NOTINT 2
        lea     ecx, [%1-1]
        cmp     ecx, TY_USIZE-1
        ja      %2
%endmacro
%macro NOTUNSIGNED 2
        lea     ecx, [%1-TY_U8]
        cmp     ecx, TY_USIZE-TY_U8
        ja      %2
%endmacro

check_program:
        push    rbx
        push    r12
        mov     rbx, [constants]
.const: test    rbx, rbx
        jz      .funcs
        mov     rdi, [rbx+S.node]
        mov     esi, [rbx+S.type]
        cmp     esi, TY_OWN
        jae     .badconst
        call    check_as
        mov     rbx, [rbx+S.all]
        jmp     .const
.badconst:
        xor     edx, edx
        jmp     mismatch

.funcs: mov     rbx, [functions]
.sig:   test    rbx, rbx
        jz      .main
        call    check_signature
        mov     rbx, [rbx+F.next]
        jmp     .sig

.main:  mov     rax, W_main
        shl     rax, 5
        add     rax, [names]
        mov     rax, [rax+NM.sym]
        mov     edi, 307
        mov     esi, 1
        mov     edx, 1
        lea     rcx, [w_main_missing]
        mov     r8d, w_main_missing_len
        test    rax, rax
        jz      fail_at
        cmp     dword [rax+S.kind], SY_FUNC
        jne     fail_at
        mov     rbx, [rax+S.node]
        mov     [main_fn], rbx
        cmp     dword [rbx+F.export], 0
        je      .badmain
        cmp     dword [rbx+F.raw], 0
        jne     .badmain
        cmp     dword [rbx+F.nparam], 0
        jne     .badmain
        cmp     dword [rbx+F.hasthrows], 0
        jne     .badmain
        cmp     dword [rbx+F.ret], TY_VOID
        je      .bodies
        cmp     dword [rbx+F.ret], TY_EXIT
        je      .bodies
.badmain:
        mov     edi, 307
        jmp     fail_function

.bodies:
        mov     rbx, [functions]
.body:  test    rbx, rbx
        jz      .deduce
        cmp     dword [rbx+F.raw], 0
        jne     .bnext
        call    check_function
.bnext: mov     rbx, [rbx+F.next]
        jmp     .body

        ; errors and effects rise from callee to caller until nothing changes
.deduce:
        xor     r12d, r12d
        mov     rbx, [functions]
.df:    test    rbx, rbx
        jz      .dend
        mov     rcx, [rbx+F.calls]
.dc:    test    rcx, rcx
        jz      .dnext
        mov     rdx, [rcx+C.func]
        cmp     dword [rbx+F.hasuses], 0
        jne     .dt
        mov     rax, [rdx+F.uses]
        or      rax, [rbx+F.uses]
        cmp     rax, [rbx+F.uses]
        je      .dt
        mov     [rbx+F.uses], rax
        inc     r12d
.dt:    cmp     qword [rcx+C.caught], 0
        jne     .dl
        cmp     dword [rbx+F.hasthrows], 0
        jne     .dl
        mov     rax, [rdx+F.throws]
        or      rax, [rbx+F.throws]
        cmp     rax, [rbx+F.throws]
        je      .dl
        mov     [rbx+F.throws], rax
        inc     r12d
.dl:    mov     rcx, [rcx+C.next]
        jmp     .dc
.dnext: mov     rbx, [rbx+F.next]
        jmp     .df
.dend:  test    r12d, r12d
        jnz     .deduce
        pop     r12
        pop     rbx
        ret

w_main_missing: db "main"
w_main_missing_len equ $-w_main_missing

fail_function:                          ; edi = code, rbx = function
        mov     esi, [rbx+F.line]
        mov     edx, [rbx+F.col]
        mov     rax, [rbx+F.name]
        jmp     fail_name

; check_signature: rbx = function. A declared throws or uses is its contract: callers see
; what is declared, and the body may do less.
check_signature:
        push    r12
        mov     r12, [rbx+F.throwdecl]
        mov     qword [rbx+F.throwdecl], 0
.tl:    test    r12, r12
        jz      .uses
        mov     rdi, r12
        call    error_of
        bts     [rbx+F.throwdecl], rax
        mov     r12, [r12+N.next]
        jmp     .tl
.uses:  mov     rax, [rbx+F.throwdecl]
        mov     [rbx+F.throws], rax
        mov     rax, [rbx+F.usesdecl]
        mov     [rbx+F.uses], rax
        pop     r12
        ret

; error_of: rdi = node with an error's name in val. Returns rax = error number.
error_of:
        mov     rcx, [rdi+N.val]
        mov     eax, ERR_MEMORY
        cmp     rcx, W_OutOfMemory
        je      .r
        mov     eax, ERR_READ
        cmp     rcx, W_ReadFailed
        je      .r
        shl     rcx, 5
        add     rcx, [names]
        mov     rcx, [rcx+NM.sym]
        test    rcx, rcx
        jz      .no
        cmp     dword [rcx+S.kind], SY_ERROR
        jne     .no
        mov     eax, [rcx+S.err]
.r:     ret
.no:    FAIL    201, rdi

; check_function: rbx = function
check_function:
        mov     [cur_fn], rbx
        mov     rax, [rbx+F.scope]
        mov     [scope], rax
        mov     qword [scope_mark], 0
        mov     rax, [rbx+F.params]
        mov     [rbx+F.syms], rax
        mov     qword [weight], 1
        mov     dword [in_try], 0
        mov     dword [in_loop], 0
        mov     dword [in_switch], 0
        ; the body shares the scope of the parameters
        push    rbx
        mov     rbx, [rbx+F.body]
        mov     rbx, [rbx+N.a]
        call    check_list
        pop     rbx
        ret

; find_local: rax = name. Returns rcx = symbol or 0. Keeps the other registers.
find_local:
        mov     rcx, [scope]
.l:     test    rcx, rcx
        jz      .r
        cmp     [rcx+S.name], rax
        je      .r
        mov     rcx, [rcx+S.prev]
        jmp     .l
.r:     ret

; find: rax = name. Returns rcx = local or global symbol, or 0.
find:   call    find_local
        test    rcx, rcx
        jnz     .r
        mov     rcx, rax
        shl     rcx, 5
        add     rcx, [names]
        mov     rcx, [rcx+NM.sym]
.r:     ret

; ---------------------------------------------------------------- statements

check_block:                            ; rdi = S_BLOCK
        push    rbx
        push    qword [scope]
        push    qword [scope_mark]
        mov     rax, [scope]
        mov     [scope_mark], rax
        mov     rbx, [rdi+N.a]
        call    check_list
        pop     qword [scope_mark]
        pop     qword [scope]
        pop     rbx
        ret

check_list:                             ; rbx = first statement
        test    rbx, rbx
        jz      .r
        push    rbx
        call    check_statement
        pop     rbx
        mov     rbx, [rbx+N.next]
        jmp     check_list
.r:     ret

check_statement:                        ; rbx = statement
        mov     eax, [rbx+N.kind]
        cmp     eax, S_ASSIGN
        je      check_assign
        cmp     eax, S_EXPR
        je      .expr
        cmp     eax, S_DECL
        je      check_decl
        cmp     eax, S_IF
        je      .if
        cmp     eax, S_LOOP
        je      .loop
        cmp     eax, S_RETURN
        je      check_return
        cmp     eax, S_THROW
        je      .throw
        cmp     eax, S_TRY
        je      check_try
        cmp     eax, S_BREAK
        je      .break
        cmp     eax, S_CONTINUE
        je      .continue
        mov     rdi, rbx
        jmp     check_block

.expr:  mov     rdi, [rbx+N.a]
        xor     esi, esi
        call    check_expr
        cmp     eax, TY_OWN             ; an own result cannot be ignored
        jb      .ret
        xor     esi, esi
        mov     edx, eax
        mov     rdi, [rbx+N.a]
        jmp     mismatch
.ret:   ret

.if:    mov     rdi, [rbx+N.a]
        mov     esi, TY_BOOL
        call    check_as
        mov     rdi, [rbx+N.b]
        call    check_block
        mov     rdi, [rbx+N.c]
        test    rdi, rdi
        jz      .ret
        cmp     dword [rdi+N.kind], S_BLOCK
        je      check_block
        mov     rbx, rdi
        jmp     check_statement         ; else if

.loop:  push    qword [scope]
        push    qword [scope_mark]
        push    qword [weight]
        mov     rax, [scope]
        mov     [scope_mark], rax
        push    rbx
        mov     rbx, [rbx+N.a]
        test    rbx, rbx
        jz      .l1
        call    check_statement
.l1:    mov     rbx, [rsp]
        mov     rax, [weight]
        lea     rcx, [rax*8]
        cmp     rcx, 1 << 24
        cmovbe  rax, rcx
        mov     [weight], rax
        inc     dword [in_loop]
        mov     rdi, [rbx+N.b]
        test    rdi, rdi
        jz      .l2
        mov     esi, TY_BOOL
        call    check_as
.l2:    push    qword [in_switch]
        mov     dword [in_switch], 0
        mov     rdi, [rbx+N.d]
        call    check_block
        pop     qword [in_switch]
        mov     rbx, [rbx+N.c]
        test    rbx, rbx
        jz      .l3
        call    check_statement
.l3:    pop     rbx
        dec     dword [in_loop]
        pop     qword [weight]
        pop     qword [scope_mark]
        pop     qword [scope]
        ret

.break: cmp     dword [in_switch], 0
        jne     .ret
.continue:
        cmp     dword [in_loop], 0
        jne     .ret
        FAIL    308, rbx

.throw: mov     rdi, rbx
        call    error_of
        mov     [rbx+N.d], rax
        cmp     dword [in_try], 0
        jne     .ret
        mov     rcx, [cur_fn]
        cmp     dword [rcx+F.hasthrows], 0
        jne     .ret
        bts     [rcx+F.throws], rax
        ret

check_decl:
        push    r12
        mov     r12, [rbx+N.c]
        cmp     r12, -1
        jne     .typed
        mov     rdi, [rbx+N.a]
        xor     esi, esi
        call    check_expr
        mov     r12d, eax
        test    eax, eax
        jz      .mism
        cmp     eax, TY_EXIT
        je      .mism
        cmp     eax, TY_REF
        jae     .ref
        cmp     eax, TY_OWN
        jb      .declare
        jmp     .own
.typed: cmp     r12d, TY_REF
        jae     .badtype
        cmp     r12d, TY_OWN
        jae     .town
        mov     rdi, [rbx+N.a]
        mov     esi, r12d
        call    check_as
        jmp     .declare
.town:  mov     rdi, [rbx+N.a]
        xor     esi, esi
        call    check_expr
        cmp     eax, r12d
        jne     .mism
.own:   ; the initial value must be a call: copying the variable would make two owners
        mov     rdi, [rbx+N.a]
        cmp     dword [rdi+N.kind], E_NAME
        je      .mism
        cmp     dword [rbx+N.flag], 0   ; let
        je      .badlet
.declare:
        mov     rax, [rbx+N.val]
        mov     rcx, [scope]
.dup:   cmp     rcx, [scope_mark]
        je      .fresh
        cmp     [rcx+S.name], rax
        je      .twice
        mov     rcx, [rcx+S.prev]
        jmp     .dup
.fresh: mov     edi, S_size
        call    arena
        mov     rcx, [rbx+N.val]
        mov     [rax+S.name], rcx
        mov     [rax+S.type], r12d
        mov     ecx, [rbx+N.flag]
        mov     [rax+S.const], ecx
        mov     dword [rax+S.reg], -1
        mov     rcx, [weight]
        mov     [rax+S.weight], rcx
        mov     rcx, [scope]
        mov     [rax+S.prev], rcx
        mov     [scope], rax
        mov     rdx, [cur_fn]
        mov     rcx, [rdx+F.syms]
        mov     [rax+S.all], rcx
        mov     [rdx+F.syms], rax
        mov     [rbx+N.d], rax
        pop     r12
        ret
.twice: FAIL    202, rbx
.mism:  mov     rdi, [rbx+N.a]
        mov     edx, eax
        mov     esi, r12d
        cmp     esi, edx
        jne     mismatch
        xor     esi, esi
        jmp     mismatch
.ref:   FAIL    416, [rbx+N.a]
.badlet:
        mov     esi, [rbx+N.line]
        mov     edx, [rbx+N.col]
        jmp     .bad
.badtype:
        mov     esi, [rbx+N.op]
        mov     edx, [rbx+N.type]
.bad:   mov     edi, 302
        mov     rax, [rbx+N.val]
        jmp     fail_name

check_return:
        mov     rax, [cur_fn]
        mov     esi, [rax+F.ret]
        mov     rdi, [rbx+N.a]
        test    rdi, rdi
        jnz     .value
        test    esi, esi
        jnz     .none
        ret
.none:  mov     rdi, rbx
        xor     edx, edx
        jmp     mismatch
.value: test    esi, esi
        jz      .void
        cmp     esi, TY_EXIT
        je      .exit
        cmp     esi, TY_OWN
        jb      check_as
        push    rsi
        xor     esi, esi
        call    check_expr
        pop     rsi
        cmp     eax, esi
        je      .r
        mov     rdi, [rbx+N.a]
        mov     edx, eax
        cmp     eax, TY_REF
        jb      mismatch
        FAIL    416, rdi
.r:     ret
.void:  call    first_token
        FAIL    302, rdi
.exit:  mov     edx, TY_VOID
        cmp     dword [rdi+N.kind], E_INT
        jne     mismatch
        cmp     dword [rdi+N.flag], 0
        jne     mismatch
        mov     rcx, [rdi+N.val]
        cmp     rcx, 127
        ja      mismatch
        bt      [rax+F.exits], rcx
        jnc     mismatch
        mov     dword [rdi+N.type], TY_I32
        ret

check_try:
        push    r12
        push    r13
        inc     dword [in_try]
        mov     rdi, [rbx+N.a]
        call    check_block
        dec     dword [in_try]
        inc     dword [in_switch]
        mov     r12, [rbx+N.b]
.case:  test    r12, r12
        jz      .r
        mov     r13, [r12+N.a]
.label: test    r13, r13
        jz      .body
        ; the text of the label is the name of an error
        mov     rdi, [r13+N.val]
        mov     rsi, [rdi+OBJ_LEN]
        add     rdi, OBJ_DATA
        test    rsi, rsi
        jz      .bad
        call    intern
        mov     [r13+N.val], rax
        mov     ecx, ERR_MEMORY
        cmp     eax, W_OutOfMemory
        je      .known
        mov     ecx, ERR_READ
        cmp     eax, W_ReadFailed
        je      .known
        shl     rax, 5
        add     rax, [names]
        mov     rax, [rax+NM.sym]
        test    rax, rax
        jz      .bad
        cmp     dword [rax+S.kind], SY_ERROR
        jne     .bad
        mov     ecx, [rax+S.err]
.known: mov     [r13+N.d], rcx
        mov     r13, [r13+N.next]
        jmp     .label
.bad:   mov     edi, 505
        mov     esi, [r13+N.line]
        mov     edx, [r13+N.col]
        xor     r8d, r8d
        jmp     fail_at
.body:  mov     rdi, [r12+N.b]
        call    check_block
        mov     r12, [r12+N.next]
        jmp     .case
.r:     dec     dword [in_switch]
        pop     r13
        pop     r12
        ret

check_assign:
        push    r12
        mov     r12, [rbx+N.a]
        cmp     dword [r12+N.kind], E_INDEX
        je      .index
        mov     rax, [r12+N.val]
        call    find
        test    rcx, rcx
        jz      .unknown
        cmp     dword [rcx+S.kind], SY_CONST
        je      .const
        cmp     dword [rcx+S.kind], SY_LOCAL
        jne     .notvar
        cmp     dword [rcx+S.const], 0
        jne     .const
        mov     [r12+N.d], rcx
        mov     rax, [weight]
        cmp     dword [rbx+N.op], -1
        je      .w
        add     rax, rax
.w:     add     [rcx+S.weight], rax
        mov     esi, [rcx+S.type]
        mov     [r12+N.type], esi
        jmp     .value
.index: mov     rdi, r12
        xor     esi, esi
        call    check_expr
        mov     rcx, [r12+N.a]
        mov     ecx, [rcx+N.type]
        and     ecx, TY_MODE            ; strings and ref readonly cannot be written
        cmp     ecx, TY_OWN
        je      .writable
        cmp     ecx, TY_REF
        jne     .ro
.writable:
        mov     esi, eax
.value: cmp     dword [rbx+N.op], -1
        je      .plain
        ; compound: the operator must exist for the type
        mov     edx, [rbx+N.op]
        mov     eax, esi
        call    operator_ok
        jc      .noop
        mov     r12d, esi
        mov     rdi, [rbx+N.b]
        call    untyped
        je      .plain
        mov     rdi, [rbx+N.b]
        xor     esi, esi
        call    check_expr
        cmp     eax, r12d
        jne     pair_mismatch
        pop     r12
        ret
.plain: mov     rdi, [rbx+N.b]
        pop     r12
        jmp     check_as
.unknown: FAIL  201, r12
.const: FAIL    203, r12
.ro:    FAIL    203, [r12+N.a]
.notvar: FAIL   302, r12
.noop:  mov     rdi, rbx
        jmp     bad_operand

; operator_ok: eax = operand type, edx = arithmetic operator. Carry set if not accepted.
operator_ok:
        cmp     eax, TY_F64
        je      .f
        NOTINT  eax, .no
        clc
        ret
.f:     cmp     edx, OP_MOD
        jae     .no
        clc
        ret
.no:    stc
        ret

; ---------------------------------------------------------------- expressions

; check_as: rdi = expression, esi = type it must have. Returns eax = type.
check_as:
        push    rdi
        push    rsi
        call    check_expr
        pop     rsi
        pop     rdi
        cmp     eax, esi
        jne     .bad
        ret
.bad:   mov     edx, eax
        ; falls into mismatch

; mismatch: rdi = expression, esi = expected type or 0, edx = found type
mismatch:
        mov     r12d, esi
        mov     r13d, edx
        call    first_token
        mov     r14d, [rdi+N.line]
        mov     r15d, [rdi+N.col]
        lea     rdi, [msgbuf]
        test    r12d, r12d
        jz      .found
        lea     rsi, [w_expected]
        call    put_z
        mov     eax, r12d
        call    put_type
        mov     al, ','
        stosb
        mov     al, ' '
        stosb
.found: lea     rsi, [w_found]
        call    put_z
        mov     eax, r13d
        call    put_type
        lea     rcx, [msgbuf]
        mov     r8, rdi
        sub     r8, rcx
        mov     edi, 302
        mov     esi, r14d
        mov     edx, r15d
        jmp     fail_at
w_expected: db "expected ", 0
w_found:    db "found ", 0

; bad_operand: rdi = operation, eax = type of its operand
bad_operand:
        mov     r14d, [rdi+N.line]
        mov     r15d, [rdi+N.col]
        mov     r13d, eax
        lea     rdi, [msgbuf]
        lea     rsi, [w_operand]
        call    put_z
        jmp     mismatch.found
w_operand: db "operator not defined, ", 0

; first_token: rdi = expression. Returns rdi = node where its text begins.
first_token:
        mov     eax, [rdi+N.kind]
        cmp     eax, E_BIN
        je      .left
        cmp     eax, E_AND
        je      .left
        cmp     eax, E_OR
        je      .left
        cmp     eax, E_COND
        je      .left
        cmp     eax, E_INDEX
        je      .left
        cmp     eax, E_LEN
        je      .left
        ret
.left:  mov     rdi, [rdi+N.a]
        jmp     first_token

; put_type: append the name of type eax at rdi
put_type:
        push    rbx
        mov     ebx, eax
        lea     rsi, [type_names]
        cmp     eax, TY_OWN
        jb      .elem
        lea     rsi, [w_own]
        and     eax, TY_MODE
        cmp     eax, TY_OWN
        je      .mode
        lea     rsi, [w_ref]
        cmp     eax, TY_REF
        je      .mode
        lea     rsi, [w_ro]
.mode:  call    put_z
        lea     rsi, [type_names]
        mov     eax, ebx
        and     eax, TY_ELEM
.elem:  test    eax, eax
        jz      .put
.skip:  cmp     byte [rsi], 0
        lea     rsi, [rsi+1]
        jne     .skip
        dec     eax
        jnz     .skip
.put:   call    put_z
        cmp     ebx, TY_OWN
        jb      .r
        mov     ax, '[]'
        stosw
.r:     pop     rbx
        ret
put_z:  mov     al, [rsi]
        test    al, al
        jz      .r
        stosb
        inc     rsi
        jmp     put_z
.r:     ret
w_own:  db "own ", 0
w_ref:  db "ref ", 0
w_ro:   db "ref readonly ", 0
type_names:
        db "void", 0, "i8", 0, "i16", 0, "i32", 0, "i64", 0, "u8", 0, "u16", 0, "u32", 0
        db "u64", 0, "usize", 0, "f64", 0, "boolean", 0, "string", 0, "exit code", 0

; untyped: rdi = expression. Zero flag set if its type depends on the context, that is, if
; it is made only of number literals. Changes rax and rdi.
untyped:
        mov     eax, [rdi+N.kind]
        cmp     eax, E_FLOAT
        jbe     .yes
        cmp     eax, E_UN
        je      .un
        cmp     eax, E_BIN
        je      .bin
        cmp     eax, E_COND
        je      .cond
        ret                             ; not equal
.yes:   cmp     eax, eax
        ret
.un:    cmp     dword [rdi+N.op], OP_NOT
        je      .no
        mov     rdi, [rdi+N.a]
        jmp     untyped
.bin:   mov     eax, [rdi+N.op]
        cmp     eax, OP_EQ
        jae     .no
        push    rdi
        mov     rdi, [rdi+N.a]
        call    untyped
        pop     rdi
        jne     .no
        mov     rdi, [rdi+N.b]
        jmp     untyped
.cond:  push    rdi
        mov     rdi, [rdi+N.b]
        call    untyped
        pop     rdi
        jne     .no
        mov     rdi, [rdi+N.c]
        jmp     untyped
.no:    or      eax, 1                  ; clears the zero flag
        ret

; check_pair: rbx = operation, rdi and rsi = operands, edx = expected type.
; A literal takes the type of the other side. Returns eax = common type.
check_pair:
        push    r12
        push    r13
        push    r14
        mov     r12, rdi
        mov     r13, rsi
        mov     r14d, edx
        call    untyped
        jne     .typed
        mov     rdi, r13
        call    untyped
        je      .both
        mov     rdi, r13                ; literal on the left
        xor     esi, esi
        call    check_expr
        NOTNUM  eax, .operand
        mov     rdi, r12
        jmp     .lit
.typed: mov     rdi, r12
        xor     esi, esi
        call    check_expr
        mov     r14d, eax
        mov     rdi, r13
        call    untyped
        je      .right
        mov     rdi, r13
        xor     esi, esi
        call    check_expr
        cmp     eax, r14d
        je      .r
        mov     r12d, r14d
        jmp     pair_mismatch
.right: mov     eax, r14d
        NOTNUM  eax, .operand
        mov     rdi, r13
.lit:   mov     esi, eax
        call    check_as
.r:     pop     r14
        pop     r13
        pop     r12
        ret
.both:  mov     rdi, r12
        mov     esi, r14d
        call    check_expr
        mov     rdi, r13
        jmp     .lit
.operand:
        mov     rdi, rbx
        jmp     bad_operand

; pair_mismatch: rbx = operation, r12d and eax = types of its sides, reported at the operator
pair_mismatch:
        mov     r13d, eax
        mov     r14d, [rbx+N.line]
        mov     r15d, [rbx+N.col]
        lea     rdi, [msgbuf]
        mov     eax, r12d
        call    put_type
        lea     rsi, [w_and]
        call    put_z
        mov     eax, r13d
        call    put_type
        lea     rcx, [msgbuf]
        mov     r8, rdi
        sub     r8, rcx
        mov     edi, 302
        mov     esi, r14d
        mov     edx, r15d
        jmp     fail_at
w_and:  db " and ", 0

; check_expr: rdi = expression, esi = type for literals or 0. Returns eax = type.
check_expr:
        push    rbx
        push    r12
        mov     rbx, rdi
        mov     r12d, esi
        mov     eax, [rbx+N.kind]
        lea     rcx, [.table]
        movsxd  rax, dword [rcx+rax*4-4]
        add     rax, rcx
        call    rax
        mov     [rbx+N.type], eax
        pop     r12
        pop     rbx
        ret
        align   4
.table: dd      ck_int-.table, ck_float-.table, ck_bool-.table, ck_string-.table
        dd      ck_name-.table, ck_bin-.table, ck_un-.table, ck_logic-.table
        dd      ck_logic-.table, ck_cond-.table, ck_try-.table, ck_index-.table
        dd      ck_len-.table, ck_call-.table

; largest magnitude of each integer type, positive
        align   8
int_max: dq     0, 0x7f, 0x7fff, 0x7fffffff, 0x7fffffffffffffff
        dq      0xff, 0xffff, 0xffffffff, -1, -1

ck_int: mov     ecx, [rbx+N.flag]
        test    r12d, r12d
        jz      .none
        cmp     r12d, TY_F64
        je      .f64
        NOTINT  r12d, .bad
        mov     ecx, [rbx+N.flag]
        test    ecx, 2
        jnz     .range
        mov     rax, [rbx+N.val]
        lea     rdx, [int_max]
        mov     rdx, [rdx+r12*8]
        and     ecx, 1
        jz      .cmp
        cmp     r12d, TY_U8
        jb      .neg
        test    rax, rax                ; -0 is the only negative literal of these types
        jnz     .range
        jmp     .cmp
.neg:   inc     rdx
.cmp:   cmp     rax, rdx
        ja      .range
        test    ecx, ecx
        jz      .set
        neg     rax
.set:   mov     [rbx+N.val], rax
        mov     eax, r12d
        ret
.f64:   mov     rax, [rbx+N.d]
        mov     [rbx+N.val], rax
        mov     dword [rbx+N.kind], E_FLOAT
        jmp     ck_finite
.none:  test    ecx, 2
        jnz     .range
.notype:
        FAIL    304, rbx
.range: FAIL    303, rbx
.bad:   mov     rdi, rbx
        mov     esi, r12d
        xor     edx, edx
        jmp     bad_literal

ck_float:
        test    r12d, r12d
        jz      ck_int.notype
        cmp     r12d, TY_F64
        jne     ck_int.bad
        mov     rax, [rbx+N.val]
ck_finite:
        add     rax, rax
        mov     rcx, 0xffe0000000000000 ; infinity
        cmp     rax, rcx
        jae     ck_int.range
        mov     eax, TY_F64
        ret

bad_literal:                            ; rdi = literal, esi = expected type
        mov     r12d, esi
        mov     r14d, [rdi+N.line]
        mov     r15d, [rdi+N.col]
        lea     rdi, [msgbuf]
        lea     rsi, [w_expected]
        call    put_z
        mov     eax, r12d
        call    put_type
        lea     rsi, [w_number]
        call    put_z
        lea     rcx, [msgbuf]
        mov     r8, rdi
        sub     r8, rcx
        mov     edi, 302
        mov     esi, r14d
        mov     edx, r15d
        jmp     fail_at
w_number: db ", found a number", 0

ck_bool:
        mov     eax, TY_BOOL
        ret
ck_string:
        mov     eax, TY_STRING
        ret

ck_name:
        mov     rax, [rbx+N.val]
        call    find
        test    rcx, rcx
        jz      .unknown
        mov     [rbx+N.d], rcx
        cmp     dword [rcx+S.kind], SY_LOCAL
        jne     .const
        mov     rax, [weight]
        add     [rcx+S.weight], rax
        mov     eax, [rcx+S.type]
        ret
.const: cmp     dword [rcx+S.kind], SY_CONST
        jne     .notvalue
        mov     rdx, [rcx+S.node]       ; a constant is replaced by its literal
        mov     eax, [rdx+N.kind]
        mov     [rbx+N.kind], eax
        mov     rax, [rdx+N.val]
        mov     [rbx+N.val], rax
        mov     eax, [rcx+S.type]
        ret
.unknown:
        cmp     eax, W_main             ; predefined functions are not values either
        jb      .notvalue
        FAIL    201, rbx
.notvalue:
        FAIL    302, rbx

ck_un:  mov     rdi, [rbx+N.a]
        mov     eax, [rbx+N.op]
        cmp     eax, OP_NOT
        je      .not
        mov     esi, r12d
        call    check_expr
        cmp     dword [rbx+N.op], OP_INV
        je      .inv
        cmp     eax, TY_F64
        je      .r
        lea     ecx, [rax-1]
        cmp     ecx, TY_I64-1
        ja      .bad
.r:     ret
.inv:   NOTINT  eax, .bad
        ret
.not:   mov     esi, TY_BOOL
        jmp     check_as
.bad:   mov     rdi, rbx
        jmp     bad_operand

ck_logic:
        mov     rdi, [rbx+N.a]
        mov     esi, TY_BOOL
        call    check_as
        mov     rdi, [rbx+N.b]
        mov     esi, TY_BOOL
        jmp     check_as

ck_bin: mov     rdi, [rbx+N.a]
        mov     rsi, [rbx+N.b]
        mov     edx, r12d
        mov     ecx, [rbx+N.op]
        cmp     ecx, OP_EQ
        jb      .arith
        xor     edx, edx                ; a comparison gives no type to its literals
        call    check_pair
        cmp     eax, TY_BOOL
        je      .bool
        NOTNUM  eax, .bad
.cmp:   mov     eax, TY_BOOL
        ret
.bool:  cmp     dword [rbx+N.op], OP_NE
        jbe     .cmp
.bad:   mov     rdi, rbx
        jmp     bad_operand
.arith: call    check_pair
        mov     edx, [rbx+N.op]
        call    operator_ok
        jc      .bad
        ret

ck_cond:
        mov     rdi, [rbx+N.a]
        mov     esi, TY_BOOL
        call    check_as
        mov     rdi, [rbx+N.b]
        mov     rsi, [rbx+N.c]
        mov     edx, r12d
        call    check_pair
        test    eax, eax
        jz      .bad
        cmp     eax, TY_EXIT
        jae     .bad                    ; arrays cannot be chosen this way
        ret
.bad:   mov     rdi, rbx
        jmp     bad_operand

ck_try: mov     rdi, [rbx+N.a]
        mov     esi, r12d
        jmp     check_expr

; check_base: the array or string before [ or .length. Returns eax = element type.
check_base:
        mov     rdi, [rbx+N.a]
        xor     esi, esi
        call    check_expr
        cmp     eax, TY_STRING
        je      .string
        cmp     eax, TY_OWN
        jb      .bad
        mov     rcx, [rbx+N.a]          ; a temporary own would never be released
        cmp     dword [rcx+N.kind], E_NAME
        jne     .bad
        mov     rcx, [weight]           ; bases are used twice: length and address
        mov     rdx, [rbx+N.a]
        mov     rdx, [rdx+N.d]
        add     [rdx+S.weight], rcx
        and     eax, TY_ELEM
        ret
.string:
        mov     eax, TY_U8
        ret
.bad:   mov     rdi, [rbx+N.a]
        xor     esi, esi
        mov     edx, eax
        jmp     mismatch

ck_index:
        call    check_base
        push    rax
        mov     rdi, [rbx+N.b]
        call    check_count
        pop     rax
        ret
ck_len: call    check_base
        mov     eax, TY_USIZE
        ret

; check_count: rdi = expression used as index or size: any unsigned type, usize for literals
check_count:
        push    rdi
        call    untyped
        mov     rdi, [rsp]
        mov     esi, TY_USIZE
        mov     eax, 0
        cmovne  esi, eax
        call    check_expr
        pop     rdi
        NOTUNSIGNED eax, .bad
        ret
.bad:   mov     edx, eax
        mov     esi, TY_USIZE
        jmp     mismatch

; ---------------------------------------------------------------- calls

; one_arg: rbx = call with exactly one argument. Returns rdi = argument.
one_arg:
        mov     rdi, [rbx+N.a]
        test    rdi, rdi
        jz      bad_count
        cmp     qword [rdi+N.next], 0
        jne     bad_count
        mov     rdi, [rdi+N.a]
        ret
bad_count:
        FAIL    305, rbx

; direct_throw: the current function calls something that throws error eax
direct_throw:
        cmp     dword [in_try], 0
        jne     .r
        mov     rcx, [cur_fn]
        cmp     dword [rcx+F.hasthrows], 0
        jne     .r
        bts     [rcx+F.throws], rax
.r:     ret
direct_use:                             ; rax = effect mask
        mov     rcx, [cur_fn]
        cmp     dword [rcx+F.hasuses], 0
        jne     .r
        or      [rcx+F.uses], rax
.r:     ret

ck_call:
        mov     rax, [rbx+N.val]
        cmp     eax, W_number
        jbe     .convert
        cmp     eax, W_main
        jae     .user
        cmp     eax, W_alloc
        je      .alloc
        cmp     eax, W_wrap
        je      .wrap
        cmp     eax, W_free
        je      .free
        cmp     eax, W_readInput
        je      .readall
        cmp     eax, W_readInputPart
        je      .read
        cmp     eax, W_bitsOf
        je      .bits
        cmp     eax, W_OutOfMemory
        jae     ck_name.notvalue
        ; print, write
        mov     eax, FX_OUT
        call    direct_use
        call    one_arg
        xor     esi, esi
        call    check_expr
        cmp     eax, TY_BOOL
        je      .void
        cmp     eax, TY_STRING
        je      .void
        NOTINT  eax, .badarg
.void:  xor     eax, eax
        ret
.badarg:
        mov     edx, eax
        xor     esi, esi
.badarg2:
        mov     rdi, [rbx+N.a]
        mov     rdi, [rdi+N.a]
        jmp     mismatch

.convert:
        cmp     eax, W_number
        jne     .c1
        mov     eax, TY_F64
        mov     [rbx+N.val], rax
.c1:    cmp     eax, TY_BOOL
        jae     .notvalue
        call    one_arg
        push    rdi
        call    untyped
        pop     rdi
        mov     esi, 0
        cmove   esi, [rbx+N.val]
        call    check_expr
        NOTNUM  eax, .badarg
        mov     eax, [rbx+N.val]
        ret
.notvalue:
        FAIL    302, rbx

.alloc: mov     eax, ERR_MEMORY
        call    direct_throw
        call    one_arg
        call    check_count
        mov     eax, [rbx+N.c]
        or      eax, TY_OWN
        ret

.wrap:  mov     eax, [rbx+N.c]
        NOTINT  eax, .notvalue
        call    one_arg
        xor     esi, esi
        call    check_expr
        NOTINT  eax, .badarg
        mov     eax, [rbx+N.c]
        ret

.free:  call    one_arg
        push    rdi
        xor     esi, esi
        call    check_expr
        pop     rdi
        mov     ecx, eax
        and     ecx, TY_MODE
        cmp     ecx, TY_OWN
        je      .void
        jb      .badarg
        FAIL    416, rdi

.readall:
        call    long_error
        call    direct_throw
.read:  mov     eax, ERR_READ
        call    direct_throw
        mov     eax, FX_IN
        call    direct_use
        call    one_arg
        mov     esi, TY_REF | TY_U8
        call    check_arg
        mov     eax, TY_USIZE
        ret

.bits:  call    one_arg
        mov     esi, TY_F64
        call    check_as
        mov     eax, TY_U64
        ret

.user:  mov     rcx, rax
        shl     rcx, 5
        add     rcx, [names]
        mov     rcx, [rcx+NM.sym]
        test    rcx, rcx
        jz      .unknown
        push    rcx
        call    find_local              ; a variable can hide the function
        test    rcx, rcx
        pop     rcx
        jnz     .notvalue
        cmp     dword [rcx+S.kind], SY_FUNC
        jne     .notvalue
        push    r12
        push    r13
        push    r14
        mov     r12, [rcx+S.node]
        mov     [rbx+N.d], r12
        mov     edi, C_size
        call    arena
        mov     [rax+C.func], r12
        mov     ecx, [in_try]
        mov     [rax+C.caught], rcx
        mov     rdx, [cur_fn]
        mov     rcx, [rdx+F.calls]
        mov     [rax+C.next], rcx
        mov     [rdx+F.calls], rax
        mov     r13, [rbx+N.a]
        mov     r14, [r12+F.params]
        mov     r12d, [r12+F.nparam]
.arg:   test    r12d, r12d
        jz      .argend
        test    r13, r13
        jz      bad_count
        mov     rdi, [r13+N.a]
        mov     esi, [r14+S.type]
        call    check_arg
        mov     r13, [r13+N.next]
        mov     r14, [r14+S.all]
        dec     r12d
        jmp     .arg
.argend:
        test    r13, r13
        jnz     bad_count
        pop     r14
        pop     r13
        pop     r12
        mov     rax, [rbx+N.d]
        mov     eax, [rax+F.ret]
        ret
.unknown:
        FAIL    201, rbx

; check_arg: rdi = argument, esi = parameter type
check_arg:
        cmp     esi, TY_OWN
        jb      check_as
        push    rdi
        push    rsi
        xor     esi, esi
        call    check_expr
        pop     rsi
        pop     rdi
        mov     ecx, esi
        and     ecx, TY_MODE
        cmp     ecx, TY_OWN
        je      .own
        cmp     ecx, TY_RO
        jne     .ref
        cmp     eax, TY_STRING          ; a string is a readable array of bytes
        jne     .ref
        cmp     esi, TY_RO | TY_U8
        jne     .bad
        ret
.ref:   cmp     eax, TY_OWN
        jb      .bad
        cmp     dword [rdi+N.kind], E_NAME
        jne     .bad
        mov     edx, eax
        xor     edx, esi
        test    edx, TY_ELEM
        jnz     .bad
        cmp     ecx, TY_RO
        je      .r
        and     eax, TY_MODE            ; ref readonly cannot become ref
        cmp     eax, TY_RO
        lea     eax, [rsi]
        jne     .r
        mov     edx, esi
        or      edx, TY_RO
        jmp     mismatch
.r:     ret
.own:   cmp     eax, esi
        jne     .notown
        ret
.notown:
        cmp     eax, TY_REF
        jb      .bad
        FAIL    416, rdi
.bad:   mov     edx, eax
        jmp     mismatch
