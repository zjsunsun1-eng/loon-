'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {createAsyncCache}=require(resolve(process.argv[2]));
const REPORT=[];
function controlled(start=800){
 let time=start,id=0;
 const timers=new Map();const history=[];
 const clock={
  now:()=>time,
  setTimeout(fn,ms){let i=++id;let event={fn,due:time+ms,i};timers.set(i,event);history.push(event);return i;},
  clearTimeout(i){timers.delete(i);},
 };
 function advance(next){
  assert(next>=time);
  while(true){
   const k=[...timers.values()].filter(r=>r.due<=next).sort((a,b)=>a.due-b.due||a.i-b.i)[0];
   if(!k)break;
   time=Math.max(time,k.due);timers.delete(k.i);k.fn();
  }
  time=next;
 }
 return {clock,advance,timers,history};
}
const mk=(opts={})=>{const m=controlled();return {m,c:createAsyncCache({clock:m.clock,ttlMs:20,timeoutMs:30,maxEntries:3,maxInFlight:2,maxValueBytes:35,...opts})};};
function box(){let resolve,reject;const p=new Promise((a,b)=>{resolve=a;reject=b;});return {p,resolve,reject};}
async function flush(){for(let i=0;i<12;i++)await Promise.resolve();}
function status(value,expected){assert.equal(value.status,expected);if(expected!=='hit'&&expected!=='loaded')assert.deepEqual(value,{status:expected});}
function value(res,s,v){assert.deepEqual(res,{status:s,value:v});}
function invariant(c){const s=c.stats();assert.equal(s.inFlight,s.joinable+s.draining);assert(s.inFlight>=0);}
async function test(name,f){try{await f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
const never=async()=>{throw Error('must not run');};
const watchdog=setTimeout(()=>{console.error('blind cache hung with unresolved Promise');process.exit(1);},3000);
(async()=>{
 await test('same key joins exact Promise, loader call is asynchronous, and returned value then hits',async()=>{
  const {m,c}=mk();const b=box(),seen=[];
  const p=c.get('A',ctx=>{seen.push(ctx);return b.p;});const q=c.get('A',never);
  assert.equal(p,q);assert.equal(seen.length,0);
  await flush();assert.equal(seen.length,1);assert.equal(seen[0].key,'A');assert.equal(seen[0].generation,0);assert.equal(seen[0].signal.aborted,false);
  b.resolve('value-A');value(await p,'loaded','value-A');
  value(await c.get('A',never),'hit','value-A');assert.equal(m.timers.size,0);invariant(c);
 });
 await test('TTL originates at completion, exact boundary expires; LRU refresh is not TTL refresh',async()=>{
  const {m,c}=mk({maxEntries:2});const b=box();
  const p=c.get('A',()=>b.p);await flush();m.advance(814);b.resolve('a-old');value(await p,'loaded','a-old');
  m.advance(825);value(await c.get('B',async()=> 'b'),'loaded','b');
  m.advance(833);value(await c.get('A',never),'hit','a-old');
  value(await c.get('C',async()=> 'c'),'loaded','c');value(await c.get('A',never),'hit','a-old');
  value(await c.get('B',async()=> 'b-reloaded'),'loaded','b-reloaded');
  m.advance(834);value(await c.get('A',async()=> 'a-fresh'),'loaded','a-fresh');
  assert(c.stats().entries<=2);assert.equal(m.timers.size,0);
 });
 await test('lost callback timeout and exact boundary, physical slot cannot be reused before late settlement',async()=>{
  const {m,c}=mk({maxInFlight:1,timeoutMs:7});const b=box();let signal;
  const p=c.get('lost',o=>{signal=o.signal;return b.p;});let done=false;p.then(()=>done=true);
  await flush();m.advance(806);await flush();assert.equal(done,false);
  m.advance(807);status(await p,'timeout');assert.equal(signal.aborted,true);
  invariant(c);assert.equal(c.stats().draining,1);
  status(await c.get('other',never),'busy');status(await c.get('lost',never),'busy');
  b.resolve('stale late');await flush();assert.equal(c.stats().inFlight,0);
  value(await c.get('lost',async()=> 'new'),'loaded','new');assert.equal(m.timers.size,0);
 });
 await test('obsolete generation cancels coalesced request; same-key new request cannot be overwritten',async()=>{
  const {m,c}=mk();const old=box(),next=box();let oldSignal;
  const p=c.get('K',o=>{oldSignal=o.signal;return old.p;});assert.equal(p,c.get('K',never));await flush();
  for(const g of [-1,0,Number.MAX_SAFE_INTEGER+1,1.1])assert.equal(c.setGeneration(g),false);
  assert.equal(c.setGeneration(7),true);assert.equal(c.setGeneration(7),false);assert.equal(c.setGeneration(1),false);
  status(await p,'stale-generation');assert.equal(oldSignal.aborted,true);
  invariant(c);assert.equal(c.stats().draining,1);
  const q=c.get('K',o=>{assert.equal(o.generation,7);return next.p;});assert.notEqual(q,p);await flush();
  status(await c.get('other',never),'busy');next.resolve('new');value(await q,'loaded','new');
  old.resolve('no resurrection');await flush();
  value(await c.get('K',never),'hit','new');assert.equal(m.timers.size,0);invariant(c);
 });
 await test('aborting a loader which immediately settles cannot replace cancellation observation',async()=>{
  const {m,c}=mk({timeoutMs:2});
  const p=c.get('race',o=>new Promise(resolve=>o.signal.addEventListener('abort',()=>resolve('late'),{once:true})));
  await flush();m.advance(802);status(await p,'timeout');await flush();
  assert.equal(c.stats().entries,0);assert.equal(c.stats().inFlight,0);
  value(await c.get('race',async()=> 'fresh'),'loaded','fresh');
 });
 await test('closure aborts pending, clears hits, blocks all restart, and discards late values',async()=>{
  const {m,c}=mk();await c.get('hit',async()=> 'old');const b=box();let signal;
  const p=c.get('pending',o=>{signal=o.signal;return b.p});await flush();
  assert.equal(c.close(),true);assert.equal(c.close(),false);status(await p,'closed');assert.equal(signal.aborted,true);
  status(await c.get('hit',never),'closed');status(await c.get('fresh',never),'closed');
  assert.equal(c.stats().entries,0);assert.equal(m.timers.size,0);b.resolve('ignored');await flush();
  assert.equal(c.stats().inFlight,0);assert.equal(c.stats().closed,true);
 });
 await test('sync throw, rejection, non-string and overflow do not poison subsequent retry',async()=>{
  const {m,c}=mk({maxValueBytes:4});
  for(const l of [()=>{throw Error('sync');},async()=>{throw Error('async');},async()=>42,async()=> '🙂a'])status(await c.get('X',l),'error');
  assert.equal(c.stats().entries,0);assert.equal(c.stats().inFlight,0);assert.equal(m.timers.size,0);
  value(await c.get('X',async()=> '🙂'),'loaded','🙂');value(await c.get('X',never),'hit','🙂');
 });
 await test('exact key length, overload independent of same-key joins, timeout goes stale after recovery',async()=>{
  const {m,c}=mk({maxInFlight:1});const b=box();const x='K'.repeat(128);
  for(const k of ['',null,17,x+'a'])status(await c.get(k,never),'invalid');
  const p=c.get(x,()=>b.p);
  assert.equal(p,c.get(x,never));status(await c.get('second',never),'busy');
  await flush();b.resolve('ok');value(await p,'loaded','ok');
  for(const t of m.history)t.fn();
  value(await c.get(x,never),'hit','ok');assert.equal(c.stats().inFlight,0);invariant(c);
 });
 await test('hard option caps reject invalid structure before use',async()=>{
  for(const opts of [{ttlMs:3600001},{timeoutMs:60001},{maxEntries:257},{maxInFlight:65},{maxValueBytes:65537},{ttlMs:-1}])assert.throws(()=>mk(opts));
 });
 console.log(JSON.stringify({node:process.version,REPORT},null,2));
 if(REPORT.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>clearTimeout(watchdog));
