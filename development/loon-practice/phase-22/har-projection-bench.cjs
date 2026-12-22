'use strict';
const {Worker}=require('node:worker_threads');
function lane(){
 const {workerData, parentPort}=require('node:worker_threads');
 const {performance}=require('node:perf_hooks');
 let mod;
 if(workerData.source){mod={exports:{}};Function('module',workerData.source)(mod);}
 const {diagnoseHar}=mod?mod.exports:require(workerData.path);
 const routes=Array.from({length:64},(_,i)=>({id:'r'+i,host:'demo.test',path:'/lab/route-'+(i%32),method:'GET',kind:i<32?'script':'rewrite',enabled:i<32||i%2===0}));
 const options={routes,expected:'r0'};
 const entries=Array.from({length:2000},(_,i)=>({request:{method:'GET',url:'https://demo.test/lab/route-'+(i%32)},response:{status:200}}));
 const raw=JSON.stringify({log:{entries}}), wrong=raw.slice(0,-1);
 const started=performance.now(), tail=new Float64Array(2000);
 let total=0,bad=0,heapHigh=0;
 do{
  const t=performance.now();
  const report=diagnoseHar(total%8===0?wrong:raw,options);
  if(total%8===0?report.reason!=='invalid-json':report.status!=='ok'|| report.total!==2000||
     report.expected.observed!==63||report.expected.conflicted!==63||report.expected.selected!==0)bad++;
  tail[total++%tail.length]=performance.now()-t;
  if(total%8===0)heapHigh=Math.max(heapHigh,process.memoryUsage().heapUsed);
 }while(performance.now()-started<workerData.ms);
 parentPort.postMessage({total,bad,rawBytes:Buffer.byteLength(raw),heapHigh,tail:Array.from(tail.subarray(0,Math.min(tail.length,total)))});
}
(async()=>{
 const seconds=Number(process.argv[2]||15),lanes=Number(process.argv[3]||4),started=performance.now();
 const source=process.env.P22_SOURCE;
 const path=source?null:require.resolve('./har-projection.cjs');
 const make=()=>new Promise((resolve,reject)=>{
  let report;
  const w=new Worker('('+lane.toString()+')()',{eval:true,workerData:{ms:seconds*1000,source,path}});
  w.once('message',v=>{report=v;});
  w.once('error',reject);w.once('exit',c=>c===0&&report?resolve(report):reject(Error('worker-failed')));
 });
 const samples=await Promise.all(Array.from({length:lanes},make));
 const all=samples.flatMap(s=>s.tail).sort((a,b)=>a-b);
 const pct=q=>+all[Math.ceil(all.length*q)-1].toFixed(3);
 process.stdout.write(JSON.stringify({
   node:process.version, platform:process.platform, arch:process.arch, lanes,elapsedMs:+(performance.now()-started).toFixed(3),
   rawBytes:samples[0].rawBytes,total:samples.reduce((n,s)=>n+s.total,0),failures:samples.reduce((n,s)=>n+s.bad,0),
   openWorkersAfterDrain:0,processMaxRssKiB:process.resourceUsage().maxRSS,maxSampledPerWorkerHeapBytes:Math.max(...samples.map(s=>s.heapHigh)),
   latencyMs:{n:all.length,p50:pct(.5),p95:pct(.95),p99:pct(.99)}
 },null,2)+'\n');
 if(samples.some(s=>s.bad))process.exitCode=1;
})().catch(e=>{console.error(e.message);process.exitCode=1;});
