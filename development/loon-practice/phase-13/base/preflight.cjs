'use strict';
// Verify local owned bytes; no file operations, distribution, or automated rollback.
const {createHash}=require('node:crypto');
const digest=b=>createHash('sha256').update(b).digest('hex');
function checkPreflight(options){
 if(!options||typeof options!=='object')return {ok:false,reason:'invalid-plan'};
 const {baseline,files,changed,developmentPrefix,build,expectedBuild}=options;
 if(!baseline||!files||typeof developmentPrefix!=='string'||!/^development\/[A-Za-z0-9_/-]+\/$/.test(developmentPrefix)||
  developmentPrefix.split('/').some(x=>x==='.'||x==='..')||!Array.isArray(changed)||changed.length>512||
  !Number.isInteger(expectedBuild)||expectedBuild<1||expectedBuild!==build)return {ok:false,reason:'invalid-plan'};
 const keys=Object.keys(baseline); if(!keys.length||keys.length>100)return {ok:false,reason:'missing-baseline'};
 if(changed.some(p=>typeof p!=='string'||!p.startsWith(developmentPrefix)||!/^[A-Za-z0-9_./-]+$/.test(p)||p.split('/').some(x=>!x||x==='.'||x==='..')))
  return {ok:false,reason:'out-of-scope'};
 for(const k of keys){
  if(typeof baseline[k]!=='string'||!/^[0-9a-f]{64}$/.test(baseline[k])||!Object.hasOwn(files,k)||
    !(files[k] instanceof Uint8Array)||files[k].length>1048576||digest(files[k])!==baseline[k])
    return {ok:false,reason:'baseline-mismatch'};
 }
 return {ok:true,reason:'static-only',rollback:'retain-exact-baseline-bytes'};
}
module.exports={digest,checkPreflight};
