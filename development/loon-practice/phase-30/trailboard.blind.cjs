'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const m=require(resolve(process.argv[2])), A=m.TrailBoard??m;
const M=require(resolve(process.argv[3]));
const P=process.argv[4]?require(resolve(process.argv[4])):null;
const REPORT=[];
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const URL='https://trail.example/lab/conditions';
const input=(body,over={})=>({url:URL,method:'GET',status:200,body,complete:true,mimeType:'application/json',...over});
function same(x,params){const r=A.edit(x,params);assert.equal(r.changed,false,r.reason);assert.equal(r.removed,0);assert.equal(r.body,x.body);return r;}
function list(raw,expected){
 let i=0;const ws=()=>{while(i<raw.length&&' \r\n\t'.includes(raw[i]))i++;};
 for(const [n,value] of expected.entries()){
  ws();assert.equal(raw.slice(i,i+value.length),value,'verbatim retained row '+n);i+=value.length;ws();
  if(n<expected.length-1)assert.equal(raw[i++],',');
 }
 ws();assert.equal(i,raw.length,'extra row/token');
}
for(const [i,seed] of M.seeds.entries())test('held Trail seed '+i+' under four explicit masks',()=>{
 const f=M.trail(seed);
 for(const flags of M.masks){
  const e=M.trailExpected(f,flags),old=input(f.body),out=A.edit(old,flags);
  assert.equal(out.ok,true,out.reason);assert.equal(out.removed,e.removed);assert.equal(out.changed,e.removed>0,out.reason);
  assert(out.body.startsWith(f.p)&&out.body.endsWith(f.e));
  const at=out.body.indexOf(f.q,f.p.length);assert(at>=f.p.length,'untouched split');
  list(out.body.slice(f.p.length,at),e.a);list(out.body.slice(at+f.q.length,-f.e.length),e.b);
  if(!e.removed)assert.equal(out.body,f.body);
  same(input(out.body),flags);
 }
});
test('deceptive scope and malformed input in unrelated fields never edit the original',()=>{
 const f=M.trail(M.seeds[0]),opts={events:true,rail:true};
 for(const delta of [{url:URL+'?x=1'},{url:URL+'/next'},{method:'HEAD'},{status:206},{complete:false},{mimeType:'text/html'},{mimeType:'application/json;charset=latin1'}])same(input(f.body,delta),opts);
 for(const bytes of [
  f.body.replace('"tail":{','"tail":{"dup":1,"d\\u0075p":2,'),
  f.body.replace('"tail":{','"tail":{"__pr\\u006fto__":1,'),
  f.body+' {}',f.body.slice(0,-9),
 ])same(input(bytes),opts);
 same(input(f.body),{events:'true',rail:true});
 const promoted=A.edit(input(f.body,{mimeType:'Application/JSON; charset="UTF-8"'}),opts);
 assert.equal(promoted.changed,true,promoted.reason);
});
test('selected second all-removal or unobserved array prevents applying first; disabled second allows it',()=>{
 const p=M.rows.removal,o=M.rows.ordinary;
 for(const rail of ['[ '+p+' ]','null']){
  const doc=' {"conditions":{"events":['+o+','+p+']},"rail":'+rail+'} ';
  same(input(doc),{events:true,rail:true});
  const all=A.edit(input(doc),{events:true,rail:false});assert.equal(all.changed,true,all.reason);assert.equal(all.removed,1);assert(all.body.includes('"rail":'+rail));
 }
});
if(P)test('independent exact proof accepts genuine and rejects byte-only lexical rewrites',()=>{
 const opts={events:true,rail:false},p=M.rows.removal,o=M.rows.ordinary;
 const src=' {"conditions":{"events":['+o+',  {"n":0}, '+p+']},"rail":[],"tail":1.00} ';
 const out=A.edit(input(src),opts);assert(out.changed);
 assert.equal(P.verify(src,out,opts),true);
 for(const body of [out.body.replace('"tail":1.00','"tail":1'),out.body.replace('},  {"n":0}','},{"n":0}')]){
  assert.notEqual(body,out.body);assert.deepEqual(JSON.parse(body),JSON.parse(out.body));
  assert.equal(P.verify(src,{...out,body},opts),false);
 }
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
