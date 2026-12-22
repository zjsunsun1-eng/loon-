'use strict';
const {Worker}=require('node:worker_threads');
const makeWorkerCode=()=>('('+function lane(){
 const {workerData,parentPort}=require('node:worker_threads'),{performance}=require('node:perf_hooks');
 let mod;
 if(workerData.source){mod={exports:{}};Function('require','module',workerData.source)(require,mod);}
 const {createAuditLedger}=mod?mod.exports:require(workerData.path);
 const audit=createAuditLedger({capacity:1024});
 const record={label:'demo-01',stage:'inspect',outcome:'ok',count:3,elapsedMs:12};
 const invalid={...record,ignored:'never-log'};
 const samples=new Float64Array(10000), start=performance.now();
 let total=0,accepted=0,rejected=0,failures=0,heapHigh=0;
 for(;;){
  const begin=performance.now(), valid=total%4!==0;
  const d=audit.append(valid?record:invalid);
  samples[total++%samples.length]=performance.now()-begin;
  if(valid){accepted++;if(d.status!=='accepted'||d.seq!==accepted)failures++;}
  else{rejected++;if(d.status!=='rejected'||d.reason!=='invalid-event')failures++;}
  if(total%4096===0){
   const st=audit.stats();
   const last=audit.snapshot().at(-1);
   if(st.accepted!==accepted||st.rejected!==rejected||st.evicted!==accepted-st.size||st.retainedCount!==3*st.size||st.size!==Math.min(1024,accepted)||last?.seq!==accepted)failures++;
   heapHigh=Math.max(heapHigh,process.memoryUsage().heapUsed);
   if(performance.now()-start>=workerData.duration)break;
  }
 }
 parentPort.postMessage({total,accepted,rejected,failures,heapHigh,stats:audit.stats(),samples:Array.from(samples.subarray(0,Math.min(samples.length,total)))});
}.toString()+')()');
(async()=>{
 const start=performance.now(),duration=Number(process.argv[2]||15)*1000, workers=Number(process.argv[3]||4), source=process.env.P23_SOURCE;
 const path=source?null:require.resolve('./audit-ledger.cjs');
 const create=()=>new Promise((resolve,reject)=>{
  let result;
  const w=new Worker(makeWorkerCode(),{eval:true,workerData:{source,path,duration}});
  w.once('message',m=>{result=m;});
  w.once('error',reject);
  w.once('exit',c=>c===0&&result?resolve(result):reject(Error('worker-failed')));
 });
 const rows=await Promise.all(Array.from({length:workers},create));
 const all=rows.flatMap(s=>s.samples).sort((a,b)=>a-b);
 const pct=q=>+all[Math.ceil(all.length*q)-1].toFixed(6);
 const sum=k=>rows.reduce((n,s)=>n+s[k],0);
 console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,workers,
   elapsedMs:+(performance.now()-start).toFixed(3),total:sum('total'),accepted:sum('accepted'),rejected:sum('rejected'),
   failures:sum('failures'),workersAfterExit:0,processMaxRSSKiB:process.resourceUsage().maxRSS,
   maxSampledWorkerHeapBytes:Math.max(...rows.map(s=>s.heapHigh)),totalsPerRing:rows.map(s=>s.stats),
   latencyMs:{samples:all.length,p50:pct(.5),p95:pct(.95),p99:pct(.99)}
 },null,2));
 if(sum('failures'))process.exitCode=1;
})().catch(e=>{console.error(e.message);process.exitCode=1;});
