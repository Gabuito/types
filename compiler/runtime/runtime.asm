; Runtime of Types programs. Assembled once per system (-DWINDOWS=0 or 1), for any address. The
; compiler copies to every program its constants and, to the start of the text, the parts in use.
;
; Unless stated otherwise, routines preserve rbx, rbp, rsi, rdi, r12-r15 and may change
; rax, rcx, rdx, r8-r11 and xmm0-xmm5. Register-allocated locals rely on this.

        bits    64
        default rel
        org     0
%include "layout.inc"

; In the file: constants, text, the powers of ten and the list of the calls to Windows.
        section .const  start=0 vstart=0
        section .text   follows=.const align=16 vstart=TEXT_AT
        section .powers follows=.text align=16 vstart=0
        section .sites  follows=.powers align=4 vstart=0

; What is a constant goes to its own section: the text has nothing but code.
%define CONST [section .const]
%define TEXT  [section .text]
%define C(x) consts + (x)
%define D(x) blob - DATA_SIZE + (x)

; Calls a function of Windows, by the name in layout.inc, and registers where.
%macro SYSTEM 1
        call    [C(SLOT(I_%1))]
%%after:
        [section .sites]
        dd      (%%after - 4 - blob) | (I_%1 << 24)
        TEXT
%endmacro

; What starts at the label has this size in layout.inc. If not, one of the two is negative, an error.
%macro SIZED 2
        times   ($ - %1) - (%2) db 0
        times   (%2) - ($ - %1) db 0
%endmacro

%macro PART 1
        align   16, db 0xcc
part_%1:
%endmacro

        CONST
consts:
        dd      text_end - blob
        dd      section..powers.start, powers_end - powers
        dd      section..sites.start, (sites_end - sites) / 4
        dd      host - blob, managed - blob
        dd      part_base - blob, part_memory - blob, part_input - blob, part_env - blob
        dd      part_managed - blob, part_wait - blob, part_copy - blob, part_hash - blob
        dd      part_system - blob, part_stop - blob, part_host - blob, part_args - blob
        dd      part_files - blob, part_run - blob, part_task - blob, part_keeps - blob
        dd      part_stats - blob, part_live - blob, part_thread - blob, part_async - blob
        SIZED   consts, PLAN_PARTS + PARTS*4
        times   C_FIXED-($-consts) db 0

        [section .sites]
sites:
        TEXT
blob:
part_base:
; An entry of a part that the program does not have leads nowhere: nothing in it calls that.
%if WINDOWS
%define CALLER       gs:0x28
%else
%define CALLER       fs:TH_CALLER
%endif

; The program calls the runtime through these, which keep where: see overflow.inc.
%macro ENTRY 1
        align   ENTRY_SIZE, db 0xcc
        mov     [CALLER], rsp
        jmp     near %1
%endmacro
; Those for a thread that has no state yet.
%macro FIRST_ENTRY 1
        align   ENTRY_SIZE, db 0xcc
        jmp     near %1
%endmacro

; Entry %1 of task.inc, from a part that a program can have without that one. Changes rcx and rdx before it.
%macro SHARED 1
        mov     rcx, [C(C_SHARE)]
        lea     rdx, [blob + ENTRY_SIZE*%1]
        add     rcx, rdx
        call    rcx
%endmacro

; Entry %1 of task.inc, if this thread runs a task or the body of a scope. Changes what a call does, but rax.
%macro IN_TASK 1
        THREAD  r10
        cmp     qword [r10+TH_CONTEXT], 0
        je      %%no
        push    rax
        SHARED  %1
        pop     rax
%%no:
%endmacro
%define STOP_HERE    IN_TASK 39         ; stop_here: if it was cancelled, it ends

; The state of this thread, to a register: any on Linux, and r10 on Windows, where it changes only that one.
; A single field on Linux can also be reached as [fs:TH_...].
%macro THREAD 1
  %if WINDOWS
        call    thread_state
    %ifnidn %1, r10
        mov     %1, r10
    %endif
  %else
        mov     %1, [fs:0]
  %endif
%endmacro
; The heap of this thread, to a register. On Linux its address is in the last word of the thread
; variables of the executable, which end where fs points: a C library in the same process keeps
; its own data from there on. On Windows the first word of the state has it.
; For the places after the first 64, HEAP_FAR has the rest, at label %2, and returns to %3.
%macro HEAP 3
  %if WINDOWS
        mov     %1, [D(D_TLS)]
        cmp     %1, 64
        jae     %2
        mov     %1, [gs:%1*8+0x1480]    ; TlsSlots
%3:     mov     %1, [%1]                ; its first word: see set_heap
  %else
        mov     %1, [fs:TH_HEAP]
  %endif
%endmacro

%macro HEAP_FAR 3                       ; the same arguments, outside the usual path
  %if WINDOWS
%2:     shl     %1, 3
        add     %1, [gs:0x1780]         ; TlsExpansionSlots
        mov     %1, [%1-64*8]
        jmp     %3
  %endif
%endmacro

        FIRST_ENTRY start
        FIRST_ENTRY run
        align   ENTRY_SIZE, db 0xcc
entries:                                ; gdb stops at the routine where the process starts
        ENTRY   write_i64
        ENTRY   write_u64
        ENTRY   write_bool
        ENTRY   write_str
        ENTRY   newline
        ENTRY   alloc
        ENTRY   free
        ENTRY   read
        ENTRY   f2i
        ENTRY   f2u
        ENTRY   u2f
        ENTRY   defect
        ENTRY   read_all
        align   ENTRY_SIZE, db 0xcc
%if WINDOWS
        jmp     near thread_state.program
%else
        times   ENTRY_SIZE db 0xcc
%endif
        align   ENTRY_SIZE, db 0xcc
        SIZED   blob, RT_ENTRIES*ENTRY_SIZE

; What ends the process starts with this, from any place. Who looks at the stack knows by rbp what
; the program was doing: see frames.ty.
%macro ENDING 0
        mov     rbp, [CALLER]
        and     rsp, -16
        call    alone
%endmacro

; Only a program that opened a thread goes further than the first two instructions of these.
alone:                                  ; this thread is the one that ends the process. Preserves every register
        cmp     byte [D(D_THREADED)], 0
        je      .r
        push    rcx
        push    rdx
        SHARED  6
        pop     rdx
        pop     rcx
.r:     ret
hold_writer:                            ; nobody else writes to the output until let_writer. Preserves rcx and rdx
        cmp     byte [D(D_THREADED)], 0
        je      .r
        push    rcx
        push    rdx
        SHARED  5
        pop     rdx
        pop     rcx
.r:     ret
let_writer:                             ; preserves rax
        cmp     byte [D(D_THREADED)], 0
        je      .r
        SHARED  24                      ; let_output
.r:     ret
turn_reader:                            ; ecx = 1: nobody else reads the input until this comes with 0. Preserves rax
        cmp     byte [D(D_THREADED)], 0
        je      .r
        push    rax
        mov     eax, ecx
        SHARED  7
        pop     rax
.r:     ret

%if WINDOWS
; %1 = the state of this thread, which is in the place that TlsAlloc gave.
%macro STATE 1
        mov     %1, [D(D_TLS)]
        cmp     %1, 64
        jae     %%far
        mov     %1, [gs:%1*8+0x1480]    ; TlsSlots
        jmp     %%got
%%far:  shl     %1, 3
        add     %1, [gs:0x1780]         ; TlsExpansionSlots
        mov     %1, [%1-64*8]
%%got:
%endmacro

; Each changes only one register: r10, for the runtime, and rcx, for the program, which can have values
; in r8 to r11.
thread_state:
        STATE   r10
        ret
.program:
        STATE   rcx
        ret
%endif

; ---------------------------------------------------------------- start and exit

start:
%if WINDOWS == 0
        mov     rcx, [rsp]
        lea     rsi, [rsp+rcx*8+16]     ; environment, after argv and its null
        mov     [D(D_ARGS)], rsp
%endif
run:
%if WINDOWS == 0
        mov     [D(D_ENV)], rsi
        lea     rsi, [D(D_THREAD)]
        mov     [rsi], rsi
        mov     edi, 0x1002             ; ARCH_SET_FS
        mov     eax, 158                ; arch_prctl
        syscall
        lea     rax, [rsp]              ; not as an entry does: see frames.ty
        mov     [CALLER], rax
        mov     eax, 1                  ; SIG_IGN: writing to a closed pipe is an error like others
        call    pipe_signal
        mov     [D(D_PIPE)], rax
        call    watch_stack
%endif
        cld
        xor     ebp, ebp
%if WINDOWS == 0
        and     rsp, -16
%else
        sub     rsp, 56                 ; to a multiple of 16, as when the program calls
        SYSTEM  TlsAlloc
        mov     [D(D_TLS)], rax
        mov     ecx, eax
        lea     rax, [rsp]              ; not as an entry does: see frames.ty
        mov     [CALLER], rax
        lea     rdx, [D(D_THREAD)]
        mov     [rdx], rdx
        SYSTEM  TlsSetValue
        test    eax, eax                ; also when there was no place
        jnz     .state
        mov     ebx, EXIT_EXHAUSTED
        call    quit
        ud2
.state:
        mov     ecx, 1
        lea     rdx, [on_exception]
        SYSTEM  AddHandler
        mov     dword [rsp+40], STACK_LEFT ; without this, Windows ends the program with no message
        lea     rcx, [rsp+40]           ; when what is left is less than it needs to call on_exception
        SYSTEM  StackGuarantee
        mov     rax, [gs:0x1478]
        mov     [D(D_THREAD+TH_GUARD)], rax
        add     rsp, 48
%endif
        cmp     qword [C(C_DEBUG)], 0
        je      .cpu
        lea     rdx, [s_fail_alloc]
        call    read_env
        mov     [D(D_FAILAT)], rax      ; -1 is as good as none
.cpu:   cmp     qword [C(C_NEEDSSE42)], 0
        je      .go
        mov     eax, 1
        cpuid
        test    ecx, 1 << 20
        jnz     .go
        lea     rsi, [s_nocpu]
        call    err_z
        mov     ebx, EXIT_NOCPU
        call    quit
        ud2
.go:    mov     rcx, [C(C_HEAP)]
        test    rcx, rcx
        jz      .main
        lea     rax, [blob]
        add     rcx, rax
        mov     rax, rsp
        call    rcx                     ; heap_start
.main:  lea     rax, [blob]
        add     rax, [C(C_MAIN)]
        call    rax                     ; main returns the exit code in eax
        mov     ebx, eax
        lea     rax, [rsp-8]            ; if this fails, who called is this
        mov     [CALLER], rax
        call    flush
        cmp     qword [C(C_DEBUG)], 0
        je      .quit
        mov     r12d, ebx
        lea     rbx, [D(D_THREAD)]      ; the heap of the first thread
        cmp     qword [rbx+HP_SHARES], 0
        je      .alone
        SHARED  35                      ; let_go, for what is `own` in a Mutex or a Channel
.alone: mov     ebx, r12d
.count: lea     rsi, [s_live]
        call    err_z
        mov     rax, [D(D_LIVE)]
        call    err_u64
        lea     rsi, [s_peak]
        call    err_z
        mov     rax, [D(D_PEAK)]
        call    err_u64
        lea     rsi, [s_count]
        call    err_z
        mov     rax, [D(D_COUNT)]
        call    err_u64
        lea     rsi, [s_nl]
        call    err_z

.quit:  call    quit
        ud2

quit:   ; ebx = exit code. Rsp is a multiple of 16 in who calls it
        cmp     byte [D(D_THREADED)], 0
        je      .now
        sub     rsp, 8
        SHARED  42                      ; stay, which does not return if only a task ends
        add     rsp, 8
.now:
%if WINDOWS
        sub     rsp, 40
        mov     ecx, ebx
        SYSTEM  ExitProcess
%else
        mov     edi, ebx
        mov     eax, 231                ; exit_group
        syscall
%endif
        ud2

%if WINDOWS == 0
; pipe_signal: SIGPIPE does what rax says from now on. Returns rax = what it did before.
pipe_signal:
        push    rsi
        push    rdi
        sub     rsp, 32                 ; struct sigaction
        mov     [rsp], rax
        xor     eax, eax
        mov     [rsp+8], rax
        mov     [rsp+16], rax
        mov     [rsp+24], rax
        mov     edi, 13
        mov     rsi, rsp
        mov     rdx, rsp
        mov     r10d, 8
        mov     eax, 13                 ; rt_sigaction
        syscall
        mov     rax, [rsp]
        add     rsp, 32
        pop     rdi
        pop     rsi
        ret
%endif

; output_failed: what the program wrote was lost. Ends the process. eax = result of os_write
output_failed:
        ENDING
        cmp     eax, OS_CLOSED          ; who closes a pipe has read enough
        je      .quit
        lea     rsi, [s_output]
        call    err_z
.quit:  mov     ebx, EXIT_OUTPUT
        call    quit
        ud2

; defect: the program has a bug. Reports it and ends the process. al = its kind, the rest of eax =
; the number of the file, whose names come one after the other, edx = line, ecx = column. With 0x80 in
; al, r8 = the index and r9 = the length that did not agree
defect:
        ENDING
        movzx   ebx, al
        btr     ebx, 7
        setc    r15b
        jnc     .kept                   ; D0007 has little stack left
        push    r8
        push    r9
.kept:
        shr     eax, 8
        mov     r14d, eax
        mov     r12d, edx
        mov     r13d, ecx
        call    send                    ; a failure here does not hide the defect
        cmp     byte [D(D_EAGER)], 0
        je      .told
        lea     rsi, [s_nl]             ; in a test, always the start of a line
        call    err_z
.told:
        lea     rsi, [s_defect]
        test    ebx, ebx
        jnz     .named
        lea     rsi, [s_error]
        call    err_z
        jmp     .place
.named: call    err_z
        cmp     ebx, 10
        jae     .number
        lea     rsi, [s_zero]
        call    err_z
.number:
        mov     eax, ebx
        call    err_u64
        lea     rsi, [defect_names]
.find:  dec     ebx
        jz      .found
.skip:  lodsb
        test    al, al
        jnz     .skip
        jmp     .find
.found: call    err_z
.place: mov     eax, r14d
        mov     edx, r12d
        mov     ecx, r13d
        call    err_place
        THREAD  r10
        mov     r12, [r10+TH_DETAIL]
        test    r12, r12
        jz      .end
        lea     rsi, [s_then]
        call    err_z
        lea     rsi, [r12+OBJ_DATA]
        mov     rdx, [r12+OBJ_LEN]
        mov     edi, 2
        call    os_write
.end:   lea     rsi, [s_nl]
        call    err_z
        test    r15b, r15b
        jz      .who
        lea     rsi, [s_index]
        call    err_z
        mov     rax, [rsp+8]
        call    err_u64
        lea     rsi, [s_length]
        call    err_z
        mov     rax, [rsp]
        call    err_u64
        lea     rsi, [s_nl]
        call    err_z
.who:   call    who_called
        mov     ebx, EXIT_DEFECT
        call    quit
        ud2

; err_place: write to standard error the place with the file eax, line edx and column ecx
err_place:
        push    rcx
        push    rdx
        push    rax
        lea     rsi, [s_at]
        call    err_z
        pop     rax
        lea     rsi, [blob]
        add     rsi, [C(C_FILE)]
.file:  mov     rdx, [rsi+OBJ_LEN]
        dec     eax
        js      .path
        lea     rsi, [rsi+rdx+OBJ_DATA+15]
        and     rsi, -16
        jmp     .file
.path:  add     rsi, OBJ_DATA
        mov     edi, 2
        call    os_write
        lea     rsi, [s_colon]
        call    err_z
        pop     rax
        call    err_u64
        lea     rsi, [s_colon]
        call    err_z
        pop     rax
        jmp     err_u64

CONST
s_fail_alloc: db "TYPES_FAIL_ALLOC", 0
s_defect:     db "defect D00", 0
defect_names: db " index_out_of_bounds", 0
              db " integer_overflow", 0
              db " division_by_zero", 0
              db " conversion_out_of_range", 0
              db " shift_out_of_range", 0
              db " null_value", 0
              db " stack_overflow", 0
              db " invalid_argument", 0
              db " assertion_failed", 0
              db " array_grew", 0
              db " held_thread", 0
              db " broken_lock", 0
s_error:      db "error", 0
s_at:         db " at ", 0
s_then:       db ": ", 0
s_zero:       db "0", 0
s_index:      db "  index ", 0
s_length:     db ", length ", 0
s_colon:      db ":", 0
s_nocpu:      db "this program needs a CPU with SSE4.2", 10, 0
s_no_random:  db "the system gave no random numbers", 10, 0
s_output:     db "output failed"
s_nl:         db 10, 0
s_live:       db "alloc live=", 0
s_peak:       db " peak=", 0
s_count:      db " count=", 0
s_true:       db "true"
s_false:      db "false"
TEXT

; no_random: the system gave no random numbers, which a program can do nothing about
no_random:
        ENDING
        call    flush
        lea     rsi, [s_no_random]
        call    err_z
        mov     ebx, EXIT_EXHAUSTED
        call    quit
        ud2

; err_z: write the zero-terminated text at rsi to standard error
err_z:
        xor     edx, edx
.l:     cmp     byte [rsi+rdx], 0
        je      .w
        inc     edx
        jmp     .l
.w:     mov     edi, 2
        jmp     os_write

; err_u64: write rax in decimal to standard error
err_u64:
        push    rbp
        mov     rbp, rsp
        sub     rsp, 32
        mov     rcx, rbp
        call    u64_digits
        mov     rsi, rcx
        mov     rdx, rbp
        sub     rdx, rcx
        mov     edi, 2
        call    os_write
        leave
        ret

; ---------------------------------------------------------------- operating system

%include "os.inc"
%include "overflow.inc"
%include "calls.inc"

; ---------------------------------------------------------------- numbers

; f2i: truncates toward zero. In range when -2^63 <= x < 2^63.
f2i:
        cvttsd2si rax, xmm0
        mov     rcx, 0x8000000000000000 ; also the result for anything out of range
        cmp     rax, rcx
        jne     .ok
        movq    rcx, xmm0
        mov     rdx, 0xc3e0000000000000 ; -2^63 itself
        cmp     rcx, rdx
        jne     bad_number
.ok:    clc
        ret
bad_number:
        stc
        ret

; f2u: truncates toward zero. In range when -1 < x < 2^64.
f2u:
        mov     rax, 0xbff0000000000000 ; -1
        movq    xmm1, rax
        ucomisd xmm0, xmm1
        jbe     bad_number              ; also when x is NaN
        mov     rax, 0x43e0000000000000 ; 2^63
        movq    xmm1, rax
        ucomisd xmm0, xmm1
        jae     .high
        cvttsd2si rax, xmm0
        clc
        ret
.high:  subsd   xmm0, xmm1
        ucomisd xmm0, xmm1
        jae     bad_number
        cvttsd2si rax, xmm0
        btc     rax, 63
        clc
        ret

; u2f: rounds to nearest, ties to even
u2f:
        test    rax, rax
        js      .high
        cvtsi2sd xmm0, rax
        ret
.high:  mov     rcx, rax
        shr     rcx, 1
        and     eax, 1                  ; keep the lost bit, so that rounding stays exact
        or      rcx, rax
        cvtsi2sd xmm0, rcx
        addsd   xmm0, xmm0
        ret

; ---------------------------------------------------------------- output

; put: append rcx bytes at rdx to the output buffer
put:
        call    hold_writer
        push    rsi
        push    rdi
        mov     rsi, rdx
.more:  mov     rax, [D(D_OUTLEN)]
        mov     rdx, OUTBUF_SIZE
        sub     rdx, rax                ; room left
        cmp     rdx, rcx
        cmova   rdx, rcx
        lea     rdi, [D(D_OUTBUF)]
        add     rdi, rax
        add     rax, rdx
        mov     [D(D_OUTLEN)], rax
        sub     rcx, rdx
        xchg    rcx, rdx
        rep     movsb
        mov     rcx, rdx
        test    rcx, rcx
        jz      .r
        push    rcx
        call    flush
        pop     rcx
        jmp     .more
.r:     pop     rdi
        pop     rsi
        ret

putc:
        push    rax
        mov     rdx, rsp
        mov     ecx, 1
        call    put
        pop     rax
        ret

newline:
        mov     al, 10
        call    putc
        cmp     byte [D(D_EAGER)], 0
        je      let_writer
        call    flush
        jmp     let_writer

; flush: sends what waits in the buffer, or ends the process
flush:
        call    send
        test    eax, eax
        jnz     output_failed
        ret

; send: the same, but returns the result of os_write. What was not sent is lost.
send:
        cmp     byte [D(D_THREADED)], 0
        je      send_now
        SHARED  8                       ; is_writer
        push    rax
        call    hold_writer
        call    send_now
        pop     rcx
        test    ecx, ecx
        jz      let_writer
        ret
send_now:
        push    rsi
        push    rdi
        lea     rsi, [D(D_OUTBUF)]
        mov     rdx, [D(D_OUTLEN)]
        mov     edi, 1
        call    os_write
        mov     qword [D(D_OUTLEN)], 0
        pop     rdi
        pop     rsi
        ret

write_str:
        mov     rcx, [rax+OBJ_LEN]
        lea     rdx, [rax+OBJ_DATA]
        jmp     put

write_bool:
        lea     rdx, [s_true]
        mov     ecx, 4
        test    al, al
        jnz     put
        lea     rdx, [s_false]
        mov     ecx, 5
        jmp     put

write_i64:
        test    rax, rax
        jns     write_u64
        push    rax
        mov     al, '-'
        call    putc
        pop     rax
        neg     rax
write_u64:
        push    rbp
        mov     rbp, rsp
        sub     rsp, 32
        mov     rcx, rbp
        call    u64_digits
        mov     rdx, rcx
        mov     rcx, rbp
        sub     rcx, rdx
        call    put
        leave
        ret

; u64_digits: decimal digits of rax ending just before rcx. Returns rcx = first digit.
u64_digits:
        mov     r8d, 10
.l:     xor     edx, edx
        div     r8
        add     dl, '0'
        dec     rcx
        mov     [rcx], dl
        test    rax, rax
        jnz     .l
        ret

        PART    memory
%include "memory.inc"
        PART    input
%include "input.inc"
        PART    env
%include "env.inc"
        PART    managed
%include "managed.inc"
        PART    wait
%include "wait.inc"
        PART    copy
%include "graph.inc"
        PART    hash
%include "hash.inc"
        PART    system
%include "system.inc"
        PART    stop
%include "stop.inc"
        PART    host
%include "host.inc"
        PART    task
%include "task.inc"
        PART    keeps
%include "keeps.inc"
        PART    stats
%include "stats.inc"
%include "live.inc"
        PART    thread
%include "thread.inc"
        PART    async
%include "async.inc"
text_end:

        [section .sites]
sites_end:
        CONST
        times   CONST_SIZE-($-consts) db 0
