'use strict';
const {Readable}=require('node:stream');
const {performance}=require('node:perf_hooks');
const {collectFrames}=require('./frame-stream.cjs');
const direct=process.argv.slice(2);
const seconds=Number(direct[0]||25), concurrency=Number(direct[1]||8);
const payload=Buffer.alloc(128*1024,0xa5);
const hc=Buffer.concat([Buffer.from('20000\r\n'),payload,Buffer.from('\r\n0\r\n\r\n')]);
const gh=Buffer.alloc(5);gh.writeUInt32BE(payload.length,1);
const gc=Buffer.concat([gh,payload]);
const bad=hc.subarray(0,hc.length-1);
const inputs=[['chunked',hc,'ok'],['grpc',gc,'ok'],['chunked',bad,'unchanged']];
let total=0, failures=0, outstanding=0, peakInFlight=0, streams=0, maxDelay=0, peakReadable=0, nextRSS=0, rssSampleHighBytes=0, heapHighBytes=0;
const tail=new Float64Array(10000);
const start=performance.now();
function sample(t){
 if(t<nextRSS)return;
 if(nextRSS>0)maxDelay=Math.max(maxDelay,t-nextRSS);
 nextRSS=t+100;
 const m=process.memoryUsage();
 rssSampleHighBytes=Math.max(rssSampleHighBytes,m.rss);
 heapHighBytes=Math.max(heapHighBytes,m.heapUsed);
}
async function worker(id){
 for(let i=0;performance.now()-start<seconds*1000;i++){
  const [kind,wire,expected]=inputs[(i+id)%3];
  const t=performance.now();
  ++outstanding;peakInFlight=Math.max(peakInFlight,outstanding);
  async function *chunks(){++streams;try{for(let p=0;p<wire.length;p+=4096){
   yield wire.subarray(p,p+4096);
   peakReadable=Math.max(peakReadable,source.readableLength);
  }}finally{--streams;}}
  const source=Readable.from(chunks(),{objectMode:false,highWaterMark:8192});
  const r=await collectFrames(source,{kind,expectedBytes:wire.length});
  --outstanding;
  if(r.status!==expected||(expected==='ok'&&!(r.frames.length===1&&r.frames[0].equals(payload)))||
   (expected==='unchanged'&&!Buffer.concat(r.original).equals(wire)))++failures;
  const now=performance.now();
  tail[total++%tail.length]=now-t;sample(now);
  // Yield to libuv each transaction rather than starve timers in microtasks.
  await new Promise(setImmediate);
 }
}
(async()=>{
 await Promise.all(Array.from({length:concurrency},(_,i)=>worker(i)));
 const samples=Array.from(tail.subarray(0,Math.min(total,tail.length))).sort((a,b)=>a-b);
 const pct=(q)=>+samples[Math.ceil(samples.length*q)-1].toFixed(3);
 console.log(JSON.stringify({
  environment:{node:process.version,v8:process.versions.v8,platform:process.platform,arch:process.arch},
  elapsedMs:+(performance.now()-start).toFixed(3),concurrency,total,failures,peakInFlight,outstanding,streams,
  inputPayloadBytes:payload.length,sourceHighWaterMarkBytes:8192,observedPeakReadableLength:peakReadable,
  sampledRSSHighBytes:rssSampleHighBytes,processMaxRSSKiB:process.resourceUsage().maxRSS,sampledHeapHighBytes:heapHighBytes,
  samplingLargestDelayMs:+maxDelay.toFixed(3),latency:{count:samples.length,p50:pct(.5),p95:pct(.95),p99:pct(.99)}
 },null,2));
 if(failures||streams||outstanding||total<1)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
