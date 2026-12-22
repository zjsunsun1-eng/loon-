'use strict';
const Async=require('./async-lifecycle.js'),{performance}=require('node:perf_hooks'),assert=require('node:assert/strict');
const duration=20000,batchSize=96,times=[];
let timers=new Set(),external=new Set(),calls=0,disposed=0,attempts=0,fails=0,deadlines=0,replaced=0,duplicates=0,peakPending=0,batches=0;
const sched={now:()=>performance.now(),set(ms,fn){let id=setTimeout(()=>{timers.delete(id);fn();},Math.ceil(ms)+2);timers.add(id);return id;},clear(id){clearTimeout(id);timers.delete(id);}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function job(i){
 let start=performance.now(),done=0,original={id:i},mode=i%4;
 return new Promise(resolve=>{
  Async.start({original,generation:0,readGeneration:()=>0,deadlineMs:20,scheduler:sched,maxAttempts:1,
   transport(attempt,reply){
    attempts++;
    let h;
    if(mode===0){reply(null,{kind:'replace',value:'view'});reply(null,{kind:'replace',value:'duplicate'});}
    else if(mode===1){h=setTimeout(()=>{external.delete(h);reply(null,{kind:'replace',value:'view'});},2);external.add(h);}
    else if(mode===2){reply(Error('synthetic failure'));}
    return ()=>{disposed++;if(h){clearTimeout(h);external.delete(h);}};
   },complete(out){
    calls++;done++;if(done>1){duplicates++;fails++;}
    if(out.kind==='replace'){replaced++;if(mode>1||out.value!=='view')fails++;}
    else{if(out.value!==original)fails++;if(out.reason==='deadline')deadlines++;if(mode===2&&out.reason!=='transport-error'&&out.reason!=='deadline')fails++;}
    times.push(performance.now()-start);resolve();
   }
  });
 });
}
(async()=>{let start=performance.now();while(performance.now()-start<duration){
 await Promise.all(Array.from({length:batchSize},(_,i)=>job(batches*batchSize+i)));
 batches++;peakPending=Math.max(peakPending,timers.size+external.size);if(timers.size||external.size)fails++;
 }
 await sleep(30);const elapsed=performance.now()-start;times.sort((a,b)=>a-b);
 if(calls!==batches*batchSize||disposed!==attempts||duplicates||timers.size||external.size)fails++;
 const q=p=>+times[Math.ceil(times.length*p)-1].toFixed(3);
 const result={node:process.version,platform:process.platform,synthetic:true,wallSeconds:+(elapsed/1000).toFixed(3),batchSize,batches,calls,attempts,disposed,deadlines,replaced,duplicates,failures:fails,p50ms:q(.5),p95ms:q(.95),p99ms:q(.99),peakProcessRSSKiB:process.resourceUsage().maxRSS,retainedAfterBatchPeak:peakPending,remainingTimers:timers.size,remainingTransportTimers:external.size};
 console.log(JSON.stringify(result,null,2));if(fails)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
