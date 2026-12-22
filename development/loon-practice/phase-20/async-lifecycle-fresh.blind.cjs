'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const mod=require(resolve(process.argv[2]));
const api=mod.AsyncLifecycle??mod;
const REPORT=[];
function test(name,f){try{f();REPORT.push({name,pass:true});}catch(e){REPORT.push({name,pass:false,error:e.stack});}}
function clock(){
 let time=33,count=0;const jobs=new Map(),all=[];
 const scheduler={
  now:()=>time,
  set(delay,f){const id=++count;const task={id,at:time+delay,f};jobs.set(id,task);all.push(task);return id;},
  clear(id){jobs.delete(id);},
 };
 function run(to){
  while(true){
   const head=[...jobs.values()].filter(x=>x.at<=to).sort((x,y)=>x.at-y.at||x.id-y.id)[0];
   if(!head)break;
   jobs.delete(head.id);time=head.at;head.f();
  }
  time=to;
 }
 return {scheduler,jobs,all,run};
}
function fixture(t,over={}){
 let controller;
 const original={untouched:true}, results=[], replies=[], disposed=[];
 const options={
  original,generation:6,readGeneration:()=>6,deadlineMs:10,scheduler:t.scheduler,maxAttempts:3,retryDelayMs:2,
  transport(i,reply){replies.push(reply);return ()=>disposed.push(i);},
  complete(out){results.push(out);},...over,
 };
 const start=()=> (controller=api.start(options));
 return {original,results,replies,disposed,options,start,current:()=>controller};
}
function verify(f,c,kind,reason,attempts,value=f.original){
 assert.equal(f.results.length,1);const got=f.results[0];
 assert.equal(c.status(),got);assert.equal(got.value,value);
 assert.deepEqual({kind:got.kind,reason:got.reason,attempts:got.attempts},{kind,reason,attempts});
}
test('completed disposer reenters status, cancel and late reply; throwing does not replace commit',()=>{
 const t=clock(),f=fixture(t);let seen,attemptCancel,releases=0;
 f.options.transport=(i,reply)=>{
  f.replies.push(reply);
  return ()=>{releases++;const c=f.current();seen=c.status();attemptCancel=c.cancel();reply(null,{kind:'replace',value:'late'});throw Error('after-cleanup');};
 };
 const c=f.start(),out={id:1};
 f.replies[0](null,{kind:'replace',value:out});
 verify(f,c,'replace','success',1,out);
 assert.equal(seen,c.status());assert.equal(attemptCancel,false);assert.equal(releases,1);assert.equal(t.jobs.size,0);
 for(const j of t.all)j.f();assert.equal(releases,1);verify(f,c,'replace','success',1,out);
});
test('disposer on failed shared attempt reenters cancel before retry; no stale retry owns a timer',()=>{
 const t=clock(),f=fixture(t);let releases=0,cancelled;
 f.options.transport=(i,reply)=>{
  f.replies.push(reply);
  return ()=>{releases++;cancelled=f.current().cancel();reply(null,{kind:'replace',value:1});};
 };
 const c=f.start();
 f.replies[0](Error('retry-trigger'));
 verify(f,c,'original','cancelled',1);
 assert.equal(cancelled,true);assert.equal(releases,1);
 assert.equal(t.jobs.size,0);t.run(50);assert.equal(f.replies.length,1);
});
test('two overlapping lifecycles share scheduler; cancel one without dropping sibling deadlines',()=>{
 const t=clock(),a=fixture(t,{deadlineMs:12}),b=fixture(t,{deadlineMs:5});
 const ca=a.start(),cb=b.start();
 a.replies[0](Error('retry'));assert.equal(t.jobs.size,3);
 assert.equal(ca.cancel(),true);verify(a,ca,'original','cancelled',1);
 assert.equal(t.jobs.size,1);assert.equal(cb.status(),null);
 t.run(38);verify(b,cb,'original','deadline',1);assert.equal(t.jobs.size,0);
 assert.deepEqual(a.disposed,[1]);assert.deepEqual(b.disposed,[1]);
 b.replies[0](null,{kind:'replace',value:'late'});verify(b,cb,'original','deadline',1);
});
test('generation reader failed after initial dispatch, at callback; candidate preserves original',()=>{
 const t=clock();let fail=false;const a=fixture(t,{readGeneration(){if(fail)throw Error('no-generation');return 6;}});
 const c=a.start();fail=true;
 a.replies[0](null,{kind:'replace',value:'invalid-under-unknown-config'});
 verify(a,c,'original','dependency-error',1);assert.deepEqual(a.disposed,[1]);assert.equal(t.jobs.size,0);
});
test('scheduler throws during retry placement; no orphan original deadline or accepted late result',()=>{
 const t=clock(),a=fixture(t);const before=t.scheduler.set;
 t.scheduler.set=function(delay,fn){if(delay===2)throw Error('no-timer');return before(delay,fn);};
 const c=a.start();
 a.replies[0](Error('transport'));verify(a,c,'original','dependency-error',1);
 assert.equal(t.jobs.size,0);assert.deepEqual(a.disposed,[1]);
 a.replies[0](null,{kind:'replace',value:'late'});for(const j of t.all)j.f();verify(a,c,'original','dependency-error',1);
});
console.log(JSON.stringify({node:process.version,REPORT},null,2));if(REPORT.some(x=>!x.pass))process.exitCode=1;
