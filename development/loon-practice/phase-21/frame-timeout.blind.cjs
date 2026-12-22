'use strict';
const assert=require('node:assert/strict');
const {resolve:resolvePath}=require('node:path');
const {collectFrames}=require(resolvePath(process.argv[2]));
const {setTimeout:sleep}=require('node:timers/promises');
const testResults=[];
const one=Buffer.from('1\r\nA\r\n0\r\n\r\n'),next=Buffer.from([0,0,0,0,1,65]);
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
const flush=async()=>{for(let i=0;i<10;i++)await Promise.resolve();};
function state(){
 let iteratorCalls=0,pulls=0,returns=0;
 const pending=deferred(),cleanup=deferred(),gotReturn=deferred(),gotBlocked=deferred();
 return {
  pending,cleanup,gotReturn,gotBlocked,get count(){return {iteratorCalls,pulls,returns};},
  create(before=[],waitCleanup=false){
   return {
    [Symbol.asyncIterator](){
     iteratorCalls++;
     return {
      async next(){const i=pulls++;if(i<before.length)return {done:false,value:before[i]};gotBlocked.resolve();return pending.promise;},
      async return(){returns++;gotReturn.resolve();if(waitCleanup)await cleanup.promise;return {done:true};},
     };
    },
   };
  }
 };
}
function noPayload(res){assert.deepEqual(res,{status:'unavailable',reason:'timeout'});}
async function test(name,f){try{await f();testResults.push({name,pass:true});}catch(e){testResults.push({name,pass:false,error:e.stack});}}
const watchdog=setTimeout(()=>{console.error('timeout blind fixture stalled');process.exit(1);},3500);
(async()=>{
 await test('lost first next() times out; resolving it later cannot cause another pull or completion',async()=>{
  const s=state();let observers=0;
  const p=collectFrames(s.create(),{kind:'grpc',expectedBytes:next.length,timeoutMs:20}).then(r=>{observers++;return r;});
  await s.gotBlocked.promise;
  noPayload(await p);
  await s.gotReturn.promise;
  assert.deepEqual(s.count,{iteratorCalls:1,pulls:1,returns:1});
  s.pending.resolve({done:false,value:next});await flush();
  assert.equal(observers,1);assert.deepEqual(s.count,{iteratorCalls:1,pulls:1,returns:1});
 });
 await test('valid complete frame bytes or partial data before stall still unavailable without EOF',async()=>{
  for(const [kind,body] of [['grpc',next],['chunked',one]]){
   for(const n of [2,body.length]){
    const s=state();const p=collectFrames(s.create([body.subarray(0,n)]),{kind,expectedBytes:body.length,timeoutMs:18});
    await s.gotBlocked.promise;noPayload(await p);await s.gotReturn.promise;
    s.pending.resolve({done:true});await flush();
    assert.deepEqual(s.count,{iteratorCalls:1,pulls:2,returns:1});
   }
  }
 });
 await test('noncooperative return() and late next() rejection do not delay/poison logical timeout',async()=>{
  const s=state();const p=collectFrames(s.create([one.subarray(0,4)],true),{kind:'chunked',expectedBytes:one.length,timeoutMs:20});
  let yielded=false;await s.gotBlocked.promise;
  try{
   const outcome=await Promise.race([p.then(r=>{yielded=true;return r;}),sleep(500).then(()=>({status:'fixture-watchdog'}))]);
   noPayload(outcome);assert(yielded);await s.gotReturn.promise;
   s.pending.reject(Error('late fixture rejection'));await flush();
   assert.deepEqual(s.count,{iteratorCalls:1,pulls:2,returns:1});
  }finally{s.cleanup.resolve();s.pending.resolve({done:true});}
 });
 await test('exact preflight allows and validates EOF, omitted/oversize evidence must not touch iterator',async()=>{
  for(const opts of [{},{expectedBytes:next.length,maxBytes:next.length-1}]){
   const s=state();
   const r=await collectFrames(s.create(),{kind:'grpc',timeoutMs:1,...opts});
   assert.equal(r.status,'unavailable');assert(!Object.hasOwn(r,'frames'));assert(!Object.hasOwn(r,'original'));
   assert.deepEqual(s.count,{iteratorCalls:0,pulls:0,returns:0});
  }
  let consumed=0;
  const source={async *[Symbol.asyncIterator](){consumed++;yield next;consumed++;}};
  const got=await collectFrames(source,{kind:'grpc',timeoutMs:200,expectedBytes:next.length,maxBytes:next.length});
  assert.equal(got.status,'ok');assert.deepEqual(got.frames,[Buffer.from('A')]);assert.equal(consumed,2);
 });
 console.log(JSON.stringify({node:process.version,testResults},null,2));
 if(testResults.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1;}).finally(()=>clearTimeout(watchdog));
