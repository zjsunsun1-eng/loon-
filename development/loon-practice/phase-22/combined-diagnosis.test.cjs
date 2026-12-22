'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{performance}=require('node:perf_hooks');
const {diagnose}=require('./diagnose.cjs'),{compareHarResponses}=require('./har-diff.cjs'),R=require('./repair-candidate.js');
const base=process.env.PREVIOUS_PHASES||path.resolve(__dirname,'..');
const T=require(path.join(base,'phase-19','binary-text.js')),P=require(path.join(base,'phase-19','wire-proto.js')),F=require(path.join(base,'phase-21','stream-framer.js')),L=require(path.join(base,'phase-20','async-lifecycle.js'));
const opts=(route='feed')=>({routes:[{id:'primary',host:'demo.test',path:'/lab/'+route,method:'GET',kind:'script',enabled:true}],expected:'primary'});
const HAR=(route,body,status=200,encoding)=>JSON.stringify({log:{entries:[{request:{url:'https://demo.test/lab/'+route+'?ignored=private-fixture',method:'GET',headers:[{name:'secret',value:'not-a-real-token'}]},response:{status,content:{mimeType:'application/json',text:encoding==='base64'?Buffer.from(body).toString('base64'):body,encoding}}}]}});
const side=(name,data,status=200)=>({har:HAR(name,JSON.stringify(data),status),routeOptions:opts(),shape:{samples:[data],meta:{route:'feed',version:'v2'}},status});
const old={items:[{uid:'n',kind:'plain',slot:'feed'}]};
const now={cards:[{uid:'n',kind:'plain',slot:'feed'},{uid:'p',kind:'sponsored',slot:'promo'}]};
function evidence(){return {route:'feed',version:'v2',businessTag:'demo-evidence',candidates:[{path:['cards'],idKey:'uid',markers:[{key:'kind',value:'sponsored'},{key:'slot',value:'promo'}]}],samples:[{body:now,promos:['p'],normals:['n']}]};}
test('declared route drift and schema drift are independent signals',()=>{
 const d=diagnose({old:side('feed',old),new:side('new-feed',now),candidateEvidence:evidence()});assert.deepEqual(d.signals,['route-drift','schema-drift']);assert.equal(d.primary,'multiple');assert(d.candidate.ok);
});
test('overlap and protected regression block minimal repair',()=>{
 const n=side('feed',now);n.routeOptions.routes.push({...n.routeOptions.routes[0],id:'other',kind:'rewrite'});
 const d=diagnose({old:side('feed',old),new:n,protection:{before:now,after:{cards:[]},path:['cards'],idKey:'uid',normalIds:['n']},candidateEvidence:evidence()});
 assert(d.signals.includes('rule-overlap')&&d.signals.includes('protected-regression'));assert.equal(d.protection.missing,1);assert(!d.candidate.ok);
});
test('same response shape no evidence gives unresolved; device cause not invented',()=>{
 const d=diagnose({old:side('feed',old),new:side('feed',old)});assert.deepEqual(d.signals,['unresolved']);assert(!d.candidate);
});
test('automatic HAR extraction compares base64 new shape, no private query/body/header values emitted',()=>{
 const r=compareHarResponses(HAR('feed',JSON.stringify(old)),HAR('next',JSON.stringify(now),200,'base64'),{old:{routeOptions:opts('feed'),meta:{route:'feed',version:'v1'}},new:{routeOptions:opts('next'),meta:{route:'next',version:'v2'}}});assert(r.ok);assert.equal(r.oldCount,1);assert.equal(r.newCount,1);assert(r.changes.length>0);assert(!JSON.stringify(r).includes('private-fixture'));assert(!JSON.stringify(r).includes('not-a-real-token'));
});
test('duplicate JSON decoded keys, bad encoding/late non200 veto compare',()=>{
 const o={old:{routeOptions:opts('feed'),meta:{route:'feed',version:'v1'}},new:{routeOptions:opts('feed'),meta:{route:'feed',version:'v2'}}};
 const good=HAR('feed','{"a":1}');for(const bad of [HAR('feed','{"a":1,"\u0061":2}'),HAR('feed','{}',503),HAR('feed','{}',200,'unknown')])assert.equal(compareHarResponses(good,bad,o).ok,false);
});
test('prior P19/P21 on explicit complete fragmented synthetic NDJSON then schema-diff',()=>{
 const src=JSON.stringify(now)+'\r\n';const bytes=T.decodeBase64(T.encodeBase64(T.encodeUTF8(src)));const f=F.create('ndjson');
 for(let i=0;i<bytes.length;i++)assert(f.push(i,bytes.subarray(i,i+1)));
 const r=f.finish(bytes);assert(r.ok&&!r.changed&&r.bytes===bytes);
 const data=JSON.parse(T.decodeUTF8(r.bytes));
 const report=diagnose({old:side('feed',old),new:side('feed',data),candidateEvidence:evidence()});assert(report.candidate.ok);
 const x=R.apply(report.candidate.plan,data,{route:'feed',version:'v2',businessTag:'demo-evidence'});assert.equal(x.removed,1);assert.equal(x.body.cards[0],data.cards[0]);
});
test('prior binary frame inspection and P20 deadline/generation gate',async()=>{
 const v=new Uint8Array([0x22,0x02,0x08,0x01,0x48,0x81,0x00]);const edit=P.removeDemoPromo(v);assert(edit.ok&&edit.changed);assert.deepEqual(Array.from(edit.bytes),[0x48,0x81,0x00]);
 let g=1,cb;const original={body:'retained'};
 const scheduler={now:()=>performance.now(),set:(ms,fn)=>setTimeout(fn,Math.ceil(ms)+2),clear:clearTimeout};
 const p=new Promise(resolve=>L.start({original,generation:1,readGeneration:()=>g,deadlineMs:60,scheduler,transport(a,reply){cb=reply;},complete:resolve}));
 g=2;cb(null,{kind:'replace',value:diagnose({old:side('feed',old),new:side('feed',now)})});const r=await p;assert.equal(r.kind,'original');assert.equal(r.value,original);
});
