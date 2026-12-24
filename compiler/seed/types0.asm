; types0: the seed compiler of Types. It understands Types-0 (docs/types-0.md) and writes
; ELF and PE executables with no assembler or linker.
;
; Assembled as a flat file with -DWINDOWS=0 or 1. The result has the same layout as the
; programs it generates (see headers.inc and layout.inc): its variables live in the data
; region, and everything in this file is read-only.

        bits    64
        default rel
        org     0
%include "layout.inc"
%include "headers.inc"
%include "defs.inc"
%define D(x) rel blob - DATA_SIZE + (x)

%if WINDOWS
        PE_IMAGE text_size
data_page:
        WINDOWS_DATA
%else
        ELF_IMAGE text_size
data_page:
%endif
        times   DATA_FILE-($-data_page) db 0

; ---------------------------------------------------------------- variables

%assign at DATA_FILE
%macro VAR 1-2 8
  %1    equ     blob - DATA_SIZE + at
  %assign at at + %2
%endmacro
        VAR argc
        VAR argv
        VAR envp
        VAR command             ; 0 = check, 1 = build, 2 = run
        VAR opt_json
        VAR opt_debug
        VAR opt_windows         ; target
        VAR opt_target_set
        VAR out_path
        VAR path
        VAR path_len
        VAR src
        VAR srclen
        VAR tokens
        VAR names
        VAR hashtab
        VAR nnames
        VAR nodes_next
        VAR nodes_end
        VAR depth
        VAR functions
        VAR functions_end
        VAR constants
        VAR nerrors
        VAR main_fn
        VAR cur_fn
        VAR scope
        VAR scope_mark
        VAR weight
        VAR in_try
        VAR in_loop
        VAR in_switch
        VAR fl_used
        VAR fl_freed
        VAR fl_reach
        VAR fl_live
        VAR fl_region
        VAR fl_try
        VAR fl_break
        VAR fl_bits
        VAR fl_throws
        VAR fl_uses
        VAR text                ; image being built: DATA_SIZE bytes of data precede it
        VAR text_len
        VAR code_end
        VAR file_off
        VAR target_rt
        VAR target_rt_len
        VAR labels
        VAR nlabels
        VAR fixes
        VAR nfixes
        VAR call_fixes
        VAR string_fixes
        VAR raw_labels
        VAR g_chain
        VAR g_loop
        VAR g_try
        VAR g_throws
        VAR g_defects
        VAR g_slots
        VAR g_prologue
        VAR g_outgoing
        VAR g_temps
        VAR g_temps_made
        VAR temps
        VAR g_ret
        VAR g_nregs
        VAR g_nxmm
        VAR o_kind
        VAR o_reg
        VAR o_disp
        VAR o_index
        VAR o_scale
        VAR o_imm
%define MAX_DIGITS 40
        VAR digits, 48
        VAR bn_num, 192
        VAR bn_den, 192
        VAR bn_tmp, 192
        VAR msgbuf, 256
        VAR args, 64*8
        VAR outbuf, 0x4000
        VAR outlen
%if at > DATA_SIZE
  %error "too many variables"
%endif

; ---------------------------------------------------------------- start

blob:
start:
        cld
%if WINDOWS
        and     rsp, -16
        call    windows_args
%else
        mov     rax, [rsp]
        mov     [argc], rax
        lea     rcx, [rsp+8]
        mov     [argv], rcx
        lea     rcx, [rcx+rax*8+8]
        mov     [envp], rcx
        and     rsp, -16
%endif
        call    parse_args
        call    read_source
        call    prepare
        call    name_words
        call    lex
        mov     r15, [tokens]
        call    parse_program
        call    check_program
        call    flow_program
        call    gen_program
        cmp     qword [command], 0
        je      .ok
        call    fill_data
        cmp     qword [command], 1
        jne     run_image
        call    write_image
.ok:    xor     ebx, ebx
        jmp     quit

quit:                                   ; ebx = exit code
        call    out_flush
%if WINDOWS
        and     rsp, -16
        sub     rsp, 32
        mov     ecx, ebx
        call    [D(I_ExitProcess)]
%else
        mov     edi, ebx
        mov     eax, 231
        syscall
%endif

; ---------------------------------------------------------------- command line

%if WINDOWS
; windows_args: splits the command line on blanks outside double quotes
windows_args:
        sub     rsp, 40
        call    [D(I_GetCommandLineA)]
        add     rsp, 40
        mov     rsi, rax
        xor     ecx, ecx                ; arguments found
        lea     rdx, [args]
        mov     [argv], rdx
.next:  mov     al, [rsi]
        cmp     al, ' '
        je      .skip
        cmp     al, 9
        je      .skip
        test    al, al
        jz      .end
        cmp     ecx, 62
        jae     .end
        mov     [rdx+rcx*8], rsi
        inc     ecx
        mov     rdi, rsi                ; the text is rewritten without its quotes
        xor     r8d, r8d
.ch:    mov     al, [rsi]
        test    al, al
        jz      .last
        inc     rsi
        cmp     al, '"'
        jne     .plain
        xor     r8d, 1
        jmp     .ch
.plain: test    r8d, r8d
        jnz     .put
        cmp     al, ' '
        je      .close
        cmp     al, 9
        je      .close
.put:   stosb
        jmp     .ch
.close: mov     byte [rdi], 0
        jmp     .next
.last:  mov     byte [rdi], 0
        jmp     .end
.skip:  inc     rsi
        jmp     .next
.end:   mov     [argc], rcx
        ret
%endif

; same: zero flag set if the zero-terminated texts rdi and rsi are equal. Keeps rdi.
same:   push    rdi
.l:     mov     al, [rsi]
        cmp     al, [rdi]
        jne     .r
        inc     rsi
        inc     rdi
        test    al, al
        jnz     .l
.r:     pop     rdi
        ret
%macro IF_ARG 2                         ; text, label: jump if rdi is that argument
        lea     rsi, [%%t]
        call    same
        je      %2
        jmp     %%n
%%t:    db      %1, 0
%%n:
%endmacro

parse_args:
        mov     qword [opt_windows], WINDOWS
        cmp     qword [argc], 3
        jb      usage
        mov     rbx, [argv]
        add     rbx, 8
        mov     rdi, [rbx]
        IF_ARG  "check", .next
        inc     qword [command]
        IF_ARG  "build", .next
        inc     qword [command]
        IF_ARG  "run", .next
        jmp     usage
.next:  add     rbx, 8
        mov     rax, rbx
        sub     rax, [argv]
        shr     rax, 3
        cmp     rax, [argc]
        jae     .end
        mov     rdi, [rbx]
        IF_ARG  "--json", .json
        IF_ARG  "--debug-alloc", .debug
        IF_ARG  "-o", .out
        IF_ARG  "--target", .target
        cmp     byte [rdi], '-'
        je      usage
        cmp     qword [path], 0
        jne     usage
        mov     [path], rdi
        jmp     .next
.json:  cmp     qword [command], 2
        je      usage
        mov     qword [opt_json], 1
        jmp     .next
.debug: cmp     qword [command], 0
        je      usage
        mov     qword [opt_debug], 1
        jmp     .next
.value: add     rbx, 8                  ; the argument after an option
        mov     rax, rbx
        sub     rax, [argv]
        shr     rax, 3
        cmp     rax, [argc]
        jae     usage
        cmp     qword [command], 1
        jne     usage
        mov     rdi, [rbx]
        ret
.out:   call    .value
        mov     [out_path], rdi
        jmp     .next
.target:
        call    .value
        IF_ARG  "linux-x64", .linux
        IF_ARG  "windows-x64", .windows
        jmp     usage
.linux: mov     qword [opt_windows], 0
        jmp     .next
.windows:
        mov     qword [opt_windows], 1
        jmp     .next
.end:   mov     rdi, [path]
        test    rdi, rdi
        jz      usage
        xor     ecx, ecx
.len:   cmp     byte [rdi+rcx], 0
        lea     rcx, [rcx+1]
        jne     .len
        dec     rcx
        cmp     ecx, 2048
        ja      usage
        mov     [path_len], rcx
        cmp     qword [command], 1
        jne     .r
        mov     rsi, [out_path]
        test    rsi, rsi
        jz      usage
        call    same                    ; never write over the source
        je      usage
.r:     ret

usage:  lea     rsi, [usage_text]
        mov     edx, usage_len
        mov     edi, 2
        call    os_write
        mov     ebx, 2
        jmp     quit
usage_text:
        db      "types0 check file.ty [--json]", 10
        db      "types0 build file.ty -o output [--target linux-x64 | windows-x64] "
        db      "[--debug-alloc] [--json]", 10
        db      "types0 run   file.ty [--debug-alloc]", 10
usage_len equ $-usage_text

; ---------------------------------------------------------------- memory

; pages: rdi = size. Returns rax = zeroed memory
pages:  lea     rax, [rdi+4095]
        and     rax, -4096
        call    os_pages
        test    rax, rax
        jz      out_of_arena
        ret

; arena: rdi = size. Returns rax = zeroed memory that is never released.
; Changes only rax, rcx and rdi.
arena:  mov     rax, [nodes_next]
        add     rdi, 7
        and     rdi, -8
        lea     rcx, [rax+rdi]
        cmp     rcx, [nodes_end]
        ja      out_of_arena
        mov     [nodes_next], rcx
        ret
out_of_arena:
        LIMIT   "not enough memory for this program"

%define MAX_SOURCE 0x400000

prepare:                                ; memory in proportion to the source
        push    rbx
        mov     rbx, [srclen]
        lea     rdi, [rbx+2]
        imul    rdi, rdi, T_size
        call    pages
        mov     [tokens], rax
        mov     rdi, MAX_NAMES*NM_size
        call    pages
        mov     [names], rax
        mov     rdi, HASH_SIZE*4
        call    pages
        mov     [hashtab], rax
        mov     rdi, MAX_LABELS*8
        call    pages
        mov     [labels], rax
        mov     rdi, MAX_FIXES*16
        call    pages
        mov     [fixes], rax
        mov     rdi, MAX_TEMPS*4
        call    pages
        mov     [temps], rax
        mov     rdi, rbx
        shl     rdi, 8
        add     rdi, 0x40000
        push    rdi
        call    pages
        mov     [nodes_next], rax
        pop     rdi
        add     rax, rdi
        mov     [nodes_end], rax
        mov     rdi, rbx
        shl     rdi, 6
        add     rdi, DATA_SIZE+0x40000
        push    rdi
        call    pages
        pop     rdi
        add     rdi, rax
        mov     [code_end], rdi
        add     rax, DATA_SIZE
        mov     [text], rax
        lea     rax, [functions]
        mov     [functions_end], rax
        mov     dword [nerrors], ERR_READ
        lea     rax, [rt_linux]
        mov     ecx, rt_linux_len
        cmp     qword [opt_windows], 0
        je      .rt
        lea     rax, [rt_windows]
        mov     ecx, rt_windows_len
.rt:    mov     [target_rt], rax
        mov     [target_rt_len], rcx
        pop     rbx
        ret

; ---------------------------------------------------------------- files

read_source:
%if WINDOWS
        push    rbp
        mov     rbp, rsp
        push    rbx
        push    r12
        sub     rsp, 80
        mov     rcx, [path]
        mov     edx, 0x80000000         ; GENERIC_READ
        mov     r8d, 1                  ; FILE_SHARE_READ
        xor     r9d, r9d
        mov     qword [rsp+32], 3       ; OPEN_EXISTING
        mov     qword [rsp+40], 0x80
        mov     qword [rsp+48], 0
        call    [D(I_CreateFileA)]
        cmp     rax, -1
        je      no_source
        mov     rbx, rax
        mov     rcx, rax
        lea     rdx, [rsp+64]
        call    [D(I_GetFileSizeEx)]
        test    eax, eax
        jz      no_source
        mov     r12, [rsp+64]
        cmp     r12, MAX_SOURCE
        ja      .big
        lea     rdi, [r12+64]
        call    pages
        mov     [src], rax
        mov     rcx, rbx
        mov     rdx, rax
        mov     r8, r12
        lea     r9, [rsp+64]
        mov     qword [rsp+64], 0
        mov     qword [rsp+32], 0
        call    [D(I_ReadFile)]
        test    eax, eax
        jz      no_source
        mov     eax, [rsp+64]
        mov     [srclen], rax
        mov     rcx, rbx
        call    [D(I_CloseHandle)]
        lea     rsp, [rbp-16]
        pop     r12
        pop     rbx
        pop     rbp
        ret
%else
        push    rbx
        push    r12
        mov     rdi, [path]
        xor     esi, esi
        xor     edx, edx
        mov     eax, 2                  ; open
        syscall
        test    rax, rax
        js      no_source
        mov     rbx, rax
        mov     rdi, rax
        lea     rsi, [path]
        xor     edx, edx
        xor     eax, eax                ; reading nothing fails only for a directory
        syscall
        test    rax, rax
        js      no_source
        mov     rdi, rbx
        xor     esi, esi
        mov     edx, 2
        mov     eax, 8                  ; lseek to the end
        syscall
        test    rax, rax
        js      no_source
        cmp     rax, MAX_SOURCE
        ja      .big
        mov     r12, rax
        mov     rdi, rbx
        xor     esi, esi
        xor     edx, edx
        mov     eax, 8
        syscall
        lea     rdi, [r12+64]
        call    pages
        mov     [src], rax
.l:     mov     rdx, r12
        sub     rdx, [srclen]
        jz      .done
        mov     rdi, rbx
        mov     rsi, [src]
        add     rsi, [srclen]
        xor     eax, eax
        syscall
        test    rax, rax
        js      no_source
        jz      .done
        add     [srclen], rax
        jmp     .l
.done:  mov     rdi, rbx
        mov     eax, 3
        syscall
        pop     r12
        pop     rbx
        ret
%endif
.big:   LIMIT   "source larger than 4 MB"

no_source:
        lea     rsi, [w_noread]
        mov     rcx, [path]
        jmp     file_error
no_output:
        lea     rsi, [w_nowrite]
        mov     rcx, [out_path]
file_error:
        mov     qword [opt_json], 0
        push    rcx
        call    out_z
        pop     rsi
        call    out_z
        lea     rsi, [w_newline]
        call    out_z
        mov     ebx, 2
        jmp     quit
w_noread:  db   "types0: cannot read ", 0
w_nowrite: db   "types0: cannot write ", 0
w_newline: db   10, 0

; fill_data: the first page of the data region of the program
fill_data:
        mov     rdi, [text]
        sub     rdi, DATA_SIZE
        mov     rax, [main_fn]
        mov     rcx, [rax+F.addr]
        sub     rcx, [text]
        mov     [rdi+D_MAIN], rcx
        mov     rcx, [file_off]
        mov     [rdi+D_FILE], rcx
        mov     rcx, [opt_debug]
        mov     [rdi+D_DEBUG], rcx
        mov     rcx, [rax+F.uses]
        and     ecx, FX_SSE42
        mov     [rdi+D_NEEDSSE42], rcx
        ret

; run_image: executes the program where it was built, once its text is no longer writable
run_image:
        call    out_flush
%if WINDOWS
        mov     rdi, [text]             ; the runtime reaches the system through our imports
        sub     rdi, DATA_SIZE
        lea     rsi, [D(D_IAT)]
        mov     ecx, I_COUNT
        rep     movsq
        sub     rsp, 48
        mov     rcx, [text]
        mov     rdx, [text_len]
        mov     r8d, 0x20               ; PAGE_EXECUTE_READ
        lea     r9, [rsp+40]
        call    [D(I_VirtualProtect)]
        test    eax, eax
        jz      out_of_arena
%else
        mov     rdi, [text]
        mov     rsi, [text_len]
        mov     edx, 5
        mov     eax, 10                 ; mprotect
        syscall
        test    rax, rax
        jnz     out_of_arena
        mov     rsi, [envp]
%endif
        mov     rax, [text]
        add     rax, RT_RUN
        jmp     rax

; write_image: header, data page and text, in one file
write_image:
        ; the header goes right before the data page, so that a single write is enough
        mov     rbx, [text_len]
        mov     r12, [text]
        sub     r12, DATA_SIZE
        mov     rdi, ELF_HEADER+DATA_FILE+0x1000
        add     rdi, rbx
        call    pages
        mov     r13, rax                ; file contents
        cmp     qword [opt_windows], 0
        jne     .pe
        mov     rdi, r13
        lea     rsi, [elf_template]
        mov     ecx, ELF_HEADER
        rep     movsb
        mov     [r13+ELF_SIZE_AT], rbx
        mov     [r13+ELF_SIZE_AT+8], rbx
        mov     r14, rbx
        jmp     .body
.pe:    mov     rdi, r13
        lea     rsi, [pe_template]
        mov     ecx, PE_HEADER
        rep     movsb
        push    rdi
        mov     rdi, r12                ; imports
        lea     rsi, [windows_data]
        mov     ecx, D_MAIN
        rep     movsb
        pop     rdi
        mov     [r13+PE_VSIZE_AT], ebx
        lea     r14, [rbx+0x1ff]
        and     r14, -0x200
        mov     [r13+PE_RSIZE_AT], r14d
        mov     [r13+PE_CODE_AT], r14d
        lea     rax, [rbx+PE_TEXT+0xfff]
        and     rax, -0x1000
        mov     [r13+PE_IMAGE_AT], eax
.body:  mov     rsi, r12
        mov     ecx, DATA_FILE
        rep     movsb
        mov     rsi, [text]
        mov     rcx, rbx
        rep     movsb
        sub     r14, rbx                ; padding is already zero
        add     r14, rdi
        sub     r14, r13                ; size of the file

%if WINDOWS
        push    rbp
        mov     rbp, rsp
        and     rsp, -16
        sub     rsp, 80
        mov     rcx, [out_path]
        mov     edx, 0x40000000         ; GENERIC_WRITE
        xor     r8d, r8d
        xor     r9d, r9d
        mov     qword [rsp+32], 2       ; CREATE_ALWAYS
        mov     qword [rsp+40], 0x80
        mov     qword [rsp+48], 0
        call    [D(I_CreateFileA)]
        cmp     rax, -1
        je      no_output
        mov     rbx, rax
        mov     rcx, rax
        mov     rdx, r13
        mov     r8, r14
        lea     r9, [rsp+64]
        mov     qword [rsp+32], 0
        call    [D(I_WriteFile)]
        test    eax, eax
        jz      no_output
        cmp     [rsp+64], r14d
        jne     no_output
        mov     rcx, rbx
        call    [D(I_CloseHandle)]
        leave
        ret
%else
        mov     rdi, [out_path]         ; a running program cannot be written over
        mov     eax, 87                 ; unlink
        syscall
        mov     rdi, [out_path]
        mov     esi, 0x241              ; O_WRONLY | O_CREAT | O_TRUNC
        mov     edx, 0x1ed              ; rwxr-xr-x
        mov     eax, 2
        syscall
        test    rax, rax
        js      no_output
        mov     rbx, rax
.w:     mov     rdi, rbx
        mov     rsi, r13
        mov     rdx, r14
        mov     eax, 1
        syscall
        test    rax, rax
        jle     no_output
        add     r13, rax
        sub     r14, rax
        jnz     .w
        mov     rdi, rbx
        mov     eax, 3
        syscall
        test    rax, rax
        js      no_output
        ret
%endif

; ---------------------------------------------------------------- messages

out_flush:
        lea     rsi, [outbuf]
        mov     rdx, [outlen]
        mov     edi, 2
        sub     rdi, [opt_json]         ; JSON goes to standard output
        call    os_write
        mov     qword [outlen], 0
        ret

out_byte:                               ; al
        push    rcx
        push    rdx
        lea     rdx, [outbuf]
        mov     rcx, [outlen]
        cmp     ecx, 0x4000
        jae     .full
        mov     [rdx+rcx], al
        inc     qword [outlen]
.full:  pop     rdx
        pop     rcx
        ret
out_z:  mov     al, [rsi]               ; rsi = zero-terminated text
        test    al, al
        jz      .r
        call    out_byte
        inc     rsi
        jmp     out_z
.r:     ret
out_text:                               ; rsi, rcx = text; escaped when the output is JSON
        test    rcx, rcx
        jz      .r
        mov     al, [rsi]
        cmp     qword [opt_json], 0
        je      .put
        cmp     al, '"'
        je      .esc
        cmp     al, '\'
        je      .esc
        cmp     al, ' '
        jae     .put
        mov     ah, al                  ; control characters
        push    rsi
        lea     rsi, [w_u00]
        call    out_z
        pop     rsi
        mov     al, ah
        shr     al, 4
        add     al, '0'
        call    out_byte
        mov     al, ah
        and     al, 15
        add     al, '0'
        cmp     al, '9'
        jbe     .put
        add     al, 'a'-'9'-1
        jmp     .put
.esc:   push    rax
        mov     al, '\'
        call    out_byte
        pop     rax
.put:   call    out_byte
        inc     rsi
        dec     rcx
        jmp     out_text
.r:     ret
w_u00:  db      "\u00", 0
out_u32:                                ; eax
        push    rbp
        mov     rbp, rsp
        sub     rsp, 16
        lea     rsi, [rbp-1]
        mov     byte [rsi], 0
        mov     ecx, 10
.l:     xor     edx, edx
        div     ecx
        add     dl, '0'
        dec     rsi
        mov     [rsi], dl
        test    eax, eax
        jnz     .l
        call    out_z
        leave
        ret

fail_node:                              ; edi = code, rsi = node
        mov     rax, [rsi+N.val]
        mov     ecx, [rsi+N.kind]
        mov     edx, [rsi+N.col]
        mov     esi, [rsi+N.line]
        xor     r8d, r8d
        cmp     ecx, E_NAME
        je      fail_name
        cmp     ecx, E_CALL
        je      fail_name
        cmp     ecx, S_DECL
        je      fail_name
        cmp     ecx, S_THROW
        je      fail_name
        jmp     fail_at
fail_name:                              ; rax = name number
        shl     rax, 5
        add     rax, [names]
        mov     rcx, [rax+NM.ptr]
        mov     r8, [rax+NM.len]

; fail_at: reports an error of the program and ends. edi = code, esi = line, edx = column,
; rcx and r8 = message
fail_at:
        mov     ebx, edi
        mov     r12d, esi
        mov     r13d, edx
        mov     r14, rcx
        mov     r15, r8
        cmp     r15, 1024
        jbe     .len
        mov     r15d, 1024
.len:   lea     rbp, [error_list]       ; find its name
.find:  movzx   eax, word [rbp]
        cmp     eax, ebx
        je      .found
        add     rbp, 2
.skip:  inc     rbp
        cmp     byte [rbp-1], 0
        jne     .skip
        jmp     .find
.found: add     rbp, 2
        cmp     qword [opt_json], 0
        jne     .json
        call    .place
        lea     rsi, [w_t]
        call    out_z
        call    .code
        mov     al, ' '
        call    out_byte
        mov     rsi, rbp
        call    out_z
        test    r15, r15
        jz      .end
        lea     rsi, [w_sep]
        call    out_z
        mov     rsi, r14
        mov     rcx, r15
        call    out_text
        jmp     .end
.json:  lea     rsi, [w_j1]
        call    out_z
        call    .code
        lea     rsi, [w_j2]
        call    out_z
        call    .place
        lea     rsi, [w_j3]
        call    out_z
        mov     rsi, rbp
        call    out_z
        lea     rsi, [w_j4]
        call    out_z
        mov     rsi, r14
        mov     rcx, r15
        call    out_text
        lea     rsi, [w_j5]
        call    out_z
.end:   lea     rsi, [w_newline]
        call    out_z
        mov     ebx, 1
        mov     eax, 103
        cmp     qword [command], 2
        cmove   ebx, eax
        jmp     quit
.place: mov     rsi, [path]
        mov     rcx, [path_len]
        call    out_text
        mov     al, ':'
        call    out_byte
        mov     eax, r12d
        call    out_u32
        mov     al, ':'
        call    out_byte
        mov     eax, r13d
        jmp     out_u32
.code:  mov     al, '0'                 ; four digits
        call    out_byte
        mov     eax, ebx
        jmp     out_u32
w_t:    db      ": T", 0
w_sep:  db      ": ", 0
w_j1:   db      '{"code":"T', 0
w_j2:   db      '","at":"', 0
w_j3:   db      '","error":"', 0
w_j4:   db      '","message":"', 0
w_j5:   db      '"}', 0

fail_limit:                             ; rsi = message
        mov     qword [opt_json], 0
        push    rsi
        lea     rsi, [w_limit]
        call    out_z
        pop     rsi
        call    out_z
        lea     rsi, [w_newline]
        call    out_z
        mov     ebx, 3
        mov     eax, 104
        cmp     qword [command], 2
        cmove   ebx, eax
        jmp     quit
w_limit: db     "types0: not supported by the seed compiler: ", 0

%macro ERR 2
        dw      %1
        db      %2, 0
%endmacro
error_list:
        ERR 101, "invalid_token"
        ERR 102, "syntax_error"
        ERR 201, "unknown_name"
        ERR 202, "duplicate_name"
        ERR 203, "assign_to_const"
        ERR 301, "any_not_allowed"
        ERR 302, "type_mismatch"
        ERR 303, "literal_out_of_range"
        ERR 304, "literal_without_type"
        ERR 305, "wrong_arguments"
        ERR 306, "missing_return"
        ERR 307, "invalid_main"
        ERR 308, "invalid_jump"
        ERR 411, "use_after_move"
        ERR 412, "use_after_free"
        ERR 413, "double_free"
        ERR 414, "inconsistent_ownership"
        ERR 415, "borrow_conflict"
        ERR 416, "ref_escapes"
        ERR 501, "missing_try"
        ERR 502, "undeclared_error"
        ERR 503, "unneeded_try"
        ERR 504, "catch_not_exhaustive"
        ERR 505, "catch_unreachable"
        ERR 506, "case_fallthrough"
        ERR 601, "undeclared_effect"
        ERR 701, "invalid_raw"

%include "os.inc"
%include "lexer.inc"
%include "parser.inc"
%include "check.inc"
%include "flow.inc"
%include "encode.inc"
%include "gen.inc"

; ---------------------------------------------------------------- parts of the programs

        align   16
rt_linux:       incbin  RUNTIME_LINUX
rt_linux_len    equ     $-rt_linux
        align   16
rt_windows:     incbin  RUNTIME_WINDOWS
rt_windows_len  equ     $-rt_windows
        align   16
elf_template:   ELF_IMAGE 0
pe_template:    PE_IMAGE 0
windows_data:   WINDOWS_DATA
        align   16
text_size       equ     $-blob
%if WINDOWS
        align   512, db 0
%endif
