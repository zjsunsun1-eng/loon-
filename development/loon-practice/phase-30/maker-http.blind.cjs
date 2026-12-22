'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {performance}=require('node:perf_hooks');
const {startWireLab}=require(resolve(process.argv[2]));
const M=require(resolve(process.argv[3]));
const REPORT=[];
const test=async(name,f)=>{try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}};
const header=(r,n)=>r.headers.filter(([k])=>k.toLowerCase()===n).map(([,v])=>v);
const marker=Buffer.from('notice=duplicate-display-banner\r\n');
function noMarker(s){const at=s.indexOf(marker);assert(at>=0);assert.equal(s.indexOf(marker,at+1),-1);return Buffer.concat([s.subarray(0,at),s.subarray(at+marker.length)]);}
function exact(peer,origin){assert(peer.ok,peer.reason);assert(origin.ok,origin.reason);assert.equal(peer.status,origin.status);assert.deepEqual(peer.body,origin.body);assert.deepEqual(header(peer,'x-c30-outcome'),['exact-pass']);}
function changed(peer,origin){assert(peer.ok,peer.reason);assert.equal(peer.status,200);assert.deepEqual(header(peer,'x-c30-outcome'),['edited']);assert.deepEqual(peer.body,noMarker(origin.body));assert.deepEqual(header(peer,'content-length'),[String(peer.body.length)]);}
function noOutput(result){assert(result.ok,result.reason);assert.equal(result.status,502);assert.deepEqual(header(result,'x-c30-outcome'),['unavailable']);assert.deepEqual(header(result,'cache-control'),['no-store']);assert.equal(result.body.length,0);}
const gate=()=>{let resolve;const p=new Promise(r=>{resolve=r;});return {p,resolve};};
function bounds(s){for(const key of ['wire','display']){assert(s[key].peakActive<=4);assert(s[key].peakReservedBytes<=655360);}}
function clean(s){for(const key of ['wire','display'])for(const k of ['active','queued','reservedBytes','timers'])assert.equal(s[key][k],0,key+'.'+k);assert.equal(s.sockets.origin,0);assert.equal(s.sockets.gateway,0);}
const watchdog=setTimeout(()=>{console.error('fixture timeout');process.exit(1);},9000);
(async()=>{
 await test('actual local writer selection and protected HTTP passes independently verified from origin bytes',async()=>{
  const lab=await startWireLab();
  try{
   changed(await lab.peer('edit'),await lab.reference('edit'));
   for(const kind of ['collision','unknown-writer','stale','head','conditional','partial','redirect','unknown']){
    const expected=await lab.reference(kind);exact(await lab.peer(kind),expected);
   }
  }finally{await lab.close();}clean(lab.stats());bounds(lab.stats());
 });
 await test('live worker held across release CAS cannot publish stale candidate under old even with valid byte proof',async()=>{
  const entered=gate(),unblock=gate(),digest='9b'.repeat(32),next='2c'.repeat(32);
  const lab=await startWireLab({initialDigest:digest,worker:async(source)=>{entered.resolve();await unblock.p;return {kind:'replace',body:noMarker(source)};}});
  try{
   const before=await lab.reference('edit');const pending=lab.peer('edit');await entered.p;
   const published=lab.publish(1,next);assert.equal(published.ok,true,published.reason);
   unblock.resolve();const stale=await pending;exact(stale,before);
   const trace=lab.inspect(stale.id);assert.equal(trace.decision,'exact-pass');assert.equal(trace.upstream,'complete');assert.equal(trace.peer,'complete');
   const fresh=await lab.peer('edit');changed(fresh,before);
  }finally{unblock.resolve();await lab.close();}clean(lab.stats());
 });
 await test('actual incomplete, local non-ingress and client abort never borrow complete evidence of another id',async()=>{
  const lab=await startWireLab();
  try{
   const invalid=await lab.peer('edit',{skipIngress:true});
   assert.equal(invalid.ok,false);const blank=lab.inspect(invalid.id);assert.equal(blank.peer,'not-sent');
   for(const k of ['ingress','admission','upstream','decision','host'])assert.equal(blank[k],'unknown',k);
   const faulty=await lab.peer('truncated');noOutput(faulty);const bad=lab.inspect(faulty.id);
   assert.equal(bad.decision,'unavailable');assert.equal(bad.upstream,'truncated');
   const [cancel,normal]=await Promise.all([lab.peer('stall',{abortAfterMs:20}),lab.peer('edit')]);
   assert.equal(cancel.ok,false);assert(!Object.hasOwn(cancel,'body'));
   assert.notEqual(cancel.id,normal.id);assert.notEqual(cancel.id,faulty.id);
   const ready=lab.inspect(normal.id);assert.equal(ready.peer,'complete');assert.equal(ready.decision,'edited');assert.equal(ready.host,'finished');
   changed(normal,await lab.reference('edit'));
  }finally{await lab.close();}clean(lab.stats());
 });
 await test('frozen small-loopback latency and actual zero resources on shutdown',async()=>{
  const lab=await startWireLab();
  try{
   const reference=await lab.reference('edit'),ms=[];
   for(let i=-2;i<16;i++){
    const start=performance.now();const end=await lab.peer('edit');const dt=performance.now()-start;changed(end,reference);if(i>=0)ms.push(dt);
   }
   ms.sort((a,b)=>a-b);const p95=ms[Math.ceil(ms.length*.95)-1];assert(p95<=M.hardGates.measurement.latencyP95MsC,'p95 '+p95.toFixed(3));
   REPORT.push({measurement:'C HTTP small sequential',n:ms.length,p95:Number(p95.toFixed(3)),threshold:M.hardGates.measurement.latencyP95MsC});
   bounds(lab.stats());
  }finally{await lab.close();}clean(lab.stats());
 });
 console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>x.pass===false))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>clearTimeout(watchdog));
