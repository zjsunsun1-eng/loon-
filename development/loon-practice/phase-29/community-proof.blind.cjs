'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {verify}=require(resolve(process.argv[2]));
const m=require(resolve(process.argv[3]));
const C=m.CommunityArchive??m;
const M=require(resolve(process.argv[4]));
const REPORT=[];
const t=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
function good(src,cfg){const r=C.edit(src,cfg);assert(r.changed,r.reason);assert.equal(verify(src,r,cfg),true);return r;}
function bad(src,r,cfg,changed){assert.notEqual(changed,r.body);assert.equal(verify(src,{...r,body:changed},cfg),false);}
t('v1 approved candidate must not normalize untouched separator between consecutive survivors',()=>{
 const paid=M.positive[0];
 const gap='{"n":1},\t  {"n":2}';
 const src=' \n {"events":['+gap+',\n '+paid+',  {"n":3}],"archives":[null],"outside":4.00} ';
 const c={version:1,events:true,archives:false},r=good(src,c);
 assert(r.body.includes(gap));
 const tampered=r.body.replace(gap,'{"n":1}, {"n":2}');
 assert.deepEqual(JSON.parse(tampered),JSON.parse(r.body));
 bad(src,r,c,tampered);
});
t('v1 whole-body independent proof rejects byte-only untouched mutations, numeric normalization and count mismatch',()=>{
 const f=M.build(1,3),c={version:1,events:true,archives:false},r=good(f.source,c);
 bad(f.source,r,c,r.body.replace('"scale":9.50e+177','"scale":9.5e+177'));
 bad(f.source,r,c,r.body.replace('"untouched":{"tags":','"untouched": {"tags":'));
 assert.equal(verify(f.source,{...r,removed:r.removed+1},c),false);
});
t('v2 proof rejects preserved-line delimiter and control-only formatting changes after genuine removal',()=>{
 const f=M.build(2,1),c={version:2,events:true,archives:true},r=good(f.source,c);
 assert(r.body.startsWith('\r\n'));
 const badDelimiter='\n'+r.body.slice(2);
 bad(f.source,r,c,badDelimiter);
 bad(f.source,r,c,r.body.replace('"epoch":1.000e+4','"epoch":1e4'));
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
