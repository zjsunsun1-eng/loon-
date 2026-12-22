'use strict';
const {applyCandidate,applyFrozen}=require('./validator.cjs'),fs=require('node:fs');
const frames=JSON.parse(fs.readFileSync(0,'utf8'));
const result={checks:0,matching:0,different:0,modifications:0,noops:0,idempotent:0,headerPreserved:0,bodyNeverChangedByDisabledSwitch:0,bodiesModifiedOnceWithAllOn:0,shapeEvidence:{knownEmptyList:0,other:0},byOrigin:{},byRoute:{},allOnModifiedByRoute:{}};
const equal=(a,b)=>Buffer.from(a).equals(Buffer.from(b));
for(const [kind,origin,b64] of frames){
 if(!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(b64))throw Error('unusable fixture encoding');
 const raw=Buffer.from(b64,'base64');
 const headerSize=12+raw.readUInt32BE(4);
 const emptyList=kind!=='badge-entry' && raw.length===headerSize+9 &&
   raw.subarray(headerSize).equals(Buffer.from([15,0,0,12,0,0,0,0,0]));
 result.shapeEvidence[emptyList?'knownEmptyList':'other']++;
 result.byRoute[kind]=(result.byRoute[kind]||0)+1;result.byOrigin[origin]=(result.byOrigin[origin]||0)+1;
 for(let m=0;m<4;m++){
  const opts={hide_banner:Boolean(m&1),hide_badge:Boolean(m&2)};
  const candidate=applyCandidate(raw,opts), stable=applyFrozen(raw,opts);
  const changed=!equal(candidate,raw), enabled=kind==='banner'?opts.hide_banner:opts.hide_badge;
  result.checks++;
  if(equal(candidate,stable))result.matching++;else result.different++;
  if(!enabled){if(changed)throw Error('unexpected opt-out mutation'); result.bodyNeverChangedByDisabledSwitch++;}
  if(changed){
   const p=12+raw.readUInt32BE(4);
   if(!equal(raw.subarray(0,p),candidate.subarray(0,p)))throw Error('unexpected envelope mutation');
   result.modifications++;result.headerPreserved++;
   if(m===3){result.bodiesModifiedOnceWithAllOn++;result.allOnModifiedByRoute[kind]=(result.allOnModifiedByRoute[kind]||0)+1;}
  }else result.noops++;
  if(!equal(candidate,applyCandidate(candidate,opts)))throw Error('not idempotent');
  result.idempotent++;
 }
}
console.log(JSON.stringify(result));
