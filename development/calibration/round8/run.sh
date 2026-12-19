#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
pins=$(realpath "$1")
node --version
echo 'Round 8 entry and fixed replay'
node verify.cjs "$pins"
echo 'Read-only workflow summaries (no body or raw request printed)'
node workflow.cjs "$pins" fixtures.json | jq -r '.[]|[.index,(.id//"-"),.conclusion,.next]|@tsv'
echo 'Previous reviewed exercises'
bash ../round7/remediation/run.sh "$pins"
