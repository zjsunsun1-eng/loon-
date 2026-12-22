'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const m=require(resolve(process.argv[2]));
const C=m.CommunityArchive??m;
const M=require(resolve(process.argv[3]));
const REPORT=[];
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
function lexicalList(raw,expect){
 let i=0;const ws=()=>{while(i<raw.length&&' \r\n\t'.includes(raw[i]))i++;};
 for(const [j,w] of expect.entries()){
  ws();assert.equal(raw.slice(i,i+w.length),w,'survivor raw row '+j);i+=w.length;ws();
  if(j<expect.length-1)assert.equal(raw[i++],',');
 }
 ws();assert.equal(i,raw.length,'no extra altered/added rows');
}
function peer(v,flags,src){return C.edit(src,{version:v,...flags});}
function unmodified(v,flags,src){const r=peer(v,flags,src);assert.equal(r.changed,false,r.reason);assert.equal(r.body,src);assert.equal(r.removed,0);return r;}
for(const v of [1,2])for(let i=0;i<M.SEEDS.length;i++)test('sealed lexical parity v'+v+' seed-'+i+' across four masks',()=>{
 const fixture=M.build(v,i);
 for(const flags of M.FLAGS){
  const oracle=M.expected(fixture,flags),out=peer(v,flags,fixture.source);
  assert.equal(out.ok,true,out.reason);
  assert.equal(out.changed,oracle.removed!==0,out.reason);assert.equal(out.removed,oracle.removed);
  if(!oracle.removed)assert.equal(out.body,fixture.source);
  if(v===2)assert.equal(out.body,oracle.text);
  else{
   assert(out.body.startsWith(fixture.led));assert(out.body.endsWith(fixture.tail));
   const sep=out.body.indexOf(fixture.sep,fixture.led.length);assert(sep>=fixture.led.length);
   lexicalList(out.body.slice(fixture.led.length,sep),oracle.events);
   lexicalList(out.body.slice(sep+fixture.sep.length,-fixture.tail.length),oracle.archives);
  }
  const again=peer(v,flags,out.body);assert.equal(again.changed,false,again.reason);assert.equal(again.body,out.body);
 }
});
test('late lexical failure, decoded duplicate and unfinished framing cannot deliver a partial edit',()=>{
 const f={events:true,archives:true};
 unmodified(1,f,M.special.duplicateV1);
 unmodified(2,f,M.special.malformedV2);
 unmodified(2,f,M.special.duplicateV2);
 const lines=M.build(2,2).source;
 unmodified(2,f,lines.slice(0,-1));
 const noUTF=lines+'{"notes":"'+String.fromCharCode(0xd800)+'"}\n';
 unmodified(2,f,noUTF);
});
test('all-removal rollback on each selected stream; if explicitly disabled it does not need data',()=>{
 for(const [v,all] of [[1,M.special.allV1],[2,M.special.allV2]]){
  unmodified(v,{events:true,archives:true},all);
  const one=peer(v,{events:true,archives:false},all);
  assert.equal(one.changed,true,one.reason);assert.equal(one.removed,1);
 }
 unmodified(1,{events:true,archives:true},M.special.typoV1);
 const v1=peer(1,{events:true,archives:false},M.special.typoV1);
 assert.equal(v1.changed,true,v1.reason);assert.equal(v1.removed,1);assert(v1.body.includes('"archives":{"unavailable":true}'));
 unmodified(2,{events:true,archives:true},M.special.onlyControlV2);
});
test('unknown protocol and invalid switch never reinterpret own matching candidate',()=>{
 const src=M.build(1,0).source;
 unmodified(9,{events:true,archives:true},src);
 unmodified(1,{events:'true',archives:false},src);
 unmodified(1,{events:1,archives:true},src);
 unmodified(1,{},src);
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
