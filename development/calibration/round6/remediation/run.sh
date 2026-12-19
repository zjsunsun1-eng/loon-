#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
wb=$(realpath "$1"); zb=$(realpath "$2"); hp=$(realpath "$3")
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
summary(){ grep -E '^ℹ (tests|pass|fail)' "$1";}
printf 'Node '; node --version
echo 'Original answer (must fail review reproductions)'
if node verify.cjs ../candidate.js ../round6.plugin >"$tmp/old" 2>&1; then cat "$tmp/old"; exit 1; fi
grep -q '^✖ reviewer case 1' "$tmp/old"; grep -q '^✖ reviewer case 2' "$tmp/old"
summary "$tmp/old"; grep '^✖ reviewer case' "$tmp/old" | sort -u
echo 'Remediation'
node verify.cjs ./candidate.js ../round6.plugin >"$tmp/new" 2>&1 || { cat "$tmp/new"; exit 1; }
summary "$tmp/new"
for defect in feed null unknown; do
 node - "$defect" "$tmp/mut.js" <<'JS'
const fs=require('node:fs');
let s=fs.readFileSync('candidate.js','utf8');
const ch={
 feed:["(scope==='/api/v4/feed'||e.compact===false)","(e.compact===false)"],
 null:["if(!e||typeof e!=='object'||Array.isArray(e))","if(false)"],
 unknown:["else if(!knownSwitches)","else if(false)"],
}[process.argv[2]];
if(!s.includes(ch[0]))throw Error('missing test mutation');
fs.writeFileSync(process.argv[3],s.replace(...ch));
JS
 if node verify.cjs "$tmp/mut.js" ../round6.plugin >"$tmp/mut" 2>&1; then cat "$tmp/mut"; exit 1; fi
 case "$defect" in feed) want='reviewer case 1';; null) want='reviewer case 2';; unknown) want='unknown switch snapshots';; esac
 grep -q "^✖ $want" "$tmp/mut"
 echo "Mutation $defect (expected failure)"; summary "$tmp/mut"
done
echo 'Original Round 6 tests, against patched candidate'
node ../verify.cjs ./candidate.js >"$tmp/reg6" 2>&1 || { cat "$tmp/reg6"; exit 1; }
summary "$tmp/reg6"
echo 'Historical tests (including original Round 6 record for comparison)'
bash ../run.sh "$wb" "$zb" "$hp" >"$tmp/history" 2>&1 || { cat "$tmp/history"; exit 1; }
grep -E '^(Historical regressions|Historical rounds|Round [124] regressions|Candidate|ℹ (tests|pass|fail))' "$tmp/history"
