'use strict';
const values={
 peer:new Set(['complete','disconnect','timeout','protocol-error']),
 ingress:new Set(['accepted','declined']),
 source:new Set(['complete','incomplete','timeout','failure']),
 decision:new Set(['changed','exact-pass','unavailable','not-attempted']),
 delivery:new Set(['finished','closed','not-started'])
};
function createTelemetry({capacity=1024}={}){
 if(!Number.isSafeInteger(capacity)||capacity<1||capacity>16384)throw RangeError('invalid telemetry capacity');
 let next=0;
 const rows=new Map(),sum=Object.fromEntries(Object.keys(values).map(k=>[k,Object.fromEntries([...values[k]].map(v=>[v,0]))]));
 let blocked=0,ignored=0;
 function issue(){
  if(rows.size>=capacity||next===Number.MAX_SAFE_INTEGER){blocked++;return null;}
  const id=++next;
  rows.set(id,{});return id;
 }
 function mark(id,axis,outcome){
  const allowed=Object.hasOwn(values,axis)?values[axis]:null;
  const row=rows.get(id);
  if(!row||!allowed?.has(outcome)||Object.hasOwn(row,axis)){ignored++;return false;}
  row[axis]=outcome;sum[axis][outcome]++;return true;
 }
 function inspect(id){
  const r=rows.get(id);if(!r)return null;
  return {id,...Object.fromEntries(Object.keys(values).map(k=>[k,r[k]??'unknown']))};
 }
 function aggregate(){
  return {issued:next,retained:rows.size,blocked,ignored,
    unknown:Object.fromEntries(Object.keys(sum).map(k=>[k,next-Object.values(sum[k]).reduce((n,v)=>n+v,0)])),
    observed:Object.fromEntries(Object.entries(sum).map(([k,v])=>[k,{...v}]))};
 }
 return Object.freeze({issue,mark,inspect,aggregate});
}
module.exports={createTelemetry};
