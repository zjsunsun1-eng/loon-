'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const mod=require(resolve(process.argv[2]));
const api=mod.ReleaseEvidence??mod;
const REPORT=[];
const S=['source','remote','download','load','function'];
const d=i=>String(i).repeat(64),cv=i=>String(i).repeat(40);
const A=(id,i=1,deps=[])=>({id,version:'1.2.'+i,channel:'stable',digest:d(i),commit:cv(i),dependsOn:deps});
const ref=a=>({id:a.id,version:a.version,channel:a.channel});
const mf=(...assets)=>({channel:'stable',assets});
function observation(a,stage,over={}){
 const {id,version,channel,digest,commit}=a;
 const r={id,stage,version,channel,digest,commit};
 if(stage==='load'||stage==='function')r.run='run-1';
 if(stage==='function')r.passed=true;
 return {...r,...over};
}
const all=(a)=>S.map(s=>observation(a,s));
const claims=(rep,id)=>rep.assets.find(a=>a.id===id);
const fail=(out)=>{assert.equal(out.ok,false);assert.deepEqual(Object.keys(out).sort(),['code','ok']);};
function good(out){assert.equal(out.ok,true,out.code);return out;}
function test(name,f){try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
test('out-of-order manifest produces dependency-valid order and same-run complete evidence',()=>{
 const base=A('base'), mid=A('middle',2,[ref(base)]),leaf=A('leaf',3,[ref(mid)]);
 const events=[...all(leaf),...all(base),...all(mid)].reverse();
 const out=good(api.inspect(mf(leaf,mid,base),events));
 assert.deepEqual(out.order,['base','middle','leaf']);assert.equal(out.allLinked,true);
 for(const b of [base,mid,leaf]){
  const state=claims(out,b.id);
  assert.deepEqual(state.stages,Object.fromEntries(S.map(s=>[s,'matched'])));
  assert.equal(state.runLinked,true);assert.equal(state.linked,true);
 }
});
test('partial dependency evidence cannot promote downstream proof; evidence stages still independently recorded',()=>{
 const base=A('base'), consumer=A('consumer',2,[ref(base)]);
 const events=[observation(base,'source'),observation(base,'download'),...all(consumer)];
 const out=good(api.inspect(mf(consumer,base),events));
 assert.equal(out.allLinked,false);
 const b=claims(out,'base'),c=claims(out,'consumer');
 assert.deepEqual(b.stages,{source:'matched',remote:'missing',download:'matched',load:'missing',function:'missing'});
 assert.equal(b.runLinked,false);assert.equal(b.linked,false);
 assert.equal(c.stages.function,'matched');assert.equal(c.runLinked,true);assert.equal(c.linked,false);
});
test('wrong candidate version/channel/commit/digest never becomes observed matching proof',()=>{
 const a=A('asset');
 for(const [stage,delta] of [
  ['source',{digest:d(8)}],
  ['download',{commit:cv(9)}],
  ['remote',{channel:'candidate'}],
  ['load',{version:'1.2.8'}],
 ]){
  const rest=all(a).filter(e=>e.stage!==stage);
  const out=good(api.inspect(mf(a),[...rest,observation(a,stage,delta)]));
  assert.equal(claims(out,a.id).stages[stage],'mismatch');
  assert.equal(claims(out,a.id).linked,false);assert.equal(out.allLinked,false);
 }
});
test('identical corroboration permitted, mixed evidence versions/conflicting runs or result cannot promote',()=>{
 const a=A('asset');
 const even=good(api.inspect(mf(a),[...all(a),...all(a)]));
 assert.equal(even.allLinked,true);
 for(const [s,extra] of [
  ['download',observation(a,'download',{digest:d(9)})],
  ['function',observation(a,'function',{passed:false})],
  ['load',observation(a,'load',{run:'run-2'})],
  ['function',observation(a,'function',{run:'run-2'})],
 ]){
  const out=good(api.inspect(mf(a),[...all(a),extra]));
  assert.equal(claims(out,a.id).stages[s],'conflict');assert.equal(out.allLinked,false);
 }
});
test('load and function cannot lend proof across two individually matching runs; explicit fail remains failed',()=>{
 const a=A('asset');
 const observed=all(a).filter(r=>r.stage!=='function');
 const fake=good(api.inspect(mf(a),[...observed,observation(a,'function',{run:'run-2'})]));
 const b=claims(fake,a.id);assert.equal(b.stages.load,'matched');assert.equal(b.stages.function,'matched');
 assert.equal(b.runLinked,false);assert.equal(b.linked,false);
 const bad=good(api.inspect(mf(a),[...observed,observation(a,'function',{passed:false})]));
 assert.equal(claims(bad,a.id).stages.function,'failed');assert.equal(bad.allLinked,false);
});
test('cycles, duplicates and exact dependency tuple mismatch fail without partial graph',()=>{
 const a=A('one');
 for(const b of [
  A('two',2,[{id:'missing',version:'1.2.1',channel:'stable'}]),
  A('two',2,[{id:'one',version:'1.2.8',channel:'stable'}]),
  A('two',2,[{id:'one',version:'1.2.1',channel:'candidate'}]),
  A('two',2,[ref(a),ref(a)]),
  A('two',2,[{id:'two',version:'1.2.2',channel:'stable'}]),
  A('one',2),
 ])fail(api.inspect(mf(a,b),[]));
 const linkedOne=A('one',1,[{id:'two',version:'1.2.2',channel:'stable'}]);
 fail(api.inspect(mf(linkedOne,A('two',2,[ref(linkedOne)])),[]));
});
test('bad event shapes, unknown assets and tight resource budgets reject atomically',()=>{
 const a=A('base'), b=A('next',2,[ref(a)]);
 const secret='PRIVATE_HEADER_OR_NATIVE_TRANSCRIPT';
 const extra=api.inspect(mf(a),[observation(a,'source',{private:secret})]);
 fail(extra);assert(!JSON.stringify(extra).includes(secret));
 fail(api.inspect(mf(a),[observation(b,'source')]));
 fail(api.inspect(mf(a),[observation(a,'load',{run:undefined})]));
 fail(api.inspect(mf(a),[observation(a,'function',{passed:'true'})]));
 fail(api.inspect(mf(a,b),full(a,b),{maxAssets:1}));
 fail(api.inspect(mf(a,b),full(a,b),{maxDeps:0}));
 fail(api.inspect(mf(a,b),full(a,b),{maxObservations:9}));
 assert.equal(good(api.inspect(mf(a,b),full(a,b),{maxAssets:2,maxDeps:1,maxObservations:10})).allLinked,true);
});
function full(a,b){return [...all(a),...all(b)];}
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
