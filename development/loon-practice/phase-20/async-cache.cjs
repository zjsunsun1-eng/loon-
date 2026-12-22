'use strict';
// Host-only bounded single-flight lab. No network, no external storage, no Loon APIs.
const {performance}=require('node:perf_hooks');
const DEFAULTS=Object.freeze({ttlMs:1000,timeoutMs:100,maxEntries:64,maxInFlight:8,maxValueBytes:65536});
const CAPS=Object.freeze({ttlMs:3600000,timeoutMs:60000,maxEntries:256,maxInFlight:64,maxValueBytes:65536});
const realClock=Object.freeze({now:()=>performance.now(),setTimeout:(f,t)=>setTimeout(f,t),clearTimeout:h=>clearTimeout(h)});
const reason=status=>Object.freeze({status});
function createAsyncCache(options={}){
 if(!options||typeof options!=='object'||Array.isArray(options))throw new TypeError('invalid-cache-options');
 const config={...DEFAULTS},clock=options.clock??realClock;
 if(!clock||typeof clock.now!=='function'||typeof clock.setTimeout!=='function'||typeof clock.clearTimeout!=='function')
  throw new TypeError('invalid-cache-clock');
 for(const k of Object.keys(options)){
  if(k==='clock')continue;
  if(!Object.hasOwn(CAPS,k)||!Number.isSafeInteger(options[k])||options[k]<1||options[k]>CAPS[k])
   throw new RangeError('invalid-cache-limit');
  config[k]=options[k];
 }
 let gen=0,closed=false,last=-Infinity;
 const entries=new Map(),join=new Map(),physical=new Set();
 function now(){
  const t=clock.now();
  if(typeof t!=='number'||!Number.isFinite(t)||t<last)throw Error('non-monotonic-cache-clock');
  last=t;return t;
 }
 const quiet=(f)=>{try{f()}catch{/* supplied infrastructure is not cache data */}};
 function finish(rec,out,cancel){
  if(rec.done)return;
  rec.done=true;
  if(join.get(rec.key)===rec)join.delete(rec.key);
  if(rec.armed)quiet(()=>clock.clearTimeout(rec.timer));
  if(cancel)quiet(()=>rec.controller.abort());
  rec.resolve(out);
 }
 function timer(rec){
  if(rec.done)return;
  let left;
  try{left=rec.deadline-now();}
  catch{return finish(rec,reason('error'),true);}
  if(left<=0)return finish(rec,reason('timeout'),true);
  // A compliant test/host clock can fire early; monotonic deadline is the decision.
  try{rec.timer=clock.setTimeout(()=>timer(rec),Math.max(1,Math.ceil(left)));rec.armed=true;}
  catch{finish(rec,reason('error'),true);}
 }
 function put(key,value,t){
  entries.delete(key);entries.set(key,{value,expires:t+config.ttlMs});
  if(entries.size>config.maxEntries)entries.delete(entries.keys().next().value);
 }
 function complete(rec,ok,value){
  physical.delete(rec);
  if(rec.done)return;
  let t;
  try{t=now()}catch{return finish(rec,reason('error'),true);}
  if(t>=rec.deadline)return finish(rec,reason('timeout'),true);
  if(closed||rec.gen!==gen)return finish(rec,reason(closed?'closed':'stale-generation'),true);
  if(!ok||typeof value!=='string'||value.length>config.maxValueBytes||Buffer.byteLength(value)>config.maxValueBytes)
   return finish(rec,reason('error'),false);
  put(rec.key,value,t);
  finish(rec,Object.freeze({status:'loaded',value}),false);
 }
 function get(key,loader){
  if(closed)return Promise.resolve(reason('closed'));
  if(typeof key!=='string'||key.length===0||key.length>128||typeof loader!=='function')
   return Promise.resolve(reason('invalid'));
  let t;try{t=now();}catch{return Promise.resolve(reason('error'));}
  const e=entries.get(key);
  if(e){
   entries.delete(key);
   if(t<e.expires){entries.set(key,e);return Promise.resolve(Object.freeze({status:'hit',value:e.value}));}
  }
  const pending=join.get(key);
  if(pending){
   if(t<pending.deadline)return pending.promise;
   finish(pending,reason('timeout'),true);
   // Abort listeners can synchronously start this key again or close the cache.
   return get(key,loader);
  }
  if(physical.size>=config.maxInFlight)return Promise.resolve(reason('busy'));
  const rec={key,gen,deadline:t+config.timeoutMs,controller:new AbortController(),done:false,armed:false};
  rec.promise=new Promise(r=>{rec.resolve=r;});
  join.set(key,rec);physical.add(rec);
  timer(rec);
  Promise.resolve().then(()=>{
   if(rec.done)return;
   if(now()>=rec.deadline){finish(rec,reason('timeout'),true);return;}
   return loader(Object.freeze({key,generation:rec.gen,signal:rec.controller.signal}));
  }).then(v=>complete(rec,true,v),()=>complete(rec,false));
  return rec.promise;
 }
 function setGeneration(g){
  if(closed||!Number.isSafeInteger(g)||g<=gen)return false;
  gen=g;entries.clear();
  // Snapshot avoids reentrant AbortSignal listeners extending this traversal.
  for(const r of [...join.values()])finish(r,reason('stale-generation'),true);
  return true;
 }
 function close(){
  if(closed)return false;
  closed=true;entries.clear();
  for(const r of [...join.values()])finish(r,reason('closed'),true);
  return true;
 }
 function stats(){
  return Object.freeze({generation:gen,entries:entries.size,inFlight:physical.size,
   joinable:join.size,draining:physical.size-join.size,closed});
 }
 return Object.freeze({get,setGeneration,close,stats});
}
module.exports={createAsyncCache,DEFAULTS,CAPS};
