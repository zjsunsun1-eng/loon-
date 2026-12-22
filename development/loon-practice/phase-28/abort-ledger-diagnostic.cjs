'use strict';
// Actual localhost diagnostic; never infer peer observation from decision counts.
const {startBudgetGateway}=require('./budget-gateway-large.cjs');
(async()=>{
 const g=await startBudgetGateway({budget:{maxActive:2,maxQueued:1,maxBytes:131072,timeoutMs:100},
  lanes:{regular:{maxActive:1,maxQueued:0,maxBytes:65536},fault:{maxActive:1,maxQueued:1,maxBytes:65536}}});
 const all={observedUnavailable:0,clientAborted:0,other:0};
 for(let group=0;group<12;group++){
  await Promise.all(Array.from({length:20},(_,i)=>{
   const c=new AbortController(),timer=setTimeout(()=>c.abort(),3+i%9);
   return g.request('stall',{signal:c.signal}).then(x=>{clearTimeout(timer);if(x.ok&&[502,503].includes(x.status))all.observedUnavailable++;else if(!x.ok&&x.reason==='client-abort')all.clientAborted++;else all.other++;});
  }));
 }
 await new Promise(resolve=>setTimeout(resolve,120));
 await g.close();
 const server=g.stats();
 console.log(JSON.stringify({scope:'diagnostic only: caller cancel vs server decision, requests may be aborted before origin/gateway receive them; no exact per-id attribution',all,server},null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
