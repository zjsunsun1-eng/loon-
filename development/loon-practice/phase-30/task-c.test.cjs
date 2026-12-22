'use strict';
const T=require('node:test'),A=require('node:assert/strict');
const {createDisplay,ROUTE}=require('./display-owner.cjs');
const {startWireLab,LIMITS,D1,D2,UNMOD}=require('./wire-maker.cjs');
const digest2='c'.repeat(64);
const finishNext=()=>new Promise(resolve=>setImmediate(resolve));
const body=Buffer.from('keep extra');
const make=(id,patch={})=>({id,url:ROUTE,method:'GET',status:200,complete:true,generation:1,manifestDigest:D1,body,writers:['schedule-owner'],...patch});
const no=()=>({kind:'noop'});
const hdr=(r,k)=>r.headers.find(([n])=>n.toLowerCase()===k)?.[1];
const exact=(actual,original)=>{
 A.equal(actual.ok,true);A.equal(actual.status,original.status);A.deepEqual(actual.body,original.body);
 A.equal(hdr(actual,'x-c30-outcome'),'exact-pass');
 for(const k of ['content-length','cache-control','content-type','etag','vary','content-range','location'])
  A.equal(hdr(actual,k),hdr(original,k),k);
};
T('scope, unknown/colliding writers and incompleteness are distinct and never run the callback',async()=>{
 const a=createDisplay({initialDigest:D1});let ran=0;
 for(const [i,c] of [{writers:['schedule-owner','schedule-owner']},{writers:['unknown']},
   {url:ROUTE+'?v=1'},{method:'HEAD'},{status:206},{generation:0},{manifestDigest:digest2}].entries()){
  const r=await a.submit(make('scope-'+i,c),()=>{ran++;return no();});A.equal(r.status,'exact-pass');A.equal(r.body,body);
 }
 const r=await a.submit(make('incomplete',{complete:false}),()=>{ran++;return no();});A.deepEqual(r,{status:'unavailable',reason:'incomplete'});
 A.equal(ran,0);A.equal(a.inspect('incomplete').evidence,'incomplete');A.equal(a.inspect('identity-missing'),null);
});
T('release CAS and ABA protect late results; same ticket never binds two tasks',async()=>{
 const a=createDisplay({initialDigest:D1});let allow,worker;
 const first=a.submit(make('held'),ctx=>{worker=ctx;return new Promise(ok=>{allow=ok;});});
 await finishNext();
 A.deepEqual(await a.submit(make('held'),no),{status:'unavailable',reason:'duplicate-id'});
 A.equal(a.publish(1,D2).ok,true);A.equal(a.publish(1,digest2).reason,'stale-generation');
 A.equal(a.publish(2,D1).ok,true);A.equal(a.publish(3,D1).reason,'unchanged-digest');
 A.equal(worker.mayPublish(),false);allow({kind:'replace',body:Buffer.from('changed')});
 const r=await first;A.equal(r.reason,'release-drift');A.equal(r.body,body);A.equal(a.inspect('held').publication,'original-ready');
});
T('late physical work holds bytes through timeout and duplicate cannot retake slot',async()=>{
 const a=createDisplay({initialDigest:D1,maxActive:1,maxQueued:0,maxBytes:20,timeoutMs:30});
 let release;const f=a.submit(make('slow'),()=>new Promise(ok=>{release=ok;}));
 A.equal((await f).reason,'timeout');A.equal(a.stats().reservedBytes,20);A.equal(a.stats().active,1);
 A.equal((await a.submit(make('other'),no)).reason,'capacity');
 A.equal((await a.submit(make('slow'),no)).reason,'duplicate-id');
 release(no());await a.drain();A.equal(a.stats().reservedBytes,0);A.equal(a.stats().timers,0);
});
T('bounded edits no-op, oversized exact pass, asynchronous worker faults explicit',async()=>{
 const a=createDisplay({initialDigest:D1,historyCapacity:4});
 const edited=await a.submit(make('edited'),()=>({kind:'replace',body:Buffer.from('keep')}));
 A.equal(edited.status,'edited');A.equal(a.inspect('edited').publication,'candidate-ready');
 A.equal((await a.submit(make('large'),()=>({kind:'replace',body:Buffer.alloc(100)}))).body,body);
 A.equal((await a.submit(make('no'),no)).status,'exact-pass');
 A.equal((await a.submit(make('worker-failed'),async()=>{throw Error('synthetic');})).reason,'worker-error');
 A.equal((await a.submit(make('after-full'),no)).reason,'history-full');
});
T('actual real owner edit, known collisions/stale protected and status exact-pass',async t=>{
 const g=await startWireLab();t.after(()=>g.close());
 const r=await g.peer('edit');A.equal(hdr(r,'x-c30-outcome'),'edited');A.deepEqual(r.body,UNMOD);
 A.equal(Number(hdr(r,'content-length')),r.body.length);A.equal(hdr(r,'cache-control'),'no-store');
 A.equal(hdr(r,'etag'),undefined);
 for(const k of ['noop','collision','unknown-writer','stale','head','conditional','partial','redirect','unknown'])exact(await g.peer(k),await g.reference(k));
 A.deepEqual(g.inspect(r.id),{id:r.id,ingress:'arrived',admission:'admitted',upstream:'complete',decision:'edited',host:'finished',peer:'complete'});
});
T('actual forged worker corruption and racing publication cannot ship edited bytes',async t=>{
 let update,finish;
 const g=await startWireLab({worker:(original,ctx)=>new Promise(ok=>{update=ctx;finish=ok;})});t.after(()=>g.close());
 const initial=g.peer('edit'), original=await g.reference('edit');
 for(let i=0;i<30&&!finish;i++)await new Promise(r=>setTimeout(r,2));
 A.ok(finish);A.equal(g.publish(1,D2).ok,true);A.equal(update.mayPublish(),false);
 finish({kind:'replace',body:UNMOD});const r=await initial;
 A.equal(hdr(r,'x-c30-outcome'),'exact-pass');A.equal(r.body.toString(),original.body.toString());
 const adversarial=await startWireLab({worker:()=>({kind:'replace',body:Buffer.from('modified normal hours')})});t.after(()=>adversarial.close());
 exact(await adversarial.peer('edit'),await adversarial.reference('edit'));
});
T('actual truncated/stalled/peer abort/no-ingress evidence stay distinct and resources drain',async()=>{
 const g=await startWireLab();
 try{
  const a=await g.peer('truncated'),b=await g.peer('stall'),c=await g.peer('stall',{abortAfterMs:20}),d=await g.peer('edit',{skipIngress:true});
  for(const r of [a,b]){A.equal(r.status,502);A.equal(hdr(r,'x-c30-outcome'),'unavailable');A.equal(r.body.length,0);}
  A.equal(g.inspect(a.id).upstream,'truncated');A.equal(g.inspect(b.id).decision,'unavailable');
  A.equal(c.ok,false);A.equal(g.inspect(c.id).peer,'aborted');
  const row=g.inspect(d.id);A.equal(row.peer,'not-sent');
  for(const axis of ['ingress','admission','upstream','decision','host'])A.equal(row[axis],'unknown');
 }finally{await g.close();}
 const s=g.stats();for(const n of ['active','queued','reservedBytes','timers'])A.equal(s.wire[n]+s.display[n],0);
 A.deepEqual(s.sockets,{origin:0,gateway:0});A.ok(s.wire.peakReservedBytes+s.display.peakReservedBytes<=LIMITS.maxBytes);
});
T('actual capacity rejection happens before source observation; absent ticket differs from accepted ingress',async()=>{
 const g=await startWireLab();
 try{
  const held=Array.from({length:4},()=>g.peer('stall'));
  for(let i=0;i<50&&g.stats().wire.active<4;i++)await new Promise(r=>setTimeout(r,2));
  A.equal(g.stats().wire.active,4);
  const refused=await g.peer('edit');
  A.equal(refused.status,503);A.equal(refused.body.length,0);A.equal(hdr(refused,'x-c30-outcome'),'unavailable');
  A.deepEqual(g.inspect(refused.id),{id:refused.id,ingress:'arrived',admission:'capacity-rejected',upstream:'unknown',decision:'unavailable',host:'finished',peer:'complete'});
  A.equal(g.inspect(999999),null);
  for(const x of await Promise.all(held))A.equal(x.status,502);
  const good=await g.peer('edit');A.equal(hdr(good,'x-c30-outcome'),'edited');
 }finally{await g.close();}
 const s=g.stats();A.equal(s.wire.peakReservedBytes,393216);A.equal(s.wire.reservedBytes+s.display.reservedBytes,0);
 A.deepEqual(s.sockets,{origin:0,gateway:0});
});
