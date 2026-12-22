'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const http=require('node:http');
const z=require('node:zlib');
const {performance}=require('node:perf_hooks');
const {startArchiveGateway}=require(resolve(process.argv[2]));
const {fixtureConfig}=require(resolve(process.argv[3]));
const M=require(resolve(process.argv[4]));
const REPORT=[];
const test=async(name,f)=>{try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const v1=M.archive(1,1),v2=M.archive(2,0),p1='/lab/catalogue-v1',p2='/lab/catalogue-v2';
const zip=x=>z.brotliCompressSync(z.gzipSync(x)), unzip=x=>z.gunzipSync(z.brotliDecompressSync(x));
let release=1, corrupt=false,gen=20;
const goodWire=zip(v2.input),gz=z.gzipSync(v2.input);gz[gz.length-8]^=1;const brokenWire=z.brotliCompressSync(gz);
const other=Buffer.from('unfamiliar version completely observed');
function originHandler(req,res){
 if(req.url==='/lab/truncated'){
  res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Length':'42'});
  res.write(Buffer.from([1,2,3]));setTimeout(()=>res.destroy(),4);return;
 }
 const is2=req.url===p2, binary=is2?(corrupt?brokenWire:goodWire):req.url===p1?v1.input:other;
 const base={'Content-Type':'application/octet-stream','Content-Length':String(binary.length),'ETag':'"public-fixture-'+(is2?'2':'1')+'"','Vary':'Accept-Encoding'};
 if(is2)base['Content-Encoding']='gzip, br';
 if(req.headers['if-none-match']){
  delete base['Content-Length'];res.writeHead(304,base);res.end();return;
 }
 res.writeHead(200,base);res.end(req.method==='HEAD'?undefined:binary);
}
const origin=http.createServer(originHandler);
function get(port,path,{method='GET',headers={}}={}){
 return new Promise((resolve,reject)=>{
  const req=http.request({host:'127.0.0.1',port,path,method,headers},res=>{
   const parts=[];res.on('data',d=>parts.push(d));res.once('error',reject);
   res.once('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(parts),complete:res.complete}));
  });
  req.setTimeout(1600,()=>req.destroy(Error('fixture timeout')));req.once('error',reject);req.end();
 });
}
function changed(r,x,decoded){
 assert.equal(r.complete,true);assert.equal(r.status,200);
 assert.deepEqual(decoded,r===null?null:x.expect);assert.equal(r.headers['content-length'],String(r.body.length));
 assert.equal(r.headers['cache-control'],'no-store');assert.equal(r.headers.etag,undefined);
 assert.equal(r.headers.vary,'Accept-Encoding');
}
const watchdog=setTimeout(()=>{console.error('fixture stalled');process.exit(1);},8000);
(async()=>{
 await new Promise(r=>origin.listen(0,'127.0.0.1',r));
 const gw=await startArchiveGateway({originPort:origin.address().port,configFor:()=>fixtureConfig(release,gen),deadlineMs:800,maxActive:4});
 try{
  await test('actual loopback activation alternates both binary versions without cross-release cache reuse',async()=>{
   release=1;const a=await get(gw.port,p1);changed(a,v1,a.body);
   const held=await get(gw.port,p2);assert.deepEqual(held.body,goodWire);assert.equal(held.headers.etag,'"public-fixture-2"');
   release=2;gen++;
   const b=await get(gw.port,p2);changed(b,v2,unzip(b.body));assert.equal(b.headers['content-encoding'],'gzip, br');
   const prior=await get(gw.port,p1);assert.deepEqual(prior.body,v1.input);assert.equal(prior.headers.etag,'"public-fixture-1"');
  });
  await test('actual HTTP corrupt-known, conditional, HEAD, unsupported and truncation have distinct outcomes',async()=>{
   release=2;corrupt=true;const err=await get(gw.port,p2);assert.equal(err.status,200);assert.deepEqual(err.body,brokenWire);assert.equal(err.headers.etag,'"public-fixture-2"');corrupt=false;
   const n=await get(gw.port,p2,{headers:{'If-None-Match':'"public-fixture-2"'}});assert.equal(n.status,304);assert.equal(n.body.length,0);assert.equal(n.headers.etag,'"public-fixture-2"');
   const head=await get(gw.port,p2,{method:'HEAD'});assert.equal(head.status,200);assert.equal(head.body.length,0);assert.equal(head.headers['content-length'],String(goodWire.length));
   const unknown=await get(gw.port,'/lab/catalogue-v9');assert.equal(unknown.status,200);assert.deepEqual(unknown.body,other);
   const none=await get(gw.port,'/lab/truncated');assert.equal(none.status,502);assert.equal(none.body.length,0);assert.equal(none.headers['cache-control'],'no-store');
  });
  await test('frozen small loopback latency gate measured with validated complete binary responses, not device metrics',async()=>{
   const ms=[];
   for(let i=-2;i<16;i++){
    release=i%2===0?1:2;gen++;const is2=release===2,start=performance.now();
    const r=await get(gw.port,is2?p2:p1),elapsed=performance.now()-start;
    changed(r,is2?v2:v1,is2?unzip(r.body):r.body);if(i>=0)ms.push(elapsed);
   }
   ms.sort((a,b)=>a-b);const p95=ms[Math.ceil(ms.length*0.95)-1];
   assert(p95<=M.hardGates.measurement.latencyP95MsB,'p95 '+p95.toFixed(3));
   REPORT.push({measurement:'B HTTP small sequential',n:ms.length,p95:Number(p95.toFixed(3)),threshold:M.hardGates.measurement.latencyP95MsB});
   const stats=gw.stats();assert.equal(stats.live,0);assert.equal(stats.upstreamRequests,0);assert(stats.high<=4);
  });
 }finally{await gw.stop();await new Promise(r=>origin.close(r));}
 assert.equal(gw.stats().live,0);assert.equal(gw.stats().inboundSockets,0);assert.equal(gw.stats().upstreamRequests,0);
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>x.pass===false))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>clearTimeout(watchdog));
