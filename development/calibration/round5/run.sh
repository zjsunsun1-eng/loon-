#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
weibo=$(realpath "$1")
live=$(realpath "$2")
hupu=$(realpath "$3")
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
printf 'Node '; node --version
echo 'Original fault (expected failure)'
if node verify.cjs ./faulty.cjs >"$tmp/fault" 2>&1; then cat "$tmp/fault"; exit 1; fi
grep -E '^ℹ (tests|pass|fail)' "$tmp/fault"
grep -E '^✖ [^f]' "$tmp/fault" | sort -u
echo 'Candidate'
node verify.cjs ./candidate.cjs >"$tmp/candidate" 2>&1 || { cat "$tmp/candidate"; exit 1; }
grep -E '^[✔]|^ℹ (tests|pass|fail)' "$tmp/candidate"
echo 'Historical rounds (round4 runner also checks rounds1/2)'
bash ../round4/run.sh "$weibo" "$live" "$hupu"
