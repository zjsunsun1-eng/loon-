#!/bin/sh
# known P26–29 representative cross-component regressions, not new blind samples
set -eu
cd "$(dirname "$0")/.."
node -e 'const r=require("./phase-29/community-content.fixture.js"); console.log("P29 known content", Array.isArray(r)?r.length:r)'
node phase-29/community-proof.test.cjs
node --test phase-29/release-coordinator.test.cjs
node --test phase-29/community-gateway.test.cjs
node --test phase-29/integrated-release.test.cjs
node --test phase-28/resource-budget.test.cjs
node phase-26/system-jq.test.cjs
node phase-26/system-lab.test.cjs
node --test phase-27/wire-envelope.test.cjs
node phase-27/transaction-validator.test.cjs
