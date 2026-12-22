'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const mod=require(resolve(process.argv[2]));
const compact=mod.CompactDisplay??mod;
const {doc,documentIds,extra}=require(resolve(process.argv[3]));
const REPORT=[];
function test(name,f){try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
const C=(target,enabled=true,opts={})=>({enabled,target,evidence:[{path:['kind'],value:'demo-promo'},{path:['placement'],value:'lab-paid'}],protect:[['pinned'],['essential']],...opts});
const main=['cards'],side=['side','cards'];
const {real,keep,duplicate}=extra;
function lexicalList(raw,expect){
 let i=0;
 function ws(){while(i<raw.length&&' \n\r\t'.includes(raw[i]))i++;}
 for(let j=0;j<expect.length;j++){
  ws();const value=expect[j];assert.equal(raw.slice(i,i+value.length),value,'raw survivor '+j);i+=value.length;ws();
  if(j<expect.length-1){assert.equal(raw[i],',','delimiter after '+j);i++;}
 }
 ws();assert.equal(i,raw.length,'no extra/corrupted rows');
}
function bundle(text,x){
 const [p,q,r]=x.outside;
 assert(text.startsWith(p));assert(text.endsWith(r));const mid=text.indexOf(q,p.length);assert(mid>=p.length);
 lexicalList(text.slice(p.length,mid),x.survivors[0]);lexicalList(text.slice(mid+q.length,-r.length),x.survivors[1]);
}
function evaluate(x,reverse=false){
 let src=x.input,n=0;
 for(const i of (reverse?[1,0]:[0,1])){
  const result=compact.edit(src,C(i?side:main,x.flags[i]));
  assert.equal(result.ok,true,result.reason);
  if(!x.flags[i]){assert.equal(result.changed,false);assert.equal(result.body,src);}
  n+=result.removed;src=result.body;
 }
 assert.equal(n,x.removed);
 if(!x.flags.some(Boolean))assert.equal(src,x.input);
 bundle(src,x);
 return src;
}
for(const name of documentIds)test('sealed heterogeneous exact lexical survivors '+name,()=>{
 const x=doc(name);assert(Buffer.byteLength(x.input)>70000);
 const a=evaluate(x),b=evaluate(x,true);
 assert.deepEqual(JSON.parse(a),JSON.parse(b));
 const same=compact.edit(a,C(main));if(x.flags[0]){assert(!same.changed);assert.equal(same.body,a);}
});
test('duplicate decoded keys or late truncation anywhere hold the source verbatim',()=>{
 const x=doc(documentIds[0]);const t=x.input.replace('"numeric":3.0','"numeric":3.0');
 for(const rejected of [
  x.input.slice(0,x.input.lastIndexOf('}')),
  x.input+' "trailing"',
  t.replace('"unknown":{','"unknown":{'+duplicate+','),
  x.input.replace('"unknown":{','"unknown":{"const\\u0072uctor":1,'),
  x.input.replace('"unknown":{','"unknown":{"broken":"'+String.fromCharCode(0xdfff)+'",'),
 ]){
  const out=compact.edit(rejected,C(main));assert.equal(out.ok,false,out.reason);assert.equal(out.changed,false);assert.equal(out.body,rejected);
 }
 const escaped=x.input.replace('"unknown":{','"unknown":{"preserveAscii":"\\uDFFF",');
 const accepted=compact.edit(escaped,C(main));assert.equal(accepted.changed,true,accepted.reason);assert(accepted.body.includes('"preserveAscii":"\\uDFFF"'));
});
test('top-level diverse deceptive scalars and strict flags preserve their raw lexemes',()=>{
 const input=' [ \n '+keep.slice(0,4).join(' , ')+', '+real+' , '+keep.slice(4).join(' ,\n ')+' ]\t';
 const r=compact.edit(input,C([]));assert.equal(r.changed,true,r.reason);assert.equal(r.removed,1);
 assert(r.body.startsWith(' [')&&r.body.endsWith(']\t'));
 lexicalList(r.body.slice(2,-2),keep);
});
test('real byte cap, node/array bounds and all-removal remain fail-open',()=>{
 const x=doc(documentIds[1]), max=Buffer.byteLength(x.input);assert(max>x.input.length);
 const exact=compact.edit(x.input,C(main,true,{limits:{maxBytes:max}}));
 assert.equal(exact.changed,true,exact.reason);
 for(const limits of [{maxBytes:max-1},{maxDepth:2},{maxNodes:16},{maxArray:5}]){
  const r=compact.edit(x.input,C(main,true,{limits}));
  assert.equal(r.ok,false,r.reason);assert.equal(r.body,x.input);
 }
 const solo='['+real+']';
 const r=compact.edit(solo,C([]));assert.equal(r.ok,true);assert.equal(r.reason,'all-removal');assert.equal(r.body,solo);
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
