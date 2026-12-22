'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {parse,match,compare}=require(resolve(process.argv[2]));
const REPORT=[];
const exact=h=>'DOMAIN,'+h+',DIRECT', suffix=h=>'DOMAIN-SUFFIX,'+h+',DIRECT';
const ok=h=>{const p=parse(exact(h));assert.equal(p.status,'supported',h);return p;};
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
test('numeric sublabels and letter-containing final labels accepted without admitting address-like suffixes',()=>{
 for(const name of ['123.apps.test','8.7.lab.42x','098.00.lab.test']){
  assert.equal(match(ok(name),name),true);
  assert.equal(match(parse(suffix(name)),'more.'+name),true);
 }
 for(const name of ['0.1','127.1','127.0.0.1','255.255.255.255','lab.test.123','x.007','127.0.0.1.']){
  assert.equal(parse(exact(name)).status,'unknown',name);
  assert.equal(parse(suffix(name)).status,'unknown',name);
  assert.equal(match(ok('lab.test'),name),null,name);
  assert.equal(compare(suffix(name),exact(name)).status,'unknown',name);
 }
});
test('longest canonical domain cannot synthesize an overlong subdomain witness',()=>{
 const h=[63,63,63,61].map(n=>'a'.repeat(n)).join('.');
 assert.equal(h.length,253);const p=ok(h);
 assert.equal(match(p,h),true);
 assert.equal(match(parse(suffix(h)),'x.'+h),null);
 assert.equal(compare(exact(h),suffix(h)).status,'unknown');
 const almost=h.slice(2);
 assert.equal(almost.length,251);
 const r=compare(exact(almost),suffix(almost));
 assert.equal(r.status,'different');const w=typeof r.witness==='string'?r.witness:r.witness.domain;
 assert.equal(w.length,253);
 assert.equal(match(ok(almost),w),false);assert.equal(match(parse(suffix(almost)),w),true);
});
test('domain literal equivalence cannot be inferred between unknown scope variants',()=>{
 const tab='app.lab.test\t';
 assert.equal(compare(suffix(tab),suffix('app.lab.test')).status,'proved-equivalent');
 assert.equal(match(parse(suffix('lab.test')),tab),null);
 for(const h of ['app.lab.test.','.app.lab.test','app.lab.test\0','APP.lab.test']){
  assert.equal(compare(suffix(h),suffix(h)).status,'unknown');
  assert.equal(match(parse(suffix('lab.test')),h),null);
 }
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
