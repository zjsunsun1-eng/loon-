'use strict';
const {performance}=require('node:perf_hooks'),assert=require('node:assert/strict');
const R=require('./repair-candidate.js'),S=require('./schema-diff.js');
const durations=[],N=160;let repairs=0,targets=0,removedTargets=0,protectedRows=0,falseRemoved=0,wrongChanges=0;
for(let i=0;i<N;i++){
 const slot='slot'+(i%7),type='type'+(i%5),key='panel'+(i%11),idKey='key'+(i%3),meta={route:'demo'+(i%13),version:'v'+(i%4),businessTag:'evidence'+i};
 const markerA='category',markerB='placement';
 function row(id,a,b){return {[idKey]:id,[markerA]:a,[markerB]:b,content:{display:id}};}
 const trp=row('training-p',type,slot),trn=row('training-n',type,'different');
 const manifest={...meta,candidates:[{path:['old',key],idKey,markers:[{key:markerA,value:type},{key:markerB,value:slot}]},{path:['new',key],idKey,markers:[{key:markerA,value:type},{key:markerB,value:slot}]}],samples:[{body:{new:{[key]:[trp,trn]}},promos:['training-p'],normals:['training-n']}]};
 const data=[],truth=[],keep=[];
 for(let k=0;k<24;k++){
  const yes=(k+i)%7===0,id='novel-'+i+'-'+k;
  const a=yes?type:(k%2===0?type:'different'),b=yes?slot:(k%2===0?'different':slot);
  const x=row(id,a,b);data.push(x);if(yes)truth.push(id);else keep.push(x);
 }
 const body={new:{[key]:data,other:{value:i}},sibling:[i,'unmodified']};
 const t0=performance.now(),r=R.learn(manifest);assert(r.ok);
 const x=R.apply(r.plan,body,meta);durations.push(performance.now()-t0);
 targets+=truth.length;protectedRows+=keep.length;
 if(x.changed){
  const survivors=x.body.new[key];
  for(const id of truth)if(!survivors.some(y=>y[idKey]===id))removedTargets++;
  for(const k of keep)if(!survivors.includes(k))falseRemoved++;
  if(survivors.length===keep.length&&survivors.every((k,z)=>k===keep[z])&&x.body.sibling===body.sibling&&x.body.new.other===body.new.other)repairs++;else wrongChanges++;
 }else wrongChanges++;
}
durations.sort((a,b)=>a-b);
const q=p=>+durations[Math.ceil(durations.length*p)-1].toFixed(3);
let old={feed:{cards:Array.from({length:200},(_,i)=>({kind:'ordinary',uid:String(i),oldSlot:i%2,unknown:{flag:true}}))}},newer={display:{entries:Array.from({length:200},(_,i)=>({kind:'ordinary',uid:String(i),newSlot:String(i%2),unknown:{flag:true}}))}};
let schemaTimes=[],schemaFailures=0;for(let i=0;i<500;i++){const start=performance.now(),x=S.compare({samples:[old]},{samples:[newer]});schemaTimes.push(performance.now()-start);if(!x.ok||!x.changes.length)schemaFailures++;}
schemaTimes.sort((a,b)=>a-b);const sq=p=>+schemaTimes[Math.ceil(schemaTimes.length*p)-1].toFixed(3);
console.log(JSON.stringify({node:process.version,synthetic:true,generatedDeveloperOracle:true,scenarios:N,targets,removedTargets,protectedRows,falseRemoved,repairs,wrongChanges,missRate:(targets-removedTargets)/targets,falseRemovalRate:falseRemoved/protectedRows,repairRate:repairs/N,repairP50ms:q(.5),repairP95ms:q(.95),repairP99ms:q(.99),schemaIterations:500,schemaFailures,schemaP50ms:sq(.5),schemaP95ms:sq(.95),schemaP99ms:sq(.99),processPeakRSSKiB:process.resourceUsage().maxRSS},null,2));
