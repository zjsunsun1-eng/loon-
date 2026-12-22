'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const z=require('node:zlib');
const {startLab,collectLab}=require(resolve(process.argv[2]));
const REPORT=[];
const test=async(name,f)=>{try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const h=(pairs,key)=>pairs.filter(p=>String(p[0]).toLowerCase()===key).map(p=>p[1]);
function seen(result,status){
 assert.equal(result.status,'observed',result.reason);
 assert.equal(result.input.status,status);
 assert(Buffer.isBuffer(result.input.body));
 assert.equal(result.input.complete,true);
 return result.input;
}
function blocked(r,reason){assert.equal(r.status,'unavailable');assert.equal(r.reason,reason);assert(!Object.hasOwn(r,'input'));}
const codecs={gzip:z.gunzipSync,deflate:z.inflateSync,br:z.brotliDecompressSync,identity:x=>x};
function rawEntity(input){
 let bytes=input.body;
 const list=h(input.headers,'content-encoding').flatMap(x=>x.split(',').map(y=>y.trim().toLowerCase()));
 for(const coding of list.reverse()){assert(codecs[coding],coding);bytes=codecs[coding](bytes);}
 return bytes;
}
(async()=>{
 const lab=await startLab();
 try{
  const ask=(id,opts)=>collectLab(lab.port,id,opts);
  await test('real plain and dechunked bodies agree and collector does not confuse transfer vs content framing',async()=>{
   const a=seen(await ask('plain'),200), b=seen(await ask('chunked'),200);
   assert.deepEqual(JSON.parse(a.body.toString()),JSON.parse(b.body.toString()));
   assert.equal(a.representation,'entity-coded');
   assert.equal(b.representation,'entity-coded');
   assert.equal(h(b.headers,'transfer-encoding')[0].toLowerCase(),'chunked');
   assert.equal(h(b.headers,'content-encoding').length,0);
  });
  await test('wire content compression untouched before independently decoding each declared stack',async()=>{
   const plain=seen(await ask('plain'),200);const content=JSON.parse(plain.body.toString());
   for(const name of ['gzip','deflate','br','multi']){
    const cur=seen(await ask(name),200);
    assert(h(cur.headers,'content-encoding').length>0);
    assert.deepEqual(JSON.parse(rawEntity(cur).toString('utf8')),content,name);
    assert.notDeepEqual(cur.body,rawEntity(cur));
    const lengths=h(cur.headers,'content-length');if(lengths.length)assert.equal(Number(lengths[0]),cur.body.length);
   }
  });
  await test('HEAD and conditional 304 have no response body, Range stays partial, redirect not followed',async()=>{
   const head=seen(await ask('etag',{method:'HEAD'}),200);assert.equal(head.method,'HEAD');assert.equal(head.body.length,0);
   const condition=seen(await ask('etag',{conditional:true}),304);assert.equal(condition.body.length,0);
   assert(h(condition.requestHeaders,'if-none-match').length>0);
   const range=seen(await ask('range'),206);assert(h(range.headers,'content-range').length>0);
   const redirect=seen(await ask('redirect'),302);assert(h(redirect.headers,'location').length>0);
   const none=seen(await ask('empty'),204);assert.equal(none.body.length,0);
  });
  await test('collector timeout/body-size/abort are unavailable and never returns truncated payload',async()=>{
   blocked(await ask('plain',{maxBytes:2}),'body-limit');
   blocked(await ask('stall',{timeoutMs:18}),'timeout');
   blocked(await ask('stall',{abortAfterMs:12,timeoutMs:200}),'aborted');
  });
 }finally{await lab.close();}
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
