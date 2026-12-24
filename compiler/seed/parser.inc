; Parser: recursive descent over the token array. r15 = current token throughout.

%define MAX_DEPTH 2000

syntax_error:
        cmp     dword [r15], KW_any
        je      any_error
        mov     edi, 102
        jmp     fail_token
any_error:
        mov     edi, 301
fail_token:                             ; edi = code, at the current token
        mov     esi, [r15+T.line]
        mov     edx, [r15+T.col]
        mov     ecx, [r15+T.pos]
        add     rcx, [src]
        mov     r8d, [r15+T.len]
        jmp     fail_at

; new_node: edi = kind. Returns rax = node at the position of the current token.
; Keeps every other register except rcx.
new_node:
        mov     rax, [nodes_next]
        lea     rcx, [rax+N_size]
        cmp     rcx, [nodes_end]
        ja      out_of_arena
        mov     [nodes_next], rcx
        mov     [rax+N.kind], edi
        mov     ecx, [r15+T.line]
        mov     [rax+N.line], ecx
        mov     ecx, [r15+T.col]
        mov     [rax+N.col], ecx
        ret

; declarable: the current token must be a name that a program may declare.
; Returns rax = name number and moves on.
declarable:
        cmp     dword [r15], K_IDENT
        jne     syntax_error
        mov     rax, [r15+T.val]
        cmp     eax, W_main
        jb      .pre
        lea     ecx, [rax-FIRST_HOST]
        cmp     ecx, LAST_HOST-FIRST_HOST
        jbe     .pre
        add     r15, T_size
        ret
.pre:   mov     edi, 202
        jmp     fail_token

; parse_program: fills the lists of functions, constants and errors
parse_program:
        push    rbx
.next:  mov     eax, [r15]
        cmp     eax, K_EOF
        je      .end
        cmp     eax, KW_class
        je      .class
        cmp     eax, KW_const
        je      .const
        call    parse_function
        jmp     .next

.class: add     r15, T_size
        mov     edi, S_size
        call    arena
        mov     rbx, rax
        mov     edi, SY_ERROR
        call    declare_global
        mov     eax, [nerrors]
        inc     eax
        cmp     eax, 63
        ja      .errlim
        mov     [nerrors], eax
        mov     [rbx+S.err], eax
        EXPECT  KW_extends
        EXPECT  KW_Error
        EXPECT  P_lbrace
        EXPECT  P_rbrace
        jmp     .next
.errlim: LIMIT  "more than 63 kinds of error"

.const: add     r15, T_size
        mov     edi, S_size
        call    arena
        mov     rbx, rax
        mov     dword [rbx+S.const], 1
        mov     edi, SY_CONST
        call    declare_global
        EXPECT  P_colon
        call    parse_type
        mov     [rbx+S.type], eax
        EXPECT  P_assign
        call    parse_literal
        mov     [rbx+S.node], rax
        mov     rcx, [constants]
        mov     [rbx+S.all], rcx
        mov     [constants], rbx
        EXPECT  P_semi
        jmp     .next
.end:   pop     rbx
        ret

; declare_global: rbx = symbol, edi = kind. Takes its name from the current token.
declare_global:
        mov     [rbx+S.kind], edi
        call    declarable
        mov     [rbx+S.name], rax
        shl     rax, 5
        add     rax, [names]
        cmp     qword [rax+NM.sym], 0
        jne     .dup
        mov     [rax+NM.sym], rbx
        ret
.dup:   sub     r15, T_size
        mov     edi, 202
        jmp     fail_token

; parse_type: returns eax = type
parse_type:
        mov     eax, [r15]
        cmp     eax, KW_own
        je      .own
        cmp     eax, KW_ref
        je      .ref
        cmp     eax, KW_string
        jne     parse_scalar
        add     r15, T_size
        mov     eax, TY_STRING
        ret
.own:   mov     edx, TY_OWN
        jmp     .array
.ref:   mov     edx, TY_REF
        cmp     dword [r15+T_size], KW_readonly
        jne     .array
        mov     edx, TY_RO
        add     r15, T_size
.array: add     r15, T_size
        push    rdx
        call    parse_scalar
        pop     rdx
        or      eax, edx
        EXPECT  P_lbracket
        EXPECT  P_rbracket
        ret
parse_scalar:
        mov     eax, [r15]
        cmp     eax, KW_number
        je      .number
        sub     eax, KW
        jbe     syntax_error
        cmp     eax, TY_BOOL
        ja      syntax_error
        add     r15, T_size
        ret
.number: add    r15, T_size
        mov     eax, TY_F64
        ret

; parse_function: [export] [raw x64] function name(params): result ...
parse_function:
        push    rbx
        push    r12
        push    r13
        push    r14
        mov     edi, F_size
        call    arena
        mov     r12, rax                ; function
        mov     edi, S_size
        call    arena
        mov     rbx, rax                ; its symbol
        mov     [rbx+S.node], r12
        cmp     dword [r15], KW_export
        jne     .raw
        mov     dword [r12+F.export], 1
        add     r15, T_size
.raw:   cmp     dword [r15], KW_raw
        jne     .fn
        mov     dword [r12+F.raw], 1
        add     r15, T_size
        EXPECT_WORD W_x64
.fn:    EXPECT  KW_function
        mov     eax, [r15+T.line]
        mov     [r12+F.line], eax
        mov     eax, [r15+T.col]
        mov     [r12+F.col], eax
        mov     edi, SY_FUNC
        call    declare_global
        mov     rax, [rbx+S.name]
        mov     [r12+F.name], rax
        mov     rax, [functions_end]    ; append, to keep the order of the source
        mov     [rax], r12
        lea     rax, [r12+F.next]
        mov     [functions_end], rax

        EXPECT  P_lparen
        lea     r13, [r12+F.params]     ; where to link the next parameter
        cmp     dword [r15], P_rparen
        je      .params_done
.param: call    declarable
        push    rax
        mov     edi, S_size
        call    arena
        mov     rbx, rax
        pop     rax
        mov     [rbx+S.name], rax
        ; the same name twice?
        mov     rcx, [r12+F.scope]
.dup:   test    rcx, rcx
        jz      .fresh
        cmp     [rcx+S.name], rax
        mov     rcx, [rcx+S.prev]
        jne     .dup
        sub     r15, T_size
        mov     edi, 202
        jmp     fail_token
.fresh: mov     rcx, [r12+F.scope]
        mov     [rbx+S.prev], rcx
        mov     [r12+F.scope], rbx
        mov     [r13], rbx
        lea     r13, [rbx+S.all]
        mov     dword [rbx+S.reg], -1
        EXPECT  P_colon
        cmp     dword [r12+F.raw], 0
        jne     .rawparam
        call    parse_type
        jmp     .ptype
.rawparam:
        call    parse_scalar
        mov     [rbx+S.type], eax
        EXPECT  KW_in
        call    parse_register
        mov     [rbx+S.reg], eax
        mov     eax, [rbx+S.type]
.ptype: mov     [rbx+S.type], eax
        cmp     eax, TY_OWN
        jb      .pconst
        mov     dword [rbx+S.const], 1
.pconst:
        inc     dword [r12+F.nparam]
        cmp     dword [r15], P_comma
        jne     .params_done
        add     r15, T_size
        jmp     .param
.params_done:
        EXPECT  P_rparen
        EXPECT  P_colon

        ; result
        cmp     dword [r12+F.raw], 0
        jne     .rawret
        cmp     dword [r15], KW_void
        jne     .notvoid
        add     r15, T_size
        jmp     .throws
.notvoid:
        cmp     dword [r15], K_INT
        jne     .rtype
        cmp     qword [r12+F.name], W_main
        mov     edi, 302
        jne     fail_token
        mov     dword [r12+F.ret], TY_EXIT
.exit:  cmp     dword [r15], K_INT
        jne     syntax_error
        mov     rax, [r15+T.val]
        cmp     dword [r15+T.flag], 0
        jne     .badmain
        cmp     rax, 99
        jbe     .code
        cmp     rax, 103                ; only for a program that runs others
        je      .runs
        cmp     rax, 104
        jne     .badmain
.runs:  cmp     qword [r12+F.tok], 0
        jne     .code
        mov     [r12+F.tok], r15
.code:
        bts     [r12+F.exits], rax
        add     r15, T_size
        cmp     dword [r15], P_bar
        jne     .throws
        add     r15, T_size
        jmp     .exit
.badmain:
        mov     edi, 307
        jmp     fail_token
.rtype: push    r15
        call    parse_type
        pop     rcx
        mov     [r12+F.ret], eax
        and     eax, TY_MODE            ; a function cannot return a ref
        cmp     eax, TY_REF
        jb      .throws
        mov     r15, rcx
        mov     edi, 416
        jmp     fail_token
.rawret:
        call    parse_scalar
        mov     [r12+F.ret], eax
        EXPECT  KW_in
        call    parse_register
        mov     [r12+F.retreg], eax
        jmp     .uses

.throws:
        cmp     dword [r15], KW_throws
        jne     .uses
        mov     dword [r12+F.hasthrows], 1
.err:   add     r15, T_size
        ; errors may be declared later in the file: keep the tokens and resolve them later
        cmp     dword [r15], K_IDENT
        jne     syntax_error
        mov     edi, E_NAME
        call    new_node
        mov     rcx, [r15+T.val]
        mov     [rax+N.val], rcx
        mov     rcx, [r12+F.throwdecl]
        mov     [rax+N.next], rcx
        mov     [r12+F.throwdecl], rax
        add     r15, T_size
        cmp     dword [r15], P_bar
        je      .err

.uses:  cmp     dword [r15], KW_uses
        jne     .body
        mov     dword [r12+F.hasuses], 1
.eff:   add     r15, T_size
        call    parse_effect
        or      [r12+F.usesdecl], rax
        cmp     dword [r15], P_comma
        je      .eff

.body:  cmp     dword [r12+F.raw], 0
        jne     .rawbody
        mov     rax, [r12+F.tok]
        test    rax, rax
        jz      .codes
        test    dword [r12+F.usesdecl], FX_RUN
        jnz     .codes
        mov     r15, rax
        jmp     .badmain
.codes:
        call    parse_block
        mov     [r12+F.body], rax
        jmp     .r
.rawbody:
        cmp     dword [r15], P_lbrace
        jne     syntax_error
        add     r15, T_size
        mov     [r12+F.tok], r15
.skip:  mov     eax, [r15]
        cmp     eax, K_EOF
        je      syntax_error
        add     r15, T_size
        cmp     eax, P_rbrace
        jne     .skip
.r:     pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

; parse_effect: one of the effects below. Returns rax = mask.
; The words are compared as text, because "in" is a reserved word and the rest is not.
parse_effect:
        cmp     dword [r15], K_IDENT
        jne     syntax_error
        cmp     dword [r15+T_size], P_dot
        jne     .unknown
        push    rbx
        lea     rbx, [effect_list]
.next:  movzx   eax, byte [rbx]
        test    eax, eax
        jz      .none
        mov     rcx, r15                ; first word
        lea     rsi, [rbx+1]
        call    .same
        jne     .skip
        lea     rcx, [r15+2*T_size]     ; second word
        call    .same
        jne     .skip
        pop     rbx
        add     r15, 3*T_size
        ret
.skip:  add     rbx, 16
        jmp     .next
.none:  pop     rbx
.unknown:
        mov     edi, 201
        jmp     fail_token
; zero flag set if the token rcx is the text rsi, preceded by its length; moves rsi after it
.same:  push    rax
        movzx   eax, byte [rsi]
        lea     rdx, [rsi+1]
        lea     rsi, [rdx+rax]
        cmp     [rcx+T.len], eax
        jne     .r
        mov     edi, [rcx+T.pos]
        add     rdi, [src]
.ch:    mov     cl, [rdx]
        cmp     cl, [rdi]
        jne     .r
        inc     rdx
        inc     rdi
        dec     eax
        jnz     .ch
.r:     pop     rax
        ret

%macro EFFECT 3
%%s:    db      %3
  %strlen %%n %1
        db      %%n, %1
  %strlen %%n %2
        db      %%n, %2
        times   16-($-%%s) db 0
%endmacro
effect_list:
        EFFECT  "io", "in", FX_IN
        EFFECT  "io", "out", FX_OUT
        EFFECT  "io", "err", FX_ERR
        EFFECT  "cpu", "sse42", FX_SSE42
        EFFECT  "os", "args", FX_ARGS
        EFFECT  "fs", "read", FX_READ
        EFFECT  "fs", "write", FX_WRITE
        EFFECT  "process", "run", FX_RUN
        db      0

; ---------------------------------------------------------------- statements

deeper: inc     dword [depth]           ; keeps every register
        cmp     dword [depth], MAX_DEPTH
        ja      .limit
        ret
.limit: LIMIT   "code nested too deeply"

; parse_block: returns rax = S_BLOCK
parse_block:
        cmp     dword [r15], P_lbrace
        jne     syntax_error
        push    rbx
        push    r12
        call    deeper
        mov     edi, S_BLOCK
        call    new_node
        mov     rbx, rax
        add     r15, T_size
        lea     r12, [rbx+N.a]
.next:  cmp     dword [r15], P_rbrace
        je      .end
        call    parse_statement
        mov     [r12], rax
        lea     r12, [rax+N.next]
        jmp     .next
.end:   add     r15, T_size
        dec     dword [depth]
        mov     rax, rbx
        pop     r12
        pop     rbx
        ret

parse_statement:
        push    rbx
        mov     eax, [r15]
        cmp     eax, P_lbrace
        je      .block
        cmp     eax, KW_const
        je      .decl
        cmp     eax, KW_let
        je      .decl
        cmp     eax, KW_if
        je      .if
        cmp     eax, KW_while
        je      .while
        cmp     eax, KW_for
        je      .for
        cmp     eax, KW_return
        je      .return
        cmp     eax, KW_throw
        je      .throw
        cmp     eax, KW_break
        je      .break
        cmp     eax, KW_continue
        je      .continue
        cmp     eax, KW_try
        jne     .simple
        cmp     dword [r15+T_size], P_lbrace
        je      .try
.simple:
        call    parse_simple
        jmp     .semi
.decl:  call    parse_decl
.semi:  EXPECT  P_semi
.r:     pop     rbx
        ret
.block: call    parse_block
        jmp     .r

.break: mov     edi, S_BREAK
        jmp     .jump
.continue:
        mov     edi, S_CONTINUE
.jump:  call    new_node
        add     r15, T_size
        jmp     .semi

.return:
        mov     edi, S_RETURN
        call    new_node
        mov     rbx, rax
        add     r15, T_size
        cmp     dword [r15], P_semi
        je      .rend
        call    parse_expr
        mov     [rbx+N.a], rax
.rend:  mov     rax, rbx
        jmp     .semi

.throw: mov     edi, S_THROW
        call    new_node
        mov     rbx, rax
        add     r15, T_size
        EXPECT  KW_new
        cmp     dword [r15], K_IDENT
        jne     syntax_error
        mov     rax, [r15+T.val]
        mov     [rbx+N.val], rax
        mov     eax, [r15+T.line]
        mov     [rbx+N.line], eax
        mov     eax, [r15+T.col]
        mov     [rbx+N.col], eax
        add     r15, T_size
        EXPECT  P_lparen
        EXPECT  P_rparen
        mov     rax, rbx
        jmp     .semi

.if:    call    parse_if
        jmp     .r

.while: mov     edi, S_LOOP
        call    new_node
        mov     rbx, rax
        add     r15, T_size
        EXPECT  P_lparen
        call    parse_expr
        mov     [rbx+N.b], rax
        EXPECT  P_rparen
.body:  call    parse_block
        mov     [rbx+N.d], rax
        mov     rax, rbx
        jmp     .r

.for:   mov     edi, S_LOOP
        call    new_node
        mov     rbx, rax
        add     r15, T_size
        EXPECT  P_lparen
        mov     eax, [r15]
        cmp     eax, P_semi
        je      .f1
        cmp     eax, KW_let
        je      .fdecl
        cmp     eax, KW_const
        je      .fdecl
        call    parse_simple
        jmp     .f0
.fdecl: call    parse_decl
.f0:    mov     [rbx+N.a], rax
.f1:    EXPECT  P_semi
        cmp     dword [r15], P_semi
        je      .f2
        call    parse_expr
        mov     [rbx+N.b], rax
.f2:    EXPECT  P_semi
        cmp     dword [r15], P_rparen
        je      .f3
        call    parse_simple
        mov     [rbx+N.c], rax
.f3:    EXPECT  P_rparen
        jmp     .body

.try:   push    r12
        push    r13
        mov     edi, S_TRY
        call    new_node
        mov     rbx, rax
        add     r15, T_size
        call    parse_block
        mov     [rbx+N.a], rax
        EXPECT  KW_catch
        EXPECT  P_lparen
        call    declarable
        mov     [rbx+N.val], rax
        EXPECT  P_rparen
        EXPECT  P_lbrace
        ; errors of coverage point at the switch
        mov     eax, [r15+T.line]
        mov     [rbx+N.op], eax
        mov     eax, [r15+T.col]
        mov     [rbx+N.flag], eax
        EXPECT  KW_switch
        EXPECT  P_lparen
        cmp     dword [r15], K_IDENT
        jne     syntax_error
        mov     rax, [r15+T.val]
        cmp     rax, [rbx+N.val]
        mov     edi, 201
        jne     fail_token
        add     r15, T_size
        EXPECT  P_dot
        EXPECT_WORD W_kind
        EXPECT  P_rparen
        EXPECT  P_lbrace
        lea     r12, [rbx+N.b]
.case:  cmp     dword [r15], P_rbrace
        je      .cases_done
        cmp     dword [r15], KW_case
        jne     syntax_error
        mov     edi, S_CASE
        call    new_node
        mov     [r12], rax
        lea     r12, [rax+N.next]
        lea     r13, [rax+N.a]
        push    rax
.label: add     r15, T_size
        cmp     dword [r15], K_STRING
        jne     syntax_error
        mov     edi, S_LABEL
        call    new_node
        mov     [r13], rax
        lea     r13, [rax+N.next]
        mov     rcx, [r15+T.val]
        mov     [rax+N.val], rcx
        add     r15, T_size
        EXPECT  P_colon
        cmp     dword [r15], KW_case
        je      .label
        ; the statements of a case form a block
        mov     edi, S_BLOCK
        call    new_node
        pop     rcx
        mov     [rcx+N.b], rax
        lea     r13, [rax+N.a]
        push    rcx
.stmt:  mov     eax, [r15]
        cmp     eax, KW_case
        je      .case_end
        cmp     eax, P_rbrace
        je      .case_end
        call    parse_statement
        mov     [r13], rax
        lea     r13, [rax+N.next]
        mov     rcx, [rsp]
        mov     dword [rcx+N.flag], 1
        jmp     .stmt
.case_end:
        pop     rcx
        jmp     .case
.cases_done:
        add     r15, T_size
        EXPECT  P_rbrace
        mov     rax, rbx
        pop     r13
        pop     r12
        jmp     .r

parse_if:
        push    rbx
        call    deeper
        mov     edi, S_IF
        call    new_node
        mov     rbx, rax
        add     r15, T_size
        EXPECT  P_lparen
        call    parse_expr
        mov     [rbx+N.a], rax
        EXPECT  P_rparen
        call    parse_block
        mov     [rbx+N.b], rax
        cmp     dword [r15], KW_else
        jne     .r
        add     r15, T_size
        cmp     dword [r15], KW_if
        je      .elif
        call    parse_block
        jmp     .else
.elif:  call    parse_if
.else:  mov     [rbx+N.c], rax
.r:     dec     dword [depth]
        mov     rax, rbx
        pop     rbx
        ret

; parse_decl: const or let, without the semicolon
parse_decl:
        push    rbx
        xor     ebx, ebx
        cmp     dword [r15], KW_const
        sete    bl
        add     r15, T_size
        mov     edi, S_DECL
        call    new_node
        mov     [rax+N.flag], ebx
        mov     rbx, rax
        call    declarable
        mov     [rbx+N.val], rax
        mov     qword [rbx+N.c], -1
        cmp     dword [r15], P_colon
        jne     .init
        add     r15, T_size
        mov     eax, [r15+T.line]       ; an invalid type is reported at the type
        mov     [rbx+N.op], eax
        mov     eax, [r15+T.col]
        mov     [rbx+N.type], eax
        call    parse_type
        mov     [rbx+N.c], rax
.init:  EXPECT  P_assign
        call    parse_expr
        mov     [rbx+N.a], rax
        mov     rax, rbx
        pop     rbx
        ret

; parse_simple: assignment, ++, -- or call, without the semicolon
parse_simple:
        push    rbx
        push    r12
        mov     eax, [r15]
        cmp     eax, KW_try
        je      .call
        cmp     eax, K_IDENT
        jne     .conv
        cmp     dword [r15+T_size], P_lparen
        je      .call
        mov     rax, [r15+T.val]
        cmp     eax, W_alloc
        je      .call
        cmp     eax, W_wrap
        je      .call
        ; place
        mov     edi, E_NAME
        call    new_node
        mov     rbx, rax
        mov     rax, [r15+T.val]
        mov     [rbx+N.val], rax
        add     r15, T_size
        cmp     dword [r15], P_lbracket
        jne     .op
        mov     edi, E_INDEX
        call    new_node
        mov     [rax+N.a], rbx
        mov     rbx, rax
        add     r15, T_size
        call    parse_expr
        mov     [rbx+N.b], rax
        EXPECT  P_rbracket
.op:    mov     edi, S_ASSIGN
        call    new_node
        mov     r12, rax
        mov     [r12+N.a], rbx
        mov     eax, [r15]
        cmp     eax, P_inc
        je      .step
        cmp     eax, P_dec
        je      .step
        sub     eax, P_assign+1         ; -1 for a plain assignment
        cmp     eax, -1
        je      .value
        cmp     eax, OP_SHR
        ja      syntax_error
.value: mov     [r12+N.op], eax
        add     r15, T_size
        call    parse_expr
        jmp     .set
.step:  sub     eax, P_inc              ; OP_ADD or OP_SUB
        mov     [r12+N.op], eax
        mov     edi, E_INT
        call    new_node
        mov     qword [rax+N.val], 1
        mov     rcx, 0x3ff0000000000000
        mov     [rax+N.d], rcx
        add     r15, T_size
.set:   mov     [r12+N.b], rax
        mov     rax, r12
        jmp     .r
.conv:  lea     ecx, [rax-KW-1]         ; a conversion is also a call
        cmp     ecx, W_number-1
        ja      syntax_error
.call:  mov     edi, S_EXPR
        call    new_node
        mov     rbx, rax
        cmp     dword [r15], KW_try
        jne     .plain
        call    parse_unary
        jmp     .done
.plain: call    parse_call
.done:  mov     [rbx+N.a], rax
        mov     rax, rbx
.r:     pop     r12
        pop     rbx
        ret

; ---------------------------------------------------------------- expressions

parse_expr:
        push    rbx
        call    deeper
        mov     esi, 1
        call    parse_binary
        cmp     dword [r15], P_question
        jne     .r
        mov     rbx, rax
        mov     edi, E_COND
        call    new_node
        mov     [rax+N.a], rbx
        mov     rbx, rax
        add     r15, T_size
        call    parse_expr
        mov     [rbx+N.b], rax
        EXPECT  P_colon
        call    parse_expr
        mov     [rbx+N.c], rax
        mov     rax, rbx
.r:     dec     dword [depth]
        pop     rbx
        ret

; precedence of the tokens P_plus .. P_andand
precedence: db  9, 9, 10, 10, 10, 5, 3, 4, 8, 8, 6, 6, 7, 7, 7, 7, 1, 2

; parse_binary: esi = lowest precedence accepted
parse_binary:
        push    rbx
        push    r12
        push    r13
        mov     r12d, esi
        call    parse_unary
        mov     rbx, rax
.loop:  mov     eax, [r15]
        sub     eax, P_plus
        cmp     eax, P_andand-P_plus
        ja      .r
        lea     rcx, [precedence]
        movzx   r13d, byte [rcx+rax]
        cmp     r13d, r12d
        jb      .r
        mov     edx, eax
        mov     edi, E_BIN
        cmp     eax, OP_GE
        jbe     .node
        mov     edi, E_AND
        cmp     eax, P_andand-P_plus
        je      .node
        mov     edi, E_OR
.node:  call    new_node
        mov     [rax+N.op], edx
        mov     [rax+N.a], rbx
        mov     rbx, rax
        add     r15, T_size
        lea     esi, [r13+1]
        call    parse_binary
        mov     [rbx+N.b], rax
        jmp     .loop
.r:     mov     rax, rbx
        pop     r13
        pop     r12
        pop     rbx
        ret

parse_unary:
        push    rbx
        mov     eax, [r15]
        mov     edx, OP_NOT
        cmp     eax, P_not
        je      .op
        mov     edx, OP_INV
        cmp     eax, P_tilde
        je      .op
        cmp     eax, KW_try
        je      .try
        cmp     eax, P_minus
        jne     .postfix
        mov     eax, [r15+T_size]
        cmp     eax, K_INT
        je      .literal
        cmp     eax, K_FLOAT
        je      .literal
        mov     edx, OP_NEG
.op:    call    deeper
        mov     edi, E_UN
        call    new_node
        mov     [rax+N.op], edx
        mov     rbx, rax
        add     r15, T_size
        call    parse_unary
        mov     [rbx+N.a], rax
        dec     dword [depth]
        jmp     .node
.try:   mov     edi, E_TRY
        call    new_node
        mov     rbx, rax
        add     r15, T_size
        call    parse_call
        mov     [rbx+N.a], rax
.node:  mov     rax, rbx
        pop     rbx
        ret
.literal:
        pop     rbx
        jmp     parse_literal
.postfix:
        call    parse_primary
        mov     rbx, rax
        cmp     dword [r15], P_dot
        je      .length
        cmp     dword [r15], P_lbracket
        jne     .node
        mov     edi, E_INDEX
        call    new_node
        mov     [rax+N.a], rbx
        mov     rbx, rax
        add     r15, T_size
        call    parse_expr
        mov     [rbx+N.b], rax
        EXPECT  P_rbracket
        jmp     .node
.length:
        mov     edi, E_LEN
        call    new_node
        mov     [rax+N.a], rbx
        mov     rbx, rax
        add     r15, T_size
        EXPECT_WORD W_length
        jmp     .node

parse_primary:
        mov     eax, [r15]
        cmp     eax, P_lparen
        je      .paren
        cmp     eax, K_IDENT
        jne     .other
        cmp     dword [r15+T_size], P_lparen
        je      parse_call
        mov     rax, [r15+T.val]
        cmp     eax, W_alloc
        je      parse_call
        cmp     eax, W_wrap
        je      parse_call
        mov     edi, E_NAME
        call    new_node
        mov     rcx, [r15+T.val]
        mov     [rax+N.val], rcx
        add     r15, T_size
        ret
.paren: add     r15, T_size
        call    parse_expr
        EXPECT  P_rparen
        ret
.other: lea     ecx, [rax-KW-1]
        cmp     ecx, W_number-1
        jbe     parse_call
        ; falls into parse_literal

; parse_literal: [-] literal
parse_literal:
        push    rbx
        xor     ebx, ebx
        cmp     dword [r15], P_minus
        jne     .kind
        inc     ebx
        mov     eax, [r15+T_size]
        cmp     eax, K_INT
        je      .neg
        cmp     eax, K_FLOAT
        jne     syntax_error
.neg:   add     r15, T_size
.kind:  mov     eax, [r15]
        mov     edi, E_INT
        cmp     eax, K_INT
        je      .int
        mov     edi, E_FLOAT
        cmp     eax, K_FLOAT
        je      .float
        mov     edi, E_STRING
        cmp     eax, K_STRING
        je      .value
        mov     edi, E_BOOL
        cmp     eax, KW_true
        je      .true
        cmp     eax, KW_false
        jne     syntax_error
        call    new_node
        jmp     .r
.true:  call    new_node
        mov     qword [rax+N.val], 1
        jmp     .r
.value: call    new_node
        mov     rcx, [r15+T.val]
        mov     [rax+N.val], rcx
        jmp     .r
.int:   call    new_node
        mov     rcx, [r15+T.val]
        mov     [rax+N.val], rcx
        mov     ecx, [r15+T.flag]
        lea     ecx, [rbx+rcx*2]
        mov     [rax+N.flag], ecx
        mov     rcx, [r15+T.f]
        shl     rbx, 63
        or      rcx, rbx
        mov     [rax+N.d], rcx
        jmp     .pos
.float: call    new_node
        mov     rcx, [r15+T.val]
        shl     rbx, 63
        or      rcx, rbx
        mov     [rax+N.val], rcx
.pos:   test    rbx, rbx                ; a negative literal starts at its sign
        jz      .r
        mov     ecx, [r15-T_size+T.line]
        mov     [rax+N.line], ecx
        mov     ecx, [r15-T_size+T.col]
        mov     [rax+N.col], ecx
.r:     add     r15, T_size
        pop     rbx
        ret

; parse_call: name [<scalar>] ( arguments )
parse_call:
        push    rbx
        push    r12
        mov     eax, [r15]
        lea     ecx, [rax-KW-1]         ; conversions carry the type name
        cmp     ecx, W_number-1
        jbe     .name
        cmp     eax, K_IDENT
        jne     syntax_error
.name:  mov     edi, E_CALL
        call    new_node
        mov     rbx, rax
        mov     rax, [r15+T.val]
        mov     [rbx+N.val], rax
        add     r15, T_size
        cmp     eax, W_alloc
        je      .type
        cmp     eax, W_wrap
        jne     .args
.type:  EXPECT  P_lt
        call    parse_scalar
        mov     [rbx+N.c], rax
        EXPECT  P_gt
.args:  EXPECT  P_lparen
        lea     r12, [rbx+N.a]
        cmp     dword [r15], P_rparen
        je      .end
.arg:   cmp     dword [r15], KW_ref
        jne     .value
        ; the mark ref is only checked by the compiler written in Types
        add     r15, T_size
        cmp     dword [r15], K_IDENT
        jne     syntax_error
        cmp     dword [r15+T_size], P_comma
        je      .value
        cmp     dword [r15+T_size], P_rparen
        je      .value
        add     r15, T_size
        jmp     syntax_error
.value: call    parse_expr
        ; an argument is wrapped, because the expression's own link may be in use
        mov     rcx, rax
        push    rcx
        mov     edi, S_EXPR
        call    new_node
        pop     rcx
        mov     [rax+N.a], rcx
        mov     [r12], rax
        lea     r12, [rax+N.next]
        cmp     dword [r15], P_comma
        jne     .end
        add     r15, T_size
        jmp     .arg
.end:   EXPECT  P_rparen
        mov     rax, rbx
        pop     r12
        pop     rbx
        ret

; parse_register: a register accepted in raw x64. Returns eax = number | size << 8,
; with size 1, 4 or 8.
parse_register:
        call    register_at
        test    eax, eax
        js      .bad
        add     r15, T_size
        ret
.bad:   mov     edi, 701
        jmp     fail_token

; register_at: the register named by the current token, or eax = -1
register_at:
        push    rbx
        cmp     dword [r15], K_IDENT
        jne     .no
        mov     esi, [r15+T.pos]
        add     rsi, [src]
        mov     ecx, [r15+T.len]
        cmp     ecx, 4
        ja      .no
        xor     eax, eax                ; the name as a zero-padded dword
        mov     edx, ecx
.sl:    shl     eax, 8
        mov     al, [rsi+rdx-1]
        dec     edx
        jnz     .sl
        lea     rbx, [registers]
.f:     cmp     dword [rbx], 0
        je      .no
        cmp     [rbx], eax
        je      .yes
        add     rbx, 8
        jmp     .f
.yes:   mov     eax, [rbx+4]
        pop     rbx
        ret
.no:    mov     eax, -1
        pop     rbx
        ret

%macro REG 3
        dd      %1, %2 | %3 << 8
%endmacro
        align   8
registers:
        REG 'rax', 0, 8
        REG 'rcx', 1, 8
        REG 'rdx', 2, 8
        REG 'r8', 8, 8
        REG 'r9', 9, 8
        REG 'r10', 10, 8
        REG 'r11', 11, 8
        REG 'eax', 0, 4
        REG 'ecx', 1, 4
        REG 'edx', 2, 4
        REG 'r8d', 8, 4
        REG 'r9d', 9, 4
        REG 'r10d', 10, 4
        REG 'r11d', 11, 4
        REG 'al', 0, 1
        REG 'cl', 1, 1
        REG 'dl', 2, 1
        REG 'r8b', 8, 1
        REG 'r9b', 9, 1
        REG 'r10b', 10, 1
        REG 'r11b', 11, 1
        dd      0, 0
