; Memory that the program manages by itself.

; os_pages: rax = size, multiple of 4096. Returns rax = zeroed memory, or 0.
os_pages:
        push    rbp
        mov     rbp, rsp
        push    rsi
        push    rdi
        and     rsp, -16
%if WINDOWS
        sub     rsp, 32
        xor     ecx, ecx
        mov     rdx, rax
        mov     r8d, 0x3000             ; MEM_COMMIT | MEM_RESERVE
        mov     r9d, 4                  ; PAGE_READWRITE
        SYSTEM  VirtualAlloc
%else
        push    r10
        push    r8
        mov     rsi, rax
        xor     edi, edi
        mov     edx, 3
        mov     r10d, 0x22              ; MAP_PRIVATE | MAP_ANONYMOUS
        mov     r8, -1
        xor     r9d, r9d
        mov     eax, 9
        syscall
        cmp     rax, -4096
        jb      .ok
        xor     eax, eax
.ok:
%endif
        lea     rsp, [rbp-16]
        pop     rdi
        pop     rsi
        pop     rbp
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
        SYSTEM  VirtualFree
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

; Blocks up to 32 KB come from free lists of power-of-two sizes, carved from 1 MB chunks.
; Larger blocks come straight from the system and return to it when freed.

%define SMALL_MAX 0x8000
%define CHUNK     0x100000

alloc:                                  ; rax = how many, rcx = the size of each
        push    rbx
        inc     qword [D(D_COUNT)]
        mov     rdx, [D(D_COUNT)]
        cmp     rdx, [D(D_FAILAT)]
        je      .fail
        mov     rdx, rax
        shr     rdx, 47                 ; no address space holds more than this
        jnz     .fail
        mov     r10, rax                ; length
        mul     rcx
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
        mul     rcx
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
