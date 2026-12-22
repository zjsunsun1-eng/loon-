'use strict';
const P=require('node:assert/strict');
const FIX=require('../phase-26/guarded-display.js');
const D=require('../phase-13/data/data-policy.cjs');
const T=require('./transaction-validator.cjs');
const explicit=row=>row!==null&&typeof row==='object'&&!Array.isArray(row)&&
 Object.hasOwn(row,'kind')&&row.kind==='demo-promo'&&Object.hasOwn(row,'placement')&&row.placement==='lab-paid'&&
 Object.hasOwn(row,'pinned')&&row.pinned===false&&Object.hasOwn(row,'essential')&&row.essential===false;
const opts={scanJSON:D.scanJSON,nodeAt:D.nodeAt,identify:explicit};
const guard=(s,target)=>FIX.edit(s,{enabled:true,target,evidence:[{path:['kind'],value:'demo-promo'},{path:['placement'],value:'lab-paid'}],protect:[['pinned'],['essential']]});
const promo='{"kind":"demo-promo","placement":"lab-paid","pinned":false,"essential":false}';
const a='{"title":"\\u4e2d","value":9007199254740999,"under":-0,"big":1e400}';
const b='{"title":"hi","value":9.100e+500,"other":{"n":[1]}}';
function outcome(before,target,ans,sequence=[target]){
 const x=T.createValidator(before,sequence,opts);
 return {v:x.validate(before,ans,target),complete:x.isComplete()};
}
function checkedTransaction(before,targets,optimized){
 const validator=optimized?T.createValidator(before,targets,opts):null;
 try{
  let body=before,removed=0;
  for(const p of targets){
   const r=guard(body,p);
   if(!(validator?validator.validate(body,r,p):T.validateLegacy(body,r,p,opts)))return {body:before,removed:0,status:'contract-rollback'};
   body=r.body;removed+=r.removed;
  }
  if(validator)P.equal(validator.isComplete(),true);
  return {body,removed,status:'safe-plan'};
 }catch{return {body:before,removed:0,status:'handler-error'};}
}
const original='{"cards": [ '+promo+', '+a+' ],"side":{"cards": [ '+b+', '+promo+' ]},"head":-0}';
const direct=guard(original,['cards']);
P.deepEqual(outcome(original,['cards'],direct),{v:true,complete:true});
P.equal(outcome(original,['cards'],{...direct,body:direct.body.replace('9007199254740999','9007199254741000')}).v,false);
P.equal(outcome(original,['cards'],{...direct,body:direct.body.replace('head','hurt')}).v,false);
P.equal(outcome(original,['cards'],{...direct,body:direct.body.replace('{"title"','{ "title"')}).v,false);
P.equal(outcome(original,['cards'],{...direct,body:direct.body.replace('[ ','[\\u00a0')}).v,false);
P.equal(outcome(original,['cards'],{...direct,body:direct.body.replace('[ ','[\r\n\t ')}).v,true);
P.equal(outcome(original,['cards'],{...direct,removed:2}).v,false);
P.equal(outcome(original,['cards'],{...direct,body:original}).v,false);
P.equal(outcome(original,['cards'],direct,[['side','cards'],['cards']]).v,false);
const miss=guard('{"cards":null}',['cards']);P.equal(outcome('{"cards":null}',['cards'],miss).v,false);
const only='{"cards":['+promo+']}';P.equal(outcome(only,['cards'],guard(only,['cards'])).v,false);
const malformed='{"cards":[{"kind":0,"ki\\u006ed":2}]}';P.throws(()=>outcome(malformed,['cards'],guard(malformed,['cards'])));
const poison=T.createValidator(original,[['cards'],['side','cards']],opts);
P.equal(poison.validate(original,{...direct,removed:9},['cards']),false);
P.equal(poison.validate(original,direct,['cards']),false);P.equal(poison.isComplete(),false);
const trapped={...direct};let calls=0;Object.defineProperty(trapped,'body',{enumerable:true,get(){calls++;return direct.body;}});
P.equal(outcome(original,['cards'],trapped).v,false);P.equal(calls,0);
const repeated=checkedTransaction(original,[['cards'],['cards']],true);P.equal(repeated.removed,1);
let total=0;
const paths=[['cards'],['side','cards']];
const sources=[original,malformed,'{"cards":null,"side":{"cards":[]}}','{"cards":['+promo+'],"side":{"cards":['+b+']} }',
 '{"cards":['+a+','+promo+'],"side":{"cards":null}}','[]','{}','{"cards":[{}],"side":{"cards":[{}]}}',
 '{"cards":['+a+','+promo+'],"side":{"cards":['+promo+','+b+']},"tail":"\\ud800"}',
 '{"cards":['+a+','+promo+'],"side":{"cards":['+promo+','+b+']},"tail":{"constructor":0}}'];
let seed=4391;const rand=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
for(let trial=0;trial<160;trial++){
 const rows=(n,base)=>Array.from({length:n},(_,i)=>{
  if(rand()%7<3)return promo;
  if(rand()%5===1)return promo.replace('"pinned":false','"pinned":"false"');
  return '{"row":'+(i+base)+',"payload":'+a+',"extra":'+b+'}';
 }).join(rand()%2?',':', \r\n  ');
 sources.push(' {"cards":['+rows(rand()%22,0)+'],"side":{"cards":['+rows(rand()%14,100)+']},"end":1e400}\n');
}
for(const s of sources){
 for(let mask=0;mask<4;mask++){
  const chosen=paths.filter((_,i)=>mask&(1<<i));
  for(const variant of [chosen,chosen.slice().reverse()]){
   P.deepEqual(checkedTransaction(s,variant,true),checkedTransaction(s,variant,false));total++;
  }
 }
}
console.log(JSON.stringify({scope:'synthetic strict receipts and parity against independent old scans',cases:total,developmentAssertions:17,node:process.version}));
