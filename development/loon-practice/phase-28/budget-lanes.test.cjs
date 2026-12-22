'use strict';
const T=require('node:test'),A=require('node:assert/strict');
const {startBudgetGateway,LARGE}=require('./budget-gateway-large.cjs');
const hp=(r,n)=>r.headers.find(([k])=>k.toLowerCase()===n)?.[1];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const budget={maxActive:4,maxQueued:6,maxBytes:655360,timeoutMs:240};
const lanes={regular:{maxActive:3,maxQueued:4,maxBytes:524288},fault:{maxActive:1,maxQueued:2,maxBytes:131072}};
T('fixture lane partitions cannot expand shared limits',async()=>{
 await A.rejects(startBudgetGateway({budget,lanes:{...lanes,fault:{...lanes.fault,maxActive:2}}}),RangeError);
 await A.rejects(startBudgetGateway({budget,lanes:{...lanes,fault:{...lanes.fault,maxBytes:131073}}}),RangeError);
});
T('live synthetic stalled origin cannot consume admitted regular lane slots; cleanup exact',async()=>{
 const g=await startBudgetGateway({budget,lanes});
 try{
  const held=[g.request('stall'),g.request('stall'),g.request('stall')];
  for(let i=0;i<30&&g.stats().lanes.fault.queued!==2;i++)await sleep(2);
  A.equal(g.stats().lanes.fault.active,1);A.equal(g.stats().lanes.fault.queued,2);
  A.equal(g.stats().lanes.regular.active,0);
  const [conditional,refusal]=await Promise.all([g.request('etag',{headers:{'If-None-Match':'"origin-v1"'}}),g.request('stall')]);
  A.equal(conditional.status,304);A.equal(hp(conditional,'x-lab-outcome'),'pass');
  A.equal(refusal.status,503);A.equal(hp(refusal,'x-lab-reason'),'queued:capacity');
  const r=await Promise.all(held);
  A.ok(r.every(x=>x.status===502&&hp(x,'x-lab-outcome')==='unavailable'));
  A.ok(r.some(x=>hp(x,'x-lab-reason')==='queued:timeout'));
  A.ok(r.some(x=>hp(x,'x-lab-reason')==='origin:timeout'));
 }finally{await g.close();}
 const s=g.stats();
 A.equal(LARGE.length,171668);A.deepEqual(s.live,{origin:0,gateway:0});
 for(const k of ['active','queued','reservedBytes','timers'])A.equal(s.pool[k],0);
 A.ok(s.pool.peakActive<=4&&s.pool.peakQueued<=6&&s.pool.peakReservedBytes<=655360);
 A.equal(s.outcomes.unavailable,Object.values(s.reasons).reduce((a,b)=>a+b,0));
});
