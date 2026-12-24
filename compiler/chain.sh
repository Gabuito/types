#!/usr/bin/env bash
# Builds the versions of the compiler in chain.txt, one with the other, starting from the seed, and
# compares each one with the SHA-256 registered there. Prints the path of the last.
# Usage: compiler/chain.sh [--again], to not use what an earlier run left in build/chain.
set -euo pipefail
cd "$(dirname "$0")/.."
chain="$PWD/build/chain"
[ "${1:-}" = --again ] && rm -rf "$chain"
mkdir -p "$chain"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

previous=
while read -r commit wanted; do
  case "$commit" in '' | '#'*) continue ;; esac
  binary="$chain/$commit"
  if ! echo "$wanted  $binary" | sha256sum --check --status 2>/dev/null; then
    if ! git cat-file -e "$commit^{commit}" 2>/dev/null; then
      echo "commit $commit is not in this copy of the repository: git fetch --unshallow" >&2
      exit 1
    fi
    mkdir "$work/$commit"
    git archive "$commit" compiler version.json | tar -x -C "$work/$commit"
    TYPES_PREVIOUS="$previous" bash "$work/$commit/compiler/build.sh" >&2
    built="$work/$commit/build/linux-x64/types"
    if ! echo "$wanted  $built" | sha256sum --check --status; then
      echo "commit $commit built $(sha256sum <"$built" | cut -d' ' -f1), and chain.txt has $wanted" >&2
      exit 1
    fi
    cp "$built" "$binary"
  fi
  previous="$binary"
done <compiler/chain.txt
echo "$previous"
