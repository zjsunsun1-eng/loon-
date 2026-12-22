'use strict';
const {createBudget}=require('../phase-28/resource-budget.cjs');
const ROUTE='https://makers.example/lab/hours';
const name=s=>typeof s==='string'&&s.length>=1&&s.length<=64&&!/[^a-zA-Z0-9_-]/.test(s);
const digest=s=>typeof s==='string'&&s.length===64&&!/[^0-9a-f]/.test(s);
const epoch=n=>Number.isSafeInteger(n)&&n>=1;
const miss=reason=>({status:'unavailable',reason});
function createDisplay({initialGeneration=1,initialDigest,historyCapacity=2048,...budget}={}){
 if(!epoch(initialGeneration)||!digest(initialDigest)||!Number.isSafeInteger(historyCapacity)||historyCapacity<1||historyCapacity>32768)
  throw RangeError('display options');
 const pool=createBudget(budget),seen=new Map();
 let generation=initialGeneration,currentDigest=initialDigest,closed=false,duplicates=0,historyRefused=0;
 function publish(expected,next){
  const reject=reason=>({ok:false,reason});
  if(closed)return reject('closed');
  if(!epoch(expected)||!digest(next))return reject('invalid-release');
  if(expected!==generation)return reject('stale-generation');
  if(next===currentDigest)return reject('unchanged-digest');
  if(generation===Number.MAX_SAFE_INTEGER)return reject('invalid-release');
  generation++;currentDigest=next;return {ok:true,generation,digest:currentDigest};
 }
 function submit(input,worker,options={}){
  if(closed)return Promise.resolve(miss('closed'));
  if(!input||!name(input.id))return Promise.resolve(miss('invalid-id'));
  const id=input.id;
  if(seen.has(id)){duplicates++;return Promise.resolve(miss('duplicate-id'));}
  if(seen.size===historyCapacity){historyRefused++;return Promise.resolve(miss('history-full'));}
  const body=input.body;const observed=input.complete===true&&Buffer.isBuffer(body);
  const row={id,ingress:'received',evidence:observed?'complete':'incomplete',decision:'unknown',publication:'unknown'};
  seen.set(id,row);
  function record(result){
   row.decision=result.status;row.publication=result.status==='edited'?'candidate-ready':result.status==='exact-pass'?'original-ready':'not-sent';
   return result;
  }
  let backup=null;
  const unchanged=reason=>({status:'exact-pass',body:backup&&!body.equals(backup)?backup:body,reason});
  const finish=result=>Promise.resolve(record(result));
  if(!observed)return finish(miss('incomplete'));
  if(input.url!==ROUTE||input.method!=='GET'||input.status!==200||
   !Array.isArray(input.writers)||input.writers.length!==1||input.writers[0]!=='schedule-owner')return finish(unchanged('scope-or-writer'));
  const pinnedGeneration=input.generation,pinnedDigest=input.manifestDigest;
  const isCurrent=()=>generation===pinnedGeneration&&currentDigest===pinnedDigest;
  if(!isCurrent())return finish(unchanged('release-mismatch'));
  if(typeof worker!=='function')return finish(miss('worker-error'));
  const max=Math.max(1,body.length*2);
  if(max>(budget.maxBytes??1048576))return finish(miss('capacity'));
  const previous=pool.stats().reservedBytes;
  const job=pool.run(max,async (signal,mayPublish)=>{
   if(!isCurrent())return unchanged('release-drift');
   const out=await worker({signal,mayPublish:()=>isCurrent()&&mayPublish()});
   if(!isCurrent())return unchanged('release-drift');
   if(!out||out.kind==='noop')return out?.kind==='noop'?unchanged('noop'):miss('worker-error');
   if(out.kind!=='replace'||!Buffer.isBuffer(out.body))return miss('worker-error');
   if(out.body.length>body.length)return unchanged('output-size');
   if(out.body.equals(backup))return unchanged('noop');
   return {status:'edited',body:Buffer.from(out.body),reason:'verified-owner'};
  },options);
  if(pool.stats().reservedBytes>previous)backup=Buffer.from(body);
  return job.then(r=>{
   if(r.status!=='ok')return record(miss(r.reason));
   if(r.value.status==='edited'&&!isCurrent())return record(unchanged('release-drift'));
   return record(r.value);
  });
 }
 function inspect(id){const row=seen.get(id);return row?{...row}:null;}
 function stats(){return {...pool.stats(),generation,historySize:seen.size,historyCapacity,duplicates,historyRefused};}
 function close(){if(closed)return false;closed=true;return pool.close();}
 return Object.freeze({submit,publish,inspect,stats,close,drain:pool.drain});
}
module.exports={createDisplay,ROUTE};
