'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const http=require('node:http');
const z=require('node:zlib');
const {startArchiveGateway}=require(resolve(process.argv[2]));
const {fixtureConfig}=require(resolve(process.argv[3]));
const M=require(resolve(process.argv[4]));
const REPORT=[];
const test=async(name,f)=>{try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const p1='/lab/catalogue-v1',p2='/lab/catalogue-v2',one=M.archive(1,1),two=M.archive(2,1);
const zip=z.brotliCompressSync(z.gzipSync(two.input));
let current=fixtureConfig(1,31),mode='control';
const origin=http.createServer((req,res)=>{
 const body=req.url===p2?zip:one.input;
 if(mode==='replace-before-response')current=fixtureConfig(2,32);
 if(mode==='mutate-before-response')Object.assign(current,fixtureConfig(2,32));
 if(mode==='disable-same-generation')current.enabled=false;
 const headers={'Content-Type':'application/octet-stream','Content-Length':String(body.length),'ETag':'"wire-original"','Vary':'Accept-Encoding'};
 if(req.url===p2)headers['Content-Encoding']='gzip, br';
 setTimeout(()=>{res.writeHead(200,headers);res.end(body);},5);
});
function get(port,path){return new Promise((resolve,reject)=>{
 const q=http.get({host:'127.0.0.1',port,path},r=>{const chunks=[];r.on('data',x=>chunks.push(x));r.once('error',reject);r.once('end',()=>resolve({status:r.statusCode,headers:r.headers,body:Buffer.concat(chunks),complete:r.complete}));});q.setTimeout(1500,()=>q.destroy(new Error('fixture timeout')));q.once('error',reject);
});}
function same(r,bytes){
 assert.equal(r.status,200);assert.equal(r.complete,true);assert.deepEqual(r.body,bytes);
 assert.equal(r.headers.etag,'"wire-original"');assert.equal(r.headers['cache-control'],undefined);
 assert.equal(r.headers['content-length'],String(bytes.length));
}
(async()=>{
 await new Promise(r=>origin.listen(0,'127.0.0.1',r));
 const gw=await startArchiveGateway({originPort:origin.address().port,configFor:()=>current,deadlineMs:700,maxActive:4});
 try{
  for(const kind of ['replace-before-response','mutate-before-response','disable-same-generation'])await test('actual complete archive cannot publish after '+kind,async()=>{
   mode=kind;current=fixtureConfig(1,31);const originalObject=current;
   const prior=await get(gw.port,p1);
   if(kind==='replace-before-response')assert.notEqual(current,originalObject);else assert.equal(current,originalObject);
   same(prior,one.input);
   mode='control';current=fixtureConfig(2,33);
   const following=await get(gw.port,p2);
   assert.equal(following.status,200);assert.equal(following.headers['cache-control'],'no-store');
   assert.deepEqual(z.gunzipSync(z.brotliDecompressSync(following.body)),two.expect);
  });
 }finally{await gw.stop();await new Promise(r=>origin.close(r));}
 assert.equal(gw.stats().live,0);assert.equal(gw.stats().inboundSockets,0);assert.equal(gw.stats().upstreamRequests,0);
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
