#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
w=$(realpath "$1"); l=$(realpath "$2"); h=$(realpath "$3")
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
node --version
echo 'Faulty baseline (expected failures)'
if node verify.cjs ./faulty.cjs >"$tmp/fault" 2>&1; then cat "$tmp/fault"; exit 1; fi
grep -E '^ℹ (tests|pass|fail)|^✖ (full|nonempty|detail|strict|lossless|duplicate|multiple|local|large)' "$tmp/fault" | sort -u
echo 'Candidate'
node verify.cjs ./candidate.js >"$tmp/candidate" 2>&1 || { cat "$tmp/candidate"; exit 1; }
grep -E '^ℹ (tests|pass|fail)|^✔|^Performance' "$tmp/candidate"
echo 'Per-exchange synthetic diagnoses'
node replay.cjs
echo 'Historical regressions'
bash ../round5/run.sh "$w" "$l" "$h"
