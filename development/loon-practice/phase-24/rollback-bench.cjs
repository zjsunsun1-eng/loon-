'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),{performance}=require('node:perf_hooks'),assert=require('node:assert/strict');
const {createAssetStore}=require('./asset-store.cjs'),{guardedActivate,guardedRollback}=require('./release-gate.cjs');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex'),catalog={},ts=[],up=[];
for(let i=1;i<=41;i++)catalog['release-'+i]={ordinal:i,channel:'stable'};
function b(i){const releaseId='release-'+i,channel='stable',mapping=new Map([['plugin',Buffer.from('synthetic plugin '+i)],['script',Buffer.alloc(4096,i)]]);const assets=[...mapping].map(([id,v])=>({id,version:releaseId,channel,digest:hash(v),commit:'demo-'+i,dependsOn:id==='plugin'?[{id:'script',version:releaseId,channel}]:[]}));return{releaseId,channel,manifest:{channel,assets},mapping,observations:assets.flatMap(x=>['source','remote','download'].map(stage=>({id:x.id,version:x.version,channel,digest:x.digest,commit:x.commit,stage}))) };}
const d=fs.mkdtempSync(path.join(os.tmpdir(),'p24-rollback-metrics-'));let success=0,failed=0,downgradesRejected=0;
try{const s=createAssetStore(d),p=path.join(d,'settings.json'),settings=Buffer.from('{"enabled":false,"display":"retained"}\n');fs.writeFileSync(p,settings);
 assert.equal(guardedActivate(s,0,catalog,b(1)).status,'ok');
 for(let i=2;i<=41;i++){
  const start=performance.now(),u=guardedActivate(s,s.read().generation,catalog,b(i));up.push(performance.now()-start);
  if(u.status!=='ok'){failed++;break;}
  if(guardedActivate(s,u.generation,catalog,b(1)).status==='rejected')downgradesRejected++;else failed++;
  const t=performance.now(),r=guardedRollback(s,u.generation,catalog,{channel:'stable',targetId:'release-1'});ts.push(performance.now()-t);
  if(r.status==='ok'&&createAssetStore(d).read().active.id==='release-1'&&fs.readFileSync(p).equals(settings))success++;else{failed++;break;}
 }
 const q=(x,f)=>{x.sort((a,b)=>a-b);return +x[Math.ceil(x.length*f)-1].toFixed(3);};
 console.log(JSON.stringify({node:process.version,synthetic:true,upgradeCount:up.length,rollbackCount:ts.length,successfulRollback:success,failed,downgradesRejected,rollbackP50ms:q(ts,.5),rollbackP95ms:q(ts,.95),rollbackP99ms:q(ts,.99),upgradeP95ms:q(up,.95),peakProcessRSSKiB:process.resourceUsage().maxRSS},null,2));if(failed)process.exitCode=1;
}finally{fs.rmSync(d,{recursive:true,force:true});}
