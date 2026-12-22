'use strict';
const F=require('./stream-framer.js'),{performance}=require('node:perf_hooks'),assert=require('node:assert/strict');
const promo='{"kind":"demo.promo","scope":"synthetic-display"}';
function fixture(mode){
 const raw=[],want=[];
 for(let i=0;i<1100;i++){
  const isAd=i%10===0;
  const j=isAd?promo:JSON.stringify({kind:'ordinary',n:i,data:'中文🙂'.repeat(7),unknown:[i,2]});
  const line=mode==='ndjson'?j+'\r\n':(isAd?'event: demo.promo\r\n':'id: '+i+'\r\n')+'data: '+j+'\r\n\r\n';
  raw.push(Buffer.from(line));if(!isAd)want.push(Buffer.from(line));
 }
 const original=Buffer.concat(raw),expected=Buffer.concat(want);assert(original.length<=262144);return {mode,original,expected};
}
let results=[];
for(const fixtureMode of ['ndjson','sse']){
 const {mode,original,expected}=fixture(fixtureMode),t0=performance.now(),times=[];let failures=0,iterations=0,peakChunks=0;
 while(performance.now()-t0<6000){
  let begin=performance.now();const f=F.create(mode),stride=iterations%2?509:4096;let idx=0,ok=true;
  for(let p=0;p<original.length;p+=stride){if(!f.push(idx++,original.subarray(p,p+stride))){ok=false;break;}}
  const out=f.finish(original);if(!ok||!out.ok||!out.changed||out.removed!==110||!Buffer.from(out.bytes).equals(expected))failures++;
  peakChunks=Math.max(peakChunks,idx);iterations++;times.push(performance.now()-begin);
 }
 times.sort((a,b)=>a-b);const q=p=>+times[Math.ceil(times.length*p)-1].toFixed(3);
 results.push({mode,bodyBytes:original.length,survivorBytes:expected.length,iterations,failures,elapsedSeconds:+((performance.now()-t0)/1000).toFixed(3),peakChunks,p50ms:q(.5),p95ms:q(.95),p99ms:q(.99),processPeakRSSKiB:process.resourceUsage().maxRSS});
}
console.log(JSON.stringify({node:process.version,platform:process.platform,synthetic:true,results},null,2));if(results.some(x=>x.failures))process.exitCode=1;
