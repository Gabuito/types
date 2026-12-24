; Runtime of Types programs. Assembled as a flat, position-independent blob, once per
; system (-DWINDOWS=0 or 1), and copied by the compiler to the start of every program text.
;
; Unless stated otherwise, routines preserve rbx, rbp, rsi, rdi, r12-r15 and may change
; rax, rcx, rdx, r8-r11 and xmm0-xmm5. Register-allocated locals rely on this.

        bits    64
        default rel
        org     0
%include "layout.inc"
%define D(x) rel blob - DATA_SIZE + (x)

blob:
; The program calls the runtime through these, which keep where: see overflow.inc.
%macro ENTRY 1
        align   ENTRY_SIZE, db 0xcc
        mov     [D(D_CALLER)], rsp
        jmp     near %1
%endmacro
        ENTRY   start
        ENTRY   run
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
%if ($ - blob) != RT_HOST
  %error "runtime entry table does not match layout.inc"
%endif
        dq      host - blob
%if WINDOWS
        dq      loader - blob
%else
        dq      0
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
        mov     eax, 1                  ; SIG_IGN: writing to a closed pipe is an error like others
        call    pipe_signal
        mov     [D(D_PIPE)], rax
        call    watch_stack
%endif
        cld
        and     rsp, -16
        xor     ebp, ebp
%if WINDOWS
        sub     rsp, 48
        mov     ecx, 1
        lea     rdx, [on_exception]
        call    [D(I_AddHandler)]
        mov     dword [rsp+40], STACK_LEFT
        lea     rcx, [rsp+40]
        call    [D(I_StackGuarantee)]
        mov     rcx, [gs:0x1478]        ; the lowest address of the stack. Where all of it is usable
        add     rcx, STACK_LEFT+0x1000  ; from the start, as in Wine, the guard page is too low to
        mov     edx, 0x1000             ; leave those bytes, so this puts another one. Windows has
        mov     r8d, 0x104              ; nothing there yet, refuses, and puts it by itself.
        lea     r9, [rsp+40]            ; PAGE_READWRITE | PAGE_GUARD
        call    [D(I_VirtualProtect)]
        add     rsp, 48
%endif
        cmp     qword [D(D_DEBUG)], 0
        je      .cpu
        lea     rdx, [s_fail_alloc]
        call    read_env
        mov     [D(D_FAILAT)], rax      ; -1 is as good as none
.cpu:   cmp     qword [D(D_NEEDSSE42)], 0
        je      .go
        mov     eax, 1
        cpuid
        test    ecx, 1 << 20
        jnz     .go
        lea     rsi, [s_nocpu]
        call    err_z
        mov     ebx, EXIT_NOCPU
        jmp     quit
.go:    mov     rcx, [D(D_HEAP)]
        test    rcx, rcx
        jz      .main
        lea     rax, [blob]
        add     rcx, rax
        mov     rax, rsp
        call    rcx                     ; heap_start
.main:  lea     rax, [blob]
        add     rax, [D(D_MAIN)]
        call    rax                     ; main returns the exit code in eax
        mov     ebx, eax
        and     rsp, -16
        call    flush
        cmp     qword [D(D_DEBUG)], 0
        je      quit
        lea     rsi, [s_live]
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

quit:   ; ebx = exit code
%if WINDOWS
        and     rsp, -16
        sub     rsp, 32
        mov     ecx, ebx
        call    [D(I_ExitProcess)]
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
        and     rsp, -16
        cmp     eax, OS_CLOSED          ; who closes a pipe has read enough
        je      .quit
        lea     rsi, [s_output]
        call    err_z
.quit:  mov     ebx, EXIT_OUTPUT
        jmp     quit

; defect: the program has a bug. Reports it and ends the process. al = its kind, the rest of eax =
; the number of the file, whose names come one after the other, edx = line, ecx = column
defect:
        and     rsp, -16
        movzx   ebx, al
        shr     eax, 8
        mov     r14d, eax
        mov     r12d, edx
        mov     r13d, ecx
        call    send                    ; a failure here does not hide the defect
        lea     rsi, [s_defect]
        call    err_z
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
        lea     rsi, [s_at]
        call    err_z
        lea     rsi, [blob]
        add     rsi, [D(D_FILE)]
.file:  mov     rdx, [rsi+OBJ_LEN]
        dec     r14d
        js      .path
        lea     rsi, [rsi+rdx+OBJ_DATA+15]
        and     rsi, -16
        jmp     .file
.path:
        add     rsi, OBJ_DATA
        mov     edi, 2
        call    os_write
        lea     rsi, [s_colon]
        call    err_z
        mov     eax, r12d
        call    err_u64
        lea     rsi, [s_colon]
        call    err_z
        mov     eax, r13d
        call    err_u64
        lea     rsi, [s_nl]
        call    err_z
        mov     ebx, EXIT_DEFECT
        jmp     quit

; read_env: the decimal value of the environment variable named at rdx, or -1 if it is not set.
; Preserves only rbx, rbp and r12 to r15.
read_env:
%if WINDOWS
        push    rbp
        mov     rbp, rsp
        sub     rsp, 64
        and     rsp, -16
        mov     rcx, rdx
        lea     rdx, [rbp-32]
        mov     r8d, 32
        call    [D(I_GetEnvA)]
        lea     rsi, [rbp-32]
        dec     eax
        cmp     eax, 31
        jae     .none
        call    .parse
        leave
        ret
.none:  mov     rax, -1
        leave
        ret
%else
        mov     rsi, [D(D_ENV)]
.var:   mov     rdi, [rsi]
        add     rsi, 8
        test    rdi, rdi
        jz      .none
        mov     rcx, rdx
.cmp:   mov     al, [rcx]
        test    al, al
        jz      .eq
        cmp     al, [rdi]
        jne     .var
        inc     rcx
        inc     rdi
        jmp     .cmp
.eq:    cmp     byte [rdi], '='
        jne     .var
        lea     rsi, [rdi+1]
        jmp     .parse
.none:  mov     rax, -1
        ret
%endif
.parse: xor     ecx, ecx
        xor     eax, eax
.digit: lodsb
        sub     al, '0'
        cmp     al, 9
        ja      .end
        imul    rcx, rcx, 10
        add     rcx, rax
        jmp     .digit
.end:   mov     rax, rcx
        ret

s_fail_alloc: db "TYPES_FAIL_ALLOC", 0
s_defect:     db "defect D000", 0
defect_names: db " index_out_of_bounds", 0
              db " integer_overflow", 0
              db " division_by_zero", 0
              db " conversion_out_of_range", 0
              db " shift_out_of_range", 0
              db " null_value", 0
              db " stack_overflow", 0
s_at:         db " at ", 0
s_colon:      db ":", 0
s_nl:         db 10, 0
s_nocpu:      db "this program needs a CPU with SSE4.2", 10, 0
s_output:     db "output failed", 10, 0
s_live:       db "alloc live=", 0
s_peak:       db " peak=", 0
s_count:      db " count=", 0
s_true:       db "true"
s_false:      db "false"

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

; read: fill the u8 array in rax from standard input, until full or end of input.
; Returns rax = bytes read, or -1 on error.
read:
        push    rbx
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        push    r12
        push    r13
        push    r14
        and     rsp, -16
        mov     r13, [rax+OBJ_LEN]
        lea     r12, [rax+OBJ_DATA]
        mov     r14, r12
        mov     rcx, [D(D_INEND)]       ; what was read ahead comes first
        sub     rcx, [D(D_INPOS)]
        jz      .wait
        cmp     rcx, r13
        cmova   rcx, r13
        mov     rsi, [D(D_INBUF)]
        add     rsi, [D(D_INPOS)]
        add     rsi, OBJ_DATA
        add     [D(D_INPOS)], rcx
        sub     r13, rcx
        mov     rdi, r12
        rep     movsb
        mov     r12, rdi
.wait:  call    flush                   ; a prompt must appear before the program waits
%if WINDOWS
        sub     rsp, 48
        mov     ecx, -10
        call    [D(I_GetStdHandle)]
        mov     rbx, rax
%endif
.l:     test    r13, r13
        jz      .done
%if WINDOWS
        mov     rcx, rbx
        mov     rdx, r12
        mov     r8d, 0x40000000
        cmp     r13, r8
        cmovb   r8, r13
        lea     r9, [rsp+40]
        mov     dword [rsp+40], 0
        mov     qword [rsp+32], 0
        call    [D(I_ReadFile)]
        test    eax, eax
        jz      .winerr
        mov     eax, [rsp+40]
%else
        xor     edi, edi
        mov     rsi, r12
        mov     rdx, r13
        xor     eax, eax
        syscall
        cmp     rax, -4
        je      .l
        test    rax, rax
        js      .fail
%endif
        test    rax, rax
        jz      .done
        add     r12, rax
        sub     r13, rax
        jmp     .l
%if WINDOWS
.winerr:                                ; a closed pipe is reported as an error
        mov     rax, [gs:0x30]
        cmp     dword [rax+0x68], 109   ; ERROR_BROKEN_PIPE
        je      .done
%endif
.fail:  mov     rax, -1
        jmp     .ret
.done:  mov     rax, r12
        sub     rax, r14
.ret:
        lea     rsp, [rbp-40]
        pop     r14
        pop     r13
        pop     r12
        pop     rdi
        pop     rsi
        pop     rbp
        pop     rbx
        ret

; read_all: like read, but the whole input must fit. Returns -2 if a byte is left: it is kept
; for the next reading.
read_all:
        push    rbx
        mov     rbx, [rax+OBJ_LEN]
        call    read
        cmp     rax, rbx                ; less is the end of the input, or an error
        jne     .r
        mov     rax, [D(D_INEND)]
        cmp     rax, [D(D_INPOS)]
        jne     .left
        mov     rax, [D(D_INBUF)]
        test    rax, rax
        jnz     .one
        lea     rax, [D(D_AHEAD)]
        mov     [D(D_INBUF)], rax
.one:   mov     qword [rax+OBJ_LEN], 1
        call    read
        test    rax, rax
        js      .r
        jz      .all
        mov     qword [D(D_INPOS)], 0
        mov     [D(D_INEND)], rax
.left:  mov     rax, -2
        jmp     .r
.all:   mov     rax, rbx
.r:     pop     rbx
        ret

; os_unpages: rax = address, rdx = size
os_unpages:
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        and     rsp, -16
%if WINDOWS
        sub     rsp, 32
        mov     rcx, rax
        xor     edx, edx
        mov     r8d, 0x8000             ; MEM_RELEASE
        call    [D(I_VirtualFree)]
%else
        mov     rdi, rax
        mov     rsi, rdx
        mov     eax, 11
        syscall
%endif
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret

; ---------------------------------------------------------------- memory
; Blocks up to 32 KB come from free lists of power-of-two sizes, carved from 1 MB chunks.
; Larger blocks come straight from the system and return to it when freed.

%define SMALL_MAX 0x8000
%define CHUNK     0x100000

alloc:
        push    rbx
        inc     qword [D(D_COUNT)]
        mov     rdx, [D(D_COUNT)]
        cmp     rdx, [D(D_FAILAT)]
        je      .fail
        mov     rdx, rax
        shr     rdx, 47                 ; no address space holds more than this
        jnz     .fail
        mov     r10, rax                ; length
        shl     rax, cl
        mov     r9, rax                 ; bytes of elements
        add     rax, OBJ_DATA
        cmp     rax, SMALL_MAX
        ja      .large

        call    size_class
        mov     r11d, 1
        shl     r11, cl                 ; block size
        lea     rbx, [D(D_FREE)]
        mov     rax, [rbx+rcx*8]
        test    rax, rax
        jz      .carve
        mov     rdx, [rax]
        mov     [rbx+rcx*8], rdx
.zero:  mov     qword [rax+r11-8], 0    ; a reused block has old contents
        mov     qword [rax+r11-16], 0
        sub     r11, 16
        jnz     .zero
        jmp     .done
.carve: mov     rax, [D(D_CHUNK)]
        lea     rdx, [rax+r11]
        cmp     rdx, [D(D_CHUNKEND)]
        ja      .chunk
        mov     [D(D_CHUNK)], rdx
        jmp     .done
.chunk: push    r9
        push    r10
        push    r11
        mov     eax, CHUNK
        call    os_pages
        pop     r11
        pop     r10
        pop     r9
        test    rax, rax
        jz      .fail
        mov     [D(D_CHUNK)], rax
        lea     rdx, [rax+CHUNK]
        mov     [D(D_CHUNKEND)], rdx
        jmp     .carve

.large: push    r9
        push    r10
        add     rax, 4095
        and     rax, -4096
        call    os_pages
        pop     r10
        pop     r9
        test    rax, rax
        jz      .fail
.done:  mov     [rax+OBJ_LEN], r10
        add     r9, [D(D_LIVE)]
        mov     [D(D_LIVE)], r9
        cmp     r9, [D(D_PEAK)]
        jbe     .r
        mov     [D(D_PEAK)], r9
.r:     pop     rbx
        ret
.fail:  xor     eax, eax
        pop     rbx
        ret

; size_class: ecx = c, the smallest c >= 5 with rax <= 1 << c
size_class:
        lea     rcx, [rax-1]
        or      rcx, 31
        bsr     rcx, rcx
        inc     ecx
        ret

free:
        test    rax, rax
        jz      .r
        mov     r8, rax
        mov     rax, [r8+OBJ_LEN]
        shl     rax, cl
        sub     [D(D_LIVE)], rax
        add     rax, OBJ_DATA
        cmp     rax, SMALL_MAX
        ja      .large
        call    size_class
        lea     rax, [D(D_FREE)]
        mov     rdx, [rax+rcx*8]
        mov     [r8], rdx
        mov     [rax+rcx*8], r8
.r:     ret
.large: lea     rdx, [rax+4095]
        and     rdx, -4096
        mov     rax, r8
        jmp     os_unpages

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
        jmp     putc

; flush: sends what waits in the buffer, or ends the process
flush:
        call    send
        test    eax, eax
        jnz     output_failed
        ret

; send: the same, but returns the result of os_write. What was not sent is lost.
send:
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

        align   16, db 0xcc
%include "host.inc"
%include "managed.inc"
