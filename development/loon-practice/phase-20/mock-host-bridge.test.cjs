'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const Lifecycle=require('./async-lifecycle.js'),Bridge=require('./mock-host-bridge.js');
const scheduler={now:()=>performance.now(),set:(ms,fn)=>setTimeout(fn,Math.ceil(ms)+2),clear:clearTimeout};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
function run(kind,operation,{deadline=60,attempts=1,gen=()=>1}={}){
 let calls=[],requests=[],outcome,release;
 const done=new Promise(r=>{release=r;});
 const host={done:x=>{calls.push(x);release();}};
 if(kind==='qx')host.fetch=req=>{requests.push(req);return operation(req);};
 else host.get=(req,cb)=>{requests.push(req);operation(req,cb);};
 const bridge=Bridge.create(kind,host,12,s=>s==='ok'?{kind:'replace',value:'display'}:{kind:'noop'});
 Lifecycle.start({original:'original',generation:1,readGeneration:gen,deadlineMs:deadline,scheduler,transport:bridge.transport,complete:r=>{outcome=r;bridge.complete(r);},maxAttempts:attempts,retryDelayMs:1});
 return {done,calls,requests,get outcome(){return outcome;}};
}
test('Loon simulated callback with integer ms and duplicate callback',async()=>{
 const t=run('loon',(req,cb)=>{cb(null,{status:200},'ok');cb(null,{status:200},'other');});
 await t.done;assert.equal(t.requests[0].timeout,12);assert.deepEqual(t.calls,[{body:'display'}]);
});
test('Surge mock seconds are rounded up; original passthrough',async()=>{
 const t=run('surge',(req,cb)=>cb(null,{status:204},'nothing'));await t.done;assert.equal(t.requests[0].timeout,1);assert.deepEqual(t.calls,[{}]);
});
test('Quantumult X mock Promise statusCode, no invented timeout option',async()=>{
 const t=run('qx',()=>Promise.resolve({statusCode:200,body:'ok'}));await t.done;assert(!Object.hasOwn(t.requests[0],'timeout'));assert.deepEqual(t.calls,[{body:'display'}]);
});
test('rejected Promise and callback throws are fail-open',async()=>{
 const a=run('qx',()=>Promise.reject(Error('mock error'))),b=run('loon',()=>{throw Error('mock error');});
 await Promise.all([a.done,b.done]);assert.deepEqual(a.calls,[{}]);assert.deepEqual(b.calls,[{}]);
});
test('non-2xx and noninteger status rejected',async()=>{
 for(const status of [404,NaN,200.5,Infinity]){const t=run('loon',(q,cb)=>cb(null,{status},'ok'));await t.done;assert.deepEqual(t.calls,[{}]);}
});
test('lost callback and very late callback no second done',async()=>{
 let cb;
 const t=run('loon',(q,f)=>{cb=f;},{deadline:15});await t.done;
 assert.equal(t.outcome.reason,'deadline');assert.deepEqual(t.calls,[{}]);cb(null,{status:200},'ok');await pause(5);assert.equal(t.calls.length,1);
});
test('bounded retry later valid response',async()=>{
 let n=0;const t=run('surge',(q,cb)=>{if(++n===1)cb(Error('mock transient'));else cb(null,{status:200},'ok');},{attempts:2});
 await t.done;assert.equal(n,2);assert.deepEqual(t.calls,[{body:'display'}]);
});
test('config changes while transport outstanding discards replacement',async()=>{
 let g=1,cb;const t=run('loon',(q,f)=>{cb=f;},{gen:()=>g});g=2;cb(null,{status:200},'ok');await t.done;assert.deepEqual(t.calls,[{}]);
});
test('done throws but adapter cannot send twice',()=>{
 let n=0;const a=Bridge.create('loon',{get(){},done(){n++;throw Error('host failure');}},12,()=>({kind:'noop'}));
 assert.throws(()=>a.complete({kind:'original'}));assert.equal(a.complete({kind:'original'}),false);assert.equal(n,1);
});
