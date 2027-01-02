; `copy b`: a duplicate of an object and of everything that it reaches, with the same links.
;
; While it works, the word of an old object with its kind has the address of the new one. The kind
; is in the new object, and goes back at the end. So a collection cannot happen in the middle: if it
; is time for one, it comes before. If memory ends, the collector gives up (HP_COPYING), everything
; is put back, it collects, and the work starts again. If there is still no memory, there is none.
;
; Three passes over a list of the old objects: make the new ones, which fills the list; change the
; references in them; put the old ones back. No recursion, so a long list needs no stack.

; An address of a new object cannot be mistaken for a kind: what comes before B_DATA in a block is
; not an object, and the low 16 bits of a kind are less than that.
%define PAGE_OLDS    1021               ; objects in each piece of the list
%define PG_BEFORE    0                  ; the piece before it
%define PG_USED      16
%define PG_AFTER     24                 ; the piece after it
%define PG_OLDS      32
%define IMAGE        0x400000           ; no executable starts before this
%define PG_SIZE      (PG_OLDS + PAGE_OLDS*8)
; Constants of the program are not in the heap and cannot be written: there is a list of objects
; that stand for them. They end as empty arrays, which is what the collector may still find.
%define ST_BEFORE    16
%define ST_OLD       24
%define ST_SIZE      32

; graph_copy: rax = a reference that can be null. Rbx = heap, r12 = last piece of the list,
; r13 = list of constants, r14 = piece being read, r15 = place in it, rbp = 1 in the second attempt.
graph_copy:
        test    al, 1
        jnz     .same
        test    rax, rax
        jnz     .start
.same:  ret
.start: HEAP    rcx, .near, .kept
        cmp     qword [rcx+HP_FOREIGN], 0
        je      .own
        SHARED  4                       ; cross_here: some of it can be of others, who may be reading it
        ret
        HEAP_FAR rcx, .near, .kept
.own:   IN_TASK 44                      ; stack_room
        push    rbx
        push    rbp
        push    rsi
        push    rdi
        push    r12
        push    r13
        push    r14
        push    r15
        push    rax                     ; what is copied is a root in the collection
        HEAP    rbx, .far, .got
        xor     ebp, ebp
        mov     rax, [rbx+HP_SINCE]     ; if it is time to collect, now is better than in the middle
        cmp     rax, [rbx+HP_TRIGGER]
        jb      .in_time
        call    gc_collect
.in_time:
        call    gc_due
        jnc     exhausted
        push    qword [rbx+HP_TRIGGER]
        push    qword [rbx+HP_STRESS]
        mov     rax, -1
        mov     [rbx+HP_TRIGGER], rax
.again: xor     r12d, r12d
        xor     r13d, r13d
        mov     [rbx+HP_PAGE], r12
        mov     [rbx+HP_COPYING], rsp
        call    .page
        mov     r14, r12
        mov     rax, [rsp+16]
        call    .twin
        push    rax                     ; the copy
        call    .links
        call    .restore
        pop     rax
        mov     qword [rbx+HP_COPYING], 0
        pop     qword [rbx+HP_STRESS]
        pop     qword [rbx+HP_TRIGGER]
        pop     rcx
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbp
        pop     rbx
        ret
        HEAP_FAR rbx, .far, .got

; The collector comes here, with the stack of .again, if it would collect in the middle.
.stopped:
        mov     r12, [rbx+HP_PAGE]
        call    .restore
        mov     qword [rbx+HP_COPYING], 0
        test    ebp, ebp
        jnz     .lost
        inc     ebp
.retry: mov     qword [rbx+HP_STRESS], 0
        call    gc_give.all             ; what is free in small pieces can be what is missing
        mov     rax, [rbx+HP_TRIGGER]
        mov     [rsp+8], rax
        mov     rax, -1
        mov     [rbx+HP_TRIGGER], rax
        jmp     .again

.lost:  mov     eax, BLOCK
        call    gc_relief
        jc      .retry
        pop     qword [rbx+HP_STRESS]
        pop     qword [rbx+HP_TRIGGER]
        jmp     exhausted

; Another piece for the list
.page:  mov     eax, PG_SIZE
        call    gc_alloc
        mov     [rax+PG_BEFORE], r12
        mov     qword [rax+OBJ_KIND], KIND_LEAF
        mov     qword [rax+PG_USED], 0
        mov     qword [rax+PG_AFTER], 0
        test    r12, r12
        jz      .only
        mov     [r12+PG_AFTER], rax
.only:  mov     r12, rax
        mov     [rbx+HP_PAGE], rax
        ret

; Rax = a reference to something old, or what is in the place of one. Returns the new one, which is
; made here the first time and still has the references of the old one.
.twin:  test    al, 1
        jnz     .it
        test    rax, rax
        jz      .it
        mov     rcx, rax
        sub     rcx, [rbx+HP_BASE]
        mov     rdx, [rbx+HP_BLOCKS]
        shl     rdx, 16
        cmp     rcx, rdx
        jae     .constant
        mov     rcx, [rax+OBJ_KIND]
        cmp     cx, B_DATA
        jae     .made
        test    ecx, ecx                ; text and boxed numbers never change
        jnz     .new
.it:    ret
.made:  mov     rax, rcx
        ret
.new:   push    rsi
        mov     rsi, rax
        cmp     qword [r12+PG_USED], PAGE_OLDS
        jb      .room
        call    .page
.room:  mov     rax, rsi
        call    .clone
        cmp     byte [rsi+OBJ_KIND], KIND_ARRAY
        jb      .known
        push    rax
        mov     rax, [rsi+ARR_STORAGE]
        test    rax, rax
        jz      .empty
        call    .clone
.empty: pop     rcx
        mov     [rcx+ARR_STORAGE], rax
        mov     rax, rcx
.known: mov     [rsi+OBJ_KIND], rax     ; nothing from here on can stop
        mov     rcx, [r12+PG_USED]
        mov     [r12+rcx*8+PG_OLDS], rsi
        inc     qword [r12+PG_USED]
        pop     rsi
        ret

; Rax = an object of the heap. Returns another with the same bytes, which are all those of its slot.
.clone: push    rsi
        push    rdi
        mov     rsi, rax
        and     rax, -BLOCK
        mov     rax, [rax+B_SIZE]
        push    rax
        call    gc_alloc
        pop     rcx
        mov     rdi, rax
        cmp     rcx, 512
        ja      .large
.small: movdqa  xmm0, [rsi+rcx-16]
        movdqa  [rdi+rcx-16], xmm0
        sub     rcx, 16
        jnz     .small
        jmp     .cloned
.large: push    rax
        add     rcx, 7
        shr     rcx, 3
        rep     movsq
        pop     rax
.cloned:
        pop     rdi
        pop     rsi
        ret

; The same for a constant of the program: a text, or an array of numbers or texts, whose storage has
; its size in bytes in the place where objects count their references.
.constant:
        cmp     rax, IMAGE              ; or the kind of an object of a union, which is a small number
        jb      .it
        cmp     dword [rax+OBJ_KIND], KIND_LEAF
        je      .it
        mov     rcx, r13
.look:  test    rcx, rcx
        jz      .first
        cmp     [rcx+ST_OLD], rax
        je      .found
        mov     rcx, [rcx+ST_BEFORE]
        jmp     .look
.found: mov     rax, [rcx+OBJ_KIND]
        ret
.first: push    rsi
        push    rdi
        push    rax
        cmp     qword [r12+PG_USED], PAGE_OLDS
        jb      .place
        call    .page
.place: mov     eax, ST_SIZE
        call    gc_alloc
        mov     rsi, [rsp]
        mov     qword [rax], 0
        mov     qword [rax+OBJ_KIND], KIND_LEAF
        mov     [rax+ST_BEFORE], r13
        mov     [rax+ST_OLD], rsi
        mov     r13, rax
        mov     eax, ARR_SIZE
        call    gc_alloc
        mov     rcx, [rsi]
        mov     [rax], rcx
        mov     rcx, [rsi+OBJ_KIND]
        mov     [rax+OBJ_KIND], rcx
        mov     qword [rax+ARR_STORAGE], 0
        mov     rcx, [rsi+ARR_CAPACITY]
        mov     [rax+ARR_CAPACITY], rcx
        push    rax
        mov     rsi, [rsi+ARR_STORAGE]
        test    rsi, rsi
        jz      .none
        mov     eax, [rsi+OBJ_TRACED]
        call    gc_alloc
        mov     rdi, rax
        mov     ecx, [rsi+OBJ_TRACED]
        mov     rdx, rax
        rep     movsb
        mov     dword [rdx+OBJ_TRACED], 0
        mov     rcx, [rsp]
        mov     [rcx+ARR_STORAGE], rdx
.none:  pop     rax
        pop     rcx
        pop     rdi
        pop     rsi
        mov     [r13+OBJ_KIND], rax
        mov     rcx, [r12+PG_USED]      ; its elements may be constants too
        mov     [r12+rcx*8+PG_OLDS], r13
        inc     qword [r12+PG_USED]
        ret

; Changes the references of the new objects, in the order in which they were made. R14 = first piece.
.links: push    rsi
        push    rdi
        xor     r15d, r15d
.object:
        cmp     r15, [r14+PG_USED]
        jb      .one
        mov     r14, [r14+PG_AFTER]
        xor     r15d, r15d
        test    r14, r14
        jnz     .object
        jmp     .linked
.one:   mov     rsi, [r14+r15*8+PG_OLDS]
        inc     r15
        mov     rsi, [rsi+OBJ_KIND]     ; the new one
        cmp     byte [rsi+OBJ_KIND], KIND_OBJECT
        jb      .object
        jne     .array
        mov     edi, [rsi+OBJ_TRACED]
.field: dec     edi
        js      .object
        jz      .zero
        mov     rax, [rsi+rdi*8+8]
        call    .twin
        mov     [rsi+rdi*8+8], rax
        jmp     .field
.zero:  mov     rax, [rsi]
        call    .twin
        mov     [rsi], rax
        jmp     .object
.array: cmp     byte [rsi+OBJ_KIND], KIND_REFS
        jne     .object
        mov     rdi, [rsi]
        mov     rsi, [rsi+ARR_STORAGE]
.element:
        dec     rdi
        js      .object
        mov     rax, [rsi+rdi*8+OBJ_DATA]
        call    .twin
        mov     [rsi+rdi*8+OBJ_DATA], rax
        jmp     .element
.linked:
        pop     rdi
        pop     rsi
        ret

; The old objects get their kinds back. R12 = last piece of the list, or 0.
.restore:
        test    r12, r12
        jz      .restored
        mov     rcx, [r12+PG_USED]
.back:  dec     rcx
        js      .piece
        mov     rax, [r12+rcx*8+PG_OLDS]
        mov     rdx, [rax+OBJ_KIND]
        mov     rdx, [rdx+OBJ_KIND]
        mov     [rax+OBJ_KIND], rdx
        jmp     .back
.piece: mov     r12, [r12+PG_BEFORE]
        jmp     .restore
.restored:
        ret
