; The part of the runtime that only managed programs have.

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
        FIRST_ENTRY heap_new
        ENTRY   close_resource
        ENTRY   text_append
        ENTRY   maybe_equal_f32
        ENTRY   graph_copy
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
        ENTRY   multiply_high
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
        ENTRY   misuse
        ENTRY   environment
        ENTRY   no_random
        ENTRY   text_plain
        ENTRY   report
        ENTRY   flush_now
        ENTRY   on_stop
        ENTRY   stops
        ENTRY   array_room
        ENTRY   peek
        ENTRY   poke
        ENTRY   collect_now
        ENTRY   gc_loose
        ENTRY   gc_settle
        ENTRY   memory_stats
        ENTRY   wait_here
        ENTRY   wait_publish
        ENTRY   wait_check
        align   ENTRY_SIZE, db 0xcc
        SIZED   managed, (MANAGED_CODE + MANAGED_FUNCTIONS)*ENTRY_SIZE

%include "heap.inc"
%include "text.inc"

; Only programs that write or read an f64: the compiler puts them with the constants of the program.
; 10^k for k from -292 to 324, as two words, the high one first: the 128 highest bits, rounded
; up. Made by powers.ts, which checks them too.
        [section .powers]
powers:
%include "powers.inc"
powers_end:
        TEXT
