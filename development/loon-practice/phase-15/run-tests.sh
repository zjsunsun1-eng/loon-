#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
node --test phase-13/base/*.test.cjs phase-13/config/*.test.cjs phase-13/data/*.test.cjs phase-13/replay/*.test.cjs phase-14/*.test.cjs phase-15/gates.test.cjs
python3 -B -m unittest discover -s phase-13/codec -p 'test_*.py'
python3 -B phase-15/inventory.py --self-test
node phase-15/resilience.cjs
python3 -B phase-15/codec-bench.py --samples 100 --stress 100
