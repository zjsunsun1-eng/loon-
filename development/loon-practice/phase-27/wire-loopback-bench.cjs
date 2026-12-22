'use strict';
const {performance}=require('node:perf_hooks');
const {startLab,collectLab}=require('./wire-loopback.cjs');
const variants=['plain','chunked','gzip','deflate','br','multi','duplicate','bad','etag','empty','range','redirect','truncated','stall'];
const observe=kind=>kind!=='stall'&&kind!=='truncated';
async function run(){
 const duration=Number(process.argv[2]||8), concurrency=Number(process.argv[3]||8);
 const includeEnvelope=process.argv.includes('--envelope');
 const module=includeEnvelope?require('./envelope.cjs'):null;
 const conf=module?.fixtureConfig();
 const h=await startLab(), sample=new Float64Array(10000);
 let total=0,failures=0,transportFailures=0,changed=0;
 const start=performance.now(),cpu=process.cpuUsage();
 try{
  await Promise.all(Array.from({length:concurrency},async (_,i)=>{
   for(let j=0;performance.now()-start<duration*1000;j++){
    const kind=variants[(j+i)%variants.length],t=performance.now();
    const r=await collectLab(h.port,kind,{timeoutMs:kind==='stall'?30:1000});
    if((r.status==='observed')!==observe(kind))failures++;
    if(r.status==='unavailable'){
     transportFailures++;
     if(r.reason!==(kind==='stall'?'timeout':'incomplete'))failures++;
    }else if(module){
     const result=module.transformEnvelope(r.input,conf);
     if(result.changed)changed++;
     const should=['plain','chunked','gzip','deflate','br','multi','etag'].includes(kind);
     if(result.changed!==should||(!should&&(result.body!==r.input.body||result.headers!==r.input.headers)))failures++;
    }
    sample[total++%sample.length]=performance.now()-t;
   }
  }));
 }finally{await h.close();}
 await new Promise(setImmediate);
 const ms=performance.now()-start,usage=process.cpuUsage(cpu),counts=h.counts();
 const xs=Array.from(sample.subarray(0,Math.min(sample.length,total))).sort((a,b)=>a-b);
 const p=q=>+(xs[Math.ceil(xs.length*q)-1]||0).toFixed(3);
 console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,scope:includeEnvelope?'HTTP wire plus approved transform':'HTTP wire only',elapsedMs:+ms.toFixed(3),concurrency,total,transportFailures,checkedTransformChanges:changed,
   failures,counts,cpuMs:{user:usage.user/1000,system:usage.system/1000},processMaxRssKiB:process.resourceUsage().maxRSS,
   latencyMs:{samples:xs.length,p50:p(.5),p95:p(.95),p99:p(.99)}},null,2));
 if(failures||!total||counts.openSockets)process.exitCode=1;
}
run().catch(e=>{console.error(e);process.exitCode=1;});
