'use strict';
const T=require('node:test'),A=require('node:assert/strict'),z=require('node:zlib');
const {createBudget}=require('./resource-budget.cjs');
const {startBudgetGateway,BODY,LARGE}=require('./budget-gateway.cjs');
const hd=(r,k)=>r.headers.find(([n])=>n.toLowerCase()===k)?.[1];
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
T('FIFO accepted and constrained across bytes and slots',async()=>{
 const b=createBudget({maxActive:1,maxQueued:2,maxBytes:6}), started=[];
 let finish;const first=b.run(2,()=>{started.push(1);return new Promise(ok=>{finish=ok;});});
 const second=b.run(2,()=>started.push(2)), third=b.run(2,()=>started.push(3));
 A.deepEqual(await b.run(1,()=>0),{status:'unavailable',reason:'capacity'});
 A.deepEqual([b.stats().active,b.stats().queued,b.stats().reservedBytes],[1,2,6]);
 finish(9);A.deepEqual(await first,{status:'ok',value:9});await Promise.all([second,third]);
 await b.drain();A.deepEqual(started,[1,2,3]);A.equal(b.stats().reservedBytes,0);A.equal(b.stats().timers,0);
});
T('deadline outcomes and delayed physical release are separate',async()=>{
 const b=createBudget({maxActive:1,maxQueued:1,maxBytes:10,timeoutMs:30});let finish,called=false,workerSignal;
 const first=b.run(6,s=>{workerSignal=s;return new Promise(ok=>{finish=ok;});});
 const queued=b.run(4,()=>{called=true;});
 A.equal((await first).reason,'timeout');A.equal((await queued).reason,'timeout');A.equal(called,false);
 A.equal(workerSignal.aborted,true);A.equal(b.stats().reservedBytes,6);A.equal(b.stats().timers,0);
 let drained=false;b.drain().then(()=>{drained=true;});await Promise.resolve();A.equal(drained,false);
 finish('late');await b.drain();A.equal(b.stats().reservedBytes,0);
});
T('abort cannot be hidden by earlier abort listener; late reject is cleaned once',async()=>{
 const b=createBudget(), ctrl=new AbortController();let reject;
 ctrl.signal.addEventListener('abort',e=>e.stopImmediatePropagation());
 const r=b.run(5,()=>new Promise((_,no)=>{reject=no;}),{signal:ctrl.signal});
 await Promise.resolve();ctrl.abort();A.equal((await r).reason,'aborted');
 A.equal(b.stats().reservedBytes,5);reject(Error('late'));await b.drain();A.equal(b.stats().reservedBytes,0);
});
T('close cancels queued jobs and awaits a cooperating active job',async()=>{
 const b=createBudget({maxActive:1,maxQueued:1});let called=false;
 const a=b.run(1,s=>new Promise(ok=>s.addEventListener('abort',ok,{once:true})));
 const q=b.run(1,()=>{called=true;});await Promise.resolve();A.equal(b.close(),true);A.equal(b.close(),false);
 A.deepEqual([(await a).reason,(await q).reason],['closed','closed']);
 await b.drain();A.equal(called,false);A.equal(b.stats().timers,0);A.equal(b.stats().reservedBytes,0);
});
T('real double-hop: large and layered changed, exact protected originals, explicit unavailable',async t=>{
 const g=await startBudgetGateway();t.after(()=>g.close());
 const reference=b=>{
  const x=JSON.parse(b);x.cards=x.cards.filter(v=>v.kind!=='demo-promo'||v.pinned);x.side.cards=x.side.cards.filter(v=>v.kind!=='demo-promo');return x;
 };
 for(const [k,s,decode] of [['plain',BODY,b=>b],['large',LARGE,b=>b],['large-multi',LARGE,b=>z.gunzipSync(z.brotliDecompressSync(b))]]){
  const x=await g.request(k);
  A.equal(hd(x,'x-lab-outcome'),'changed',k);
  A.deepEqual(JSON.parse(decode(x.body)),reference(s));A.equal(Number(hd(x,'content-length')),x.body.length);
  A.equal(hd(x,'cache-control'),'no-store');
 }
 for(const [k,opt] of [['partial',{}],['bad',{}],['private',{}],['etag',{headers:{'If-None-Match':'"origin-v1"'}}],['etag',{method:'HEAD'}]]){
  const a=await g.originRequest(k,opt),b=await g.request(k,opt);
  A.equal(hd(b,'x-lab-outcome'),'pass');A.equal(b.status,a.status);A.deepEqual(b.body,a.body);
  for(const name of ['etag','content-encoding','content-range','cache-control'])A.equal(hd(b,name),hd(a,name));
 }
 for(const k of ['truncate','stall']){
  const x=await g.request(k);A.equal(x.status,502);A.equal(hd(x,'x-lab-outcome'),'unavailable');A.equal(x.body.length,0);
 }
 const good=await g.request('plain');A.equal(hd(good,'x-lab-outcome'),'changed');
});
T('real downstream disconnect and overload safely report or drain',async()=>{
 const g=await startBudgetGateway({budget:{maxActive:1,maxQueued:0,maxBytes:262144,timeoutMs:300}});
 try{
  const ctl=new AbortController();
  const held=g.request('stall',{signal:ctl.signal});await sleep(35);
  const out=await g.request('plain');A.equal(out.status,503);A.equal(hd(out,'x-lab-outcome'),'unavailable');
  ctl.abort();A.equal((await held).ok,false);
  for(let i=0;i<30&&g.stats().pool.active;i++)await sleep(5);
  A.equal(g.stats().pool.active,0);A.equal(hd(await g.request('plain'),'x-lab-outcome'),'changed');
 }finally{await g.close();}
 const done=g.stats();
 A.deepEqual(done.live,{origin:0,gateway:0});A.equal(done.pool.reservedBytes,0);A.equal(done.pool.timers,0);
 A.equal(done.outcomes.disconnected,1);
});
T('monotonic publication guard blocks a synchronous worker after deadline before timer callback',async()=>{
 const b=createBudget({timeoutMs:10});
 let safe=null;
 const x=await b.run(1,(_signal,mayPublish)=>{
  const stop=performance.now()+25;while(performance.now()<stop){}
  safe=mayPublish();return 'late';
 });
 A.equal(safe,false);A.equal(x.reason,'timeout');await b.drain();
});
