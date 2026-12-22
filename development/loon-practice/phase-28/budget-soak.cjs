'use strict';
const {performance,PerformanceObserver}=require('node:perf_hooks'),{isDeepStrictEqual}=require('node:util'),z=require('node:zlib');
const {startBudgetGateway,BODY,LARGE}=require('./budget-gateway-large.cjs');
const limits={maxActive:4,maxQueued:6,maxBytes:655360,timeoutMs:240};
const lanes={regular:{maxActive:3,maxQueued:4,maxBytes:524288},fault:{maxActive:1,maxQueued:2,maxBytes:131072}};
const variants=[
 {name:'small',kind:'plain',change:BODY}, {name:'large',kind:'large',change:LARGE},
 {name:'layered',kind:'large-multi',change:LARGE,decode:b=>z.gunzipSync(z.brotliDecompressSync(b))},
 {name:'conditional',kind:'etag',options:{headers:{'If-None-Match':'"origin-v1"'}}},
 {name:'partial',kind:'partial',options:{headers:{Range:'bytes=0-15'}}},
 {name:'private',kind:'private'}, {name:'bad',kind:'bad'}, {name:'truncate',kind:'truncate',fault:true},
 {name:'timeout',kind:'stall',fault:true},{name:'disconnect',kind:'stall',fault:true,disconnect:true}
];
const h=(x,k)=>x.headers.find(([n])=>n.toLowerCase()===k)?.[1];
function expected(body){
 const x=JSON.parse(body);
 x.cards=x.cards.filter(v=>v.kind!=='demo-promo'||v.pinned);
 x.side.cards=x.side.cards.filter(v=>v.kind!=='demo-promo');return x;
}
(async()=>{
 const duration=Number(process.argv[2]||45), concurrent=Number(process.argv[3]||10);
 const g=await startBudgetGateway({budget:limits,lanes});
 let mismatches=0,protectedMismatches=0,unexpectedUnavailable=0,unreportedUnavailable=0;
 const unexpectedByFixtureReason={};
 let peakActive=0,peakQueued=0,peakBytes=0,sampleCount=0;
 const trace=[];let nextTrace=0;
 const memory={}, fields=['rss','heapUsed','heapTotal','external','arrayBuffers'];
 function sample(){
  sampleCount++;const m=process.memoryUsage(),p=g.stats().pool;
  for(const n of fields)memory[n]=Math.max(memory[n]||0,m[n]);
  const age=performance.now()-t;if(age>=nextTrace){trace.push({elapsedMs:Math.round(age),...m,pool:p,live:g.stats().live});nextTrace=age+1000;}
  peakActive=Math.max(peakActive,p.active);peakQueued=Math.max(peakQueued,p.queued);peakBytes=Math.max(peakBytes,p.reservedBytes);
 }
 const oracle=new Map();
 for(const item of variants){
  if(item.change)oracle.set(item.name,expected(item.change));
  else if(!item.fault)oracle.set(item.name,await g.originRequest(item.kind,item.options));
 }
 let gcCount=0,gcTotalMs=0,gcMaxMs=0;
 const gc=new PerformanceObserver(list=>{for(const x of list.getEntries()){gcCount++;gcTotalMs+=x.duration;gcMaxMs=Math.max(gcMaxMs,x.duration);}});
 gc.observe({entryTypes:['gc']});
 const t=performance.now(),cpu=process.cpuUsage(),interval=setInterval(sample,20),latencies=[];
 const outcome={};for(const v of variants)outcome[v.name]={changed:0,pass:0,declaredUnavailable:0,clientDisconnected:0};
 try{
 await Promise.all(Array.from({length:concurrent},async(_,i)=>{
  for(let j=0;performance.now()-t<duration*1000;j++){
   const x=variants[(i+j)%variants.length],s=performance.now(), row=outcome[x.name];
   const c=x.disconnect?new AbortController():null;
   const alarm=c?setTimeout(()=>c.abort(),35):null;
   const r=await g.request(x.kind,{...x.options,signal:c?.signal});
   clearTimeout(alarm);
   if(latencies.length<20000)latencies.push(performance.now()-s);
   if(!r.ok){
    if(x.disconnect&&r.reason==='client-abort')row.clientDisconnected++;
    else unreportedUnavailable++;
    continue;
   }
   const tag=h(r,'x-lab-outcome');
   if(tag==='unavailable'){
    row.declaredUnavailable++;
    if(r.body.length||h(r,'cache-control')!=='no-store'||![502,503].includes(r.status))mismatches++;
    if(!x.fault&&r.status!==503){unexpectedUnavailable++;const k=x.name+' '+(h(r,'x-lab-reason')||'unreported');unexpectedByFixtureReason[k]=(unexpectedByFixtureReason[k]||0)+1;}
    continue;
   }
   if(x.fault){mismatches++;continue;}
   if(x.change){
    row.changed++;
    try{
     if(tag!=='changed'||r.status!==200||Number(h(r,'content-length'))!==r.body.length||
         h(r,'cache-control')!=='no-store'||h(r,'etag')!==undefined||
         !isDeepStrictEqual(JSON.parse(x.decode?x.decode(r.body):r.body),oracle.get(x.name)))mismatches++;
    }catch{mismatches++;}
   }else{
    row.pass++;const o=oracle.get(x.name);
    if(tag!=='pass'||r.status!==o.status||!r.body.equals(o.body)||
        ['etag','content-range','content-encoding','cache-control','vary'].some(k=>h(r,k)!==h(o,k)))protectedMismatches++;
   }
  }
 }));
 }finally{clearInterval(interval);await g.close();}
 await new Promise(setImmediate);gc.disconnect();sample();
 const final=g.stats(), end=process.memoryUsage(), elapsedMs=performance.now()-t, c=process.cpuUsage(cpu);
 latencies.sort((a,b)=>a-b);const p=q=>+latencies[Math.ceil(latencies.length*q)-1].toFixed(3);
 const exercised=['small','large','layered'].every(n=>outcome[n].changed)&&['conditional','partial','private','bad'].every(n=>outcome[n].pass);
 const bounds=final.pool.peakActive<=limits.maxActive&&final.pool.peakQueued<=limits.maxQueued&&final.pool.peakReservedBytes<=limits.maxBytes;
 const drained=!final.pool.active&&!final.pool.queued&&!final.pool.reservedBytes&&!final.pool.timers&&!final.live.origin&&!final.live.gateway;
 const reported=Object.values(outcome).reduce((n,x)=>n+x.declaredUnavailable,0)===final.outcomes.unavailable;
 const ok=!mismatches&&!protectedMismatches&&!unexpectedUnavailable&&!unreportedUnavailable&&!final.outcomes.downstreamError&&exercised&&bounds&&drained&&reported;
 console.log(JSON.stringify({ok,elapsedMs:+elapsedMs.toFixed(3),node:process.version,platform:process.platform,arch:process.arch,concurrent,limits,lanes,unexpectedByFixtureReason,
 fixtures:{smallBytes:BODY.length,largeDecodedBytes:LARGE.length},outcome,mismatches,protectedMismatches,unexpectedUnavailable,unreportedUnavailable,
 sampledResourcePeaks:{active:peakActive,queued:peakQueued,reservedBytes:peakBytes},final,
 processMemory:{sampleCount,trace,peakSampledBytes:memory,finalBytes:end,maxRssKiB:process.resourceUsage().maxRSS},
 gc:{count:gcCount,totalMs:+gcTotalMs.toFixed(3),maxMs:+gcMaxMs.toFixed(3)},
 cpuMs:{user:c.user/1000,system:c.system/1000},latencyMs:{samples:latencies.length,p50:p(.5),p95:p(.95),p99:p(.99)},
 gates:{exercised,bounds,drained,reported}},null,2));
 if(!ok)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
