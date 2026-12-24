#!/usr/bin/env bash
# Builds the compiler for Linux and Windows, on Linux, from nothing but nasm:
#   nasm assembles the seed; the seed compiles src/, the compiler written in Types; the result
#   compiles itself, twice, and the two copies must be identical.
set -euo pipefail
cd "$(dirname "$0")"
root=$(cd .. && pwd)
out="$root/build"
mkdir -p "$out/seed" "$out/stages" "$out/linux-x64" "$out/windows-x64"

nasm=(nasm -w+all -f bin -I runtime/)
"${nasm[@]}" -DWINDOWS=0 runtime/runtime.asm -o "$out/seed/runtime-linux.bin"
"${nasm[@]}" -DWINDOWS=1 runtime/runtime.asm -o "$out/seed/runtime-windows.bin"
"${nasm[@]}" -I seed/ -DWINDOWS=0 "-DRUNTIME_LINUX=\"$out/seed/runtime-linux.bin\"" \
  "-DRUNTIME_WINDOWS=\"$out/seed/runtime-windows.bin\"" seed/types0.asm -o "$out/seed/types0"
chmod +x "$out/seed/types0"

# The runtime and the library go into the compiler as strings. The library, without what only
# people read.
sed -e 's|^ *||' -e '/^\/\//d' -e '/^$/d' lib/*.ty >"$out/seed/library.ty"
literal() {
  printf 'const %s: string = "' "$1"
  od -An -v -tx1 "$2" | tr -d '\n' | sed 's/ /\\x/g'
  printf '";\n'
}
for system in linux windows; do
  mkdir -p "$out/stages/$system"
  {
    cat src/*.ty
    printf '\n// ================================================================ made by build.sh\n'
    [ $system = windows ] && echo 'const HOST_WINDOWS: boolean = true;' || echo 'const HOST_WINDOWS: boolean = false;'
    literal LIBRARY "$out/seed/library.ty"
    literal RUNTIME_LINUX "$out/seed/runtime-linux.bin"
    literal RUNTIME_WINDOWS "$out/seed/runtime-windows.bin"
  } >"$out/stages/$system/types0.ty"
done

# The path of the source is part of a binary, so it must be the same everywhere.
cd "$out/stages/linux"
../../seed/types0 build types0.ty -o ../stage1
../stage1 build types0.ty -o ../stage2
../stage2 build types0.ty -o ../stage3
cmp ../stage2 ../stage3 || { echo "the compiler does not reproduce itself" >&2; exit 1; }
cp ../stage3 "$out/linux-x64/types0"
cd ../windows
../stage3 build types0.ty --target windows-x64 -o "$out/windows-x64/types0.exe"
