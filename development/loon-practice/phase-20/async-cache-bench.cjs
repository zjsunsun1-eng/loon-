'use strict';
// Real Node timer/cache stress using owned synthetic values. No sockets or storage.
const assert=require('node:assert/strict'),os=require('node:os');
const {performance}=require('node:perf_hooks');
const {createAsyncCache}=require('./async-cache.cjs');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function main([mode='burst',msText]){
 const duration=msText===undefined?(mode==='soak'?15000:4500):Number(msText);
 if(!['burst','soak'].includes(mode)||!Number.isSafeInteger(duration)||duration<1000||duration>60000)
  throw Error('usage: [burst|soak] [1000..60000 ms]');
 const CAP=16,cache=createAsyncCache({ttlMs:40,timeoutMs:60,maxEntries:48,maxInFlight:CAP,maxValueBytes:2048});
 const width=mode==='burst'?512:224,slots=mode==='burst'?32:24;
 const ring=new Float64Array(10000),outcomes=Object.create(null),actual=new Set();
 let requests=0,duplicateCalls=0,callCount=0,orphans=0,aborts=0,mismatches=0,waves=0,scope=0,peakLive=0;
 let peakHeap=0,peakRss=0,peakEntries=0,peakReported=0,maxDrain=0;
 const now=performance.now.bind(performance),started=now(),initial=process.memoryUsage();
 const sample=()=>{
  const m=process.memoryUsage(),s=cache.stats();
  peakHeap=Math.max(peakHeap,m.heapUsed);peakRss=Math.max(peakRss,m.rss);
  peakEntries=Math.max(peakEntries,s.entries);peakReported=Math.max(peakReported,s.inFlight);maxDrain=Math.max(maxDrain,s.draining);
  if(s.inFlight>CAP||s.draining<0||s.entries>48) mismatches++;
 };
 while(now()-started<duration){
  const wave=++waves;
  // Small repeating window distinguishes warm hits from flights and avoids unbounded synthetic key handling.
  const batchScope=scope;
  const rotates=wave%17===0;
  const jobs=Array.from({length:width},(_,i)=>{
   const id=i%slots, key='demo-'+((Math.floor(wave/4)%8)*slots+id), stamp=now();
   return cache.get(key,({key:k,generation,signal})=>{
    const idKey=generation+':'+k, callToken={};
    if([...actual].some(x=>x.idKey===idKey&&!x.signal.aborted))duplicateCalls++;
    const tracked={idKey,signal,callToken};actual.add(tracked);callCount++;
    peakLive=Math.max(peakLive,actual.size);
    if(actual.size>CAP)mismatches++;
    signal.addEventListener('abort',()=>{aborts++;},{once:true});
    // Selected flights intentionally ignore abort briefly; retained slots exercise the real bound.
    const slow=mode==='soak'&&wave%11===0&&id%5===0;
    return delay(slow?105:2+(id%4)).then(()=>{
     if(wave%9===0&&id%6===0)throw Error('deliberate synthetic failure');
     return generation+':'+k;
    }).finally(()=>{if(!actual.delete(tracked))orphans++;});
   }).then(r=>{
    ring[(requests++)%ring.length]=now()-stamp;
    outcomes[r.status]=(outcomes[r.status]??0)+1;
    if(r.status==='hit'||r.status==='loaded'){
     if(r.value!==batchScope+':'+key)mismatches++;
    }else if(!['timeout','error','busy','stale-generation'].includes(r.status))mismatches++;
   });
  });
  const bump=rotates?delay(1).then(()=>{assert.equal(cache.setGeneration(++scope),true);}):Promise.resolve();
  sample();await Promise.all([...jobs,bump]);sample();
  if(mode==='soak')await delay(2);
 }
 const finished=now(),deadline=finished+2500;
 while((actual.size!==0||cache.stats().inFlight!==0)&&now()<deadline){await delay(4);sample();}
 const drained=now();
 assert.equal(cache.close(),true);
 const after=cache.stats(),last=process.memoryUsage();
 const retained=actual.size;
 const terminalIssues=mismatches+orphans+duplicateCalls+retained+after.entries+after.inFlight+after.joinable+after.draining;
 const sorted=Array.from(ring.slice(0,Math.min(requests,ring.length))).sort((a,b)=>a-b);
 const q=k=>sorted[Math.ceil(sorted.length*k)-1];
 console.log(JSON.stringify({
  scope:'synthetic local Node timers, not network or Loon',mode,environment:{node:process.version,platform:process.platform,arch:process.arch,cpu:os.cpus()[0]?.model},
  durationTargetMs:duration,elapsedMs:finished-started,drainMs:drained-finished,width,waves,requests,
  measuredLastSamples:sorted.length,p50Ms:q(.5),p95Ms:q(.95),p99Ms:q(.99),outcomes,callCount,aborts,
  independentlyObservedPeakOutstanding:peakLive,maxInFlight:CAP,peakEntries,peakReported,maxDrain,
  mismatches,duplicateCalls,orphans,retained,after,terminalIssues,
  memory:{processLifetimeHighWaterKiB:process.resourceUsage().maxRSS,sampledHeapMaxBytes:peakHeap,sampledRssMaxBytes:peakRss,
    heapBeforeBytes:initial.heapUsed,heapAfterBytes:last.heapUsed,
    note:'RSS process high-water KiB on Linux; includes test harness. Heap is sampled without forced GC. Zero retained logical work is not proof of no native leak.'}
 },null,2));
 if(terminalIssues!==0||!outcomes.loaded||!outcomes.hit||!outcomes.busy||!outcomes['stale-generation']||mode==='soak'&&!outcomes.timeout)
  process.exitCode=2;
}
if(require.main===module)main(process.argv.slice(2)).catch(err=>{console.error(err.name+': '+err.message);process.exitCode=1});
module.exports={main};
