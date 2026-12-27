; Changes what the system shows about the compiler for Windows. The one that it writes for any project
; has a name and a version; this has them all, and the manifest, which says that it needs no special
; permission.
; build.sh assembles this with -DPROGRAM="types.exe", what the compiler wrote; -DINIT, the size of the
; initialized data in its header; -DADDRESS, -DSIZE_BEFORE and -DPLACE, of its .rsrc, which is the last
; section; -DMAJOR, -DMINOR and -DPATCH; and -DCHECKSUM, which depends on everything else.

%include "layout.inc"

%define SIZE   (resources_end - resources)
%define STORED ALIGN_UP(SIZE, 0x200)

; Bytes %1 to %2 of the program, as they are.
%macro KEEP 2
        incbin  PROGRAM, %1, (%2) - (%1)
%endmacro

        section .text start=0 vstart=0
        KEEP    0, PE_SYMBOLS_AT
        dd      PLACE + STORED
        KEEP    PE_SYMBOLS_AT + 4, PE_INIT_AT
        dd      INIT - SIZE_BEFORE + STORED
        KEEP    PE_INIT_AT + 4, PE_IMAGE_AT
        dd      ADDRESS + ALIGN_UP(SIZE, 0x1000)
        KEEP    PE_IMAGE_AT + 4, PE_SUM_AT
        dd      CHECKSUM
        KEEP    PE_SUM_AT + 4, PE_RSRC_AT
        dd      ADDRESS, SIZE
        KEEP    PE_RSRC_AT + 8, PE_LAST_AT + 8
        dd      SIZE, ADDRESS, STORED
        KEEP    PE_LAST_AT + 20, PLACE

        section .rsrc follows=.text align=512 vstart=0
resources:
%define TREE   0x80000000               ; the offset is of another level

%macro LEVEL 1                          ; entries
        dd      0, 0, 0
        dw      0, %1
%endmacro

        LEVEL   2                       ; what
        dd      16, TREE + (version_names - resources)
        dd      24, TREE + (manifest_names - resources)
version_names:
        LEVEL   1                       ; which
        dd      1, TREE + (version_languages - resources)
manifest_names:
        LEVEL   1
        dd      1, TREE + (manifest_languages - resources)
version_languages:
        LEVEL   1
        dd      0x416, version_place - resources ; Portuguese, Brazil
manifest_languages:
        LEVEL   1
        dd      0, manifest_place - resources
version_place:
        dd      ADDRESS + version - resources, version_end - version, 0, 0
manifest_place:
        dd      ADDRESS + manifest - resources, manifest_end - manifest, 0, 0

%define UTF16(x) __?utf16le?__(x)
%defstr MAJOR_TEXT MAJOR
%defstr MINOR_TEXT MINOR
%defstr PATCH_TEXT PATCH
%strcat VERSION MAJOR_TEXT, ".", MINOR_TEXT, ".", PATCH_TEXT

; A block starts with its size, that of its value, 1 if it is text, and its name.
%macro BLOCK 4                          ; label, size of the value, kind, name
        align   4, db 0
%1:     dw      %1_end - %1, %2, %3
        dw      UTF16(%4), 0
        align   4, db 0
%endmacro
%macro STRING 2
        align   4, db 0
%%block:
        dw      %%end - %%block, (%%end - %%value) / 2, 1
        dw      UTF16(%1), 0
        align   4, db 0
%%value:
        dw      UTF16(%2), 0
%%end:
%endmacro

        BLOCK   version, 52, 0, "VS_VERSION_INFO"
        dd      0xfeef04bd, 0x10000
        dw      MINOR, MAJOR, 0, PATCH  ; of the file and of the product
        dw      MINOR, MAJOR, 0, PATCH
        dd      0x3f, 0                 ; nothing special about this build
        dd      0x40004, 1, 0           ; Windows, a program
        dd      0, 0                    ; no date
        BLOCK   strings, 0, 1, "StringFileInfo"
        BLOCK   table, 0, 1, "041604b0" ; the language above, in UTF-16
        STRING  "FileDescription", "Compilador da linguagem Types"
        STRING  "FileVersion", VERSION
        STRING  "InternalName", "types"
        STRING  "OriginalFilename", "types.exe"
        STRING  "ProductName", "Types"
        STRING  "ProductVersion", VERSION
        STRING  "Comments", "https://github.com/Gabuito/types"
table_end:
strings_end:
        BLOCK   variables, 0, 1, "VarFileInfo"
        BLOCK   translation, 4, 0, "Translation"
        dw      0x416, 1200
translation_end:
variables_end:
version_end:

        align   4, db 0
manifest:
        db      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', 10
        db      '<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0">', 10
        db      '  <trustInfo xmlns="urn:schemas-microsoft-com:asm.v3"><security><requestedPrivileges>', 10
        db      '    <requestedExecutionLevel level="asInvoker" uiAccess="false"/>', 10
        db      '  </requestedPrivileges></security></trustInfo>', 10
        db      '  <compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1"><application>', 10
        db      '    <supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}"/>', 10 ; Windows 10 and 11
        db      '  </application></compatibility>', 10
        db      '</assembly>', 10
manifest_end:
resources_end:
        align   512, db 0

        section .symbols follows=.rsrc align=1
        incbin  PROGRAM, PLACE + SIZE_BEFORE
