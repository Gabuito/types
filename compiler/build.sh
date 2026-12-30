#!/usr/bin/env bash
# Builds the compiler for Linux and Windows, on Linux, from nothing but nasm and the history of the
# repository:
#   chain.sh builds the last version registered in chain.txt, starting from the seed; that version
#   compiles src/; the result compiles itself, twice, and the two copies must be identical.
# With TYPES_PREVIOUS, the path of a compiler, uses that one: chain.sh builds this version so when it
# is part of the chain itself.
set -euo pipefail
cd "$(dirname "$0")"
root=$(cd .. && pwd)
out="$root/build"
previous=${TYPES_PREVIOUS:-$(bash chain.sh)}
mkdir -p "$out/seed" "$out/stages" "$out/linux-x64" "$out/windows-x64"

nasm=(nasm -w+all -f bin -I runtime/)
"${nasm[@]}" -DWINDOWS=0 runtime/runtime.asm -o "$out/seed/runtime-linux.bin"
"${nasm[@]}" -DWINDOWS=1 runtime/runtime.asm -o "$out/seed/runtime-windows.bin"
# How to walk the stack from any instruction of the runtime, and the names of its routines, from what
# nasm makes of each line of it.
for system in LINUX=0 WINDOWS=1; do
  nasm -E -I runtime/ "-DWINDOWS=${system#*=}" runtime/runtime.asm -o "$out/seed/runtime.asm"
  nasm -f bin "$out/seed/runtime.asm" -l "$out/seed/runtime.lst" -o /dev/null
  "$previous" run frames.ty <"$out/seed/runtime.lst"
done >"$out/seed/frames.ty"
"${nasm[@]}" runtime/move.asm -o "$out/seed/move.bin"
# For the tests, which compare the two compilers. The seed has its own runtime.
nasm=(nasm -w+all -f bin -I seed/runtime/)
"${nasm[@]}" -DWINDOWS=0 seed/runtime/runtime.asm -o "$out/seed/seed-linux.bin"
"${nasm[@]}" -DWINDOWS=1 seed/runtime/runtime.asm -o "$out/seed/seed-windows.bin"
"${nasm[@]}" -I seed/ -DWINDOWS=0 "-DRUNTIME_LINUX=\"$out/seed/seed-linux.bin\"" \
  "-DRUNTIME_WINDOWS=\"$out/seed/seed-windows.bin\"" seed/types0.asm -o "$out/seed/types0"
chmod +x "$out/seed/types0"

# The runtime and the library go into the compiler as strings. The library, without what only
# people read.
sed -e 's|^ *||' -e '/^\/\//d' -e '/^$/d' lib/*.ty >"$out/seed/library.ty"
text() {
  printf '"'
  od -An -v -tx1 "$1" | tr -d '\n' | sed 's/ /\\x/g'
  printf '"'
}
# The size of each declaration of the library, in two bytes, so that the compiler finds and reads
# only those that a program can use.
LC_ALL=C awk '
  function close_one() { if (size > 0) printf "%c%c", size % 128, int(size / 128) }
  /^(function|const|interface|struct) #/ { close_one(); size = 0 }
  { size += length($0) + 1 }
  END { close_one() }' "$out/seed/library.ty" >"$out/seed/library.sizes"
literal() {
  printf 'export const %s: string = ' "$1"
  text "$2"
  printf ';\n'
}
# The modules of std, whole: their text is also what guide and the messages show. Those of
# internal/ are only for the others.
standard() {
  printf 'export function standardNames(): string[] {\n  return ['
  for module in std/*.ty std/internal/*.ty; do printf '"%s", ' "${module%.ty}"; done
  printf '];\n}\n\nexport function standardTexts(): string[] {\n  return ['
  for module in std/*.ty std/internal/*.ty; do text "$module"; printf ', '; done
  printf '];\n}\n'
}
# "version": "1.2.3" of version.json, which also goes into the executables.
version=$(sed -n 's/^ *"version": "\([0-9.]*\)".*/\1/p' "$root/version.json")
IFS=. read -r major minor patch <<<"$version"
# The compiler is a project, with one more module, made here. Without --internal it could not call the
# system. Both systems have the same modules.
project="$out/stages/compiler"
rm -rf "$project"
mkdir -p "$project"
cp -r src "$project/"
sed "s/0\.0\.0/$version/" types.json >"$project/types.json"
{
  printf '// Made by compiler/build.sh.\n\n'
  # The version of the linker in a Windows header has one byte for each number.
  echo "export const COMPILER_VERSION: u64 = $((major % 100 | minor << 8));"
  printf 'export const COMPILER_NAME: string = "%s";\n' "$version"
  literal GUIDE guide.md
  literal LIBRARY "$out/seed/library.ty"
  standard
  literal LIBRARY_SIZES "$out/seed/library.sizes"
  literal RUNTIME_LINUX "$out/seed/runtime-linux.bin"
  literal RUNTIME_WINDOWS "$out/seed/runtime-windows.bin"
  literal MOVE "$out/seed/move.bin"
  # What audit says: the lines that are not only comments.
  echo "export const RUNTIME_LINES: u64 = $(cat runtime/*.inc runtime/*.asm | sed 's/;.*//' | grep -c '[^[:space:]]');"
  cat "$out/seed/frames.ty"
} >"$project/src/made.ty"

# Paths in a binary are written from the folder of the project, so they are the same everywhere.
cd "$project"
"$previous" build --internal -o ../stage1
../stage1 build --internal -o ../stage2
../stage2 build --internal -o ../stage3
cmp ../stage2 ../stage3 || { echo "the compiler does not reproduce itself" >&2; exit 1; }
cp ../stage3 "$out/linux-x64/types"
../stage3 build --internal --target windows-x64 -o ../types.exe

# The name and the version of the compiler, which Windows shows. The numbers are of its header.
cd "$out/stages"
word() { od -An -tu4 -j "$1" -N 4 types.exe | tr -d ' '; }
finish() {
  nasm -w+all -f bin -I "$root/compiler/runtime/" -DPROGRAM='"types.exe"' "-DINIT=$(word 0xa0)" \
    "-DADDRESS=$(word 0x2ac)" "-DSIZE_BEFORE=$(word 0x2b0)" "-DPLACE=$(word 0x2b4)" \
    "-DMAJOR=$major" "-DMINOR=$minor" "-DPATCH=$patch" "-DCHECKSUM=$1" "$root/compiler/version.asm" -o "$2"
}
finish 0 unsummed.exe
sum=$(od -An -v -tu2 unsummed.exe | awk '
  { for (i = 1; i <= NF; i++) sum += $i }
  END { while (sum > 65535) sum = sum % 65536 + int(sum / 65536); print sum }')
finish $((sum + $(wc -c <unsummed.exe))) "$out/windows-x64/types.exe"
