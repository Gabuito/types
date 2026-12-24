; Host functions of the runtime: arguments, files and other programs.
;
; They are called like functions of the program: the last argument in rax, the others at
; [rsp+8], [rsp+16] and so on, results in rax. Those that can fail return edx = 0 on success.

        align   16, db 0xcc
host:
        ENTRY   read_arguments
        ENTRY   read_file
        ENTRY   write_file
        ENTRY   write_output
        ENTRY   write_error
        ENTRY   run_program
        align   8, db 0xcc
%if ($ - host) != HOST_ENTRIES*8
  %error "host entry table does not match layout.inc"
%endif
        dq      managed - blob

%define PATH_MAX 4096                   ; bytes of a path, with the zero that ends it

%macro HOST_ENTER 1                     ; bytes of local variables
        push    rbp
        mov     rbp, rsp
        push    rbx
        push    rsi
        push    rdi
        push    r12
        push    r13
        push    r14
        push    r15
  %rep (%1) / 4096                        ; an overflow must always hit the guard page
        sub     rsp, 4096
        or      dword [rsp], 0
  %endrep
        sub     rsp, (%1) % 4096
        and     rsp, -16
%endmacro
host_leave:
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
host_fail:
        mov     edx, 1
        jmp     host_leave

write_output:
        jmp     write_str
write_error:
        push    rsi
        push    rdi
        push    rax
        call    flush                   ; keep the order in which the program wrote
        pop     rax
        mov     rdx, [rax+OBJ_LEN]
        lea     rsi, [rax+OBJ_DATA]
        mov     edi, 2
        call    os_write
        pop     rdi
        pop     rsi
        ret

%if WINDOWS

%define WIDE_PATH PATH_MAX*2

; wide_path: rsi = path object, rdi = where to put it in UTF-16, WIDE_PATH bytes.
; Carry set if it is not a path. Called with the stack aligned.
wide_path:
        push    rbx
        sub     rsp, 48
        mov     rbx, [rsi+OBJ_LEN]
        lea     rax, [rbx-1]
        cmp     rax, PATH_MAX-1
        jae     .bad
        lea     r8, [rsi+OBJ_DATA]
        xor     ecx, ecx
.zero:  cmp     byte [r8+rcx], 0
        je      .bad
        inc     rcx
        cmp     rcx, rbx
        jb      .zero
        mov     ecx, 65001              ; UTF-8
        mov     edx, 8                  ; refuse invalid text
        mov     r9d, ebx
        mov     [rsp+32], rdi
        mov     qword [rsp+40], PATH_MAX-1
        call    [D(I_BytesToWide)]
        test    eax, eax
        jz      .bad
        mov     word [rdi+rax*2], 0
        add     rsp, 48
        pop     rbx
        clc
        ret
.bad:   add     rsp, 48
        pop     rbx
        stc
        ret

; read_arguments(into): splits the command line as CommandLineToArgvW does
read_arguments:
        HOST_ENTER 80
        mov     r14, [rax+OBJ_LEN]
        lea     r15, [rax+OBJ_DATA]
        xor     r13d, r13d              ; bytes of result
        call    [D(I_GetCommandLineW)]
        mov     r12, rax
        xor     edi, edi
        xor     esi, esi                ; the first call gives the size
.convert:
        mov     ecx, 65001
        xor     edx, edx
        mov     r8, r12
        mov     r9d, -1
        mov     [rsp+32], rdi
        mov     [rsp+40], rsi
        mov     qword [rsp+48], 0
        mov     qword [rsp+56], 0
        call    [D(I_WideToBytes)]
        test    rdi, rdi
        jnz     .split
        lea     esi, [rax+4095]
        and     esi, -4096
        jz      .done
        mov     eax, esi
        call    os_pages
        test    rax, rax
        jz      .done
        mov     rdi, rax
        jmp     .convert
.split: mov     r12, rdi                ; to release at the end
        mov     bl, [rdi]               ; the program name has its own rule
        cmp     bl, '"'
        jne     .bare
.quoted:
        inc     rdi
        mov     al, [rdi]
        test    al, al
        jz      .free
        cmp     al, '"'
        jne     .quoted
        inc     rdi
        jmp     .next
.bare:  mov     al, [rdi]
        cmp     al, ' '
        jbe     .next                   ; blank, control or end
        inc     rdi
        jmp     .bare

.next:  mov     al, [rdi]
        cmp     al, ' '
        je      .blank
        cmp     al, 9
        je      .blank
        test    al, al
        jz      .free
        xor     ebx, ebx                ; quotes open
.char:  mov     al, [rdi]
        test    al, al
        jz      .close
        cmp     al, '\'
        je      .slashes
        cmp     al, '"'
        je      .quote
        test    ebx, ebx
        jnz     .plain
        cmp     al, ' '
        je      .close
        cmp     al, 9
        je      .close
.plain: inc     rdi
        call    .put
        jmp     .char
.close: xor     eax, eax
        call    .put
        jmp     .next
.blank: inc     rdi
        jmp     .next
.slashes:
        xor     ecx, ecx
.count: inc     ecx
        inc     rdi
        cmp     byte [rdi], '\'
        je      .count
        mov     edx, ecx
        cmp     byte [rdi], '"'
        jne     .slash
        shr     ecx, 1                  ; before a quote, each pair is one backslash
.slash: test    ecx, ecx
        jz      .odd
        mov     al, '\'
        call    .put
        dec     ecx
        jmp     .slash
.odd:   cmp     byte [rdi], '"'
        jne     .char
        test    dl, 1
        jz      .quote
        mov     al, '"'                 ; an escaped quote
        inc     rdi
        call    .put
        jmp     .char
.quote: inc     rdi                     ; a third quote in a row is text
        inc     ebx
        cmp     ebx, 3
        jne     .more
        mov     al, '"'
        call    .put
        xor     ebx, ebx
.more:  cmp     byte [rdi], '"'
        je      .quote
        cmp     ebx, 2
        jne     .char
        xor     ebx, ebx
        jmp     .char
.put:   cmp     r13, r14
        jae     .full
        mov     [r15+r13], al
.full:  inc     r13
        ret
.free:  mov     rax, r12
        mov     edx, esi
        call    os_unpages
.done:  mov     rax, r13
        jmp     host_leave

; read_file(path, into)
read_file:
        HOST_ENTER WIDE_PATH+96
        mov     r14, [rax+OBJ_LEN]
        lea     r15, [rax+OBJ_DATA]
        mov     rsi, [rbp+16]
        lea     rdi, [rsp+80]
        call    wide_path
        jc      host_fail
        mov     rcx, rdi
        mov     edx, 0x80000000         ; GENERIC_READ
        mov     r8d, 7                  ; share everything
        xor     r9d, r9d
        mov     qword [rsp+32], 3       ; OPEN_EXISTING
        mov     qword [rsp+40], 0x80
        mov     qword [rsp+48], 0
        call    [D(I_CreateFileW)]
        cmp     rax, -1
        je      host_fail
        mov     rbx, rax
        mov     rcx, rax
        call    [D(I_GetFileType)]
        cmp     eax, 1                  ; FILE_TYPE_DISK
        jne     .fail
        mov     rcx, rbx
        lea     rdx, [rsp+64]
        call    [D(I_GetFileSizeEx)]
        test    eax, eax
        jz      .fail
        mov     r12, [rsp+64]           ; size of the file
        cmp     r14, r12
        cmova   r14, r12                ; bytes to read
.l:     test    r14, r14
        jz      .done
        mov     rcx, rbx
        mov     rdx, r15
        mov     r8d, 0x40000000
        cmp     r14, r8
        cmovb   r8, r14
        lea     r9, [rsp+64]
        mov     qword [rsp+64], 0
        mov     qword [rsp+32], 0
        call    [D(I_ReadFile)]
        test    eax, eax
        jz      .fail
        mov     rax, [rsp+64]
        test    rax, rax                ; it shrank
        jz      .fail
        add     r15, rax
        sub     r14, rax
        jmp     .l
.done:  mov     rcx, rbx
        call    [D(I_CloseHandle)]
        mov     rax, r12
        xor     edx, edx
        jmp     host_leave
.fail:  mov     rcx, rbx
        call    [D(I_CloseHandle)]
        jmp     host_fail

; write_file(path, data, executable)
write_file:
        HOST_ENTER WIDE_PATH+96
        mov     rsi, [rbp+16]
        lea     rdi, [rsp+80]
        call    wide_path
        jc      host_fail
        mov     rsi, [rbp+24]
        call    store
        jc      host_fail
        xor     edx, edx
        jmp     host_leave

; store: rdi = path in UTF-16, rsi = data object. Creates or replaces the file. Carry set if
; it fails. Changes rbx and rsi.
store:
        push    r14
        sub     rsp, 64
        mov     rcx, rdi
        mov     edx, 0x40000000         ; GENERIC_WRITE
        xor     r8d, r8d
        xor     r9d, r9d
        mov     qword [rsp+32], 2       ; CREATE_ALWAYS
        mov     qword [rsp+40], 0x80
        mov     qword [rsp+48], 0
        call    [D(I_CreateFileW)]
        cmp     rax, -1
        je      .no
        mov     rbx, rax
        mov     r14, [rsi+OBJ_LEN]
        add     rsi, OBJ_DATA
.l:     test    r14, r14
        jz      .done
        mov     rcx, rbx
        mov     rdx, rsi
        mov     r8d, 0x40000000
        cmp     r14, r8
        cmovb   r8, r14
        lea     r9, [rsp+48]
        mov     qword [rsp+48], 0
        mov     qword [rsp+32], 0
        call    [D(I_WriteFile)]
        test    eax, eax
        jz      .fail
        mov     rax, [rsp+48]
        test    rax, rax
        jz      .fail
        add     rsi, rax
        sub     r14, rax
        jmp     .l
.done:  mov     rcx, rbx
        call    [D(I_CloseHandle)]
        test    eax, eax
        jz      .no
        add     rsp, 64
        pop     r14
        clc
        ret
.fail:  mov     rcx, rbx
        call    [D(I_CloseHandle)]
.no:    add     rsp, 64
        pop     r14
        stc
        ret

; run_program(image): from a temporary file, in a job that ends together with this process
%define RP_INFO   96                    ; STARTUPINFOW, 104 bytes
%define RP_PROC   208                   ; PROCESS_INFORMATION, 24 bytes
%define RP_LINE   240                   ; command line, writable
%define RP_JOB    256                   ; JOBOBJECT_EXTENDED_LIMIT_INFORMATION, 144 bytes
%define RP_FOLDER 400                   ; 261 characters
%define RP_FILE   928                   ; 261 characters
%define RP_SIZE   1456
run_program:
        HOST_ENTER RP_SIZE
        mov     rsi, rax
        call    flush
        lea     rdi, [rsp+RP_INFO]
        mov     ecx, (RP_FOLDER-RP_INFO)/8
        xor     eax, eax
        rep     stosq
        mov     ecx, 261
        lea     rdx, [rsp+RP_FOLDER]
        call    [D(I_GetTempPathW)]
        dec     eax
        cmp     eax, 260
        jae     host_fail
        lea     rcx, [rsp+RP_FOLDER]
        lea     rdx, [s_prefix]
        xor     r8d, r8d
        lea     r9, [rsp+RP_FILE]
        call    [D(I_GetTempFileNameW)]
        test    eax, eax
        jz      host_fail
        lea     rdi, [rsp+RP_FILE]
        call    store
        jc      .delete

        xor     ecx, ecx
        xor     edx, edx
        call    [D(I_CreateJobW)]
        mov     r12, rax
        mov     dword [rsp+RP_JOB+16], 0x2000 ; KILL_ON_JOB_CLOSE
        mov     rcx, rax
        mov     edx, 9                  ; extended limits
        lea     r8, [rsp+RP_JOB]
        mov     r9d, 144
        call    [D(I_SetJob)]

        mov     dword [rsp+RP_INFO], 104
        mov     dword [rsp+RP_INFO+60], 0x100 ; STARTF_USESTDHANDLES
        xor     ebx, ebx
.handle:
        mov     ecx, -10
        sub     ecx, ebx
        call    [D(I_GetStdHandle)]
        mov     [rsp+RP_INFO+80+rbx*8], rax
        inc     ebx
        cmp     ebx, 3
        jb      .handle
        mov     dword [rsp+RP_LINE], 'p' ; "p": the program sees no arguments
        lea     rcx, [rsp+RP_FILE]
        lea     rdx, [rsp+RP_LINE]
        xor     r8d, r8d
        xor     r9d, r9d
        mov     qword [rsp+32], 1       ; inherit handles
        mov     qword [rsp+40], 0
        mov     qword [rsp+48], 0
        mov     qword [rsp+56], 0
        lea     rax, [rsp+RP_INFO]
        mov     [rsp+64], rax
        lea     rax, [rsp+RP_PROC]
        mov     [rsp+72], rax
        call    [D(I_CreateProcessW)]
        test    eax, eax
        jz      .delete
        mov     rcx, r12
        mov     rdx, [rsp+RP_PROC]
        call    [D(I_AssignJob)]
        mov     rcx, [rsp+RP_PROC]
        mov     edx, -1
        call    [D(I_WaitObject)]
        mov     rcx, [rsp+RP_PROC]
        lea     rdx, [rsp+RP_LINE]
        call    [D(I_GetExitCode)]
        mov     ebx, [rsp+RP_LINE]
        mov     rcx, rdi
        call    [D(I_DeleteFileW)]
        jmp     quit
.delete:
        mov     rcx, rdi
        call    [D(I_DeleteFileW)]
        jmp     host_fail
        align   2, db 0xcc
s_prefix: dw    't', 'y', 'p', 0

%else

; path_text: rsi = path object, rdi = where to copy it, PATH_MAX bytes, with a final zero.
; Carry set if it is not a path. Keeps rdi.
path_text:
        push    rdi
        mov     rcx, [rsi+OBJ_LEN]
        lea     rax, [rcx-1]
        cmp     rax, PATH_MAX-1
        jae     .bad
        add     rsi, OBJ_DATA
.l:     lodsb
        test    al, al
        jz      .bad
        stosb
        dec     rcx
        jnz     .l
        mov     byte [rdi], 0
        pop     rdi
        clc
        ret
.bad:   pop     rdi
        stc
        ret

; read_arguments(into)
read_arguments:
        push    rsi
        mov     rcx, [rax+OBJ_LEN]
        lea     r8, [rax+OBJ_DATA]
        xor     eax, eax                ; bytes of result
        mov     r9, [D(D_ARGS)]
        test    r9, r9
        jz      .r
        cmp     qword [r9], 2
        jb      .r
        add     r9, 16                  ; after argc and the program name
.next:  mov     rsi, [r9]
        add     r9, 8
        test    rsi, rsi
        jz      .r
.ch:    mov     dl, [rsi]
        inc     rsi
        cmp     rax, rcx
        jae     .full
        mov     [r8+rax], dl
.full:  inc     rax
        test    dl, dl
        jnz     .ch
        jmp     .next
.r:     pop     rsi
        ret

%define STAT_SIZE 144
%define STAT_MODE 24
%define STAT_BYTES 48

; read_file(path, into)
read_file:
        HOST_ENTER PATH_MAX+STAT_SIZE
        mov     r14, [rax+OBJ_LEN]
        lea     r15, [rax+OBJ_DATA]
        mov     rsi, [rbp+16]
        lea     rdi, [rsp+STAT_SIZE]
        call    path_text
        jc      host_fail
        mov     esi, 0x80800            ; O_RDONLY | O_CLOEXEC | O_NONBLOCK: a pipe must not wait
        xor     edx, edx
        mov     eax, 2                  ; open
        syscall
        test    rax, rax
        js      host_fail
        mov     ebx, eax
        mov     edi, eax
        mov     rsi, rsp
        mov     eax, 5                  ; fstat
        syscall
        test    rax, rax
        js      .fail
        mov     eax, [rsp+STAT_MODE]
        and     eax, 0xf000
        cmp     eax, 0x8000             ; regular file
        jne     .fail
        mov     r12, [rsp+STAT_BYTES]
        cmp     r14, r12
        cmova   r14, r12                ; bytes to read
.l:     test    r14, r14
        jz      .done
        mov     edi, ebx
        mov     rsi, r15
        mov     rdx, r14
        xor     eax, eax
        syscall
        cmp     rax, -4                 ; EINTR
        je      .l
        test    rax, rax                ; an error, or it shrank
        jle     .fail
        add     r15, rax
        sub     r14, rax
        jmp     .l
.done:  call    .close
        mov     rax, r12
        xor     edx, edx
        jmp     host_leave
.fail:  call    .close
        jmp     host_fail
.close: mov     edi, ebx
        mov     eax, 3
        syscall
        ret

; write_file(path, data, executable)
write_file:
        HOST_ENTER PATH_MAX+STAT_SIZE
        mov     r13d, eax
        mov     rsi, [rbp+16]
        lea     rdi, [rsp+STAT_SIZE]
        call    path_text
        jc      host_fail
.open:  mov     esi, 0x80241            ; O_WRONLY | O_CREAT | O_TRUNC | O_CLOEXEC
        mov     edx, 0x1b6              ; rw-rw-rw-, less the mask of the process
        test    r13d, r13d
        jz      .mode
        mov     edx, 0x1ff              ; rwxrwxrwx
.mode:  mov     eax, 2
        syscall
        cmp     rax, -26                ; a running program cannot be written over
        jne     .opened
        mov     eax, 87                 ; unlink
        syscall
        test    rax, rax
        js      host_fail
        jmp     .open
.opened:
        test    rax, rax
        js      host_fail
        mov     ebx, eax
        mov     rsi, [rbp+24]
        call    store
        jc      .fail
        test    r13d, r13d
        jz      .close
        mov     edi, ebx                ; a file that already existed kept its permissions
        mov     rsi, rsp
        mov     eax, 5                  ; fstat
        syscall
        test    rax, rax
        js      .fail
        mov     esi, [rsp+STAT_MODE]
        mov     eax, esi
        and     eax, 0x124              ; who can read it can execute it
        shr     eax, 2
        or      eax, esi
        cmp     eax, esi
        je      .close
        mov     esi, eax
        and     esi, 0xfff
        mov     edi, ebx
        mov     eax, 91                 ; fchmod
        syscall
        test    rax, rax
        js      .fail
.close: mov     edi, ebx
        mov     eax, 3
        syscall
        test    rax, rax
        js      host_fail
        xor     edx, edx
        jmp     host_leave
.fail:  mov     edi, ebx
        mov     eax, 3
        syscall
        jmp     host_fail

; store: ebx = file, rsi = data object. Writes everything. Carry set if it fails.
store:
        push    r14
        mov     r14, [rsi+OBJ_LEN]
        add     rsi, OBJ_DATA
.l:     test    r14, r14
        jz      .done
        mov     edi, ebx
        mov     rdx, r14
        mov     eax, 1
        syscall
        cmp     rax, -4                 ; EINTR
        je      .l
        test    rax, rax
        jle     .no
        add     rsi, rax
        sub     r14, rax
        jmp     .l
.done:  pop     r14
        clc
        ret
.no:    pop     r14
        stc
        ret

; run_program(image): this process becomes the program, from a file that exists only in memory
run_program:
        HOST_ENTER 32
        mov     r12, rax
        call    flush
        mov     esi, 0x11               ; MFD_CLOEXEC | MFD_EXEC
.create:
        lea     rdi, [s_program]
        mov     eax, 319                ; memfd_create
        syscall
        test    rax, rax
        jns     .created
        cmp     esi, 1
        je      host_fail
        mov     esi, 1                  ; kernels before 6.3 do not know MFD_EXEC
        jmp     .create
.created:
        mov     ebx, eax
        mov     rsi, r12
        call    store
        jc      .fail
        lea     rax, [s_program]
        mov     [rsp], rax              ; its only argument is its name
        mov     qword [rsp+8], 0
        mov     edi, ebx
        lea     rsi, [s_empty]
        mov     rdx, rsp
        mov     r10, [D(D_ENV)]
        mov     r8d, 0x1000             ; AT_EMPTY_PATH
        mov     eax, 322                ; execveat
        syscall
.fail:  mov     edi, ebx
        mov     eax, 3
        syscall
        jmp     host_fail
s_program: db   "types"
s_empty:   db   0

%endif

        align   16, db 0xcc
