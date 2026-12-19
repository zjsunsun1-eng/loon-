'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const x=require('./fixtures.json');
const M=require(path.resolve(process.argv[2]));
const pin=fs.readFileSync(process.argv[3],'utf8');
const e=body=>({...x.request,body:JSON.stringify(body)});
const page=(items,extra={})=>({article:'keep',comments:['keep'],pageHeader:{data:{items,cursor:'p2',hasMore:true}},...extra});
const asJson=JSON.parse;
for(const trend of [false,true])for(const ad of [false,true])test('W1 switches '+trend+':'+ad,()=>{
 const body=page([x.trend,x.known,x.normal]), g={trend,ad};
 const out=M.work1(e(body),g,pin);
 assert.deepEqual(asJson(out),page([...(trend?[]:[x.trend]),...(ad?[]:[x.known]),x.normal]));
 assert.equal(M.work1({...x.request,body:out},g,pin),out);
 if(!trend&&!ad)assert.equal(out,e(body).body);
});
test('W1 neighboring URL and non-200 are not touched',()=>{
 const body=e(page([x.trend,x.known,x.normal]));
 for(const pack of [{...body,url:x.request.url.replace('container_detail','container_detail_suffix')},{...body,status:500}]){
   assert.equal(M.work1(pack,{trend:true,ad:true},pin),body.body);
 }
});
const scaffold={serverFallback:[x.normal,x.known]};
test('W2 prove both orders on the same input',()=>{
 const body=e(page([x.known],scaffold));
 assert.deepEqual(asJson(M.orderProbe(body,['remove','rebuild'],pin)),page([x.normal,x.known],scaffold));
 assert.deepEqual(asJson(M.orderProbe(body,['rebuild','remove'],pin)),page([x.normal],scaffold));
});
for(const rebuild of [false,true])for(const ad of [false,true])test('W2 switches '+rebuild+':'+ad,()=>{
 const body=e(page([x.known],scaffold)),g={rebuild,ad};
 const out=M.work2(body,g,pin);
 assert.deepEqual(asJson(out),page([...(rebuild?[x.normal]:[]),...(ad?[]:[x.known])],scaffold));
 assert.equal(M.work2({...x.request,body:out},g,pin),out);
 if(!rebuild&&!ad)assert.equal(out,body.body);
});
const raw=(items)=>JSON.stringify(page(items,{idA:'tokA',idB:'tokB'})).replace('"tokA"','9223372036854775806').replace('"tokB"','9223372036854775807');
test('W3 remove just proven object, retain drift, editorial navigation and raw integer tokens',()=>{
 const body=raw([x.normal,x.proved,x.unknown]);
 const out=M.work3({...x.request,body},{ad:true});
 assert.match(out,/"idA"\s*:\s*9223372036854775806(?!\d)/);
 assert.match(out,/"idB"\s*:\s*9223372036854775807(?!\d)/);
 const {idA,idB,...rest}=asJson(out);
 assert.deepEqual(rest,page([x.normal,x.unknown]));
 assert.equal(M.work3({...x.request,body:out},{ad:true}),out);
 assert.equal(M.work3({...x.request,body},{ad:false}),body);
});
test('W3 malformed JSON and nearby non-GET scope fail open',()=>{
 assert.equal(M.work3({...x.request,body:'{bad'},{ad:true}),'{bad');
 const body=raw([x.proved]);assert.equal(M.work3({...x.request,method:'POST',body},{ad:true}),body);
});
test('W3 editorial and unknown-only fixtures retain all items',()=>{
 const {idA,idB,...out}=asJson(M.work3({...x.request,body:raw([x.normal,x.unknown])},{ad:true}));
 assert.deepEqual(out,page([x.normal,x.unknown]));
});
test('W4 no cross-response attribution; unresolved traces produce minimum evidence plan',()=>{
 const got=M.work4(x.observations);
 assert.deepEqual(got.map(o=>[o.id,o.conclusion,o.next]),[
  ['a','script-version-unverified','verify-device-script-version'],
  ['b','empty-delta-only','capture-fresh-full-response'],
  ['c','cache-body-unverified','inspect-validator-and-observed-reused-entity'],
  ['d','output-unverified','pair-original-and-rewritten-body-by-exchange'],
  ['e','target-absent-in-paired-output','if-ui-persists-compare-other-responses-and-local-state'],
  ['f','payload-role-unknown','capture-mode-and-page-cursor'],
  ['g','target-present-in-paired-output','compare-rule-guard-and-chosen-action'],
 ]);
 assert.deepEqual(M.work4(x.observations.slice().reverse()).reverse(),got);
 assert.deepEqual(M.work4(x.observations),got);
 assert.deepEqual(M.work4([]),[]);
});
