'use strict';
// Synthetic differential diagnosis only. Reports observations, never device root cause.
const {diagnoseHar}=require('./har-projection.cjs');
const SchemaDiff=require('./schema-diff.js');
const RepairCandidate=require('./repair-candidate.js');
const same=require('node:util').isDeepStrictEqual;
function normalCheck(o){
 if(!o||!Array.isArray(o.path)||o.path.length<1||o.path.length>8||typeof o.idKey!=='string'||!Array.isArray(o.normalIds)||o.normalIds.length>2048)throw Error('protection');
 const valid=SchemaDiff.compare({samples:[o.before]},{samples:[o.after]});
 if(!valid.ok)throw Error('protection');
 function index(body){
  let v=body;for(const k of o.path){if(typeof k!=='string'||!v||!Object.hasOwn(v,k))throw Error('protection');v=v[k];}
  if(!Array.isArray(v)||v.length>2048)throw Error('protection');
  const m=new Map();
  for(const row of v){if(!row||typeof row!=='object'||!Object.hasOwn(row,o.idKey)||typeof row[o.idKey]!=='string'||m.has(row[o.idKey]))throw Error('protection');m.set(row[o.idKey],row);}
  return m;
 }
 const a=index(o.before),b=index(o.after),ids=new Set(o.normalIds);
 if(ids.size!==o.normalIds.length||[...ids].some(x=>typeof x!=='string'||!a.has(x)))throw Error('protection');
 let missing=0,modified=0;
 for(const id of ids){if(!b.has(id))missing++;else if(!same(a.get(id),b.get(id)))modified++;}
 return {checked:ids.size,missing,modified,ok:missing===0&&modified===0};
}
function diagnose(o){
 const bad=reason=>({ok:false,signals:['unresolved'],primary:'unresolved',reason});
 try{
  if(!o||!o.old||!o.new)return bad('input');
  const a=diagnoseHar(o.old.har,o.old.routeOptions),b=diagnoseHar(o.new.har,o.new.routeOptions);
  const schema=SchemaDiff.compare(o.old.shape,o.new.shape);
  if(a.status!=='ok'||b.status!=='ok'||!schema.ok)return bad('unavailable');
  const signals=[];
  if(a.expected.observed>0&&b.expected.observed===0&&b.unmatched>0)signals.push('route-drift');
  if(b.expected.conflicted>0)signals.push('rule-overlap');
  const goodStatus=x=>Number.isInteger(x)&&x>=200&&x<300, validStatus=x=>Number.isInteger(x)&&x>=100&&x<=599;
  if((o.old.status!==undefined&&!validStatus(o.old.status))||(o.new.status!==undefined&&!validStatus(o.new.status)))return bad('status');
  if(goodStatus(o.old.status)&&validStatus(o.new.status)&&!goodStatus(o.new.status))signals.push('response-status');
  if(schema.changes.length)signals.push('schema-drift');
  let protection;if(o.protection){protection=normalCheck(o.protection);if(!protection.ok)signals.push('protected-regression');}
  const result={ok:true,signals:signals.length?signals:['unresolved'],primary:signals.length===1?signals[0]:signals.length>1?'multiple':'unresolved',route:{old:a.expected,new:b.expected},schemaChanges:schema.changes.length};
  if(protection)result.protection=protection;
  if(o.candidateEvidence&&(signals.includes('schema-drift')||signals.includes('route-drift'))){
   if(signals.some(x=>['rule-overlap','response-status','protected-regression'].includes(x))||!goodStatus(o.new.status))result.candidate={ok:false,reason:'unsafe-observation'};
   else if(o.new.shape.meta?.route!==o.candidateEvidence.route||o.new.shape.meta?.version!==o.candidateEvidence.version)result.candidate={ok:false,reason:'scope-unproved'};
   else result.candidate=RepairCandidate.learn(o.candidateEvidence);
  }
  return result;
 }catch{return bad('invalid');}
}
module.exports={diagnose};
