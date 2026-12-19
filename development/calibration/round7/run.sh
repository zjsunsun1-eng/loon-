#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
pins=$(realpath "$1")
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
printf 'Node '; node --version
cp pins.json "$tmp/"
echo 'Round 7 verified pinned-source cases'
node verify.cjs ./audit.cjs "$pins" >"$tmp/tests" 2>&1 || { cat "$tmp/tests"; exit 1; }
cat "$tmp/tests"
node -e 'for(const [id,v] of Object.entries(require("./audit.cjs").inventory(process.argv[1]))) console.log(id, "rules", v.rules.length, "unsupported", v.issues.length)' "$pins"
echo 'Per-exchange summaries (full row evidence via audit.cjs CLI)'
node audit.cjs "$pins" fixtures.json | jq -r '.[] | [.id,.conclusion,.next]|@tsv'
for defect in provenance header version; do
 node - "$defect" "$tmp/audit.cjs" <<'JS'
const fs=require('node:fs');
let s=fs.readFileSync('audit.cjs','utf8');
const mutations={
 provenance:["&&c.logs.exchangeId===c.id?c.logs:null","?c.logs:null"],
 header:["const body=potential('response-rewrite-body')","const body=[...potential('response-rewrite-body'),...potential('response-rewrite-header')]"],
 version:["opts?.enabled!==true||opts?.blob!==version.blob","opts?.enabled!==true"],
};
const [a,b]=mutations[process.argv[2]];
if(!s.includes(a))throw Error('missing mutation site');
fs.writeFileSync(process.argv[3],s.replace(a,b));
JS
 if node verify.cjs "$tmp/audit.cjs" "$pins" >"$tmp/mutation" 2>&1; then cat "$tmp/mutation"; exit 1; fi
 case "$defect" in provenance) prefix='other exchange';; header) prefix='unknown feature';; version) prefix='unknown version';; esac
 grep -q "^✖ $prefix" "$tmp/mutation"
 echo "Mutation $defect (expected failure)"; grep -E '^ℹ (tests|pass|fail)' "$tmp/mutation"
done
echo 'Historical regressions'
bash ../round6/remediation/run.sh "$pins/weibo-v3.plugin" "$pins/zhibo8.plugin" "$pins/hupu.plugin"
