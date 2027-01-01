; Threads that the program opens, areas that are not of a thread, and what several areas share.
;
; A pack is a piece of memory outside of every heap with a copy of some objects: what a thread gives to another, and
; what is shared. Nobody changes the objects in it. It counts who has it, and the last one to let it go frees it.
; A large area that `region` built is not copied: the pack then only says where it is.
;
; A handle is an object of a heap, or of a pack, that has one of those counts. That is what a `Shared` or an
; `Atomic` is for the program. Each heap has the list of its handles, and a collection that finds no mark on one lets
; go of what it has. What a program reads in a pack has no handle of its own: the collector finds which one leads there.

%define KIND_SHARE   0x200              ; a handle. For the collector, a leaf
%define KIND_PACKED  0x400              ; an object in a pack: its size is in the 16 bytes before it
%define KIND_VIEW    0x800              ; an array of a pack with some elements of another: ARR_STORAGE is in the middle of the
                                        ; elements of that one, and ARR_CAPACITY has the bytes from there on
%define SH_ROOT      0                  ; the object that it stands for, or where the value of an `Atomic` is
%define SH_PACK      16
%define SH_NEXT      24                 ; the next one in the list
%define SH_SIZE      32

%define PK_COUNT     0                  ; how many have it
%define PK_KIND      8                  ; what else goes away with it:
%define PACK_ONLY    0                  ; nothing,
%define PACK_AREA    1                  ; what was a heap, where its objects are,
%define PACK_CONTROL 2                  ; what a `Mutex` or a `Channel` has: see CT_...,
%define PACK_CLOSES  3                  ; a file or a connection, in the first field of its root,
%define PACK_FREES   4                  ; or there, an array of `alloc`. The bytes of an element are in the bits from 8 on
%define PK_LEADS     12                 ; 4 bytes: not 0 if one of its handles leads to a `Mutex` or a `Channel`, also through others
%define PK_HANDLES   16                 ; the handles in it
%define PK_START     24                 ; where its objects are: all zeros if it has none
%define PK_END       32
%define PK_NEXT      40                 ; while packs are freed, and in the list of a `Mutex` or `Channel`
%define PK_SERIAL    40                 ; of one with handles, its number, or 0 until weigh needs it
%define PK_SIZE      48                 ; bytes of this piece
%define PK_ROOT      56                 ; the first object
%define PK_RAW       64                 ; of an area, what goes back to the system
%define PK_DATA      64
%define PK_VALUE     64                 ; of an `Atomic`, its value, and of a `Mutex` or a `Channel`,
%define CT_FIRST     (PK_VALUE + 16)    ; a list of packs that nobody else has
%define CT_AREA      (PK_VALUE + 24)    ; and a heap, or 0. The rest is in std/thread.ty

%define WEIGH_MOST   64                 ; handles that weigh follows, at most
%define WEIGH_KNOWN  1024               ; a pack with fewer bytes counts every time, and takes no place in HP_KNOWN
%define HEAVY        0x100000           ; what may stay in the area of a `Mutex` that nobody uses, if that area has less than
%define LIGHT        0x10000            ; this, and is collected in a few microseconds
%define IN_PLACE     0x100000           ; an area with more than this is not copied when it is shared

; What a thread is, for who opened it: see #open
%define TR_NUMBER    0                  ; Linux: 4 bytes, zero when it ended. Windows: its handle
%define TR_STACK     8                  ; Linux: its memory
%define TR_BYTES     16
%define TR_STATE     24
%define TR_RUN       32

%define ALERT_SIZE   0x10000            ; Linux: below the stack of each thread, as D_ALERT,
%define GUARD_SIZE   0x10000            ; and this, that nobody can touch

; ---------------------------------------------------------------- entries

%macro INNER_ENTRY 1
        align   ENTRY_SIZE, db 0xcc
        jmp     near %1
%endmacro
        INNER_ENTRY share_ranges        ; these are for the other parts: see SHARED
        INNER_ENTRY share_mark
        INNER_ENTRY share_sweep
        INNER_ENTRY cross_stopped
        INNER_ENTRY cross_here
        INNER_ENTRY hold_output
        INNER_ENTRY end_alone
        INNER_ENTRY hold_input
        INNER_ENTRY is_writer
        ENTRY   area_enter              ; and these, for std/thread.ty, in the order of defs.ty
        ENTRY   area_leave
        ENTRY   pack
        ENTRY   unpack
        ENTRY   drop
        ENTRY   share
        ENTRY   thread_open
        ENTRY   thread_close
        ENTRY   take
        ENTRY   give
        ENTRY   swap
        ENTRY   exchange
        ENTRY   count
        ENTRY   thrown_fields
        ENTRY   throw_fields
        ENTRY   let_output
        ENTRY   try_run
        ENTRY   thrower
        ENTRY   result
        ENTRY   cross_here
        ENTRY   area_change
        ENTRY   area_keep
        ENTRY   own_note
        ENTRY   own_forget
        ENTRY   end_here
        INNER_ENTRY let_go              ; entry 34
        INNER_ENTRY own_add
        INNER_ENTRY own_forget
        INNER_ENTRY publish
        INNER_ENTRY stop_here
        INNER_ENTRY input_begin
        INNER_ENTRY input_end
        INNER_ENTRY stay
        INNER_ENTRY fault_there
        INNER_ENTRY stack_room
        align   ENTRY_SIZE, db 0xcc

; ---------------------------------------------------------------- memory of nobody

; block_take: rax = bytes. Returns rax = memory with zeros that any thread can give back with block_give, or 0.
block_take:
        push    rbx                     ; as alloc has it there
        mov     r8, -1
        jmp     alloc.sized

; block_give: rax = what block_take returned, rcx = the same bytes
block_give:
        mov     r8, rax
        mov     rax, rcx
        jmp     free.sized

; #take(bytes): u64
take:   call    block_take
        test    rax, rax
        jz      exhausted
        ret

; #give(address, bytes): void
give:   mov     rcx, rax
        mov     rax, [rsp+8]
        jmp     block_give

; ---------------------------------------------------------------- one word that several threads change

; #swap(address, value): u64, what was there
swap:   mov     rcx, [rsp+8]
        xchg    rax, [rcx]
        ret

; #exchange(address, from, to): boolean, if it had the first value, and now has the second
exchange:
        mov     rcx, [rsp+8]
        mov     rdx, rax
        mov     rax, [rsp+16]
        lock cmpxchg [rcx], rdx
        sete    al
        movzx   eax, al
        ret

; #count(address, more): u64, what was there before adding this
count:  mov     rcx, [rsp+8]
        lock xadd [rcx], rax
        ret

; ---------------------------------------------------------------- a set of addresses, each with another

%define SET_ENTRIES  0                  ; address and what it leads to, in the order in which they came
%define SET_COUNT    8
%define SET_CAPACITY 16
%define SET_INDEX    24                 ; 4 bytes each: the number of an entry, from 1 on
%define SET_MASK     32
%define SET_PAGES    40                 ; what came from the system, or 0
%define SET_FIRST    64
%define SET_FEW      64                 ; entries that need nothing from the system
%define SET_SIZE     (SET_FIRST + SET_FEW*24)

; set_start: r12 = SET_SIZE bytes for it. Changes rax, rcx and rdi.
set_start:
        lea     rax, [r12+SET_FIRST]
        mov     [r12+SET_ENTRIES], rax
        add     rax, SET_FEW*16
        mov     [r12+SET_INDEX], rax
        mov     qword [r12+SET_COUNT], 0
        mov     qword [r12+SET_CAPACITY], SET_FEW
        mov     qword [r12+SET_MASK], SET_FEW*2 - 1
        mov     qword [r12+SET_PAGES], 0
        mov     rdi, rax
        xor     eax, eax
        mov     ecx, SET_FEW
        rep     stosq
        ret

; set_place: rax = address. Returns rcx = its place in the index, r9 = the index, and edx = what is there: 0 if
; the set does not have it. Changes r8, r10 and r11.
set_place:
        mov     r8, 0x9e3779b97f4a7c15
        mov     rcx, rax
        shr     rcx, 4
        imul    rcx, r8
        shr     rcx, 32
        mov     r9, [r12+SET_INDEX]
        mov     r10, [r12+SET_ENTRIES]
        mov     r11d, [r12+SET_MASK]
.next:  and     ecx, r11d
        mov     edx, [r9+rcx*4]
        test    edx, edx
        jz      .r
        mov     r8, rdx
        shl     r8, 4
        cmp     [r10+r8-16], rax
        je      .r
        inc     ecx
        jmp     .next
.r:     ret

; set_add: rax = address. The carry is set if it was not there, and then rdx = its entry. Changes rcx and r8 to r11.
set_add:
        call    set_place
        test    edx, edx
        jnz     .r                      ; no carry
        mov     r8, [r12+SET_COUNT]
        cmp     r8, [r12+SET_CAPACITY]
        jae     .grow
        lea     edx, [r8+1]
        mov     [r9+rcx*4], edx
        mov     [r12+SET_COUNT], rdx
        shl     r8, 4
        lea     rdx, [r10+r8]
        mov     [rdx], rax
        mov     qword [rdx+8], 0
        stc
.r:     ret
.grow:  push    rax
        call    set_grow
        pop     rax
        jmp     set_add

; set_get: rax = address. Returns rax = what it leads to
set_get:
        call    set_place
        shl     rdx, 4
        mov     rax, [r10+rdx-8]
        ret

; set_grow: four times the room
set_grow:
        push    rbx
        push    rsi
        push    rdi
        push    r13
        mov     r13, [r12+SET_CAPACITY]
        shl     r13, 2
        imul    rax, r13, 24
        add     rax, 4095
        and     rax, -4096
        call    os_pages
        test    rax, rax
        jz      set_lost
        mov     rbx, rax
        mov     rsi, [r12+SET_ENTRIES]
        mov     rdi, rbx
        mov     rcx, [r12+SET_COUNT]
        add     rcx, rcx
        rep     movsq
        push    qword [r12+SET_CAPACITY]
        push    qword [r12+SET_PAGES]
        mov     [r12+SET_ENTRIES], rbx
        mov     [r12+SET_PAGES], rbx
        mov     [r12+SET_CAPACITY], r13
        mov     rax, r13
        shl     rax, 4
        add     rax, rbx
        mov     [r12+SET_INDEX], rax
        lea     rax, [r13*2-1]
        mov     [r12+SET_MASK], rax
        xor     esi, esi
.next:  cmp     rsi, [r12+SET_COUNT]
        jae     .old
        mov     rax, rsi
        shl     rax, 4
        mov     rax, [rbx+rax]
        inc     rsi
        call    set_place
        mov     [r9+rcx*4], esi
        jmp     .next
.old:   pop     rax
        pop     rdx
        call    set_pages_end
        pop     r13
        pop     rdi
        pop     rsi
        pop     rbx
        ret

; set_end: gives back what it took
set_end:
        mov     rax, [r12+SET_PAGES]
        mov     rdx, [r12+SET_CAPACITY]
set_pages_end:                          ; rax = the pages, or 0, rdx = capacity
        test    rax, rax
        jz      .r
        imul    rdx, rdx, 24
        add     rdx, 4095
        and     rdx, -4096
        jmp     os_unpages
.r:     ret

; set_lost: there is no memory to go on, and the task may be all that ends
set_lost:
        mov     rbp, [CALLER]           ; as ENDING does
        and     rsp, -16
        call    set_end
        jmp     exhausted

; ---------------------------------------------------------------- copies from one area to another

; is_moved: rax = what may be a reference. The carry is set if it leads to an object that each area has to have for
; itself. A constant of the program is not one, unless it is an array: then its copy can be changed. Changes rcx.
is_moved:
        test    al, 1
        jnz     .no
        cmp     rax, [C(C_END)]         ; 0, or the kind of an object of a union
        jb      .no
        lea     rcx, [consts]
        neg     rcx
        add     rcx, rax
        cmp     rcx, [C(C_END)]
        jae     .yes
        cmp     byte [rax+OBJ_KIND], KIND_ARRAY
        jae     .yes
.no:    clc
        ret
.yes:   stc
        ret

; size_of: rax = an object, or the storage of an array. Returns rax = its bytes, a multiple of 16. Changes rcx.
size_of:
        lea     rcx, [consts]
        neg     rcx
        add     rcx, rax
        cmp     rcx, [C(C_END)]
        jb      .constant
        test    dword [rax+OBJ_KIND], KIND_PACKED
        jnz     .packed
        and     rax, -BLOCK
        mov     rax, [rax+B_SIZE]
.round: add     rax, 15
        and     rax, -16
        ret
.packed:
        mov     rax, [rax-16]
        ret
.constant:
        cmp     byte [rax+OBJ_KIND], KIND_ARRAY
        jb      .storage
        mov     eax, ARR_SIZE
        ret
.storage:
        mov     eax, [rax+OBJ_TRACED]
        jmp     .round

; cross: rax = what may be a reference, and what it leads to, in any area. Edx = 0: returns rax = a duplicate in the heap of
; this thread. Edx = 1: in a new pack, which is what it returns. Nothing changes in the old ones, which several
; threads can be reading. Three passes over the list of the old objects: find them all, make the new ones, and
; change the references in them.
%define CR_ROOT      0
%define CR_PACK      8
%define CR_AGAIN     16
%define CR_TRIGGER   24
%define CR_STRESS    32
%define CR_BYTES     40
%define CR_SET       48
%assign CR_SIZE      ((CR_SET + SET_SIZE + 15) / 16 * 16 + 8)
cross_here:
        xor     edx, edx
cross:  call    stack_room
        push    rbp
        push    rbx
        push    rsi
        push    rdi
        push    r12
        push    r13
        push    r14
        push    r15
        sub     rsp, CR_SIZE
        mov     [rsp+CR_ROOT], rax
        mov     r13d, edx               ; 1 = to a pack
        lea     r12, [rsp+CR_SET]
        call    set_start
        mov     qword [rsp+CR_AGAIN], 0
        HEAP    rbx, .far, .got
        test    r13d, r13d
        jnz     .find
        mov     rax, [rbx+HP_SINCE]     ; as in graph_copy
        cmp     rax, [rbx+HP_TRIGGER]
        jb      .find
        call    gc_collect
.find:  mov     rax, [rsp+CR_ROOT]
        call    .meet
        xor     r14d, r14d
.object:
        cmp     r14, [r12+SET_COUNT]
        jae     .found
        mov     rax, r14
        shl     rax, 4
        add     rax, [r12+SET_ENTRIES]
        mov     rsi, [rax]
        inc     r14
        movzx   eax, byte [rsi+OBJ_KIND]
        cmp     eax, KIND_OBJECT
        jb      .object
        ja      .array
        mov     edi, [rsi+OBJ_TRACED]
.field: dec     edi
        js      .object
        jz      .zero
        mov     rax, [rsi+rdi*8+8]
        call    .meet
        jmp     .field
.zero:  mov     rax, [rsi]
        call    .meet
        jmp     .object
.array: mov     rax, [rsi+ARR_STORAGE]
        test    rax, rax
        jz      .object
        test    dword [rsi+OBJ_KIND], KIND_VIEW
        jnz     .viewed
        call    set_add
.viewed:
        cmp     byte [rsi+OBJ_KIND], KIND_REFS
        jne     .object
        mov     rdi, [rsi]
        mov     rsi, [rsi+ARR_STORAGE]
.element:
        dec     rdi
        js      .object
        mov     rax, [rsi+rdi*8+OBJ_DATA]
        call    .meet
        jmp     .element

.meet:  call    is_moved
        jnc     .met
        jmp     set_add
.met:   ret
        HEAP_FAR rbx, .far, .got

.found: test    r13d, r13d
        jz      .heap
        mov     ebp, PK_DATA            ; bytes of the pack
        xor     r14d, r14d
.size:  cmp     r14, [r12+SET_COUNT]
        jae     .sized
        mov     rax, r14
        shl     rax, 4
        add     rax, [r12+SET_ENTRIES]
        mov     rax, [rax]
        inc     r14
        xor     edx, edx
        test    dword [rax+OBJ_KIND], KIND_VIEW
        jz      .whole
        mov     rdx, [rax+ARR_CAPACITY]
        add     rdx, 16
.whole: call    size_of
        lea     rbp, [rbp+rax+16]
        add     rbp, rdx
        jmp     .size
.sized: mov     rax, rbp
        call    block_take
        test    rax, rax
        jz      set_lost
        mov     [rsp+CR_PACK], rax
        mov     qword [rax+PK_COUNT], 1
        mov     [rax+PK_SIZE], rbp
        mov     [rax+PK_START], rax
        lea     rcx, [rax+rbp]
        mov     [rax+PK_END], rcx
        lea     rbp, [rax+PK_DATA]
        jmp     .make

; The collector must not run in the middle, as in graph_copy
.heap:  mov     rax, [rbx+HP_TRIGGER]
        mov     [rsp+CR_TRIGGER], rax
        mov     rax, [rbx+HP_STRESS]
        mov     [rsp+CR_STRESS], rax
        mov     rax, -1
        mov     [rbx+HP_TRIGGER], rax
        mov     qword [rbx+HP_PAGE], 1  ; this one, and not graph_copy
        mov     [rbx+HP_COPYING], rbx   ; anything but 0
        mov     [rbx+HP_RANGES], rsp    ; nothing else uses it out of a collection
.make:  xor     r14d, r14d
.next:  cmp     r14, [r12+SET_COUNT]
        jae     .made
        mov     r15, r14
        shl     r15, 4
        add     r15, [r12+SET_ENTRIES]
        mov     rsi, [r15]
        inc     r14
        mov     rax, rsi
        call    size_of
        mov     [rsp+CR_BYTES], rax
        test    r13d, r13d
        jz      .alloc
        mov     [rbp], rax
        lea     rdi, [rbp+16]
        lea     rbp, [rdi+rax]
        jmp     .copy
.alloc: call    gc_alloc
        mov     rdi, rax
.copy:  mov     [r15+8], rdi
        mov     r15, rdi
        mov     rcx, [rsp+CR_BYTES]
        call    copy
        mov     eax, [r15+OBJ_KIND]
        and     eax, ~KIND_PACKED
        test    r13d, r13d
        jz      .kind
        or      eax, KIND_PACKED
.kind:  mov     [r15+OBJ_KIND], eax
        test    eax, KIND_VIEW
        jnz     .view
        test    al, al
        jnz     .next
        mov     dword [r15+OBJ_TRACED], 0 ; the storage of a constant has its size there
        jmp     .next
.view:  mov     rax, [r15+ARR_CAPACITY]
        test    r13d, r13d
        jz      .room
        mov     [rbp], rax
        lea     rdi, [rbp+16]
        lea     rbp, [rdi+rax]
        jmp     .fill
.room:  call    gc_alloc
        mov     rdi, rax
.fill:  mov     eax, [r15+OBJ_KIND]
        and     eax, KIND_PACKED
        mov     qword [rdi], 0
        mov     [rdi+OBJ_KIND], rax
        mov     rsi, [r15+ARR_STORAGE]
        mov     [r15+ARR_STORAGE], rdi
        mov     rcx, [r15+ARR_CAPACITY]
        mov     rax, [r15]
        mov     [r15+ARR_CAPACITY], rax
        add     rsi, 16
        add     rdi, 16
        sub     rcx, 16
        call    copy
        jmp     .next

.made:  test    r13d, r13d
        jnz     .links
        mov     qword [rbx+HP_COPYING], 0
        mov     rax, [rsp+CR_STRESS]
        mov     [rbx+HP_STRESS], rax
        mov     rax, [rsp+CR_TRIGGER]
        mov     [rbx+HP_TRIGGER], rax
.links: lea     rbp, [rbx+HP_SHARES]    ; where the new handles go
        test    r13d, r13d
        jz      .list
        mov     rbp, [rsp+CR_PACK]
        add     rbp, PK_HANDLES
.list:  xor     r14d, r14d
.link:  cmp     r14, [r12+SET_COUNT]
        jae     .linked
        mov     rax, r14
        shl     rax, 4
        add     rax, [r12+SET_ENTRIES]
        mov     rsi, [rax+8]
        inc     r14
        movzx   eax, byte [rsi+OBJ_KIND]
        cmp     eax, KIND_OBJECT
        jb      .leaf
        ja      .refs
        mov     edi, [rsi+OBJ_TRACED]
.part:  dec     edi
        js      .link
        jz      .first
        lea     r15, [rsi+rdi*8+8]
        call    .change
        jmp     .part
.first: mov     r15, rsi
        call    .change
        jmp     .link
.refs:  mov     rax, [rsi+ARR_STORAGE]
        test    rax, rax
        jz      .link
        btr     dword [rsi+OBJ_KIND], 11 ; KIND_VIEW
        jc      .there
        call    set_get
        mov     [rsi+ARR_STORAGE], rax
.there: cmp     byte [rsi+OBJ_KIND], KIND_REFS
        jne     .link
        mov     rdi, [rsi]
        lea     r15, [rax+OBJ_DATA]
.item:  dec     rdi
        js      .link
        call    .change
        add     r15, 8
        jmp     .item
.leaf:  test    dword [rsi+OBJ_KIND], KIND_SHARE
        jz      .link
        mov     rax, [rsi+SH_PACK]
        lock inc qword [rax+PK_COUNT]
        call    leads
        jnc     .leaves
        lea     rdx, [rbx+HP_LEADS]
        test    r13d, r13d
        jz      .leading
        mov     rdx, [rsp+CR_PACK]
        add     rdx, PK_LEADS
.leading:
        or      dword [rdx], 1
.leaves:
        test    r13d, r13d
        jnz     .listed
        call    weigh
.listed:
        mov     rax, [rbp]
        mov     [rsi+SH_NEXT], rax
        mov     [rbp], rsi
        test    r13d, r13d
        jnz     .link
        mov     qword [rbx+HP_FOREIGN], 1
        jmp     .link

; [r15] leads to the new object
.change:
        mov     rax, [r15]
        call    is_moved
        jnc     .same
        call    set_get
        mov     [r15], rax
.same:  ret

.linked:
        lea     r15, [rsp+CR_ROOT]
        call    .change
        call    set_end
        mov     rax, [rsp+CR_ROOT]
        test    r13d, r13d
        jz      .r
        mov     rcx, rax
        mov     rax, [rsp+CR_PACK]
        mov     [rax+PK_ROOT], rcx
.r:     add     rsp, CR_SIZE
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbx
        pop     rbp
        ret

; The collector comes here, with the stack of cross.heap, when there is no memory for the copy. What was made is lost.
cross_stopped:
        add     rsp, 8
        mov     qword [rbx+HP_COPYING], 0
        lea     r12, [rsp+CR_SET]
        cmp     qword [rsp+CR_AGAIN], 0
        je      .again
        mov     rax, [rsp+CR_STRESS]
        mov     [rbx+HP_STRESS], rax
        mov     rax, [rsp+CR_TRIGGER]
        mov     [rbx+HP_TRIGGER], rax
        jmp     set_lost
.again: mov     qword [rsp+CR_AGAIN], 1
        mov     qword [rbx+HP_STRESS], 0
        call    gc_give.all
        mov     rax, [rsp+CR_STRESS]    ; .heap keeps it again
        mov     [rbx+HP_STRESS], rax
        xor     r13d, r13d
        mov     rax, -1
        mov     [rbx+HP_TRIGGER], rax
        mov     qword [rbx+HP_STRESS], 0
        mov     [rbx+HP_COPYING], rbx   ; anything but 0
        mov     [rbx+HP_RANGES], rsp    ; nothing else uses it out of a collection
        jmp     cross.make

; leads: rax = a pack. The carry is set if it is, or has the way to, a `Mutex` or a `Channel`.
leads:  cmp     dword [rax+PK_KIND], PACK_CONTROL
        je      .yes
        cmp     dword [rax+PK_LEADS], 1
        cmc
        ret
.yes:   stc
        ret

; weigh: rax = a pack that the heap rbx has a handle of from now on. A handle takes little there, and what it leads to, also
; through others, can be large. So its bytes count for the next collection of that heap, but not again while HP_KNOWN has it:
; what is used all the time does not collect all the time. In the small area of a `Mutex`, which can be left alone for ever with
; what came last, they also count once after each collection, in HP_OUTSIDE. Bit 1 of HP_LEADS asks #lock to collect the area in
; the end. Follows a limited number of handles, because there can be millions. Changes rcx, rdx and r8 to r11.
weigh:
        push    rax
        push    rsi
        mov     r10, [rbx+HP_CYCLE]
        mov     r9d, WEIGH_MOST
        call    .one
        mov     rcx, [rbx+HP_SINCE]
        cmp     rcx, [rbx+HP_TRIGGER]
        jae     .heavy
        cmp     qword [rbx+HP_OUTSIDE], HEAVY
        jb      .r
        cmp     qword [rbx+HP_LIVE], LIGHT
        jae     .r
.heavy: or      qword [rbx+HP_LEADS], 2
.r:     pop     rsi
        pop     rax
        ret

.one:   mov     r11, [rax+PK_END]
        sub     r11, [rax+PK_START]
        cmp     r11, WEIGH_KNOWN
        jb      .new
        mov     rcx, [rax+PK_SERIAL]
        test    rcx, rcx
        jnz     .numbered
        mov     ecx, 1
        lock xadd [D(D_SERIAL)], rcx
        inc     rcx
        mov     [rax+PK_SERIAL], rcx    ; if another thread does it too, one of the two counts it twice
.numbered:
        mov     edx, ecx
        and     edx, KNOWN-1
        lea     r8, [rbx+rdx*8+HP_KNOWN]
        shl     rcx, 12
        or      rcx, r10
        mov     rdx, [r8]
        cmp     rdx, rcx
        je      .seen
        mov     [r8], rcx
        xor     rdx, rcx
        cmp     rdx, 4096
        jb      .had
.new:   add     [rbx+HP_SINCE], r11
.had:   add     [rbx+HP_OUTSIDE], r11
        push    rsi
        mov     rsi, [rax+PK_HANDLES]
.next:  test    rsi, rsi
        jz      .end
        dec     r9d
        js      .end
        mov     rax, [rsi+SH_PACK]
        mov     rsi, [rsi+SH_NEXT]
        call    .one
        jmp     .next
.end:   pop     rsi
.seen:  ret

; #seal(value): u64, a pack with what the value leads to
pack:
        mov     edx, 1
        jmp     cross

; #unseal(pack): any, a duplicate of that in the heap of this thread
unpack:
        mov     rax, [rax+PK_ROOT]
        xor     edx, edx
        jmp     cross

; ---------------------------------------------------------------- what is shared

; #drop(pack): void, one less has it
drop:
        lock dec qword [rax+PK_COUNT]
        jnz     .r
        push    rbx
        push    rsi
        mov     rbx, rax                ; those to be freed. No recursion: a long chain needs no stack
        mov     qword [rbx+PK_NEXT], 0
.next:  mov     rsi, [rbx+PK_HANDLES]
        mov     rax, rbx
        mov     rbx, [rbx+PK_NEXT]
.handle:
        test    rsi, rsi
        jz      .free
        mov     rcx, [rsi+SH_PACK]
        mov     rsi, [rsi+SH_NEXT]
        lock dec qword [rcx+PK_COUNT]
        jnz     .handle
        mov     [rcx+PK_NEXT], rbx
        mov     rbx, rcx
        jmp     .handle
.free:  mov     rcx, [rax+PK_KIND]
        test    ecx, ecx
        jz      .spoil
        push    rax
        cmp     ecx, PACK_CONTROL
        jb      .area
        je      .control
        mov     rax, [rax+PK_ROOT]
        mov     rax, [rax]
        cmp     ecx, PACK_CLOSES
        jne     .array
        call    close_resource
        jmp     .emptied
.array: shr     rcx, 8
        test    rax, rax
        jz      .emptied
        call    free.now
.emptied:
        pop     rax
        jmp     .spoil
.area:  call    area_free
        pop     rax
        jmp     .pack
.control:
        mov     rcx, [rax+CT_FIRST]
.owned: test    rcx, rcx
        jz      .heap
        mov     rdx, [rcx+PK_NEXT]
        mov     [rcx+PK_NEXT], rbx
        mov     rbx, rcx
        mov     rcx, rdx
        jmp     .owned
.heap:  push    rbx
        mov     rbx, [rax+CT_AREA]
        test    rbx, rbx
        jz      .closed
        call    heap_close              ; no type lets a `Mutex` lead to another, so this does not go deeper
.closed:
        pop     rbx
        pop     rax
        jmp     .pack
.spoil: cmp     qword [C(C_DEBUG)], 0   ; in the debug build, who still looks at it finds no address nor number that it
        je      .pack                   ; could take for the right one
        cmp     qword [rax+PK_START], 0 ; an `Atomic` or a control
        je      .pack
        lea     rdx, [rax+PK_DATA]
.word:  cmp     rdx, [rax+PK_END]
        jae     .pack
        mov     dword [rdx], 0xdddddddd
        add     rdx, 4
        jmp     .word
.pack:  mov     rcx, [rax+PK_SIZE]
        call    block_give
        test    rbx, rbx
        jnz     .next
        pop     rsi
        pop     rbx
.r:     ret

; area_free: rax = a pack whose objects are in what was a heap, which goes back to the system
area_free:
        push    rbx
        push    rsi
        mov     rbx, [rax+PK_START]
        mov     rsi, [rax+PK_END]
        mov     rdx, rsi
        sub     rdx, rbx
        lock sub [D(D_HELD)], rdx
%if WINDOWS
.piece: mov     rax, rbx
        call    os_unpages
        add     rbx, GROW_BLOCKS*BLOCK
        cmp     rbx, rsi
        jb      .piece
%else
        mov     rax, [rax+PK_RAW]
        mov     rdx, rsi
        sub     rdx, rax
        call    os_unpages
%endif
        pop     rsi
        pop     rbx
        ret

; #share(pack, root): any, a handle that has the count of who gives it
share:
        push    rax                     ; what it leads to is outside of the heap
        mov     eax, SH_SIZE
        call    gc_alloc
        HEAP    r11, .far, .got
        mov     rcx, [rsp+16]
        mov     [rax+SH_PACK], rcx
        mov     qword [rax+OBJ_KIND], KIND_SHARE
        pop     rdx
        mov     [rax+SH_ROOT], rdx
        mov     rdx, [r11+HP_SHARES]
        mov     [rax+SH_NEXT], rdx
        mov     [r11+HP_SHARES], rax
        mov     qword [r11+HP_FOREIGN], 1
        xchg    rax, rcx
        call    leads
        xchg    rax, rcx
        jnc     .counted
        or      qword [r11+HP_LEADS], 1
.counted:
        push    rbx
        push    rax
        mov     rax, rcx
        mov     rbx, r11
        call    weigh
        pop     rax
        pop     rbx
        ret
        HEAP_FAR r11, .far, .got

; share_ranges: rbx = a heap with handles, about to be collected. Puts in HP_RANGES where the objects of what they lead to
; are, also through others, in the order of the addresses: each is start, end and the handle of this heap. Preserves what
; every routine does.
%define RG_SIZE      24
%define RG_HANDLE    16
%assign SR_SIZE      (SET_SIZE + 8)
share_ranges:
        push    rsi
        push    rdi
        push    rbp
        push    r12
        push    r13
        push    r14
        push    r15
        sub     rsp, SR_SIZE
        mov     r12, rsp
        call    set_start
        mov     rsi, [rbx+HP_SHARES]
.mine:  test    rsi, rsi
        jz      .inside
        mov     r13, rsi
        call    .add
        mov     rsi, [rsi+SH_NEXT]
        jmp     .mine
.inside:
        xor     r14d, r14d
.pack:  cmp     r14, [r12+SET_COUNT]
        jae     .all
        mov     rax, r14
        shl     rax, 4
        add     rax, [r12+SET_ENTRIES]
        inc     r14
        mov     r13, [rax+8]
        mov     rax, [rax]
        mov     rsi, [rax+PK_HANDLES]
.other: test    rsi, rsi
        jz      .pack
        call    .add
        mov     rsi, [rsi+SH_NEXT]
        jmp     .other
.add:   mov     rax, [rsi+SH_PACK]
        cmp     qword [rax+PK_START], 0 ; an `Atomic` has nothing to find
        je      .old
        call    set_add
        jnc     .old
        mov     [rdx+8], r13
.old:   ret

.all:   mov     r14, [r12+SET_COUNT]
        mov     [rbx+HP_RANGED], r14
        test    r14, r14
        jz      .end
        lea     rax, [rbx+HP_FEW]
        cmp     r14, FEW_RANGES
        jbe     .room
        imul    rax, r14, RG_SIZE
        add     rax, 4095
        and     rax, -4096
        call    os_pages
        test    rax, rax
        jnz     .room
        mov     [rbx+HP_RANGED], rax
        jmp     set_lost
.room:  mov     [rbx+HP_RANGES], rax
        mov     rdi, rax
        mov     rsi, [r12+SET_ENTRIES]
        mov     rcx, r14
.put:   mov     rax, [rsi]
        mov     rdx, [rax+PK_START]
        mov     [rdi], rdx
        mov     rdx, [rax+PK_END]
        mov     [rdi+8], rdx
        mov     rdx, [rsi+8]
        mov     [rdi+RG_HANDLE], rdx
        add     rsi, 16
        add     rdi, RG_SIZE
        dec     rcx
        jnz     .put
; heap sort: r13 = how many are not in their place yet, r15 = the next one to go down the tree
        mov     r13, r14
        mov     r15, r14
        shr     r15, 1
.build: test    r15, r15
        jz      .sort
        dec     r15
        mov     rcx, r15
        call    .down
        jmp     .build
.sort:  cmp     r13, 1
        jbe     .end
        dec     r13
        mov     rdi, [rbx+HP_RANGES]
        imul    rsi, r13, RG_SIZE
        add     rsi, rdi
        call    .swap
        xor     ecx, ecx
        call    .down
        jmp     .sort
.end:   call    set_end
        add     rsp, SR_SIZE
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbp
        pop     rdi
        pop     rsi
        ret

; The one with number rcx goes down until none below it is larger
.down:  lea     rbp, [rcx*2+1]
        cmp     rbp, r13
        jae     .stay
        imul    rsi, rbp, RG_SIZE
        add     rsi, [rbx+HP_RANGES]
        lea     rax, [rbp+1]
        cmp     rax, r13
        jae     .one
        mov     rdx, [rsi]
        cmp     rdx, [rsi+RG_SIZE]
        jae     .one
        add     rsi, RG_SIZE
        mov     rbp, rax
.one:   imul    rdi, rcx, RG_SIZE
        add     rdi, [rbx+HP_RANGES]
        mov     rdx, [rdi]
        cmp     rdx, [rsi]
        jae     .stay
        call    .swap
        mov     rcx, rbp
        jmp     .down
.stay:  ret
.swap:
%assign i 0
%rep RG_SIZE/8
        mov     rax, [rsi+i]
        xchg    rax, [rdi+i]
        mov     [rsi+i], rax
%assign i i+8
%endrep
        ret

; share_mark: rax = an address that is not of the heap rbx. If it is of something shared, marks the handle that leads
; there. As gc_mark, changes rcx, rdx, r8 and r9, and also rax.
share_mark:
        xor     ecx, ecx
        mov     rdx, [rbx+HP_RANGED]
        mov     r9, [rbx+HP_RANGES]
.half:  cmp     rcx, rdx                ; it can only be in one from rcx to before rdx
        jae     .r
        lea     r8, [rcx+rdx]
        shr     r8, 1
        push    r8
        imul    r8, r8, RG_SIZE
        add     r8, r9
        cmp     rax, [r8]
        jb      .left
        cmp     rax, [r8+8]
        jb      .here
        pop     rcx
        inc     rcx
        jmp     .half
.left:  pop     rdx
        jmp     .half
.here:  mov     rax, [r8+RG_HANDLE]
        pop     r8
        jmp     gc_mark
.r:     cmp     qword [C(C_DEBUG)], 0   ; only the debug build checks the rules of the compiler:
        je      .end
        lea     rcx, [gc_drain]         ; what comes from a field or an element, and not from a stack, which has
        mov     rdx, [rsp+8]            ; old values and numbers,
        sub     rdx, rcx
        cmp     rdx, gc_drain_end-gc_drain
        jae     .end
        cmp     rax, [C(C_END)]         ; and is not 0, nor the place of the code of a function,
        jb      .end
        lea     rcx, [C(0)]             ; can only lead to the heap, to something shared or to the program
        sub     rax, rcx
        cmp     rax, [C(C_END)]
        jb      .end
        push    0x0a61                  ; the constants of the runtime have no room for this text
        mov     rax, " its are"
        push    rax
        mov     rax, "nce left"
        push    rax
        mov     rax, "a refere"
        push    rax
        mov     rsi, rsp
        call    err_z
        mov     ebx, EXIT_DEFECT
        mov     byte [D(D_THREADED)], 0 ; nothing contains this
        and     rsp, -16
        call    quit
.end:   ret

; share_sweep: rbx = heap, r12 = its first block, r14 = place of the marks. The handles without a mark let go of what
; they have.
share_sweep:
        push    rsi
        push    rdi
        push    r15
        lea     rdi, [rbx+HP_SHARES]    ; where the list goes on
        mov     rsi, [rdi]
.next:  test    rsi, rsi
        jz      .end
        mov     r15, [rsi+SH_NEXT]
        movzx   ecx, si
        shr     ecx, 4
        mov     rdx, rsi
        and     rdx, -BLOCK
        add     rdx, r14
        bt      [rdx], ecx
        jc      .kept
        mov     rax, [rsi+SH_PACK]
        call    drop
        jmp     .past
.kept:  mov     [rdi], rsi
        lea     rdi, [rsi+SH_NEXT]
.past:  mov     rsi, r15
        jmp     .next
.end:   mov     qword [rdi], 0
        mov     rdx, [rbx+HP_RANGED]
        test    rdx, rdx
        jz      .r
        mov     qword [rbx+HP_RANGED], 0
        cmp     rdx, FEW_RANGES
        jbe     .r
        imul    rdx, rdx, RG_SIZE
        add     rdx, 4095
        and     rdx, -4096
        mov     rax, [rbx+HP_RANGES]
        call    os_unpages
.r:     pop     r15
        pop     rdi
        pop     rsi
        ret

; ---------------------------------------------------------------- areas

; set_heap: rbx = heap that this thread uses from here on. Changes r10.
set_heap:
%if WINDOWS
        THREAD  r10
        mov     [r10], rbx
%else
        mov     [fs:TH_HEAP], rbx
%endif
        ret

; #enter(kind): u64. What this thread makes from here on goes to a new area: OF_MUTEX, or 0. Returns the one before it.
area_enter:
        push    rbx
        push    rsi
        push    rax
        HEAP    rsi, .far, .got
        mov     eax, (HP_SIZE + 4095) & -4096
        call    os_pages
        test    rax, rax
        jz      exhausted
        mov     rbx, rax
        mov     [rbx], rbx
        mov     rax, [rsi+HP_STACK]     ; the same stack
        pop     rdx
        or      edx, OTHER_BITS
        call    heap_open
        test    rax, rax
        jnz     .opened
        mov     rax, rbx
        mov     edx, (HP_SIZE + 4095) & -4096
        call    os_unpages
        jmp     exhausted
.opened:
        mov     qword [rbx+HP_FOREIGN], 1
        mov     rax, [rsi+HP_STRESS]
        mov     [rbx+HP_STRESS], rax
        mov     rax, [rsi+HP_LIMIT]
        mov     [rbx+HP_LIMIT], rax
        mov     rax, [rsi+HP_CAREFUL]
        mov     [rbx+HP_CAREFUL], rax
        call    set_heap
        mov     rax, rsi
        pop     rsi
        pop     rbx
        ret
        HEAP_FAR rsi, .far, .got

; #change(area): u64. What this thread makes from here on goes to that area, whose lock it has, or back to its own. Returns
; the one before it. The time of the collections stays with the thread.
area_change:
        push    rbx
        mov     rbx, rax
        HEAP    r11, .far, .got
        mov     rax, [r11+HP_STACK]
        mov     [rbx+HP_STACK], rax
        xor     ecx, ecx
        mov     rax, [r11+HP_COUNT]
        add     [rbx+HP_COUNT], rax
        mov     [r11+HP_COUNT], rcx
        mov     rax, [r11+HP_TIME]
        add     [rbx+HP_TIME], rax
        mov     [r11+HP_TIME], rcx
        mov     rax, [r11+HP_LONGEST]
        mov     [r11+HP_LONGEST], rcx
        cmp     rax, [rbx+HP_LONGEST]
        jbe     .set
        mov     [rbx+HP_LONGEST], rax
.set:   call    set_heap
        mov     rax, r11
        pop     rbx
        ret
        HEAP_FAR r11, .far, .got

; #keep(object): u64. It stays in the area where this thread is as long as the area does. With null, the one that stays is
; still that one, or a duplicate if area_settle had to make it. Returns what is in its first field.
area_keep:
        HEAP    r11, .far, .got
        test    rax, rax
        jnz     .set
        push    rbx
        mov     rbx, r11
        call    area_settle
        pop     rbx
        ret
.set:   mov     [r11+HP_KEPT], rax
        mov     rax, [rax]
        ret
        HEAP_FAR r11, .far, .got

; area_settle: rbx = the area of a `Mutex`, where this thread is. What was given to `lock` left handles here, and through one
; of them the area could lead to itself, and would never be freed, or what they lead to is large: see weigh. So they go now, and not in some later collection: nothing
; in the stack counts, because what comes out of an area is a duplicate. A text or something readonly of what is shared, which
; the value still has, is duplicated too. By its type, the value leads to no `Mutex` nor `Channel` in any other way.
; Returns rax = what is in the first field of what is kept.
area_settle:
        call    area_clean
        jnc     .r
        mov     rax, [rbx+HP_KEPT]
        xor     edx, edx
        call    cross
        mov     [rbx+HP_KEPT], rax
        call    area_clean
.r:     mov     rax, [rbx+HP_KEPT]
        mov     rax, [rax]
        ret

; area_clean: collects the area rbx, where this thread is, and only what HP_KEPT leads to stays. The carry is set if something
; there is still of a pack that leads to a `Mutex` or a `Channel`. A handle of one of these is not that.
area_clean:
        push    r15
        push    qword [rbx+HP_STACK]
        mov     qword [rbx+HP_LEADS], 0
        mov     qword [rbx+HP_STACK], 0 ; the collector then looks at one word of it: this register
        xor     r15d, r15d
        call    gc_collect
        pop     qword [rbx+HP_STACK]
        mov     r15, [rbx+HP_SHARES]
.next:  test    r15, r15                ; no carry
        jz      .r
        mov     rax, [r15+SH_PACK]
        mov     r15, [r15+SH_NEXT]
        cmp     dword [rax+PK_LEADS], 1
        cmc
        jnc     .next
.r:     pop     r15
        ret

; #leave(area, failed, value): any. Back to the area that #enter returned. If it did not fail, what was made is
; frozen, and this is a handle whose root is the value. If it failed, nothing stays, and this is a duplicate of the value.
area_leave:
        push    rbx
        push    rsi
        push    r12
        push    r13
        mov     rsi, rax
        HEAP    r12, .far, .got
        mov     rbx, [rsp+40]
        call    set_heap
        cmp     byte [rsp+48], 0
        jne     .failed
        mov     rax, [r12+HP_LIVE]
        add     rax, [r12+HP_SINCE]
        cmp     rax, IN_PLACE
        jae     .whole
.packed:
        mov     rax, rsi
        call    pack
        mov     r13, rax
        mov     rbx, r12
        call    heap_close
        mov     rax, [r13+PK_ROOT]
        jmp     .handle

.whole: cmp     qword [r12+HP_SHARES], 0
        je      .frozen
        push    rbx                     ; what it used and did not keep would stay with it: the one before, of which this one was
        mov     rbx, r12                ; made, or who will have it
        call    set_heap
        mov     [rbx+HP_KEPT], rsi
        call    area_clean
        pop     rbx
        pushf
        call    set_heap
        popf
        jc      .packed
        cmp     qword [r12+HP_LIVE], IN_PLACE
        jb      .packed
.frozen:
        mov     eax, PK_RAW + 16
        call    take
        mov     r13, rax
        mov     rbx, r12
        call    area_freeze
        mov     rax, rsi
.handle:
        push    rax                     ; as an entry has its arguments
        push    r13
        mov     rax, [rsp+8]
        call    share
        add     rsp, 16
.r:     pop     r13
        pop     r12
        pop     rsi
        pop     rbx
        ret
.failed:
        mov     rax, rsi
        xor     edx, edx
        call    cross
        mov     rsi, rax
        mov     rbx, r12
        call    heap_close
        mov     rax, rsi
        jmp     .r
        HEAP_FAR r12, .far, .got

; area_freeze: what the heap rbx has becomes of the pack r13, without a copy
area_freeze:
        push    rsi
        mov     qword [r13+PK_COUNT], 1
        mov     qword [r13+PK_KIND], PACK_AREA
        mov     qword [r13+PK_SIZE], PK_RAW + 16
        mov     rax, [rbx+HP_SHARES]
        mov     [r13+PK_HANDLES], rax
.lead:  test    rax, rax
        jz      .led
        mov     rsi, [rax+SH_NEXT]
        mov     rax, [rax+SH_PACK]
        call    leads
        mov     rax, rsi
        jnc     .lead
        mov     dword [r13+PK_LEADS], 1
.led:   mov     rax, [rbx+HP_BASE]
        mov     [r13+PK_START], rax
        mov     rsi, [rbx+HP_READY]
        shl     rsi, 16
        add     rsi, rax
        mov     [r13+PK_END], rsi
        mov     rdx, [rbx+HP_GONE]      ; those come back to nobody, but they are not in use either
        shl     rdx, 16
        lock add [D(D_HELD)], rdx
%if WINDOWS == 0
        mov     rax, [rbx+HP_RAW]
        mov     [r13+PK_RAW], rax
        mov     rdx, [rbx+HP_BLOCKS]    ; the addresses that it did not use
        inc     rdx
        shl     rdx, 16
        add     rdx, rax
        sub     rdx, rsi
        mov     rax, rsi
        call    os_unpages
%endif
        pop     rsi
        jmp     heap_close.record

; let_go: the heap rbx has nothing shared from here on. Changes rsi.
let_go:
        mov     rsi, [rbx+HP_SHARES]
        mov     qword [rbx+HP_SHARES], 0
.handle:
        test    rsi, rsi
        jz      .r
        mov     rax, [rsi+SH_PACK]
        mov     rsi, [rsi+SH_NEXT]
        call    drop
        jmp     .handle
.r:     ret

; heap_close: what the heap rbx has goes back to the system. Nobody uses it any more.
heap_close:
        push    rsi
        push    rdi
        call    let_go
        mov     rdx, [rbx+HP_READY]
        sub     rdx, [rbx+HP_GONE]
        shl     rdx, 16
        lock sub [D(D_HELD)], rdx
%if WINDOWS
        mov     rsi, [rbx+HP_BASE]
        mov     rdi, [rbx+HP_READY]
.piece: mov     rax, rsi
        call    os_unpages
        add     rsi, GROW_BLOCKS*BLOCK
        sub     rdi, GROW_BLOCKS
        ja      .piece
%else
        mov     rax, [rbx+HP_RAW]
        mov     rdx, [rbx+HP_BLOCKS]
        inc     rdx
        shl     rdx, 16
        call    os_unpages
%endif
        pop     rdi
        pop     rsi
.record:                                ; only what describes it
        lock dec qword [D(D_AREAS)]
%if WINDOWS
        mov     rdx, [rbx+HP_READY]
        add     rdx, 4095
        and     rdx, -4096
        add     rdx, [rbx+HP_MARKEND]
        sub     rdx, [rbx+HP_STACKED]
        lock sub [D(D_HELD)], rdx
%endif
        mov     rax, [rbx+HP_STACKED]
        mov     edx, MARK_ENTRIES*16
        call    os_unpages
        mov     rax, [rbx+HP_TABLE]
        mov     rdx, [rbx+HP_BLOCKS]
        add     rdx, 4095
        and     rdx, -4096
        call    os_unpages
        test    rbx, 4095               ; that of a thread is part of its state, which who opened it frees
        jnz     .r
        mov     rax, rbx
        mov     edx, (HP_SIZE + 4095) & -4096
        call    os_unpages
.r:     ret

; ---------------------------------------------------------------- threads

; #open(run, stack, record): boolean. Another thread calls run(record), a function of std that is a constant, with a stack of
; so many bytes. Record is the address of 40 bytes, for #close. False if the system refuses.
thread_open:
        push    rbp
        mov     rbp, rsp
        push    rbx
        push    rsi
        push    rdi
        push    r12
        push    r13
        sub     rsp, 56
        and     rsp, -16
        mov     r12, rax
        mov     rax, [rbp+16]
        mov     [r12+TR_RUN], rax
        mov     byte [D(D_THREADED)], 1
        mov     eax, (TH_SIZE + HP_SIZE + 4095) & -4096
        call    os_pages
        test    rax, rax
        jz      .no
        lea     rbx, [rax+TH_SIZE]
        mov     [rbx], rbx
        mov     [r12+TR_STATE], rbx
        mov     edx, OTHER_BITS
        call    heap_open
        test    rax, rax
        jz      .no_heap
        HEAP    rcx, .far, .got
        mov     rax, [rcx+HP_STRESS]
        mov     [rbx+HP_STRESS], rax
        mov     rax, [rcx+HP_LIMIT]
        mov     [rbx+HP_LIMIT], rax
        mov     rax, [rcx+HP_CAREFUL]
        mov     [rbx+HP_CAREFUL], rax
        mov     r13, [rbp+24]
        mov     rax, r13
        shr     rax, 47                 ; more than there are addresses, and what is added to it could pass 2^64
        jnz     .refused
        add     r13, 4095
        and     r13, -4096
%if WINDOWS
        xor     ecx, ecx
        lea     rdx, [r13+STACK_LEFT]
        lea     r8, [thread_main]
        mov     r9, r12
        mov     dword [rsp+32], 0x10000 ; STACK_SIZE_PARAM_IS_A_RESERVATION
        mov     qword [rsp+40], 0
        SYSTEM  CreateThread
        test    rax, rax
        jz      .refused
        mov     [r12+TR_NUMBER], rax
%else
        mov     [rbx+TH_HEAP], rbx
        cmp     qword [D(D_TLS)], 0     ; a C library would not know this thread
        jne     .refused
        lea     rax, [r13+ALERT_SIZE+GUARD_SIZE]
        mov     [r12+TR_BYTES], rax
        call    os_pages
        test    rax, rax
        jz      .refused
        mov     [r12+TR_STACK], rax
        lea     rdi, [rax+ALERT_SIZE]
        mov     esi, GUARD_SIZE
        xor     edx, edx
        mov     eax, 10                 ; mprotect
        syscall
        mov     rax, -1                 ; no signal but those of the processor comes to it
        mov     [rsp], rax
        lea     rsi, [rsp]
        lea     rdx, [rsp+8]
        xor     edi, edi                ; SIG_BLOCK
        mov     r10d, 8
        mov     eax, 14                 ; rt_sigprocmask
        syscall
        mov     rsi, [r12+TR_STACK]
        add     rsi, [r12+TR_BYTES]
        mov     edi, 0x3d0f00           ; CLONE_VM, FS, FILES, SIGHAND, THREAD, SYSVSEM, SETTLS, PARENT_SETTID and
        lea     rdx, [r12+TR_NUMBER]    ; CHILD_CLEARTID
        mov     r10, rdx
        mov     r8, rbx
        mov     eax, 56                 ; clone
        syscall
        test    rax, rax
        jz      .child
        mov     r13, rax
        mov     edi, 2                  ; SIG_SETMASK: as they were
        lea     rsi, [rsp+8]
        xor     edx, edx
        mov     r10d, 8
        mov     eax, 14
        syscall
        test    r13, r13
        js      .unmap
%endif
        mov     eax, 1
.r:     lea     rsp, [rbp-40]
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbx
        pop     rbp
        ret
        HEAP_FAR rcx, .far, .got
%if WINDOWS == 0
.unmap: mov     rax, [r12+TR_STACK]
        mov     rdx, [r12+TR_BYTES]
        call    os_unpages
%endif
.refused:
        call    heap_close
.no_heap:
        lea     rax, [rbx-TH_SIZE]
        mov     edx, (TH_SIZE + HP_SIZE + 4095) & -4096
        call    os_unpages
.no:    xor     eax, eax
        jmp     .r
%if WINDOWS == 0
.child: call    thread_main             ; in its own stack
        ud2
%endif

; thread_main: a new thread. Linux: r12 = its record. Windows: rcx
thread_main:
%if WINDOWS
        push    rbx
        push    r12
        sub     rsp, 56
        mov     r12, rcx
        mov     rcx, [D(D_TLS)]
        mov     rdx, [r12+TR_STATE]
        SYSTEM  TlsSetValue
        mov     dword [rsp+40], STACK_LEFT
        lea     rcx, [rsp+40]
        SYSTEM  StackGuarantee
%else
        sub     rsp, 56
        mov     rax, [r12+TR_STACK]
        mov     [rsp], rax              ; stack_t
        mov     qword [rsp+8], 0
        mov     qword [rsp+16], ALERT_SIZE
        mov     rdi, rsp
        xor     esi, esi
        mov     eax, 131                ; sigaltstack
        syscall
        mov     qword [rsp], ~0x4d8     ; all but SIGILL, SIGTRAP, SIGBUS, SIGFPE and SIGSEGV
        mov     rsi, rsp
        mov     edi, 2                  ; SIG_SETMASK
        xor     edx, edx
        mov     r10d, 8
        mov     eax, 14                 ; rt_sigprocmask
        syscall
%endif
        cld
        xor     ebp, ebp
        mov     rbx, [r12+TR_STATE]
        lea     rax, [rsp]
        mov     [CALLER], rax
        mov     [rbx+HP_STACK], rax
        mov     r10, [r12+TR_RUN]
        mov     rax, r12
        lea     rcx, [blob]
        add     rcx, [r10]
        call    rcx
        mov     rbx, [r12+TR_STATE]
        call    heap_close
        call    lists_close
%if WINDOWS
        xor     eax, eax
        add     rsp, 56
        pop     r12
        pop     rbx
        ret
%else
        xor     edi, edi
        mov     eax, 60                 ; exit: only this thread
        syscall
        ud2
%endif

; lists_close: the blocks that the thread with the state rbx has for alloc become of all
lists_close:
        push    rsi
        mov     ecx, 15                 ; what is left of the chunk, in the largest pieces that fit
.size:  mov     eax, 1
        shl     rax, cl
        add     rax, [rbx+TH_CHUNK]
        cmp     rax, [rbx+TH_CHUNKEND]
        ja      .less
        xchg    rax, [rbx+TH_CHUNK]
        mov     rdx, [rbx+rcx*8+TH_FREE]
        mov     [rax], rdx
        mov     [rbx+rcx*8+TH_FREE], rax
        jmp     .size
.less:  dec     ecx
        cmp     ecx, 5
        jae     .size
        lea     rsi, [D(D_COMMON)]
        mov     ecx, 15
.list:  mov     r8, [rbx+rcx*8+TH_FREE]
        test    r8, r8
        jz      .next
        mov     r9, r8
.last:  mov     rdx, [r9]
        test    rdx, rdx
        jz      .give
        mov     r9, rdx
        jmp     .last
.give:  mov     rax, [rsi+rcx*8]
.try:   mov     [r9], rax
        lock cmpxchg [rsi+rcx*8], r8
        jne     .try
.next:  dec     ecx
        cmp     ecx, 5
        jae     .list
        pop     rsi
        ret

; #close(record): void, waits for the end of that thread, and frees what it had
thread_close:
        push    rbp
        mov     rbp, rsp
        push    rbx
        push    rsi
        push    rdi
        and     rsp, -16
        mov     rbx, rax
%if WINDOWS
        sub     rsp, 32
        mov     rcx, [rbx+TR_NUMBER]
        mov     edx, -1                 ; INFINITE
        SYSTEM  WaitObject
        mov     rcx, [rbx+TR_NUMBER]
        SYSTEM  CloseHandle
%else
.wait:  mov     edx, [rbx+TR_NUMBER]
        test    edx, edx
        jz      .ended
        lea     rdi, [rbx+TR_NUMBER]
        xor     esi, esi                ; FUTEX_WAIT, not private: that is how the system wakes
        xor     r10d, r10d
        mov     eax, 202                ; futex
        syscall
        jmp     .wait
.ended: mov     rax, [rbx+TR_STACK]
        mov     rdx, [rbx+TR_BYTES]
        call    os_unpages
%endif
        mov     rax, [rbx+TR_STATE]
        sub     rax, TH_SIZE
        mov     edx, (TH_SIZE + HP_SIZE + 4095) & -4096
        call    os_unpages
        lea     rsp, [rbp-24]
        pop     rdi
        pop     rsi
        pop     rbx
        pop     rbp
        ret

; #fields(): any, the object of the error that a function given to std threw
thrown_fields:
        THREAD  r10
        mov     rax, [r10+TH_THROWN]
        ret

; #tryRun(run): u64, the number of the error that this function without parameters threw, or 0, or ENDED if #end stopped it.
; What it returned is for #result, which comes right after. What is in the stack meanwhile is where #end comes back to.
%define MK_PREVIOUS  0                  ; the mark before this one, or 0
%define MK_OWNED     8                  ; TH_OWNED then
%define MK_HEAP      16
%define MK_SIZE      32                 ; and after it, the registers of who called
%define ENDED        0xffffffff
try_run:
        push    rbp
        push    rbx
        push    rsi
        push    rdi
        push    r12
        push    r13
        push    r14
        push    r15
        sub     rsp, MK_SIZE
        mov     r11, rax
        HEAP    rbx, .far, .got
        mov     [rsp+MK_HEAP], rbx
        THREAD  r10
        mov     rax, [r10+TH_OWNED]
        mov     [rsp+MK_OWNED], rax
        mov     rax, [r10+TH_MARK]
        mov     [rsp+MK_PREVIOUS], rax
        mov     [r10+TH_MARK], rsp
        mov     r10, r11
        lea     rcx, [blob]
        add     rcx, [r10]
        call    rcx
.back:  THREAD  r10
        mov     [r10+TH_RESULT], rax
        mov     rax, [rsp+MK_PREVIOUS]
        mov     [r10+TH_MARK], rax
        mov     esi, edx
        test    rax, rax
        jnz     .kept
        mov     rax, [r10+TH_OWNS]      ; what is still there is of who called
        test    rax, rax
        jz      .kept
        mov     rcx, [r10+TH_ROOM]
        shl     rcx, 4
        xor     edx, edx
        mov     [r10+TH_OWNS], rdx
        mov     [r10+TH_OWNED], rdx
        mov     [r10+TH_ROOM], rdx
        call    block_give
.kept:  mov     eax, esi
        mov     rcx, [C(C_FIELDS)]
        bt      rcx, rax
        jc      .r
        THREAD  r10                     ; this one has no fields, so those there are of an older one
        mov     qword [r10+TH_THROWN], 0
.r:     add     rsp, MK_SIZE
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbx
        pop     rbp
        ret
        HEAP_FAR rbx, .far, .got
; From the mark on, nothing of what the functions after it had in the stack is needed: what has an owner there is freed here.
.ended: THREAD  r10
        xor     eax, eax
        cmp     [D(D_READER)], r10
        jne     .write
        mov     [D(D_READER)], rax
.write: cmp     [D(D_WRITER)], r10
        jne     .free
        mov     [D(D_WRITER)], rax
.free:  mov     rbx, [rsp+MK_HEAP]
        call    set_heap
.own:   THREAD  r10
        mov     rdx, [r10+TH_OWNED]
        cmp     rdx, [rsp+MK_OWNED]
        jbe     .all
        dec     rdx
        mov     [r10+TH_OWNED], rdx
        shl     rdx, 4
        add     rdx, [r10+TH_OWNS]
        mov     rax, [rdx]
        mov     rcx, [rdx+8]
        test    rax, rax
        jz      .own
        test    rcx, rcx
        jz      .close
        call    free.now
        jmp     .own
.close: call    close_resource
        jmp     .own
.all:   mov     edx, ENDED
        xor     eax, eax
        jmp     .back

; #end(): never returns. What the last #tryRun called ends here, without an error and without passing by any catch.
end_here:
        THREAD  r10
        mov     rsp, [r10+TH_MARK]
        lea     rax, [rsp]              ; not as an entry does: see frames.ty
        mov     [CALLER], rax
        jmp     try_run.ended

; stop_here: does that if the task or body that runs here, or one around it, was cancelled
stop_here:
        call    stack_room
        THREAD  r10
        call    is_stopped
        jnz     end_here
        ret

; is_contained: no zero flag if a defect in this thread ends only the task, and the opposite if it ends the process.
; Returns r10 = the state of this thread. Changes rcx.
is_contained:
        THREAD  r10
        mov     rcx, [r10+TH_CONTEXT]
        test    rcx, rcx
        jz      .r
        cmp     qword [rcx+16], 0
        je      .r
        cmp     qword [r10+TH_MARK], 0
.r:     ret

; stay: the process is about to end with the code ebx. If that is because of a defect, or of lack of memory, and what runs
; here contains it, only that ends, as #end() does
stay:
        cmp     ebx, EXIT_DEFECT
        je      .can
        cmp     ebx, EXIT_EXHAUSTED
        jne     .r
.can:   call    is_contained
        jz      .r
        xor     eax, eax
        mov     [r10+TH_DETAIL], rax
        mov     [r10+TH_RETURN], rax
        mov     qword [r10+TH_FAILED], 1
        cmp     [r10+TH_RECOVER], rax
        je      end_here
        mov     rsp, [r10+TH_RECOVER]   ; the system has to know that the signal or the exception was handled
.r:     ret

; fault_there: the stack of a thread of the program ended. R9 = its registers, as the system gives them. Returns eax = 0 if
; the process has to end with what the system does, or changes them for the thread to go on in end_here.
%if WINDOWS
  %define CX_IP 0xf8
  %define CX_SP 0x98
  %define CX_CX 0x80
  %define CX_FLAGS 0x44
%else
  %define CX_IP 168
  %define CX_SP 160
  %define CX_CX 152
  %define CX_FLAGS 176
%endif
fault_there:
        push    rbx                     ; the system goes on from here, and needs them
        push    rbp
        push    rsi
        push    rdi
        push    r12
        push    r13
        push    r14
        push    r15
        push    r9
%if WINDOWS == 0
        call    watch_stack.handler     ; it can happen in another thread before this one ends the process
        mov     r9, [rsp]
%endif
        mov     rax, [r9+CX_IP]
        mov     rdx, [r9+CX_SP]
        mov     rcx, [r9+CX_CX]
        call    .tell
        pop     r9
        THREAD  r10
        xor     eax, eax
        mov     [r10+TH_RECOVER], rax
        cmp     [r10+TH_FAILED], rax
        je      .lost
        lea     rax, [end_here]
        mov     [r9+CX_IP], rax
        mov     rax, [r10+TH_MARK]
        mov     [r9+CX_SP], rax
        and     dword [r9+CX_FLAGS], ~0x400 ; as cld does
%if WINDOWS
        mov     rax, [gs:0x1478]
        mov     [r10+TH_GUARD], rax
%endif
        mov     eax, 1
.r:     pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbp
        pop     rbx
        ret
.tell:  THREAD  r10
        mov     [r10+TH_RECOVER], rsp   ; stay comes back with it
        jmp     overflowed
.lost:
%if WINDOWS == 0
        sub     rsp, 40                 ; the handler is there again: take it away, for the signal to end the process
        mov     [rsp], rax              ; SIG_DFL
        mov     [rsp+8], rax
        mov     [rsp+16], rax
        mov     [rsp+24], rax
        mov     edi, 11
        mov     rsi, rsp
        xor     edx, edx
        mov     r10d, 8
        mov     eax, 13                 ; rt_sigaction
        syscall
        add     rsp, 40
        xor     eax, eax
%endif
        jmp     .r

; stack_room: if the stack is about to end, it ends here, and not in the middle of what changes an area, or of what has one
; of the locks of std. Only what runs in a task calls it: out of it, a defect ends the process, and nobody sees the rest.
stack_room:
%rep 6
        sub     rsp, 4096
        test    [rsp], eax
%endrep
        add     rsp, 24576
        ret

; is_stopped: eax = 1 and no zero flag if so, and the opposite if not. r10 = the state of this thread. Changes rcx.
is_stopped:
        xor     eax, eax
        mov     rcx, [r10+TH_CONTEXT]
.next:  test    rcx, rcx
        jz      .r
        cmp     [rcx], rax
        jne     .yes
        mov     rcx, [rcx+8]
        jmp     .next
.yes:   inc     eax
.r:     ret

; publish: r8 = what this thread waits for, or 0. Returns what is_stopped does.
%define AT_BELL      1                  ; what wakes it: its bell, of which TH_BELL has the number and 1 more,
%define AT_INPUT     2                  ; or, on Windows, CancelSynchronousIo. Another number is the address of an event
%define TH_BELL      (TH_HERE + 16)
publish:
        call    stack_room
        THREAD  r10
        xchg    [r10+TH_AT], r8
        jmp     is_stopped

; input_begin: before this thread reads from the input, which can take for ever, and input_end, after it. Each ends what
; runs here if it was cancelled.
input_begin:
        THREAD  r10
%if WINDOWS
        mov     eax, [gs:0x48]          ; the number of this thread, for interrupt
        mov     [r10+TH_HERE+32], rax
        mov     r8d, AT_INPUT
        call    publish
        jnz     input_end
        ret
%else
        push    rbx
        push    rsi
        push    rdi
        sub     rsp, 32
        mov     rax, [r10+TH_BELL]
        test    rax, rax
        jnz     .has
        xor     edi, edi
        mov     esi, 0x80800            ; EFD_NONBLOCK and EFD_CLOEXEC
        mov     eax, 290                ; eventfd2
        syscall
        test    rax, rax
        js      .none                   ; this one will only see it after it reads
        inc     rax
        THREAD  r10
        mov     [r10+TH_BELL], rax
.has:   lea     ebx, [rax-1]
.again: mov     r8d, AT_BELL
        call    publish
        jnz     .stop
        mov     qword [rsp], 0          ; the input, for what there is to read, POLLIN
        mov     dword [rsp+4], 1
        mov     [rsp+8], ebx
        mov     dword [rsp+12], 1
        mov     rdi, rsp
        mov     esi, 2
        mov     rdx, -1
        mov     eax, 7                  ; poll
        syscall
        xor     r8d, r8d
        mov     rsi, rax
        call    publish
        jnz     .stop
        cmp     rsi, -4                 ; EINTR
        je      .again
        test    rsi, rsi
        js      .none
        cmp     word [rsp+6], 0
        jne     .none
        mov     edi, ebx                ; what rang was for something before
        lea     rsi, [rsp+16]
        mov     edx, 8
        xor     eax, eax                ; read
        syscall
        jmp     .again
.none:  add     rsp, 32
        pop     rdi
        pop     rsi
        pop     rbx
        ret
.stop:  jmp     input_end
%endif

input_end:
        xor     r8d, r8d
        call    publish
        jnz     end_here
        ret

; ---------------------------------------------------------------- what has an owner

; #own(value, bytes): any. Who called has it from here on: bytes of an element of an array, or 0 for a resource
own_note:
        mov     r8, rax
        mov     rax, [rsp+8]
        THREAD  r10
        cmp     qword [r10+TH_MARK], 0
        je      .r
        call    own_add
        jc      .no
.r:     ret
.no:    mov     rcx, r8                 ; nobody else knows of it
        test    rcx, rcx
        jz      .close
        call    free.now
        jmp     exhausted
.close: call    close_resource
        jmp     exhausted

; own_add: rax = what #end has to free, r8 = bytes of an element, or 0 for a resource. Preserves rax. The carry is set if
; there is no memory for that.
own_add:
        THREAD  r10
        mov     rcx, [r10+TH_OWNED]
        cmp     rcx, [r10+TH_ROOM]
        jae     .grow
.put:   shl     rcx, 4
        add     rcx, [r10+TH_OWNS]
        mov     [rcx], rax
        mov     [rcx+8], r8
        inc     qword [r10+TH_OWNED]    ; no carry after the add
        clc
        ret
.grow:  push    rax
        push    r8
        push    rsi
        push    rdi
        lea     rsi, [rcx*2+16]
        mov     rax, rsi
        shl     rax, 4
        call    block_take
        test    rax, rax
        stc
        jz      .no
        THREAD  r10
        mov     rdi, rax
        xchg    rsi, [r10+TH_ROOM]
        mov     r8, [r10+TH_OWNS]
        mov     [r10+TH_OWNS], rax
        mov     rcx, rsi
        mov     rsi, r8
        add     rcx, rcx
        push    rcx
        rep     movsq
        pop     rcx
        shl     rcx, 3
        jz      .moved
        mov     rax, r8
        call    block_give
.moved: clc
.no:    pop     rdi
        pop     rsi
        pop     r8
        pop     rax
        jc      .r
        THREAD  r10
        mov     rcx, [r10+TH_OWNED]
        jmp     .put
.r:     ret

; #disown(value): any, and own_forget: rax = what has another owner from here on, or none. Preserves rax. They come and go
; almost always as in a stack, so this one is close to the end.
own_forget:
        THREAD  r10
        mov     r8, [r10+TH_MARK]
        test    r8, r8
        jz      .r
        mov     rdx, [r10+TH_OWNED]
        mov     rcx, rdx
        shl     rcx, 4
        add     rcx, [r10+TH_OWNS]
.next:  sub     rdx, 1
        jb      .r                      ; it came from before all of this
        sub     rcx, 16
        cmp     [rcx], rax
        jne     .next
        mov     qword [rcx], 0
        mov     rdx, [r10+TH_OWNED]
        mov     r8, [r8+MK_OWNED]
        mov     rcx, rdx
        shl     rcx, 4
        add     rcx, [r10+TH_OWNS]
.last:  cmp     rdx, r8
        jbe     .set
        sub     rcx, 16
        cmp     qword [rcx], 0
        jne     .set
        dec     rdx
        jmp     .last
.set:   mov     [r10+TH_OWNED], rdx
.r:     ret

; #result(): any
result:
        THREAD  r10
        mov     rax, [r10+TH_RESULT]
        ret

; #thrower(error): any, a function without parameters or result that throws the error with this number
thrower:
        push    rax
        mov     eax, 32
        call    gc_alloc
        lea     rcx, [.throw]
        lea     rdx, [blob]
        sub     rcx, rdx
        mov     [rax], rcx
        mov     qword [rax+OBJ_KIND], KIND_LEAF
        pop     qword [rax+16]
        ret
.throw: mov     edx, [r10+16]
        ret

; #throwFields(object): void, and the opposite
throw_fields:
        THREAD  r10
        mov     [r10+TH_THROWN], rax
        ret

; ---------------------------------------------------------------- what only one thread at a time can use

; hold: r8 = the word of a lock. This thread waits for it, unless it has it already. Changes rax, rcx, rdx and r9 to r11
hold:
        THREAD  r10
        cmp     [r8], r10
        je      .r
        push    rsi
        push    rdi
        xor     esi, esi                ; how many times it tried
.try:   xor     eax, eax
        lock cmpxchg [r8], r10
        je      .got
        inc     esi
        pause
        cmp     esi, 200
        jb      .try
        push    r8
        push    r10
        call    rest
        pop     r10
        pop     r8
        lea     rax, [D(D_READER)]      ; who reads can take for ever, and who writes does not
        cmp     r8, rax
        jne     .try
        call    is_stopped
        jz      .try
        pop     rdi
        pop     rsi
        jmp     end_here
.got:   pop     rdi
        pop     rsi
.r:     ret

; rest: about a tenth of a millisecond on Linux, and one or two on Windows
rest:
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        sub     rsp, 48
        and     rsp, -16
%if WINDOWS
        mov     ecx, 1
        SYSTEM  Sleep
%else
        mov     qword [rsp], 0          ; struct timespec
        mov     qword [rsp+8], 50000
        mov     rdi, rsp
        xor     esi, esi
        mov     eax, 35                 ; nanosleep
        syscall
%endif
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret

; hold_output: from here on, nobody else writes to the output, until #letOutput
hold_output:
        lea     r8, [D(D_WRITER)]
        jmp     hold

; hold_input: rax = 1 to hold it, or 0 to let it go
hold_input:
        lea     r8, [D(D_READER)]
        test    eax, eax
        jnz     hold
        mov     qword [r8], 0
        ret

; is_writer: eax = 1 if this thread holds the output
is_writer:
        THREAD  r10
        xor     eax, eax
        cmp     [D(D_WRITER)], r10
        sete    al
        ret

; #letOutput(): void
let_output:
        THREAD  r10
        cmp     [D(D_WRITER)], r10
        jne     .r
        mov     qword [D(D_WRITER)], 0
.r:     ret

; end_alone: this thread is ending the process. If another one is doing it, this one stops here for ever. What another
; one is writing has a tenth of a second to end, or a little more. Preserves every register.
end_alone:
        push    rax
        push    rcx
        push    rdx
        push    rsi
        push    r8
        push    r9
        push    r10
        push    r11
        call    is_contained
        jz      .whole
        call    hold_output             ; only the task ends, and try_run.ended lets it go
        jmp     .r
.whole:
        xor     eax, eax
        lock cmpxchg [D(D_ENDING)], r10
        je      .first
        cmp     rax, r10                ; it failed again, while it was telling why
        je      .r
        cmp     [D(D_WRITER)], r10
        jne     .stop
        mov     qword [D(D_WRITER)], 0
.stop:  call    rest
        jmp     .stop
.first: mov     esi, 1000
.wait:  xor     eax, eax
        lock cmpxchg [D(D_WRITER)], r10
        je      .r
        cmp     rax, r10
        je      .r
        push    r10
        call    rest
        pop     r10
        dec     esi
        jnz     .wait
        mov     [D(D_WRITER)], r10
.r:     pop     r11
        pop     r10
        pop     r9
        pop     r8
        pop     rsi
        pop     rdx
        pop     rcx
        pop     rax
        ret
