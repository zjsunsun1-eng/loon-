'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const filename=resolve(process.argv[2]);
const mod=require(filename);
const p=mod.PortableProto??mod;
const b=(...x)=>Uint8Array.from(x.flatMap(a=>ArrayBuffer.isView(a)||Array.isArray(a)?Array.from(a):[a]));
function v(n) {n=BigInt(n);const out=[];do{const a=Number(n&127n);n>>=7n;out.push(a|(n?128:0));}while(n);return b(out);}
const key=(n,w)=>v(BigInt(n)*8n+BigInt(w));
const vi=(n,x)=>b(key(n,0),v(x));
const raw=(n,x)=>b(key(n,0),x);
const ld=(n,x)=>b(key(n,2),v(x.length),x);
const card=x=>ld(4,x);
const fixed=(n,w,...x)=>b(key(n,w),x);
const safe=card(vi(1,0));
const promo=card(vi(1,1));
const literalUnknown=card(raw(1,[129,0]));
function same(x,y){assert.deepEqual(Array.from(x),Array.from(y));}
function result(p,input,expect,removed,limits){const r=p.removeDemoPromo(input,limits);assert.equal(r.ok,true,JSON.stringify({code:r.code,limits}));assert.equal(r.changed,removed>0);same(r.bytes,expect);if(removed) assert.equal(r.removed,removed);else assert.equal(r.bytes,input);}
function rejected(p,input,limits){const r=p.removeDemoPromo(input,limits);assert.equal(r.ok,false);assert.equal(r.changed,false);assert.equal(r.bytes,input);}
function rejectedAround(p,defect,limits){rejected(p,b(promo,defect,safe),limits);}
const cases=[];
function test(name,f){try{f();cases.push({name,pass:true});}catch(e){cases.push({name,pass:false,error:e.stack});}}
test('inspect coordinates within nonzero-offset Uint8Array',()=>{
 const body=b(vi(1,150),ld(2,[3,4]),fixed(3,5,1,2,3,4),fixed(4,1,1,2,3,4,5,6,7,8));
 const input=b(55,body,77).subarray(1,body.length+1);
 assert.deepEqual(p.inspect(input).fields,[
  {number:1,wire:0,start:0,end:3,payloadStart:1,payloadEnd:3},
  {number:2,wire:2,start:3,end:7,payloadStart:5,payloadEnd:7},
  {number:3,wire:5,start:7,end:12,payloadStart:8,payloadEnd:12},
  {number:4,wire:1,start:12,end:21,payloadStart:13,payloadEnd:21},
 ]);
});
test('unknown bytes/order preserved, high tags, max uint64, repeated selectors and idempotence',()=>{
 const unknown=b(raw(5,[128,0]),vi(536870911,18446744073709551615n),ld(9,[0,255,8,1]),raw(5,[128,0]));
 const retained=b(card([]),safe,card(vi(1,7)),literalUnknown,card(b(vi(13,1),fixed(30,5,0,1,2,3))));
 const expected=b(unknown,retained,unknown);
 const input=b(unknown,promo,retained,promo,unknown);
 result(p,input,expected,2);
 result(p,expected,expected,0);
 result(p,b(promo,promo),b(),2);
 same(input,b(unknown,promo,retained,promo,unknown));
});
test('duplicate or wrong-wire discriminators and root #4 fail open all-or-nothing',()=>{
 for(const defect of [card(b(vi(1,1),vi(1,1))),card(b(vi(1,0),vi(1,1))),card(ld(1,[1])),card(fixed(1,5,1,0,0,0)),vi(4,1),fixed(4,5,1,0,0,0)])rejectedAround(p,defect);
});
test('truncated and malformed nested fields, groups, tag range, and varint overflow',()=>{
 for(const payload of [[8],[18,1],[45,0,0,0],[25,0,0],[27,28],[0],[14],[8,...Array(9).fill(255),2],[128],[8,...Array(10).fill(128),0]])rejectedAround(p,card(payload));
 for(const tail of [[0x22,0xff,0xff,0xff,0xff,0x0f],[0x22,0x01],[0],[0x53,0x54],[...key(536870912,0),0]])rejected(p,b(promo,tail));
});
test('length varints bounded to enclosing card; empty and nonminimal accepted',()=>{
 const input=b([34,130,0,8,1],card([]),safe);
 result(p,input,b(card([]),safe),1);
 const foreign=b(34,1,8,vi(5,0));rejected(p,foreign);
 const empty=b();result(p,empty,empty,0,{maxBytes:0,maxFields:0,maxCardBytes:0});
});
test('exact byte/aggregate field/card limits and rejected ceiling overrides',()=>{
 const input=b(promo,safe);
 result(p,input,safe,1,{maxBytes:input.length,maxFields:4,maxCardBytes:2});
 for(const lim of [{maxBytes:input.length-1},{maxFields:3},{maxCardBytes:1},{maxBytes:262145},{maxFields:2049},{maxCardBytes:65537}])rejected(p,input,lim);
 const near=ld(7,new Uint8Array(262144-4));
 assert.equal(near.length,262144);result(p,near,near,0);
 const above=b(near,vi(1,0));rejected(p,above);
});
test('standalone VM export and same explicit semantics',()=>{
 const context=vm.createContext({});
 vm.runInContext(readFileSync(filename,'utf8'),context,{filename});
 const input=Array.from(b(safe,promo));
 const report=vm.runInContext(
  'const r=PortableProto.removeDemoPromo(Uint8Array.from('+JSON.stringify(input)+')); JSON.stringify({ok:r.ok,changed:r.changed,removed:r.removed,bytes:Array.from(r.bytes)})',context);
 assert.deepEqual(JSON.parse(report),{ok:true,changed:true,removed:1,bytes:Array.from(safe)});
});
console.log(JSON.stringify({node:process.version,cases},null,2));
if(cases.some(c=>!c.pass))process.exitCode=1;
