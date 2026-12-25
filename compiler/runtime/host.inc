; Host functions of the runtime: arguments, files and other programs.
;
; They are called like functions of the program: the last argument in rax, the others at
; [rsp+8], [rsp+16] and so on, results in rax. Those that can fail return edx = 0 on success.

host:
        ENTRY   read_arguments
        ENTRY   read_file
        ENTRY   write_file
        ENTRY   write_output
        ENTRY   write_error
        ENTRY   run_program
        ENTRY   send_output
        align   8, db 0xcc
%if ($ - host) != HOST_ENTRIES*ENTRY_SIZE
  %error "host entry table does not match layout.inc"
%endif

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
send_output:
        push    rax
        call    send
        pop     rcx
        test    eax, eax
        jnz     .r
        push    rsi
        push    rdi
        mov     rdx, [rcx+OBJ_LEN]
        lea     rsi, [rcx+OBJ_DATA]
        mov     edi, 1
        call    os_write
        pop     rdi
        pop     rsi
.r:     mov     edx, eax
        ret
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

        PART    args
; read_arguments(into): splits the command line as CommandLineToArgvW does
read_arguments:
        HOST_ENTER 80
        mov     r14, [rax+OBJ_LEN]
        lea     r15, [rax+OBJ_DATA]
        xor     r13d, r13d              ; bytes of result
        SYSTEM  GetCommandLineW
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
        SYSTEM  WideToBytes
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

        PART    files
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
        SYSTEM  BytesToWide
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
        SYSTEM  CreateFileW
        cmp     rax, -1
        je      host_fail
        mov     rbx, rax
        mov     rcx, rax
        SYSTEM  GetFileType
        cmp     eax, 1                  ; FILE_TYPE_DISK
        jne     .fail
        mov     rcx, rbx
        lea     rdx, [rsp+64]
        SYSTEM  GetFileSizeEx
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
        SYSTEM  ReadFile
        test    eax, eax
        jz      .fail
        mov     rax, [rsp+64]
        test    rax, rax                ; it shrank
        jz      .fail
        add     r15, rax
        sub     r14, rax
        jmp     .l
.done:  mov     rcx, rbx
        SYSTEM  CloseHandle
        mov     rax, r12
        xor     edx, edx
        jmp     host_leave
.fail:  mov     rcx, rbx
        SYSTEM  CloseHandle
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
        SYSTEM  CreateFileW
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
        SYSTEM  WriteFile
        test    eax, eax
        jz      .fail
        mov     rax, [rsp+48]
        test    rax, rax
        jz      .fail
        add     rsi, rax
        sub     r14, rax
        jmp     .l
.done:  mov     rcx, rbx
        SYSTEM  CloseHandle
        test    eax, eax
        jz      .no
        add     rsp, 64
        pop     r14
        clc
        ret
.fail:  mov     rcx, rbx
        SYSTEM  CloseHandle
.no:    add     rsp, 64
        pop     r14
        stc
        ret

        PART    run
; run_program(image): in a child process, in a job that ends together with this one. A program
; made by this compiler goes through shared memory to a copy of the current executable, whose
; loader (below) starts it: a new file is slow to run on Windows. Any other image, or one that
; the loader did not accept, goes to a temporary file.
%define RP_INFO    96                   ; STARTUPINFOEXW, 112 bytes
%define RP_LIST    RP_INFO + 104        ; its attribute list
%define RP_PROC    208                  ; PROCESS_INFORMATION, 24 bytes
%define RP_LINE    232                  ; command line, writable; then the exit code
%define RP_JOB     240                  ; JOBOBJECT_EXTENDED_LIMIT_INFORMATION, 144 bytes
%define RP_PASS    384                  ; for the loader: zero, mark, handle of the shared memory
%define RP_SHARED  RP_PASS + 16
%define RP_ACCESS  416                  ; SECURITY_ATTRIBUTES, 24 bytes
%define RP_HANDLES 440                  ; what the child inherits, up to 4 handles
%define RP_LENGTH  472                  ; size of the attribute list
%define RP_ATTR    480                  ; attribute list, 112 bytes
%define RP_FOLDER  592                  ; 261 characters
%define RP_FILE    1120                 ; PATH_MAX characters
%define RP_SIZE    RP_FILE + PATH_MAX*2
%define PASS_SIZE  24

; The C library of Windows reads the same field when a library of the system needs it: it finds
; there the number of files that it inherits, and then the files. The zero says that there are none.

; Shared memory: whether the program was started, size of the image, image.
%define SHARED_IMAGE 16

run_program:
        HOST_ENTER RP_SIZE
        mov     r12, rax
        mov     r14, rsp
        call    flush
        lea     rdi, [rsp+RP_INFO]
        mov     ecx, (RP_FOLDER-RP_INFO)/8
        xor     eax, eax
        rep     stosq
        xor     ecx, ecx
        xor     edx, edx
        SYSTEM  CreateJobW
        mov     r13, rax
        mov     dword [rsp+RP_JOB+16], 0x2000 ; KILL_ON_JOB_CLOSE
        mov     rcx, rax
        mov     edx, 9                  ; extended limits
        lea     r8, [rsp+RP_JOB]
        mov     r9d, 144
        SYSTEM  SetJob

        lea     rsi, [r12+OBJ_DATA]
        mov     rdx, [r12+OBJ_LEN]
        call    types_image
        jc      .file
        mov     rcx, -1                 ; memory, not a file
        lea     rdx, [rsp+RP_ACCESS]
        mov     dword [rdx], 24
        mov     dword [rdx+16], 1       ; can be inherited
        mov     r8d, 4                  ; PAGE_READWRITE
        mov     rax, [r12+OBJ_LEN]
        add     rax, SHARED_IMAGE
        mov     r9, rax
        shr     r9, 32
        mov     eax, eax
        mov     [rsp+32], rax
        mov     qword [rsp+40], 0
        SYSTEM  CreateMapping
        test    rax, rax
        jz      .file
        mov     [rsp+RP_SHARED], rax
        mov     rcx, rax
        mov     edx, 2                  ; FILE_MAP_WRITE
        xor     r8d, r8d
        xor     r9d, r9d
        mov     qword [rsp+32], 0
        SYSTEM  MapView
        test    rax, rax
        jz      .close
        mov     r15, rax
        mov     rcx, [r12+OBJ_LEN]
        mov     [r15+8], rcx
        lea     rsi, [r12+OBJ_DATA]
        lea     rdi, [r15+SHARED_IMAGE]
        rep     movsb
        mov     rax, PE_MARK
        mov     qword [rsp+RP_PASS], 0
        mov     [rsp+RP_PASS+8], rax
        mov     word [rsp+RP_INFO+66], PASS_SIZE
        lea     rax, [rsp+RP_PASS]
        mov     [rsp+RP_INFO+72], rax
        xor     ecx, ecx
        lea     rdi, [rsp+RP_FILE]
        mov     rdx, rdi
        mov     r8d, PATH_MAX
        SYSTEM  GetModuleFileName
        dec     eax
        cmp     eax, PATH_MAX-1
        jae     .unmap
        call    launch
        jc      .unmap
        cmp     qword [r15], 0
        jne     quit
.unmap: mov     rcx, r15
        SYSTEM  UnmapView
.close: mov     rcx, [rsp+RP_SHARED]
        SYSTEM  CloseHandle
        mov     qword [rsp+RP_SHARED], 0
        mov     word [rsp+RP_INFO+66], 0
        mov     qword [rsp+RP_INFO+72], 0

.file:  mov     ecx, 261
        lea     rdx, [rsp+RP_FOLDER]
        SYSTEM  GetTempPathW
        dec     eax
        cmp     eax, 260
        jae     .fail
        lea     rcx, [rsp+RP_FOLDER]
        lea     rdx, [s_prefix]
        xor     r8d, r8d
        lea     rdi, [rsp+RP_FILE]
        mov     r9, rdi
        SYSTEM  GetTempFileNameW
        test    eax, eax
        jz      .fail
        mov     rsi, r12
        call    store
        jc      .delete
        call    launch
        jc      .delete
        mov     rcx, rdi
        SYSTEM  DeleteFileW
        jmp     quit
.delete:
        mov     rcx, rdi
        SYSTEM  DeleteFileW
.fail:  mov     rcx, r13
        SYSTEM  CloseHandle
        jmp     host_fail

        CONST
        align   2, db 0
s_prefix: dw    't', 'y', 'p', 0
        TEXT

; launch: rdi = path of the executable, r13 = job, r14 = frame of run_program. Returns ebx = exit
; code of the process, or carry if it did not start.
launch:
        push    rsi
        sub     rsp, 80
        xor     esi, esi                ; handles to inherit
        mov     dword [r14+RP_INFO+60], 0x100 ; STARTF_USESTDHANDLES
        xor     ebx, ebx
.handle:
        mov     ecx, -10
        sub     ecx, ebx
        SYSTEM  GetStdHandle
        mov     [r14+RP_INFO+80+rbx*8], rax
        call    .add
        inc     ebx
        cmp     ebx, 3
        jb      .handle
        mov     rax, [r14+RP_SHARED]
        call    .add

        mov     qword [r14+RP_LENGTH], 112
        lea     rcx, [r14+RP_ATTR]
        mov     edx, 1
        xor     r8d, r8d
        lea     r9, [r14+RP_LENGTH]
        SYSTEM  InitAttributes
        test    eax, eax
        jz      .plain
        lea     rcx, [r14+RP_ATTR]
        xor     edx, edx
        mov     r8d, 0x20002            ; PROC_THREAD_ATTRIBUTE_HANDLE_LIST
        lea     r9, [r14+RP_HANDLES]
        shl     esi, 3
        mov     [rsp+32], rsi
        mov     qword [rsp+40], 0
        mov     qword [rsp+48], 0
        SYSTEM  SetAttribute
        test    eax, eax
        jz      .plain
        lea     rax, [r14+RP_ATTR]
        mov     [r14+RP_LIST], rax
        mov     dword [r14+RP_INFO], 112
        mov     esi, 0x80000            ; EXTENDED_STARTUPINFO_PRESENT
        jmp     .create
.plain: xor     esi, esi                ; a standard handle that cannot be in the list
        mov     dword [r14+RP_INFO], 104
.create:
        mov     dword [r14+RP_LINE], 'p' ; "p": the program sees no arguments
        mov     rcx, rdi
        lea     rdx, [r14+RP_LINE]
        xor     r8d, r8d
        xor     r9d, r9d
        mov     qword [rsp+32], 1       ; inherit handles
        mov     [rsp+40], rsi
        mov     qword [rsp+48], 0
        mov     qword [rsp+56], 0
        lea     rax, [r14+RP_INFO]
        mov     [rsp+64], rax
        lea     rax, [r14+RP_PROC]
        mov     [rsp+72], rax
        SYSTEM  CreateProcessW
        test    eax, eax
        jnz     .started
        test    esi, esi
        jnz     .plain
        stc
        jmp     .r
.started:
        mov     rcx, r13
        mov     rdx, [r14+RP_PROC]
        SYSTEM  AssignJob
        mov     rcx, [r14+RP_PROC]
        mov     edx, -1
        SYSTEM  WaitObject
        mov     rcx, [r14+RP_PROC]
        lea     rdx, [r14+RP_LINE]
        SYSTEM  GetExitCode
        mov     ebx, [r14+RP_LINE]
        mov     rcx, [r14+RP_PROC]
        SYSTEM  CloseHandle
        mov     rcx, [r14+RP_PROC+8]
        SYSTEM  CloseHandle
        clc
.r:     lea     rsp, [rsp+80]           ; keeps the carry
        pop     rsi
        ret
.add:   lea     rcx, [rax+1]            ; neither 0 nor -1, and only once
        cmp     rcx, 1
        jbe     .n
        lea     rdx, [r14+RP_HANDLES]
        xor     ecx, ecx
.seen:  cmp     ecx, esi
        je      .new
        cmp     [rdx+rcx*8], rax
        je      .n
        inc     ecx
        jmp     .seen
.new:   mov     [rdx+rcx*8], rax
        inc     esi
.n:     ret

; types_image: rsi = executable file in memory, rdx = its size. Carry unless it is a program of
; this same layout. Everything in its header, in its imports and in the constants of the runtime
; must be exactly what the compiler writes for its sizes and for the functions that it says that it
; imports, which must be among those of layout.inc, and every offset must be inside it. Keeps rsi
; and rdx.
%define TI_HEADER 0                     ; what the header must be
%define TI_IMPORTS PE_HEADER            ; and the imports
%define TI_SIZE   (PE_HEADER + IMPORTS_SIZE)
types_image:
        push    rbx
        push    rbp
        push    rdi
        push    r12
        push    r13
        push    r14
        push    r15
        push    rdx
        push    rsi
        sub     rsp, TI_SIZE
        mov     rbx, rsi
        mov     r12, rdx
        cmp     rdx, PE_HEADER + CONST_SIZE + 0x400
        jb      .bad
        mov     r13d, [rbx+PE_TEXT_AT+8] ; size of the text, and of the constants
        mov     r14d, [rbx+PE_RDATA_AT+8]
        lea     eax, [r13-1]
        cmp     eax, 0x40000000
        jae     .bad
        lea     eax, [r14-1]
        cmp     eax, 0x40000000
        jae     .bad

        mov     rsi, PE_BASE            ; the header of this process: this layout does not move
        lea     rdi, [rsp+TI_HEADER]
        mov     ecx, PE_HEADER / 8
        rep     movsq
        xor     eax, eax                ; the compiler has resources, and the programs do not
        mov     word [rsp+PE_COUNT_AT], 4
        mov     [rsp+PE_RSRC_AT], rax
        lea     rdi, [rsp+PE_LAST_AT]
        mov     ecx, 5
        rep     stosq
        mov     [rsp+PE_TEXT_AT+8], r13d
        lea     eax, [r13+0x1ff]
        and     eax, -0x200
        mov     [rsp+PE_CODE_AT], eax
        mov     [rsp+PE_TEXT_AT+16], eax
        add     eax, PE_HEADER + CONST_SIZE
        mov     [rsp+PE_RDATA_AT+20], eax
        mov     ecx, eax
        mov     [rsp+PE_RDATA_AT+8], r14d
        lea     eax, [r14+0x1ff]
        and     eax, -0x200
        mov     [rsp+PE_RDATA_AT+16], eax
        add     rcx, rax
        cmp     rcx, r12                ; nothing after them
        jne     .bad
        add     eax, CONST_SIZE
        mov     [rsp+PE_INIT_AT], eax
        lea     eax, [r13+PE_TEXT+0xfff]
        and     eax, -0x1000
        mov     [rsp+PE_RDATA_AT+12], eax
        lea     r15d, [rax-PE_TEXT]
        add     r15, r14                ; the end of the program, from its text
        lea     eax, [rax+r14+0xfff]
        and     eax, -0x1000
        mov     [rsp+PE_IMAGE_AT], eax
        call    .sum
        mov     [rsp+PE_SUM_AT], eax

        mov     r8, [rbx+PE_HEADER+C_IMPORTS]
        mov     rax, r8
        shr     rax, I_COUNT
        jnz     .bad
        bt      r8, I_CreateProcessW    ; this process starts at the loader, as every program that
        jc      .starts                 ; has the part RUN, and the others at the start of the text
        mov     dword [rsp+PE_ENTRY_AT], PE_TEXT
.starts:
        lea     rdi, [rsp+TI_IMPORTS]
        call    imports_of
        mov     [rsp+PE_DIR_AT+4], eax
        mov     [rsp+PE_IAT_AT+4], ecx
        mov     rsi, rbx
        lea     rdi, [rsp+TI_HEADER]
        mov     ecx, (PE_HEADER + IMPORTS_SIZE) / 8
        repe    cmpsq
        jne     .bad
        add     rsi, C_FIXED - IMPORTS_SIZE
        lea     rdi, [C(C_FIXED)]
        mov     ecx, (CONST_SIZE - C_FIXED) / 8
        repe    cmpsq
        jne     .bad
        lea     rsi, [rbx+PE_HEADER]
        mov     rax, PE_MARK
        cmp     [rsi+C_MARK], rax
        jne     .bad
        cmp     [rsi+C_MAIN], r13
        jae     .bad
        cmp     [rsi+C_HEAP], r13
        jae     .bad
        cmp     [rsi+C_FILE], r15
        jae     .bad
        cmp     [rsi+C_POWERS], r15
        jae     .bad
        cmp     [rsi+C_FRAMES], r15
        jae     .bad
        mov     rax, [rsi+C_MOVING]     ; the list of addresses to correct, and each of them, must be
        test    rax, rax                ; whole and in the constants of the program
        jz      .good
        lea     rdx, [r15-4]
        cmp     rax, rdx
        ja      .bad
        sub     r15, r14                ; where the constants are, from the text
        cmp     rax, r15
        jb      .bad
        mov     edi, [rbx+PE_RDATA_AT+20]
        add     rdi, rbx
        sub     rdi, r15                ; and in the file, from here
        mov     ecx, [rdi+rax]
        test    ecx, ecx
        jz      .bad
        lea     rdx, [rax+rcx*4+4]
        lea     r8, [r15+r14]
        cmp     rdx, r8
        ja      .bad
        add     rax, rdi
        lea     r9, [r14-8]             ; the last place for an address
.each:  mov     edx, [rax+rcx*4]
        sub     rdx, r15
        jb      .bad
        cmp     rdx, r9
        ja      .bad
        dec     ecx
        jnz     .each
.good:  clc
        jmp     .r
.bad:   stc
.r:     lea     rsp, [rsp+TI_SIZE]      ; keeps the carry
        pop     rsi
        pop     rdx
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rdi
        pop     rbp
        pop     rbx
        ret
; Eax = the checksum of the file: the sum of its 16-bit words, with the carries added again, and
; its size. The place of the checksum itself counts as zero. The size is a multiple of 4.
.sum:   mov     eax, [rbx+PE_SUM_AT]
        neg     rax
        xor     ecx, ecx
.word:  mov     edx, [rbx+rcx]
        add     rax, rdx
        add     rcx, 4
        cmp     rcx, r12
        jb      .word
.fold:  mov     rdx, rax
        shr     rdx, 16
        jz      .sized
        movzx   eax, ax
        add     rax, rdx
        jmp     .fold
.sized: add     eax, r12d
        ret

; imports_of: r8 = bits of functions, as in C_IMPORTS, rdi = where to put the imports of a program
; that uses these, IMPORTS_SIZE bytes. It copies the names from the imports of this process, which
; has them all. Returns eax and ecx = sizes of the directory and of the addresses.
%define SLOTS (I_COUNT + 3)              ; with the zero after each library
imports_of:
        push    rbx
        push    rsi
        push    rbp
        push    r12
        push    r13
        push    r14
        mov     rbx, rdi
        xor     eax, eax
        mov     ecx, IMPORTS_SIZE / 8
        rep     stosq
        mov     r10, PE_BASE

        xor     ecx, ecx
        mov     r9d, 1                  ; addresses, with the zero after those of the kernel
.count: bt      r8, rcx
        adc     r9d, 0
        inc     ecx
        cmp     ecx, I_COUNT
        jb      .count
        mov     rax, CRYPT_MASK
        test    r8, rax
        jz      .far
        inc     r9d
.far:   mov     rax, SECURITY_MASK
        test    r8, rax
        jz      .sized
        inc     r9d
.sized: shl     r9d, 3
        lea     edx, [IAT_AT+r9*2]      ; the names come after the two lists
        mov     r11d, IAT_AT
        xor     ecx, ecx
.next:  cmp     ecx, I_KERNEL
        jne     .crypt
        add     r11d, 8
        mov     r12d, r11d              ; the addresses of the second library
.crypt: cmp     ecx, I_SECURITY
        jne     .same
        mov     r13d, r11d              ; and of the third
        mov     rax, CRYPT_MASK
        test    r8, rax
        jz      .same
        add     r11d, 8
        add     r13d, 8
.same:  mov     eax, ecx                ; its place in the list of this process
        cmp     ecx, I_KERNEL
        sbb     eax, -1
        cmp     ecx, I_SECURITY
        sbb     eax, -1
        bt      r8, rcx
        jnc     .skip
        inc     edx
        and     edx, -2
        lea     esi, [rdx+PE_CONST]
        mov     [rbx+r11], esi
        lea     ebp, [r11+r9]
        mov     [rbx+rbp], esi
        add     r11d, 8
        lea     rsi, [C(IAT_AT + SLOTS*8)]
        mov     esi, [rsi+rax*8]
        add     rsi, r10
        mov     ax, [rsi]
        mov     [rbx+rdx], ax
        add     rsi, 2
        add     edx, 2
        call    .name
.skip:  inc     ecx
        cmp     ecx, I_COUNT
        jb      .next

        xor     r14d, r14d              ; the directory
        xor     edi, edi
        mov     ecx, IAT_AT
        call    .library
        mov     rax, CRYPT_MASK
        test    r8, rax
        jz      .third
        mov     edi, 20
        mov     ecx, r12d
        call    .library
.third: mov     rax, SECURITY_MASK
        test    r8, rax
        jz      .r
        mov     edi, 2*20
        mov     ecx, r13d
        call    .library
.r:     lea     eax, [r14+20]
        mov     ecx, r9d
        pop     r14
        pop     r13
        pop     r12
        pop     rbp
        pop     rsi
        pop     rbx
        ret
.library:                               ; edi = its entry in this process, ecx = its addresses
        lea     rsi, [C(12)]
        mov     esi, [rsi+rdi]
        add     rsi, r10
        lea     eax, [rcx+PE_CONST]
        mov     [rbx+r14+16], eax
        add     eax, r9d
        mov     [rbx+r14], eax
        lea     eax, [rdx+PE_CONST]
        mov     [rbx+r14+12], eax
        add     r14d, 20
.name:  mov     al, [rsi]
        mov     [rbx+rdx], al
        inc     rsi
        inc     edx
        test    al, al
        jnz     .name
        ret

; loader: where a program that has these functions begins. If run_program of another process
; left an image for it, that image becomes the program; otherwise its own code starts. Only the
; creator of a process can fill the field that tells it, not the command line or the environment.
%define LD_INFO 48                      ; STARTUPINFOW
loader:
        cld
        and     rsp, -16
        sub     rsp, 160
        lea     rcx, [rsp+LD_INFO]
        SYSTEM  GetStartupInfo
        cmp     word [rsp+LD_INFO+66], PASS_SIZE
        jne     .own
        mov     rax, [rsp+LD_INFO+72]
        test    rax, rax
        jz      .own
        mov     rcx, PE_MARK
        cmp     [rax+8], rcx
        jne     .own
        mov     rbx, [rax+16]
        mov     rcx, rbx
        mov     edx, 2                  ; FILE_MAP_WRITE
        xor     r8d, r8d
        xor     r9d, r9d
        mov     qword [rsp+32], 0
        SYSTEM  MapView
        test    rax, rax
        jz      .fail
        mov     r15, rax

        mov     r12, [r15+8]            ; a private copy, checked after it is made
        lea     rax, [r12+0xfff]
        and     rax, -0x1000
        call    os_pages
        test    rax, rax
        jz      .fail
        mov     r13, rax
        mov     rdi, rax
        lea     rsi, [r15+SHARED_IMAGE]
        mov     rcx, r12
        rep     movsb
        mov     rsi, r13
        mov     rdx, r12
        call    types_image
        jc      .fail

        mov     eax, [r13+PE_IMAGE_AT]
        sub     eax, PE_CONST
        call    os_pages
        test    rax, rax
        jz      .fail
        lea     rbp, [rax+TEXT_AT]      ; its text
        mov     rdi, rax
        lea     rsi, [r13+PE_HEADER]
        mov     ecx, CONST_SIZE
        rep     movsb
        mov     rdi, rbp
        mov     ecx, [r13+PE_TEXT_AT+8]
        rep     movsb
        mov     r14d, [r13+PE_RDATA_AT+12]
        lea     r14, [rbp+r14-PE_TEXT]  ; its constants
        mov     rdi, r14
        mov     esi, [r13+PE_RDATA_AT+20]
        add     rsi, r13
        mov     ecx, [r13+PE_RDATA_AT+8]
        rep     movsb

        mov     r8d, [r13+PE_HEADER+C_MOVING]
        test    r8d, r8d
        jz      .placed
        add     r8, rbp                 ; its addresses are those of an executable
        mov     rdi, PE_BASE + PE_TEXT
        neg     rdi
        add     rdi, rbp
        mov     ecx, [r8]
.move:  mov     eax, [r8+rcx*4]
        add     [rbp+rax], rdi
        dec     ecx
        jnz     .move
.placed:

        mov     r8, [r13+PE_HEADER+C_IMPORTS]
        lea     rdi, [rbp-TEXT_AT+IAT_AT]
        lea     rsi, [C(IAT_AT)]
        xor     ecx, ecx
.next:  cmp     ecx, I_KERNEL
        je      .after
        cmp     ecx, I_SECURITY
        jne     .same
        add     rsi, 8
        mov     rax, CRYPT_MASK
        test    r8, rax
        jz      .same
        add     rdi, 8
        jmp     .same
.after: add     rsi, 8                  ; the zero after a library
        add     rdi, 8
.same:  lodsq
        bt      r8, rcx
        jnc     .skip
        stosq
.skip:  inc     ecx
        cmp     ecx, I_COUNT
        jb      .next

        lea     rcx, [rbp-TEXT_AT]
        mov     edx, CONST_SIZE
        mov     r8d, 2                  ; PAGE_READONLY
        call    .protect
        mov     rcx, r14
        mov     edx, [r13+PE_RDATA_AT+8]
        mov     r8d, 2
        call    .protect
        mov     rcx, rbp
        mov     edx, [r13+PE_TEXT_AT+8]
        mov     r8d, 0x20               ; PAGE_EXECUTE_READ
        call    .protect
        mov     rax, r13
        mov     rdx, r12
        call    os_unpages
        mov     qword [r15], 1          ; from here on, what happens is up to the program
        mov     rcx, r15
        SYSTEM  UnmapView
        mov     rcx, rbx
        SYSTEM  CloseHandle
        jmp     rbp                     ; not through its loader
.own:   add     rsp, 160
        jmp     start
.protect:
        sub     rsp, 40
        lea     r9, [rsp+32]
        SYSTEM  VirtualProtect
        add     rsp, 40
        test    eax, eax
        jz      .fail
        ret
.fail:  and     rsp, -16
        mov     ebx, 1
        jmp     quit

%else

        PART    args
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

        PART    files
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

        PART    run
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
        mov     rax, [D(D_PIPE)]        ; the next program finds what this one found
        call    pipe_signal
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
        mov     eax, 1
        call    pipe_signal
.fail:  mov     edi, ebx
        mov     eax, 3
        syscall
        jmp     host_fail

        CONST
s_program: db   "types"
s_empty:   db   0
        TEXT

%endif
