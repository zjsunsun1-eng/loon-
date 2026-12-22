'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {parseConfig}=require('../phase-14/parser.cjs');
const {analyze}=require('../phase-14/model.cjs');
const url=/^https:\/\/display\.example\/lab\/feed$/.toString();
const neighboring=/^https:\/\/display\.example\/lab\/detail$/.toString();
const st=path=>'[Script]\nresponse if $'+'{url} ~= '+path+' then script("offline-placeholder.js") with tag="Model only", requires_body=true';
const rw=path=>'[Rewrite]\nresponse if $'+'{url} ~= '+path+' then response.json.jq(".")';
const cfg=(id,raw)=>({...parseConfig(raw,{name:id}),id});
test('single-writer plan has no same-stage collision in the declared scope',()=>{
 const c=cfg('candidate',st(url));assert.equal(c.unknown.length,0);assert.equal(c.rows.length,1);
 assert.equal(analyze([c]).findings.length,0);
});
test('attempted native and script response writers on same route is a static conflict',()=>{
 const c=cfg('candidate',st(url)), d=cfg('experiment',rw(url));
 assert.equal(d.unknown.length,0);assert.equal(d.rows.length,1);
 const rs=analyze([c,d],{order:['experiment','candidate']});
 assert.ok(rs.findings.some(x=>x.code==='body-writer-suppresses-script'&&x.severity==='high-static'));
});
test('neighboring exact paths are not considered overlapping',()=>{
 const x=analyze([cfg('candidate',st(url)),cfg('neighbor',rw(neighboring))]);
 assert.equal(x.counts.disjoint,1);assert.equal(x.findings.length,0);
});
