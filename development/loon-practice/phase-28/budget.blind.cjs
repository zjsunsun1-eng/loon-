'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {createBudget}=require(resolve(process.argv[2]));
const REPORT=[];
const test=async(name,f)=>{try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
function deferred(){let resolve,reject;const p=new Promise((a,b)=>{resolve=a;reject=b;});return {p,resolve,reject};}
async function checkpoints(){for(let i=0;i<16;i++)await Promise.resolve();}
const no=(x,reason)=>assert.deepEqual(x,{status:'unavailable',reason});
const yes=(x,value)=>assert.deepEqual(x,{status:'ok',value});
const unexpected=()=>{throw Error('must not dispatch');};
function clean(b){const s=b.stats();for(const k of ['active','queued','reservedBytes','timers'])assert.equal(s[k],0,k);}
const make=(over={})=>createBudget({maxActive:1,maxQueued:3,maxBytes:10,timeoutMs:600,...over});
const watchdog=setTimeout(()=>{console.error('budget blind fixture stalled');process.exit(1);},5000);
(async()=>{
 await test('active and queued share byte budget; FIFO and peak values accurate without dispatching rejects',async()=>{
  const b=make({maxQueued:2}), gates=[deferred(),deferred(),deferred()], observed=[];
  const p=[4,2,3].map((bytes,i)=>b.run(bytes,()=>{observed.push(i);return gates[i].p;}));
  await checkpoints();assert.deepEqual(observed,[0]);
  const s=b.stats();assert.equal(s.active,1);assert.equal(s.queued,2);assert.equal(s.reservedBytes,9);
  no(await b.run(2,unexpected),'capacity');no(await b.run(1,unexpected),'capacity');
  gates[0].resolve('one');yes(await p[0],'one');await checkpoints();assert.deepEqual(observed,[0,1]);
  gates[1].resolve('two');yes(await p[1],'two');await checkpoints();assert.deepEqual(observed,[0,1,2]);
  gates[2].resolve('three');yes(await p[2],'three');await b.drain();clean(b);
  assert.equal(b.stats().peakActive,1);assert.equal(b.stats().peakQueued,2);assert.equal(b.stats().peakReservedBytes,9);
 });
 await test('active deadline returns unavailable while physical bytes occupy capacity until actual completion',async()=>{
  const b=make({maxQueued:0,timeoutMs:18}), g=deferred();
  const p=b.run(10,()=>g.p);no(await p,'timeout');
  const s=b.stats();assert.equal(s.active,1);assert.equal(s.reservedBytes,10);assert.equal(s.timers,0);
  no(await b.run(1,unexpected),'capacity');
  let drained=false;const d=b.drain().then(()=>{drained=true;});await checkpoints();assert(!drained);
  g.resolve('obsolete unseen');await d;clean(b);
  yes(await b.run(10,()=> 'fresh'), 'fresh');
  assert.equal(b.stats().peakReservedBytes,10);
 });
 await test('queued job times out from acceptance and releases only its own reservation without invoking worker',async()=>{
  const b=make({timeoutMs:24}), g=deferred();let called=0;
  const p=b.run(7,()=>g.p), q=b.run(3,()=>{called++;return 'unexpected';});
  no(await q,'timeout');no(await p,'timeout');assert.equal(called,0);
  const s=b.stats();assert.equal(s.active,1);assert.equal(s.queued,0);assert.equal(s.reservedBytes,7);
  g.resolve('late');await b.drain();clean(b);
 });
 await test('queued abort immediate reclamation; later independent task cannot receive aborted value',async()=>{
  const b=make(),g=deferred(),ctrl=new AbortController(),old=b.run(6,()=>g.p);
  const p=b.run(4,unexpected,{signal:ctrl.signal});ctrl.abort();
  no(await p,'aborted');assert.equal(b.stats().reservedBytes,6);
  const q=b.run(4,()=> 'new distinct');await checkpoints();assert.equal(b.stats().queued,1);
  g.resolve('original distinct');yes(await old,'original distinct');yes(await q,'new distinct');
  await b.drain();clean(b);
 });
 await test('two physically active tasks settle out of order without contamination; late rejection caught',async()=>{
  const b=make({maxActive:2,maxQueued:1}),a=deferred(),late=deferred(),ctrl=new AbortController();
  const p=b.run(3,()=>late.p,{signal:ctrl.signal});const q=b.run(4,()=>a.p);await checkpoints();
  assert.equal(b.stats().active,2);ctrl.abort();no(await p,'aborted');
  a.resolve({answer:'B'});yes(await q,{answer:'B'});
  const oldPeak=b.stats().peakActive;assert.equal(oldPeak,2);
  yes(await b.run(4,()=> 'C'),'C');
  late.reject(Error('obsolete fixture rejection'));await b.drain();clean(b);
 });
 await test('close is irreversible and drain cannot misreport physical completion',async()=>{
  const b=make(),g=deferred(),a=b.run(8,()=>g.p),q=b.run(2,unexpected);await checkpoints();
  assert.equal(b.close(),true);assert.equal(b.close(),false);
  no(await a,'closed');no(await q,'closed');no(await b.run(1,unexpected),'closed');
  assert.equal(b.stats().active,1);assert.equal(b.stats().reservedBytes,8);assert.equal(b.stats().queued,0);
  let drained=false;const p=b.drain().then(()=>{drained=true;});await checkpoints();assert(!drained);
  g.resolve('too late');await p;clean(b);
 });
 await test('invalid requested work, failed worker, and pre-aborted requests never publish a value',async()=>{
  const b=make(),ctrl=new AbortController();ctrl.abort();
  for(const bytes of [11,-1,NaN,1.1,'2'])no(await b.run(bytes,unexpected),'invalid');
  no(await b.run(1,unexpected,{signal:{aborted:true}}),'invalid');
  no(await b.run(1,unexpected,{signal:ctrl.signal}),'aborted');
  no(await b.run(10,()=>{throw Error('fixture synchronous failure');}),'worker-error');
  no(await b.run(10,async()=>{throw Error('fixture asynchronous failure');}),'worker-error');
  await b.drain();clean(b);yes(await b.run(1,()=> 'success'), 'success');
 });
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>clearTimeout(watchdog));
