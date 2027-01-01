# Types-0

Types-0 is the subset of the language that the first compiler understands. This document sets the rules for the proof of concept: where it and [`especificacao.md`](especificacao.md) differ, this one prevails.

Every Types-0 program is a Types program. What does not appear here does not exist in Types-0 and must be refused, never accepted with another meaning.

> **From 0.3.0 on,** some forms in this document leave the language, such as `number`, `forEach`, `slice(0)` and `readText` without `import`. The list, and the form that stays, are in [Types-3](types-3.md#forms-that-leave), which prevails.

A summary in Portuguese is in [resumo-types-0.md](resumo-types-0.md).

## 1. Text of the program

- A program is a single `.ty` file in UTF-8. Outside of strings and comments, only ASCII.
- A BOM at the start of the file, which PowerShell 5.1 writes, is not part of the text: it is ignored, and positions do not count it. Anywhere else it is refused. Until 0.7.0, it was also refused at the start.
- Spaces, tabs and line breaks (`LF` or `CRLF`) only separate symbols. The semicolon is required; none is inserted automatically.
- Comments: `// to the end of the line` and `/* block */`, without nesting.
- Identifiers: `[A-Za-z_$][A-Za-z0-9_$]*`.
- Integers: `42`, `1_000`, `0xFF`. Floating point: `1.5`, `2e10`, `1.5e-3`.
- Strings: double quotes, with the escapes `\n`, `\r`, `\t`, `\0`, `\\`, `\"` and `\xNN`.

## 2. Types

| Type | Description |
| --- | --- |
| `i8`, `i16`, `i32`, `i64` | Signed integers, in two's complement |
| `u8`, `u16`, `u32`, `u64`, `usize` | Unsigned integers. `usize` has 64 bits and is distinct from `u64` |
| `f64` | IEEE 754 with 64 bits. `number` is another name of the same type |
| `boolean` | `true` or `false` |
| `string` | Immutable sequence of UTF-8 bytes. Only comes from literals |
| `own T[]` | Array on the heap, with a single owner. `T` is numeric or `boolean` |
| `ref T[]` | Exclusive loan, for reading and writing. Only in parameters |
| `ref readonly T[]` | Shared loan, only for reading. Only in parameters |
| `void` | Only as a result |

- There is no implicit conversion between types. Both sides of an operator have the same type.
- A numeric literal takes the type required by its context. If it does not fit in it, or if there is no context, it is a compile error.
  - In a conversion such as `u64(5)`, the context is the target type. In an index and in the argument of `alloc`, it is `usize`. In an operator, it is the type of the other side.
  - `print(5)` and `wrap<u8>(300)` have no context: `T0304`.
  - An integer literal can take the type `f64`. A literal with a point or an exponent can only be `f64`; in another context, `T0302`.
- `const` and `let` can leave out the type when the initial value determines it.
- `any` is refused with `T0301`.
- A `string` accepts `s.length`, of type `usize`, and `s[i]`, of type `u8` and only for reading.
- A `string` can be passed where `ref readonly u8[]` is expected.

### Conversions

`u64(x)`, `i32(x)`, `f64(x)` and the others receive any numeric value.

- **Integer to integer:** if the value does not fit, defect `D0004`.
- **`f64` to integer:** truncates toward zero. `NaN`, an infinity or a value outside of the range cause `D0004`.
- **Integer to `f64`:** rounds to the nearest, with ties to even.
- **`wrap<T>(x)`:** between integers, keeps only the low bits and never fails.

## 3. Grammar

`{ x }` is zero or more, `[ x ]` is optional, `|` separates alternatives.

```ebnf
program     = { errorDecl | constDecl | function | rawFunction } ;
errorDecl   = "class" IDENT "extends" "Error" "{" "}" ;
constDecl   = "const" IDENT ":" type "=" [ "-" ] literal ";" ;
function    = [ "export" ] "function" IDENT "(" [ params ] ")" ":" returnType
              [ throws ] [ uses ] block ;
params      = param { "," param } ;
param       = IDENT ":" type ;
returnType  = "void" | type | INT { "|" INT } ;
throws      = "throws" IDENT { "|" IDENT } ;
uses        = "uses" effect { "," effect } ;
effect      = IDENT { "." IDENT } ;
type        = scalar | "string" | "own" scalar "[" "]"
            | "ref" [ "readonly" ] scalar "[" "]" ;
scalar      = "i8" | "i16" | "i32" | "i64" | "u8" | "u16" | "u32" | "u64" | "usize" | "f64" | "number" | "boolean" ;

block       = "{" { statement } "}" ;
statement   = block | localDecl ";" | simple ";" | if | while | for
            | "break" ";" | "continue" ";" | "return" [ expr ] ";"
            | "throw" "new" IDENT "(" ")" ";" | tryCatch ;
localDecl   = ( "const" | "let" ) IDENT [ ":" type ] "=" expr ;
simple      = place assignOp expr | place ( "++" | "--" ) | call | "try" call ;
place       = IDENT [ "[" expr "]" ] ;
assignOp    = "=" | "+=" | "-=" | "*=" | "/=" | "%=" | "&=" | "|=" | "^=" | "<<=" | ">>=" ;
if          = "if" "(" expr ")" block [ "else" ( if | block ) ] ;
while       = "while" "(" expr ")" block ;
for         = "for" "(" [ localDecl | simple ] ";" [ expr ] ";" [ simple ] ")" block ;
tryCatch    = "try" block "catch" "(" IDENT ")" "{" switchKind "}" ;
switchKind  = "switch" "(" IDENT "." "kind" ")" "{" { case } "}" ;
case        = "case" STRING ":" { "case" STRING ":" } { statement } ;

expr        = or [ "?" expr ":" expr ] ;
or          = and { "||" and } ;
and         = bitOr { "&&" bitOr } ;
bitOr       = bitXor { "|" bitXor } ;
bitXor      = bitAnd { "^" bitAnd } ;
bitAnd      = equality { "&" equality } ;
equality    = relation { ( "===" | "!==" ) relation } ;
relation    = shift { ( "<" | "<=" | ">" | ">=" ) shift } ;
shift       = sum { ( "<<" | ">>" ) sum } ;
sum         = product { ( "+" | "-" ) product } ;
product     = unary { ( "*" | "/" | "%" ) unary } ;
unary       = ( "-" | "!" | "~" ) unary | "try" call | postfix ;
postfix     = primary [ "[" expr "]" | "." "length" ] ;
primary     = literal | IDENT | call | "(" expr ")" ;
call        = ( IDENT | scalar ) [ "<" scalar ">" ] "(" [ arg { "," arg } ] ")" ;
arg         = "ref" IDENT | expr ;
literal     = INT | FLOAT | STRING | "true" | "false" ;

rawFunction = [ "export" ] "raw" "x64" "function" IDENT "(" [ rawParam { "," rawParam } ] ")"
              ":" scalar "in" REG [ uses ] "{" { rawLine } "}" ;
rawParam    = IDENT ":" scalar "in" REG ;
rawLine     = IDENT ":" | OPCODE [ operand { "," operand } ] ;   (* one per line *)
operand     = REG | INT | IDENT ;
```

The precedence is that of TypeScript. So `x & 1 === 1` compares before applying `&`, which is a type error; write `(x & 1) === 1`.

## 4. Meaning

### Evaluation

- Operands and arguments are evaluated from left to right. `&&`, `||` and `?:` only evaluate what is needed.
- `+`, `-`, `*` and unary `-` on integers cause `D0002` when the result does not fit in the type. This also goes for `++`, `--` and compound assignments.
- `/` and `%` on integers truncate toward zero. A zero divisor causes `D0003`. The smallest integer divided by `-1`, with `/` or `%`, causes `D0002`.
- `<<` discards the bits that go out. `>>` repeats the sign in signed types and inserts zeros in the others. The shift amount is an integer of the same type as the value; if it is negative, or greater than or equal to the width of the type, `D0005`.
- In `f64`, `+`, `-`, `*` and `/` follow IEEE 754 and never cause a defect. `%` does not exist for `f64`. The compiler does not reorder or fuse operations.
- `===` and `!==` work for numbers and `boolean`, not for `string` or arrays. Both sides have the same type, and nothing is converted to compare. `==` and `!=` do not exist.
- `class Name extends Error {}` is the only form of `class` and of `extends`. There is no inheritance: an error is not a subtype of another nor of `Error`, which is not a type that can be used, and `catch` only compares the exact name.
- Unary `-` does not exist for unsigned types.

### Names and flow

- Functions, errors and global constants are visible in the whole file, in any order.
- The words of the grammar, the types and the predefined functions cannot be declared again. The exceptions are `length`, `kind` and `x64`: they only have a meaning of their own after a point, in `e.kind` and after `raw`, and can be used as names. Instructions and registers, too, only have a meaning in `raw x64` functions. `<` after the predefined `alloc` or `wrap` always opens the type; from 0.3.1 on, if the name belongs to the program, `<` compares, or opens the type of a generic call, as in any other name.
- A `-` right before a literal is part of it. So `-128` is a valid `i8`.
- A name cannot be declared twice in the same block. An inner block can reuse an outer name.
- Every path of a function that is not `void` ends in `return` or `throw`. A `while (true)` or a `for` without a condition, with no `break` that leaves it, counts as a path that does not go on.
- An index can have any unsigned integer type. Outside of `0 <= i < length`, `D0001`. `length` is `usize`.

### Memory

- `alloc<T>(n)` returns an `own T[]` with `n` elements set to zero and throws `OutOfMemory`. `n` has any unsigned integer type. A total size that does not fit in 64 bits is also `OutOfMemory`. `alloc<T>(0)` is valid.
- An `own` variable can only be `const`. An `own` parameter follows the same rules as a variable declared at the start of the function.
- It is **consumed** by `free(x)`, by `return x` or by being passed to an `own` parameter. Using it afterwards is a compile error.
- An `own` value just created by a call can only initialize a `const`, be returned by `return` or be passed to an `own` parameter. Ignoring it, passing it to a `ref` or using it in `?:` is `T0302`. An `own` in `let`, and `const b = a` with `a` of type `own`, are also `T0302`.
- In a call, an `own` argument counts as consumed from its position on: in `f(a, a.length)`, the second use is `T0411`. If a later argument throws, the compiler frees the `own` values already evaluated.
- Passing it to a `ref` parameter lends it during the call. In the same call, an array lent by `ref` cannot appear in another argument. If lent by `ref readonly`, the other arguments can read it, as in `a.length` or `a[0]`, and lend it by `ref readonly`, but not consume it or lend it by `ref`. Breaking this is `T0415`.
- **Mark of mutation:** an argument passed to a `ref T[]` parameter has `ref` in the call too, as in `try readInput(ref line)`. After the mark comes only the name of a variable or parameter. This goes for every function, including the predefined ones, and also when lending on a `ref` parameter. An argument without the mark is never changed by the call. So `ref readonly`, `own` and scalars do not have it. A missing mark is `T0417`; a mark where it does not belong, `T0418`.
- A `ref` parameter can be lent on, but not consumed, returned or stored. A `ref readonly` can only be lent as `ref readonly`.
- When the scope is left by any path (`return`, `break`, `continue`, `throw` or a propagated error), the compiler frees every `own` variable not yet consumed, in the reverse order of declaration.
- If one branch of an `if` consumes a variable and the other does not, it counts as consumed after they join, and the compiler frees it at the end of the branch that did not consume it. An `if` without `else` has an empty `else`. Branches that leave the function or the loop do not take part in the joining. The same rule goes for the `case`s of a `catch` and the `try` block.
- An `own` variable declared outside of a loop or of a `try` block cannot be consumed inside it, except by a `return x`.

### Errors

- `class Name extends Error {}` declares an error. In Types-0 it has no fields and no message. `OutOfMemory`, `ReadFailed`, `InputTooLong`, `WriteFailed` and `RunFailed` are predefined.
- The compiler deduces the errors of each function. An `export` function that throws must declare them in `throws`; in the others, the declaration is optional. If there is a declaration, every error that can go out must be in it.
- The declaration is the contract: the caller must handle all the declared errors, even if the body throws fewer. What was deduced only counts for functions without a declaration.
- Every call that can throw requires `try` before it, also inside a `try` block. `try` before a call that does not throw is an error.
- The `switch` of the `catch` covers exactly the errors that the block can throw: a missing or an extra one is an error, and there is no `default`.
- A `case` with statements does not go on into the next. Every such `case` but the last must end in `return`, `throw`, `break` or `continue`. The last one can just end, since 0.5.2. `break` leaves the `switch`.

### Effects

- The predefined functions have the effects of the tables below; a `raw x64` function has those that it declares.
- `uses` follows the rule of `throws`: it is deduced, required in `export` functions, and must cover everything that the function calls. When declared, it is what counts for the caller.
- Known effects: `io.in`, `io.out`, `io.err`, `os.args`, `fs.read`, `fs.write`, `process.run` and `cpu.sse42`. A program that uses `cpu.sse42` checks the CPU when it starts; if the CPU does not have the feature, it ends with code 102.

### Predefined functions

| Function | Effect | Meaning |
| --- | --- | --- |
| `alloc<T>(n)` | | See Memory |
| `free(x)` | | Frees and consumes an `own` |
| `print(x)` | `io.out` | Writes `x` and an `LF`, also on Windows. `x` is an integer in decimal, `boolean` or `string` |
| `write(x)` | `io.out` | The same, without the `LF` |
| `readInput(into: ref u8[]): usize` | `io.in` | Reads **all** the input that is left, without conversion, and returns how many bytes it read. Throws `ReadFailed`, and `InputTooLong` if it does not fit in the array |
| `readInputPart(into: ref u8[]): usize` | `io.in` | Reads until the array is full **or** the input ends, and returns how many bytes it read. Only a result smaller than `into.length` indicates the end. Throws `ReadFailed` |
| `sendOutput(data: ref readonly u8[]): void` | `io.out` | Sends what had accumulated and then `data`. Only returns when everything was accepted by the system. Throws `WriteFailed` |
| `bitsOf(x: f64): u64` | | The 64 bits of `x`. It is the way to compare `f64` results between languages |

There is no printing of `f64` in Types-0. The output can accumulate in memory, but is sent before the process ends, also in a defect.

**Cut input.** A program that reads only the start of the input and goes on gives a wrong result without warning. That is why `readInput` never returns an incomplete input: if one byte is left over, it throws `InputTooLong`, and `try` and `catch` force a decision on what to do. In that case the array has the start of the input, and the next read goes on from the first byte that did not fit. Who wants to read in parts uses `readInputPart`, in a loop that only ends when it returns less than the size of the array. Both wait for the input to end or for the array to be full; neither stops at the end of a line.

### Failure to write the output

`print`, `write` and `writeOutput` do not throw, but a lost output never looks like success:

- If the output cannot be written, the process ends with code **106**, without running `catch`, and writes `output failed` to the error output. This happens when the failure is noticed: in one of these calls or when sending what is left, at the end. It also goes if `main` had already returned another code.
- If who was reading the output closed the pipe, as in `program | head -1`, the code is also 106, but nothing is written to the error output, because stopping to read is usually intentional. On Linux the program is not ended by `SIGPIPE`.
- A write that is partial or interrupted by a signal goes on from where it stopped and is not a failure. An output closed before the program started is only a failure if there is something to write.
- A defect keeps code 101, even if the output fails too.
- `runProgram` sends what had accumulated before starting the other program. If this fails, the code is 106 and the program is not started.

Who wants to handle the failure uses `try sendOutput(data)`. If it throws, what was not sent is discarded, and the failure counts as handled: the exit code is that of `main`, unless another write fails later. With an empty text, `sendOutput` only sends what had accumulated.

A failure to write to the error output is ignored, because there is nowhere to report it.

### Arguments, files and processes

They exist so that a compiler of Types can be written in Types-0.

| Function | Effect | Meaning |
| --- | --- | --- |
| `readArguments(into: ref u8[]): usize` | `os.args` | Copies the arguments, without the name of the program, each followed by a zero byte. Returns the total size and copies only what fits |
| `readFile(path: ref readonly u8[], into: ref u8[]): usize` | `fs.read` | Reads a file from the start. Returns the total size and copies only what fits. Throws `ReadFailed`, also if it is not a regular file |
| `writeFile(path: ref readonly u8[], data: ref readonly u8[], executable: boolean): void` | `fs.write` | Creates or replaces a file. `executable` gives permission to run on Linux, to those who can read, and has no effect on Windows. Throws `WriteFailed`, and then the content of the file is undefined |
| `writeOutput(data: ref readonly u8[]): void` | `io.out` | Writes the bytes to the output, in the order of `print` and `write` |
| `writeError(data: ref readonly u8[]): void` | `io.err` | Writes the bytes to the error output, without accumulating |
| `runProgram(image: ref readonly u8[]): void` | `process.run` | Runs a program, given by the content of the executable file. Throws `RunFailed` if it cannot be started |

- To know the size before reading, pass an array of size zero: `readFile(path, none)`.
- A path is UTF-8. If it is empty, has a zero byte or is too long for the system, the function throws `ReadFailed` or `WriteFailed`.
- On Windows, the arguments are separated by the rules of `CommandLineToArgvW` and converted to UTF-8. Invalid UTF-16 becomes U+FFFD.
- `runProgram` runs in another process, never inside the current one: the bytes have no access to the memory of the program. The program that is run receives no arguments and inherits the input, the outputs and the environment. On success the function does not return: the current process ends with its exit code. What had already been written to the output is sent before.

## 5. Main program and exit codes

Every program has `export function main()`, without parameters and without `throws`. The result is `void`, which exits with 0, or a union of integer literals between 0 and 99, such as `0 | 2`. In that case, each `return` has one of the literals. If `main` declares `uses process.run`, the literals 103 and 104 are also accepted, so that it can be a `types0 run`.

| Code | Who uses it |
| --- | --- |
| 0 to 99 | The program |
| 101 | Defect at run time |
| 102 | CPU without a required feature |
| 103 | `types0 run` with a program that does not compile |
| 104 | `types0 run` with a feature not implemented or an internal limit exceeded |
| 106 | Output that could not be written |

### Defects

A defect ends the process with code 101, without running `catch`, and writes a line to the error output:

```
defect D0001 index_out_of_bounds at primes.ty:12:5
```

| Code | Name |
| --- | --- |
| `D0001` | `index_out_of_bounds` |
| `D0002` | `integer_overflow` |
| `D0003` | `division_by_zero` |
| `D0004` | `conversion_out_of_range` |
| `D0005` | `shift_out_of_range` |

The position is that of the operator, of the `[` or of the name of the conversion. The compiler can refuse a defect that would always happen, but does not have to.

A stack overflow ends the process through the guard page of the system. Since Types-3, it is the defect [`D0007`](types-3.md#11-stack-overflow). This never looks like success, but the exit code is not defined, and memory is never corrupted; for this reason, a function with a frame larger than a page must touch each page on entry.

## 6. `raw x64` functions

```ts
raw x64 function crc32cStep(crc: u32 in eax, byte: u8 in dl): u32 in eax
  uses cpu.sse42 {
  crc32 eax, dl
}
```

- Accepted instructions: `mov`, `add`, `sub`, `and`, `or`, `xor`, `cmp` between registers or with a 32-bit immediate; `shl` and `shr` with an immediate; `crc32` with destination `r32` and source `r8` or `r32`, or destination `r64` and source `r8` or `r64`; `jmp`, `je`, `jne`, `jb`, `jae` to a label of the same function.
- There is no access to memory, no stack and no calls. In Types-0, therefore, `raw x64` does not break the memory guarantees.
- Allowed registers: `rax`, `rcx`, `rdx`, `r8` to `r11` and their low 32-bit and 8-bit parts. They are volatile both on Linux and on Windows.
- The bits above the width of the type of a parameter are undefined on entry. The result is read only in the width of the type.
- The end of the body gives control back; `ret` is not written.

## 7. The `types0` command

```
types0 check file.ty [--json]
types0 build file.ty -o output [--target linux-x64 | windows-x64] [--debug-alloc] [--json]
types0 run   file.ty [--debug-alloc]
types0 signatures file.ty [--json]
```

- `check` and `build` exit with 0 on success, 1 if the program has an error, 2 on an error of use or of file, and 3 if the program uses a feature of Types-0 that the compiler does not implement or goes over an internal limit of it. `run` exits with the code of the program, or with 103 or 104.
- `signatures` exits with the codes of `check`. See [Full signatures](#full-signatures).
- A valid program is never refused with 1. A complete compiler implements all features, so it only uses 3 and 104 for internal limits, which must be documented.
- Without `--target`, it is the system on which the compiler runs. The compiler of one system generates binaries for both.
- The same program and the same options always generate the same binary, byte by byte.

### Error messages

The compiler can stop at the first error. The messages go to the error output, as in `primes.ty:12:3: T0412 use_after_free: composite`. With `--json`, one object per line goes to the standard output:

```json
{"code":"T0412","at":"primes.ty:12:3","error":"use_after_free","message":"composite"}
```

Line and column start at 1, and the column counts bytes. `code`, `at` and `error` are stable and can be tested. The text of `message` can change, but not what it tells. It is a short sentence, in English, that says **which** name or type caused the error and **why** it is refused. The name alone is not enough:

| Code | Must tell | Example |
| --- | --- | --- |
| `T0102` | What was found and what was expected | ``found `}`, expected `;` `` |
| `T0203` | If the name is `const`, `ref readonly`, a text or a global constant | `` `text` is `ref readonly`, so it can only be read `` |
| `T0302` | The type found and the expected one | ``found `u32`, expected `usize` `` |
| `T0303` | The value, the type and its limits | ``300 does not fit in `u8` (0 to 255)`` |
| `T0305` | How many arguments came and how many are needed | `` `copy` takes 3 arguments, found 2 `` |
| `T0411` to `T0413` | The name and the line where it was consumed | `` `line` was freed on line 11 `` |
| `T0501`, `T0502`, `T0504`, `T0505` | The function, if there is one, and the errors | `` `readInput` can throw `InputTooLong`, `ReadFailed` `` |
| `T0601` | The function and the effect | `` `print` uses `io.out`, which `show` does not declare `` |

The others follow the same rule. When another position helps to understand the error, the object has `related`, with `at` and `message`. It is required in `T0202`, `T0203` and `T0414`, with the declaration of the name, unless it is predefined, and in `T0411`, `T0412` and `T0413`, with the place where the value was consumed:

```json
{"code":"T0203","at":"calc.ty:14:5","error":"assign_to_const","message":"`text` is `ref readonly`, so it can only be read","related":{"at":"calc.ty:9:21","message":"`text` is declared here"}}
```

When there is only one possible correction, the object also has `fix`: at `at`, delete `remove` bytes and write `insert`. Applying it eliminates that error. In Types-0, only `T0417` and `T0418` have it:

```json
{"code":"T0417","at":"sum.ty:9:17","error":"missing_ref","message":"`readInput` may change `line`, so the call must say `ref`","fix":{"at":"sum.ty:9:17","remove":0,"insert":"ref "}}
```

| Code | Name | When |
| --- | --- | --- |
| `T0101` | `invalid_token` | Malformed symbol, number or string |
| `T0102` | `syntax_error` | The text does not follow the grammar |
| `T0201` | `unknown_name` | Name not declared |
| `T0202` | `duplicate_name` | Name repeated in the same block |
| `T0203` | `assign_to_const` | Write to a `const` or to a `ref readonly` |
| `T0301` | `any_not_allowed` | Use of `any` |
| `T0302` | `type_mismatch` | Incompatible types, or an operator that does not exist for the type |
| `T0303` | `literal_out_of_range` | Literal does not fit in the type |
| `T0304` | `literal_without_type` | Literal without a context that defines the type |
| `T0305` | `wrong_arguments` | Wrong number of arguments |
| `T0306` | `missing_return` | A path ends without `return` |
| `T0307` | `invalid_main` | `main` missing or with an invalid signature |
| `T0308` | `invalid_jump` | `break` or `continue` out of place |
| `T0411` | `use_after_move` | Use after passing or returning an `own` |
| `T0412` | `use_after_free` | Use after `free` |
| `T0413` | `double_free` | `free` of a value already freed |
| `T0414` | `inconsistent_ownership` | Consumption, inside a loop or `try`, of a variable declared outside |
| `T0415` | `borrow_conflict` | The same array in a `ref` and in another argument |
| `T0416` | `ref_escapes` | `ref` consumed or returned |
| `T0417` | `missing_ref` | Argument of a `ref` parameter without the mark |
| `T0418` | `unneeded_ref` | Mark on an argument of a parameter that is not `ref` |
| `T0501` | `missing_try` | Call that throws, without `try` |
| `T0502` | `undeclared_error` | Error missing from `throws` |
| `T0503` | `unneeded_try` | `try` in a call that does not throw |
| `T0504` | `catch_not_exhaustive` | An error is missing in the `switch` |
| `T0505` | `catch_unreachable` | `case` of an error that cannot happen |
| `T0506` | `case_fallthrough` | `case` with statements that goes on into the next |
| `T0601` | `undeclared_effect` | Effect missing from `uses` |
| `T0701` | `invalid_raw` | Instruction, operand or register not accepted |

The position is that of the use that caused the error:

- In `T0413`, it is that of the second `free`.
- In `T0417`, it is the start of the argument. In `T0418`, it is the word `ref`, and `remove` covers it up to the name. If the argument of `T0417` is in parentheses, `remove` covers the whole argument, and `insert` is `ref` and the name.
- In `T0302` by context, it is the start of the expression. By an operator with sides of different types, it is the operator.

Other cases:

- A literal outside of what is allowed in the result of `main` is `T0307`, at its position. An effect that does not exist is `T0201`.
- Declaring a name equal to a word of the grammar is `T0102`. Equal to a predefined function or error, it is `T0202`. From 0.3.1 on, [the name of the program prevails](types-3.md#predefined-names), and five words of the grammar [can be names](types-3.md#words-that-only-count-in-their-place).
- A literal that does not fit in any type is `T0303`.
- A result such as `0 | 2` outside of `main` is `T0302`.

### Full signatures

An internal function does not have to declare errors and effects, so its text does not tell everything that it can do. `types0 signatures` shows the whole signature of each function, with what was deduced, in the order of the file and on the standard output:

```
calc.ty:31:1: function factor(text: ref readonly u8[], size: usize, at: ref usize[]): i64 throws DivisionByZero | InvalidNumber
calc.ty:80:1: export function main(): 0 | 1 uses io.in, io.out
```

- Each line, after the position, is a valid signature in Types. Copying it to the code does not change the program.
- Errors and effects appear in alphabetical order. If the function declares them, what was declared appears, because that is what counts for the caller.
- Predefined functions do not appear. `raw x64` functions appear with the registers.
- If the program has an error, the output is that of `check`, and no signature is written.

With `--json`, there is one object per line. `deduced` lists what is not written in the code:

```json
{"function":"factor","at":"calc.ty:31:1","signature":"function factor(text: ref readonly u8[], size: usize, at: ref usize[]): i64 throws DivisionByZero | InvalidNumber","throws":["DivisionByZero","InvalidNumber"],"uses":[],"deduced":["throws"]}
```

### Allocation in tests

A program generated with `--debug-alloc` has two more behaviors:

- If the environment variable `TYPES_FAIL_ALLOC` is `N`, the nth call to `alloc`, counted from 1, throws `OutOfMemory`.
- When it ends without a defect, it writes to the error output `alloc live=<bytes> peak=<bytes> count=<calls>`. A correct program ends with `live=0`. The bytes are `n` times the size of `T`, without header or rounding, so that they are equal on both systems. A program that ends by `runProgram` does not write this line.

## 8. Not in Types-0

Garbage collector, `struct`, classes, interfaces, generics, unions, `null`, `unknown`, functions as values, modules, common `switch`, `async`, `ref` to scalars, `raw` with pointers, `throws never`, `checked`, contracts and FFI with C.

## 9. Changes

A doubt or contradiction in this text is a defect of it. The correction enters in the same pull request that changes the compiler or the tests, or before. Error and exit codes already published do not change their meaning.

| Date | Change | What to do |
| --- | --- | --- |
| 2026-12-24 | The `ref` mark becomes required in the call | Apply the `fix` of each `T0417`. In force from the pull request that migrates the compiler and the tests. The seed, which only compiles the compiler, accepts the mark and does not check it |
| 2026-12-24 | `signatures` command | Nothing |
| 2026-12-24 | `readInput` reads the whole input and throws `InputTooLong`. The previous behavior becomes `readInputPart` | Handle the new error, or change the name where the reading is in parts |
| 2026-12-24 | Failure to write the output ends with 106, instead of being ignored | Use `sendOutput` where it should be handled |
| 2026-12-24 | `message` tells the reason, and there is the field `related` | Nothing |

A change in this table is in force from the pull request that implements it. Those of the input, of the output and of the messages come after the one that migrates the `ref` mark.
