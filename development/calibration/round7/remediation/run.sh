#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
pins=$(realpath "$1")
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/remediation"; cp ../pins.json "$tmp/"
summary(){ grep -E '^ℹ (tests|pass|fail)' "$1";}
node --version
echo 'Reviewer reproductions (old answer)'
if node verify.cjs ../audit.cjs "$pins" >"$tmp/old" 2>&1; then exit 1; fi
for prefix in 'unknown profile' 'omitted profiles' 'absent or blank'; do grep -q "^✖ reviewer $prefix" "$tmp/old"; done
summary "$tmp/old"; grep '^✖ reviewer' "$tmp/old" | sort -u
echo 'Remediated'
node verify.cjs ./audit.cjs "$pins" >"$tmp/new" 2>&1 || { cat "$tmp/new"; exit 1; }
summary "$tmp/new"
for defect in id coverage disabled; do
 node - "$defect" "$tmp/remediation/audit.cjs" <<'JS'
const fs=require('node:fs');
let s=fs.readFileSync('audit.cjs','utf8');
const m={
 id:["const exchangeValid=typeof c.id==='string'&&c.id.trim().length>0;","const exchangeValid=true;"],
 coverage:["else if(['missing','partial'].includes(coverage.state))","else if(false)"],
 disabled:[" if(opts?.enabled===false)return 'inactive';\n if(!rule.clauses)return 'unknown';"," if(!rule.clauses)return 'unknown';\n if(opts?.enabled===false)return 'inactive';"]
}[process.argv[2]];
if(!s.includes(m[0]))throw Error('missing mutation site');
fs.writeFileSync(process.argv[3],s.replace(...m));
JS
 if node verify.cjs "$tmp/remediation/audit.cjs" "$pins" >"$tmp/mut" 2>&1; then cat "$tmp/mut"; exit 1; fi
 case "$defect" in id) expect='reviewer absent or blank';; coverage) expect='reviewer unknown profile';; disabled) expect='explicitly disabled';; esac
 grep -q "^✖ $expect" "$tmp/mut"
 echo "Mutation $defect (expected failure)"; summary "$tmp/mut"
done
echo 'Round 7 previous cases on remediated audit'
node ../verify.cjs ./audit.cjs "$pins" >"$tmp/prev7" 2>&1 || { cat "$tmp/prev7"; exit 1; }
summary "$tmp/prev7"
echo 'Historical runs'
bash ../run.sh "$pins" >"$tmp/history" 2>&1 || { cat "$tmp/history"; exit 1; }
grep -E '^(Round [12467]|Remediation|Candidate|Mutation |ℹ (tests|pass|fail))' "$tmp/history"
