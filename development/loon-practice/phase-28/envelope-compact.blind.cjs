'use strict';
const assert=require('node:assert/strict');
const z=require('node:zlib');
const {resolve}=require('node:path');
const {transformEnvelope,fixtureConfig}=require(resolve(process.argv[2]));
const {doc,documentIds,semantics,extra}=require(resolve(process.argv[3]));
const REPORT=[];
const test=(name,f)=>{try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const makers={gzip:z.gzipSync,deflate:z.deflateSync,br:z.brotliCompressSync};
const readers={gzip:z.gunzipSync,deflate:z.inflateSync,br:z.brotliDecompressSync};
function encode(s,tokens){return tokens.reduce((p,t)=>makers[t](p),Buffer.from(s));}
function decode(s,tokens){return [...tokens].reverse().reduce((p,t)=>readers[t](p),s).toString('utf8');}
const C=(x,engine='compact')=>fixtureConfig({engine,snapshot:JSON.stringify({version:2,remoteRevision:0,local:{'display.feed':x.flags[0],'display.side':x.flags[1]},remote:{}})});
function request(body,layers=[]){
 const headers=[['Content-Type','application/json'],['Content-Length',String(body.length)],['Vary','Accept-Encoding']];
 if(layers.length)headers.push(['Content-Encoding',layers.join(', ')]);
 return {url:'https://display.example/lab/feed',method:'GET',status:200,requestHeaders:[],headers,body,complete:true,representation:'entity-coded',writer:'sole-verified'};
}
function gone(r,x){assert.equal(r.changed,false,r.reason);assert.equal(r.removed,0);assert.equal(r.body,x.body);assert.equal(r.headers,x.headers);}
function lexicalList(raw,expect){
 let i=0; function ws(){while(i<raw.length&&' \n\r\t'.includes(raw[i]))i++;}
 for(let j=0;j<expect.length;j++){
  ws();assert.equal(raw.slice(i,i+expect[j].length),expect[j],'raw survivor index '+j);i+=expect[j].length;ws();
  if(j<expect.length-1)assert.equal(raw[i++],',');
 }
 ws();assert.equal(i,raw.length);
}
function survivorProof(text,x){
 const [p,q,r]=x.outside;assert(text.startsWith(p));assert(text.endsWith(r));const middle=text.indexOf(q,p.length);assert(middle>=p.length);
 lexicalList(text.slice(p.length,middle),x.survivors[0]);lexicalList(text.slice(middle+q.length,-r.length),x.survivors[1]);
}
function positive(x,enc){
 const req=request(encode(x.input,enc),enc);const a=transformEnvelope(req,C(x,'baseline')),b=transformEnvelope(req,C(x));
 assert.equal(a.changed,x.removed>0,a.reason);assert.equal(b.changed,x.removed>0,b.reason);
 assert.equal(b.removed,x.removed);assert.equal(a.removed,x.removed);
 assert.deepEqual(b.headers,a.headers);assert.deepEqual(b.body,a.body);
 if(!x.removed){gone(a,req);gone(b,req);}
 else{
  assert.equal(b.headers.find(x=>x[0].toLowerCase()==='content-length')[1],String(b.body.length));
  assert.equal(b.headers.find(x=>x[0].toLowerCase()==='cache-control')[1],'no-store');
 }
 survivorProof(decode(b.body,enc),x);
}
const expectedBy=id=>semantics.find(s=>s.id===id);
test('sealed large heterogeneous bodies under both modes, explicit flags and coding order',()=>{
 for(const [i,name] of documentIds.entries()){
  const x=doc(name);
  const entry=expectedBy(['split-identity','gzip-then-br','br-then-deflate','split-identity'][i]);
  assert.equal(entry.status,'complete');positive(x,entry.layer);
 }
});
test('sealed complete but corrupt coded entity is original, distinct from unavailable collector',()=>{
 const x=doc(documentIds[0]), prefix=encode(x.input,['gzip']), ck=Buffer.from(prefix);
 ck[ck.length-8]^=1;
 for(const [id,input,expected] of [
  ['gzip-crc-flip',ck,['gzip']],
  ['gzip-truncated-at-eof',prefix.subarray(0,-1),['gzip']],
  ['valid-gzip-unknown-inner',prefix,['gzip','br']],
 ]){
  const oracle=expectedBy(id);assert.equal(oracle.status,'complete');assert.equal(oracle.transform,'preserve-wire');
  const r=request(input,expected);gone(transformEnvelope(r,C(x)),r);gone(transformEnvelope(r,C(x,'baseline')),r);
 }
});
test('sealed duplicates and late invalid records absolutely preserve untouched bytes and header refs',()=>{
 const x=doc(documentIds[1]);
 const dup=x.input.replace('"unknown":{','"unknown":{'+extra.duplicate+',');
 for(const [id,text] of [['decoded-lexical-duplicate',dup],['decoded-late-invalid-tail',x.input+'false']]){
  const oracle=expectedBy(id);assert.equal(oracle.status,'complete');assert.equal(oracle.transform,'preserve-wire');
  const r=request(encode(text,['br']),['br']);gone(transformEnvelope(r,C(x)),r);gone(transformEnvelope(r,C(x,'baseline')),r);
 }
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
