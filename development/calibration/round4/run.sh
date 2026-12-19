#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
weibo=$(realpath "$1")
live=$(realpath "$2")
hupu=$(realpath "$3")
test "$(git hash-object "$weibo")" = 3aa3074d55ea5f5e856ad5515d67df7c80ed1603
test "$(git hash-object "$live")" = 3210cf9ccad73b2259338110b17e22603d41d875
test "$(git hash-object "$hupu")" = 206da5fa087ff3ba83e04984749bada50984bb6e
printf 'Runtime: '; node --version; jq --version
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/round4"
cp ../loon-diagnostics.cjs "$tmp/"
cp candidate.cjs faulty.cjs verify.cjs fixtures.json "$tmp/round4/"
summary() { grep -E '^ℹ (tests|pass|fail)' "$1"; }
echo 'Baseline (must fail)'
if node verify.cjs ./faulty.cjs "$weibo" >"$tmp/baseline" 2>&1; then cat "$tmp/baseline"; exit 1; fi
for k in W1 W2 W3 W4; do grep -q "^✖ $k " "$tmp/baseline"; done
summary "$tmp/baseline"; grep -E '^✖ W' "$tmp/baseline" | sort -u
echo 'Candidate (must pass)'
node verify.cjs ./candidate.cjs "$weibo" >"$tmp/candidate" 2>&1 || { cat "$tmp/candidate"; exit 1; }
summary "$tmp/candidate"
for pattern in W1 W2 W3 W3-id W4; do
 python3 - "$pattern" "$tmp/round4/mut.cjs" <<'PY'
import pathlib, sys
s=pathlib.Path('candidate.cjs').read_text()
changes={
 'W1':('s.ad===true?originalFilter(x,plugin):x.body','s.ad===true&&s.trend!==true?originalFilter(x,plugin):x.body'),
 'W2':("['rebuild','remove']","['remove','rebuild']"),
 'W3':('jq(e.body,DRIFT)','jq(e.body,DRIFT.replace(\' and .data.slot=="simulated-ad"\',\'\'))'),
 'W3-id':('jq(e.body,DRIFT)','jq(JSON.stringify(JSON.parse(e.body)),DRIFT)'),
 'W4':("conclusion:'script-version-unverified',next:'verify-device-script-version'","conclusion:'script-cache-caused-ad',next:'publish-replacement'"),
}
a,b=changes[sys.argv[1]]
assert a in s
pathlib.Path(sys.argv[2]).write_text(s.replace(a,b,1))
PY
 printf 'Mutation %s (must fail)\n' "$pattern"
 if node "$tmp/round4/verify.cjs" "$tmp/round4/mut.cjs" "$weibo" >"$tmp/mutation" 2>&1; then cat "$tmp/mutation"; exit 1; fi
 grep -q "^✖ ${pattern%-id} " "$tmp/mutation"
 summary "$tmp/mutation"
done
echo 'Round 1 regressions'
node ../loon-diagnostics.test.cjs "$weibo" "$live" "$hupu" >"$tmp/round1" 2>&1 || { cat "$tmp/round1"; exit 1; }
summary "$tmp/round1"
echo 'Round 2 regressions'
node ../round2/verify.cjs "$weibo" >"$tmp/round2" 2>&1 || { cat "$tmp/round2"; exit 1; }
summary "$tmp/round2"
