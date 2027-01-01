; Who called: after a defect, or when there is no memory left, a line for each call written in the
; program that had not returned, from the last to the first.
;
; Functions of the program have frames of a fixed size, which the compiler lists at C_FRAMES:
;       d: how many, d: the lines of calls in the code of functions that are part of others, or 0;
;       for each one, in the order of the code (FRAME_SIZE bytes),
;           d: address, d: size of its frame, plus 1 if it is part of the library, plus 2 if others
;               are part of it,
;           q: its place in the source, d: its name, as d: length and the text,
;           d: the calls written in it, or 0;
;       d: the end of the code.
; With that, the way back from any point of them to who called is exact. In the runtime, or in a
; function of the system that it called, what counts is CALLER. The calls of a function are, in
; the order of the code, three numbers each: how many bytes further it returns to than the one
; before, or than the start of the function, how many lines it is after that one, or after the
; function, and its column. The lines are doubled, and odd when before. A zero ends them. The first
; number is doubled too. When it is odd, only one more comes: the number of a line, LINE_SIZE bytes,
; for a call in the code of a function that is part of this one, which gives more than one line:
;       d: the name of who called, d: the number of the next line, or 0, q: its place in the source.

%define FRAME_SIZE  24
%define LINE_SIZE   16
%define U_BEFORE    0                   ; of a unit: see live.inc
%define U_START     4
%define U_END       8
%define U_FRAMES    12
%define CALLS_FIRST 24                  ; with more than CALLS_MOST, only these,
%define CALLS_LAST  7                   ; these and a line between them
%define CALLS_MOST  (CALLS_FIRST + 1 + CALLS_LAST)

        CONST
s_called:     db "  called by ", 0
s_more:       db "  ... ", 0
s_calls:      db " more calls", 10, 0
        TEXT

; last_call: the first place that who_called would write: line eax, column ecx, in the file r8. Zeros if
; there is none. The first bit of r14 says that this is what is wanted, and the last one, that the place
; is not to be counted, but told.
last_call:
        push    rbp
        mov     r14d, 1
        bts     r14, 63
        jmp     who_called.walk

; who_called: writes them all. The first time through the stack only counts. Only the first return
; address can be of something else, that the function did without a call written in it, so only that
; one is looked for before it counts: the stack can have millions. Changes any register but rbp.
who_called:
        push    rbp
        xor     r14d, r14d              ; how many there are, or 0 while that is not known
.walk:
        cmp     qword [C(C_FRAMES)], 0
        je      .r
.again: xor     ebx, ebx                ; how many came until now
        xor     ebp, ebp                ; 1 after the first
        THREAD  r10
        mov     r13, [CALLER]
        mov     rax, [r10+TH_RETURN]
        test    rax, rax
        jnz     .call
%if WINDOWS
        cmp     r13, rsp                ; a library in this process could have written there
        jb      .r
        cmp     r13, [gs:8]             ; the end of the stack
        jae     .r
%endif
.next:  mov     rax, [r13]              ; r13 = place of a return address
        add     r13, 8
.call:  mov     r12, rax
        dec     rax                     ; in the call, which may be the last thing in a function
        call    frame_of
        jz      .end
        mov     r15, rdi
        test    byte [rdi+4], 1
        jnz     .up
        test    byte [rdi+4], 2
        jnz     .look
        test    ebp, ebp
        jnz     .one
.look:  call    call_at
        jz      .up
        test    ecx, ecx
        jz      .part
.one:   inc     ebx
        test    r14d, r14d
        jz      .up
        call    .tell
        test    r14, r14
        js      .told
.up:    mov     ebp, 1
        mov     eax, [r15+4]
        and     eax, -4
        add     r13, rax
        jmp     .next
.part:  push    r15                     ; the lines from the number eax on
        xor     r15d, r15d
.each:  THREAD  r10
        mov     rcx, [r10+TH_FRAMES]
        mov     ecx, [rcx+4]
        lea     r12, [blob]
        shl     eax, 4
        add     r12, rcx
        add     r12, rax
        inc     ebx
        test    r14d, r14d
        jz      .past
        call    .tell
        test    r14, r14
        js      .last
.past:  mov     eax, [r12+4]
        test    eax, eax
        jnz     .each
.last:  pop     r15
        test    r14, r14
        js      .told
        jmp     .up
.end:   test    r14d, r14d
        jnz     .r
        mov     r14d, ebx
        test    ebx, ebx
        jnz     .again
.r:     xor     eax, eax
        xor     ecx, ecx
        xor     r8d, r8d
.told:  pop     rbp
        ret

; The call in the function r15 that returns to r12, or the line r12 if r15 = 0, unless it is one of
; those left out.
.tell:  cmp     r14d, CALLS_MOST
        jbe     .line
        cmp     ebx, CALLS_FIRST
        jbe     .line
        cmp     ebx, CALLS_FIRST + 1
        je      .more
        lea     edx, [rbx+CALLS_LAST]
        cmp     edx, r14d
        ja      .line
        ret
.more:  lea     rsi, [s_more]
        call    err_z
        lea     eax, [r14-CALLS_FIRST-CALLS_LAST]
        call    err_u64
        lea     rsi, [s_calls]
        jmp     err_z
.line:  test    r15, r15
        jz      .other
        mov     rdi, r15
        call    call_at
        mov     edx, [r15+16]
        mov     r8, [r15+8]
        jmp     .write
.other: mov     r8, [r12+8]
        mov     ecx, r8d
        and     ecx, 0x7fffff
        mov     rax, r8
        shr     rax, 23
        and     eax, 0x7fffff
        mov     edx, [r12]
.write: shr     r8, 46                  ; file r8, line eax, column ecx and the name at edx
        test    r14, r14
        js      .place
        push    r8
        push    rcx
        push    rax
        push    rdx
        lea     rsi, [s_called]
        call    err_z
        pop     rax
        lea     rsi, [blob]
        add     rsi, rax
        mov     edx, [rsi]
        add     rsi, 4
        mov     edi, 2
        call    os_write
        pop     rdx
        pop     rcx
        pop     rax
        call    err_place
        lea     rsi, [s_nl]
        jmp     err_z
.place: ret

; call_at: line eax and column ecx of the call in the function rdi that returns to r12, or the zero
; flag set if none does. Column 0: eax is the number of the first of its lines.
call_at:
        mov     eax, [rdi+20]
        test    eax, eax
        jz      .r
        lea     rdx, [blob]
        lea     rsi, [rdx+rax]
        mov     r9, r12
        sub     r9, rdx
        mov     r8d, [rdi]
        mov     r10, [rdi+8]
        shr     r10, 23
        and     r10d, 0x7fffff
.next:  call    .number
        test    eax, eax
        jz      .r
        shr     eax, 1
        jc      .part
        add     r8d, eax
        call    .number
        shr     eax, 1
        jnc     .after
        not     eax                     ; 2n - 1 is n lines before: -(n - 1) - 1
.after: add     r10d, eax
        call    .number                 ; never 0
        cmp     r8, r9
        jb      .next
        ja      .none
        mov     ecx, eax
        mov     eax, r10d
        test    ecx, ecx
        ret
.part:  add     r8d, eax
        call    .number
        cmp     r8, r9
        jb      .next
        ja      .none
        xor     ecx, ecx
        test    eax, eax                ; never 0
        ret
.none:  xor     eax, eax
.r:     ret
.number:
        xor     eax, eax
        xor     ecx, ecx
.byte:  movzx   edx, byte [rsi]
        inc     rsi
        mov     r11d, edx
        and     edx, 0x7f
        shl     edx, cl
        or      eax, edx
        add     ecx, 7
        test    r11b, r11b
        js      .byte
        ret

; frame_of: rdi = the function of the program with the address rax, in the list of C_FRAMES, or
; the zero flag set if there is none. With types run --watch, each unit has its own list.
frame_of:
        lea     r8, [blob]
        sub     rax, r8
        mov     rsi, [C(C_FRAMES)]
        mov     rdx, [D(D_UNIT)]
        test    rdx, rdx
        jz      .list
.unit:  mov     ecx, [rdx+U_START]
        cmp     rax, rcx
        jb      .before
        mov     ecx, [rdx+U_END]
        cmp     rax, rcx
        jb      .this
.before:
        mov     ecx, [rdx+U_BEFORE]
        xor     edi, edi
        test    ecx, ecx
        jz      .end
        lea     rdx, [r8+rcx]
        jmp     .unit
.this:  mov     esi, [rdx+U_FRAMES]
.list:  add     rsi, r8
        THREAD  r10
        mov     [r10+TH_FRAMES], rsi
        mov     ecx, [rsi]
        add     rsi, 8
        xor     edi, edi
        imul    edx, ecx, FRAME_SIZE
        mov     edx, [rsi+rdx]
        cmp     rax, rdx
        jae     .end                    ; after the end of the code
.half:  test    ecx, ecx                ; the last that starts at rax or before is rdi, or one of the
        jz      .end                    ; ecx functions from rsi on
        mov     r8d, ecx
        shr     r8d, 1
        imul    edx, r8d, FRAME_SIZE
        add     rdx, rsi
        mov     r9d, [rdx]
        cmp     rax, r9
        jb      .left
        mov     rdi, rdx
        lea     rsi, [rdx+FRAME_SIZE]
        sub     ecx, r8d
        dec     ecx
        jmp     .half
.left:  mov     ecx, r8d
        jmp     .half
.end:   test    rdi, rdi
        ret
