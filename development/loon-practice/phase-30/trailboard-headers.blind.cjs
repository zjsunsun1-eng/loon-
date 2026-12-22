'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {transform}=require(resolve(process.argv[2]));
const M=require(resolve(process.argv[3]));
const REPORT=[];
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const bytes=Buffer.from(M.trail(M.seeds[2]).body);
const h=[['Content-Type','application/json'],['Content-Length',String(bytes.length)],['Vary','Accept-Language']];
const input=headers=>({bytes,headers,trailers:[],complete:true,url:'https://trail.example/lab/conditions',method:'GET',status:200,requestGuarded:false});
function holds(headers){const r=transform(input(headers),{events:true,rail:true});assert.equal(r.changed,false,r.reason);assert.equal(r.bytes,bytes);assert.equal(r.headers,headers);assert.equal(r.removed,0);}
test('unrelated, required or sensitive nontrivial Connection nominations preserve atomic original envelope',()=>{
 for(const value of ['content-type','Content-Length','close, Content-Type','connection, content-length','X-Per-Hop']){
  holds([...h,['Connection',value],...(value==='X-Per-Hop'?[['X-Per-Hop','carry-only-original']]:[])]);
 }
});
test('ambiguous duplicate critical or unknown fields never produce or reinterpret a candidate',()=>{
 for(const more of [['content-type','application/json'],['CONTENT-LENGTH',String(bytes.length)],['vary','Accept-Encoding']])holds([...h,more]);
 holds([...h,['X-Own-Trace','lab-first'],['x-own-trace','lab-second']]);
});
test('wildcard Vary has no bounded cache key and holds, while concrete Vary remains visible on legitimate changed output',()=>{
 for(const value of ['*','Accept-Language, *'])holds([...h.filter(x=>x[0]!=='Vary'),['Vary',value]]);
 const r=transform(input(h),{events:true,rail:true});
 assert.equal(r.changed,true,r.reason);assert.deepEqual(r.headers.filter(([k])=>k.toLowerCase()==='vary').map(([,v])=>v),['Accept-Language']);
 assert.deepEqual(r.headers.filter(([k])=>k.toLowerCase()==='content-length').map(([,v])=>v),[String(r.bytes.length)]);
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
