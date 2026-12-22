'use strict';
const {performance,PerformanceObserver}=require('node:perf_hooks');
const {startWireLab,LIMITS,D1,D2,UNMOD}=require('./wire-maker.cjs');
const CASES=['edit','noop','collision','unknown-writer','stale','unknown','head','conditional','partial','redirect','truncated','stall'];
const hdr=(r,name)=>r.headers.find(([k])=>k.toLowerCase()===name)?.[1];
const pct=(sorted,p)=>+sorted[Math.ceil(sorted.length*p)-1].toFixed(3);
(async()=>{
 const L=await startWireLab(), windows=[];
 let resultMismatches=0,protectedMismatches=0,unexpectedUnavailable=0,unreported=0,releaseMismatches=0;
 let memorySamples=0,processPeak={};const names=['rss','heapUsed','heapTotal','external','arrayBuffers'];
 const latencies=[],normalLatencies=[];let gcCount=0,gcMs=0;
 const obs=new PerformanceObserver(li=>{for(const r of li.getEntries()){gcCount++;gcMs+=r.duration;}});
 obs.observe({entryTypes:['gc']});
 function sample(){const m=process.memoryUsage();memorySamples++;for(const n of names)processPeak[n]=Math.max(processPeak[n]||0,m[n]);}
 const t0=performance.now(),cpu0=process.cpuUsage(), beat=setInterval(sample,20),ids=[];
 try{
  for(let epoch=0;epoch<2;epoch++){
   if(epoch===1){
    if(!L.publish(1,D2).ok||L.publish(1,D1).reason!=='stale-generation'||L.publish(2,D2).reason!=='unchanged-digest')releaseMismatches++;
   }
   const counts={edited:0,exactPass:0,declaredUnavailable:0,peerAbort:0}, refs=new Map();
   for(const name of CASES.slice(0,-2))refs.set(name,await L.reference(name));
   await Promise.all(Array.from({length:4},(_,j)=>(async()=>{
    for(let i=j;i<240;i+=4){
     const kind=CASES[i%12],abort=kind==='stall'&&Math.floor(i/12)%2===1,
       expected=kind==='edit'?'edited':abort?'abort':kind==='truncated'||kind==='stall'?'unavailable':'exact-pass';
     const t=performance.now(),r=await L.peer(kind,abort?{abortAfterMs:25}:{}),ms=performance.now()-t;
     latencies.push(ms);if(['edited','exact-pass'].includes(expected))normalLatencies.push(ms);sample();
     ids.push({id:r.id,expected,kind});
     if(!r.ok){if(expected==='abort'&&r.reason==='cancelled')counts.peerAbort++;else unreported++;continue;}
     const tag=hdr(r,'x-c30-outcome');
     if(tag==='unavailable'){
      counts.declaredUnavailable++;if(expected!=='unavailable')unexpectedUnavailable++;
      if(r.status!==502||r.body.length!==0||hdr(r,'cache-control')!=='no-store'||hdr(r,'content-length')!=='0')resultMismatches++;
     }else if(expected==='edited'&&tag==='edited'){
      counts.edited++;
      if(r.status!==200||!r.body.equals(UNMOD)||Number(hdr(r,'content-length'))!==r.body.length||
         hdr(r,'etag')!==undefined||hdr(r,'vary')!=='Accept-Encoding'||hdr(r,'cache-control')!=='no-store')resultMismatches++;
      if(Number(hdr(r,'x-c30-origin-generation'))!==epoch+1||hdr(r,'x-c30-origin-digest')!==(epoch===0?D1:D2))releaseMismatches++;
     }else if(expected==='exact-pass'&&tag==='exact-pass'){
      counts.exactPass++;
      const a=refs.get(kind);
      if(!a?.ok||r.status!==a.status||!r.body.equals(a.body)||
       ['content-length','content-type','cache-control','etag','vary','location','content-range','x-c30-origin-generation'].some(k=>hdr(r,k)!==hdr(a,k)))protectedMismatches++;
     }else resultMismatches++;
    }
   })()));
   windows.push(counts);
  }
 }finally{clearInterval(beat);await L.close();obs.disconnect();}
 sample();const cpu=process.cpuUsage(cpu0);
 let traceMismatches=0;
 for(const x of ids){
  const r=L.inspect(x.id);
  if(!r){traceMismatches++;continue;}
  if(x.expected==='abort'){
   if(r.peer!=='aborted'||r.decision==='edited'||r.host==='finished')traceMismatches++;
  }else if(r.ingress!=='arrived'||r.admission!=='admitted'||r.peer!=='complete'||r.host!=='finished'||r.decision!==x.expected||
     (x.expected!=='unavailable'&&r.upstream!=='complete')||(x.kind==='truncated'&&r.upstream!=='truncated'))traceMismatches++;
 }
 const stats=L.stats(),audit=L.telemetry(), bounds=stats.wire.peakActive<=4&&stats.display.peakActive<=4&&stats.wire.peakQueued<=6&&
  stats.display.peakQueued===0&&stats.wire.peakReservedBytes+stats.display.peakReservedBytes<=LIMITS.maxBytes;
 const drained=['active','queued','reservedBytes','timers'].every(k=>stats.wire[k]+stats.display[k]===0)&&stats.sockets.origin===0&&stats.sockets.gateway===0;
 const coverage=windows.length===2&&windows.every(x=>x.edited===20&&x.exactPass===180&&x.declaredUnavailable===30&&x.peerAbort===10);
 const ok=coverage&&bounds&&drained&&!resultMismatches&&!protectedMismatches&&!unexpectedUnavailable&&!unreported&&!releaseMismatches&&!traceMismatches&&audit.invalidMarks===0;
 latencies.sort((a,b)=>a-b);normalLatencies.sort((a,b)=>a-b);
 console.log(JSON.stringify({ok,node:process.version,platform:process.platform,arch:process.arch,elapsedMs:+(performance.now()-t0).toFixed(3),
  attempts:ids.length,concurrency:4,limits:LIMITS,windows,resultMismatches,protectedMismatches,unexpectedUnavailable,unreported,releaseMismatches,traceMismatches,
  gates:{bounds,drained,coverage},stats,audit,latencyMs:{p50:pct(latencies,.5),p95:pct(latencies,.95),p99:pct(latencies,.99)},
  ordinaryLatencyMs:{p50:pct(normalLatencies,.5),p95:pct(normalLatencies,.95),p99:pct(normalLatencies,.99)},
  cpuMs:{user:cpu.user/1000,system:cpu.system/1000}, memory:{sampleCount:memorySamples,peakSampledBytes:processPeak,finalBytes:process.memoryUsage(),processMaxRSSKiB:process.resourceUsage().maxRSS},gc:{count:gcCount,totalMs:+gcMs.toFixed(3)}},null,2));
 if(!ok)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
