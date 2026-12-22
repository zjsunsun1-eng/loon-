'use strict';
const {types:{isProxy}}=require('node:util');
const keys=['label','stage','outcome','count','elapsedMs'];
const stages=new Set(['ingest','inspect','decide','finish']);
const outcomes=new Set(['ok','skipped','invalid','timeout','unavailable']);
const labelList=new Set(Array.from({length:64},(_,i)=>'demo-'+String(i+1).padStart(2,'0')));
const hardCap=1024;
const limit=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
const ownData=(o,k)=>{
 const d=Object.getOwnPropertyDescriptor(o,k);
 return d&&Object.hasOwn(d,'value')?d:null;
};
function capacityOf(options){
 if(options===undefined)return 128;
 if(!options||typeof options!=='object'||isProxy(options)||
   ![Object.prototype,null].includes(Object.getPrototypeOf(options)))throw new RangeError('invalid capacity');
 const names=Reflect.ownKeys(options);
 if(names.length===0)return 128;
 if(names.length!==1||names[0]!=='capacity')throw new RangeError('invalid capacity');
 const v=ownData(options,'capacity');
 if(!v||!limit(v.value,1,hardCap))throw new RangeError('invalid capacity');
 return v.value;
}
function project(v,seq){
 if(v===null||typeof v!=='object'||isProxy(v)||![Object.prototype,null].includes(Object.getPrototypeOf(v)))return null;
 if(Reflect.ownKeys(v).length!==keys.length)return null;
 const d=keys.map(k=>ownData(v,k));
 if(d.some(x=>!x))return null;
 const [label,stage,outcome,count,elapsed]=d.map(x=>x.value);
 if(!labelList.has(label)||!stages.has(stage)||!outcomes.has(outcome)||
   !limit(count,1,1000000)||!limit(elapsed,0,600000))return null;
 const timing=elapsed<10?'0-9ms':elapsed<100?'10-99ms':elapsed<1000?'100-999ms':'1000ms+';
 return {seq,label,stage,outcome,count,timing};
}
const reject=reason=>({status:'rejected',reason});
function createAuditLedger(options){
 const capacity=capacityOf(options), ring=new Array(capacity);
 let size=0,head=0,accepted=0,rejected=0,evicted=0,retainedCount=0;
 function invalid(reason){if(rejected<Number.MAX_SAFE_INTEGER)rejected++;return reject(reason);}
 function append(event){
  if(accepted===Number.MAX_SAFE_INTEGER)return invalid('sequence-exhausted');
  const row=project(event,accepted+1);
  if(!row)return invalid('invalid-event');
  const index=(head+size)%capacity;
  if(size===capacity){retainedCount-=ring[index].count;evicted++;head=(head+1)%capacity;}
  else size++;
  retainedCount+=row.count;ring[index]=row;accepted++;
  return {status:'accepted',seq:accepted};
 }
 function snapshot(){return Array.from({length:size},(_,i)=>({...ring[(head+i)%capacity]}));}
 function stats(){return {capacity,size,accepted,rejected,evicted,retainedCount};}
 return Object.freeze({append,snapshot,stats});
}
function serializeAuditFixture(events,options){
 let capacity;
 try{capacity=capacityOf(options);}catch{return reject('invalid-fixture');}
 if(!events||typeof events!=='object'||isProxy(events)||!Array.isArray(events)||
   Object.getPrototypeOf(events)!==Array.prototype)return reject('invalid-fixture');
 if(events.length>capacity||Reflect.ownKeys(events).length!==events.length+1)return reject('invalid-fixture');
 const rows=[];
 for(let i=0;i<events.length;i++){
  const d=ownData(events,String(i));
  if(!d)return reject('invalid-fixture');
  const v=project(d.value,i+1);
  if(!v)return reject('invalid-event');
  rows.push(v);
 }
 return {status:'ok',json:JSON.stringify({version:1,events:rows})};
}
module.exports={createAuditLedger,serializeAuditFixture};
