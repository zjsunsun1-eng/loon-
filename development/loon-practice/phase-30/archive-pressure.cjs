'use strict';
// Fixed development stress, not hidden input or native benchmark.
const http=require('node:http'),A=require('node:assert/strict'),z=require('node:zlib');
const {performance}=require('node:perf_hooks');
const {fixtureConfig}=require('./archive-catalogue.cjs');
const {startArchiveGateway}=require('./archive-wire.cjs');
const bytes=(...x)=>Buffer.from(x);
const join=(...x)=>Buffer.concat(x);
const frame=(kind,body=Buffer.alloc(0))=>{const b=Buffer.alloc(5);b[0]=kind;b.writeUInt32BE(body.length,1);return join(b,body)};
const record=(kind,val)=>bytes(kind,0,1,val);
const target=frame(65,join(record(1,0x31),record(2,0xa7),record(3,0),record(4,0)));
const decoy=frame(65,join(record(1,0x31),record(2,0xa7),record(3,0),record(4,1)));
const opaque=frame(18,Buffer.alloc(16384,0x9b));
const terminal=frame(255);
const old=v=>join(Buffer.from('ARC'+v),decoy,target,opaque,terminal);
const expected=v=>join(Buffer.from('ARC'+v),decoy,opaque,terminal);
const p1=old(1),p2=z.brotliCompressSync(z.gzipSync(old(2))),bad=Buffer.from(p2.subarray(0,-2));
const wireOut=x=>z.gunzipSync(z.brotliDecompressSync(x));
function serve(req,res){
 if(req.url==='/lab/truncated'){res.writeHead(200,{'content-length':88,'content-type':'application/octet-stream'});res.write(bytes(1,2));setImmediate(()=>res.destroy());return}
 if(req.headers['if-none-match']){res.writeHead(304,{etag:'"fixture"'});res.end();return}
 if(req.headers.range){res.writeHead(206,{'content-range':'bytes 0-7/'+p1.length,'content-length':8});res.end(p1.subarray(0,8));return}
 const payload=req.url==='/lab/malformed'?bad:req.url.endsWith('-v2')?p2:p1;
 res.writeHead(200,{'content-length':payload.length,'content-type':'application/octet-stream',etag:'"fixture"',...(payload===p1?{}:{'content-encoding':'gzip, br'})});
 res.end(payload)
}
function pull(port,path,headers){return new Promise((ok,no)=>{const req=http.request({hostname:'127.0.0.1',port,path,headers,agent:false},r=>{const x=[];r.on('data',c=>x.push(c));r.on('end',()=>ok({status:r.statusCode,data:Buffer.concat(x),headers:r.headers}));r.on('error',no)});req.on('error',no);req.end()})}
async function main(){
 const origin=http.createServer(serve);await new Promise((ok,no)=>{origin.once('error',no);origin.listen(0,'127.0.0.1',ok)});
 let h;try{
  h=await startArchiveGateway({originPort:origin.address().port,maxActive:8,deadlineMs:800,configFor:path=>fixtureConfig(path.endsWith('-v2')||path==='/lab/malformed'?2:1)});
  const times=[], stats={observed:0,changed:0,retained:0,explicitIncomplete:0,wrong:0}, start=performance.now(), cpu=process.cpuUsage();
  for(let block=0;block<64;block++)await Promise.all(Array.from({length:8},async(_,k)=>{
   const begin=performance.now(),path=k===0?'/lab/catalogue-v1':k===1?'/lab/catalogue-v2':k===2?'/lab/catalogue-v3':k===3?'/lab/malformed':k===4?'/lab/truncated':'/lab/catalogue-v1';
   try{
    const r=await pull(h.port,path,k===5?{'If-None-Match':'"fixture"'}:k===6?{Range:'bytes=0-7'}:k===7?{'Cache-Control':'no-transform'}:{});
    stats.observed++;
    if(k<=1){A.equal(r.status,200);A.deepEqual(k===0?r.data:wireOut(r.data),expected(k+1));A.equal(r.headers['cache-control'],'no-store');A.equal(Number(r.headers['content-length']),r.data.length);stats.changed++}
    else if(k===4){A.equal(r.status,502);A.equal(r.data.length,0);stats.explicitIncomplete++}
    else{const exp=k===2||k===7?p1:k===3?bad:k===5?Buffer.alloc(0):p1.subarray(0,8);A.equal(r.status,k===5?304:k===6?206:200);A.deepEqual(r.data,exp);stats.retained++}
   }catch{stats.wrong++} finally{times.push(performance.now()-begin)}
  }));
  const wallMs=performance.now()-start,cost=process.cpuUsage(cpu);await new Promise(ok=>setTimeout(ok,50));await h.stop();
  times.sort((a,b)=>a-b);const pct=n=>Number(times[Math.ceil(times.length*n)-1].toFixed(3)),s=h.stats();
  const out={node:process.version,cases:512,wireBytes:{identity:p1.length,mixedCoding:p2.length},limit:8,stats,host:s,wallMs:Number(wallMs.toFixed(3)),p50Ms:pct(.5),p95Ms:pct(.95),p99Ms:pct(.99),cpuUserMs:cost.user/1000,cpuSysMs:cost.system/1000,processMaxRssKiB:process.resourceUsage().maxRSS};
  console.log(JSON.stringify(out));
  A.deepEqual(stats,{observed:512,changed:128,retained:320,explicitIncomplete:64,wrong:0});A.equal(s.live,0);A.equal(s.inboundSockets,0);A.equal(s.upstreamRequests,0);A.ok(s.high<=8);
 }finally{if(h)await h.stop().catch(()=>{});await new Promise(ok=>origin.close(ok))}
}
main().catch(e=>{console.error(e);process.exitCode=1});
