'use strict';
const {performance}=require('node:perf_hooks'),z=require('node:zlib');
const {startCommunityLab}=require('./community-gateway.cjs');
const {createCoordinator,fixture}=require('./release-coordinator.cjs');
const hdr=(r,k)=>r.headers.find(([n])=>n.toLowerCase()===k)?.[1];
const cap={maxActive:4,maxQueued:6,maxBytes:655360,timeoutMs:300};
const results=[];
let mismatches=0,unexpectedUnavailable=0,unreportedUnavailable=0,protectedMismatches=0;
const latency=[], peak={};let samples=0;
function sample(){
 samples++;const m=process.memoryUsage();
 for(const f of ['rss','heapUsed','heapTotal','external','arrayBuffers'])peak[f]=Math.max(peak[f]||0,m[f]);
}
(async()=>{
 const t=performance.now(),cpu=process.cpuUsage(),sampler=setInterval(sample,20);
 try{
 for(const version of [1,2]){
  const path='/lab/events-v'+version,other='/lab/events-v'+(3-version);
  const s=createCoordinator();if(!s.install(0,fixture(version)).ok||!s.configure(s.read().generation,{version,flags:{events:true,archives:true}}).ok)throw Error('coordinator not ready');
  const lab=await startCommunityLab({state:s,budget:cap});
  const cases=[
   ['active-edit',path,{},'changed'],['inactive',other,{},'exact-pass'],['unknown','/lab/events-v9',{},'exact-pass'],
   ['head',path,{method:'HEAD'},'exact-pass'],['conditional',path,{conditional:true},'exact-pass'],['partial',path,{range:true},'exact-pass'],
   ['redirect',path,{scenario:'redirect'},'exact-pass'],['private',path,{scenario:'private'},'exact-pass'],
   ['invalid-envelope',path,{scenario:version===2?'duplicate':'wrong-mime'},'exact-pass'],['truncated',path,{scenario:'truncate'},'unavailable'],
   ['stall',path,{scenario:'stall'},'unavailable'],['abort',path,{scenario:'stall',abortAfterMs:25},'disconnect']
  ];
  const oracle=new Map(),ts={changed:0,exactPass:0,declaredUnavailable:0,capacityRefused:0,peerAbortLostAdmission:0,clientDisconnect:0};
  for(const x of cases)if(x[3]==='exact-pass'||x[3]==='changed')oracle.set(x[0],await lab.originRequest(x[1],x[2]));
  const rows=[];
  try{
  await Promise.all(Array.from({length:4},(_,id)=>(async()=>{
   for(let i=id;i<192;i+=4){
    const [key,p,opt,want]=cases[i%12],begin=performance.now();
    const r=await lab.request(p,opt);rows.push({id:r.id,want});
    latency.push(performance.now()-begin);sample();
    if(!r.ok){if(want==='disconnect'&&r.reason==='disconnect')ts.clientDisconnect++;else unreportedUnavailable++;continue;}
    const actual=hdr(r,'x-lab-outcome');
    if(actual==='unavailable'){
     ts.declaredUnavailable++;
     if(r.status===503){ts.capacityRefused++;if(want==='disconnect')ts.peerAbortLostAdmission++;}
     if(want!=='unavailable')unexpectedUnavailable++;
     if(![502,503].includes(r.status)||r.body.length||hdr(r,'cache-control')!=='no-store')mismatches++;
     continue;
    }
    if(actual!==want){mismatches++;continue;}
    const o=oracle.get(key);
    if(actual==='exact-pass'){
     ts.exactPass++;
     if(!o?.ok||o.status!==r.status||!o.body.equals(r.body)||
      ['etag','last-modified','content-type','content-encoding','content-range','location','cache-control','vary','content-length'].some(k=>hdr(o,k)!==hdr(r,k)))protectedMismatches++;
    }else if(actual==='changed'){
     ts.changed++;
     const inspect=b=>version===1?b.toString():z.gunzipSync(b).toString();
     const orig=inspect(o.body), after=inspect(r.body);
     if(version===1){
      if(!after.includes('9007199254740993134')||!after.includes('"stable":1.2000')||
         after.includes('ad-event')||after.includes('ad-archive')||!['story','archive','/lab/read','/lab/picture','/lab/comments'].every(x=>after.includes(x)))mismatches++;
     }else{
      const expected=orig.split(/(?<=\n)/).filter(line=>!line.includes('"id":"ad-event"')&&!line.includes('"id":"ad-archive"')).join('');
      if(after!==expected)mismatches++;
     }
     if(r.status!==200||hdr(r,'etag')!==undefined||hdr(r,'last-modified')!==undefined||
        hdr(r,'cache-control')!=='no-store'||hdr(r,'vary')!==hdr(o,'vary')||
        hdr(r,'content-encoding')!==hdr(o,'content-encoding')||Number(hdr(r,'content-length'))!==r.body.length)mismatches++;
    }
   }
  })()));
  }finally{await lab.close();}
  const stats=lab.stats(),audit=lab.telemetry();
  let telemetryMismatch=0;
  for(const r of rows){
   const a=lab.inspect(r.id);
   if(!a)telemetryMismatch++;
   else if(r.want==='disconnect'){if(a.peer!=='disconnect')telemetryMismatch++;}
   else if(a.peer!=='complete'||a.ingress!=='accepted'||a.decision!==r.want||a.delivery!=='finished'||
      ((r.want==='changed'||r.want==='exact-pass')&&a.source!=='complete'))telemetryMismatch++;
  }
  const bounds=stats.pool.peakActive<=cap.maxActive&&stats.pool.peakQueued<=cap.maxQueued&&stats.pool.peakReservedBytes<=cap.maxBytes;
  const drained=stats.pool.active===0&&stats.pool.queued===0&&stats.pool.reservedBytes===0&&stats.pool.timers===0&&stats.sockets.origin===0&&stats.sockets.gateway===0;
  results.push({version,requests:rows.length,counts:ts,stats,audit,telemetryMismatch,bounds,drained});
 }
 }finally{clearInterval(sampler);}
 sample();
 latency.sort((a,b)=>a-b);const pct=q=>+latency[Math.ceil(q*latency.length)-1].toFixed(3);
 const usage=process.cpuUsage(cpu);
 const ok=!mismatches&&!unexpectedUnavailable&&!unreportedUnavailable&&!protectedMismatches&&results.every(x=>x.requests===192&&x.bounds&&x.drained&&x.telemetryMismatch===0&&x.counts.changed===16&&x.counts.exactPass===128&&x.counts.declaredUnavailable===32&&x.counts.clientDisconnect===16);
 console.log(JSON.stringify({ok,node:process.version,platform:process.platform,arch:process.arch,elapsedMs:+(performance.now()-t).toFixed(3),
  requests:latency.length,concurrency:4,frozenCases:12,testedBudget:cap,results,mismatches,unexpectedUnavailable,unreportedUnavailable,protectedMismatches,
  latencyMs:{p50:pct(.5),p95:pct(.95),p99:pct(.99)},memory:{sampleCount:samples,peakSampledBytes:peak,finalBytes:process.memoryUsage(),maxRSSKiB:process.resourceUsage().maxRSS},
  cpuMs:{user:usage.user/1000,system:usage.system/1000}},null,2));
 if(!ok)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
