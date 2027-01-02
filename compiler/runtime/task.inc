; What runs inside something that can end before it does: a task, the body of a `scope`, what a `Mutex` runs, or an answer
; of a server. #tryRun calls it, and #end, a cancellation or a contained defect go back to who called that. Here is also
; what this needs, and what only one thread at a time can use. The entries are also those of thread.inc.

; ---------------------------------------------------------------- entries

%macro INNER_ENTRY 1
        align   ENTRY_SIZE, db 0xcc
        jmp     near %1
%endmacro
        INNER_ENTRY share_ranges        ; these are for the other parts: see SHARED.
                                        ; Those of thread.inc are here too, and go nowhere if the program does not have it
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
        ENTRY   reserve
        INNER_ENTRY let_go              ; entry 35
        INNER_ENTRY own_add
        INNER_ENTRY own_forget
        INNER_ENTRY publish
        INNER_ENTRY stop_here
        INNER_ENTRY input_begin
        INNER_ENTRY input_end
        INNER_ENTRY stay
        INNER_ENTRY fault_there
        INNER_ENTRY stack_room
        INNER_ENTRY relieve
        INNER_ENTRY close_open
        ENTRY   lot                     ; entry 47
        ENTRY   due
        ENTRY   lay
        ENTRY   pick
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

; set_heap: rbx = heap that this thread uses from here on. Changes r10.
set_heap:
%if WINDOWS
        THREAD  r10
        mov     [r10], rbx
%else
        mov     [fs:TH_HEAP], rbx
%endif
        ret

; #fields(): any, the object of the error that a function given to std threw
thrown_fields:
        THREAD  r10
        mov     rax, [r10+TH_THROWN]
        ret

; #tryRun(run): u64, the number of the error that this function without parameters threw, or 0, or ENDED if #end stopped it.
; What it returned is for #result, which comes right after. What is in the stack meanwhile, MK_... in layout.inc, is where #end comes back to.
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
        mov     byte [D(D_THREADED)], 1 ; for quit to come to stay
        mov     r11, rax
        HEAP    rbx, .far, .got
        mov     [rsp+MK_HEAP], rbx
        THREAD  r10
        mov     rax, [r10+TH_OWNED]
        mov     [rsp+MK_OWNED], rax
        mov     rax, [r10+TH_MARK]
        mov     [rsp+MK_PREVIOUS], rax
        mov     rax, [r10+TH_OPEN]
        mov     [rsp+MK_OPEN], rax
        mov     [r10+TH_MARK], rsp
%assign i 6
%rep 10
        movups  [rsp+MK_FLOATS+(i-6)*16], xmm %+ i
  %assign i i+1
%endrep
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
.free:  cmp     [D(D_REPAIRER)], r10
        jne     .heap
        mov     [D(D_REPAIRER)], rax    ; first, to come here once even if the stack ends in what follows
        HEAP    rbx, .far2, .got2
        call    give_reserve
        cmp     rbx, [rsp+MK_HEAP]
        je      .heap
        mov     rbx, [rsp+MK_HEAP]
        call    give_reserve
.heap:  mov     rbx, [rsp+MK_HEAP]
        call    set_heap
        THREAD  r10
        mov     rax, [rsp+MK_OPEN]
        mov     rcx, [r10+TH_OPEN]
        sub     rcx, rax
        or      rcx, [r10+TH_PENDING]
        jz      .own
        SHARED  46                      ; close_open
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
.all:                                   ; what ended did not give these back
%assign i 6
%rep 10
        movups  xmm %+ i, [rsp+MK_FLOATS+(i-6)*16]
  %assign i i+1
%endrep
        mov     edx, ENDED
        xor     eax, eax
        jmp     .back
        HEAP_FAR rbx, .far2, .got2

; give_reserve: rbx = a heap of who ran a `repair` that had a defect. What is free there goes back, if others could not ask
; for more because of it. It is collected only if that needs no memory: see share_ranges. Changes what a call does.
give_reserve:
        mov     rax, [D(D_HELD)]
        cmp     rax, [D(D_MOST)]
        jbe     .r
        cmp     qword [rbx+HP_SHARES], 0
        je      gc_give.all
        xor     eax, eax
        jmp     gc_give
.r:     ret

; #end(): never returns. What the last #tryRun called ends here, without an error and without passing by any catch.
end_here:
        THREAD  r10
        mov     rsp, [r10+TH_MARK]
        lea     rax, [rsp]              ; not as an entry does: see frames.ty
        mov     [CALLER], rax
        jmp     try_run.ended

; stop_here: does that if the task or body that runs here, or one around it, was cancelled
stop_here:
        THREAD  r10
        cmp     qword [r10+TH_FIBER], 0
        jne     .fiber                  ; there it has both, and a call from so far down would touch one more page
        sub     rsp, 4096               ; more than publish asks for, which a wait calls deeper and with a lock
        test    [rsp], eax
        call    stack_room
        add     rsp, 4096
.look:  THREAD  r10
        call    is_stopped
        jnz     end_here
        ret
.fiber: call    stack_room
        jmp     .look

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
        cmp     ebx, EXIT_DEFECT
        jne     .here
.up:    cmp     qword [rcx+16], 2       ; this contains only lack of memory
        jne     .here
        mov     rcx, [rcx+8]
        test    rcx, rcx
        jz      .r
        cmp     qword [rcx+16], 0
        je      .r
        jmp     .up
.here:
        xor     eax, eax
        mov     [r10+TH_DETAIL], rax
        mov     [r10+TH_RETURN], rax
        mov     [r10+TH_FAILED], rbx
        cmp     [r10+TH_RECOVER], rax
        je      end_here
        mov     rsp, [r10+TH_RECOVER]   ; the system has to know that the signal or the exception was handled
.r:     ret

; relieve: r11 = the context or the answer that runs here, rax = bytes that there are none of. Calls what it has for that,
; which asks for no memory. The carry is set if it can be tried again. If the stack is about to end, it is before that.
relieve:
        sub     rsp, 4096               ; more than #measure asks for, which this calls deeper: see stop_here
        test    [rsp], eax
        call    stack_room
        add     rsp, 4096
        push    rbp
        mov     rbp, rsp
        push    rbx
        push    rsi
        push    rdi
        push    r12
        push    r13
        push    r14
        push    r15
        push    qword [CALLER]
        and     rsp, -16
        mov     rbx, r11
        mov     [rbx+32], rax
        mov     r10, [rbx+24]
        lea     rcx, [blob]
        add     rcx, [r10]
        call    rcx
        mov     rcx, [rbp-64]
        mov     [CALLER], rcx
        neg     al                      ; 1 sets the carry
        lea     rsp, [rbp-56]
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbx
        pop     rbp
        ret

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
        mov     rax, [r9+CX_IP]
        mov     rdx, [r9+CX_SP]
        mov     rcx, [r9+CX_CX]
        call    .tell
        pop     r9
        THREAD  r10
        xor     eax, eax
        mov     [r10+TH_RECOVER], rax
        cmp     [r10+TH_FAILED], rax
        je      .r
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

; stack_room: if the stack is about to end, it ends here, and not in the middle of what changes an area, or of what has one
; of the locks of std. Only what runs in a task calls it: out of it, a defect ends the process, and nobody sees the rest.
; The stack of an `async` task keeps what it touches, so this only looks at where it ends.
stack_room:
        THREAD  r10
        mov     r10, [r10+TH_FIBER]
        test    r10, r10
        jz      .touch
        mov     r10, [r10+F_LIMIT]
        test    r10, r10
        jz      .touch
        add     r10, 24576 + 2*4096
        cmp     rsp, r10
        ja      .r
.touch:
%rep 6
        sub     rsp, 4096
        test    [rsp], eax
%endrep
        add     rsp, 24576
.r:     ret

; #lot(): u64, the address of D_LOT
lot:    lea     rax, [D(D_LOT)]
        ret

; #due(): void. Measures the answer that runs here, if it is time to: see gc_due.
due:    push    rbx
        HEAP    rbx, .far, .got
        call    gc_due
        pop     rbx
        jnc     exhausted
        ret
        HEAP_FAR rbx, .far, .got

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
; runs here if it was cancelled. An `async` task only reads once there is something, and the others go on until then.
input_begin:
        THREAD  r10
        cmp     qword [r10+TH_FIBER], 0
        je      .mine
        call    fiber_input
        THREAD  r10
.mine:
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
        push    r12
        sub     rsp, 40
        mov     r12, -1                 ; how many milliseconds to wait, and then to look again
        call    gc_loose                ; if nothing comes for a second, it is time to collect
        test    eax, eax
        jz      .tied
        mov     r12d, 1000
.tied:  THREAD  r10
        mov     rax, [r10+TH_BELL]
        test    rax, rax
        jnz     .has
        xor     edi, edi
        mov     esi, 0x80800            ; EFD_NONBLOCK and EFD_CLOEXEC
        mov     eax, 290                ; eventfd2
        syscall
        test    rax, rax
        js      .alone
        inc     rax
        THREAD  r10
        mov     [r10+TH_BELL], rax
.has:   lea     ebx, [rax-1]
.again: xor     r8d, r8d
        cmp     ebx, -1
        setne   r8b                     ; AT_BELL, or nothing if there is no bell to ring
        call    publish
        jnz     .stop
        mov     qword [rsp], 0          ; the input, for what there is to read, POLLIN
        mov     dword [rsp+4], 1
        mov     [rsp+8], ebx
        mov     dword [rsp+12], 1
        mov     rdi, rsp
        mov     esi, 2
        mov     rdx, r12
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
        jz      .late
        cmp     word [rsp+6], 0
        jne     .none
        mov     edi, ebx                ; what rang was for something before
        lea     rsi, [rsp+16]
        mov     edx, 8
        xor     eax, eax                ; read
        syscall
        jmp     .again
.alone: mov     ebx, -1                 ; the system refused the bell, and does not look at this number
        mov     r12d, 100
        jmp     .again
.late:  cmp     r12d, 1000
        jne     .again
        mov     r12, -1
        call    gc_settle
        jmp     .again
.none:  add     rsp, 40
        pop     r12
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

; in_turn: in an `async` task, the others go on until there is input, with rax = 1, or for some time, with 0. It can come
; back sooner.
in_turn:
        push    rbp
        mov     rbp, rsp
        and     rsp, -16
        THREAD  r10
        mov     r10, [r10+TH_FIBER]
        mov     r10, [r10+F_LOOP]
        mov     r10, [r10+L_INPUT]
        lea     rcx, [blob]
        add     rcx, [r10]
        call    rcx
        leave
        ret

; ---------------------------------------------------------------- what has an owner

; What a task takes from who starts it, or returns, and that is of none of them meanwhile. Whoever frees one of these reads only this,
; so it asks for no memory, and not the pack with the value, which would have to be opened. An `own` is never inside of another
; value: if a field can be one some day, each of them needs its place here.
%define LAID_VALUE   0                  ; the address of the array, or what the system calls the resource
%define LAID_KIND    8                  ; the bytes of an element, LAID_RESOURCE, or 0 if there is nothing here
%define LAID_CLOSER  16                 ; Windows: RESOURCE_CLOSER
%define LAID_SIZE    24
%define LAID_RESOURCE -1
%define LAID_FIRST   8                  ; a list of them: how many there are, and then each one

; #lay(value, bytes, place): void. Who called does not have it any more: it is in this place. Bytes as in #hold
lay:    mov     r8, rax
        mov     rcx, [rsp+16]
        mov     rax, [rsp+8]
        mov     rdx, rax
        test    rcx, rcx
        jnz     .put
        test    rax, rax
        jz      .r
%if WINDOWS
        mov     rdx, [rax+RESOURCE_CLOSER]
        mov     [r8+LAID_CLOSER], rdx
%endif
        mov     rdx, [rax+RESOURCE_HANDLE]
        mov     rcx, LAID_RESOURCE
.put:   mov     [r8+LAID_VALUE], rdx
        mov     [r8+LAID_KIND], rcx
        jmp     own_forget
.r:     ret

; #pick(place): void, frees what is there, if something is
pick:   mov     rcx, [rax+LAID_KIND]
        test    rcx, rcx
        jz      lay.r
        mov     qword [rax+LAID_KIND], 0
        cmp     rcx, LAID_RESOURCE
        je      .close
        mov     rax, [rax+LAID_VALUE]
        jmp     free.now
.close: push    rbp                     ; something that looks like what std keeps it in
        mov     rbp, rsp
        sub     rsp, 48
        mov     rcx, [rax+LAID_VALUE]
        mov     [rsp+RESOURCE_HANDLE], rcx
%if WINDOWS
        mov     rcx, [rax+LAID_CLOSER]
        mov     [rsp+RESOURCE_CLOSER], rcx
%endif
        mov     rax, rsp
        call    close_resource
        leave
        ret

; taken_here: rax = a value and r8 = its bytes, as for own_add. It has an owner here, or went away, so it is not any more in the
; list that #result says: see givesOwns in std/thread.ty. Changes rcx, rdx and r9 to r11.
taken_here:
        THREAD  r10
        mov     r9, [r10+TH_RESULT]
        and     r9, -2                  ; see own_note
        lea     rcx, [r9+2]
        cmp     rcx, 2
        jbe     .r                      ; there is no list: this is the body of a scope
        mov     rdx, rax
        mov     r11, r8
        test    r8, r8
        jnz     .look
        test    rax, rax
        jz      .r
        mov     r11, LAID_RESOURCE
        mov     rdx, [rax+RESOURCE_HANDLE]
.look:  mov     rcx, [r9]
        add     r9, LAID_FIRST
.next:  dec     rcx
        js      .r
        cmp     [r9+LAID_VALUE], rdx
        jne     .other
        cmp     [r9+LAID_KIND], r11
        je      .found
.other: add     r9, LAID_SIZE
        jmp     .next
.found: mov     qword [r9+LAID_KIND], 0
.r:     ret

; #hold(value, bytes): any. Who called has it from here on: bytes of an element of an array, or 0 for a resource. What a task or the
; body of a scope takes comes with more bits in bytes: 61 in all of them, 63 if more of them come right after, and 62 in the last one
; of many. Without memory, one with more after it is only freed, and the last one ends. What tells it is #result, which is 0 or 1 when
; these come, or a list of LAID_...: then it is -1, or the list and 1 more. See neverRuns and givesOwns in std/thread.ty.
own_note:
        mov     r8, rax
        mov     rax, [rsp+8]
        THREAD  r10
        cmp     qword [r10+TH_MARK], 0
        je      .r
        push    r8
        shl     r8, 3
        shr     r8, 3
        call    own_add
        mov     rcx, [rsp]              ; the carry stays
        jc      .no
        bt      rcx, 61
        jnc     .done
        call    taken_here              ; there is nothing that can end between these two
        mov     rcx, [rsp]
        bt      rcx, 62
        jnc     .done
        THREAD  r10
        mov     rcx, [r10+TH_RESULT]
        cmp     rcx, 1
        je      .done
        test    cl, 1
        jnz     .ends
.done:  add     rsp, 8
.r:     ret
.no:    bt      rcx, 61                 ; nobody else knows of it
        jnc     .free
        call    taken_here
.free:  mov     rcx, [rsp]
        shl     rcx, 3
        shr     rcx, 3
        jz      .close
        call    free.now
        jmp     .freed
.close: call    close_resource
.freed: pop     rcx
        test    rcx, rcx
        jns     .last
        THREAD  r10
        mov     rax, [r10+TH_RESULT]
        or      rax, 1
        cmp     rax, 1
        jne     .short
        mov     rax, -1
.short: mov     [r10+TH_RESULT], rax
        ret
.ends:  add     rsp, 8
.last:  jmp     exhausted

; own_add: rax = what #end has to free, r8 = bytes of an element, or 0 for a resource. Preserves rax. The carry is set if
; there is no memory for that.
own_add:
        THREAD  r10
        mov     r11, [r10+TH_MARK]
        mov     r11, [r11+MK_OWNED]
        mov     rcx, [r10+TH_OWNED]
.top:   cmp     rcx, r11                ; own_forget left holes here if who forgot them was in a later #tryRun
        jbe     .room
        mov     rdx, rcx
        shl     rdx, 4
        add     rdx, [r10+TH_OWNS]
        cmp     qword [rdx-16], 0
        jne     .room
        dec     rcx
        jmp     .top
.room:  mov     [r10+TH_OWNED], rcx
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
        cmp     qword [r10+TH_FIBER], 0
        je      .rest
        lea     rax, [D(D_READER)]      ; it can be of another task of this thread, which has to go on to let it go
        cmp     r8, rax
        jne     .rest
        xor     eax, eax
        call    in_turn
        jmp     .rested
.rest:  call    rest
.rested:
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

; #reserve(on): void. From 1 to 0, this thread can use the RESERVE bytes that claim keeps, and nobody else can come here.
; At the end, what it does not use of them goes back.
reserve:
        lea     r8, [D(D_REPAIRER)]
        test    rax, rax
        jnz     hold
        mov     rax, [D(D_HELD)]
        cmp     rax, [D(D_MOST)]
        jbe     .let
        push    rbx
        HEAP    rbx, .far, .got
        call    gc_give.all
        pop     rbx
.let:   mov     qword [D(D_REPAIRER)], 0
        ret
        HEAP_FAR rbx, .far, .got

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
