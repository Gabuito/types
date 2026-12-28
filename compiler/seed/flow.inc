; Flow analysis: ownership of own variables, missing returns, try, catch, throws and uses.
; It walks each function in execution order. State of the current path:
;   fl_used   own variables already consumed, one bit each
;   fl_freed  those consumed by free, to tell the errors apart
;   fl_reach  1 if the path can be reached

struc J                         ; states that meet at one point
.any:   resq 1
.used:  resq 1                  ; consumed on some path
.freed: resq 1
.all:   resq 1                  ; consumed on every path
endstruc
struc B                         ; target of break
.j:     resb J_size
.prev:  resq 1
.hit:   resq 1
endstruc

; join_add: rdi = J. Adds the current path, if reachable.
join_add:
        cmp     qword [fl_reach], 0
        je      .r
        mov     rax, [fl_used]
        mov     rcx, [fl_freed]
        cmp     qword [rdi+J.any], 0
        jne     .more
        mov     qword [rdi+J.any], 1
        mov     [rdi+J.used], rax
        mov     [rdi+J.freed], rcx
        mov     [rdi+J.all], rax
        ret
.more:  or      [rdi+J.used], rax
        or      [rdi+J.freed], rcx
        and     [rdi+J.all], rax
.r:     ret

; join_end: rdi = J. The path continues with what was joined.
; Returns rax = variables consumed on some paths only, which must be released here.
join_end:
        mov     rax, [rdi+J.any]
        mov     [fl_reach], rax
        test    rax, rax
        jz      .r
        mov     rax, [rdi+J.freed]
        mov     [fl_freed], rax
        mov     rax, [rdi+J.used]
        mov     [fl_used], rax
        mov     rcx, [rdi+J.all]
        not     rcx
        and     rax, rcx
.r:     ret

flow_program:
        push    rbx
        mov     rbx, [functions]
.l:     test    rbx, rbx
        jz      .r
        cmp     dword [rbx+F.raw], 0
        jne     .n
        call    flow_function
.n:     mov     rbx, [rbx+F.next]
        jmp     .l
.r:     pop     rbx
        ret

flow_function:                          ; rbx = function
        mov     [cur_fn], rbx
        xor     eax, eax
        mov     [fl_used], rax
        mov     [fl_freed], rax
        mov     [fl_live], rax
        mov     [fl_region], rax
        mov     [fl_try], rax
        mov     [fl_break], rax
        mov     [fl_bits], rax
        mov     qword [fl_reach], 1
        ; what may leave the function: a contract, or anything if there is none
        mov     rcx, [rbx+F.throwdecl]
        mov     eax, [rbx+F.hasthrows]
        or      eax, [rbx+F.export]
        jnz     .t
        mov     rcx, -1
.t:     mov     [fl_throws], rcx
        mov     rcx, [rbx+F.usesdecl]
        mov     eax, [rbx+F.hasuses]
        or      eax, [rbx+F.export]
        jnz     .u
        mov     rcx, -1
.u:     mov     [fl_uses], rcx
        push    rbx
        push    r12
        mov     rcx, [rbx+F.params]
        mov     r12d, [rbx+F.nparam]
.param: test    r12d, r12d
        jz      .body
        call    flow_declare
        mov     rcx, [rcx+S.all]
        dec     r12d
        jmp     .param
.body:  mov     rbx, [rbx+F.body]
        call    flow_statement
        pop     r12
        pop     rbx
        cmp     dword [rbx+F.ret], TY_VOID
        je      .r
        cmp     qword [fl_reach], 0
        mov     edi, 306
        jne     fail_function
.r:     ret

; flow_declare: rcx = symbol. Gives a bit to an own variable. Keeps rcx.
flow_declare:
        mov     dword [rcx+S.bit], -1
        mov     eax, [rcx+S.type]
        and     eax, TY_MODE
        cmp     eax, TY_OWN
        jne     .r
        mov     rax, [fl_bits]
        cmp     eax, 64
        jae     .limit
        inc     qword [fl_bits]
        mov     [rcx+S.bit], eax
        bts     [fl_live], rax
        mov     rax, [fl_region]
        mov     [rcx+S.region], eax
.r:     ret
.limit: LIMIT   "more than 64 own variables in one function"

; ---------------------------------------------------------------- statements

flow_statement:                         ; rbx = statement
        mov     eax, [rbx+N.kind]
        cmp     eax, S_ASSIGN
        je      .assign
        cmp     eax, S_EXPR
        je      .expr
        cmp     eax, S_DECL
        je      .decl
        cmp     eax, S_IF
        je      .if
        cmp     eax, S_LOOP
        je      flow_loop
        cmp     eax, S_RETURN
        je      .return
        cmp     eax, S_THROW
        je      .throw
        cmp     eax, S_TRY
        je      flow_try
        cmp     eax, S_BREAK
        je      .break
        cmp     eax, S_CONTINUE
        je      .dead

        ; block: variables declared in it end with it
        push    rbx
        push    qword [fl_live]
        mov     rbx, [rbx+N.a]
.next:  test    rbx, rbx
        jz      .end
        push    rbx
        call    flow_statement
        pop     rbx
        mov     rbx, [rbx+N.next]
        jmp     .next
.end:   pop     rax
        mov     [fl_live], rax
        and     [fl_used], rax
        and     [fl_freed], rax
        pop     rbx
        ret

.expr:  mov     rdi, [rbx+N.a]
        jmp     flow_expr
.decl:  mov     rdi, [rbx+N.a]
        call    flow_expr
        mov     rcx, [rbx+N.d]
        jmp     flow_declare
.assign:
        mov     rax, [rbx+N.a]
        cmp     dword [rax+N.kind], E_INDEX
        jne     .value
        mov     rdi, [rax+N.b]
        call    flow_expr
        mov     rdi, [rbx+N.b]
        call    flow_expr
        mov     rdi, [rbx+N.a]          ; the array is used last
        mov     rdi, [rdi+N.a]
        jmp     flow_expr
.value: mov     rdi, [rbx+N.b]
        jmp     flow_expr

.if:    sub     rsp, J_size
        mov     qword [rsp+J.any], 0
        mov     rdi, [rbx+N.a]
        call    flow_expr
        push    qword [fl_reach]
        push    qword [fl_used]
        push    qword [fl_freed]
        push    rbx
        mov     rbx, [rbx+N.b]
        call    flow_statement
        pop     rbx
        lea     rdi, [rsp+24]
        call    join_add
        pop     qword [fl_freed]
        pop     qword [fl_used]
        pop     qword [fl_reach]
        push    rbx
        mov     rbx, [rbx+N.c]
        test    rbx, rbx
        jz      .noelse
        call    flow_statement
.noelse:
        pop     rbx
        mov     rdi, rsp
        call    join_add
        mov     rdi, rsp
        call    join_end
        mov     [rbx+N.mask], rax
        add     rsp, J_size
        ret

.return:
        mov     rdi, [rbx+N.a]
        test    rdi, rdi
        jz      .dead
        cmp     dword [rdi+N.kind], E_NAME
        jne     .rexpr
        mov     edx, 2
        call    consume
        jmp     .dead
.rexpr: call    flow_expr
.dead:  mov     qword [fl_reach], 0
        ret

.throw: mov     rcx, [rbx+N.d]
        xor     eax, eax
        bts     rax, rcx
        mov     rdi, rbx
        call    may_throw
        jmp     .dead

.break: mov     rdi, [fl_break]         ; counts even where it is never reached
        mov     qword [rdi+B.hit], 1
        call    join_add
        jmp     .dead

; may_throw: rax = errors, rdi = node to blame if they cannot leave the function
may_throw:
        cmp     qword [fl_try], 0
        je      .out
        mov     rcx, [fl_try]
        or      [rcx], rax
        ret
.out:   mov     rcx, [fl_throws]
        not     rcx
        test    rax, rcx
        jnz     .bad
        ret
.bad:   FAIL    502, rdi

flow_loop:
        push    qword [fl_live]
        push    rbx
        mov     rbx, [rbx+N.a]
        test    rbx, rbx
        jz      .in
        call    flow_statement
.in:    mov     rbx, [rsp]
        ; nothing declared outside can be consumed inside, so the state at the exit is
        ; the state at the entry
        push    qword [fl_reach]
        push    qword [fl_used]
        push    qword [fl_freed]
        sub     rsp, B_size
        mov     rax, [fl_break]
        mov     [rsp+B.prev], rax
        mov     qword [rsp+B.hit], 0
        mov     qword [rsp+J.any], 0
        mov     [fl_break], rsp
        inc     qword [fl_region]
        mov     rdi, [rbx+N.b]
        test    rdi, rdi
        jz      .body
        call    flow_expr
.body:  mov     rbx, [rbx+N.d]
        call    flow_statement
        mov     rbx, [rsp+B_size+24]
        push    rbx
        mov     qword [fl_reach], 1
        mov     rbx, [rbx+N.c]
        test    rbx, rbx
        jz      .out
        call    flow_statement
.out:   pop     rbx
        dec     qword [fl_region]
        mov     rax, [rsp+B.prev]
        mov     [fl_break], rax
        mov     rdx, [rsp+B.hit]
        add     rsp, B_size
        pop     qword [fl_freed]
        pop     qword [fl_used]
        pop     rax                     ; reachable before the loop
        ; without an end condition, only a break leaves the loop
        mov     rcx, [rbx+N.b]
        test    rcx, rcx
        jz      .endless
        cmp     dword [rcx+N.kind], E_BOOL
        jne     .set
        cmp     qword [rcx+N.val], 0
        je      .set
.endless:
        and     rax, rdx
.set:   mov     [fl_reach], rax
        pop     rbx
        pop     rax
        mov     [fl_live], rax
        and     [fl_used], rax
        and     [fl_freed], rax
        ret

flow_try:
        push    r12
        push    r13
        sub     rsp, B_size+8
        mov     rax, [fl_break]
        mov     [rsp+B.prev], rax
        mov     qword [rsp+J.any], 0
        push    qword [fl_reach]
        push    qword [fl_used]
        push    qword [fl_freed]
        push    qword [fl_try]
        push    0                       ; errors thrown inside the block
        mov     [fl_try], rsp
        inc     qword [fl_region]
        push    rbx
        mov     rbx, [rbx+N.a]
        call    flow_statement
        pop     rbx
        dec     qword [fl_region]
        pop     r12                     ; r12 = errors still without a case
        pop     qword [fl_try]
        mov     r13, r12
        lea     rdi, [rsp+24]
        call    join_add
        lea     rax, [rsp+24]
        mov     [fl_break], rax         ; break leaves the switch

        push    rbx
        mov     rbx, [rbx+N.b]
.case:  test    rbx, rbx
        jz      .done
        mov     rax, [rsp+8]            ; a case starts as the try block did
        mov     [fl_freed], rax
        mov     rax, [rsp+16]
        mov     [fl_used], rax
        mov     rax, [rsp+24]
        mov     [fl_reach], rax
        mov     rcx, [rbx+N.a]
.label: test    rcx, rcx
        jz      .body
        mov     rax, [rcx+N.d]
        btr     r12, rax
        jnc     .useless
        mov     rcx, [rcx+N.next]
        jmp     .label
.useless:
        FAIL    505, rcx
.body:  push    rbx
        mov     rbx, [rbx+N.b]
        call    flow_statement
        pop     rbx
        cmp     dword [rbx+N.flag], 0
        je      .falls
        cmp     qword [rbx+N.next], 0
        je      .falls
        cmp     qword [fl_reach], 0
        jne     .fall
.falls: lea     rdi, [rsp+32]           ; the last case just ends the switch
        call    join_add
        mov     rbx, [rbx+N.next]
        jmp     .case
.fall:  FAIL    506, rbx
.done:  pop     rbx
        test    r12, r12
        jnz     .missing
        add     rsp, 24
        mov     [rbx+N.c], r13
        mov     rax, [rsp+B.prev]
        mov     [fl_break], rax
        mov     rdi, rsp
        call    join_end
        mov     [rbx+N.mask], rax
        add     rsp, B_size+8
        pop     r13
        pop     r12
        ret
.missing:
        bsf     rax, r12                ; name the first error without a case
        call    error_name
        mov     edi, 504
        mov     esi, [rbx+N.op]
        mov     edx, [rbx+N.flag]
        jmp     fail_name

; error_name: eax = error number. Returns rax = name number.
error_name:
        cmp     eax, ERR_READ
        ja      .user
        add     eax, W_OutOfMemory-ERR_MEMORY
        ret
.user:  mov     ecx, [nnames]
.l:     mov     rdx, rcx
        shl     rdx, 5
        add     rdx, [names]
        mov     rdx, [rdx+NM.sym]
        test    rdx, rdx
        jz      .n
        cmp     [rdx+S.err], eax
        jne     .n
        cmp     dword [rdx+S.kind], SY_ERROR
        je      .f
.n:     dec     ecx
        jnz     .l
.f:     mov     eax, ecx
        ret

; ---------------------------------------------------------------- ownership

; use: rdi = E_NAME. An own variable must still be valid. Keeps rdi.
use:    mov     rcx, [rdi+N.d]
        test    rcx, rcx
        jz      .r
        cmp     dword [rcx+S.kind], SY_LOCAL
        jne     .r
        mov     ecx, [rcx+S.bit]
        cmp     ecx, -1
        je      .r
        bt      [fl_used], rcx
        jc      .dead
.r:     ret
.dead:  bt      [fl_freed], rcx
        jc      .freed
        FAIL    411, rdi
.freed: FAIL    412, rdi

; consume: rdi = E_NAME, edx = 0 moved, 1 freed, 2 returned
consume:
        mov     rcx, [rdi+N.d]
        mov     ecx, [rcx+S.bit]
        cmp     ecx, -1
        je      .r
        bt      [fl_freed], rcx
        jnc     .live
        cmp     edx, 1
        jne     .live
        FAIL    413, rdi
.live:  push    rdx
        call    use
        pop     rdx
        mov     rax, [rdi+N.d]
        cmp     edx, 2
        je      .mark
        mov     r8d, [rax+S.region]
        cmp     r8, [fl_region]
        jne     .region
.mark:  mov     ecx, [rax+S.bit]
        cmp     qword [fl_reach], 0
        je      .r
        bts     [fl_used], rcx
        cmp     edx, 1
        jne     .r
        bts     [fl_freed], rcx
.r:     ret
.region:
        FAIL    414, rdi

; ---------------------------------------------------------------- expressions

flow_expr:                              ; rdi = expression
        push    rbx
        mov     rbx, rdi
        mov     eax, [rbx+N.kind]
        cmp     eax, E_STRING
        jbe     .r
        cmp     eax, E_NAME
        je      .name
        cmp     eax, E_INDEX
        je      .index
        cmp     eax, E_BIN
        je      .bin
        cmp     eax, E_CALL
        je      .call
        cmp     eax, E_TRY
        je      .try
        cmp     eax, E_COND
        je      .cond
        cmp     eax, E_AND
        je      .logic
        cmp     eax, E_OR
        je      .logic
        ; E_UN, E_LEN
        mov     rdi, [rbx+N.a]
        call    flow_expr
.r:     pop     rbx
        ret
.name:  call    use
        jmp     .r
.bin:   mov     rdi, [rbx+N.a]
        call    flow_expr
        mov     rdi, [rbx+N.b]
        call    flow_expr
        jmp     .r
.index: mov     rax, [rbx+N.a]
        cmp     dword [rax+N.kind], E_NAME
        jne     .bin                    ; a computed string comes before its index
        mov     rdi, [rbx+N.b]          ; an array is read after the index is known
        call    flow_expr
        mov     rdi, [rbx+N.a]
        call    flow_expr
        jmp     .r
.call:  xor     esi, esi
        call    flow_call
        jmp     .r
.try:   mov     rdi, [rbx+N.a]
        mov     rsi, rbx
        call    flow_call
        jmp     .r

.logic: mov     rdi, [rbx+N.a]
        call    flow_expr
        sub     rsp, J_size
        mov     qword [rsp+J.any], 0
        mov     rdi, rsp
        call    join_add
        mov     rdi, [rbx+N.b]
        jmp     .last
.cond:  mov     rdi, [rbx+N.a]
        call    flow_expr
        sub     rsp, J_size
        mov     qword [rsp+J.any], 0
        push    qword [fl_used]
        push    qword [fl_freed]
        mov     rdi, [rbx+N.b]
        call    flow_expr
        lea     rdi, [rsp+16]
        call    join_add
        pop     qword [fl_freed]
        pop     qword [fl_used]
        mov     rdi, [rbx+N.c]
.last:  call    flow_expr
        mov     rdi, rsp
        call    join_add
        mov     rdi, rsp
        cmp     qword [fl_reach], 0
        je      .unreached
        call    join_end
        mov     [rbx+N.mask], rax
.unreached:
        add     rsp, J_size
        jmp     .r

; flow_call: rdi = E_CALL, rsi = the try before it, or 0
flow_call:
        push    rbx
        push    r12
        push    r13
        push    r14
        push    rsi
        mov     rbx, rdi
        mov     rax, [rbx+N.val]
        cmp     eax, W_main
        jae     .user
        ; predefined function or conversion: r12 = errors, r13 = effects
        xor     r12d, r12d
        xor     r13d, r13d
        mov     rdi, [rbx+N.a]
        mov     rdi, [rdi+N.a]
        cmp     eax, W_free
        jne     .notfree
        cmp     dword [rdi+N.kind], E_NAME
        jne     .notfree
        mov     edx, 1
        call    consume
        jmp     .rules
.notfree:
        push    rax
        call    flow_expr
        pop     rax
        cmp     eax, W_alloc
        jne     .n1
        mov     r12d, 1 << ERR_MEMORY
.n1:    cmp     eax, W_readInputPart
        je      .read
        cmp     eax, W_readInput
        jne     .n2
        push    rax
        call    long_error
        bts     r12, rax
        pop     rax
.read:  or      r12, 1 << ERR_READ
        mov     r13d, FX_IN
.n2:    cmp     eax, W_print
        je      .out
        cmp     eax, W_write
        jne     .rules
.out:   mov     r13d, FX_OUT
        jmp     .rules

.user:  mov     r12, [rbx+N.a]
        mov     r14, [rbx+N.d]
        mov     r13, [r14+F.params]
.arg:   test    r12, r12
        jz      .argsdone
        mov     rdi, [r12+N.a]
        mov     eax, [r13+S.type]
        and     eax, TY_MODE
        cmp     eax, TY_OWN
        jne     .value
        cmp     dword [rdi+N.kind], E_NAME
        jne     .value
        xor     edx, edx
        call    consume
        jmp     .argnext
.value: call    flow_expr
.argnext:
        mov     r12, [r12+N.next]
        mov     r13, [r13+S.all]
        jmp     .arg
.argsdone:
        call    check_borrows
        mov     r12, [r14+F.throws]
        mov     r13, [r14+F.uses]

.rules: pop     rsi
        mov     rdi, rbx
        test    r12, r12
        jz      .quiet
        test    rsi, rsi
        jz      .notry
        mov     rax, r12
        call    may_throw
        jmp     .effects
.quiet: test    rsi, rsi
        jnz     .uselesstry
.effects:
        mov     rax, [fl_uses]
        not     rax
        test    rax, r13
        jnz     .effect
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret
.notry: FAIL    501, rbx
.uselesstry:
        FAIL    503, rsi
.effect: FAIL   601, rbx

; check_borrows: rbx = call to a user function. An array lent by ref cannot appear in any
; other argument. One lent by ref readonly can be read there, but not consumed or lent by ref.
check_borrows:
        push    r12
        push    r13
        push    r14
        push    r15
        mov     r12, [rbx+N.a]          ; r12, r13 = lent argument and its parameter
        mov     r13, [rbx+N.d]
        mov     r13, [r13+F.params]
.lent:  test    r12, r12
        jz      .r
        mov     r15d, [r13+S.type]
        and     r15d, TY_MODE
        cmp     r15d, TY_REF
        jb      .next
        mov     rax, [r12+N.a]
        cmp     dword [rax+N.kind], E_NAME
        jne     .next
        mov     r14, [rbx+N.a]
        cmp     r15d, TY_REF
        je      .other
        mov     r14, [r12+N.next]       ; readonly: only what runs after it matters
.other: test    r14, r14
        jz      .next
        cmp     r14, r12
        je      .same
        mov     rsi, [r12+N.a]
        mov     rsi, [rsi+N.d]
        mov     rdi, [r14+N.a]
        cmp     r15d, TY_REF
        je      .strict
        ; an argument that is the array itself is judged by its own parameter
        call    param_mode              ; edx = mode of the parameter of r14
        mov     rcx, rdi
        jmp     .scan
.strict:
        xor     edx, edx
.scan:  call    find_use
        test    rax, rax
        jz      .same
        cmp     r15d, TY_REF            ; blame the later of the two
        jne     .blame
        mov     rcx, [rbx+N.a]
.order: cmp     rcx, r14
        je      .first
        cmp     rcx, r12
        je      .blame
        mov     rcx, [rcx+N.next]
        jmp     .order
.first: mov     rax, [r12+N.a]
.blame: FAIL    415, rax
.same:  mov     r14, [r14+N.next]
        jmp     .other
.next:  mov     r12, [r12+N.next]
        mov     r13, [r13+S.all]
        jmp     .lent
.r:     pop     r15
        pop     r14
        pop     r13
        pop     r12
        ret

; param_mode: r14 = argument of call rbx. Returns edx = mode of its parameter.
param_mode:
        mov     rax, [rbx+N.a]
        mov     rcx, [rbx+N.d]
        mov     rcx, [rcx+F.params]
.l:     cmp     rax, r14
        je      .f
        mov     rax, [rax+N.next]
        mov     rcx, [rcx+S.all]
        jmp     .l
.f:     mov     edx, [rcx+S.type]
        and     edx, TY_MODE
        jnz     .r
        mov     edx, TY_RO              ; a value: only what it calls matters
.r:     ret

; find_use: rdi = expression, rsi = symbol, edx = 0 to find any use, or the mode in which
; the expression itself is passed. Returns rax = offending node or 0.
find_use:
        push    rbx
        push    r12
        push    r13
        push    r14
        mov     rbx, rdi
        mov     r12, rsi
        mov     r13d, edx
        mov     eax, [rbx+N.kind]
        cmp     eax, E_STRING
        jbe     .none
        cmp     eax, E_NAME
        je      .name
        cmp     eax, E_CALL
        je      .call
        test    r13d, r13d
        jz      .kids
        mov     r13d, TY_RO
.kids:  mov     rdi, [rbx+N.a]
        call    .sub
        jnz     .r
        mov     eax, [rbx+N.kind]
        cmp     eax, E_UN
        je      .none
        cmp     eax, E_TRY
        je      .none
        cmp     eax, E_LEN
        je      .none
        mov     rdi, [rbx+N.b]
        call    .sub
        jnz     .r
        cmp     dword [rbx+N.kind], E_COND
        jne     .none
        mov     rdi, [rbx+N.c]
        call    .sub
        jnz     .r
.none:  xor     eax, eax
.r:     pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret
.name:  cmp     [rbx+N.d], r12
        jne     .none
        cmp     r13d, TY_RO
        je      .none
        mov     rax, rbx
        jmp     .r
.call:  mov     r14, [rbx+N.a]
        xor     ecx, ecx
        mov     rax, [rbx+N.val]
        cmp     eax, W_main
        jb      .pre
        mov     rcx, [rbx+N.d]
        mov     rcx, [rcx+F.params]
        jmp     .arg
.pre:   cmp     eax, W_free             ; these consume or lend their argument
        je      .strong
        cmp     eax, W_readInput
        je      .strong
        cmp     eax, W_readInputPart
        jne     .arg
.strong:
        test    r13d, r13d
        jz      .arg
        mov     r13d, TY_REF
.arg:   test    r14, r14
        jz      .none
        push    rcx
        test    r13d, r13d
        jz      .go
        test    rcx, rcx
        jz      .go
        mov     r13d, [rcx+S.type]
        and     r13d, TY_MODE
        jnz     .go
        mov     r13d, TY_RO
.go:    mov     rdi, [r14+N.a]
        call    .sub
        pop     rcx
        jnz     .r
        mov     r14, [r14+N.next]
        test    rcx, rcx
        jz      .arg
        mov     rcx, [rcx+S.all]
        jmp     .arg
.sub:   mov     rsi, r12
        mov     edx, r13d
        call    find_use
        test    rax, rax
        ret
