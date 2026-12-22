'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {setTimeout:sleep}=require('node:timers/promises');
const {startBudgetGateway}=require(resolve(process.argv[2]));
const REPORT=[];
const test=async(name,f)=>{try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const hv=(r,k)=>r.headers.filter(([n])=>n.toLowerCase()===k).map(([,v])=>v);
const outcome=(r,x)=>{assert.equal(r.ok,true,r.reason);assert.deepEqual(hv(r,'x-lab-outcome'),[x]);};
function unavailable(r,status){outcome(r,'unavailable');assert.equal(r.status,status);assert.equal(r.body.length,0);assert.deepEqual(hv(r,'cache-control'),['no-store']);}
async function poll(check,lim=350){const start=Date.now();do{if(check())return;await sleep(3);}while(Date.now()-start<lim);assert(check(),'expected resource activity not observed');}
(async()=>{
 const opts={
  budget:{maxActive:2,maxQueued:1,maxBytes:393216,timeoutMs:200},
  lanes:{regular:{maxActive:1,maxQueued:1,maxBytes:262144},fault:{maxActive:1,maxQueued:0,maxBytes:131072}},
 };
 await test('own planned fault saturation does not affect ordinary lane; unavailable provenance matches safe counts',async()=>{
  const box=await startBudgetGateway(opts);
  try{
   const stall=box.request('stall',{timeoutMs:900,maxBytes:131072});
   await poll(()=>box.stats().lanes.fault.active===1);
   const saturated=await box.request('stall',{timeoutMs:900,maxBytes:131072});
   unavailable(saturated,503);assert.deepEqual(hv(saturated,'x-lab-reason'),['queued:capacity']);
   const good=await box.request('plain',{timeoutMs:900,maxBytes:131072});
   outcome(good,'changed');assert.equal(good.status,200);assert(good.body.length>0);assert.deepEqual(hv(good,'x-lab-reason'),[]);
   const failed=await stall;unavailable(failed,502);
   const a=hv(failed,'x-lab-reason');assert.equal(a.length,1);assert(/^[a-z-]+:[a-z-]+$/.test(a[0]));
   assert(!JSON.stringify(failed.headers).includes('127.0.0.1'));
   await poll(()=>box.stats().pool.active===0&&box.stats().pool.reservedBytes===0);
   const stats=box.stats();
   assert.equal(stats.reasons['queued:capacity'],1);assert.equal(stats.reasons[a[0]],1);
   assert.equal(Object.values(stats.reasons).reduce((x,y)=>x+y,0),2);
   assert.equal(stats.lanes.regular.peakActive,1);assert.equal(stats.lanes.fault.peakActive,1);
  }finally{await box.close();}
 });
 await test('truncation is no-replay with observable provenance; later protected complete and normal stay correctly scoped',async()=>{
  const box=await startBudgetGateway(opts);
  try{
   const bad=await box.request('truncate',{timeoutMs:900,maxBytes:131072});
   unavailable(bad,502);
   const a=hv(bad,'x-lab-reason');assert.equal(a.length,1);assert(box.stats().reasons[a[0]]===1);
   const p=await box.request('private',{timeoutMs:900,maxBytes:131072});
   const baseline=await box.originRequest('private',{timeoutMs:900,maxBytes:131072});
   outcome(p,'pass');assert.equal(p.status,200);assert.deepEqual(p.body,baseline.body);assert.deepEqual(hv(p,'x-lab-reason'),[]);
   const c=await box.request('plain',{timeoutMs:900,maxBytes:131072});outcome(c,'changed');
   await poll(()=>box.stats().pool.active===0&&box.stats().pool.queued===0&&box.stats().pool.reservedBytes===0);
   assert.deepEqual(Object.values(box.stats().reasons),[1]);
  }finally{await box.close();}
 });
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});

