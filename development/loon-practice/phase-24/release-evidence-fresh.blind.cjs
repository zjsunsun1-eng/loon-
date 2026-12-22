'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const m=require(resolve(process.argv[2]));
const api=m.ReleaseEvidence??m;
const REPORT=[];
const lanes=['experimental','stable','candidate'];
const stages=['source','remote','download','load','function'];
const a=(id,channel,dependsOn=[])=>({id,version:'4.19.2-test',channel,digest:'fixture-blob.23',commit:'fixture-ref.2',dependsOn});
const ref=b=>({id:b.id,version:b.version,channel:b.channel});
const mf=(channel,...assets)=>({channel,assets});
const e=(b,stage,over={})=>({id:b.id,stage,version:b.version,channel:b.channel,digest:b.digest,commit:b.commit,...(stage==='load'||stage==='function'?{run:'lab-session-3'}:{}),...(stage==='function'?{passed:true}:{}),...over});
const all=b=>stages.map(s=>e(b,s));
const take=(result,id)=>{assert.equal(result.ok,true,result.code);return result.assets.find(x=>x.id===id);};
function test(name,f){try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
function closed(r){assert.equal(r.ok,false);assert.deepEqual(Object.keys(r).sort(),['code','ok']);}
test('same synthetic lineage independently valid in each lane; no cross-channel stage promotion',()=>{
 for(const ch of lanes){
  const v=a('common-id',ch), full=api.inspect(mf(ch,v),all(v));
  assert.equal(take(full,v.id).linked,true);assert.equal(full.allLinked,true);
  for(const other of lanes.filter(x=>x!==ch)){
   const events=[...all(v).filter(x=>x.stage!=='download'),e(v,'download',{channel:other})];
   const mixed=api.inspect(mf(ch,v),events);
   const s=take(mixed,v.id);
   assert.equal(s.stages.download,'mismatch');assert.equal(s.stages.function,'matched');assert.equal(s.linked,false);
  }
 }
});
test('experimental versus both established lanes conflict even with identical version/digest/run/match',()=>{
 const v=a('trial','experimental'), events=all(v);
 for(const stage of ['download','load','function']){
  const expected=api.inspect(mf(v.channel,v),[...events,e(v,stage,{channel:'stable'}),e(v,stage,{channel:'candidate'})]);
  const s=take(expected,v.id);
  assert.equal(s.stages[stage],'conflict');assert.equal(s.linked,false);assert.equal(expected.allLinked,false);
  if(stage==='load'||stage==='function')assert.equal(s.runLinked,false);
 }
});
test('partially evidenced experimental parent blocks leaf; wrong-lane proof and mismatched run never complete chain',()=>{
 const base=a('base','experimental'), plugin=a('plugin','experimental',[ref(base)]);
 const onlyBase=all(base).filter(x=>x.stage!=='function');
 const no=api.inspect(mf(base.channel,plugin,base),[...all(plugin),...onlyBase,e(base,'function',{channel:'candidate'})]);
 assert.deepEqual(no.order,['base','plugin']);
 assert.equal(take(no,'base').stages.function,'mismatch');
 const leaf=take(no,'plugin');assert.equal(leaf.runLinked,true);assert.equal(leaf.linked,false);
 const mismatchedRun=api.inspect(mf(base.channel,plugin,base),[...all(plugin),...onlyBase,e(base,'function',{run:'different-run'})]);
 assert.equal(take(mismatchedRun,'base').runLinked,false);assert.equal(take(mismatchedRun,'plugin').linked,false);
});
test('graph rejects mixed-lane manifest member/dependency and unknown lane vocabulary',()=>{
 for(const ch of lanes)for(const other of lanes.filter(x=>x!==ch)){
  const base=a('base',ch), wrong=a('plugin',other,[ref(base)]);
  closed(api.inspect(mf(ch,base,wrong),[]));
  const badref=a('plugin',ch,[{...ref(base),channel:other}]);closed(api.inspect(mf(ch,base,badref),[]));
 }
 const invalid=a('bad','nightly-sandbox');closed(api.inspect(mf(invalid.channel,invalid),[]));
 const stable=a('valid','stable');
 closed(api.inspect(mf(stable.channel,stable),[e(stable,'source',{channel:'EXPERIMENTAL'})]));
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
