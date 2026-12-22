'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const {createAsyncCache,CAPS}=require('./async-cache.cjs');
function fixture(options={}){
 let time=0,seq=0;
 const scheduled=new Map();
 const clock={now:()=>time,setTimeout:(fn,ms)=>{scheduled.set(++seq,{fn,at:time+ms});return seq;},
  clearTimeout:h=>scheduled.delete(h)};
 function advance(ms,firing=true){
  time+=ms;
  if(firing)for(const [id,x] of [...scheduled].sort((a,b)=>a[1].at-b[1].at)){
   if(x.at<=time&&scheduled.delete(id))x.fn();
  }
 }
 return {c:createAsyncCache({ttlMs:10,timeoutMs:40,...options,clock}),advance,scheduled};
}
const spin=()=>new Promise(r=>setImmediate(r));
function deferred(){let resolve,reject;const promise=new Promise((r,j)=>{resolve=r;reject=j;});return {promise,resolve,reject};}
test('one logical flight and identical Promise despite many consumers',async()=>{
 const {c,scheduled}=fixture();
 const d=deferred();let calls=0;
 const run=()=>{calls++;return d.promise;};
 const primary=c.get('a',run);
 const followers=Array.from({length:99},()=>c.get('a',()=>assert.fail('duplicate')));
 assert.ok(followers.every(x=>x===primary));
 await spin();assert.equal(calls,1);
 d.resolve('fresh');assert.deepEqual(await primary,{status:'loaded',value:'fresh'});
 assert.equal(scheduled.size,0);
 assert.deepEqual(await c.get('a',()=>assert.fail('hit went to loader')),{status:'hit',value:'fresh'});
});
test('TTL starts at completion and exact expiry removes hit eligibility',async()=>{
 const {c,advance}=fixture(), d=deferred();
 const p=c.get('view',()=>d.promise);
 advance(19);d.resolve('old');
 assert.equal((await p).status,'loaded');
 advance(9);assert.equal((await c.get('view',()=>assert.fail())).status,'hit');
 advance(1);assert.deepEqual(await c.get('view',()=> 'new'),{status:'loaded',value:'new'});
});
test('LRU and UTF-8 byte caps are separate; no cache of bad/oversize results',async()=>{
 const {c}=fixture({maxEntries:2,maxValueBytes:5});
 await c.get('a',()=> '1');await c.get('b',()=> '2');
 await c.get('a',()=>assert.fail());
 await c.get('c',()=> '3');
 assert.equal(c.stats().entries,2);
 assert.deepEqual(await c.get('b',()=> 'again'),{status:'loaded',value:'again'});
 assert.equal((await c.get('unicode',()=> 'ééé')).status,'error');
 assert.equal((await c.get('unicode',()=> 'éé')).status,'loaded');
 assert.equal((await c.get('obj',()=>({text:'not string'}))).status,'error');
});
test('sync and async loader failures leave nothing; next healthy caller can retry',async()=>{
 const {c}=fixture();const k='retry';
 assert.equal((await c.get(k,()=>{throw Error('fixture')})).status,'error');
 assert.equal((await c.get(k,()=>Promise.reject(Error('fixture')))).status,'error');
 assert.equal(c.stats().entries,0);
 assert.equal((await c.get(k,()=> 'recovered')).status,'loaded');
});
test('timeout aborts but hanging flight retains real slot pending late settlement',async()=>{
 const {c,advance,scheduled}=fixture({maxInFlight:1}), d=deferred();let signal;
 const p=c.get('slow',(ctx)=>{signal=ctx.signal;return d.promise});
 await spin();advance(40);
 assert.deepEqual(await p,{status:'timeout'});assert.equal(signal.aborted,true);
 assert.deepEqual(c.stats(),{generation:0,entries:0,inFlight:1,joinable:0,draining:1,closed:false});
 assert.equal((await c.get('slow',()=>assert.fail())).status,'busy');
 d.resolve('late');await spin();
 assert.equal(c.stats().inFlight,0);assert.equal(c.stats().entries,0);assert.equal(scheduled.size,0);
 assert.equal((await c.get('slow',()=> 'retry')).status,'loaded');
});
test('clock advancement without timer dispatch still rejects late completion at deadline',async()=>{
 const {c,advance}=fixture(),d=deferred();const p=c.get('x',()=>d.promise);
 await spin();advance(40,false);d.resolve('late');
 assert.deepEqual(await p,{status:'timeout'});assert.equal(c.stats().entries,0);
});
test('deadline elapsed before loader dispatch does not call loader',async()=>{
 const {c,advance}=fixture();let called=false;
 const p=c.get('x',()=>{called=true;return 'unexpected';});
 advance(40,false);
 assert.equal((await p).status,'timeout');await spin();
 assert.equal(called,false);assert.equal(c.stats().inFlight,0);
});
test('config generation fences old callback, invalidates cache and preserves scoped new body',async()=>{
 const {c}=fixture({maxInFlight:2}),d=deferred();let signal;
 await c.get('old-hit',()=> 'old');
 const old=c.get('item',ctx=>{assert.equal(ctx.generation,0);signal=ctx.signal;return d.promise;});
 await spin();
 assert.equal(c.setGeneration(5),true);
 assert.equal(c.setGeneration(4),false);assert.equal(c.setGeneration(5),false);
 assert.equal((await old).status,'stale-generation');assert.equal(signal.aborted,true);
 assert.equal(c.stats().entries,0);
 const newer=await c.get('item',ctx=>{assert.equal(ctx.generation,5);return 'new';});
 assert.deepEqual(newer,{status:'loaded',value:'new'});
 d.resolve('prior');await spin();
 assert.deepEqual(await c.get('item',()=>assert.fail()),{status:'hit',value:'new'});
});
test('close is idempotent and does not permit further values',async()=>{
 const {c,scheduled}=fixture(), d=deferred();let signal;
 const p=c.get('x',ctx=>{signal=ctx.signal;return d.promise});
 await spin();
 assert.equal(c.close(),true);assert.equal(c.close(),false);
 assert.equal(await p.then(x=>x.status),'closed');assert.equal(signal.aborted,true);
 assert.equal((await c.get('x',()=>assert.fail())).status,'closed');assert.equal(c.setGeneration(1),false);
 d.reject(Error('after-close'));await spin();
 assert.equal(c.stats().inFlight,0);assert.equal(scheduled.size,0);
});
test('reentrant caller in abort signal cannot double-start a timed-out key',async()=>{
 const {c,advance}=fixture({maxInFlight:3}), d=deferred(),n=deferred();let observer,calls=0;
 const old=c.get('same',ctx=>{
  ctx.signal.addEventListener('abort',()=>{observer=c.get('same',()=>{calls++;return n.promise;});});
  return d.promise;
 });
 await spin();advance(40,false);
 const candidate=c.get('same',()=>assert.fail('listener already owns new promise'));
 assert.equal(observer,candidate);
 await spin();assert.equal(calls,1);
 assert.equal((await old).status,'timeout');
 d.resolve('discard');n.resolve('good');
 assert.deepEqual(await candidate,{status:'loaded',value:'good'});
});
test('limits reject oversized configuration and invalid keys permit no loader',async()=>{
 assert.throws(()=>createAsyncCache({maxEntries:CAPS.maxEntries+1}));
 assert.throws(()=>createAsyncCache({timeoutMs:0}));
 const {c}=fixture();
 for(const key of ['',null,123,'a'.repeat(129)])assert.equal((await c.get(key,()=>assert.fail())).status,'invalid');
});
test('fake-clock timer scheduling failure is isolated and never runs loader',async()=>{
 const mono={now:()=>0,setTimeout:()=>{throw Error('timer broken')},clearTimeout:()=>assert.fail()};
 const c=createAsyncCache({clock:mono});let called=false;
 assert.deepEqual(await c.get('x',()=>{called=true;return 'unexpected';}),{status:'error'});
 await spin();assert.equal(called,false);assert.equal(c.stats().inFlight,0);
});
