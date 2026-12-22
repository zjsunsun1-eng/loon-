'use strict';
// Synthetic multi-interface wiring only: app-owned reserved host. Neither rule is executed by this static test.
const a=require('node:assert/strict'), test=require('node:test'), {parseConfig}=require('../phase-14/parser.cjs'), {analyze}=require('../phase-14/model.cjs');
const path=s=>'/^https:\\/\\/display\\.example\\/lab\\/'+s+'$/';
const rw=s=>'[Rewrite]\nresponse if $'+'{url} ~= '+path(s)+' then response.json.jq(".")';
const sc=s=>'[Script]\nresponse if $'+'{url} ~= '+path(s)+' then script("offline-fixture.js") with requires_body=true';
function plan(scPath){
 const c=parseConfig(rw('notice')+'\n'+sc(scPath),{name:'mixed'});
 a.equal(c.rows.length,2);a.equal(c.unknown.length,0);return analyze([{...c,id:'mixed'}]);
}
test('mixed design separates rewrite-only notice and script-only list interfaces',()=>{
 a.equal(plan('feed').counts.disjoint,1);a.equal(plan('feed').findings.length,0);
});
test('reusing both body writers on one notice interface triggers gate',()=>{
 a.ok(plan('notice').findings.some(x=>x.code==='body-writer-suppresses-script'&&x.severity==='high-static'));
});
