'use strict';
// Local anonymous ticket accounting. No event data, URLs, or headers.
const shapes=Object.freeze({
 ingress:['arrived'],
 admission:['admitted','capacity-rejected','deadline-rejected','cancelled'],
 upstream:['complete','truncated','timeout','transport-error','cancelled'],
 decision:['edited','exact-pass','unavailable','not-published'],
 host:['finished','closed'],
 peer:['complete','aborted','timeout','transport-error','not-sent']
});
function makeTrace({capacity=2048}={}){
 if(!Number.isSafeInteger(capacity)||capacity<1||capacity>32768)throw RangeError('capacity');
 const rows=Array.from({length:capacity});
 const count={};for(const [axis,values] of Object.entries(shapes))count[axis]=Object.fromEntries(values.map(x=>[x,0]));
 let issued=0,refused=0,invalidMarks=0;
 function issue(){
  if(issued>=capacity){refused++;return null;}
  rows[issued]=Object.create(null);return ++issued;
 }
 function write(id,axis,stage){
  if(!Number.isSafeInteger(id)||id<1||id>issued||!Object.hasOwn(shapes,axis)||
   !shapes[axis].includes(stage)||rows[id-1][axis]!==undefined){invalidMarks++;return false;}
  rows[id-1][axis]=stage;count[axis][stage]++;return true;
 }
 function read(id){
  return Number.isSafeInteger(id)&&id>0&&id<=issued?{
   id,...Object.fromEntries(Object.keys(shapes).map(axis=>[axis,rows[id-1][axis]??'unknown']))
  }:null;
 }
 function aggregate(){
  const counts=Object.fromEntries(Object.entries(count).map(([axis,values])=>[axis,{...values,unknown:issued-Object.values(values).reduce((a,b)=>a+b,0)}]));
  return {issued,refused,invalidMarks,counts};
 }
 return Object.freeze({issue,write,read,aggregate});
}
module.exports={makeTrace};
