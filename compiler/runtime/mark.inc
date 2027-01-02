; The marking of the collector. Heap.inc has it, and keeps.inc once more, which also adds the size of each object that it
; marks to HP_KEEPS: COUNTING is 1 there. The names start with gc_ and with count_.
; gc_root: marks the object at rax, if there is one. Rcx = distance from the first block.
GC(root):
        movzx   r8d, ax                 ; offset in the block
        mov     r10, rcx
        shr     r10, 16
        mov     al, [rsi+r10]
        sub     r8d, B_DATA
        jb      .no
        cmp     al, BS_LARGE
        je      .large
        cmp     al, BS_SLOTS
        jne     .no
        shl     r10, 16
        add     r10, r12                ; the block
        mov     eax, r8d
        xor     edx, edx
        div     dword [r10+B_SIZE]
        test    edx, edx
        jnz     .no
        lea     rax, [rcx+r12]
        cmp     rax, [r10+B_CURSOR]
        jb      GC(mark)
        cmp     rax, [r10+B_END]
        jae     .no
        add     r10, [rbx+HP_USED]
        movzx   ecx, ax
        shr     ecx, 4
        mov     edx, ecx
        shr     edx, 6
        mov     rdx, [r10+rdx*8]
        bt      rdx, rcx
        jc      GC(mark)
.no:    ret
.large: lea     rax, [rcx+r12]
        test    r8d, r8d
        jz      GC(mark)
        ret

; gc_mark: rax = what may be a reference. Marks the object and leaves it on the mark stack if
; it has references of its own. Changes rcx, rdx, r8 and r9.
        align   16, db 0xcc
GC(mark):
        mov     rcx, rax
        sub     rcx, r12
        cmp     rcx, r13                ; also 0, and memory of others, which is not ours to mark
        jae     .far
        test    al, 1
        jnz     .r
        movzx   edx, ax
        shr     edx, 4
        and     rcx, -BLOCK
        add     rcx, r12
        add     rcx, r14
        mov     r8d, edx
        shr     r8d, 6
        mov     r9, [rcx+r8*8]
        bts     r9, rdx
        jc      .r
        mov     [rcx+r8*8], r9
%if COUNTING
        mov     rcx, rax
        and     rcx, -BLOCK
        mov     rcx, [rcx+B_SIZE]
        add     [rbx+HP_KEEPS], rcx
%endif
        cmp     byte [rax+OBJ_KIND], KIND_LEAF
        je      .r
        cmp     r15, rbp
        jae     .missed
        mov     [r15], rax
        mov     qword [r15+8], 0        ; elements already seen
        add     r15, 16
.r:     ret
.far:   cmp     qword [rbx+HP_RANGED], 0
        je      .r
        SHARED  1
        ret
.missed:
%if WINDOWS
        call    mark_more
        jc      .full
        mov     [r15], rax
        mov     qword [r15+8], 0
        add     r15, 16
        ret
.full:
%endif
        mov     qword [rbx+HP_MISSED], 1
        ret


; gc_drain: marks everything that is reached from the mark stack
GC(drain):
        push    rsi
        push    rdi
.pop:   cmp     r15, [rbx+HP_STACKED]
        je      .r
        sub     r15, 16
        mov     rsi, [r15]
        mov     rdi, [r15+8]
        cmp     byte [rsi+OBJ_KIND], KIND_OBJECT
        jne     .array
        mov     edi, [rsi+OBJ_TRACED]
        test    edi, edi
        jz      .pop
.field: dec     edi
        jz      .first
        mov     rax, [rsi+rdi*8+8]
        call    GC(mark)
        jmp     .field
.first: mov     rax, [rsi]
        call    GC(mark)
        jmp     .pop
.array: mov     r10, [rsi+ARR_STORAGE]
        test    rdi, rdi
        jnz     .elements
        mov     rax, r10
        call    GC(mark)
        cmp     byte [rsi+OBJ_KIND], KIND_REFS
        jne     .pop
.elements:
        mov     r11, [rsi]
        lea     rax, [rdi+256]
        cmp     r11, rax
        jbe     .few
        mov     r11, rax                ; the others wait
        mov     [r15], rsi
        mov     [r15+8], rax
        add     r15, 16
.few:   cmp     rdi, r11
        jae     .pop
        mov     rax, [r10+rdi*8+OBJ_DATA]
        call    GC(mark)
        inc     rdi
        jmp     .few
.r:     pop     rdi
        pop     rsi
        ret

; gc_missed: when the mark stack was full, looks again inside everything already marked, until
; nothing is missing. The mark stack never grows, whatever the shape of the data.
GC(missed):
        push    rsi
        push    rdi
.again: cmp     qword [rbx+HP_MISSED], 0
        je      .r
        mov     qword [rbx+HP_MISSED], 0
        xor     r10d, r10d
.block: cmp     r10, [rbx+HP_TOP]
        jae     .again
        mov     rcx, [rbx+HP_TABLE]
        mov     al, [rcx+r10]
        mov     rsi, r10
        shl     rsi, 16
        add     rsi, r12
        lea     rdi, [rsi+B_DATA]
        inc     r10
        cmp     al, BS_LARGE
        je      .large
        cmp     al, BS_SLOTS
        jne     .block
.slot:  call    .look
        add     rdi, [rsi+B_SIZE]
        cmp     rdi, [rsi+B_END]
        jb      .slot
        jmp     .block
.large: call    .look
        jmp     .block
.look:  movzx   ecx, di
        shr     ecx, 4
        mov     edx, ecx
        shr     edx, 6
        lea     rax, [rsi+r14]
        mov     rdx, [rax+rdx*8]
        bt      rdx, rcx
        jnc     .skip
        cmp     byte [rdi+OBJ_KIND], KIND_LEAF
        je      .skip
        mov     [r15], rdi
        mov     qword [r15+8], 0
        add     r15, 16
        push    r10
        call    GC(drain)
        pop     r10
.skip:  ret
.r:     pop     rdi
        pop     rsi
        ret

