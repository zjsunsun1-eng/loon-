'use strict';
const {performance}=require('node:perf_hooks');
const {addAbortListener}=require('node:events');
const getAborted=Object.getOwnPropertyDescriptor(AbortSignal.prototype,'aborted').get;
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const miss=reason=>({status:'unavailable',reason});
function createBudget({maxActive=4,maxQueued=8,maxBytes=1048576,timeoutMs=1000}={}){
 if(!integer(maxActive,1,128)||!integer(maxQueued,0,512)||!integer(maxBytes,1,64*1048576)||!integer(timeoutMs,1,30000))
  throw RangeError('invalid budget');
 const queue=[],running=new Set();
 let reservedBytes=0,timers=0,peakActive=0,peakQueued=0,peakReservedBytes=0,closed=false;
 let idle=Promise.resolve(),settleIdle=null;
 function peak(){
  peakActive=Math.max(peakActive,running.size);peakQueued=Math.max(peakQueued,queue.length);
  peakReservedBytes=Math.max(peakReservedBytes,reservedBytes);
 }
 function release(j){
  if(j.released)return;
  j.released=true;reservedBytes-=j.bytes;
  if(!reservedBytes&&settleIdle){settleIdle();settleIdle=null;}
 }
 function report(j,result){
  if(j.logical)return false;
  j.logical=true;clearTimeout(j.timer);timers--;
  j.listener?.[Symbol.dispose]();
  j.resolve(result);return true;
 }
 function cancel(j,reason){
  if(!report(j,miss(reason)))return;
  if(running.has(j)){j.ctrl.abort(reason);return;}
  const at=queue.indexOf(j);
  if(at>=0)queue.splice(at,1);
  release(j);
 }
 function expired(j){return performance.now()>=j.deadline;}
 function start(j){
  running.add(j);peak();
  function complete(ok,value){
   if(!j.logical){
    if(expired(j))cancel(j,'timeout');
    else report(j,ok?{status:'ok',value}:miss('worker-error'));
   }
   running.delete(j);release(j);pump();
  }
  Promise.resolve().then(()=>{
   if(j.logical)return;
   if(expired(j)){cancel(j,'timeout');return;}
   return j.worker(j.ctrl.signal,()=>!j.logical&&!expired(j));
  }).then(v=>complete(true,v),()=>complete(false));
 }
 function pump(){
  while(!closed&&running.size<maxActive&&queue.length){
   const j=queue.shift();
   if(expired(j))cancel(j,'timeout');
   else start(j);
  }
 }
 function run(bytes,worker,options={}){
  if(closed)return Promise.resolve(miss('closed'));
  let signal,aborted;
  try{signal=options?.signal;aborted=signal!==undefined&&getAborted.call(signal);}
  catch{return Promise.resolve(miss('invalid'));}
  if(!integer(bytes,1,maxBytes)||typeof worker!=='function')return Promise.resolve(miss('invalid'));
  if(aborted)return Promise.resolve(miss('aborted'));
  if(bytes>maxBytes-reservedBytes||(running.size>=maxActive&&queue.length>=maxQueued))return Promise.resolve(miss('capacity'));
  if(!reservedBytes)idle=new Promise(resolve=>{settleIdle=resolve;});
  const j={bytes,worker,signal,ctrl:new AbortController(),deadline:performance.now()+timeoutMs,logical:false,released:false};
  const result=new Promise(resolve=>{j.resolve=resolve;});
  j.onAbort=()=>cancel(j,'aborted');j.timer=setTimeout(()=>cancel(j,'timeout'),timeoutMs);
  timers++;reservedBytes+=bytes;
  if(signal)j.listener=addAbortListener(signal,j.onAbort);
  if(running.size<maxActive)start(j);else{queue.push(j);peak();}
  return result;
 }
 function close(){
  if(closed)return false;
  closed=true;
  for(const j of [...queue])cancel(j,'closed');
  for(const j of [...running])cancel(j,'closed');
  return true;
 }
 return Object.freeze({run,close,drain:()=>idle,stats:()=>({active:running.size,queued:queue.length,reservedBytes,timers,peakActive,peakQueued,peakReservedBytes,closed})});
}
module.exports={createBudget};
