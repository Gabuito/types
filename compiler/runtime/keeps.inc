; What each answer of a server keeps alive. The collector visits first what the server reaches, and then each answer, and
; counts the bytes of what nobody before it reached. Who asks for it is std/internal/answers.ty.

        ENTRY   answer_here             ; in the order of defs.ty
        ENTRY   measure
        align   ENTRY_SIZE, db 0xcc

; #answer(a, state): void. From here on, what runs here is of the answer a, or of none if it is 0. If state is not 0, this is
; for the `async` task with that state, before it starts.
answer_here:
        mov     rcx, [rsp+8]            ; a
        HEAP    r11, .far, .got
        test    rax, rax
        jnz     .other
        THREAD  r10
        mov     r8, [r11+HP_GIVEN]
        add     r8, [r11+HP_SINCE]
        mov     r9, [r10+TH_ANSWER]     ; the one around it, or 0
        test    r9, r9
        jz      .first
        mov     rdx, [r11+HP_MEASURE]
        sub     rdx, r8
        mov     [r9+A_LEFT], rdx
.first: mov     [r10+TH_ANSWER], rcx
        or      rdx, -1
        test    rcx, rcx
        jz      .set
        mov     [rcx+A_HEAP], r11
        cmp     qword [rcx+A_STACK], 1
        jne     .left
        lea     rdx, [rsp+16]
        mov     [rcx+A_STACK], rdx
        call    stack_room
        push    rcx                     ; What the one before left in the stack would count for this one, where it does not
        push    rdi                     ; write before it is measured. This is most of it.
        mov     ecx, 4096 / 8
        lea     rdi, [rsp-4096]
        xor     eax, eax
        rep     stosq
        pop     rdi
        pop     rcx
.left:  mov     rdx, [rcx+A_LEFT]
        add     rdx, r8
.set:   mov     [r11+HP_MEASURE], rdx
        ret
.other: mov     [rcx+A_HEAP], r11
        mov     [rax+TH_ANSWER], rcx
        ret
        HEAP_FAR r11, .far, .got

; #measure(): void. Collects, and adds to A_KEEPS of each answer what it keeps.
measure:
        push    rbx
        HEAP    rbx, .far, .got
        IN_TASK 44                      ; stack_room
        lea     rax, [count_roots]
        mov     [rbx+HP_COUNTS], rax
        call    gc_collect.has_room
        mov     qword [rbx+HP_COUNTS], 0
        pop     rbx
        ret
        HEAP_FAR rbx, .far, .got

; count_roots: in gc_collect, with its registers, in the place of all the marking
count_roots:
        mov     rax, [rbx+HP_KEPT]
        call    gc_mark
        lea     rax, [rsp+8]
        push    rax                     ; where the stack that runs is in use from
        push    qword 0                 ; 1 = the answers
.pass:  THREAD  r10
        mov     rdi, [rsp+8]
        mov     rdx, [rbx+HP_STACK]
        mov     rcx, [r10+TH_ANSWER]
        call    .stack
        push    qword [rbx+HP_FIBERS]
.fiber: mov     rax, [rsp]
        test    rax, rax
        jz      .passed
        THREAD  r10
        cmp     rax, [r10+TH_FIBER]
        je      .next
        mov     rdi, [rax+F_RSP]
        mov     rdx, [rax+F_END]
        mov     rcx, [rax+F_STATE]
        mov     rcx, [rcx+TH_ANSWER]
        call    .stack_below
.next:  mov     rax, [rsp]
        mov     rax, [rax+F_NEXT]
        mov     [rsp], rax
        jmp     .fiber
.passed:
        pop     rax
        xor     qword [rsp], 1
        jnz     .pass
        add     rsp, 16
        ret

; The stack from rdi to rdx, of the answer rcx: in this pass, the part of the server or the other one. .stack_below is with
; one word more in the stack.
.stack: mov     rax, [rsp+8]
        jmp     .part
.stack_below:
        mov     rax, [rsp+16]
.part:  mov     r8, rdi                 ; where the part of the server starts
        test    rcx, rcx
        jz      .split
        mov     r8, [rcx+A_STACK]
        cmp     r8, rdi
        jb      .whole
        cmp     r8, rdx
        jb      .split
.whole: mov     r8, rdx
.split: test    rax, rax
        jnz     .answer
        mov     rdi, r8
        push    rdx
.word:  cmp     rdi, [rsp]
        jae     .server_end
        mov     rax, [rdi]
        add     rdi, 8
        mov     rcx, rax
        sub     rcx, r12
        cmp     rcx, r13
        jae     .far
        call    gc_root
        jmp     .word
.far:   cmp     qword [rbx+HP_RANGED], 0
        je      .word
        SHARED  1                       ; share_mark
        jmp     .word
.server_end:
        pop     rdx
        call    gc_drain
        jmp     gc_missed

.answer:
        cmp     rdi, r8
        jae     .nothing
        push    rcx
        push    r8
        mov     qword [rbx+HP_KEEPS], 0
.its_word:
        cmp     rdi, [rsp]
        jae     .answer_end
        mov     rax, [rdi]
        add     rdi, 8
        mov     rcx, rax
        sub     rcx, r12
        cmp     rcx, r13
        jae     .its_far
        call    count_root
        jmp     .its_word
.its_far:
        cmp     qword [rbx+HP_RANGED], 0
        je      .its_word
        SHARED  1
        jmp     .its_word
.answer_end:
        call    count_drain
        call    count_missed
        pop     r8
        pop     rcx
        mov     rax, [rbx+HP_KEEPS]
        add     [rcx+A_KEEPS], rax
.nothing:
        ret

%undef COUNTING
%undef GC
%define COUNTING 1
%define GC(name) count_ %+ name
%include "mark.inc"
