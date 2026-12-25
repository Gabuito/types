; What the library uses to ask the system for something: only it can write these names. A call is
; as safe as its arguments, so each one is wrapped by a function that checks them.

; #call(target, a, b, c, d, e, f): u64. Linux: target is the number of a system call, and the
; result is what it returns. Windows: target is the address of a function.
system_call:
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
%if WINDOWS
        sub     rsp, 48
        and     rsp, -16
        mov     rcx, [rbp+24]
        mov     rdx, [rbp+32]
        mov     r8, [rbp+40]
        mov     r9, [rbp+48]
        mov     r10, [rbp+56]
        mov     [rsp+32], r10
        mov     [rsp+40], rax
        call    [rbp+16]
        mov     rcx, [gs:0x30]
        mov     ecx, [rcx+0x68]
        mov     [D(D_FAILURE)], rcx
%else
        mov     rdi, [rbp+24]
        mov     rsi, [rbp+32]
        mov     rdx, [rbp+40]
        mov     r10, [rbp+48]
        mov     r8, [rbp+56]
        mov     r9, rax
        mov     rax, [rbp+16]
        syscall
%endif
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret

; #callLong(target, arguments: u64[]): u64, for functions of Windows with more than 6 arguments.
; There are from 4 to 12.
system_call_long:
%if WINDOWS
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        sub     rsp, 96
        and     rsp, -16
        mov     ecx, [rax+OBJ_LEN]
        mov     rsi, [rax+ARR_STORAGE]
        add     rsi, OBJ_DATA
        mov     rdi, rsp
        cld
        rep     movsq
        mov     rcx, [rsp]
        mov     rdx, [rsp+8]
        mov     r8, [rsp+16]
        mov     r9, [rsp+24]
        call    [rbp+16]
        mov     rcx, [gs:0x30]
        mov     ecx, [rcx+0x68]
        mov     [D(D_FAILURE)], rcx
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
        ret
%else
        ud2
%endif

; #failure(): u64, on Windows, why the last #call failed
system_failure:
        mov     rax, [D(D_FAILURE)]
        ret

; #imported(i): u64, on Windows, the address of function i of layout.inc. Only a program with
; the part RUN, like the compiler, has them all; others cannot use this
system_import:
%if WINDOWS
        xor     ecx, ecx
        cmp     rax, I_KERNEL
        setae   cl                      ; the zero after a library
        cmp     rax, I_SECURITY
        sbb     rcx, -1
        add     rax, rcx
        lea     rcx, [C(IAT_AT)]
        mov     rax, [rcx+rax*8]
        ret
%else
        ud2
%endif

; #windows(): boolean
system_windows:
        mov     eax, WINDOWS
        ret

; #place(x): u64, the address of a string or array
place_of:
        ret

; #word(address): u64, the 8 bytes there
word_at:
        mov     rax, [rax]
        ret

; #misuse(kind): void, the defect of this kind, at the last call of std in the program
misuse:
        mov     rdx, [D(D_SITE)]
        mov     rcx, rdx
        mov     rdi, rdx
        shr     rdi, 46
        shl     edi, 8
        or      eax, edi
        shr     rdx, 23
        and     edx, 0x7fffff
        and     ecx, 0x7fffff
        jmp     defect

; #environment(): u64, on Linux, the address of the list of the environment variables
environment:
%if WINDOWS
        ud2
%else
        mov     rax, [D(D_ENV)]
        ret
%endif

; close_resource: rax = what std keeps a file or connection in, or 0 for nothing to do. Closes it, once.
close_resource:
        test    rax, rax
        jz      .r
        mov     rcx, [rax+RESOURCE_HANDLE]
        cmp     rcx, -1
        je      .r
        mov     qword [rax+RESOURCE_HANDLE], -1
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        and     rsp, -16
%if WINDOWS
        sub     rsp, 32
        SYSTEM  CloseHandle
%else
        mov     rdi, rcx
        mov     eax, 3                  ; close
        syscall
%endif
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
.r:     ret
