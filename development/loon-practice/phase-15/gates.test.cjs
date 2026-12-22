'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {pattern,exact,compare,worker}=require('./stress-bench.cjs');
const {runLocal,MAX_BODY}=require('../phase-13/base/exchange.cjs');
const standin='https://display.example/feed';
const ex={url:standin,method:'GET',phase:'response',writer:'sole-verified',status:200,mediaType:'application/json',body:'{"items":[]}'};
const opts={enabled:true,method:'GET',acceptRoute:u=>u===standin};

test('regex and literal strategies agree also on adversarial-looking near misses',()=>{
 for(const [u,expected] of [[standin,true],[standin+'?x=1',true],[standin+'?',true],
   [standin+'/other',false],['https://displayXexample/feed',false],['https://display.example.invalid/feed',false],
   [standin+'?'+('a'.repeat(33)),false],[standin+'#fragment',false],[standin+'?%00',false]]){
  assert.equal(exact(u),expected);assert.equal(pattern.test(u),expected);
 }
});
test('fixture loop covers edits, negative exits, duplicate keys and exact lexemes',()=>{
 const w=worker('warm','exact',22); assert.equal(w.failures,0);assert.equal(w.attempts,22);
 assert.equal(w.cases['literal-preservation'].samples,2);
 assert.equal(w.cases['duplicate-key'].samples,2);
});
test('early guard does not enter transformer on disabled, route miss or over budget',()=>{
 let calls=0;const run=(x,p)=>runLocal(x,p,()=>{calls++;throw Error('sentinel');});
 for(const [x,p] of [[ex,{...opts,enabled:false}],[{...ex,url:standin+'/extra'},opts],
   [{...ex,contentEncoding:'unknown'},opts],[{...ex,body:'文'.repeat(MAX_BODY/2)},opts]]){
  const r=run(x,p);assert.equal(r.changed,false);assert.equal(r.body,x.body);
 }
 assert.equal(calls,0);assert.equal(run(ex,opts).body,ex.body);assert.equal(calls,1);
});
test('rejected output or thrown may not leak half-edits; next response still works',()=>{
 assert.equal(runLocal(ex,opts,()=>({body:'{"half"'})).body,ex.body);
 assert.equal(runLocal(ex,opts,()=>{throw Error('fixture');}).body,ex.body);
 assert.equal(runLocal(ex,opts,()=>({body:'{"items":[1]}'})).body,'{"items":[1]}');
});

const make=()=>{
 const phases=['cold','warm','route80','soak'];
 return {schema:'loon-p15-node-stress-v1',environment:{node:'fixture'},config:Object.fromEntries(phases.map(k=>[k,500])),
 variants:{exact:Object.fromEntries(phases.map(k=>[k,{attempts:500,failures:0,latency:{p95ms:2,p99ms:5},
   processMaxRssKiB:10000,sampledHeapMaxBytes:10000,routeCount:k==='route80'?80:null,inputBytes:{rare:100},
   cases:{rare:{samples:100,p95ms:2,p99ms:5}}}]))}};
};
test('unchanged report passes, one rare scenario regression fails even if aggregate did not move',()=>{
 const a=make(),b=structuredClone(a);assert.equal(compare(a,b).ok,true);
 b.variants.exact.soak.cases.rare.p95ms=10;
 const r=compare(a,b);assert.equal(r.ok,false);assert.ok(r.regressions.some(x=>x.scenario==='rare'));
});
test('comparison rejects sample-mix drift, altered budgets, invalid metrics and bad baseline',()=>{
 const a=make();
 let b=structuredClone(a);b.variants.exact.warm.inputBytes.rare++;
 assert.throws(()=>compare(a,b),/scenario mix/);
 b=structuredClone(a);b.variants.exact.warm.cases.rare.samples--;
 assert.throws(()=>compare(a,b),/scenario mix/);
 b=structuredClone(a);b.variants.exact.route80.routeCount--;
 assert.throws(()=>compare(a,b),/scenario mix/);
 b=structuredClone(a);b.variants.exact.soak.latency.p99ms=NaN;
 assert.throws(()=>compare(a,b),/metric/);
 b=structuredClone(a);b.variants.exact.cold.failures++;
 assert.throws(()=>compare(b,a),/baseline/);
});
test('isolated memo model scopes to version and route; reset cannot preserve old generation',()=>{
 let entry=null, compiles=0;
 const lookup=(version,path,load)=>{
   if(entry?.version===version&&entry?.path===path)return entry.fn;
   const fn=load();compiles++;entry={version,path,fn};return fn;
 };
 const V1=()=>1,V2=()=>2,R=()=>3;
 assert.equal(lookup(1,'feed',()=>V1),V1);
 assert.equal(lookup(1,'feed',()=>{throw Error('cache did not work');}),V1);
 assert.equal(lookup(2,'feed',()=>V2),V2);
 assert.equal(lookup(2,'detail',()=>R),R);
 entry=null;
 assert.equal(lookup(2,'detail',()=>R),R);assert.equal(compiles,4);
});
