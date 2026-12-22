'use strict';
/* Offline, synthetic experiment: no sockets, remote scripts, credentials or Loon modification. */
const assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');
const {editList}=require('../phase-13/data/data-policy.cjs');
const limits={bodyBytes:512*1024,deadlineMs:1000};
const place={tag:'lab-ad',protected:false};
const controls=Array.from({length:512},(_,i)=>({id:i,t:'文'.repeat(60)}));
const wanted=JSON.stringify({items:controls,tail:13});
const incoming=JSON.stringify({items:[...controls,place],tail:13});
const identify=x=>x?.tag==='lab-ad'&&x.protected===false;
function apply(body){return editList(body,['items'],identify).body;}
function validateResult(body,want){return typeof body==='string'&&Buffer.byteLength(body)<=limits.bodyBytes&&body===want;}
if(!isMainThread) {
  if(workerData?.fault==='exit'){process.exit(18);}
  if(workerData?.fault==='timeout'){setTimeout(()=>parentPort.postMessage('late result'),4000); }
  else if(workerData?.fault==='wrong'){parentPort.postMessage('wrong result');}
  else if(workerData?.fault==='once'){parentPort.postMessage(apply(workerData.body));}
  else parentPort.on('message',({id,body})=>{
    try{parentPort.postMessage({id,body:apply(body)});}
    catch{parentPort.postMessage({id,body});}
  });
} else {
  // Keep original in the caller; settle once; wait until isolated worker exits before returning.
  async function supervised(body,fault) {
    const worker=new Worker(__filename,{workerData:{body,fault}});
    let done=false,timer;
    return new Promise(resolve=>{
      const settle=(tag,value)=>{
        if(done)return;
        done=true; clearTimeout(timer);
        worker.terminate().then(()=>resolve({tag,body:value}),()=>resolve({tag:'cleanup-error',body}));
      };
      timer=setTimeout(()=>settle('worker-deadline',body),limits.deadlineMs);
      worker.once('message',x=>validateResult(x,wanted)?settle('changed',x):settle('invalid-result',body));
      worker.once('error',()=>settle('worker-error',body));
      worker.once('exit',()=>settle('worker-exit',body));
    });
  }
  async function simulatedSource(deadline=20) {
    // Simulate late completion with local timers; absolutely no HTTP/network I/O.
    let pending,timer,completed=0;
    const out=await new Promise(resolve=>{
      timer=setTimeout(()=>{clearTimeout(pending);resolve({tag:'source-deadline',body:incoming});},deadline);
      pending=setTimeout(()=>{completed++;clearTimeout(timer);resolve({tag:'source-ok',body:wanted});},deadline*6);
    });
    await new Promise(r=>setTimeout(r,deadline*6+5));
    return {...out,lateCompletions:completed};
  }
  const elapsed=(start)=>performance.now()-start;
  async function concurrent(width,each) {
    let failures=0,heap=0,sampledRss=0;
    const samples=[], start=performance.now(),workers=[];
    try {
      const lanes=Array.from({length:width},(_,slot)=>{
        const w=new Worker(__filename);workers.push(w);
        return new Promise((resolve,reject)=>{
          let next=0, timeout,t0,fin=false;
          const stop=(err)=>{if(fin)return;fin=true;clearTimeout(timeout);err?reject(err):resolve();};
          w.once('error',stop);
          w.once('exit',()=>stop(new Error('pool worker ended before lane completion')));
          function request(){
            if(next===each){stop();return;}
            const id=slot*each+next, body=next%7===0?'{"items":[':incoming;
            t0=performance.now();
            timeout=setTimeout(()=>stop(new Error('pool deadline')),limits.deadlineMs*4);
            w.postMessage({id,body});
          }
          w.on('message',out=>{
            if(fin)return;
            clearTimeout(timeout);
            const id=slot*each+next;
            samples.push(elapsed(t0));
            if(out.id!==id ||out.body!==(next%7===0?'{"items":[':wanted))failures++;
            if((next&7)===0){const m=process.memoryUsage();heap=Math.max(heap,m.heapUsed);sampledRss=Math.max(sampledRss,m.rss);}
            next++;request();
          });
          // Compare steady-state delivery; do not include creation time in per-call benchmark.
          w.once('online',request);
        });
      });
      await Promise.all(lanes);
    }finally{
      await Promise.all(workers.map(w=>w.terminate()));
    }
    samples.sort((a,b)=>a-b);
    const q=x=>samples[Math.ceil(x*samples.length)-1];
    return {width,attempts:samples.length,failures,failureRate:failures/samples.length,elapsedMs:elapsed(start),
      p50Ms:q(.5),p95Ms:q(.95),p99Ms:q(.99),parentSampledHeapBytes:heap,
      processSampledRssBytes:sampledRss,processLifetimeMaxRssKiB:process.resourceUsage().maxRSS};
  }
  async function main() {
    const failures=[];
    for(const [fault,tag] of [['timeout','worker-deadline'],['exit','worker-exit'],['wrong','invalid-result']]){
      const result=await supervised(incoming,fault);
      assert.deepEqual(result,{tag,body:incoming});
      assert.deepEqual(await supervised(incoming,'once'),{tag:'changed',body:wanted});
      failures.push({fault,tag,original:true,nextHealthy:true});
    }
    const remote=await simulatedSource();assert.deepEqual(remote,{tag:'source-deadline',body:incoming,lateCompletions:0});
    const a=await concurrent(1,480),b=await concurrent(4,120);
    assert.equal(a.failures+b.failures,0);
    console.log(JSON.stringify({schema:1,scope:'synthetic Node workers and simulated missing source; not Loon, live network or device',
      environment:{node:process.version,platform:process.platform,arch:process.arch},bodyBytes:Buffer.byteLength(incoming),
      resourceNotes:'fixed 1 or 4 inflight messages; per-phase process RSS sampled and process-lifetime high-water cumulative; main-thread heap excludes worker-isolate heap; latency includes local message copy and queues',
      injected:failures,simulatedSource:{tag:remote.tag,original:true,lateCompletions:0},parallel:[a,b]},null,2));
  }
  if(require.main===module)main().catch(err=>{console.error('offline resilience contract failed:',err.code??err.name);process.exitCode=1;});
}
