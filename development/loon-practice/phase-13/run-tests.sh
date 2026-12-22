#!/bin/sh
set -eu
cd "$(dirname "$0")"
node --test data/*.test.cjs config/*.test.cjs base/*.test.cjs replay/*.test.cjs
python3 -B -m unittest discover -s codec -p 'test*.py' -v
if [ "$#" -gt 0 ]; then node replay/run.cjs "$@"; fi
