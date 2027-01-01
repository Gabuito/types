#!/usr/bin/env bash
# Installs on the session host (Ubuntu) what the validation uses. It can run again.
set -euo pipefail
sudo=""
if [ "$(id -u)" -ne 0 ]; then sudo=sudo; fi
$sudo apt-get update -q
$sudo env DEBIAN_FRONTEND=noninteractive apt-get install -qy --no-install-recommends \
  nasm clang gdb valgrind strace time wine64 mingw-w64-x86-64-dev gcc-mingw-w64-x86-64
cd "$(dirname "$0")/.."
npm ci --ignore-scripts
