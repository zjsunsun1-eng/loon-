'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {performance}=require('node:perf_hooks');
const {createDisplay}=require(resolve(process.argv[2]));
const M=require(resolve(process.argv[3]));
const REPORT=[];
const test=async(name,f)=>{try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const URL='https://makers.example/lab/hours', DIGEST='2f'.repeat(32), NEXT='a4'.repeat(32);
const raw=Buffer.from('own-maker-open-hours PRIVATE-SYNTHETIC-MARKER');
const req=(id,o={})=>({id,url:URL,method:'GET',status:200,complete:true,generation:1,manifestDigest:DIGEST,body:raw,writers:['schedule-owner'],...o});
const make=o=>createDisplay({initialDigest:DIGEST,maxActive:4,maxQueued:2,maxBytes:655360,timeoutMs:500,...o});
const gate=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
const checkpoint=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
const nope=()=>{throw Error('unreachable worker');};
const unavailable=(r,reason)=>{assert.equal(r.status,'unavailable');if(reason)assert.equal(r.reason,reason);assert(!Object.hasOwn(r,'body'));};
const passed=(r,original,reason)=>{assert.equal(r.status,'exact-pass',r.reason);if(reason)assert.equal(r.reason,reason);assert.equal(r.body,original);};
function empty(c){const s=c.stats();for(const k of ['active','queued','reservedBytes','timers'])assert.equal(s[k],0,k);}
function e(id){assert(M.cScenarios.some(s=>s.key===id),id);}
const watchdog=setTimeout(()=>{console.error('fixture stalled');process.exit(1);},7000);
(async()=>{
 await test('sealed writer and incomplete evidence distinguish original-ready, candidate-ready and unavailable',async()=>{
  e('stable-owner');e('ambiguous-writers');e('missing-complete');e('telemetry-private-no-source');
  const c=make(),processed=await c.submit(req('known-owner'),({mayPublish})=>{assert(mayPublish());return {kind:'replace',body:Buffer.from('ready')};});
  assert.equal(processed.status,'edited');assert.equal(processed.body.toString(),'ready');
  assert.deepEqual(c.inspect('known-owner'),{id:'known-owner',ingress:'received',evidence:'complete',decision:'edited',publication:'candidate-ready'});
  const ambiguous=await c.submit(req('unknown-writer',{writers:['schedule-owner','rival']}),nope);
  passed(ambiguous,raw,'scope-or-writer');
  assert.equal(c.inspect('unknown-writer').publication,'original-ready');
  unavailable(await c.submit(req('wire-incomplete',{complete:false}),nope));
  const b=c.inspect('wire-incomplete');assert.equal(b.evidence,'incomplete');assert.equal(b.publication,'not-sent');
  assert.equal(c.inspect('never-observed'),null);
  for(const id of ['known-owner','unknown-writer','wire-incomplete']){
   const s=JSON.stringify(c.inspect(id));assert(!s.includes(DIGEST));assert(!s.includes('PRIVATE-SYNTHETIC-MARKER'));
  }
  await c.drain();empty(c);c.close();
 });
 await test('sealed four-active fixed 655360 byte gate and FIFO cannot be lowered or over-reserved',async()=>{
  const c=make(), g=Array.from({length:5},gate);
  const big=Buffer.alloc(65536,0x61),seen=[];
  const jobs=g.map((a,i)=>c.submit(req('full-'+i,{body:big}),()=>{seen.push(i);return a.promise;}));
  await checkpoint();assert.deepEqual(seen,[0,1,2,3]);
  const s=c.stats();assert.equal(s.active,4);assert.equal(s.queued,1);assert.equal(s.reservedBytes,655360);
  unavailable(await c.submit(req('excess'),nope),'capacity');
  g[2].resolve({kind:'replace',body:Buffer.from('exact-third')});
  assert.equal((await jobs[2]).body.toString(),'exact-third');await checkpoint();
  assert.deepEqual(seen,[0,1,2,3,4]);
  for(const i of [0,1,3,4])g[i].resolve({kind:'replace',body:Buffer.from('exact-'+i)});
  for(const [i,r] of (await Promise.all(jobs)).entries())assert.equal(r.body.toString(),i===2?'exact-third':'exact-'+i);
  await c.drain();empty(c);assert.equal(c.stats().peakReservedBytes,655360);c.close();
 });
 await test('sealed generation drift and duplicate request cannot overwrite authoritative evidence or later request',async()=>{
  e('pending-stale-generation');e('duplicate-request-id');e('cross-job-result');
  const c=make(),a=gate(),p=c.submit(req('old-running'),()=>a.promise);
  await checkpoint();unavailable(await c.submit(req('old-running'),nope),'duplicate-id');
  assert.equal(c.inspect('old-running').publication,'unknown');
  const pub=c.publish(1,NEXT);assert.equal(pub.ok,true);assert.equal(pub.generation,2);
  assert.equal(c.publish(1,DIGEST).ok,false);
  a.resolve({kind:'replace',body:Buffer.from('must not publish')});
  passed(await p,raw,'release-drift');
  unavailable(await c.submit(req('old-running',{generation:2,manifestDigest:NEXT}),nope),'duplicate-id');
  assert.equal(c.inspect('old-running').decision,'exact-pass');
  const r=await c.submit(req('fresh-2',{generation:2,manifestDigest:NEXT}),()=>({kind:'replace',body:Buffer.from('current')}));assert.equal(r.status,'edited');assert.equal(r.body.toString(),'current');
  await c.drain();empty(c);c.close();
 });
 await test('sealed active timeout and queued cancellation keep physical reservation honest',async()=>{
  e('deadline-physical-drain');e('queued-abort-fifo');
  const c=make({maxActive:1,timeoutMs:45}),a=gate(),ctrl=new AbortController();
  const p=c.submit(req('wait-active'),()=>a.promise);
  const off=c.submit(req('queued-stop'),nope,{signal:ctrl.signal});ctrl.abort();
  unavailable(await off,'aborted');
  unavailable(await p,'timeout');assert.equal(c.stats().active,1);assert(c.stats().reservedBytes>0);
  let drained=false;const d=c.drain().then(()=>{drained=true;});await checkpoint();assert.equal(drained,false);
  a.resolve({kind:'replace',body:Buffer.from('old')});await d;empty(c);
  assert.equal(c.inspect('wait-active').publication,'not-sent');c.close();
 });
 await test('invalid or oversize worker never emits candidate and aborted closure cannot be treated as observed response',async()=>{
  const c=make();
  const big=await c.submit(req('oversize'),()=>({kind:'replace',body:Buffer.alloc(raw.length+1,1)}));passed(big,raw,'output-size');
  unavailable(await c.submit(req('invalid-worker'),()=>({kind:'replace',body:'no-binary'})),'worker-error');
  unavailable(await c.submit(req('reject-worker'),async()=>{throw Error('own synthetic failure');}),'worker-error');
  const a=gate(),p=c.submit(req('closing'),()=>a.promise);
  await checkpoint();c.close();unavailable(await p,'closed');
  a.resolve({kind:'replace',body:Buffer.from('never')});await c.drain();empty(c);
 });
 await test('synchronous work returning after monotonic cutoff cannot become candidate-ready',async()=>{
  const c=make({timeoutMs:22});
  let late;
  const r=await c.submit(req('busy-clock'),({mayPublish})=>{
   const end=performance.now()+40;while(performance.now()<end){}
   late=mayPublish();return {kind:'replace',body:Buffer.from('late')};
  });
  assert.equal(late,false);unavailable(r,'timeout');assert.equal(c.inspect('busy-clock').publication,'not-sent');
  await c.drain();empty(c);c.close();
 });
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>clearTimeout(watchdog));
