; Structures, codes and macros shared by all parts of the compiler.

; ---------------------------------------------------------------- limits
%define MAX_NAMES 0x8000
%define HASH_SIZE 0x10000
%define MAX_LABELS 0x10000
%define MAX_TEMPS  0x2000
%define MAX_FIXES  0x20000

; ---------------------------------------------------------------- types
; An array type is its element type plus one of the modes below.
%define TY_VOID   0
%define TY_I8     1
%define TY_I16    2
%define TY_I32    3
%define TY_I64    4
%define TY_U8     5
%define TY_U16    6
%define TY_U32    7
%define TY_U64    8
%define TY_USIZE  9
%define TY_F64    10
%define TY_BOOL   11
%define TY_STRING 12
%define TY_EXIT   13            ; result of main: a union of exit codes
%define TY_OWN    0x20
%define TY_REF    0x40
%define TY_RO     0x60          ; ref readonly
%define TY_MODE   0x60
%define TY_ELEM   0x1f

; ---------------------------------------------------------------- tokens
struc T
.kind:  resd 1
.line:  resd 1
.col:   resd 1
.pos:   resd 1                  ; offset in the source
.len:   resd 1
.flag:  resd 1                  ; integer: 1 = does not fit in 64 bits
.val:   resq 1                  ; integer value, f64 bits, name number or string object
.f:     resq 1                  ; integer read as f64
endstruc

%define K_EOF     0
%define K_IDENT   1
%define K_INT     2
%define K_FLOAT   3
%define K_STRING  4

%assign k 16
%macro PUNCT 1-*
  %rep %0
    %assign P_%1 k
    %assign k k+1
    %rotate 1
  %endrep
%endmacro
        PUNCT lparen, rparen, lbrace, rbrace, lbracket, rbracket, semi, colon, comma, dot, question
        ; binary operators, in the order of the operator codes
        PUNCT plus, minus, star, slash, percent, amp, bar, caret, shl, shr
        PUNCT eq, ne, lt, le, gt, ge
        PUNCT oror, andand
        PUNCT assign
        ; compound assignments, in the order of the operator codes
        PUNCT aplus, aminus, astar, aslash, apercent, aamp, abar, acaret, ashl, ashr
        PUNCT inc, dec, not, tilde

%define OP_ADD 0
%define OP_SUB 1
%define OP_MUL 2
%define OP_DIV 3
%define OP_MOD 4
%define OP_AND 5
%define OP_OR  6
%define OP_XOR 7
%define OP_SHL 8
%define OP_SHR 9
%define OP_EQ  10
%define OP_NE  11
%define OP_LT  12
%define OP_LE  13
%define OP_GT  14
%define OP_GE  15
%define OP_NEG 16
%define OP_NOT 17
%define OP_INV 18

; Reserved words. The token kind is KW + name number, and the first names are the scalar
; types, so that their name number is also their type code.
%define KW 64
%macro WORDS 1
  %1 i8
  %1 i16
  %1 i32
  %1 i64
  %1 u8
  %1 u16
  %1 u32
  %1 u64
  %1 usize
  %1 f64
  %1 boolean
  %1 string
  %1 number
  %1 void
  %1 own
  %1 ref
  %1 readonly
  %1 any
  %1 class
  %1 extends
  %1 Error
  %1 export
  %1 const
  %1 let
  %1 function
  %1 raw
  %1 throws
  %1 uses
  %1 if
  %1 else
  %1 while
  %1 for
  %1 break
  %1 continue
  %1 return
  %1 throw
  %1 new
  %1 try
  %1 catch
  %1 switch
  %1 case
  %1 in
  %1 true
  %1 false
%endmacro
; Predefined names: ordinary identifiers that cannot be declared again. From main on, they are
; free for the program to use, except the last ten, and only listed here to have known numbers.
%macro PREDEFINED 1
  %1 alloc
  %1 wrap
  %1 free
  %1 print
  %1 write
  %1 readInput
  %1 readInputPart
  %1 bitsOf
  %1 OutOfMemory
  %1 ReadFailed
  %1 main
  %1 length
  %1 kind
  %1 x64
  %1 readArguments
  %1 readFile
  %1 writeFile
  %1 writeOutput
  %1 writeError
  %1 runProgram
  %1 sendOutput
  %1 WriteFailed
  %1 RunFailed
  %1 InputTooLong
%endmacro
; The last ten are the host functions, their errors and one of readInput. A host function is checked and called
; like a function of the program; only its body is in the runtime (see names.inc).
%define FIRST_HOST W_readArguments
%define LAST_HOST  W_InputTooLong

%assign n 1
%macro WORDNUM 1
  %assign W_%1 n
  %assign KW_%1 KW+n
  %assign n n+1
%endmacro
        WORDS WORDNUM
%assign LAST_WORD n-1
%macro PRENUM 1
  %assign W_%1 n
  %assign n n+1
%endmacro
        PREDEFINED PRENUM

; ---------------------------------------------------------------- names
struc NM
.ptr:   resq 1
.len:   resq 1
.sym:   resq 1                  ; global with this name: function, constant or error
.hash:  resq 1
endstruc

; ---------------------------------------------------------------- syntax tree
struc N
.kind:  resd 1
.type:  resd 1
.line:  resd 1
.col:   resd 1
.a:     resq 1
.b:     resq 1
.c:     resq 1
.d:     resq 1
.next:  resq 1
.val:   resq 1
.op:    resd 1
.flag:  resd 1
.mask:  resq 1                  ; own variables to release where paths meet
endstruc

%assign n 1
%macro NODES 1-*
  %rep %0
    %assign %1 n
    %assign n n+1
    %rotate 1
  %endrep
%endmacro
; expressions
;   E_INT    val = magnitude, flag bit 0 = negative, bit 1 = too large, d = value as f64
;   E_FLOAT  val = f64 bits, sign included
;   E_NAME   val = name, d = symbol
;   E_BIN    op, a, b          E_UN     op, a
;   E_COND   a ? b : c         E_TRY    a = call
;   E_INDEX  a[b]              E_LEN    a.length
;   E_CALL   val = name, a = arguments, c = type argument, d = function
        NODES E_INT, E_FLOAT, E_BOOL, E_STRING, E_NAME, E_BIN, E_UN, E_AND, E_OR, E_COND
        NODES E_TRY, E_INDEX, E_LEN, E_CALL
; statements
;   S_DECL   val = name, c = type or -1, a = initial value, flag 1 = const, d = symbol
;   S_ASSIGN a = place, b = value, op = operator or -1
;   S_LOOP   a = first, b = condition, c = step, d = body
;   S_TRY    a = block, b = cases, val = catch name
;   S_CASE   a = labels (S_LABEL), b = statements, flag 1 = has statements
        NODES S_BLOCK, S_DECL, S_ASSIGN, S_EXPR, S_IF, S_LOOP, S_BREAK, S_CONTINUE
        NODES S_RETURN, S_THROW, S_TRY, S_CASE, S_LABEL

; ---------------------------------------------------------------- symbols
struc S
.name:  resq 1
.kind:  resd 1
.type:  resd 1
.const: resd 1                  ; 1 = cannot be assigned
.region: resd 1                 ; loops and try blocks around the declaration
.weight: resq 1                 ; estimated uses, for register allocation
.prev:  resq 1                  ; previous symbol in scope
.all:   resq 1                  ; next symbol of the same function
.bit:   resd 1                  ; own variables: number inside the function
.reg:   resd 1                  ; register, or -1 when in the frame
.slot:  resq 1                  ; displacement from rbp
.node:  resq 1                  ; constant: its literal; function: F structure
.err:   resd 1                  ; error: its number
.home:  resd 1                  ; parameter: displacement where the caller left it
endstruc
%define SY_LOCAL 0
%define SY_CONST 1
%define SY_FUNC  2
%define SY_ERROR 3
%define SY_PRE   4

; ---------------------------------------------------------------- functions
struc F
.name:  resq 1
.next:  resq 1
.line:  resd 1
.col:   resd 1
.export: resd 1
.raw:   resd 1
.ret:   resd 1
.nparam: resd 1
.params: resq 1                 ; first parameter symbol, linked by S.all
.hasthrows: resd 1
.hasuses: resd 1
.throwdecl: resq 1              ; error masks
.throws: resq 1
.usesdecl: resq 1               ; effect masks
.uses:  resq 1
.exits: resq 2                  ; main: accepted exit codes, one bit each
.body:  resq 1
.scope: resq 1                  ; last parameter symbol, for lookups
.calls: resq 1                  ; list of C
.syms:  resq 1                  ; every symbol, linked by S.all
.addr:  resq 1                  ; address of its code
.size:  resq 1
.tok:   resq 1                  ; raw: first token of the body
.retreg: resd 1
.hosterr: resd 1                ; host function: the error it throws, or 0
endstruc

struc C                         ; one call, for the deduction of throws and uses
.next:  resq 1
.func:  resq 1
.caught: resq 1
endstruc

%define FX_IN    1              ; effects
%define FX_OUT   2
%define FX_SSE42 4
%define FX_ARGS  8
%define FX_READ  16
%define FX_WRITE 32
%define FX_ERR   64
%define FX_RUN   128
%define ERR_MEMORY 1            ; predefined errors
%define ERR_READ   2

; ---------------------------------------------------------------- macros
%macro EXPECT 1                 ; r15 = current token
        cmp     dword [r15], %1
        jne     syntax_error
        add     r15, T_size
%endmacro

%macro EXPECT_WORD 1            ; a word that is not reserved, by name number
        cmp     dword [r15], K_IDENT
        jne     syntax_error
        cmp     dword [r15+T.val], %1
        jne     syntax_error
        add     r15, T_size
%endmacro

; FAIL code, node: report an error at a node, with the name it carries as message
%macro FAIL 2
        mov     rsi, %2
        mov     edi, %1
        jmp     fail_node
%endmacro

%macro LIMIT 1                  ; the program needs something the seed does not support
        lea     rsi, [%%m]
        jmp     fail_limit
%%m:    db      %1, 0
%endmacro
