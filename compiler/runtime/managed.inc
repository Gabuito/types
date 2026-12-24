; The part of the runtime that only managed programs have.

        align   16, db 0xcc
managed:
        ; called from the code that the compiler makes, each in its own way
        ENTRY   heap_start
        ENTRY   new_object
        ENTRY   new_array
        ENTRY   array_grow
        ENTRY   concat
        ENTRY   text_equal
        ENTRY   text_order
        ENTRY   box
        ENTRY   maybe_equal
        ENTRY   maybe_equal_f64
        ENTRY   filled
        ENTRY   round
        ENTRY   f64_min
        ENTRY   f64_max
        ENTRY   heap_new
        ; called like functions of the program
        ENTRY   text_slice
        ENTRY   text_find
        ENTRY   text_new
        ENTRY   text_put
        ENTRY   text_copy
        ENTRY   text_same
        ENTRY   text_of
        ENTRY   text_signed
        ENTRY   text_unsigned
        ENTRY   multiply_low
        ENTRY   multiply_high
        ENTRY   add_wrap
        ENTRY   from_bits
        ENTRY   power
        ENTRY   index_number
        ENTRY   index_float
        ENTRY   index_text
        ENTRY   array_slice
        ENTRY   array_reverse
        ENTRY   array_fill
        ENTRY   array_keys
        ENTRY   array_unkeys
        ENTRY   text_exhausted
        ENTRY   input_fill
        ENTRY   input_line
        ENTRY   input_take
        ENTRY   hash_number
        ENTRY   hash_text
        ENTRY   system_call
        ENTRY   system_call_long
        ENTRY   system_failure
        ENTRY   system_import
        ENTRY   system_windows
        ENTRY   place_of
        ENTRY   word_at
        align   ENTRY_SIZE, db 0xcc
%if ($ - managed) != (MANAGED_CODE + MANAGED_FUNCTIONS)*ENTRY_SIZE
  %error "managed entry table does not match layout.inc"
%endif
        ; where the parts that not every managed program has start, for the compiler
        dq      hashes - $$
power_table:                            ; distance from here, which the compiler corrects
        dq      powers - power_table

%include "heap.inc"
%include "text.inc"
%include "system.inc"

; Only programs that use a Map or a Set.
        align   16, db 0xcc
hashes:
%include "hash.inc"

; Only programs that write or read an f64. The compiler may place it elsewhere.
; 10^k for k from -292 to 324, as two words, the high one first: the 128 highest bits, rounded
; up. Made by powers.ts, which checks them too.
        align   16, db 0xcc
powers:
%include "powers.inc"
