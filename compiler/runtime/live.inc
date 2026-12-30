; New code for a program that is running, only with `types run --watch`.
;
; The program calls its own functions through a table of addresses, which the unit in use has: D_UNIT
; points to it. A unit is what the compiler made at once: at first, that is the program itself. In its
; constants, from the text of the program on,
;       d: the unit before it, or 0, d: where its code starts and d: ends,
;       d: its list of functions, as in calls.inc,
;       d: how many functions it changes, d: the list of them, by number, 4 bytes each;
;       for each function of the program, by number, d: its code.
; A thread that touches nothing else of the program waits for units. It puts each one in its place, where
; nobody can write to it, and then changes D_UNIT: the next call of any function uses the new table.
; What came before stays where it is, because it can be running.
;
; The compiler asks with LIVE_ORDER bytes, and on Linux a file with them:
;       q: the place of the unit, from the text on, q: the size of its code, and q: of all of it,
;       q: where its table is; on Windows, the path of the file, in UTF-16, ended by a zero.
; The answer has 8 bytes for each function that changes, with how many calls of it had not returned,
; and 8 more: 0, or 1 << 63 | why not, which comes alone. The first thing that the thread sends is the
; address of the text.

; The first four are in calls.inc.
%define U_CHANGED    16
%define U_LIST       20

%define LIVE_ORDER   (32 + PATH_MAX*2)
%define LIVE_STACK   0x10000

        PART    live
        ENTRY   live_start

; live_start: what runs in the place of main.
live_start:
        sub     rsp, 136
        lea     rax, [blob]
        add     rax, [C(C_UNIT)]
        mov     [D(D_UNIT)], rax
        mov     rax, [C(C_ACTIVE)]
        call    os_pages
        test    rax, rax
        jz      .no
        mov     [D(D_ACTIVE)], rax
%if WINDOWS
        xor     ecx, ecx
        mov     edx, LIVE_STACK
        lea     r8, [loader]
        xor     r9d, r9d
        mov     qword [rsp+32], 0
        mov     qword [rsp+40], 0
        SYSTEM  CreateThread
        test    rax, rax
        jz      .no
        mov     rcx, rax
        SYSTEM  CloseHandle
%else
        mov     edi, [C(C_WIRE)]
        mov     esi, 2                  ; F_SETFD, FD_CLOEXEC: the programs that this one runs do not have it
        mov     edx, 1
        mov     eax, 72
        syscall
        mov     eax, LIVE_STACK
        call    os_pages
        test    rax, rax
        jz      .no
        lea     r12, [rax+LIVE_STACK]
        mov     qword [rsp], -1         ; the signals are for the thread of the program
        xor     edi, edi
        mov     rsi, rsp
        lea     rdx, [rsp+8]
        mov     r10d, 8
        mov     eax, 14                 ; rt_sigprocmask
        syscall
        mov     edi, 0x50f00            ; the same memory, files, signals and process
        mov     rsi, r12
        xor     edx, edx
        xor     r10d, r10d
        xor     r8d, r8d
        mov     eax, 56                 ; clone
        syscall
        test    rax, rax
        jz      .loader
        js      .no
        mov     edi, 2                  ; SIG_SETMASK: as they were
        lea     rsi, [rsp+8]
        xor     edx, edx
        mov     r10d, 8
        mov     eax, 14
        syscall
%endif
        lea     rax, [blob]
        add     rax, [C(C_FIRST)]
        call    rax                     ; main
        add     rsp, 136
        ret
.no:    lea     rsi, [s_noloader]
        call    err_z
        mov     ebx, EXIT_NOCPU
        call    quit
        ud2
%if WINDOWS == 0
.loader:
        call    loader                  ; in its own stack
        ud2
%endif

        CONST
s_noloader: db  "types: the system has no room for what replaces functions", 10, 0
        TEXT

%if WINDOWS

%define LV_ORDER     64
%define LV_DONE      (LV_ORDER + LIVE_ORDER)
%define LV_ANSWER    (LV_DONE + 8)
%define LV_SIZE      ((LV_ANSWER + 8 + 15) / 16 * 16)

; loader: the thread. Rbx = the text, rbp = its frame.
loader:
        push    rbx
        push    rbp
        mov     rbp, rsp
        sub     rsp, LV_SIZE + 64
        and     rsp, -16
        lea     rbx, [blob]
        mov     rax, rbx
        call    answer
.next:  xor     esi, esi
.read:  mov     rcx, [C(C_WIRE)]
        lea     rdx, [rsp+LV_ORDER+rsi]
        mov     r8d, LIVE_ORDER
        sub     r8d, esi
        lea     r9, [rsp+LV_DONE]
        mov     qword [rsp+32], 0
        SYSTEM  ReadFile
        test    eax, eax
        jz      .gone
        mov     eax, [rsp+LV_DONE]
        test    eax, eax
        jz      .gone
        add     esi, eax
        cmp     esi, LIVE_ORDER
        jb      .read
        lea     rcx, [rsp+LV_ORDER+32]
        mov     edx, 0xa0000000         ; GENERIC_READ | GENERIC_EXECUTE
        mov     r8d, 5                  ; others can read or delete it, and not write to it
        xor     r9d, r9d
        mov     qword [rsp+32], 3       ; OPEN_EXISTING
        mov     qword [rsp+40], 0
        mov     qword [rsp+48], 0
        SYSTEM  CreateFileW
        cmp     rax, -1
        je      .failed
        mov     rcx, rax                ; it stays open, and nobody can write to it, until the end
        xor     edx, edx
        mov     r8d, 0x20               ; PAGE_EXECUTE_READ
        xor     r9d, r9d
        mov     qword [rsp+32], 0
        mov     qword [rsp+40], 0
        SYSTEM  CreateMapping
        test    rax, rax
        jz      .failed
        mov     rdi, rax
        mov     r13, [rsp+LV_ORDER]     ; its place
        add     r13, rbx
        mov     rsi, [rsp+LV_ORDER+8]   ; the size of the code
        mov     r12, [rsp+LV_ORDER+16]
        sub     r12, rsi                ; and of the constants
        mov     rcx, rdi
        mov     edx, 0x24               ; FILE_MAP_READ | FILE_MAP_EXECUTE
        xor     r8d, r8d
        xor     r9d, r9d
        mov     [rsp+32], rsi
        mov     [rsp+40], r13
        SYSTEM  MapView
        test    rax, rax
        jz      .failed
        mov     rcx, rdi
        mov     edx, 4                  ; FILE_MAP_READ
        xor     r8d, r8d
        mov     r9, rsi
        mov     [rsp+32], r12
        lea     rax, [r13+rsi]
        mov     [rsp+40], rax
        SYSTEM  MapView
        test    rax, rax
        jz      .failed
        mov     rsi, [rsp+LV_ORDER+24]
        add     rsi, rbx
        call    use_unit
        jmp     .next
.failed:
        mov     rax, [gs:0x30]
        mov     eax, [rax+0x68]         ; the last error
        bts     rax, 63
        call    answer
        jmp     .next
.gone:  lea     rsp, [rbp]
        pop     rbp
        pop     rbx
        xor     eax, eax
        ret

; answer: sends rax
answer:
        push    rbp
        mov     rbp, rsp
        sub     rsp, 64
        and     rsp, -16
        mov     [rsp+40], rax
        mov     rcx, [C(C_ANSWER)]
        lea     rdx, [rsp+40]
        mov     r8d, 8
        lea     r9, [rsp+48]
        mov     qword [rsp+32], 0
        SYSTEM  WriteFile
        leave
        ret

%else

%define LV_ORDER     0
%define LV_BYTES     32                 ; struct iovec
%define LV_MESSAGE   48                 ; struct msghdr, 56 bytes
%define LV_FILE      112                ; struct cmsghdr, 16 bytes, and the file
%define LV_SIZE      144

; loader: the thread. Rbx = the text, r14 = the file of the unit.
loader:
        sub     rsp, 152                ; LV_SIZE and 8
        lea     rbx, [blob]
        mov     rax, rbx
        call    answer
.next:  lea     rax, [rsp+LV_ORDER]
        mov     [rsp+LV_BYTES], rax
        mov     qword [rsp+LV_BYTES+8], 32
        xor     eax, eax
        mov     [rsp+LV_MESSAGE], rax
        mov     [rsp+LV_MESSAGE+8], rax
        lea     rcx, [rsp+LV_BYTES]
        mov     [rsp+LV_MESSAGE+16], rcx
        mov     qword [rsp+LV_MESSAGE+24], 1
        lea     rcx, [rsp+LV_FILE]
        mov     [rsp+LV_MESSAGE+32], rcx
        mov     qword [rsp+LV_MESSAGE+40], 24
        mov     [rsp+LV_MESSAGE+48], rax
        mov     [rsp+LV_FILE], rax
        mov     edi, [C(C_WIRE)]
        lea     rsi, [rsp+LV_MESSAGE]
        mov     edx, 0x40000000         ; MSG_CMSG_CLOEXEC
        mov     eax, 47                 ; recvmsg
        syscall
        cmp     rax, -4                 ; EINTR
        je      .next
        cmp     rax, 32
        jne     .gone
        cmp     qword [rsp+LV_FILE], 20 ; one file
        jne     .gone
        mov     r14d, [rsp+LV_FILE+16]
        mov     edi, r14d
        mov     esi, 1034               ; F_GET_SEALS: neither its size nor what it has can change
        mov     eax, 72
        syscall
        and     eax, 15
        cmp     eax, 15
        jne     .failed
        mov     r12, [rsp+LV_ORDER]     ; its place
        add     r12, rbx
        mov     r13, [rsp+LV_ORDER+8]   ; the size of the code
        mov     rdi, r12
        mov     rsi, r13
        mov     edx, 5                  ; PROT_READ | PROT_EXEC
        xor     r9d, r9d
        call    map_unit
        jnz     .failed
        lea     rdi, [r12+r13]
        mov     rsi, [rsp+LV_ORDER+16]
        sub     rsi, r13                ; and of the constants
        mov     edx, 1                  ; PROT_READ
        mov     r9, r13
        call    map_unit
        jnz     .failed
        call    close_unit
        mov     rsi, [rsp+LV_ORDER+24]
        add     rsi, rbx
        call    use_unit
        jmp     .next
.failed:
        call    close_unit
        mov     eax, 1
        bts     rax, 63
        call    answer
        jmp     .next
.gone:  xor     edi, edi
        mov     eax, 60                 ; exit: only this thread
        syscall
        ud2

; map_unit: rsi bytes of the file r14, from r9 on, at rdi, for what edx says. The zero flag is off if
; the place is not free.
map_unit:
        mov     r10d, 0x100002          ; MAP_PRIVATE | MAP_FIXED_NOREPLACE
        mov     r8, r14
        mov     eax, 9                  ; mmap
        syscall
        cmp     rax, rdi
        ret

close_unit:
        mov     edi, r14d
        mov     eax, 3
        syscall
        ret

; answer: sends rax
answer:
        push    rax
.again: mov     edi, [C(C_WIRE)]
        mov     rsi, rsp
        mov     edx, 8
        mov     eax, 1
        syscall
        cmp     rax, -4                 ; EINTR
        je      .again
        pop     rax
        ret

%endif

; use_unit: from now on, calls use the unit rsi. Answers.
use_unit:
        push    rbp
        push    rdi
        push    r12
        mov     r12d, [rsi+U_CHANGED]
        mov     edi, [rsi+U_LIST]
        add     rdi, rbx
        mov     rbp, rsi
.next:  test    r12d, r12d
        jz      .all
        mov     eax, [rdi]
        mov     rcx, [D(D_ACTIVE)]
        mov     eax, [rcx+rax*4]
        push    rdi
        call    answer
        pop     rdi
        add     rdi, 4
        dec     r12d
        jmp     .next
.all:   xchg    [D(D_UNIT)], rbp
        xor     eax, eax
        call    answer
        pop     r12
        pop     rdi
        pop     rbp
        ret
