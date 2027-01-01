#!/bin/sh
# Downloads llhttp 9.5.0, in the form in which Node 26.15.1 distributes it, and checks the checksums. MIT licence,
# in vendor/LICENSE. It is only used to compare, and nothing of it goes into Types.
set -eu
cd "$(dirname "$0")"
mkdir -p vendor/src vendor/include
for file in src/api.c src/http.c src/llhttp.c include/llhttp.h LICENSE; do
  [ -f "vendor/$file" ] || curl -sSf -o "vendor/$file" "https://raw.githubusercontent.com/nodejs/node/v26.15.1/deps/llhttp/$file"
done
cd vendor
sha256sum --check --quiet <<SUMS
5991f488c37fd8ac14a6601ec66cf314894c3ab17136bf1b4a334fd56ad8996c  src/api.c
a1f2b23168f8e9b5bfa464c89027d3ca259fc649ae3d7e72bfff997d1aeb5d72  src/http.c
a40d8546ea80981acab811bade686fbeaf2d595ffce158de81f965ddd189f36b  src/llhttp.c
47ecc66bbd19aa6a50c16d4e3a1b3ece50a687a4bbc08defd719056a5e5f6d1a  include/llhttp.h
SUMS
