'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const http=require('node:http');
const {performance}=require('node:perf_hooks');
const {createLoopbackGateway}=require(resolve(process.argv[2]));
const M=require(resolve(process.argv[3]));
const REPORT=[];
const test=async(name,f)=>{try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const buffers=M.seeds.map(seed=>{const f=M.trail(seed);return {f,e:M.trailExpected(f,{events:true,rail:true})};});
let which=0,mode='normal';
function content(){return Buffer.from(buffers[which].f.body,'utf8');}
const origin=http.createServer((req,res)=>{
 const b=content();
 if(mode==='truncated'){
  res.writeHead(200,{'Content-Type':'application/json','Content-Length':String(b.length)});
  res.write(b.subarray(0,31));setTimeout(()=>res.destroy(),4);return;
 }
 const h={'Content-Type':mode==='wrong-mime'?'text/plain':'application/json','Content-Length':String(b.length),'Vary':'Accept-Language','ETag':'"trail-fixture-old"'};
 if(mode==='private') h['Cache-Control']='private, no-transform';
 if(mode==='conditional'){delete h['Content-Length'];res.writeHead(304,h);res.end();return;}
 res.writeHead(200,h);res.end(req.method==='HEAD'?undefined:b);
});
function get(port,{method='GET',headers={}}={}){
 return new Promise((resolve,reject)=>{
  const req=http.request({host:'127.0.0.1',port,path:'/lab/conditions',method,headers},res=>{
   const chunks=[];res.on('data',x=>chunks.push(x));res.once('error',reject);
   res.once('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks),complete:res.complete}));
  });
  req.setTimeout(1800,()=>req.destroy(Error('fixture timeout')));req.once('error',reject);req.end();
 });
}
function lexicalList(s,expected){
 let i=0;const ws=()=>{while(i<s.length&&' \r\n\t'.includes(s[i]))i++;};
 for(const [n,v] of expected.entries()){ws();assert.equal(s.slice(i,i+v.length),v,'raw row '+n);i+=v.length;ws();if(n<expected.length-1)assert.equal(s[i++],',');}
 ws();assert.equal(i,s.length);
}
function check(r,index){
 assert.equal(r.status,200);assert(r.complete);
 const {f,e}=buffers[index],s=r.body.toString('utf8'),k=s.indexOf(f.q);
 assert(s.startsWith(f.p)&&s.endsWith(f.e));assert(k>=f.p.length);
 lexicalList(s.slice(f.p.length,k),e.a);lexicalList(s.slice(k+f.q.length,-f.e.length),e.b);
 assert.equal(r.headers['content-length'],String(r.body.length));assert.equal(r.headers['cache-control'],'no-store');
 assert.equal(r.headers.vary,'Accept-Language');assert.equal(r.headers.etag,undefined);
}
const watchdog=setTimeout(()=>{console.error('fixture stalled');process.exit(1);},8000);
(async()=>{
 await new Promise(resolve=>origin.listen(0,'127.0.0.1',resolve));
 const g=createLoopbackGateway(origin.address().port,{events:true,rail:true});
 await new Promise(resolve=>g.server.listen(0,'127.0.0.1',resolve));
 const port=g.server.address().port;
 try{
  await test('actual fresh localhost response uses independent raw lexical survivor oracle across four seeds',async()=>{
   mode='normal';
   for(which=0;which<buffers.length;which++)check(await get(port),which);
   which=0;
  });
  await test('actual complete observation and incomplete origin are kept causally distinct',async()=>{
   which=1;
   for(const state of ['wrong-mime','private']){
    mode=state;const wire=await get(port);
    assert.equal(wire.status,200);assert.deepEqual(wire.body,content());
    assert.equal(wire.headers.etag,'"trail-fixture-old"');
   }
   mode='normal';const head=await get(port,{method:'HEAD'});assert.equal(head.status,200);assert.equal(head.body.length,0);
   mode='conditional';const cached=await get(port,{headers:{'If-None-Match':'"trail-fixture-old"'}});
   assert.equal(cached.status,304);assert.equal(cached.body.length,0);
   mode='truncated';const broken=await get(port);
   assert.equal(broken.status,502);assert.equal(broken.body.length,0);
  });
  await test('frozen small-loopback p95 measured on actual validated responses and zero active residue',async()=>{
   mode='normal';const ms=[];
   for(let i=-2;i<16;i++){
    which=(i+4)%buffers.length;const start=performance.now();const r=await get(port),dt=performance.now()-start;
    check(r,which);if(i>=0)ms.push(dt);
   }
   ms.sort((a,b)=>a-b);const p95=ms[Math.ceil(ms.length*.95)-1];assert(p95<=M.hardGates.measurement.latencyP95MsA,'p95 '+p95.toFixed(3));
   REPORT.push({measurement:'A HTTP small sequential',n:ms.length,p95:Number(p95.toFixed(3)),threshold:M.hardGates.measurement.latencyP95MsA});
   assert.equal(g.stats().active,0);assert(g.stats().high<=8);
  });
 }finally{await g.close();await new Promise(r=>origin.close(r));}
 assert.equal(g.stats().active,0);assert.equal(g.stats().sockets,0);assert.equal(g.stats().upstreamSockets,0);
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>x.pass===false))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>clearTimeout(watchdog));
