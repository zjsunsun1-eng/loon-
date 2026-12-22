'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),{performance}=require('node:perf_hooks');
const A=require('./trailboard.js'),P=require('./trailboard-proof.cjs'),G=require('./trailboard-gateway.cjs');
const path='/lab/conditions',mask={events:true,rail:true};
const ad='{"type":"placement","channel":"funding-carousel","proof":{"paid":true,"disclosure":"trailboard-sponsor"},"safety":{"closure":false,"emergency":false},"navigation":null,"mapTiles":[],"commentThread":null}';
const normal='{"id":"a","id64":9007199254740993,"sign":-0,"big":1e400,"mapTiles":[{"ref":"keep"}]}';
const second='{"id":"b","navigation":"keep","commentThread":false,"title":"\\u516c\\u56ed"}';
const old=' {"conditions":{"events":[ '+ad+' ,\r\n '+normal+' ,  '+second+' ]},"rail":['+ad+', '+normal+']}\n';
const expect=' {"conditions":{"events":[ '+normal+' ,  '+second+' ]},"rail":['+normal+']}\n';
const coreInput={url:A.ROUTE,method:'GET',status:200,body:old,complete:true,mimeType:'application/json'};
const c=A.edit(coreInput,mask);
assert.equal(c.body,expect);
assert.equal(P.verify(old,c,mask),true);
for(const forged of [
 c.body.replace('} ,  {','},{'),c.body.replace('9007199254740993','9007199254740992'),
 c.body.replace(second,'{"id":"replacement"}'),c.body.replace('"conditions"','"conditionz"'),
 c.body.replace(normal+' ,  '+second,second+' ,  '+normal)
])assert.equal(P.verify(old,{...c,body:forged},mask),false);
assert.equal(P.verify(old,{...c,removed:1},mask),false);
const listen=s=>new Promise((r,j)=>{s.once('error',j);s.listen(0,'127.0.0.1',()=>r(s.address().port));});
const close=s=>new Promise(r=>s.close(r));
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function read(port,opt={}){
 return new Promise((resolve,reject)=>{
  const at=performance.now(),req=http.request({host:'127.0.0.1',port,method:opt.method||'GET',
    path:opt.path||path,agent:false,headers:opt.headers},res=>{
      const chunks=[];
      res.on('data',b=>chunks.push(b));res.once('aborted',()=>reject(Error('incomplete client observation')));
      res.once('error',reject);res.once('end',()=>resolve({status:res.statusCode,headers:res.headers,complete:res.complete,
        body:Buffer.concat(chunks).toString('utf8'),ms:performance.now()-at}));
    });
  req.once('error',reject);req.setTimeout(5000,()=>req.destroy(Error('client timeout')));req.end();
 });
}
async function main(){
 let variant='normal',served=0,o,g,ended=[], checks=0,pressure=0;
 const originSockets=new Set();
 const origin=http.createServer(async(req,res)=>{
  served++;const mode=variant;
  const headers={'Content-Type':'application/json; charset=UTF-8','Content-Length':Buffer.byteLength(old),'Cache-Control':'max-age=60',ETag:'"original"',Vary:'Accept-Language'};
  if(mode==='short'){
   res.writeHead(200,{...headers,'Content-Length':Buffer.byteLength(old)+70});
   res.write(old.slice(0,32));return res.socket.destroy();
  }
  if(mode==='slow')await delay(32);
  if(mode==='no-transform')headers['Cache-Control']='max-age=10, no-transform';
  if(mode==='digest')headers['Content-Digest']='opaque-synthetic-protection';
  if(mode==='encoding')headers['Content-Encoding']='unknown-codec';
  if(mode==='cookie')headers['Set-Cookie']='synthetic-protected=true';
  if(mode==='malformed'){
   const body='{"conditions":{"events":[1,]}}';
   res.writeHead(200,{...headers,'Content-Length':Buffer.byteLength(body)});return res.end(body);
  }
  if(mode==='shape'){
   const body='{"conditions":{"events":[]},"rail":null}';
   res.writeHead(200,{...headers,'Content-Length':Buffer.byteLength(body)});return res.end(body);
  }
  if(mode==='partial'){
   headers['Content-Range']='bytes 0-10/300';
   headers['Content-Length']=11;res.writeHead(206,headers);return res.end(old.slice(0,11));
  }
  if(req.headers['if-none-match']){
   delete headers['Content-Length'];res.writeHead(304,headers);return res.end();
  }
  if(mode==='chunked'){
   delete headers['Content-Length'];res.writeHead(200,headers);res.write(old.slice(0,85));return res.end(old.slice(85));
  }
  res.writeHead(200,headers);
  res.end(req.method==='HEAD'?undefined:old);
 });
 origin.on('connection',s=>{originSockets.add(s);s.once('close',()=>originSockets.delete(s));});
 const memory=process.memoryUsage(),cpu=process.cpuUsage(),start=performance.now();
 try{
  o=await listen(origin);g=G.createLoopbackGateway(o,mask);const port=await listen(g.server);
  const v=await read(port);assert.equal(v.status,200);assert.equal(v.body,expect);assert.equal(v.headers.etag,undefined);
  assert.equal(v.headers['content-length'],String(Buffer.byteLength(expect)));assert.equal(v.headers['cache-control'],'no-store');assert.equal(v.headers.vary,'Accept-Language');checks++;
  for(const name of ['no-transform','digest','encoding','cookie','chunked']){
   variant=name;const x=await read(port);assert.equal(x.status,200);assert.equal(x.body,old);assert.equal(x.headers.etag,'"original"');checks++;
  }
  variant='normal';const cond=await read(port,{headers:{'If-None-Match':'"original"'}});assert.equal(cond.status,304);assert.equal(cond.body,'');assert.equal(cond.headers.etag,'"original"');checks++;
  const head=await read(port,{method:'HEAD'});assert.equal(head.status,200);assert.equal(head.body,'');assert.equal(head.headers['content-length'],String(Buffer.byteLength(old)));checks++;
  const rangeHint=await read(port,{headers:{Range:'bytes=0-10'}});assert.equal(rangeHint.body,old);checks++;
  const count=served;assert.equal((await read(port,{path:path+'?query=1'})).status,404);
  assert.equal((await read(port,{headers:{Cookie:'no-connection'}})).status,400);assert.equal(served,count);checks++;
  variant='partial';const partial=await read(port);assert.equal(partial.status,206);assert.equal(partial.body,old.slice(0,11));checks++;
  variant='malformed';const malformed=await read(port);assert.equal(malformed.body,'{"conditions":{"events":[1,]}}');checks++;
  variant='shape';const badShape=await read(port);assert.equal(badShape.body,'{"conditions":{"events":[]},"rail":null}');checks++;
  variant='short';const short=await read(port);assert.equal(short.status,502);assert.equal(short.body,'');assert.equal(g.stats().unobservable,1);checks++;
  variant='slow';const conc=await Promise.all(Array.from({length:24},()=>read(port)));
  const accepted=conc.filter(x=>x.status===200), rejected=conc.filter(x=>x.status===503);
  assert.equal(accepted.length,8);assert.equal(rejected.length,16);
  assert.ok(accepted.every(x=>x.body===expect&&x.complete));assert.ok(rejected.every(x=>x.body===''&&x.complete));checks++;
  variant='normal';
  for(let i=0;i<32;i++){
   const batch=await Promise.all(Array.from({length:4},()=>read(port)));
   for(const x of batch){assert.equal(x.body,expect);assert.equal(x.status,200);assert.equal(x.complete,true);ended.push(x.ms);}
   pressure+=batch.length;
  }
 }finally{
  if(g)await close(g.server);
  if(o)await close(origin);
  for(let i=0;i<8&&originSockets.size;i++)await delay(10);
 }
 assert.equal(g.stats().active,0);assert.equal(g.stats().sockets,0);assert.equal(originSockets.size,0);
 assert.equal(g.stats().high,8);assert.equal(g.stats().limited,16);assert.equal(g.stats().changed,137);
 ended.sort((a,b)=>a-b);const at=p=>ended[Math.ceil(ended.length*p)-1];
 const used=process.cpuUsage(cpu);
 console.log(JSON.stringify({scope:'real localhost HTTP/1.1 two-hop, own synthetic data, not a native Loon gate',node:process.version,
  proofChecks:7,wireGroups:checks,boundedPressureRequests:pressure,stats:g.stats(),originSockets:originSockets.size,
  latencyMs:{p50:at(.5),p95:at(.95),p99:at(.99)},lane:4,elapsedMs:performance.now()-start,
  processCpuMs:(used.user+used.system)/1000,processPeakRssKiB:process.resourceUsage().maxRSS,initialRss:memory.rss}));
}
main().catch(x=>{console.error(x);process.exitCode=1;});
