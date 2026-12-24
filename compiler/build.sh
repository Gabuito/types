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
# For the tests, which compare the two compilers.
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
  } >"$out/stages/$system/types.ty"
done

# The path of the source is part of a binary, so it must be the same everywhere.
cd "$out/stages/linux"
"$previous" build types.ty --internal -o ../stage1
../stage1 build types.ty --internal -o ../stage2
../stage2 build types.ty --internal -o ../stage3
cmp ../stage2 ../stage3 || { echo "the compiler does not reproduce itself" >&2; exit 1; }
cp ../stage3 "$out/linux-x64/types"
cd ../windows
../stage3 build types.ty --internal --target windows-x64 -o "$out/windows-x64/types.exe"
