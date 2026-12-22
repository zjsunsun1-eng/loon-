'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const mod=require(resolve(process.argv[2]));
const L=mod.AsyncLifecycle??mod;
const REPORT=[];
function test(name,f){try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
function machine(initial=400){
 let when=initial, serial=0;
 const timers=new Map(), all=[], clearLog=[];
 const scheduler={
  now(){return when;},
  set(ms,cb){ const handle=++serial;const event={t:when+ms,cb,handle};timers.set(handle,event);all.push(event);return handle;},
  clear(handle){clearLog.push(handle);timers.delete(handle);},
 };
 function advance(target){
  assert(target>=when);
  while(true){
   const next=[...timers.values()].filter(x=>x.t<=target).sort((a,b)=>a.t-b.t||a.handle-b.handle)[0];
   if(!next)break;
   when=Math.max(when,next.t);timers.delete(next.handle);next.cb();
  }
  when=target;
 }
 return {scheduler,advance,timers,all,clearLog,forceTime(v){when=v;}};
}
function harness(over={}){
 const m=machine();const original={untouched:true},out=[];
 const st={generation:5,disposals:0,calls:[],replies:[]};
 const opt={
  original,generation:5,readGeneration:()=>st.generation,deadlineMs:16,scheduler:m.scheduler,
  transport(n,reply){st.calls.push(n);st.replies.push(reply);return ()=>st.disposals++;},
  complete(x){out.push(x);},...over,
 };
 return {m,original,out,st,opt,run:()=>L.start(opt)};
}
function verdict(h,c,kind,reason,attempts,value=h.original){
 assert.equal(h.out.length,1);
 const x=h.out[0];assert.equal(x.kind,kind);assert.equal(x.reason,reason);assert.equal(x.attempts,attempts);assert.equal(x.value,value);
 assert.equal(c.status(),x);assert(Object.isFrozen(x));assert.equal(c.cancel(),false);
}
test('synchronous reply takes precedence; duplicate reply and stale timers inert',()=>{
 const replacement={done:true};let dispose=0;
 const h=harness({transport(n,reply){assert.equal(n,1);reply(null,{kind:'replace',value:replacement});reply(null,{kind:'noop'});return ()=>dispose++;}});
 const c=h.run();verdict(h,c,'replace','success',1,replacement);
 assert.equal(dispose,1);assert.equal(h.m.timers.size,0);for(const e of h.m.all)e.cb();verdict(h,c,'replace','success',1,replacement);
});
test('lost callback finishes exact deadline; late reply inert; cancellation clears all timers',()=>{
 const h=harness();const c=h.run();assert.equal(c.status(),null);assert.equal(h.out.length,0);
 h.m.advance(415);assert.equal(c.status(),null);
 h.m.advance(416);verdict(h,c,'original','deadline',1);assert.equal(h.m.timers.size,0);assert.equal(h.st.disposals,1);
 h.st.replies[0](null,{kind:'replace',value:'late'});verdict(h,c,'original','deadline',1);
 const a=harness();const d=a.run();assert.equal(d.cancel(),true);verdict(a,d,'original','cancelled',1);
 assert.equal(a.m.timers.size,0);assert.equal(a.st.disposals,1);for(const e of a.m.all)e.cb();verdict(a,d,'original','cancelled',1);
});
test('callback delivery at deadline loses even before deadline timer dispatched',()=>{
 const h=harness();const c=h.run();
 h.m.forceTime(416);h.st.replies[0](null,{kind:'replace',value:'late'});
 verdict(h,c,'original','deadline',1);
 assert.equal(h.m.timers.size,0);
});
test('delayed retry ignores obsolete attempt, honors per-attempt disposal, succeeds once',()=>{
 const h=harness({maxAttempts:3,retryDelayMs:3});const c=h.run();
 h.st.replies[0](new Error('transport'));h.st.replies[0](null,{kind:'replace',value:'late duplicate'});
 h.m.advance(402);assert.deepEqual(h.st.calls,[1]);
 h.m.advance(403);assert.deepEqual(h.st.calls,[1,2]);
 h.st.replies[0](null,{kind:'replace',value:'obsolete'});assert.equal(c.status(),null);
 h.st.replies[1](null,{kind:'replace',value:0});verdict(h,c,'replace','success',2,0);
 assert.equal(h.st.disposals,2);assert.equal(h.m.timers.size,0);
});
test('retry cancelled before firing; generation change invalidates replies and scheduled retry',()=>{
 const h=harness({maxAttempts:3,retryDelayMs:4});const c=h.run();h.st.replies[0]('failed');
 assert(c.cancel());h.m.advance(450);assert.deepEqual(h.st.calls,[1]);verdict(h,c,'original','cancelled',1);
 const a=harness({maxAttempts:2,retryDelayMs:2});const d=a.run();
 a.st.replies[0]('failed');a.st.generation=6;a.m.advance(402);
 assert.deepEqual(a.st.calls,[1]);verdict(a,d,'original','generation',1);
 const q=harness();const z=q.run();q.st.generation=6;q.st.replies[0](null,{kind:'replace',value:1});
 verdict(q,z,'original','generation',1);
});
test('generation startup mismatch and zero lifetime dispatch neither transport nor replacement',()=>{
 const h=harness({readGeneration:()=>6});const c=h.run();verdict(h,c,'original','generation',0);assert.deepEqual(h.st.calls,[]);
 const a=harness({deadlineMs:0});const d=a.run();verdict(a,d,'original','deadline',0);assert.deepEqual(a.st.calls,[]);
});
test('exhausted errors, no-op and invalid results fail open without accidental retry',()=>{
 const h=harness({maxAttempts:2,retryDelayMs:1});const c=h.run();
 h.st.replies[0](false);h.m.advance(401);h.st.replies[1](new Error('failed'));
 verdict(h,c,'original','transport-error',2);
 const a=harness({maxAttempts:2});const d=a.run();a.st.replies[0](undefined,{kind:'noop'});
 verdict(a,d,'original','noop',1);
 const b=harness({maxAttempts:2});const f=b.run();b.st.replies[0](null,{kind:'maybe'});
 verdict(b,f,'original','invalid-result',1);
});
test('invalid static options throw; failing live dependency restores exact original',()=>{
 for(const o of [{generation:-1},{deadlineMs:60001},{maxAttempts:0},{maxAttempts:6},{retryDelayMs:-1}]){
  const h=harness(o);assert.throws(()=>h.run());assert.equal(h.out.length,0);assert.equal(h.st.calls.length,0);
 }
 const a=harness({readGeneration(){throw Error('dependency');}});const c=a.run();verdict(a,c,'original','dependency-error',0);
});
test('observer and disposer throws are isolated; invalid premature scheduler is fail-open',()=>{
 const h=harness();h.opt.complete=x=>{h.out.push(x);throw Error('observer');};
 h.opt.transport=(n,reply)=>{h.st.replies.push(reply);return ()=>{h.st.disposals++;throw Error('disposer');};};
 const c=h.run();
 h.st.replies[0](null,{kind:'noop'});verdict(h,c,'original','noop',1);
 assert.equal(h.st.disposals,1);assert.equal(h.m.timers.size,0);
 const a=harness();
 a.opt.scheduler={now:()=>400,set:(ms,cb)=>{cb();return 1;},clear:()=>{}};
 const d=a.run();verdict(a,d,'original','dependency-error',0);
});
test('transport throws before and after callback: later throw cannot replace committed success',()=>{
 const h=harness({transport(){throw Error('synchronous producer crash');}});const c=h.run();
 verdict(h,c,'original','transport-error',1);
 const a=harness({transport(n,reply){reply(null,{kind:'replace',value:false});throw Error('later throw');}});
 const d=a.run();verdict(a,d,'replace','success',1,false);
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
