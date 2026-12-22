'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const z=require('node:zlib');
const {setTimeout:sleep}=require('node:timers/promises');
const {startBudgetGateway}=require(resolve(process.argv[2]));
const REPORT=[];
const test=async(name,f)=>{try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const h=(r,k)=>r.headers.filter(p=>String(p[0]).toLowerCase()===k).map(p=>p[1]);
const good=(r,s)=>{assert.equal(r.ok,true,r.reason);assert.equal(r.status,s);assert(Buffer.isBuffer(r.body));};
const outcome=(r,s)=>assert.deepEqual(h(r,'x-lab-outcome'),[s]);
function emptyFailure(r,status){good(r,status);outcome(r,'unavailable');assert.equal(r.body.length,0);assert.deepEqual(h(r,'cache-control'),['no-store']);}
function decode(r){
 let b=r.body;for(const code of h(r,'content-encoding').flatMap(h=>h.split(',').map(s=>s.trim().toLowerCase())).reverse()){
  if(code==='gzip')b=z.gunzipSync(b);else if(code==='deflate')b=z.inflateSync(b);else if(code==='br')b=z.brotliDecompressSync(b);else assert.equal(code,'identity');
 }return b;
}
function count(r){const doc=JSON.parse(decode(r).toString('utf8'));return doc.cards.length+(doc.side?.cards?.length||0);}
function comparePass(g,a){
 assert.equal(g.status,a.status);outcome(g,'pass');assert.deepEqual(g.body,a.body);
 for(const key of ['content-encoding','content-range','location','etag'])assert.deepEqual(h(g,key),h(a,key),key);
}
async function wait(f,ms=150){const at=Date.now()+ms;do{if(f())return;await sleep(3);}while(Date.now()<at);assert(f(),'expected gateway state not observed');}
const watchdog=setTimeout(()=>{console.error('gateway blind fixture stalled');process.exit(1);},6000);
(async()=>{
 await test('ordinary and large multilayer complete responses transform without losing same-stack evidence',async()=>{
  const box=await startBudgetGateway();
  try{
   for(const kind of ['plain','large-multi']){
    const [up,got]=await Promise.all([box.originRequest(kind),box.request(kind)]);
    good(up,200);good(got,200);outcome(got,'changed');
    assert.deepEqual(h(got,'content-length'),[String(got.body.length)]);
    assert.deepEqual(h(got,'content-encoding'),h(up,'content-encoding'));
    assert.deepEqual(h(got,'cache-control'),['no-store']);assert(count(got)<count(up));
   }
  }finally{await box.close();}
 });
 await test('conditional, HEAD, partial and redirect complete observations remain exact original wire bodies',async()=>{
  const box=await startBudgetGateway();
  try{
   const specs=[['etag',{method:'HEAD'},200],['etag',{headers:{'If-None-Match':'"origin-v1"'}},304],['partial',{},206],['redirect',{},302],['private',{},200]];
   for(const [kind,opts,status] of specs){
    const [up,got]=await Promise.all([box.originRequest(kind,opts),box.request(kind,opts)]);
    assert.equal(up.ok,true,up.reason);assert.equal(got.ok,true,got.reason);
    good(up,status);good(got,status);
    comparePass(got,up);
   }
  }finally{await box.close();}
 });
 await test('small positive socket concurrency distinguishes overload from timeout and reclaims physically',async()=>{
  const box=await startBudgetGateway({budget:{maxActive:1,maxQueued:1,maxBytes:524288,timeoutMs:450}});
  try{
   const active=box.request('stall',{timeoutMs:1300,maxBytes:131072});
   await wait(()=>box.stats().pool.active===1);
   const pending=box.request('plain',{timeoutMs:1300,maxBytes:131072});
   await wait(()=>box.stats().pool.queued===1);
   const overloaded=await box.request('plain',{timeoutMs:1300,maxBytes:131072});
   emptyFailure(overloaded,503);
   const done=await active;emptyFailure(done,502);
   const queued=await pending;assert.equal(queued.ok,true,queued.reason);assert([200,502].includes(queued.status));
   if(queued.status===200){outcome(queued,'changed');assert(queued.body.length>0);}else emptyFailure(queued,502);
   await wait(()=>box.stats().pool.active===0&&box.stats().pool.queued===0&&box.stats().pool.reservedBytes===0,350);
   const fresh=await box.request('plain',{timeoutMs:1300,maxBytes:131072});
   good(fresh,200);outcome(fresh,'changed');
  }finally{await box.close();}
 });
 await test('abort client and oversize complete-or-unavailable do not replay a partial body or poison later request',async()=>{
  const box=await startBudgetGateway({budget:{maxActive:2,maxQueued:2,maxBytes:524288,timeoutMs:500}});
  try{
   const ctrl=new AbortController();
   const p=box.request('stall',{signal:ctrl.signal,timeoutMs:900,maxBytes:131072});
   await wait(()=>box.stats().pool.active>=1);
   ctrl.abort();const aborted=await p;assert.equal(aborted.ok,false);assert(!Object.hasOwn(aborted,'body'));
   const tiny=await box.request('plain',{timeoutMs:900,maxBytes:8});
   if(tiny.ok)emptyFailure(tiny,502);else assert(!Object.hasOwn(tiny,'body'));
   await wait(()=>box.stats().pool.active===0&&box.stats().pool.reservedBytes===0,350);
   const next=await box.request('plain',{timeoutMs:900,maxBytes:131072});good(next,200);outcome(next,'changed');
  }finally{await box.close();}
 });
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>clearTimeout(watchdog));
