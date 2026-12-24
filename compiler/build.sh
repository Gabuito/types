#!/usr/bin/env bash
# Builds the seed compiler for Linux and Windows, on Linux. Needs only nasm.
set -euo pipefail
cd "$(dirname "$0")/seed"
root=$(cd ../.. && pwd)
out="$root/build"
mkdir -p "$out/seed" "$out/linux-x64" "$out/windows-x64"

nasm=(nasm -w+all -f bin)
"${nasm[@]}" -DWINDOWS=0 runtime.asm -o "$out/seed/runtime-linux.bin"
"${nasm[@]}" -DWINDOWS=1 runtime.asm -o "$out/seed/runtime-windows.bin"

compiler=("${nasm[@]}" "-DRUNTIME_LINUX=\"$out/seed/runtime-linux.bin\"" "-DRUNTIME_WINDOWS=\"$out/seed/runtime-windows.bin\"")
"${compiler[@]}" -DWINDOWS=0 types0.asm -o "$out/linux-x64/types0"
"${compiler[@]}" -DWINDOWS=1 types0.asm -o "$out/windows-x64/types0.exe"
chmod +x "$out/linux-x64/types0" "$out/windows-x64/types0.exe"
