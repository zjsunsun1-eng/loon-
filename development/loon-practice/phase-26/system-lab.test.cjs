'use strict';
const assert=require('node:assert/strict'),{gzipSync,gunzipSync}=require('node:zlib');
const S=require('./system-lab.cjs'),G=require('./guarded-display.js');
const R=require('../phase-23/failure-reducer.js'),C=require('../phase-23/causal-assessment.js'),D=require('../phase-22/schema-diff.js'),V=require('../phase-24/release-evidence.js');
const F=require('../phase-21/stream-framer.js'),Q=require('../phase-20/correlation.js'),O=require('../phase-14/simulation.cjs');
const manifest=S.expectedManifestDigest(), route=S.ROUTE;
assert.equal(manifest,'418abd3304b7d1117d5c5ac9e2c595a8970bc71c1fb371ff13c43c74b6def782');
const row=(id)=>({id,kind:'demo-promo',placement:'lab-paid',pinned:false,essential:false});
const normal=(id)=>({id,kind:'news',title:'normal',other:{unknown:true}});
const fixture=(body,encoding='identity')=>({url:route,method:'GET',status:200,mediaType:'application/json',encoding,bytes:encoding==='gzip'?gzipSync(Buffer.from(body)):Buffer.from(body),writer:'sole-verified'});
const snapshot=(a,b)=>JSON.stringify({version:2,remoteRevision:0,local:{'display.feed':a,'display.side':b},remote:{}});
const cfg=(a=true,b=true)=>({snapshot:snapshot(a,b),generation:11,expectedGeneration:11,manifestDigest:manifest,bodyRewrite:false});
const body=JSON.stringify({cards:[row(1),normal(2)],side:{cards:[normal(3),row(4)]},footer:{token:'display-fixture'}}), input=fixture(body);
const testNames=[];function test(n,fn){fn();testNames.push(n);console.log('PASS '+n)}
const text=x=>x.bytes.toString('utf8');
const original=(result,input)=>{assert.equal(result.changed,false);assert.strictEqual(result.bytes,input.bytes);assert.equal(result.removed,0)};
test('settings flag matrix and v1 migration preserve explicit false',()=>{
 for(const a of [false,true])for(const b of [false,true]){
  const x=S.apply(input,cfg(a,b));assert.equal(x.removed,Number(a)+Number(b));const p=JSON.parse(text(x));assert.equal(p.cards.length,a?1:2);assert.equal(p.side.cards.length,b?1:2)
 }
 const r=S.apply(input,{...cfg(),snapshot:'{"version":1,"flags":{"feed":false,"side":true}}'});assert.equal(r.removed,1);assert.equal(JSON.parse(text(r)).cards.length,2)
});
test('snapshot malformed and invalid bool fail open',()=>{
 for(const snapshot of ['{"version":1,"flags":{"feed":"false"}}','{"version":1,"flags":{"feed":false,"feed":true}}','{'])original(S.apply(input,{...cfg(),snapshot}),input)
});
test('numeric precision raw order/unicode lexemes retained by complete system',()=>{
 const a='{"id":9007199254740993134,"exp":1e400,"n":1.2000,"z":-0,"text":"\\u0041"}',b='{"id":2,"x":[true,null,{}],"title":"中文"}',ad=JSON.stringify(row('positive'));
 const src=' { "cards" : [ '+ad+', '+a+' ], "side":{"cards":['+b+', '+ad+']}, "unknown": {"x": null} } ';
 const out=S.apply(fixture(src),cfg());assert.equal(out.removed,2);const raw=text(out);assert(raw.includes(a)&&raw.includes(b)&&raw.includes('"unknown": {"x": null}'));assert(!raw.includes('"positive"'));
});
test('selected missing or all-removal abort earlier edit; disabled avoids shape requirement',()=>{
 for(const side of [{},null,{cards:[row(6)]}]){
  const x=fixture(JSON.stringify({cards:[row(1),normal(2)],side}));
  original(S.apply(x,cfg()),x);assert.equal(S.apply(x,cfg(true,false)).removed,1);
 }
});
test('duplicate escaped keys and truncated JSON fail open',()=>{
 for(const s of [body.slice(0,-1),body.replace('"footer":{','"footer":{"x":1,"\\u0078":2,'),body+'{}']){const x=fixture(s);original(S.apply(x,cfg()),x)}
});
test('strict route media writer generation and manifest gates',()=>{
 for(const patch of [{url:route+'?x=1'},{method:'POST'},{status:206},{mediaType:'text/html'},{writer:'unknown'},{encoding:'br'}]){const x={...input,...patch};original(S.apply(x,cfg()),x)}
 for(const c of [{manifestDigest:'0'.repeat(64)},{expectedGeneration:12},{bodyRewrite:true}])original(S.apply(input,{...cfg(),...c}),input)
});
test('actual gzip decode and reencode with original wire bytes unchanged on next pass/invalid',()=>{
 const g=fixture(body,'gzip'),r=S.apply(g,cfg());assert.equal(r.removed,2);
 assert.equal(JSON.parse(gunzipSync(r.bytes)).cards.length,1);
 const next={...g,bytes:r.bytes};original(S.apply(next,cfg()),next);
 const corrupt={...g,bytes:g.bytes.subarray(0,g.bytes.length-2)};original(S.apply(corrupt,cfg()),corrupt)
});
test('P21 complete multi-frame evidence does not equal single JSON: preserve event order',()=>{
 const raw=Buffer.from('{"kind":"demo.promo","scope":"synthetic-display"}\n'+body+'\n');
 const f=F.create('ndjson');assert(f.push(0,raw.subarray(0,19)));assert(f.push(1,raw.subarray(19)));const o=f.finish(raw);assert(o.ok&&o.removed===1);
 const x={...input,bytes:Buffer.from(o.bytes),mediaType:'application/x-ndjson'};original(S.apply(x,cfg()),x);
 assert.equal(S.apply(fixture(Buffer.from(o.bytes).toString().trimEnd()),cfg()).removed,2);
});
test('P20 single-writer correlation supplies original setting mask once',()=>{
 let state=null,clock=0;const q=Q.create({store:{read:()=>state,write:x=>{state=x;return true}},now:()=>clock,capacity:4,ttlMs:10,initialize:true});
 assert(q.put('lab','a',11,1).ok);const v=q.take('lab','a',11);assert(v.ok&&v.found&&v.value===1);assert.equal(S.apply(input,cfg(Boolean(v.value&1),Boolean(v.value&2))).removed,1);
 assert.equal(q.take('lab','a',11).found,false);
});
test('P14 modeled body writer disables corresponding script: same veto in orchestration',()=>{
 const x=O.runToy({response:[{kind:'body',id:'body',onlyToy:d=>d},{kind:'script',id:'script',onlyToy:()=>{throw Error('should not run')}}]},JSON.parse(body));
 assert(x.trace.includes('script-suppressed'));original(S.apply(input,{...cfg(),bodyRewrite:true}),input)
});
test('P22/P23 contract drift and smallest false-positive witness',()=>{
 const protectedOld={items:[{kind:'demo-promo',title:'normal'}],footer:{x:1}},bad={items:[],footer:{x:1}};
 const d=D.compare({samples:[protectedOld]},{samples:[{...bad,footer:{x:'changed'}}]});assert(d.ok&&d.changes.some(x=>x.path==='/footer/x'));
 const caseRows={noise:{kind:'news'},ambiguous:{kind:'demo-promo'},protected:{kind:'demo-promo',pinned:true}};
 const m=R.analyze(Object.keys(caseRows),keys=>{const a=keys.map(k=>caseRows[k]),bad=a.filter(x=>x.kind!=='demo-promo');return bad.length===a.length?'pass':'fail'});
 assert.equal(m.status,'reduced');assert(m.combinations.some(x=>x.oneMinimal&&x.items.length===1));
 const causal=C.assess({scope:'synthetic-lab',observations:[{stage:'output',state:'protected-diff'}],experiments:[]});assert.equal(causal.status,'correlated');
});
test('P24 asset evidence distinguishes model function from native load',()=>{
 const a={id:'display',version:'26',channel:'experimental',digest:manifest,commit:'lab-p26',dependsOn:[]};
 const obs=['source','download'].map(stage=>({id:a.id,stage,version:a.version,channel:a.channel,digest:a.digest,commit:a.commit}));
 const r=V.inspect({channel:'experimental',assets:[a]},obs);assert(r.ok&&!r.allLinked);assert.equal(r.assets[0].stages.load,'missing');
});
async function main(){
 const script=await S.applyAsync(input,cfg(),{deadlineMs:200,delayMs:1});assert.equal(script.removed,2);testNames.push('lifecycle-success-duplicate-callback');console.log('PASS lifecycle-success-duplicate-callback');
 for(const [name,conf,opts] of [['deadline',cfg(),{deadlineMs:5,delayMs:30}],['generation',cfg(),{deadlineMs:100,delayMs:10,readGeneration:()=>12}],['invalid-generation',{...cfg(),generation:-1},{deadlineMs:100}]]){
  original(await S.applyAsync(input,conf,opts),input);testNames.push('lifecycle-'+name);console.log('PASS lifecycle-'+name)
 }
 for(const opts of [{delayMs:'zero'},{delayMs:-1},{delayMs:Infinity},{delayMs:1.3},{deadlineMs:null},{typo:true}])original(await S.applyAsync(input,cfg(),opts),input); testNames.push('async-options-closed');console.log('PASS async-options-closed');
 let seed=20261222;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 let cases=0,target=0,preserved=0,deleted=0,missed=0,normalDeleted=0,unexpected=0;const times=[];
 const start=performance.now();
 for(let n=0;n<256;n++){
  const arrays=[[],[]],expected=[[],[]],positives=[[],[]];
  for(let side=0;side<2;side++){
   for(let k=0;k<2+Math.floor(rng()*8);k++){
    const id=n*100+side*20+k,kind=Math.floor(rng()*5);
    const r=kind===0?row(id):kind===1?{...row(id),essential:true}:kind===2?{id,kind:'demo-promo'}:kind===3?{...row(id),pinned:'false'}:normal(id);
    arrays[side].push(r);(kind===0?positives[side]:expected[side]).push(r)
   }
   arrays[side].push(normal(n*100+side*20+19));expected[side].push(arrays[side].at(-1));
  }
  const x=fixture(JSON.stringify({cards:arrays[0],side:{cards:arrays[1]},untouched:{n,marker:'demo-promo'}}));
  for(let mask=0;mask<4;mask++){
   const flags=[!!(mask&1),!!(mask&2)],t=performance.now(),r=S.apply(x,cfg(...flags));times.push(performance.now()-t);cases++;
   const want=flags.map((f,i)=>f?expected[i]:arrays[i]),got=JSON.parse(text(r)),actual=[got.cards,got.side.cards];
   for(let i=0;i<2;i++){const ids=new Set(actual[i].map(x=>x.id));for(const z of want[i]){preserved++;if(!ids.has(z.id))normalDeleted++}if(flags[i])for(const z of positives[i]){target++;if(ids.has(z.id))missed++;else deleted++;}}
   if(JSON.stringify(actual)!==JSON.stringify(want)||got.untouched.n!==n)unexpected++;
   assert.deepEqual(actual,want);assert.equal(got.untouched.n,n);
  }
 }
 assert.equal(missed+normalDeleted+unexpected,0);times.sort((a,b)=>a-b);
 console.log(JSON.stringify({mode:'generated-synthetic-system',cases,target,deleted,missed,protectedOrDisabled:preserved,normalDeleted,unexpected,elapsedMs:performance.now()-start,p50:times[Math.floor(times.length*.5)],p95:times[Math.floor(times.length*.95)],p99:times[Math.floor(times.length*.99)],rss:process.memoryUsage().rss,maxRssKiB:process.resourceUsage().maxRSS,testGroups:testNames.length,node:process.version,manifest}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
